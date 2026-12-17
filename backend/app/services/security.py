import zipfile
from pathlib import Path
from fastapi import HTTPException, UploadFile
from app.config import settings

def validate_apk_file(file: UploadFile) -> None:
    if not file.filename or not file.filename.lower().endswith(".apk"):
        raise HTTPException(status_code=400, detail="Only .apk files are accepted")

    if file.size and file.size > settings.MAX_UPLOAD_SIZE:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Maximum allowed size is {settings.MAX_UPLOAD_SIZE_MB} MB"
        )

def is_valid_apk_structure(path: Path) -> bool:
    """Basic structural validation – APK is a ZIP with AndroidManifest.xml and classes.dex."""
    try:
        with zipfile.ZipFile(path, "r") as zf:
            names = set(zf.namelist())
            has_manifest = "AndroidManifest.xml" in names
            has_dex = any(n.startswith("classes") and n.endswith(".dex") for n in names)
            return has_manifest and has_dex
    except (zipfile.BadZipFile, Exception):
        return False

def sanitize_filename(name: str) -> str:
    return "".join(c for c in name if c.isalnum() or c in "._- ").strip()[:120] or "app"
