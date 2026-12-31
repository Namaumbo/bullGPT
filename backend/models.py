from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean
from database import Base


class Analysis(Base):
    __tablename__ = "analyses"

    id = Column(Integer, primary_key=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    asset = Column(String, default="Unknown")
    timeframe = Column(String, default="Unknown")
    image_path = Column(String)

    trend = Column(String)
    bullish_scenario = Column(Text)
    bullish_probability = Column(Float)
    bullish_target = Column(String)
    bearish_scenario = Column(Text)
    bearish_probability = Column(Float)
    bearish_target = Column(String)
    support_levels = Column(Text)
    resistance_levels = Column(Text)
    rsi_value = Column(String)
    rsi_signal = Column(String)
    fibonacci_levels = Column(Text)
    key_zones = Column(Text)
    summary = Column(Text)
    trader_style_hint = Column(String)

    outcome = Column(String, nullable=True)
    was_correct = Column(Boolean, nullable=True)
    user_notes = Column(Text, nullable=True)


class UserProfile(Base):
    __tablename__ = "user_profile"

    id = Column(Integer, primary_key=True, index=True)
    trading_style = Column(String, default="unknown")
    experience_level = Column(String, default="intermediate")
    preferred_assets = Column(String, default="")
    preferred_timeframes = Column(String, default="")
    total_analyses = Column(Integer, default=0)
    correct_predictions = Column(Integer, default=0)
    win_rate = Column(Float, default=0.0)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
