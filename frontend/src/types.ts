export type ConversionStatus =
  | "uploading"
  | "analyzing"
  | "building_launcher"
  | "packaging"
  | "completed"
  | "failed";

export interface APKInfo {
  package_name?: string;
  version_name?: string;
  version_code?: number;
  min_sdk?: number;
  target_sdk?: number;
  permissions: string[];
  file_size: number;
  file_name: string;
}

export interface ConversionJob {
  job_id: string;
  status: ConversionStatus;
  progress: number;
  message: string;
  apk_info?: APKInfo;
  download_url?: string;
  error?: string;
}
