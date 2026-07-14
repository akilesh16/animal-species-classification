# AI Medical Image Disease Detection - Technical Specification

This document provides a deep technical review of the machine learning inference pipeline and system architecture.

---

## 1. Deep Learning Model Pipeline

The classification engine relies on a Convolutional Neural Network (CNN) architecture implemented in PyTorch. The inference cycle runs deterministically on CPU utilizing vectorized tensor operations.

```
Uploaded Image -> PIL Canvas Conversion -> Resize (224x224) 
               -> Normalize (Z-score) -> Conv2D Feature Extractor
               -> Spatial Max Pooling -> Flatten -> Linear Layer
               -> Dropout Regularization -> Softmax Normalization
```

### Image Preprocessing Details
To align inputs with standard computer vision pre-trained weights (such as ImageNet), uploaded images undergo the following transformations:
1. **Grayscale-to-RGB Conversion:** Ensures 3-channel input compatibility.
2. **Bilinear Spatial Resize:** Downsamples or upsamples the scan to `224x224` pixels.
3. **Tensor Normalization:** Pixels are scaled to `[0.0, 1.0]` and then Z-score normalized per-channel:
   $$\text{Output} = \frac{\text{Input} - \mu}{\sigma}$$
   - Means ($\mu$): `[0.485, 0.456, 0.406]`
   - Standard Deviations ($\sigma$): `[0.229, 0.224, 0.225]`

---

## 2. Database Schema

The historical prediction logs are managed using SQLAlchemy. The table structure is optimized for read-heavy operations:

| Column Name | SQLAlchemy Type | Description |
| :--- | :--- | :--- |
| `id` | `Integer (PK, Index)` | Unique auto-incrementing record ID |
| `model_type` | `String(50)` | Scan category: `"chest_xray"` or `"brain_mri"` |
| `disease` | `String(100)` | Standardized class label: `"PNEUMONIA"`, `"TUMOR"`, `"NORMAL"` |
| `disease_name`| `String(100)` | User-friendly diagnosis label (e.g., `"Pneumonia"`) |
| `confidence` | `Float` | Model confidence probability score (range `[0.0, 1.0]`) |
| `prediction_time_ms`| `Float` | Execution latency of forward pass in milliseconds |
| `image_base64` | `Text` | Inlined Base64 representation of the processed image asset |
| `created_at` | `DateTime` | UTC Timestamp of diagnostic run |

---

## 3. API Routing and CORS

The FastAPI application implements standard CORS headers to permit safe cross-origin resource sharing with isolated frontend hosts (e.g. Vercel deployment URLs, localhost runtimes).

- **Allowed Methods:** `GET, POST, DELETE, OPTIONS`
- **Allowed Headers:** `Content-Type, Authorization, X-Requested-With`
- **Session Pooling:** Connection pooling utilizes `pool_pre_ping=True` to prevent stale socket errors over public Cloud databases.
