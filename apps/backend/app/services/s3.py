from __future__ import annotations

import mimetypes
import uuid
from typing import Optional

import boto3
from botocore.client import Config

from app.core.config import get_settings

settings = get_settings()


def get_s3_client():
    session = boto3.session.Session()
    s3 = session.client(
        "s3",
        endpoint_url=settings.S3_ENDPOINT,
        aws_access_key_id=settings.S3_ACCESS_KEY,
        aws_secret_access_key=settings.S3_SECRET_KEY,
        region_name=settings.S3_REGION,
        config=Config(signature_version="s3v4"),
    )
    return s3


def generate_s3_key(filename: str) -> str:
    ext = ""
    if "." in filename:
        ext = filename.split(".")[-1]
    uid = uuid.uuid4().hex
    return f"uploads/{uid}.{ext}" if ext else f"uploads/{uid}"


def presign_put_url(filename: str, mime_type: str) -> tuple[str, str]:
    s3 = get_s3_client()
    key = generate_s3_key(filename)
    url = s3.generate_presigned_url(
        ClientMethod="put_object",
        Params={
            "Bucket": settings.S3_BUCKET,
            "Key": key,
            "ContentType": mime_type,
        },
        ExpiresIn=3600,
    )
    return url, key


def public_url_for_key(key: str) -> Optional[str]:
    if settings.S3_PUBLIC_BASE:
        return f"{settings.S3_PUBLIC_BASE}/{key}"
    return None
