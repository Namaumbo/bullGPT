from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path

from database import engine, Base
from routes import analysis, trades, profile

Base.metadata.create_all(bind=engine)

app = FastAPI(title="BullGPT - AI Trading Analyst", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:4173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

uploads_dir = Path("uploads")
uploads_dir.mkdir(exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(analysis.router)
app.include_router(trades.router)
app.include_router(profile.router)


@app.get("/")
def root():
    return {"message": "BullGPT API is running"}


@app.get("/health")
def health():
    return {"status": "ok"}
