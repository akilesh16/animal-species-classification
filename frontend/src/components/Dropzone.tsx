import React, { useCallback, useState } from 'react';
import { UploadCloud, Image as ImageIcon, X, AlertCircle } from 'lucide-react';

interface DropzoneProps {
  onFileSelect: (file: File) => void;
  selectedFile: File | null;
  clearFile: () => void;
}

export const Dropzone: React.FC<DropzoneProps> = ({
  onFileSelect,
  selectedFile,
  clearFile,
}) => {
  const [isDragActive, setIsDragActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  }, []);

  const processFile = (file: File) => {
    setErrorMessage(null);
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
      setErrorMessage('Unsupported format. Please upload a standard image file (JPEG/PNG/WEBP).');
      return;
    }

    // Validate file size (max 8MB)
    if (file.size > 8 * 1024 * 1024) {
      setErrorMessage('File size exceeds the 8MB limit. Please upload a smaller compressed image.');
      return;
    }

    onFileSelect(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    clearFile();
    setPreviewUrl(null);
    setErrorMessage(null);
  };

  return (
    <div className="w-full">
      {errorMessage && (
        <div className="mb-4 flex items-center space-x-2 rounded-xl bg-rose-50 p-4 text-sm text-rose-600 dark:bg-rose-950/20 dark:text-rose-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        className={`relative flex min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-300 ${
          selectedFile
            ? 'border-emerald-500/50 bg-emerald-50/10 dark:border-emerald-400/50 dark:bg-emerald-950/10'
            : isDragActive
            ? 'border-emerald-600 bg-emerald-50/40 dark:border-emerald-400 dark:bg-emerald-950/20 scale-[1.01]'
            : 'border-slate-300 bg-slate-50/50 hover:border-slate-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/30 dark:hover:border-slate-600'
        }`}
      >
        <input
          type="file"
          id="wildlife-file-upload"
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          accept="image/*"
          onChange={handleFileInput}
        />

        {selectedFile && previewUrl ? (
          <div className="relative group w-full max-w-sm mx-auto space-y-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm dark:border-slate-800">
              <img
                src={previewUrl}
                alt="Wildlife observation preview"
                className="mx-auto max-h-64 object-contain"
              />
            </div>
            <div className="flex items-center justify-between rounded-lg bg-slate-100/80 px-3 py-2 dark:bg-slate-800/80">
              <div className="flex items-center space-x-2 overflow-hidden">
                <ImageIcon className="h-4 w-4 shrink-0 text-slate-500" />
                <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                  {selectedFile.name}
                </span>
                <span className="text-[10px] text-slate-400">
                  ({(selectedFile.size / (1024 * 1024)).toFixed(2)} MB)
                </span>
              </div>
              <button
                onClick={handleClear}
                className="rounded p-1 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500 hover:text-rose-600 transition"
                aria-label="Remove File"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-sm border border-slate-200 text-emerald-600 dark:bg-slate-800 dark:border-slate-700 dark:text-emerald-450">
              <UploadCloud className="h-7 w-7" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-md font-semibold text-slate-800 dark:text-slate-200">
                Upload animal photo (JPG/PNG/WEBP)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Drag and drop your animal picture here, or click to browse.
              </p>
            </div>
            <div className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
              Max Size: 8 MB
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
