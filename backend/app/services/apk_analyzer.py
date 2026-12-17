import zipfile
from pathlib import Path
from app.models import APKInfo

def analyze_apk(apk_path: Path, original_name: str) -> APKInfo:
    """
    Lightweight analysis without external tools.
    For production you can add androguard or aapt/aapt2.
    """
    size = apk_path.stat().st_size
    info = APKInfo(
        file_name=original_name,
        file_size=size,
        package_name=None,
        version_name=None,
        version_code=None,
        min_sdk=None,
        target_sdk=None,
        permissions=[],
    )

    try:
        with zipfile.ZipFile(apk_path, "r") as zf:
            if "AndroidManifest.xml" in zf.namelist():
                data = zf.read("AndroidManifest.xml")
                strings = _extract_printable_strings(data)
                for s in strings:
                    if (s.startswith("com.") or s.startswith("org.") or s.startswith("net.") or s.startswith("io.")) and len(s) > 5:
                        if info.package_name is None:
                            info.package_name = s
                    if "permission" in s.lower() and len(s) > 15 and s not in info.permissions:
                        info.permissions.append(s)
    except Exception:
        pass

    if not info.package_name:
        info.package_name = Path(original_name).stem

    return info

def _extract_printable_strings(data: bytes, min_len: int = 4) -> list[str]:
    result = []
    current = []
    for b in data:
        if 32 <= b < 127:
            current.append(chr(b))
        else:
            if len(current) >= min_len:
                result.append("".join(current))
            current = []
    if len(current) >= min_len:
        result.append("".join(current))
    return result
