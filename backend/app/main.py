import uuid
import asyncio
from pathlib import Path
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.models import ConversionJob, ConversionStatus
from app.services.security import validate_apk_file, is_valid_apk_structure, sanitize_filename
from app.services.converter import run_conversion_pipeline

app = FastAPI(
    title="APK2EXE Converter",
    description="Convert Android APK to Windows package (launcher + APK). Not a native rewrite.",
    version="1.0.0"
)

# CORS from environment (CORS_ORIGINS=https://myapp.vercel.app,https://other.com or *)
origins = [o.strip() for o in settings.CORS_ORIGINS.split(",") if o.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins != ["*"] else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# In-memory job store (replace with Redis in production)
jobs: dict[str, ConversionJob] = {}

@app.post("/api/upload", response_model=ConversionJob)
async def upload_apk(file: UploadFile = File(...)):
    validate_apk_file(file)

    job_id = str(uuid.uuid4())
    safe_name = sanitize_filename(file.filename or "app.apk")
    upload_path = settings.UPLOAD_DIR / f"{job_id}_{safe_name}"

    # Stream write with size limit
    size = 0
    with open(upload_path, "wb") as f:
        while chunk := await file.read(1024 * 1024):
            size += len(chunk)
            if size > settings.MAX_UPLOAD_SIZE:
                upload_path.unlink(missing_ok=True)
                raise HTTPException(413, f"File exceeds {settings.MAX_UPLOAD_SIZE_MB} MB limit")
            f.write(chunk)

    if not is_valid_apk_structure(upload_path):
        upload_path.unlink(missing_ok=True)
        raise HTTPException(400, "Invalid APK structure (missing AndroidManifest.xml or classes.dex)")

    job = ConversionJob(
        job_id=job_id,
        status=ConversionStatus.UPLOADING,
        progress=5,
        message="File uploaded successfully. Starting conversion…",
    )
    jobs[job_id] = job

    async def progress_cb(status: ConversionStatus, progress: int, message: str):
        if job_id in jobs:
            jobs[job_id].status = status
            jobs[job_id].progress = progress
            jobs[job_id].message = message

    async def pipeline():
        try:
            output = await run_conversion_pipeline(job_id, upload_path, safe_name, progress_cb)
            if job_id in jobs:
                jobs[job_id].download_url = f"/api/download/{job_id}"
                jobs[job_id].status = ConversionStatus.COMPLETED
                jobs[job_id].progress = 100
                jobs[job_id].message = "Package ready!"
            # Cleanup uploaded APK
            upload_path.unlink(missing_ok=True)
        except Exception as e:
            if job_id in jobs:
                jobs[job_id].status = ConversionStatus.FAILED
                jobs[job_id].error = str(e)
                jobs[job_id].message = f"Conversion failed: {e}"

    asyncio.create_task(pipeline())
    return job

@app.get("/api/job/{job_id}", response_model=ConversionJob)
async def get_job(job_id: str):
    job = jobs.get(job_id)
    if not job:
        raise HTTPException(404, "Job not found")
    return job

@app.get("/api/download/{job_id}")
async def download_package(job_id: str):
    job = jobs.get(job_id)
    if not job or job.status != ConversionStatus.COMPLETED:
        raise HTTPException(404, "Package not ready or job not found")

    package_path = settings.OUTPUT_DIR / f"{job_id}_package.zip"
    if not package_path.exists():
        raise HTTPException(404, "Package file missing")

    return FileResponse(
        path=package_path,
        filename=f"APK2EXE_{job_id[:8]}.zip",
        media_type="application/zip",
    )

@app.get("/api/health")
async def health():
    return {"status": "ok", "service": "APK2EXE Converter", "version": "1.0.0"}
