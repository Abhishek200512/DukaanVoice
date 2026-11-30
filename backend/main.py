import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.database import engine, Base, SessionLocal
from backend.seed import seed_database
from backend.routers import (
    dashboard,
    sales,
    expenses,
    customers,
    inventory,
    voice,
    history,
    settings
)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure tables exist and seed initial demo data
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()
    yield

app = FastAPI(
    title="DukaanVoice API",
    description="Backend API for DukaanVoice - Voice-First Kirana Store Assistant",
    version="2.0.0",
    lifespan=lifespan
)

# CORS middleware for local Vite development and Docker containerization
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://localhost:8000",
    "*"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include all API Routers
app.include_router(dashboard.router)
app.include_router(sales.router)
app.include_router(expenses.router)
app.include_router(customers.router)
app.include_router(inventory.router)
app.include_router(voice.router)
app.include_router(history.router)
app.include_router(settings.router)

@app.get("/api/health")
def health_check():
    return {"status": "healthy"}

# Serve frontend build in production if available
frontend_dist = os.path.join(os.path.dirname(os.path.dirname(__file__)), "frontend", "dist")

@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    svg_path = os.path.join(frontend_dist, "favicon.svg")
    if os.path.exists(svg_path):
        return FileResponse(svg_path, media_type="image/svg+xml")
    return Response(status_code=204)

if os.path.exists(frontend_dist):
    app.mount("/", StaticFiles(directory=frontend_dist, html=True), name="frontend")
else:
    @app.get("/")
    def root():
        return {
            "app": "DukaanVoice",
            "tagline": "Your Shop. Your Voice. Your Language.",
            "status": "Online",
            "version": "2.0.0",
            "docs_url": "/docs"
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
