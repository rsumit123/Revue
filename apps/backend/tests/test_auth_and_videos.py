from __future__ import annotations

import json

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_signup_login_and_flow():
    email = "testuser@example.com"
    password = "password123"

    # Signup
    r = client.post("/auth/signup", json={"email": email, "password": password})
    assert r.status_code in (201, 400)

    # Login
    r = client.post("/auth/login", json={"email": email, "password": password})
    assert r.status_code == 200
    token = r.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    # Create folder
    r = client.post("/folders/", headers=headers, json={"name": "Test"})
    assert r.status_code == 201
    folder_id = r.json()["id"]

    # Presign
    r = client.post("/videos/presign-upload", headers=headers, json={"filename": "test.mp4", "mime_type": "video/mp4"})
    assert r.status_code == 200
    s3_key = r.json()["s3_key"]

    # Confirm
    r = client.post("/videos/confirm", headers=headers, json={"title": "t1", "s3_key": s3_key, "folder_id": folder_id})
    assert r.status_code == 200

    # List
    r = client.get("/videos", headers=headers)
    assert r.status_code == 200
    data = r.json()
    assert "items" in data
