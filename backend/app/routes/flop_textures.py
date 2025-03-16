from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import FlopTexture as FlopTextureModel, User as UserModel
from app.schemas.schemas import FlopTexture, FlopTextureCreate
from app.routes.auth import get_current_user

router = APIRouter()

@router.get("/public", response_model=List[FlopTexture])
def read_public_flop_textures(
    db: Session = Depends(get_db)
):
    # Get only default textures
    textures = db.query(FlopTextureModel).filter(
        FlopTextureModel.is_default == True
    ).all()
    
    return textures

@router.post("/", response_model=FlopTexture)
def create_flop_texture(
    flop_texture: FlopTextureCreate, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    db_flop_texture = FlopTextureModel(
        **flop_texture.dict(),
        user_id=current_user.id,
        is_default=False
    )
    db.add(db_flop_texture)
    db.commit()
    db.refresh(db_flop_texture)
    return db_flop_texture

@router.get("/", response_model=List[FlopTexture])
def read_flop_textures(
    skip: int = 0, 
    limit: int = 100, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    # Get default textures and user-specific textures
    textures = db.query(FlopTextureModel).filter(
        (FlopTextureModel.is_default == True) | 
        (FlopTextureModel.user_id == current_user.id)
    ).offset(skip).limit(limit).all()
    
    return textures

@router.delete("/{texture_id}")
def delete_flop_texture(
    texture_id: int, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    db_texture = db.query(FlopTextureModel).filter(FlopTextureModel.id == texture_id).first()
    
    if db_texture is None:
        raise HTTPException(status_code=404, detail="Texture not found")
    
    # Don't allow deleting default textures or textures belonging to other users
    if db_texture.is_default:
        raise HTTPException(status_code=403, detail="Cannot delete default textures")
    
    if db_texture.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Cannot delete textures belonging to other users")
    
    db.delete(db_texture)
    db.commit()
    
    return {"detail": "Texture deleted successfully"}