"""Entry point for Vercel (`entrypoint: main:app`) and for `uvicorn main:app` locally."""

from app.main import app

__all__ = ["app"]
