import asyncio
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base, SessionLocal
from app.models.schema import ScanResult
from app.api.v1.endpoints import router as api_v1_router
from app.services.scanner import ScannerService

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_v1_router, prefix=settings.API_V1_STR)

@app.on_event("startup")
async def startup_event():
    """On startup, run an initial scan if database has low scan results count (< 10)."""
    db = SessionLocal()
    try:
        count = db.query(ScanResult).count()
        if count < 10:
            print(f"Database has {count} records. Triggering market scan seed...")
            asyncio.create_task(ScannerService.run_scan_async())
    finally:
        db.close()

@app.get("/")
def root():
    return {
        "message": "NSE Swing AI Backend API is running.",
        "docs": "/docs",
        "version": settings.VERSION
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
