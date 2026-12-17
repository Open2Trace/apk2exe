import { Download, CheckCircle2, XCircle, RotateCcw, FileArchive } from "lucide-react";
import type { ConversionJob } from "../types";

interface Props {
  job: ConversionJob;
  file: File | null;
  formatSize: (bytes: number) => string;
  downloadUrl: string | null;
  onReset: () => void;
}

export function ResultPanel({ job, file, formatSize, downloadUrl, onReset }: Props) {
  const isSuccess = job.status === "completed";

  return (
    <div className="p-6 sm:p-8">
      <div className="text-center mb-6">
        <div className={`inline-flex items-center justify-center w-14 h-14 rounded-full mb-4 ${
          isSuccess ? "bg-green-500/15" : "bg-red-500/15"
        }`}>
          {isSuccess ? (
            <CheckCircle2 className="w-7 h-7 text-green-400" />
          ) : (
            <XCircle className="w-7 h-7 text-red-400" />
          )}
        </div>
        <h2 className="text-xl font-semibold">
          {isSuccess ? "Conversion complete!" : "Conversion failed"}
        </h2>
        <p className="mt-1 text-sm text-gray-400">{job.message || job.error}</p>
      </div>

      {file && (
        <div className="mb-6 flex items-center gap-3 rounded-lg bg-dark-700/80 border border-white/5 px-4 py-3">
          <FileArchive className="w-5 h-5 text-blue-400 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium truncate">{file.name}</p>
            <p className="text-xs text-gray-500">{formatSize(file.size)}</p>
          </div>
        </div>
      )}

      {isSuccess && downloadUrl && (
        <a
          href={downloadUrl}
          download
          className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl font-semibold text-white
            bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500
            shadow-lg shadow-blue-600/25 hover:shadow-blue-500/40 transition-all active:scale-[0.98]"
        >
          <Download className="w-5 h-5" />
          Download EXE Package
        </a>
      )}

      <button
        onClick={onReset}
        className="mt-4 flex items-center justify-center gap-2 w-full py-3 rounded-xl text-sm font-medium
          text-gray-300 border border-white/10 hover:bg-white/5 transition-colors"
      >
        <RotateCcw className="w-4 h-4" />
        Convert another APK
      </button>

      {isSuccess && (
        <p className="mt-5 text-xs text-center text-gray-500 leading-relaxed">
          The package contains the original APK + a Windows launcher script + README.
          You still need an Android runtime on Windows to run the application.
        </p>
      )}
    </div>
  );
}
