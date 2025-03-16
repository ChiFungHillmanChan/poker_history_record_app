from pydantic import BaseModel, Field, EmailStr
from typing import Optional, List
from datetime import datetime

class UserBase(BaseModel):
    username: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None

class User(UserBase):
    id: int
    is_active: bool
    is_admin: bool = False
    created_at: datetime
    
    class Config:
        orm_mode = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    user_id: Optional[int] = None
    
class CommentBase(BaseModel):
    author_name: str
    comment: str

class CommentCreate(CommentBase):
    pass

class Comment(CommentBase):
    id: int
    hand_id: int
    created_at: datetime
    
    class Config:
        orm_mode = True

class ShareLinkBase(BaseModel):
    expires_at: Optional[datetime] = None

class ShareLinkCreate(ShareLinkBase):
    pass

class ShareLink(ShareLinkBase):
    id: int
    hand_id: int
    share_token: str
    created_at: datetime
    
    class Config:
        orm_mode = True

class OpponentCardBase(BaseModel):
    position: str
    cards: str
    
class OpponentCardCreate(OpponentCardBase):
    pass

class OpponentCard(OpponentCardBase):
    id: int
    hand_id: int
    
    class Config:
        orm_mode = True

class HandBase(BaseModel):
    stake: str
    table_type: str
    hero_position: str
    effective_stack: float
    hero_cards: str
    action_preflop: str

    pot_flop: Optional[float] = None
    flop_cards: Optional[str] = None
    flop_texture_ids: Optional[List[int]] = None
    
    action_postflop: Optional[str] = None

    pot_turn: Optional[float] = None
    turn_card: Optional[str] = None
    action_turn: Optional[str] = None

    pot_river: Optional[float] = None
    river_card: Optional[str] = None
    action_river: Optional[str] = None

    notes: Optional[str] = None

class HandCreate(HandBase):
    opponent_cards: Optional[List[OpponentCardCreate]] = None

class HandUpdate(HandBase):
    stake: Optional[str] = None
    table_type: Optional[str] = None
    hero_position: Optional[str] = None
    effective_stack: Optional[float] = None
    hero_cards: Optional[str] = None
    action_preflop: Optional[str] = None
    opponent_cards: Optional[List[OpponentCardCreate]] = None

class Hand(HandBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        orm_mode = True

class HandDetail(Hand):
    comments: List[Comment] = []
    share_links: List[ShareLink] = []
    opponent_cards: List[OpponentCard] = []

class FlopTextureBase(BaseModel):
    name: str
    description: Optional[str] = None

class FlopTextureCreate(FlopTextureBase):
    pass

class FlopTexture(FlopTextureBase):
    id: int
    user_id: Optional[int] = None 
    is_default: bool
    
    class Config:
        orm_mode = True