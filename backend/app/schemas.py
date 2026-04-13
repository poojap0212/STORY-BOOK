from pydantic import BaseModel, EmailStr, validator
from typing import Optional
from datetime import datetime
from .models import AgeGroup


# ─── Auth Schemas ────────────────────────────────────────────────────────────

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    age_group: AgeGroup = AgeGroup.adult

    @validator("password")
    def password_strength(cls, v):
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    age_group: AgeGroup
    is_verified: bool
    created_at: datetime

    class Config:
        from_attributes = True


# ─── OTP Schemas ─────────────────────────────────────────────────────────────

class OTPRequest(BaseModel):
    email: EmailStr


class OTPVerify(BaseModel):
    email: EmailStr
    otp_code: str


class PasswordReset(BaseModel):
    email: EmailStr
    otp_code: str
    new_password: str

    @validator("new_password")
    def password_strength(cls, v):
        if len(v) < 6:
            raise ValueError("Password must be at least 6 characters")
        return v


# ─── Story Schemas ────────────────────────────────────────────────────────────

class StoryCreate(BaseModel):
    prompt: str
    genre: Optional[str] = None
    language: str = "English"


class StoryOut(BaseModel):
    id: int
    title: str
    prompt: str
    content: str
    genre: Optional[str]
    language: str
    age_group: AgeGroup
    created_at: datetime

    class Config:
        from_attributes = True


class StoryListItem(BaseModel):
    id: int
    title: str
    content: str
    genre: Optional[str]
    language: str
    age_group: AgeGroup
    created_at: datetime

    class Config:
        from_attributes = True


# ─── Generic Response ─────────────────────────────────────────────────────────

class MessageResponse(BaseModel):
    message: str
