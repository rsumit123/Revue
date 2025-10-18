from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.api import auth as auth_router
from app.api import folders as folders_router
from app.api import videos as videos_router

settings = get_settings()

app = FastAPI(title="Revue API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router.router)
app.include_router(folders_router.router)
app.include_router(videos_router.router)


@app.get("/")
def root():
    return {"name": "Revue API", "status": "ok"}
