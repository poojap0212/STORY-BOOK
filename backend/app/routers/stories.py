from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, File, UploadFile, Form
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List, Optional
import io

from ..database import get_db
from ..models import User, Story
from ..schemas import StoryCreate, StoryOut, StoryListItem, MessageResponse
from ..auth import get_verified_user
from ..services.gemini_service import generate_story

router = APIRouter(prefix="/stories", tags=["Stories"])


@router.post("/generate", response_model=StoryOut, status_code=201)
async def create_story(
    prompt: Optional[str] = Form(None),
    genre: Optional[str] = Form(None),
    language: str = Form("English"),
    audio: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_verified_user),
):
    audio_bytes = None
    if audio:
        audio_bytes = await audio.read()
        
    try:
        result = generate_story(prompt, current_user.age_group, genre, audio_bytes, language)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Story generation failed: {str(e)}")

    db_prompt = prompt or "[Voice Prompt]"

    story = Story(
        user_id=current_user.id,
        title=result["title"],
        prompt=db_prompt,
        content=result["content"],
        genre=genre,
        language=language,
        age_group=current_user.age_group,
    )
    db.add(story)
    db.commit()
    db.refresh(story)
    return story


@router.get("/", response_model=List[StoryListItem])
def list_stories(
    skip: int = 0,
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_verified_user),
):
    stories = (
        db.query(Story)
        .filter(Story.user_id == current_user.id)
        .order_by(Story.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return stories


@router.get("/{story_id}", response_model=StoryOut)
def get_story(
    story_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_verified_user),
):
    story = db.query(Story).filter(Story.id == story_id, Story.user_id == current_user.id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    return story


@router.delete("/{story_id}", response_model=MessageResponse)
def delete_story(
    story_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_verified_user),
):
    story = db.query(Story).filter(Story.id == story_id, Story.user_id == current_user.id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")
    db.delete(story)
    db.commit()
    return {"message": "Story deleted successfully"}


@router.get("/{story_id}/tts")
def text_to_speech(
    story_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_verified_user),
):
    """
    Returns story content as plain text for Web Speech API TTS on the frontend.
    This endpoint streams the story text so the frontend can use SpeechSynthesis.
    """
    story = db.query(Story).filter(Story.id == story_id, Story.user_id == current_user.id).first()
    if not story:
        raise HTTPException(status_code=404, detail="Story not found")

    return {"title": story.title, "content": story.content}
