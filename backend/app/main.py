from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config.settings import settings
from app.utils.logging import LoggingMiddleware
from app.routes import health, metrics, logs, status, ml, healing, ai, github_routes
from app.utils.db import init_db

app = FastAPI(
    title=settings.APP_NAME,
    description="Foundational backend for Self-Healing AI Infrastructure & Change Intelligence Platform",
    version="1.0.0",
    docs_url="/docs" if settings.DEBUG else None,
    redoc_url=None
)

@app.on_event("startup")
def startup_db():
    init_db()

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Custom structured logging middleware
app.add_middleware(LoggingMiddleware)

# Include API Routers
app.include_router(health.router)
app.include_router(metrics.router)
app.include_router(logs.router)
app.include_router(status.router)
app.include_router(ml.router)
app.include_router(healing.router)
app.include_router(ai.router)
app.include_router(github_routes.router)
