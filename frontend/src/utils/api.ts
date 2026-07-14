// API Client for AI Animal Species Classification System

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export interface PredictionResult {
  id: number;
  species: string;
  common_name: string;
  confidence: number;
  prediction_time_ms: number;
  description: string;
  habitat: string;
  diet: string;
  conservation_status: string;
  image_base64: string;
  created_at: string;
}

export interface HistoryItem {
  id: number;
  species: string;
  common_name: string;
  confidence: number;
  prediction_time_ms: number;
  image_base64: string;
  created_at: string;
}

export interface HealthResponse {
  status: string;
  database: string;
  model_loaded: boolean;
}

export interface ModelInfoResponse {
  status: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1_score: number;
  confusion_matrix: number[][];
  classes: string[];
  training_time_sec: number;
  dataset_split: {
    train: number;
    val: number;
  };
  framework: string;
}

export const api = {
  // Get health status
  getHealth: async (): Promise<HealthResponse> => {
    const response = await fetch(`${API_BASE_URL}/health`);
    if (!response.ok) throw new Error('Failed to retrieve system health');
    return response.json();
  },

  // Get model evaluation metrics
  getModelInfo: async (): Promise<ModelInfoResponse> => {
    const response = await fetch(`${API_BASE_URL}/model-info`);
    if (!response.ok) throw new Error('Failed to retrieve model evaluation metrics');
    return response.json();
  },

  // Send prediction request
  predict: async (file: File): Promise<PredictionResult> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errData = await response.json().catch(() => ({ detail: 'Unknown error occurred' }));
      throw new Error(errData.detail || 'Species classification failed');
    }

    return response.json();
  },

  // Fetch prediction logs history
  getHistory: async (search?: string): Promise<HistoryItem[]> => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);

    const url = `${API_BASE_URL}/history?${params.toString()}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to retrieve prediction logs');
    return response.json();
  },

  // Fetch single history detail
  getHistoryDetail: async (id: number): Promise<PredictionResult> => {
    const response = await fetch(`${API_BASE_URL}/history/${id}`);
    if (!response.ok) throw new Error('Failed to retrieve prediction detail');
    return response.json();
  },

  // Delete prediction log entry
  deleteHistoryItem: async (id: number): Promise<{ status: string; message: string }> => {
    const response = await fetch(`${API_BASE_URL}/history/${id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete history record');
    return response.json();
  },

  // Clear all prediction history
  clearHistory: async (): Promise<{ status: string; message: string }> => {
    const response = await fetch(`${API_BASE_URL}/history`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to clear logs');
    return response.json();
  },
};
