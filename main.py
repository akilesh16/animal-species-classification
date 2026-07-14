import sys
from pathlib import Path

# Add the backend folder to the Python path
backend_dir = Path(__file__).resolve().parent / "backend"
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

# Import the FastAPI ASGI application from the backend package
from backend.main import app
