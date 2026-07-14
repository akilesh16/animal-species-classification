import os
from pathlib import Path
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # App base paths
    BASE_DIR: Path = Path(__file__).resolve().parent.parent
    WORKSPACE_ROOT: Path = BASE_DIR.parent
    
    # Environment configs
    ENV: str = os.getenv("ENV", "development")
    PORT: int = int(os.getenv("PORT", 8000))
    HOST: str = "0.0.0.0"
    
    # Database configuration (Defaults to SQLite for easy local dev)
    database_url_raw: str = os.getenv("DATABASE_URL", "sqlite:///./wildlife.db")
    
    @property
    def DATABASE_URL(self) -> str:
        # SQLAlchemy requires 'postgresql://' instead of Heroku/Render's default 'postgres://'
        if self.database_url_raw.startswith("postgres://"):
            return self.database_url_raw.replace("postgres://", "postgresql://", 1)
        return self.database_url_raw
        
    # ML model location
    MODEL_DIR: Path = WORKSPACE_ROOT / "model"
    
    # CORS setup - support comma separated list of origins
    CORS_ORIGINS: list = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "*"  # Fallback for dynamic Vercel previews; restricts to specific hosts in production if desired
    ]
    
    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
