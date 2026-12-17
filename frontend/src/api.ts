import type { ConversionJob } from "./types";

const API_BASE = import.meta.env.VITE_API_URL || "";

export async function uploadApk(file: File): Promise<ConversionJob> {
  const form = new FormData();
  form.append("file", file);

  const res = await fetch(`${API_BASE}/api/upload`, {
    method: "POST",
    body: form,
  });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const err = await res.json();
      detail = err.detail || detail;
    } catch {}
    throw new Error(detail || "Upload failed");
  }
  return res.json();
}

export async function getJob(jobId: string): Promise<ConversionJob> {
  const res = await fetch(`${API_BASE}/api/job/${jobId}`);
  if (!res.ok) throw new Error("Failed to fetch job status");
  return res.json();
}

export function getDownloadUrl(jobId: string): string {
  return `${API_BASE}/api/download/${jobId}`;
}
