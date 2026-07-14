from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from database import get_db
from models import PredictionHistory
from schemas import HistoryResponse, PredictionResponse
from ml.inference import resolve_ecological_profile

router = APIRouter(prefix="/history", tags=["Prediction History"])

# Map common name to metadata dictionary key
COMMON_TO_KEY = {
    "Lion": "LION",
    "Tiger": "TIGER",
    "Cheetah": "CHEETAH",
    "African Elephant": "ELEPHANT",
    "Giant Panda": "PANDA",
    "Red Kangaroo": "KANGAROO"
}

@router.get("", response_model=List[HistoryResponse])
def get_history(
    search: Optional[str] = Query(None, description="Search by species common or scientific name"),
    db: Session = Depends(get_db)
):
    """
    Returns list of all logged animal predictions, sorted by newest first.
    Supports Optional text filtering.
    """
    query = db.query(PredictionHistory)
    
    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            (PredictionHistory.species.like(search_pattern)) | 
            (PredictionHistory.common_name.like(search_pattern))
        )
        
    return query.order_by(PredictionHistory.created_at.desc()).all()

@router.get("/{id}", response_model=PredictionResponse)
def get_history_detail(id: int, db: Session = Depends(get_db)):
    """
    Retrieves full details of a specific historic prediction by ID, 
    rebuilding habitat, diet, and description.
    """
    record = db.query(PredictionHistory).filter(PredictionHistory.id == id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Prediction record not found.")
        
    # Reconstruct dynamic metadata to save DB space
    metadata = resolve_ecological_profile(record.common_name)
    
    return PredictionResponse(
        id=record.id,
        species=record.species,
        common_name=record.common_name,
        confidence=record.confidence,
        prediction_time_ms=record.prediction_time_ms,
        description=metadata["description"],
        habitat=metadata["habitat"],
        diet=metadata["diet"],
        conservation_status=metadata["conservation_status"],
        image_base64=record.image_base64,
        created_at=record.created_at
    )

@router.delete("/{id}")
def delete_history_item(id: int, db: Session = Depends(get_db)):
    """
    Deletes a historical observation entry from the database.
    """
    record = db.query(PredictionHistory).filter(PredictionHistory.id == id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Prediction record not found.")
        
    db.delete(record)
    db.commit()
    return {"status": "success", "message": f"Successfully deleted record {id}"}

@router.delete("")
def clear_all_history(db: Session = Depends(get_db)):
    """
    Deletes all historical records from the database.
    """
    try:
        db.query(PredictionHistory).delete()
        db.commit()
        return {"status": "success", "message": "All history records successfully cleared."}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Failed to clear history: {str(e)}")
