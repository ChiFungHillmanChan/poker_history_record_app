import logging
from datetime import datetime, timedelta
from typing import Optional
from passlib.context import CryptContext
from jose import JWTError, jwt

import os
import secrets
# Set up logger
logger = logging.getLogger(__name__)

# Configuration - in a real app, move these to environment variables
SECRET_KEY = os.environ.get("SECRET_KEY")
if not SECRET_KEY:
    if os.environ.get("ENVIRONMENT") == "production":
        raise RuntimeError("SECRET_KEY environment variable not set in production!")
    SECRET_KEY = secrets.token_hex(32)
    
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Password hashing
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def verify_password(plain_password, hashed_password):
    """Verify a password against a hash."""
    logger.debug("Verifying password")
    try:
        result = pwd_context.verify(plain_password, hashed_password)
        logger.debug(f"Password verification result: {result}")
        return result
    except Exception as e:
        logger.error(f"Error verifying password: {str(e)}")
        return False

def get_password_hash(password):
    """Generate a password hash."""
    logger.debug("Generating password hash")
    try:
        hashed = pwd_context.hash(password)
        # Log partial hash for debugging (don't log the full hash for security)
        logger.debug(f"Generated hash starting with: {hashed[:10]}...")
        return hashed
    except Exception as e:
        logger.error(f"Error generating password hash: {str(e)}")
        raise

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """Create a JWT access token."""
    logger.debug(f"Creating access token with data: {data}")
    
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    
    try:
        encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
        logger.debug("JWT token successfully created")
        return encoded_jwt
    except Exception as e:
        logger.error(f"Error creating JWT token: {str(e)}")
        raise

def decode_access_token(token: str):
    """Decode and validate a JWT access token."""
    logger.debug("Decoding access token")
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id: Optional[int] = payload.get("sub")
        if user_id is None:
            logger.warning("Token missing 'sub' claim")
            return None
        logger.debug(f"Token decoded successfully for user_id: {user_id}")
        return {"user_id": user_id}
    except JWTError as e:
        logger.warning(f"JWT error decoding token: {str(e)}")
        return None
    except Exception as e:
        logger.error(f"Unexpected error decoding token: {str(e)}")
        return None