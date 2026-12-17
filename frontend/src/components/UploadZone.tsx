import { useCallback, useState, useRef } from "react";
import { Upload, FileArchive, AlertCircle } from "lucide-react";

interface Props {
  file: File | null;
  onFileSelected: (file: File) => void;
  onConvert: () => void;
  isConverting: boolean;
  error: string | null;
  formatSize: (bytes: number) => string;
}

const MAX_SIZE = 150 * 1024 * 1024; // 150 MB

export function UploadZone({ file, onFileSelected, onConvert, isConverting, error, formatSize }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const validateAndSelect = useCallback((f: File) => {
    if (!f.name.toLowerCase().endsWith(".apk")) {
      alert("Please select a valid .apk file");
      return;
    }
    if (f.size > MAX_SIZE) {
      alert(`File is too large. Maximum size is 150 MB.`);
      return;
    }
    onFileSelected(f);
  }, [onFileSelected]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) validateAndSelect(f);
  }, [validateAndSelect]);

  return (
    <div className="p-6 sm:p-8">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        className={`
          relative cursor-pointer rounded-xl border-2 border-dashed transition-all duration-200
          flex flex-col items-center justify-center py-14 px-6
          ${isDragging
            ? "border-blue-400 bg-blue-500/10 scale-[1.01]"
            : "border-gray-600 hover:border-blue-500/60 hover:bg-white/[0.02]"
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".apk,application/vnd.android.package-archive"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) validateAndSelect(f);
          }}
        />

        <div className={`mb-4 p-4 rounded-full transition-colors ${isDragging ? "bg-blue-500/20" : "bg-dark-700"}`}>
          <Upload className={`w-8 h-8 ${isDragging ? "text-blue-400" : "text-gray-400"}`} />
        </div>

        <p className="text-lg font-medium text-gray-200">
          {isDragging ? "Drop your APK here" : "Drag & drop your APK file"}
        </p>
        <p className="mt-1 text-sm text-gray-500">or click to browse</p>
        <p className="mt-3 text-xs text-gray-600">Maximum size: 150 MB</p>
      </div>

      {/* Selected file */}
      {file && (
        <div className="mt-5 flex items-center gap-3 rounded-lg bg-dark-700/80 border border-white/5 px-4 py-3">
          <FileArchive className="w-5 h-5 text-blue-400 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate">{file.name}</p>
            <p className="text-xs text-gray-500">{formatSize(file.size)}</p>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="mt-4 flex items-start gap-2 rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-300">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Convert button */}
      <button
        onClick={onConvert}
        disabled={!file || isConverting}
        className={`
          mt-6 w-full py-3.5 rounded-xl font-semibold text-white transition-all duration-200
          ${!file || isConverting
            ? "bg-gray-700 cursor-not-allowed opacity-60"
            : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 shadow-lg shadow-blue-600/25 hover:shadow-blue-500/40 active:scale-[0.98]"
          }
        `}
      >
        {isConverting ? "Starting conversion…" : "Convert to EXE Package"}
      </button>
    </div>
  );
}
