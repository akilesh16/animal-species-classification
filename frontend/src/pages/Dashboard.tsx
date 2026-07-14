import React, { useState, useEffect } from 'react';
import { Dropzone } from '../components/Dropzone';
import { api } from '../utils/api';
import type { PredictionResult, HealthResponse } from '../utils/api';
import { downloadPredictionPDF } from '../utils/pdfGenerator';
import { 
  CheckCircle2, RefreshCw, FileDown, 
  AlertTriangle, ShieldAlert, Leaf, Camera, Info
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState<string>('');
  const [predictionResult, setPredictionResult] = useState<PredictionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [backendHealth, setBackendHealth] = useState<HealthResponse | null>(null);
  const [checkingHealth, setCheckingHealth] = useState(true);

  // Check backend health on dashboard mount
  const checkHealth = async () => {
    setCheckingHealth(true);
    setError(null);
    try {
      const health = await api.getHealth();
      setBackendHealth(health);
    } catch (err) {
      console.error("Health check failed", err);
      setBackendHealth(null);
    } finally {
      setCheckingHealth(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    setPredictionResult(null);
    setError(null);
  };

  const handleClearFile = () => {
    setSelectedFile(null);
    setPredictionResult(null);
    setError(null);
  };

  const runDiagnostics = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setError(null);
    setPredictionResult(null);

    // Dynamic logging steps to illustrate feed-forward activation layers
    const steps = [
      'Extracting image pixel matrix...',
      'Rescaling resolution to 224x224 RGB tensor...',
      'Normalizing tensor with ImageNet parameters...',
      'Feeding forward through MobileNetV2 backbone...',
      'Extracting global average pooling visual features...',
      'Computing softmax species probability outputs...',
      'Querying taxonomic ecological index...'
    ];

    let currentStepIdx = 0;
    setLoadingStep(steps[0]);

    const stepInterval = setInterval(() => {
      if (currentStepIdx < steps.length - 1) {
        currentStepIdx++;
        setLoadingStep(steps[currentStepIdx]);
      }
    }, 400);

    try {
      const result = await api.predict(selectedFile);
      clearInterval(stepInterval);
      setLoadingStep('Finalizing classification output...');
      setPredictionResult(result);
    } catch (err: any) {
      clearInterval(stepInterval);
      console.error(err);
      setError(
        err.message || 'Species classification failed. Please ensure the Python backend is active and model weights are built.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Backend Status Alert */}
      {!checkingHealth && !backendHealth && (
        <div className="mb-6 flex items-start space-x-3.5 rounded-2xl bg-amber-50 p-4 border border-amber-200 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-400">
          <AlertTriangle className="h-6 w-6 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-bold text-sm">FastAPI Backend Connection Unavailable</h4>
            <p className="text-xs leading-relaxed opacity-90">
              The frontend is currently unable to communicate with the AI backend service. Predictions will fail. 
              Please ensure your backend is running at <code className="bg-amber-100/50 dark:bg-amber-900/40 px-1 py-0.5 rounded font-mono">http://localhost:8000</code> or that your production API environment is properly configured.
            </p>
            <button 
              onClick={checkHealth}
              className="mt-2 text-xs font-semibold underline hover:opacity-80 flex items-center space-x-1"
            >
              <RefreshCw className="h-3 w-3 animate-spin-reverse" />
              <span>Retry Connection</span>
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Control Panel: Options & Dropzone (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Diagnostic Info Card */}
          <div className="glass-panel rounded-2xl p-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2 flex items-center space-x-2">
              <Leaf className="h-5 w-5 text-emerald-600" />
              <span>1. Supported Species Target Catalog</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-4">
              This system can classify <span className="font-semibold text-emerald-600 dark:text-emerald-400">34 terrestrial animal species</span>. Upload an image of any of the following to compute taxonomy:
            </p>
            
            <div className="max-h-64 overflow-y-auto pr-1 space-y-0 scrollbar-thin scrollbar-thumb-slate-200 dark:scrollbar-thumb-slate-700">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {[
                  { name: "Lion", species: "Panthera leo", tag: "Vulnerable" },
                  { name: "Tiger", species: "Panthera tigris", tag: "Endangered" },
                  { name: "Cheetah", species: "Acinonyx jubatus", tag: "Vulnerable" },
                  { name: "African Elephant", species: "Loxodonta africana", tag: "Endangered" },
                  { name: "Giant Panda", species: "Ailuropoda melanoleuca", tag: "Vulnerable" },
                  { name: "Red Kangaroo", species: "Macropus rufus", tag: "Least Concern" },
                  { name: "Armadillo", species: "Dasypodidae", tag: "Least Concern" },
                  { name: "Brown Bear", species: "Ursus arctos", tag: "Least Concern" },
                  { name: "Bison", species: "Bison bison", tag: "Near Threatened" },
                  { name: "Wild Boar", species: "Sus scrofa", tag: "Least Concern" },
                  { name: "Camel", species: "Camelus bactrianus", tag: "Vulnerable" },
                  { name: "Domestic Cat", species: "Felis catus", tag: "Domesticated" },
                  { name: "Domestic Cow", species: "Bos taurus", tag: "Domesticated" },
                  { name: "Nile Crocodile", species: "Crocodylus niloticus", tag: "Least Concern" },
                  { name: "White-Tailed Deer", species: "Odocoileus virginianus", tag: "Least Concern" },
                  { name: "Domestic Dog", species: "Canis lupus familiaris", tag: "Domesticated" },
                  { name: "Red Fox", species: "Vulpes vulpes", tag: "Least Concern" },
                  { name: "Tree Frog", species: "Hyla arborea", tag: "Least Concern" },
                  { name: "Gorilla", species: "Gorilla gorilla", tag: "Critically Endangered" },
                  { name: "Horse", species: "Equus caballus", tag: "Domesticated" },
                  { name: "Hippopotamus", species: "Hippopotamus amphibius", tag: "Vulnerable" },
                  { name: "Hyena", species: "Crocuta crocuta", tag: "Least Concern" },
                  { name: "Komodo Dragon", species: "Varanus komodoensis", tag: "Endangered" },
                  { name: "Koala", species: "Phascolarctos cinereus", tag: "Vulnerable" },
                  { name: "Mongoose", species: "Herpestidae", tag: "Least Concern" },
                  { name: "Mole", species: "Talpa europaea", tag: "Least Concern" },
                  { name: "Monkey", species: "Cercopithecidae", tag: "Varies" },
                  { name: "Moose", species: "Alces alces", tag: "Least Concern" },
                  { name: "Okapi", species: "Okapia johnstoni", tag: "Endangered" },
                  { name: "Orangutan", species: "Pongo pygmaeus", tag: "Critically Endangered" },
                  { name: "Rhinoceros", species: "Rhinocerotidae", tag: "Vulnerable" },
                  { name: "Squirrel", species: "Sciurus carolinensis", tag: "Least Concern" },
                  { name: "Zebra", species: "Equus quagga", tag: "Near Threatened" },
                  { name: "Wolf", species: "Canis lupus", tag: "Least Concern" },
                ].map((animal) => (
                  <div key={animal.name} className="p-2.5 border border-slate-100 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 rounded-xl space-y-0.5">
                    <div className="text-xs font-bold text-slate-900 dark:text-white">{animal.name}</div>
                    <div className="text-[9px] text-slate-400 font-mono italic truncate">{animal.species}</div>
                    <div className="inline-flex text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950/20 dark:text-emerald-400">
                      {animal.tag}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Upload Area */}
          <div className="glass-panel rounded-2xl p-6">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center space-x-2">
              <Camera className="h-5 w-5 text-emerald-600" />
              <span>2. Upload Animal Image</span>
            </h2>
            <Dropzone
              onFileSelect={handleFileSelect}
              selectedFile={selectedFile}
              clearFile={handleClearFile}
            />

            {selectedFile && !predictionResult && !loading && (
              <div className="mt-6 flex justify-end">
                <button
                  onClick={runDiagnostics}
                  disabled={!backendHealth}
                  className="flex items-center space-x-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-500/20 hover:bg-emerald-500 hover:shadow-emerald-500/30 transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <CheckCircle2 className="h-4.5 w-4.5" />
                  <span>Classify Animal Species</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right Output Panel: AI Prediction Card (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel flex flex-col justify-between rounded-2xl p-6 min-h-[460px]">
            {/* Initial State */}
            {!selectedFile && !loading && !predictionResult && (
              <div className="flex flex-col items-center justify-center text-center my-auto space-y-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400">
                  <Leaf className="h-7 w-7" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-md font-semibold text-slate-800 dark:text-slate-200">Awaiting Observation Asset</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-[280px] mx-auto leading-normal">
                    Upload an image containing an animal from the supported species list to launch the deep learning inference pipeline.
                  </p>
                </div>
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="flex flex-col items-center justify-center text-center my-auto space-y-4 text-rose-600 dark:text-rose-400">
                <ShieldAlert className="h-12 w-12" />
                <div className="space-y-1.5">
                  <h3 className="text-md font-bold">Inference Error</h3>
                  <p className="text-xs max-w-[300px] leading-relaxed text-slate-500 dark:text-slate-400">
                    {error}
                  </p>
                </div>
              </div>
            )}

            {/* Loading Scanner State */}
            {loading && (
              <div className="flex flex-col items-center justify-center text-center my-auto space-y-6">
                <div className="relative flex h-20 w-20 items-center justify-center">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400/20 opacity-75 dark:bg-emerald-500/20"></span>
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400">
                    <Leaf className="h-8 w-8 animate-pulse text-emerald-600" />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-md font-bold text-slate-900 dark:text-white">Classifying Species Image</h3>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-mono font-medium animate-pulse">
                    {loadingStep}
                  </p>
                </div>
              </div>
            )}

            {/* Output State */}
            {predictionResult && !loading && (
              <div className="space-y-6 animate-in fade-in duration-200">
                {/* Result Title Banner */}
                <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Species Identified
                  </div>
                  <h3 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                    {predictionResult.common_name}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono italic">
                    {predictionResult.species}
                  </p>
                </div>

                {/* Score & Latency Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Match Confidence</div>
                    <div className="mt-1 flex items-baseline space-x-1">
                      <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                        {(predictionResult.confidence * 100).toFixed(1)}
                      </span>
                      <span className="text-xs font-bold text-slate-500">%</span>
                    </div>
                    {/* Confidence Score Bar */}
                    <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-700">
                      <div 
                        className="h-full rounded-full bg-emerald-500" 
                        style={{ width: `${predictionResult.confidence * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
                    <div className="text-[10px] font-bold text-slate-400 uppercase">Inference Time</div>
                    <div className="mt-1 flex items-baseline space-x-1">
                      <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                        {predictionResult.prediction_time_ms}
                      </span>
                      <span className="text-xs font-bold text-slate-500">ms</span>
                    </div>
                    <div className="mt-2 text-[10px] text-slate-400 flex items-center space-x-1">
                      <Info className="h-3 w-3 text-emerald-500" />
                      <span>MobileNetV2 CPU execution</span>
                    </div>
                  </div>
                </div>

                {/* Description card */}
                <div className="space-y-1.5">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Species Overview</div>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-350">
                    {predictionResult.description}
                  </p>
                </div>

                {/* Ecological Profile Details */}
                <div className="border-t border-slate-100 pt-4 dark:border-slate-800 space-y-3">
                  <div className="text-[10px] font-bold text-slate-400 uppercase">Ecological Profile</div>
                  
                  <div className="grid grid-cols-1 gap-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-450 dark:text-slate-400 font-medium">Habitat</span>
                      <span className="text-slate-900 dark:text-white font-bold text-right max-w-[200px] truncate">{predictionResult.habitat}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-450 dark:text-slate-400 font-medium">Dietary Type</span>
                      <span className="text-slate-900 dark:text-white font-bold text-right max-w-[200px] truncate">{predictionResult.diet}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-450 dark:text-slate-400 font-medium">Conservation Status</span>
                      <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                        {predictionResult.conservation_status}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                  <button
                    onClick={() => downloadPredictionPDF(predictionResult)}
                    className="flex flex-1 items-center justify-center space-x-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 transition duration-200"
                  >
                    <FileDown className="h-4.5 w-4.5" />
                    <span>Download Report PDF</span>
                  </button>
                  <button
                    onClick={handleClearFile}
                    className="flex flex-1 items-center justify-center space-x-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-350 dark:hover:bg-slate-800 transition duration-200"
                  >
                    <span>Log New Species</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
