import logging
from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status, Request, Form
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.models import User
from app.schemas.schemas import UserCreate, User as UserSchema, Token
from app.utils.security import (
    verify_password, 
    get_password_hash, 
    create_access_token, 
    ACCESS_TOKEN_EXPIRE_MINUTES
)
from app.utils.dependencies import get_current_user

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter()

def is_admin(user):
    return user.is_admin

@router.post("/register", response_model=UserSchema)
async def register_user(
    request: Request, 
    user_data: UserCreate, 
    db: Session = Depends(get_db)
):
    """Register a new user."""
    # Log client info
    client_host = request.client.host if request.client else "unknown"
    logger.info(f"Registration attempt from {client_host} for username: {user_data.username}, email: {user_data.email}")
    
    # Check if username already exists
    db_user = db.query(User).filter(User.username == user_data.username).first()
    if db_user:
        logger.warning(f"Registration failed: Username '{user_data.username}' already exists")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Username already registered"
        )
    
    # Check if email already exists
    db_user = db.query(User).filter(User.email == user_data.email).first()
    if db_user:
        logger.warning(f"Registration failed: Email '{user_data.email}' already exists")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, 
            detail="Email already registered"
        )
    
    try:
        # Create new user
        hashed_password = get_password_hash(user_data.password)
        logger.debug(f"Created hashed password for user {user_data.username}")
        
        db_user = User(
            username=user_data.username,
            email=user_data.email,
            hashed_password=hashed_password
        )
        
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        
        logger.info(f"Successfully registered user: {user_data.username} (ID: {db_user.id})")
        return db_user
        
    except Exception as e:
        logger.error(f"Error during user registration: {str(e)}")
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred during registration"
        )

@router.post("/login", response_model=Token)
async def login(
    request: Request,
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """Authenticate a user and return a JWT token."""
    # Log client info
    client_host = request.client.host if request.client else "unknown"
    logger.info(f"Login attempt from {client_host} for username/email: {form_data.username}")
    
    # Log the form data for debugging
    logger.debug(f"Login form data - username: {form_data.username}, password length: {len(form_data.password) if form_data.password else 0}")
    
    # First try to find user by email (which is what we expect)
    user = db.query(User).filter(User.email == form_data.username).first()
    
    if not user:
        # If not found by email, try by username as fallback
        logger.debug(f"User not found by email, trying username")
        user = db.query(User).filter(User.username == form_data.username).first()
    
    if not user:
        logger.warning(f"Login failed: User with email/username '{form_data.username}' not found")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email/username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Log user details for debugging (without sensitive info)
    logger.debug(f"Found user: ID={user.id}, username={user.username}, email={user.email}")
    
    # Verify password
    is_password_correct = verify_password(form_data.password, user.hashed_password)
    
    if not is_password_correct:
        logger.warning(f"Login failed: Invalid password for user '{user.username}'")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email/username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create access token
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        data={"sub": str(user.id)},
        expires_delta=access_token_expires
    )
    
    logger.info(f"User '{user.username}' successfully logged in")
    return {"access_token": access_token, "token_type": "bearer"}

@router.get("/me", response_model=UserSchema)
async def read_users_me(
    request: Request,
    current_user: User = Depends(get_current_user)
):
    """Get the current authenticated user's information."""
    client_host = request.client.host if request.client else "unknown"
    logger.info(f"User info request from {client_host} for user: {current_user.username}")
    return current_user

@router.post("/test-form")
async def test_form_data(
    request: Request,
    username: str = Form(...),
    password: str = Form(...)
):
    """Test endpoint for form data handling."""
    logger.info(f"Test form data received - username: {username}, password length: {len(password)}")
    return {"message": "Form data received successfully", "username": username}