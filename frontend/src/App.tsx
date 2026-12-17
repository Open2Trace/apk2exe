import { useState, useCallback, useEffect } from "react";
import { Header } from "./components/Header";
import { UploadZone } from "./components/UploadZone";
import { ConversionProgress } from "./components/ConversionProgress";
import { ResultPanel } from "./components/ResultPanel";
import { Footer } from "./components/Footer";
import { uploadApk, getJob, getDownloadUrl } from "./api";
import type { ConversionJob } from "./types";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [job, setJob] = useState<ConversionJob | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);

  const handleFileSelected = useCallback((selected: File) => {
    setFile(selected);
    setJob(null);
    setError(null);
  }, []);

  const handleConvert = async () => {
    if (!file) return;
    setIsConverting(true);
    setError(null);
    try {
      const started = await uploadApk(file);
      setJob(started);
    } catch (e: any) {
      setError(e.message || "Upload failed");
      setIsConverting(false);
    }
  };

  // Poll job status
  useEffect(() => {
    if (!job || job.status === "completed" || job.status === "failed") {
      setIsConverting(false);
      return;
    }

    const interval = setInterval(async () => {
      try {
        const updated = await getJob(job.job_id);
        setJob(updated);
        if (updated.status === "completed" || updated.status === "failed") {
          setIsConverting(false);
        }
      } catch {
        // ignore transient errors
      }
    }, 800);

    return () => clearInterval(interval);
  }, [job]);

  const reset = () => {
    setFile(null);
    setJob(null);
    setError(null);
    setIsConverting(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1 flex flex-col items-center px-4 py-10 sm:py-16">
        <div className="w-full max-w-2xl">
          {/* Hero */}
          <div className="text-center mb-10">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              Convert Android Apps to Windows Executables
            </h1>
            <p className="mt-3 text-gray-400 text-lg">
              Upload your APK and generate a Windows launcher package.
            </p>
          </div>

          {/* Warning banner */}
          <div className="mb-8 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200/90">
            <strong>Important:</strong> This tool creates a Windows package containing the original APK + a launcher.
            It does <em>not</em> rewrite the app as a native Windows binary. An Android runtime (ApkStart, win.apk, emulator…) is still required to run the app.
          </div>

          {/* Main card */}
          <div className="rounded-2xl border border-white/10 bg-dark-800/80 backdrop-blur-sm shadow-2xl shadow-black/40 overflow-hidden">
            {!job && (
              <UploadZone
                file={file}
                onFileSelected={handleFileSelected}
                onConvert={handleConvert}
                isConverting={isConverting}
                error={error}
                formatSize={formatSize}
              />
            )}

            {job && job.status !== "completed" && job.status !== "failed" && (
              <ConversionProgress job={job} />
            )}

            {job && (job.status === "completed" || job.status === "failed") && (
              <ResultPanel
                job={job}
                file={file}
                formatSize={formatSize}
                downloadUrl={job.status === "completed" ? getDownloadUrl(job.job_id) : null}
                onReset={reset}
              />
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
