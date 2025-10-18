from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel


class PresignUploadRequest(BaseModel):
    filename: str
    mime_type: str


class PresignUploadResponse(BaseModel):
    url: str
    headers: dict[str, str] | None = None
    fields: dict[str, str] | None = None
    s3_key: str


class VideoConfirmRequest(BaseModel):
    title: str | None = ""
    s3_key: str
    folder_id: int | None = None


class VideoOut(BaseModel):
    id: int
    title: str
    folder_id: int | None
    s3_key: str
    public_url: str | None
    created_at: datetime

    class Config:
        from_attributes = True


class PaginatedVideos(BaseModel):
    items: list[VideoOut]
    next_cursor: str | None = None
