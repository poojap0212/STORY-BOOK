from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
import random
import string

from ..database import get_db
from ..models import User
from ..schemas import (
    UserRegister, UserLogin, Token, UserOut,
    OTPRequest, OTPVerify, PasswordReset, MessageResponse
)
from ..auth import hash_password, verify_password, create_access_token, get_current_user
from ..services.email_service import send_otp_email, send_welcome_email

router = APIRouter(prefix="/auth", tags=["Authentication"])

# In-memory OTP store: { email: { "code": str, "expires": datetime, "purpose": str } }
otp_store = {}


def _generate_otp(length: int = 6) -> str:
    return "".join(random.choices(string.digits, k=length))


def _create_otp_record(db: Session, email: str, purpose: str, user_id: int = None) -> str:
    otp = _generate_otp()
    expires_at = datetime.utcnow() + timedelta(minutes=10)
    
    otp_store[email] = {
        "otp_code": otp,
        "expires_at": expires_at,
        "purpose": purpose,
        "user_id": user_id
    }
    return otp


@router.post("/register", response_model=MessageResponse, status_code=201)
def register(payload: UserRegister, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    user = User(
        name=payload.name,
        email=payload.email,
        hashed_password=hash_password(payload.password),
        age_group=payload.age_group,
        is_verified=False,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    otp = _create_otp_record(db, payload.email, "verify_email", user.id)
    background_tasks.add_task(send_otp_email, payload.email, otp, "verify_email", payload.name)

    return {"message": "Registration successful! Please check your email for the verification OTP."}


@router.post("/verify-email", response_model=MessageResponse)
def verify_email(payload: OTPVerify, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    email = payload.email
    record = otp_store.get(email)

    if not record or record["otp_code"] != payload.otp_code or record["purpose"] != "verify_email":
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    if datetime.utcnow() > record["expires_at"]:
        del otp_store[email]
        raise HTTPException(status_code=400, detail="OTP has expired. Please request a new one.")

    # Mark as used by deleting from store
    del otp_store[email]
    
    user = db.query(User).filter(User.email == email).first()
    if user:
        user.is_verified = True
        db.commit()
        background_tasks.add_task(send_welcome_email, user.email, user.name)

    return {"message": "Email verified successfully! Welcome to StoryBook! 🎉"}


@router.post("/resend-otp", response_model=MessageResponse)
def resend_otp(payload: OTPRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="Email not found")
    if user.is_verified:
        raise HTTPException(status_code=400, detail="Email already verified")

    otp = _create_otp_record(db, payload.email, "verify_email", user.id)
    background_tasks.add_task(send_otp_email, payload.email, otp, "verify_email", user.name)
    return {"message": "OTP resent successfully!"}


@router.post("/login", response_model=Token)
def login(payload: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.is_verified:
        raise HTTPException(
            status_code=403,
            detail="Email not verified. Please verify your email first.",
        )

    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer"}


@router.post("/forgot-password", response_model=MessageResponse)
def forgot_password(payload: OTPRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user:
        # Security: don't reveal if email exists
        return {"message": "If this email is registered, you'll receive an OTP shortly."}

    otp = _create_otp_record(db, payload.email, "forgot_password", user.id)
    background_tasks.add_task(send_otp_email, payload.email, otp, "forgot_password", user.name)
    return {"message": "If this email is registered, you'll receive an OTP shortly."}


@router.post("/reset-password", response_model=MessageResponse)
def reset_password(payload: PasswordReset, db: Session = Depends(get_db)):
    email = payload.email
    record = otp_store.get(email)

    if not record or record["otp_code"] != payload.otp_code or record["purpose"] != "forgot_password":
        raise HTTPException(status_code=400, detail="Invalid OTP")
    
    if datetime.utcnow() > record["expires_at"]:
        del otp_store[email]
        raise HTTPException(status_code=400, detail="OTP has expired. Please request a new one.")

    del otp_store[email]
    user = db.query(User).filter(User.email == email).first()
    if user:
        user.hashed_password = hash_password(payload.new_password)
        db.commit()

    return {"message": "Password reset successfully! You can now log in with your new password."}


@router.get("/me", response_model=UserOut)
def get_me(current_user: User = Depends(get_current_user)):
    return current_user
