import uuid
from sqlalchemy import Column, String, Integer, Float, Text, ForeignKey, DateTime, func, Boolean, Table
from sqlalchemy.orm import relationship
from datetime import datetime

from app.database import Base

hand_flop_textures = Table(
    "hand_flop_textures",
    Base.metadata,
    Column("hand_id", Integer, ForeignKey("hands.id", ondelete="CASCADE"), primary_key=True),
    Column("flop_texture_id", Integer, ForeignKey("flop_textures.id", ondelete="CASCADE"), primary_key=True)
)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    is_admin = Column(Boolean, default=False)

    # Relationships - each user can have many hands
    hands = relationship("Hand", back_populates="user")
    flop_textures = relationship("FlopTexture", back_populates="user")

class FlopTexture(Base):
    __tablename__ = "flop_textures"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    name = Column(String, index=True)
    description = Column(String, nullable=True)
    is_default = Column(Boolean, default=False)
    
    # Relationship with the user
    user = relationship("User", back_populates="flop_textures")

class Hand(Base):
    __tablename__ = "hands"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"))
    
    # And this relationship references the User class
    user = relationship("User", back_populates="hands")

    stake = Column(String, index=True)
    table_type = Column(String, index=True)
    hero_position = Column(String, index=True)
    effective_stack = Column(Float)
    hero_cards = Column(String)
    
    action_preflop = Column(Text)
    pot_flop = Column(Float, nullable=True)
    flop_cards = Column(String, nullable=True)
    action_postflop = Column(Text, nullable=True)
    flop_textures = relationship(
        "FlopTexture", 
        secondary=hand_flop_textures,
        backref="hands"
    )
    
    pot_turn = Column(Float, nullable=True)
    turn_card = Column(String, nullable=True)
    action_turn = Column(Text, nullable=True)
    
    pot_river = Column(Float, nullable=True)
    river_card = Column(String, nullable=True)
    action_river = Column(Text, nullable=True)
    
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    comments = relationship("Comment", back_populates="hand", cascade="all, delete-orphan")
    share_links = relationship("ShareLink", back_populates="hand", cascade="all, delete-orphan")
    opponent_cards = relationship("OpponentCard", back_populates="hand", cascade="all, delete-orphan")


class Comment(Base):
    __tablename__ = "comments"

    id = Column(Integer, primary_key=True, index=True)
    hand_id = Column(Integer, ForeignKey("hands.id", ondelete="CASCADE"))
    author_name = Column(String)
    comment = Column(Text)
    created_at = Column(DateTime, default=func.now())
    
    hand = relationship("Hand", back_populates="comments")


class ShareLink(Base):
    __tablename__ = "share_links"

    id = Column(Integer, primary_key=True, index=True)
    hand_id = Column(Integer, ForeignKey("hands.id", ondelete="CASCADE"))
    share_token = Column(String, unique=True, index=True, default=lambda: str(uuid.uuid4()))
    created_at = Column(DateTime, default=func.now())
    expires_at = Column(DateTime, nullable=True)
    
    hand = relationship("Hand", back_populates="share_links")


class OpponentCard(Base):
    __tablename__ = "opponent_cards"
    
    id = Column(Integer, primary_key=True, index=True)
    hand_id = Column(Integer, ForeignKey("hands.id", ondelete="CASCADE"))
    position = Column(String, index=True)  # Opponent's position (e.g., "UTG", "BB")
    cards = Column(String)  # Card string representation (e.g., "AhKh")
    
    hand = relationship("Hand", back_populates="opponent_cards")