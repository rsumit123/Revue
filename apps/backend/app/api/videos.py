from __future__ import annotations

from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import and_, desc
from sqlalchemy.orm import Session

from app.api.deps import DbDep, get_current_user
from app.core.config import get_settings
from app.models.user import User
from app.models.video import Video
from app.schemas.video import (
    PaginatedVideos,
    PresignUploadRequest,
    PresignUploadResponse,
    VideoConfirmRequest,
    VideoOut,
)
from app.services.s3 import presign_put_url, public_url_for_key

router = APIRouter(prefix="/videos", tags=["videos"]) 
settings = get_settings()


@router.get("/", response_model=PaginatedVideos)
def list_videos(
    db: DbDep,
    current_user: User = Depends(get_current_user),
    folder_id: Optional[int] = Query(default=None),
    limit: int = Query(default=20, ge=1, le=100),
    cursor: Optional[str] = Query(default=None),  # ISO datetime cursor (created_at)
):
    query = db.query(Video)

    # MVP: return all videos for now; in future, merge public/global feed
    if folder_id is not None:
        query = query.filter(Video.folder_id == folder_id)
    else:
        query = query.filter(Video.user_id == current_user.id)

    if cursor:
        try:
            cursor_dt = datetime.fromisoformat(cursor)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid cursor format; expected ISO datetime")
        query = query.filter(Video.created_at < cursor_dt)

    query = query.order_by(desc(Video.created_at)).limit(limit + 1)
    rows = query.all()

    next_cursor = None
    if len(rows) > limit:
        next_cursor = rows[limit - 1].created_at.isoformat()
        rows = rows[:limit]

    return PaginatedVideos(items=rows, next_cursor=next_cursor)


@router.post("/presign-upload", response_model=PresignUploadResponse)
def presign_upload(payload: PresignUploadRequest, current_user: User = Depends(get_current_user)):
    url, key = presign_put_url(payload.filename, payload.mime_type)
    return PresignUploadResponse(url=url, headers={"Content-Type": payload.mime_type}, s3_key=key)


@router.post("/confirm", response_model=VideoOut)
def confirm_upload(payload: VideoConfirmRequest, db: DbDep, current_user: User = Depends(get_current_user)):
    public_url = public_url_for_key(payload.s3_key)
    video = Video(
        user_id=current_user.id,
        folder_id=payload.folder_id,
        title=payload.title or "",
        s3_key=payload.s3_key,
        public_url=public_url,
    )
    db.add(video)
    db.commit()
    db.refresh(video)
    return video


@router.delete("/{video_id}")
def delete_video(video_id: int, db: DbDep, current_user: User = Depends(get_current_user)):
    video = db.query(Video).filter(Video.id == video_id, Video.user_id == current_user.id).first()
    if not video:
        raise HTTPException(status_code=404, detail="Not found")

    # Optional: also delete S3 object in dev; skipping for safety
    db.delete(video)
    db.commit()
    return {"ok": True}
