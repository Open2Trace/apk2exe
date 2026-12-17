from pydantic import BaseModel
from typing import Optional, List
from enum import Enum

class ConversionStatus(str, Enum):
    UPLOADING = "uploading"
    ANALYZING = "analyzing"
    BUILDING_LAUNCHER = "building_launcher"
    PACKAGING = "packaging"
    COMPLETED = "completed"
    FAILED = "failed"

class APKInfo(BaseModel):
    package_name: Optional[str] = None
    version_name: Optional[str] = None
    version_code: Optional[int] = None
    min_sdk: Optional[int] = None
    target_sdk: Optional[int] = None
    permissions: List[str] = []
    file_size: int
    file_name: str

class ConversionJob(BaseModel):
    job_id: str
    status: ConversionStatus
    progress: int = 0
    message: str = ""
    apk_info: Optional[APKInfo] = None
    download_url: Optional[str] = None
    error: Optional[str] = None
