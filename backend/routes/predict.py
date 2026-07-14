import base64
import os
import io
from pathlib import Path
import uuid
from PIL import Image
from fastapi import APIRouter, Depends, File, Form, UploadFile, HTTPException
from sqlalchemy.orm import Session
from database import get_db
from models import PredictionHistory
from schemas import PredictionResponse
from ml.inference import predict_animal

router = APIRouter(tags=["AI Prediction"])

@router.post("/predict", response_model=PredictionResponse)
async def predict(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """
    Accepts an uploaded animal image.
    Executes downscaling, runs PyTorch MobileNetV2 inference, saves details in DB,
    and returns ecological description, habitat, diet, and conservation status.
    """
    # Validate file type
    content_type = file.content_type or ""
    if not content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Invalid file type. Uploaded file must be an image.")
        
    # Setup temp upload path using pathlib
    temp_dir = Path(__file__).resolve().parent.parent / "temp_uploads"
    temp_dir.mkdir(parents=True, exist_ok=True)
    
    # Save with uuid to prevent concurrent filename collisions
    file_suffix = Path(file.filename or "upload.png").suffix or ".png"
    temp_filename = f"{uuid.uuid4()}{file_suffix}"
    temp_file_path = temp_dir / temp_filename
    
    try:
        # Read contents
        contents = await file.read()
        if not contents:
            raise HTTPException(status_code=400, detail="Uploaded file is empty.")
            
        # Write to temporary file for high-res model inference
        with open(temp_file_path, "wb") as buffer:
            buffer.write(contents)
            
        # Generate optimized downscaled base64 image for DB storage and PDF rendering
        try:
            with Image.open(io.BytesIO(contents)) as pil_img:
                pil_img.thumbnail((512, 512))
                # Convert grayscale or alpha channel modes to RGB for JPEG formatting
                if pil_img.mode in ("RGBA", "P", "L"):
                    pil_img = pil_img.convert("RGB")
                
                buffer_io = io.BytesIO()
                pil_img.save(buffer_io, format="JPEG", quality=85)
                optimized_data = buffer_io.getvalue()
                base64_data = base64.b64encode(optimized_data).decode('utf-8')
                image_base64 = f"data:image/jpeg;base64,{base64_data}"
        except Exception as img_err:
            print(f"PIL compression failed: {str(img_err)}")
            base64_data = base64.b64encode(contents).decode('utf-8')
            image_base64 = f"data:{content_type or 'image/png'};base64,{base64_data}"
            
        # Execute PyTorch Deep Learning inference
        prediction = predict_animal(str(temp_file_path))
        
        # Commit to SQL database history
        db_history = PredictionHistory(
            species=prediction["species"],
            common_name=prediction["common_name"],
            confidence=prediction["confidence"],
            prediction_time_ms=prediction["prediction_time_ms"],
            image_base64=image_base64
        )
        db.add(db_history)
        db.commit()
        db.refresh(db_history)
        
        # Assemble composite API response
        return PredictionResponse(
            id=db_history.id,
            species=db_history.species,
            common_name=db_history.common_name,
            confidence=db_history.confidence,
            prediction_time_ms=db_history.prediction_time_ms,
            description=prediction["description"],
            habitat=prediction["habitat"],
            diet=prediction["diet"],
            conservation_status=prediction["conservation_status"],
            image_base64=db_history.image_base64,
            created_at=db_history.created_at
        )
        
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Animal classification failed: {str(e)}")
        
    finally:
        # Guarantee removal of temporary local file
        if temp_file_path.exists():
            try:
                os.remove(temp_file_path)
            except Exception:
                pass
