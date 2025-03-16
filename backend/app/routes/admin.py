from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

from app.database import get_db
from app.models.models import User as UserModel, Hand as HandModel
from app.schemas.schemas import User, Hand
from app.routes.auth import get_current_user, is_admin

router = APIRouter()

@router.get("/users", response_model=List[User])
def get_all_users(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    # Check if user is admin
    if not is_admin(current_user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access admin features"
        )
    
    users = db.query(UserModel).offset(skip).limit(limit).all()
    return users

@router.get("/user-stats", response_model=List[dict])
def get_user_stats(
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    # Check if user is admin
    if not is_admin(current_user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access admin features"
        )
    
    # Get user statistics using SQL functions
    stats = db.query(
        UserModel.id,
        UserModel.username,
        UserModel.email,
        UserModel.is_active,
        UserModel.created_at,
        func.count(HandModel.id).label("hand_count")
    ).outerjoin(
        HandModel
    ).group_by(
        UserModel.id
    ).order_by(
        desc("hand_count")
    ).all()
    
    # Convert to dictionary
    result = []
    for stat in stats:
        result.append({
            "id": stat.id,
            "username": stat.username,
            "email": stat.email,
            "is_active": stat.is_active,
            "created_at": stat.created_at,
            "hand_count": stat.hand_count
        })
    
    return result

@router.get("/recent-hands", response_model=List[Hand])
def get_recent_hands(
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    # Check if user is admin
    if not is_admin(current_user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access admin features"
        )
    
    # Get the most recent hands from all users
    hands = db.query(HandModel).order_by(
        desc(HandModel.created_at)
    ).limit(limit).all()
    
    return hands

@router.get("/deactivate-user/{user_id}")
def deactivate_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    # Check if user is admin
    if not is_admin(current_user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access admin features"
        )
    
    # Find the user
    user = db.query(UserModel).filter(UserModel.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Don't allow deactivating another admin
    if is_admin(user) and user.id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Cannot deactivate another admin user"
        )
    
    # Update the user's active status
    user.is_active = False
    db.commit()
    
    return {"detail": f"User {user.username} has been deactivated"}

@router.get("/activate-user/{user_id}")
def activate_user(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    # Check if user is admin
    if not is_admin(current_user):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to access admin features"
        )
    
    # Find the user
    user = db.query(UserModel).filter(UserModel.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found"
        )
    
    # Update the user's active status
    user.is_active = True
    db.commit()
    
    return {"detail": f"User {user.username} has been activated"}