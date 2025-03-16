import logging
from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware

from app.routes import hands, comments, share, auth, flop_textures, admin
from app.database import engine, Base, get_db 
from app.seed import seed_default_flop_textures
from app.utils.logging import setup_logger
import os 
# Set up logging
logger = setup_logger()

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Poker Hand History API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ.get("ALLOWED_ORIGINS", "").split(",")],  # Replace wildcard
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add request logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    logger.info(f"Request: {request.method} {request.url}")
    response = await call_next(request)
    logger.info(f"Response: {response.status_code}")
    return response

# Include routers
app.include_router(auth.router, prefix="/api/auth", tags=["authentication"])
app.include_router(hands.router, prefix="/api/hands", tags=["hands"])
app.include_router(comments.router, prefix="/api/hands", tags=["comments"])
app.include_router(share.router, prefix="/api/share", tags=["share"])
app.include_router(flop_textures.router, prefix="/api/flop-textures", tags=["flop-textures"])
app.include_router(admin.router, prefix="/api/admin", tags=["admin"])

@app.get("/")
def read_root():
    logger.info("Root endpoint accessed")
    return {"message": "Welcome to Poker Hand History API"}

@app.on_event("startup")
async def startup_event():
    db = next(get_db())
    seed_default_flop_textures(db)