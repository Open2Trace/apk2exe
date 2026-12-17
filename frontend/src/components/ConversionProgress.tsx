import { Loader2, CheckCircle2, Circle } from "lucide-react";
import type { ConversionJob } from "../types";

const STEPS = [
  { key: "uploading", label: "Uploading" },
  { key: "analyzing", label: "Analyzing APK" },
  { key: "building_launcher", label: "Building Windows Launcher" },
  { key: "packaging", label: "Packaging EXE" },
] as const;

interface Props {
  job: ConversionJob;
}

export function ConversionProgress({ job }: Props) {
  const currentIndex = STEPS.findIndex((s) => s.key === job.status);

  return (
    <div className="p-6 sm:p-8">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-blue-500/15 mb-4">
          <Loader2 className="w-7 h-7 text-blue-400 animate-spin" />
        </div>
        <h2 className="text-xl font-semibold">Converting…</h2>
        <p className="mt-1 text-sm text-gray-400">{job.message}</p>
      </div>

      {/* Progress bar */}
      <div className="mb-8">
        <div className="flex justify-between text-xs text-gray-500 mb-2">
          <span>Progress</span>
          <span>{job.progress}%</span>
        </div>
        <div className="h-2.5 rounded-full bg-dark-700 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500 ease-out"
            style={{ width: `${job.progress}%` }}
          />
        </div>
      </div>

      {/* Steps */}
      <div className="space-y-3">
        {STEPS.map((step, i) => {
          const isDone = currentIndex > i || job.status === "completed";
          const isCurrent = step.key === job.status;

          return (
            <div
              key={step.key}
              className={`flex items-center gap-3 rounded-lg px-4 py-2.5 transition-colors ${
                isCurrent ? "bg-blue-500/10 border border-blue-500/20" : "border border-transparent"
              }`}
            >
              {isDone ? (
                <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />
              ) : isCurrent ? (
                <Loader2 className="w-5 h-5 text-blue-400 animate-spin shrink-0" />
              ) : (
                <Circle className="w-5 h-5 text-gray-600 shrink-0" />
              )}
              <span className={`text-sm ${isDone || isCurrent ? "text-gray-200" : "text-gray-500"}`}>
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
