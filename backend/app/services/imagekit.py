import hashlib
import hmac
import time
import uuid
import base64
from typing import Optional
import httpx
from app.core.config import get_settings

settings = get_settings()


def is_imagekit_configured() -> bool:
    return bool(
        settings.IMAGEKIT_PUBLIC_KEY
        and settings.IMAGEKIT_PRIVATE_KEY
        and settings.IMAGEKIT_URL_ENDPOINT
    )


def get_imagekit_auth_params() -> dict:
    token = str(uuid.uuid4())
    expire = str(int(time.time()) + 1800)
    if not settings.IMAGEKIT_PRIVATE_KEY:
        return {
            "configured": False,
            "token": token,
            "expire": int(expire),
            "signature": "",
            "publicKey": "",
            "urlEndpoint": "",
        }
    signature = hmac.new(
        settings.IMAGEKIT_PRIVATE_KEY.encode("utf-8"),
        f"{token}{expire}".encode("utf-8"),
        hashlib.sha1,
    ).hexdigest()
    return {
        "configured": True,
        "token": token,
        "expire": int(expire),
        "signature": signature,
        "publicKey": settings.IMAGEKIT_PUBLIC_KEY,
        "urlEndpoint": settings.IMAGEKIT_URL_ENDPOINT,
    }


async def upload_to_imagekit(file_bytes: bytes, filename: str, folder: str = "/phanore-paris") -> Optional[str]:
    if not is_imagekit_configured():
        return None
    auth_str = base64.b64encode(f"{settings.IMAGEKIT_PRIVATE_KEY}:".encode("utf-8")).decode("utf-8")
    async with httpx.AsyncClient(timeout=20.0) as client:
        resp = await client.post(
            "https://upload.imagekit.io/api/v1/files/upload",
            headers={"Authorization": f"Basic {auth_str}"},
            files={"file": (filename, file_bytes)},
            data={"fileName": filename, "folder": folder, "useUniqueFileName": "true"},
        )
        if resp.status_code in (200, 201):
            return resp.json().get("url")
    return None
