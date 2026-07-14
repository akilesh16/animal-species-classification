import os
import sys
import zipfile
import shutil
import requests
import tempfile
from pathlib import Path

def download_and_extract():
    print("==================================================")
    print("  Kaggle Dataset Downloader & Extractor (Safe Temp Flow)")
    print("==================================================")
    
    # 1. Read access token
    home_dir = Path.home()
    kaggle_config_dir = home_dir / ".kaggle"
    kaggle_access_token_path = kaggle_config_dir / "access_token"
    
    token = None
    if kaggle_access_token_path.exists():
        try:
            with open(kaggle_access_token_path, "r") as f:
                token = f.read().strip()
        except Exception as e:
            print(f"Warning: Failed to read access_token file: {e}")
            
    if not token:
        token = os.getenv("KAGGLE_API_TOKEN")
        
    if not token:
        print("\n[ERROR] Kaggle credentials token not found!")
        print(f"Please configure your credentials first:")
        print(f"  1. Go to https://www.kaggle.com/ -> Settings -> API -> Click 'Create New API Token'.")
        print(f"  2. Save the token value to: {kaggle_access_token_path}")
        sys.exit(1)
        
    # 2. Setup local target directory
    workspace_root = Path(__file__).resolve().parent
    dataset_dir = workspace_root / "dataset"
    dataset_dir.mkdir(parents=True, exist_ok=True)
    
    # 3. Download to System Temp Directory (to bypass OneDrive sync lockouts)
    temp_dir = Path(tempfile.gettempdir()) / "kaggle_animal_temp"
    temp_dir.mkdir(parents=True, exist_ok=True)
    temp_zip_path = temp_dir / "dataset.zip"
    temp_extracted_dir = temp_dir / "extracted"
    temp_extracted_dir.mkdir(parents=True, exist_ok=True)
    
    dataset_slug = "muki2003/34-animal-dataset"
    print(f"\nTarget dataset: {dataset_slug}")
    print(f"Downloading stream to safe temp directory: {temp_zip_path}...")
    
    url = f"https://www.kaggle.com/api/v1/datasets/download/{dataset_slug}"
    headers = {
        "Authorization": f"Bearer {token}"
    }
    
    try:
        # Request download (handling GCS redirect manually to prevent Authorization header forwarding)
        response = requests.get(url, headers=headers, allow_redirects=False)
        if response.status_code in (301, 302, 303, 307, 308):
            redirect_url = response.headers.get("Location")
            print("Following secure GCS download stream...")
            response = requests.get(redirect_url, stream=True)
        else:
            response = requests.get(url, headers=headers, stream=True)
            
        if response.status_code != 200:
            raise Exception(f"HTTP Status {response.status_code} - Failed to authenticate. Check token.")
            
        # Write to temp zip file
        with open(temp_zip_path, "wb") as f:
            for chunk in response.iter_content(chunk_size=1024 * 1024):  # 1MB chunks
                if chunk:
                    f.write(chunk)
                    print(".", end="", flush=True)
        print("\nDownload complete.")
        
    except Exception as err:
        print(f"\n[ERROR] Failed to download dataset: {err}")
        # Clean up temp
        shutil.rmtree(temp_dir, ignore_errors=True)
        sys.exit(1)
        
    # 4. Extract Zip Archive in Temp
    print(f"\nExtracting archive in temp directory...")
    try:
        with zipfile.ZipFile(temp_zip_path, 'r') as zip_ref:
            zip_ref.extractall(temp_extracted_dir)
        print("Extraction complete.")
    except Exception as extract_err:
        print(f"\n[ERROR] Extraction failed: {extract_err}")
        shutil.rmtree(temp_dir, ignore_errors=True)
        sys.exit(1)
        
    # 5. Move extracted folders to workspace dataset_dir, flattening nested parent directories
    print(f"\nMoving files to workspace '{dataset_dir}'...")
    try:
        # Check if zip contains a single parent directory (e.g. "34_AnimalDataset_11k" or "34 Species of Animal")
        source_dir = temp_extracted_dir
        temp_children = list(temp_extracted_dir.iterdir())
        
        # If there's a single nested folder containing the dataset, drill down
        if len(temp_children) == 1 and temp_children[0].is_dir():
            source_dir = temp_children[0]
            print(f"Drilling down into nested folder: {source_dir.name}")
            
        # Move all animal category subfolders to the workspace dataset directory
        moved_count = 0
        for child in source_dir.iterdir():
            # Skip "all" directory as it duplicates images
            if child.is_dir() and child.name.lower() == "all":
                continue
            
            dest_path = dataset_dir / child.name
            
            # Clean target directory if exists
            if dest_path.exists():
                if dest_path.is_dir():
                    shutil.rmtree(dest_path)
                else:
                    os.remove(dest_path)
                    
            print(f"Copying '{child.name}' to '{dest_path}'...")
            shutil.copytree(str(child), str(dest_path))
            print(f"  Destination exists right after copy? {dest_path.exists()}")
            moved_count += 1
            
        print(f"Successfully copied {moved_count} class directories directly into '{dataset_dir}'.")
        print(f"Dataset directory contents before temp cleanup: {os.listdir(dataset_dir)}")
        
    except Exception as move_err:
        print(f"\n[ERROR] Failed to copy directories: {move_err}")
        shutil.rmtree(temp_dir, ignore_errors=True)
        sys.exit(1)
        
    # 6. Cleanup Temp folder
    print("\nCleaning up temp files...")
    shutil.rmtree(temp_dir, ignore_errors=True)
    
    # 7. Delete local empty or leftover zip file in workspace if it exists
    local_zip = dataset_dir / "34-animal-dataset.zip"
    if local_zip.exists():
        try:
            os.remove(local_zip)
        except Exception:
            pass
            
    print("\n==================================================")
    print("  SUCCESS: Dataset downloaded, flattened, and verified!")
    print("==================================================")

if __name__ == "__main__":
    download_and_extract()
