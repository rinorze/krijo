"""FastAPI application. Every route lives under /api so Vercel can send /api/* to this service."""

import logging

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse

from .config import get_settings
from .routers import admin_billing, admin_chat, admin_crm, admin_jobs, admin_proposals, admin_push, admin_site, admin_work, auth, cron, portal, public

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s: %(message)s")


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="Krijo Studio API",
        docs_url=None if settings.on_vercel else "/api/docs",
        redoc_url=None,
        openapi_url=None if settings.on_vercel else "/api/openapi.json",
    )

    @app.middleware("http")
    async def security_headers(request: Request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        response.headers.setdefault("X-Frame-Options", "DENY")
        if request.url.path.startswith(("/api/admin", "/api/auth", "/api/portal")):
            response.headers["Cache-Control"] = "no-store"
        return response

    @app.exception_handler(Exception)
    async def unhandled(request: Request, exc: Exception):
        logging.getLogger("krijo").exception("Unhandled error on %s", request.url.path)
        return JSONResponse({"detail": "Something went wrong on our side. Please try again."}, status_code=500)

    for r in (public, auth, portal, admin_crm, admin_jobs, admin_proposals, admin_chat, admin_push, admin_work, admin_billing, admin_site, cron):
        app.include_router(r.router)
    return app


app = create_app()
