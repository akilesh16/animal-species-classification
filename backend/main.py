import sys
from pathlib import Path

# Set up system path so imports work correctly when running inside backend/ or from root
backend_dir = Path(__file__).resolve().parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from config import settings
from database import engine, Base
from routes import predict, history, info

# Initialize FastAPI App
app = FastAPI(
    title="AI Animal Species Classification API",
    description="A production-ready Deep Learning API utilizing PyTorch MobileNetV2 Transfer Learning to classify animal species and retrieve ecological data.",
    version="1.0.0"
)

# Set up CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Startup event triggers
@app.on_event("startup")
def startup_event():
    """
    Code block run prior to receiving requests. 
    Verifies database connection and that the animal classifier weights and metrics are available.
    """
    print("Initializing database schemas...")
    try:
        Base.metadata.create_all(bind=engine)
        print("Database schemas initialized successfully.")
    except Exception as e:
        print(f"Database initialization failed: {str(e)}")
        # If SQLite fails or PostgreSQL is down, we still want the API to start in degraded mode
        
    print("Checking model weight files...")
    workspace_root = Path(__file__).resolve().parent.parent
    model_path = workspace_root / "model" / "animal_model.pth"
    if not model_path.exists():
        print("Trained model weights missing. Triggering pipeline training...")
        from ml.trainer import train_and_evaluate
        train_and_evaluate()
    else:
        print("Trained model weights verified.")
    print("Startup complete. Database tables validated.")

# Include Endpoint Routers
app.include_router(predict.router)
app.include_router(history.router)
app.include_router(info.router)

@app.get("/")
def read_root():
    """
    Root endpoint serving basic deployment info.
    """
    return {
        "title": "AI Medical Image Disease Detection System API",
        "version": "1.0.0",
        "docs_url": "/docs",
        "redoc_url": "/redoc",
        "status": "active"
    }

if __name__ == "__main__":
    # In production, Render passes the PORT env variable and uvicorn binds to 0.0.0.0
    uvicorn.run(
        "backend.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=settings.ENV == "development"
    )
