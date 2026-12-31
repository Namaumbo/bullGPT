from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from models import Analysis

router = APIRouter(prefix="/trades", tags=["trades"])


@router.get("/history")
def get_history(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    analyses = (
        db.query(Analysis)
        .order_by(Analysis.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return [
        {
            "id": a.id,
            "created_at": a.created_at.isoformat(),
            "asset": a.asset,
            "timeframe": a.timeframe,
            "trend": a.trend,
            "bullish_probability": a.bullish_probability,
            "bearish_probability": a.bearish_probability,
            "summary": a.summary,
            "outcome": a.outcome,
            "was_correct": a.was_correct,
        }
        for a in analyses
    ]


@router.get("/stats")
def get_stats(db: Session = Depends(get_db)):
    all_analyses = db.query(Analysis).all()
    total = len(all_analyses)
    with_outcome = [a for a in all_analyses if a.was_correct is not None]
    correct = sum(1 for a in with_outcome if a.was_correct)
    win_rate = round(correct / len(with_outcome) * 100, 1) if with_outcome else 0

    trend_counts = {"bullish": 0, "bearish": 0, "sideways": 0}
    for a in all_analyses:
        if a.trend in trend_counts:
            trend_counts[a.trend] += 1

    return {
        "total_analyses": total,
        "rated_trades": len(with_outcome),
        "correct_predictions": correct,
        "win_rate": win_rate,
        "trend_distribution": trend_counts,
    }
