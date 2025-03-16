import logging
import sys
from pathlib import Path

def setup_logger():
    # Create logs directory if it doesn't exist
    logs_dir = Path("logs")
    logs_dir.mkdir(exist_ok=True)
    
    # Configure root logger
    logger = logging.getLogger()
    logger.setLevel(logging.INFO)
    
    # Remove existing handlers to avoid duplicate logs
    for handler in logger.handlers[:]:
        logger.removeHandler(handler)
    
    # Create formatters
    formatter = logging.Formatter(
        "%(asctime)s - %(name)s - %(levelname)s - %(message)s"
    )
    
    # Create console handler for output to console
    console_handler = logging.StreamHandler(sys.stdout)
    console_handler.setFormatter(formatter)
    console_handler.setLevel(logging.INFO)
    logger.addHandler(console_handler)
    
    # Create file handler for output to file
    file_handler = logging.FileHandler("logs/app.log")
    file_handler.setFormatter(formatter)
    file_handler.setLevel(logging.DEBUG) 
    logger.addHandler(file_handler)
    
    # Create auth file handler for authentication logs
    auth_handler = logging.FileHandler("logs/auth.log")
    auth_handler.setFormatter(formatter)
    auth_handler.setLevel(logging.DEBUG)
    
    # Configure auth logger specifically
    auth_logger = logging.getLogger("app.routes.auth")
    auth_logger.setLevel(logging.DEBUG)
    auth_logger.addHandler(auth_handler)
    
    return logger