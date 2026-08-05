from sqlalchemy import Column, Integer, String, Float, DateTime, Text, JSON, UniqueConstraint
from datetime import datetime
from app.core.database import Base

class Stock(Base):
    __tablename__ = "stocks"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String(20), unique=True, index=True, nullable=False)
    name = Column(String(250), nullable=True)
    sector = Column(String(100), nullable=True)
    industry = Column(String(100), nullable=True)
    market_cap = Column(Float, nullable=True)
    market_cap_category = Column(String(20), default="MidCap") # LargeCap, MidCap, SmallCap
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class DailyCandle(Base):
    __tablename__ = "daily_candles"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String(20), index=True, nullable=False)
    date = Column(String(10), index=True, nullable=False)  # YYYY-MM-DD
    open = Column(Float, nullable=False)
    high = Column(Float, nullable=False)
    low = Column(Float, nullable=False)
    close = Column(Float, nullable=False)
    volume = Column(Float, nullable=False)

    __table_args__ = (
        UniqueConstraint('symbol', 'date', name='uix_symbol_date'),
    )

class FundamentalData(Base):
    __tablename__ = "fundamentals"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String(20), unique=True, index=True, nullable=False)
    rev_growth = Column(Float, default=0.0)      # % YoY
    profit_growth = Column(Float, default=0.0)   # % YoY
    roe = Column(Float, default=0.0)             # % Return on Equity
    roce = Column(Float, default=0.0)            # % Return on Capital Employed
    debt_equity = Column(Float, default=0.0)      # D/E Ratio
    op_margin = Column(Float, default=0.0)        # % Operating Margin
    eps_growth = Column(Float, default=0.0)       # % EPS Growth
    promoter_holding = Column(Float, default=0.0) # %
    inst_holding = Column(Float, default=0.0)     # %
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class ScanResult(Base):
    __tablename__ = "scan_results"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String(20), index=True, nullable=False)
    company_name = Column(String(250), nullable=True)
    sector = Column(String(100), nullable=True)
    market_cap_category = Column(String(20), default="MidCap") # LargeCap, MidCap, SmallCap
    scan_date = Column(String(10), index=True, nullable=False)
    
    # Sub-Scores & Overall Composite Swing Score
    overall_score = Column(Float, default=0.0)
    trend_score = Column(Float, default=0.0)
    pattern_score = Column(Float, default=0.0)
    volume_score = Column(Float, default=0.0)
    momentum_score = Column(Float, default=0.0)
    fundamental_score = Column(Float, default=0.0)
    risk_score = Column(Float, default=0.0)

    # Committee Synthesis
    committee_rating = Column(String(30), default="HIGH_CONFIDENCE")
    committee_report = Column(JSON, nullable=True)

    # Setup Breakdown
    primary_pattern = Column(String(50), default="Cup and Handle")
    setup_status = Column(String(30), default="NEAR_BREAKOUT") # NEAR_BREAKOUT, CONFIRMED_BREAKOUT, FORMING
    current_price = Column(Float, default=0.0)
    breakout_level = Column(Float, default=0.0)
    distance_to_breakout_pct = Column(Float, default=0.0)
    
    # Complex JSON Data
    trade_plan = Column(JSON, nullable=True)
    ai_explanation = Column(JSON, nullable=True)

    updated_at = Column(DateTime, default=datetime.utcnow)

    __table_args__ = (
        UniqueConstraint('symbol', 'scan_date', name='uix_scan_symbol_date'),
    )

class ScanRejection(Base):
    __tablename__ = "scan_rejections"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String(20), index=True, nullable=False)
    company_name = Column(String(250), nullable=True)
    sector = Column(String(100), nullable=True)
    scan_date = Column(String(10), index=True, nullable=False)
    overall_score = Column(Float, default=0.0)
    primary_rejection_reason = Column(String(250), nullable=False)
    detailed_reasons = Column(JSON, nullable=True)

class MarketReplayItem(Base):
    __tablename__ = "market_replays"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String(20), nullable=False)
    company_name = Column(String(250), nullable=False)
    sector = Column(String(100), nullable=True)
    pattern_name = Column(String(50), default="Cup and Handle")
    entry_date = Column(String(10), nullable=False)
    exit_date = Column(String(10), nullable=False)
    entry_price = Column(Float, nullable=False)
    target_price = Column(Float, nullable=False)
    stop_loss_price = Column(Float, nullable=False)
    exit_price = Column(Float, nullable=False)
    outcome = Column(String(30), nullable=False) # TARGET_HIT, STOP_LOSS_HIT, TRAILING_STOP
    return_pct = Column(Float, nullable=False)
    holding_days = Column(Integer, nullable=False)
    key_lessons = Column(Text, nullable=True)

class Watchlist(Base):
    __tablename__ = "watchlists"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String(20), unique=True, index=True, nullable=False)
    notes = Column(Text, nullable=True)
    added_at = Column(DateTime, default=datetime.utcnow)

class PaperTradingAccount(Base):
    __tablename__ = "paper_trading_accounts"

    id = Column(Integer, primary_key=True, index=True)
    initial_capital = Column(Float, default=500000.0)
    available_cash = Column(Float, default=500000.0)
    total_realized_pnl = Column(Float, default=0.0)
    is_enabled = Column(Integer, default=1)
    updated_at = Column(DateTime, default=datetime.utcnow)

class PaperTradePosition(Base):
    __tablename__ = "paper_trade_positions"

    id = Column(Integer, primary_key=True, index=True)
    symbol = Column(String(20), index=True, nullable=False)
    company_name = Column(String(250), nullable=False)
    sector = Column(String(100), nullable=True)
    entry_date = Column(String(10), nullable=False)
    entry_price = Column(Float, nullable=False)
    current_price = Column(Float, nullable=False)
    target_1 = Column(Float, nullable=False)
    target_2 = Column(Float, nullable=False)
    stop_loss = Column(Float, nullable=False)
    qty = Column(Integer, nullable=False)
    invested_val = Column(Float, nullable=False)
    status = Column(String(30), default="OPEN") # OPEN, CLOSED_TARGET_1, CLOSED_TARGET_2, CLOSED_STOP_LOSS
    exit_date = Column(String(10), nullable=True)
    exit_price = Column(Float, nullable=True)
    realized_pnl = Column(Float, default=0.0)
    return_pct = Column(Float, default=0.0)
    holding_days = Column(Integer, default=0)
    ai_reason = Column(Text, nullable=True)

class PaperTradeNotification(Base):
    __tablename__ = "paper_trade_notifications"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(String(30), nullable=False)
    type = Column(String(30), nullable=False) # ENTRY, TARGET_HIT, STOP_LOSS, SYSTEM
    symbol = Column(String(20), nullable=True)
    title = Column(String(250), nullable=False)
    message = Column(Text, nullable=False)

