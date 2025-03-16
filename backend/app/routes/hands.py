from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import Hand as HandModel, OpponentCard as OpponentCardModel, User as UserModel
from app.schemas.schemas import Hand, HandCreate, HandUpdate, HandDetail
from app.utils.dependencies import get_current_user
router = APIRouter()

@router.post("/", response_model=Hand)
def create_hand(
    hand: HandCreate, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    # Create the hand first without many-to-many relations
    hand_data = hand.dict(exclude={"opponent_cards", "flop_texture_ids"})
    db_hand = HandModel(**hand_data, user_id=current_user.id)
    db.add(db_hand)
    db.commit()
    db.refresh(db_hand)
    
    # Now add opponent cards if they exist
    if hand.opponent_cards:
        for opp_card in hand.opponent_cards:
            if opp_card.position and opp_card.cards:  # Only add if both position and cards are provided
                db_opp_card = OpponentCardModel(
                    hand_id=db_hand.id,
                    position=opp_card.position,
                    cards=opp_card.cards
                )
                db.add(db_opp_card)
        
        db.commit()
        db.refresh(db_hand)
    
    if hand.flop_texture_ids:
        textures = db.query(FlopTextureModel).filter(
            FlopTextureModel.id.in_(hand.flop_texture_ids)
        ).all()
        db_hand.flop_textures = textures
        db.commit()

    return db_hand

# In hands.py
@router.get("/", response_model=List[Hand])
def read_hands(
    skip: int = 0, 
    limit: int = 100,
    stake: Optional[str] = None,
    table_type: Optional[str] = None,
    hero_position: Optional[str] = None,
    flop_texture: Optional[str] = None,
    min_pot_size: Optional[float] = None,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)  # Add current_user parameter
):
    query = db.query(HandModel).filter(HandModel.user_id == current_user.id)  # Filter by user_id
    
    if stake:
        query = query.filter(HandModel.stake == stake)
    if table_type:
        query = query.filter(HandModel.table_type == table_type)
    if hero_position:
        query = query.filter(HandModel.hero_position == hero_position)
    if min_pot_size:
        query = query.filter(HandModel.pot_flop >= min_pot_size)
    if flop_texture:
        query = query.filter(HandModel.flop_texture == flop_texture)
    
    hands = query.offset(skip).limit(limit).all()
    return hands

@router.put("/{hand_id}", response_model=Hand)
def update_hand(
    hand_id: int, 
    hand: HandUpdate, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    db_hand = db.query(HandModel).filter(
        HandModel.id == hand_id, 
        HandModel.user_id == current_user.id  # Add user_id check
    ).first()
    
    if db_hand is None:
        raise HTTPException(status_code=404, detail="Hand not found or access denied")
    
    # Update hand fields (excluding opponent_cards)
    update_data = hand.dict(exclude_unset=True, exclude={"opponent_cards", "flop_texture_ids"})
    for key, value in update_data.items():
        setattr(db_hand, key, value)
    
    # Handle opponent cards update if provided
    if "opponent_cards" in hand.dict(exclude_unset=True):
        # First, delete existing opponent cards for this hand
        db.query(OpponentCardModel).filter(OpponentCardModel.hand_id == hand_id).delete()
        
        # Then add the new ones
        if hand.opponent_cards:
            for opp_card in hand.opponent_cards:
                if opp_card.position and opp_card.cards:
                    db_opp_card = OpponentCardModel(
                        hand_id=db_hand.id,
                        position=opp_card.position,
                        cards=opp_card.cards
                    )
                    db.add(db_opp_card)
    if "flop_texture_ids" in hand.dict(exclude_unset=True):
        if hand.flop_texture_ids:
            textures = db.query(FlopTextureModel).filter(
                FlopTextureModel.id.in_(hand.flop_texture_ids)
            ).all()
            db_hand.flop_textures = textures
        else:
            db_hand.flop_textures = []
            
    db.commit()
    db.refresh(db_hand)
    return db_hand

@router.delete("/{hand_id}")
def delete_hand(
    hand_id: int, 
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)  # Add current_user parameter
):
    db_hand = db.query(HandModel).filter(
        HandModel.id == hand_id,
        HandModel.user_id == current_user.id  # Add user_id check
    ).first()
    
    if db_hand is None:
        raise HTTPException(status_code=404, detail="Hand not found or access denied")
    
    db.delete(db_hand)
    db.commit()
    return {"detail": "Hand deleted successfully"}


@router.get("/{hand_id}", response_model=HandDetail)
def read_hand(
    hand_id: int,
    db: Session = Depends(get_db),
    current_user: UserModel = Depends(get_current_user)
):
    # Find the hand by ID and ensure it belongs to the current user
    db_hand = db.query(HandModel).filter(
        HandModel.id == hand_id,
        HandModel.user_id == current_user.id
    ).first()
    
    if db_hand is None:
        raise HTTPException(status_code=404, detail="Hand not found or access denied")
    
    return db_hand

# router.get("/", response_model=List[Hand])
# def read_hands(
#     skip: int = 0, 
#     limit: int = 100,
#     stake: Optional[str] = None,
#     table_type: Optional[str] = None,
#     hero_position: Optional[str] = None,
#     flop_texture: Optional[str] = None,
#     min_pot_size: Optional[float] = None,
#     db: Session = Depends(get_db)
# ):
#     query = db.query(HandModel)
    
#     if stake:
#         query = query.filter(HandModel.stake == stake)
#     if table_type:
#         query = query.filter(HandModel.table_type == table_type)
#     if hero_position:
#         query = query.filter(HandModel.hero_position == hero_position)
#     if min_pot_size:
#         query = query.filter(HandModel.pot_flop >= min_pot_size)
    
#     # Flop texture filtering can be expanded with more complex logic
#     # This is a simple implementation
#     if flop_texture:
#         if flop_texture.lower() == "ace-high":
#             query = query.filter(HandModel.flop_cards.like("%A%"))
#         elif flop_texture.lower() == "king-high":
#             query = query.filter(HandModel.flop_cards.like("%K%"))
#         elif flop_texture.lower() == "paired":
#             # This is a simplistic approach - actual implementation would be more complex
#             pass
    
#     hands = query.offset(skip).limit(limit).all()
#     return hands