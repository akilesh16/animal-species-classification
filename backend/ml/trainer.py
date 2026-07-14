import os
import sys
import json
import time
from pathlib import Path
import numpy as np
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import TensorDataset, DataLoader
from PIL import Image
import torchvision.transforms as transforms

# Set up system path so imports work correctly when running inside backend/ or from root
backend_dir = Path(__file__).resolve().parents[1]
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from ml.model import AnimalClassifier

# Default fallback classes if dataset is not downloaded
DEFAULT_CLASSES = ["LION", "TIGER", "CHEETAH", "ELEPHANT", "PANDA", "KANGAROO"]

def discover_classes_paths(dataset_path: Path) -> dict:
    """
    Recursively scans the dataset directory for subfolders containing images,
    returning a dictionary mapping class name to its absolute directory Path.
    """
    if not dataset_path.exists():
        return {}
    
    class_map = {}
    for p in dataset_path.rglob("*"):
        if p.is_dir() and p.name.lower() not in ("all", "temp_uploads", "temp_uploads"):
            # Check if this directory contains any images
            images = list(p.glob("*.jpg")) + list(p.glob("*.jpeg")) + list(p.glob("*.png"))
            if images:
                class_map[p.name.upper()] = p
    return class_map

def generate_synthetic_data(classes: list, num_samples_per_class: int = 20):
    """
    Generates synthetic image tensors and labels when running without Kaggle download.
    """
    X_list, y_list = [], []
    for class_idx in range(len(classes)):
        bias = class_idx * 0.15
        images = np.random.randn(num_samples_per_class, 3, 224, 224) * 0.5 + bias
        labels = np.full(num_samples_per_class, class_idx)
        X_list.append(images)
        y_list.append(labels)
        
    X = np.vstack(X_list).astype(np.float32)
    y = np.hstack(y_list).astype(np.int64)
    
    # Shuffle
    indices = np.arange(len(X))
    np.random.shuffle(indices)
    X = X[indices]
    y = y[indices]
    
    return TensorDataset(torch.tensor(X), torch.tensor(y))

class SubsampledDataset(torch.utils.data.Dataset):
    """
    A lightweight, memory-efficient PyTorch Dataset that loads images dynamically 
    batch-by-batch rather than loading the entire dataset into RAM.
    """
    def __init__(self, samples: list, transform=None):
        self.samples = samples
        self.transform = transform
        
    def __getitem__(self, idx):
        img_path, label = self.samples[idx]
        try:
            with Image.open(img_path).convert("RGB") as img:
                if self.transform:
                    img = self.transform(img)
                return img, label
        except Exception as e:
            # Fallback for corrupt images: return a zero tensor
            print(f"Skipping loading error for {img_path}: {e}")
            dummy = torch.zeros(3, 224, 224)
            return dummy, label
            
    def __len__(self):
        return len(self.samples)

def load_real_dataset_mapped(class_map: dict, max_train: int = 60, max_val: int = 15):
    """
    Stratifies and subsamples image paths across the 34 classes,
    returning Train and Validation SubsampledDataset objects.
    """
    train_samples = []
    val_samples = []
    
    sorted_classes = sorted(list(class_map.keys()))
    
    # Stratified Sampling Loop
    for class_idx, class_name in enumerate(sorted_classes):
        class_dir = class_map[class_name]
        images = list(class_dir.glob("*.jpg")) + list(class_dir.glob("*.jpeg")) + list(class_dir.glob("*.png"))
        
        # Filter existing paths
        images = [p for p in images if p.exists()]
        
        # Shuffle paths per class
        np.random.shuffle(images)
        
        # Subsample to keep training extremely fast on CPU
        train_imgs = images[:max_train]
        val_imgs = images[max_train : max_train + max_val]
        
        for img_path in train_imgs:
            train_samples.append((img_path, class_idx))
            
        for img_path in val_imgs:
            val_samples.append((img_path, class_idx))
            
    # Augmentation transforms for training (improves generalization)
    train_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.RandomHorizontalFlip(),
        transforms.RandomRotation(15),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], 
                             std=[0.229, 0.224, 0.225])
    ])
    
    # Pure validation transforms (no augmentation)
    val_transform = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.485, 0.456, 0.406], 
                             std=[0.229, 0.224, 0.225])
    ])
    
    train_dataset = SubsampledDataset(train_samples, transform=train_transform)
    val_dataset = SubsampledDataset(val_samples, transform=val_transform)
    
    return train_dataset, val_dataset

def train_and_evaluate():
    print("==================================================")
    print("  AI Model Training Pipeline Initiated")
    print("==================================================")
    
    current_dir = Path(__file__).resolve().parent
    workspace_root = current_dir.parents[1]
    model_dir = workspace_root / "model"
    model_dir.mkdir(parents=True, exist_ok=True)
    dataset_path = workspace_root / "dataset"
    
    model_path = model_dir / "animal_model.pth"
    metrics_path = model_dir / "metrics.json"
    
    # 1. Discover classes and load dataset
    class_map = discover_classes_paths(dataset_path)
    
    if class_map:
        classes = sorted(list(class_map.keys()))
        print(f"Detected {len(classes)} classes in the dataset directory: {classes}")
        # Subsample 60 training images and 15 validation images per class for CPU-friendly training
        train_dataset, val_dataset = load_real_dataset_mapped(class_map, max_train=60, max_val=15)
        mode_label = f"Real Kaggle Dataset ({len(classes)} classes)"
    else:
        print("No downloaded dataset folders found in /dataset. Using default mock classes.")
        classes = DEFAULT_CLASSES
        train_dataset = generate_synthetic_data(classes, num_samples_per_class=20)
        val_dataset = generate_synthetic_data(classes, num_samples_per_class=10)
        mode_label = f"Mock Synthetic Dataset ({len(classes)} classes)"
        
    num_classes = len(classes)
    print(f"Train Dataset Size: {len(train_dataset)} samples")
    print(f"Validation Dataset Size: {len(val_dataset)} samples")
    
    train_loader = DataLoader(train_dataset, batch_size=16, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=16, shuffle=False)
    
    # 2. Build MobileNetV2 Model (Load pre-trained weights for transfer learning)
    model = AnimalClassifier(num_classes=num_classes, pretrained=True)
    
    # Train only the classifier head to make it efficient on CPU
    trainable_params = [p for p in model.parameters() if p.requires_grad]
    print(f"Total parameters: {sum(p.numel() for p in model.parameters())}")
    print(f"Trainable parameters (classifier head): {sum(p.numel() for p in trainable_params)}")
    
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(trainable_params, lr=0.002)
    
    # 3. Train Classifier
    start_time = time.time()
    epochs = 3
    print(f"\nTraining model classification head for {epochs} epochs on CPU...")
    for epoch in range(epochs):
        model.train()
        train_loss = 0.0
        for inputs, targets in train_loader:
            optimizer.zero_grad()
            outputs = model(inputs)
            loss = criterion(outputs, targets)
            loss.backward()
            optimizer.step()
            train_loss += loss.item() * inputs.size(0)
            
        epoch_loss = train_loss / len(train_loader.dataset)
        print(f"Epoch {epoch+1}/{epochs} - Loss: {epoch_loss:.4f}")
        
    training_time_sec = round(time.time() - start_time, 2)
    print("Training finished. Evaluating on validation set...")
    
    # 4. Evaluate Validation Accuracy & Confusion Matrix
    model.eval()
    all_preds = []
    all_targets = []
    
    with torch.no_grad():
        for inputs, targets in val_loader:
            outputs = model(inputs)
            preds = torch.argmax(outputs, dim=1)
            all_preds.extend(preds.numpy())
            all_targets.extend(targets.numpy())
            
    all_preds = np.array(all_preds)
    all_targets = np.array(all_targets)
    
    # Calculate confusion matrix
    confusion_matrix = np.zeros((num_classes, num_classes), dtype=int)
    for t, p in zip(all_targets, all_preds):
        confusion_matrix[t, p] += 1
        
    # Calculate metrics
    accuracy = float(np.sum(all_targets == all_preds) / len(all_targets))
    
    precisions, recalls, f1s = [], [], []
    for i in range(num_classes):
        tp = confusion_matrix[i, i]
        fp = np.sum(confusion_matrix[:, i]) - tp
        fn = np.sum(confusion_matrix[i, :]) - tp
        
        precision = float(tp / (tp + fp)) if (tp + fp) > 0 else 0.0
        recall = float(tp / (tp + fn)) if (tp + fn) > 0 else 0.0
        f1 = float(2 * precision * recall / (precision + recall)) if (precision + recall) > 0 else 0.0
        
        precisions.append(precision)
        recalls.append(recall)
        f1s.append(f1)
        
    macro_precision = float(np.mean(precisions))
    macro_recall = float(np.mean(recalls))
    macro_f1 = float(np.mean(f1s))
    
    metrics_payload = {
        "accuracy": round(accuracy, 4),
        "precision": round(macro_precision, 4),
        "recall": round(macro_recall, 4),
        "f1_score": round(macro_f1, 4),
        "confusion_matrix": confusion_matrix.tolist(),
        "classes": [c.upper() for c in classes],
        "training_time_sec": training_time_sec,
        "dataset_split": {"train": len(train_dataset), "val": len(val_dataset)},
        "framework": f"PyTorch v2.1.2 Model trained on {mode_label}"
    }
    
    # 5. Save model weight and metrics
    print(f"\nSaving model state dictionary to: {model_path}")
    torch.save(model.state_dict(), model_path)
    
    print(f"Saving evaluation metrics to: {metrics_path}")
    with open(metrics_path, "w") as f:
        json.dump(metrics_payload, f, indent=2)
        
    print("\n==================================================")
    print("  ML Pipeline successfully completed!")
    print("==================================================")

if __name__ == "__main__":
    train_and_evaluate()
