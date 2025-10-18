from __future__ import annotations

"""
Seed script to create a demo user and optional demo video.
Usage: python scripts/seed.py
"""

from sqlalchemy.orm import Session

from app.db.database import SessionLocal
from app.models.video import Video
from app.services.auth import create_user, get_user_by_email


def main() -> None:
    db: Session = SessionLocal()
    try:
        email = "demo@example.com"
        password = "password123"
        user = get_user_by_email(db, email)
        if not user:
            user = create_user(db, email, password)
            print(f"Created demo user: {email} / {password}")
        else:
            print(f"Demo user exists: {email}")

        # Optionally seed a demo video stub
        if not db.query(Video).filter(Video.user_id == user.id).first():
            demo = Video(user_id=user.id, title="Demo Video", s3_key="uploads/demo.mp4", public_url="http://localhost:9000/videos/uploads/demo.mp4")
            db.add(demo)
            db.commit()
            print("Seeded demo video stub.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
