from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import uuid
from datetime import datetime, timedelta

from app.database import get_db
from app.models.models import ShareLink as ShareLinkModel, Hand as HandModel
from app.schemas.schemas import ShareLink, ShareLinkCreate, HandDetail

router = APIRouter()

@router.post("/{hand_id}/share", response_model=ShareLink)
def create_share_link(
    hand_id: int, 
    share_link: ShareLinkCreate = None, 
    db: Session = Depends(get_db)
):
    db_hand = db.query(HandModel).filter(HandModel.id == hand_id).first()
    if db_hand is None:
        raise HTTPException(status_code=404, detail="Hand not found")
    
    # If no share link data provided, create with defaults
    if share_link is None:
        share_link = ShareLinkCreate()
    
    db_share_link = ShareLinkModel(
        hand_id=hand_id,
        expires_at=share_link.expires_at
    )
    
    db.add(db_share_link)
    db.commit()
    db.refresh(db_share_link)
    return db_share_link

@router.get("/{share_token}", response_model=HandDetail)
def read_shared_hand(share_token: str, db: Session = Depends(get_db)):
    db_share_link = db.query(ShareLinkModel)\
                      .filter(ShareLinkModel.share_token == share_token)\
                      .first()
    
    if db_share_link is None:
        raise HTTPException(status_code=404, detail="Shared link not found")
    
    # Check if the link has expired
    if db_share_link.expires_at and db_share_link.expires_at < datetime.now():
        raise HTTPException(status_code=410, detail="Shared link has expired")
    
    hand = db_share_link.hand
    return hand