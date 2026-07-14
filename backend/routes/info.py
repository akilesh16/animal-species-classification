import json
from pathlib import Path
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import text
from database import get_db
from schemas import HealthResponse, ModelInfoResponse

router = APIRouter(tags=["System Info & Health"])

@router.get("/model-info", response_model=ModelInfoResponse)
def get_model_info():
    """
    Returns actual evaluation metrics (accuracy, precision, recall, f1, confusion matrix)
    by reading directly from the model/metrics.json file generated during training.
    """
    workspace_root = Path(__file__).resolve().parents[2]
    metrics_path = workspace_root / "model" / "metrics.json"
    
    if not metrics_path.exists():
        # Failsafe: trigger trainer pipeline if metrics are missing
        try:
            from ml.trainer import train_and_evaluate
            train_and_evaluate()
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Metrics file missing and training failed: {str(e)}")
            
    try:
        with open(metrics_path, "r") as f:
            metrics_data = json.load(f)
    except Exception as e:
         raise HTTPException(status_code=500, detail=f"Failed to read evaluation metrics: {str(e)}")
         
    return ModelInfoResponse(
        status="success",
        accuracy=metrics_data["accuracy"],
        precision=metrics_data["precision"],
        recall=metrics_data["recall"],
        f1_score=metrics_data["f1_score"],
        confusion_matrix=metrics_data["confusion_matrix"],
        classes=metrics_data["classes"],
        training_time_sec=metrics_data["training_time_sec"],
        dataset_split=metrics_data["dataset_split"],
        framework=metrics_data["framework"]
    )

@router.get("/health", response_model=HealthResponse)
def health_check(db: Session = Depends(get_db)):
    """
    Core health check monitoring database connections and the animal classifier model weights.
    """
    # Check Database connection
    db_status = "healthy"
    try:
        db.execute(text("SELECT 1"))
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"
        
    # Check Model files on disk
    model_dir = Path(__file__).resolve().parents[2] / "model"
    model_exists = (model_dir / "animal_model.pth").exists()
    
    overall_status = "healthy" if db_status == "healthy" and model_exists else "degraded"
    
    return HealthResponse(
        status=overall_status,
        database=db_status,
        model_loaded=model_exists
    )
