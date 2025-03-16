from sqlalchemy.orm import Session
from app.models.models import FlopTexture

def seed_default_flop_textures(db: Session):
    # Check if default textures already exist
    if db.query(FlopTexture).filter(FlopTexture.is_default == True).count() > 0:
        return
    
    # Use system user ID (1) or None for default textures
    default_user_id = 1
    
    default_textures = [
        {"name": "Ace-High", "description": "Flop with an Ace", "is_default": True, "user_id": default_user_id},
        {"name": "King-High", "description": "Flop with a King and no Ace", "is_default": True, "user_id": default_user_id},
        {"name": "Paired", "description": "Flop with a pair", "is_default": True, "user_id": default_user_id},
        {"name": "Monotone", "description": "Flop with all cards of the same suit", "is_default": True, "user_id": default_user_id},
        {"name": "Connected", "description": "Flop with connected cards", "is_default": True, "user_id": default_user_id},
        {"name": "Low", "description": "Flop with no cards higher than 9", "is_default": True, "user_id": default_user_id},
        {"name": "Rainbow", "description": "Flop with three different suits", "is_default": True, "user_id": default_user_id},
        {"name": "Two-tone", "description": "Flop with two cards of the same suit", "is_default": True, "user_id": default_user_id},
        {"name": "Broadway", "description": "Flop with at least two Broadway cards", "is_default": True, "user_id": default_user_id},
    ]
    
    for texture in default_textures:
        db_texture = FlopTexture(**texture)
        db.add(db_texture)
    
    db.commit()