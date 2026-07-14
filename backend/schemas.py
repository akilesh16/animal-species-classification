from pydantic import BaseModel
from datetime import datetime
from typing import List, Dict, Any

class PredictionResponse(BaseModel):
    id: int
    species: str
    common_name: str
    confidence: float
    prediction_time_ms: float
    description: str
    habitat: str
    diet: str
    conservation_status: str
    image_base64: str
    created_at: datetime

    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }

class HistoryResponse(BaseModel):
    id: int
    species: str
    common_name: str
    confidence: float
    prediction_time_ms: float
    image_base64: str
    created_at: datetime

    class Config:
        from_attributes = True
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }

class HealthResponse(BaseModel):
    status: str
    database: str
    model_loaded: bool

class ModelInfoResponse(BaseModel):
    status: str
    accuracy: float
    precision: float
    recall: float
    f1_score: float
    confusion_matrix: List[List[int]]
    classes: List[str]
    training_time_sec: float
    dataset_split: Dict[str, int]
    framework: str
