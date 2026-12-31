import os
import uuid
from pathlib import Path

from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db
from models import Analysis, UserProfile
from services.claude_service import analyze_chart

router = APIRouter(prefix="/analysis", tags=["analysis"])

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


@router.post("/upload")
async def upload_and_analyze(
    file: UploadFile = File(...),
    asset: str = Form(default="Unknown"),
    timeframe: str = Form(default="Unknown"),
    db: Session = Depends(get_db),
):
    allowed = {".jpg", ".jpeg", ".png", ".webp"}
    ext = Path(file.filename).suffix.lower()
    if ext not in allowed:
        raise HTTPException(status_code=400, detail="Only JPG, PNG, and WebP images are supported.")

    filename = f"{uuid.uuid4()}{ext}"
    save_path = UPLOAD_DIR / filename
    with open(save_path, "wb") as f:
        content = await file.read()
        f.write(content)

    profile = db.query(UserProfile).first()
    profile_dict = None
    if profile:
        profile_dict = {
            "trading_style": profile.trading_style,
            "experience_level": profile.experience_level,
        }

    try:
        result = analyze_chart(str(save_path), profile_dict)
    except Exception as e:
        os.remove(save_path)
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

    analysis = Analysis(
        asset=asset,
        timeframe=timeframe,
        image_path=str(save_path),
        trend=result.get("trend"),
        bullish_scenario=result.get("bullish_scenario"),
        bullish_probability=result.get("bullish_probability"),
        bullish_target=result.get("bullish_target"),
        bearish_scenario=result.get("bearish_scenario"),
        bearish_probability=result.get("bearish_probability"),
        bearish_target=result.get("bearish_target"),
        support_levels=str(result.get("support_levels", [])),
        resistance_levels=str(result.get("resistance_levels", [])),
        rsi_value=result.get("rsi_value"),
        rsi_signal=result.get("rsi_signal"),
        fibonacci_levels=str(result.get("fibonacci_levels", [])),
        key_zones=str(result.get("key_zones", [])),
        summary=result.get("summary"),
        trader_style_hint=result.get("trader_style_hint"),
    )
    db.add(analysis)

    if not profile:
        profile = UserProfile()
        db.add(profile)
    profile.total_analyses = (profile.total_analyses or 0) + 1

    if profile.trading_style == "unknown" and result.get("trader_style_hint"):
        profile.trading_style = result["trader_style_hint"]

    db.commit()
    db.refresh(analysis)

    return {"id": analysis.id, "result": result}


@router.get("/{analysis_id}")
def get_analysis(analysis_id: int, db: Session = Depends(get_db)):
    analysis = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    return analysis


@router.patch("/{analysis_id}/outcome")
def update_outcome(
    analysis_id: int,
    outcome: str,
    was_correct: bool,
    notes: str = "",
    db: Session = Depends(get_db),
):
    analysis = db.query(Analysis).filter(Analysis.id == analysis_id).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")

    analysis.outcome = outcome
    analysis.was_correct = was_correct
    analysis.user_notes = notes

    profile = db.query(UserProfile).first()
    if profile and was_correct:
        profile.correct_predictions = (profile.correct_predictions or 0) + 1
        if profile.total_analyses > 0:
            profile.win_rate = round(profile.correct_predictions / profile.total_analyses * 100, 1)

    db.commit()
    return {"status": "updated"}
