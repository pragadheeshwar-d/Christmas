import { useEffect, useRef, useState } from 'react';
import { ImagePlus, RefreshCw, Trash2, UploadCloud, AlertCircle } from 'lucide-react';
import { formatFileSize, getMaxFileSizeBytes } from '../utils/validation';

interface ImageUploadProps {
  file: File | null;
  error?: string;
  disabled?: boolean;
  onChange: (file: File | null) => void;
}

export function ImageUpload({ file, error, disabled, onChange }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const maxMb = Math.round(getMaxFileSizeBytes() / (1024 * 1024));

  const handleFiles = (files: FileList | null) => {
    if (disabled || !files || files.length === 0) return;
    onChange(files[0]);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const openBrowser = () => {
    if (!disabled) inputRef.current?.click();
  };

  const handleRemove = () => {
    if (disabled) return;
    if (inputRef.current) inputRef.current.value = '';
    onChange(null);
  };

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        id="artwork-upload"
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="sr-only"
        disabled={disabled}
        onChange={(e) => handleFiles(e.target.files)}
        aria-describedby={error ? 'artwork-error' : 'artwork-hint'}
      />

      {!file ? (
        <div
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-label="Upload AI-generated artwork"
          onClick={openBrowser}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openBrowser();
            }
          }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`rounded-xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] ${
            isDragging
              ? 'border-[#4285F4] bg-blue-50/70'
              : error
                ? 'border-[#C62828] bg-red-50/30 hover:bg-red-50/50'
                : 'border-slate-300 bg-slate-50/60 hover:border-[#4285F4] hover:bg-blue-50/30'
          } ${disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
        >
          <div className="mx-auto w-12 h-12 rounded-full bg-[#4285F4]/10 text-[#4285F4] flex items-center justify-center mb-3">
            <UploadCloud className="w-6 h-6" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold text-slate-800">
            Drag & drop your artwork here, or{' '}
            <span className="text-[#4285F4] underline underline-offset-2">
              browse files
            </span>
          </p>
          <p id="artwork-hint" className="mt-1.5 text-xs text-slate-500">
            Supports JPG, JPEG, PNG, and WebP · Max {maxMb} MB · Original quality preserved
          </p>
        </div>
      ) : (
        <div
          className={`rounded-xl border bg-white p-4 transition-colors ${
            error ? 'border-[#C62828]' : 'border-slate-200'
          }`}
        >
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            {previewUrl ? (
              <div className="w-full sm:w-28 h-40 sm:h-28 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
                <img
                  src={previewUrl}
                  alt={`Preview of ${file.name}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-28 h-28 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
                <ImagePlus className="w-8 h-8 text-slate-400" aria-hidden="true" />
              </div>
            )}

            <div className="flex-1 min-w-0 space-y-1">
              <p className="text-sm font-semibold text-slate-900 truncate" title={file.name}>
                {file.name}
              </p>
              <p className="text-xs text-slate-500 font-mono">
                {formatFileSize(file.size)} · {file.type || 'Image'}
              </p>

              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={openBrowser}
                  disabled={disabled}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#4285F4] bg-blue-50 hover:bg-blue-100 transition-colors disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  Replace image
                </button>
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={disabled}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#C62828] bg-red-50 hover:bg-red-100 transition-colors disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C62828]"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Remove
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {error && (
        <p
          id="artwork-error"
          role="alert"
          className="flex items-center gap-1.5 text-xs font-medium text-[#C62828]"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
