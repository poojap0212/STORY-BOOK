from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv()

from .database import engine, Base
from .routers import auth, stories

from sqlalchemy import text

# Create all tables & basic migration
Base.metadata.create_all(bind=engine)
with engine.connect() as conn:
    try:
        conn.execute(text("ALTER TABLE stories ADD COLUMN IF NOT EXISTS language VARCHAR(50) DEFAULT 'English'"))
        conn.commit()
    except Exception:
        pass # Handle dialect or existence issues gracefully

app = FastAPI(
    title="StoryBook API",
    description="AI-powered personalized story generation for every age",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
)

# CORS
allowed_origins_str = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000")
if allowed_origins_str == "*":
    allowed_origins = ["*"]
else:
    allowed_origins = [o.strip() for o in allowed_origins_str.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth.router, prefix="/api")
app.include_router(stories.router, prefix="/api")


@app.get("/api/health")
def health():
    return {"status": "ok", "service": "StoryBook API"}
