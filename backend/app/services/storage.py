"""
File storage backend.

If SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set, files are stored in a Supabase Storage
bucket (SUPABASE_BUCKET, default "privista"), so they survive redeploys on hosts with ephemeral
disks. Otherwise everything stays on the local filesystem under data/.

Bucket layout:
  uploads/<upload_id>.csv   uploaded CSVs
  state/<name>.json         app state (inventory, rules, reviewer declarations)
"""

import json
import os
from pathlib import Path
from typing import Any, Optional
from urllib.parse import quote

import httpx
from dotenv import load_dotenv

load_dotenv() 

SUPABASE_URL = os.getenv("SUPABASE_URL", "").rstrip("/")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
SUPABASE_BUCKET = os.getenv("SUPABASE_BUCKET", "privista")

_client: Optional[httpx.Client] = None


def enabled() -> bool:
    return bool(SUPABASE_URL and SUPABASE_KEY)


def _http() -> httpx.Client:
    global _client
    if _client is None:
        _client = httpx.Client(
            base_url=f"{SUPABASE_URL}/storage/v1",
            headers={"Authorization": f"Bearer {SUPABASE_KEY}", "apikey": SUPABASE_KEY},
            timeout=60,
        )
    return _client


def _object_url(key: str) -> str:
    return f"/object/{quote(SUPABASE_BUCKET)}/{quote(key)}"


# ─── Raw objects ──────────────────────────────────────────────────────────────

def put_bytes(key: str, data: bytes, content_type: str = "application/octet-stream") -> None:
    r = _http().post(_object_url(key), content=data,
                     headers={"Content-Type": content_type, "x-upsert": "true"})
    r.raise_for_status()


def get_bytes(key: str) -> Optional[bytes]:
    r = _http().get(_object_url(key))
    # Supabase returns 400 or 404 for a missing object depending on version.
    if r.status_code in (400, 404):
        return None
    r.raise_for_status()
    return r.content


def delete(key: str) -> None:
    r = _http().delete(_object_url(key))
    if r.status_code not in (200, 400, 404):
        r.raise_for_status()


# ─── Uploaded CSVs ────────────────────────────────────────────────────────────

def upload_key(upload_id: str) -> str:
    return f"uploads/{upload_id}.csv"


def save_upload(upload_id: str, local_path: Path) -> Optional[str]:
    """Copy a local upload to Supabase. Returns the storage key, or None when running locally."""
    if not enabled():
        return None
    key = upload_key(upload_id)
    put_bytes(key, local_path.read_bytes(), "text/csv")
    return key


def ensure_local(local_path: Path, key: Optional[str]) -> bool:
    """Make sure an upload exists on local disk, downloading it from Supabase if needed."""
    if local_path.exists():
        return True
    if not (enabled() and key):
        return False
    data = get_bytes(key)
    if data is None:
        return False
    local_path.parent.mkdir(parents=True, exist_ok=True)
    local_path.write_bytes(data)
    return True


# ─── JSON state files ─────────────────────────────────────────────────────────

def _state_key(path: Path) -> str:
    return f"state/{path.name}"


def read_json(path: Path) -> Optional[Any]:
    """Read a JSON state file from Supabase (if enabled) or local disk. None if missing."""
    if enabled():
        data = get_bytes(_state_key(path))
        return json.loads(data.decode("utf-8")) if data is not None else None
    if not path.exists():
        return None
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path, obj: Any) -> None:
    text = json.dumps(obj, indent=2)
    if enabled():
        put_bytes(_state_key(path), text.encode("utf-8"), "application/json")
        return
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_suffix(".tmp")
    tmp.write_text(text, encoding="utf-8")
    tmp.replace(path)


def delete_json(path: Path) -> None:
    if enabled():
        delete(_state_key(path))
    elif path.exists():
        path.unlink()
