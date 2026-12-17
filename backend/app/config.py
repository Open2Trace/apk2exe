from pydantic_settings import BaseSettings
from pathlib import Path

class Settings(BaseSettings):
    # Max upload size (can be overridden by env)
    MAX_UPLOAD_SIZE_MB: int = 150

    # Directories
    UPLOAD_DIR: Path = Path("/tmp/apk2exe/uploads")
    OUTPUT_DIR: Path = Path("/tmp/apk2exe/outputs")

    # Cleanup after N seconds
    CLEANUP_AFTER_SECONDS: int = 3600

    # CORS origins (comma-separated, or * )
    CORS_ORIGINS: str = "*"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"

    @property
    def MAX_UPLOAD_SIZE(self) -> int:
        return self.MAX_UPLOAD_SIZE_MB * 1024 * 1024

settings = Settings()
settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
settings.OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
