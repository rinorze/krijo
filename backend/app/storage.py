"""File storage: Vercel Blob (private) in production, a local folder in development."""

import re
import uuid
from pathlib import Path

from .config import get_settings

_SAFE = re.compile(r"[^\w.\- ]+")  # keeps letters like ë and ç

ALLOWED_TYPES = {
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/gif",
    "image/svg+xml",
    "application/zip",
    "application/x-zip-compressed",
    "text/plain",
    "text/csv",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel",
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "text/calendar",
}


# Extensions allowed for each type, so a renamed file can't pass as another kind.
EXTENSIONS = {
    "application/pdf": {".pdf"},
    "image/png": {".png"},
    "image/jpeg": {".jpg", ".jpeg"},
    "image/webp": {".webp"},
    "image/gif": {".gif"},
    "image/svg+xml": {".svg"},
    "application/zip": {".zip"},
    "application/x-zip-compressed": {".zip"},
    "text/plain": {".txt"},
    "text/csv": {".csv"},
    "application/msword": {".doc"},
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document": {".docx"},
    "application/vnd.ms-excel": {".xls"},
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": {".xlsx"},
    "application/vnd.openxmlformats-officedocument.presentationml.presentation": {".pptx"},
    "text/calendar": {".ics"},
}


class UploadRejected(Exception):
    def __init__(self, status: int, kind: str):
        self.status, self.kind = status, kind


async def read_upload(file, limit_bytes: int) -> tuple[bytes, str]:
    """Read an UploadFile in chunks, stopping as soon as it passes the limit. Returns (data, content_type)."""
    ctype = (file.content_type or "application/octet-stream").split(";")[0].strip().lower()
    ext = Path(file.filename or "").suffix.lower()
    if ctype not in ALLOWED_TYPES or ext not in EXTENSIONS.get(ctype, set()):
        raise UploadRejected(415, "type")
    chunks, total = [], 0
    while chunk := await file.read(1024 * 1024):
        total += len(chunk)
        if total > limit_bytes:
            raise UploadRejected(413, "size")
        chunks.append(chunk)
    return b"".join(chunks), ctype


def safe_name(name: str) -> str:
    name = _SAFE.sub("", Path(name).name).strip() or "file"
    return name[:150]


def save(client_id: int, name: str, data: bytes, content_type: str) -> tuple[str, str]:
    """Store bytes and return (storage, key)."""
    settings = get_settings()
    fname = f"{uuid.uuid4().hex[:12]}-{safe_name(name)}"
    if settings.blob_read_write_token:
        from vercel.blob import put_blob

        res = put_blob(f"clients/{client_id}/{fname}", data, access="private", content_type=content_type)
        return "blob", res.url
    folder = Path(settings.upload_dir) / str(client_id)
    folder.mkdir(parents=True, exist_ok=True)
    (folder / fname).write_bytes(data)
    return "local", f"{client_id}/{fname}"


def load(storage: str, key: str) -> bytes:
    if storage == "blob":
        from vercel.blob import get_blob

        return get_blob(key, access="private").body
    path = (Path(get_settings().upload_dir) / key).resolve()
    root = Path(get_settings().upload_dir).resolve()
    if root not in path.parents:
        raise FileNotFoundError(key)
    return path.read_bytes()


def remove(storage: str, key: str) -> None:
    if storage == "blob":
        from vercel.blob import delete_blob

        delete_blob(key)
        return
    path = (Path(get_settings().upload_dir) / key).resolve()
    if path.exists():
        path.unlink()


def content_disposition(name: str) -> str:
    """Attachment header that survives non-ASCII names like 'Fotot e klinikës.zip'."""
    from urllib.parse import quote

    ascii_name = name.encode("ascii", "ignore").decode() or "file"
    return f"attachment; filename=\"{ascii_name}\"; filename*=UTF-8''{quote(name)}"
