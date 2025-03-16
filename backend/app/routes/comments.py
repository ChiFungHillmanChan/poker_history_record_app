from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import Comment as CommentModel, Hand as HandModel
from app.schemas.schemas import Comment, CommentCreate

router = APIRouter()

@router.post("/{hand_id}/comments", response_model=Comment)
def create_comment(
    hand_id: int, 
    comment: CommentCreate, 
    db: Session = Depends(get_db)
):
    db_hand = db.query(HandModel).filter(HandModel.id == hand_id).first()
    if db_hand is None:
        raise HTTPException(status_code=404, detail="Hand not found")
    
    db_comment = CommentModel(**comment.dict(), hand_id=hand_id)
    db.add(db_comment)
    db.commit()
    db.refresh(db_comment)
    return db_comment

@router.get("/{hand_id}/comments", response_model=List[Comment])
def read_comments(
    hand_id: int, 
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db)
):
    db_hand = db.query(HandModel).filter(HandModel.id == hand_id).first()
    if db_hand is None:
        raise HTTPException(status_code=404, detail="Hand not found")
    
    comments = db.query(CommentModel)\
                .filter(CommentModel.hand_id == hand_id)\
                .offset(skip)\
                .limit(limit)\
                .all()
    
    return comments