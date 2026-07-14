# FastAPI Animal Species Classifier Backend

This directory houses the backend server for the AI Animal Species Classification System. It is built using FastAPI and integrates a PyTorch MobileNetV2 deep learning classifier to classify animal images, logging predictions to a database.

## Architecture

- **`main.py`:** Entrypoint booting the FastAPI server, setting up CORS, and registering API routes.
- **`config.py`:** Reads environment variables (CORS, PORT, DATABASE_URL) via Pydantic Settings.
- **`database.py`:** Standard SQLAlchemy session lifecycle management and connection pools.
- **`models.py`:** Defines the database log schema `PredictionHistory` for SQLite/PostgreSQL persistence.
- **`schemas.py`:** Pydantic validation models for predictions, history logs, and training metrics.
- **`ml/`:**
  - `model.py`: PyTorch `AnimalClassifier` MobileNetV2 architecture.
  - `trainer.py`: Programmatically generates mock training data, trains the classifier, and evaluates performance.
  - `inference.py`: Loads state weights, resizes/standardizes image tensor inputs, and queries species ecological metadata.
- **`routes/`:**
  - `predict.py`: Handles image upload, runs inference, and writes logs.
  - `history.py`: Retrieves list of observations, filters search strings, and deletes logs.
  - `info.py`: Exposes `/health` check and `/model-info` (reading computed training metrics).

## API Endpoints

- **`POST /predict`:** Accepts an uploaded image file, classifies the species, and returns the observation profile.
- **`GET /history`:** Lists prediction logs with optional search filter.
- **`GET /history/{id}`:** Retrieves full profile details for a past log.
- **`DELETE /history/{id}`:** Deletes a specific log.
- **`DELETE /history`:** Wipes the history logs database.
- **`GET /model-info`:** Reads dynamic evaluation metrics (`metrics.json`) from training.
- **`GET /health`:** Monitors database connectivity and model file statuses.
