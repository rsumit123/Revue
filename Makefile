.PHONY: help dev-backend dev-frontend migrate seed alembic-init fmt lint

PY=python3
PIP=pip3

help:
	@echo "Available targets:"
	@echo "  dev-backend     - Run FastAPI dev server"
	@echo "  dev-frontend    - Run Expo (web)"
	@echo "  migrate         - Run Alembic migrations"
	@echo "  seed            - Seed demo data"

# Backend
DEV_BACKEND_DIR=apps/backend
DEV_FRONTEND_DIR=apps/frontend

dev-backend:
	cd $(DEV_BACKEND_DIR) && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

migrate:
	cd $(DEV_BACKEND_DIR) && alembic upgrade head

seed:
	cd $(DEV_BACKEND_DIR) && $(PY) scripts/seed.py

# Frontend

dev-frontend:
	cd $(DEV_FRONTEND_DIR) && npm install && npx expo start --web
