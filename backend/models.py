import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from database import Base

class PredictionHistory(Base):
    """
    SQLAlchemy Database Model representing the history of AI animal species classification logs.
    """
    __tablename__ = "prediction_history"

    id = Column(Integer, primary_key=True, index=True)
    species = Column(String(100), nullable=False)          # Scientific name (e.g. "Panthera leo")
    common_name = Column(String(100), nullable=False)      # Common name (e.g. "Lion")
    confidence = Column(Float, nullable=False)            # Confidence score (0.0 to 1.0)
    prediction_time_ms = Column(Float, nullable=False)    # Inference speed in milliseconds
    image_base64 = Column(Text, nullable=False)           # Optimized base64 image thumbnail for rendering
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
