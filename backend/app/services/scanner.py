import json
import asyncio
from datetime import datetime
from typing import Dict, Any, List
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import SessionLocal
from app.models.schema import Stock, DailyCandle, FundamentalData, ScanResult, ScanRejection
from app.providers.yfinance_provider import YFinanceProvider
from app.providers.angelone_provider import AngelOneProvider
from app.engine.indicators import TechnicalIndicatorEngine
from app.engine.patterns.detector import PatternDetectorEngine
from app.engine.scoring import SwingScoreEngine
from app.engine.trade_plan import TradePlanGenerator
from app.engine.explanation import AIExplanationSynthesizer
from app.engine.market_health import MarketHealthEngine

# AI Investment Committee Agents
from app.engine.committee.technical_agent import TechnicalAnalystAgent
from app.engine.committee.fundamental_agent import FundamentalAnalystAgent
from app.engine.committee.risk_agent import RiskManagerAgent
from app.engine.committee.market_agent import MarketAnalystAgent
from app.engine.committee.news_agent import NewsAnalystAgent
from app.engine.committee.moderator import AIModeratorAgent

class ScannerService:
    _instance = None
    _status = {
        "is_running": False,
        "progress_pct": 0,
        "current_symbol": "",
        "scanned_count": 0,
        "total_count": 0,
        "last_scan_time": None,
        "message": "Scanner idle."
    }

    @classmethod
    def get_status(cls) -> Dict[str, Any]:
        return cls._status

    @classmethod
    async def run_scan_async(cls):
        """Asynchronously run scanner pipeline with AI Investment Committee evaluation."""
        if cls._status["is_running"]:
            return

        cls._status["is_running"] = True
        cls._status["progress_pct"] = 0
        cls._status["scanned_count"] = 0
        cls._status["message"] = "Scan initiated with AI Investment Committee review..."

        db: Session = SessionLocal()
        if settings.DATA_PROVIDER == "angelone":
            provider = AngelOneProvider()
        else:
            provider = YFinanceProvider()

        try:
            symbols = provider.get_market_universe()
            total = len(symbols)
            cls._status["total_count"] = total

            scan_date = datetime.utcnow().strftime("%Y-%m-%d")
            market_health = MarketHealthEngine.get_market_health()

            for idx, symbol in enumerate(symbols):
                cls._status["current_symbol"] = symbol
                cls._status["scanned_count"] = idx + 1
                cls._status["progress_pct"] = int(((idx + 1) / total) * 100)
                cls._status["message"] = f"AI Committee Reviewing {symbol} ({idx+1}/{total})..."

                try:
                    cap_category = settings.get_market_cap_category(symbol)
                    
                    df = provider.fetch_historical_candles(symbol)
                    fund_info = provider.fetch_fundamental_info(symbol)

                    if len(df) < 50:
                        continue

                    # Update Stock table
                    stock = db.query(Stock).filter(Stock.symbol == symbol).first()
                    if not stock:
                        stock = Stock(
                            symbol=symbol,
                            name=fund_info.get("name"),
                            sector=fund_info.get("sector"),
                            industry=fund_info.get("industry"),
                            market_cap=fund_info.get("market_cap"),
                            market_cap_category=cap_category
                        )
                        db.add(stock)
                    else:
                        stock.market_cap_category = cap_category

                    # Update FundamentalData table
                    fund = db.query(FundamentalData).filter(FundamentalData.symbol == symbol).first()
                    if not fund:
                        fund = FundamentalData(symbol=symbol)
                        db.add(fund)
                    
                    fund.rev_growth = fund_info.get("rev_growth", 0.0)
                    fund.profit_growth = fund_info.get("profit_growth", 0.0)
                    fund.roe = fund_info.get("roe", 0.0)
                    fund.roce = fund_info.get("roce", 0.0)
                    fund.debt_equity = fund_info.get("debt_equity", 0.0)
                    fund.op_margin = fund_info.get("op_margin", 0.0)
                    fund.eps_growth = fund_info.get("eps_growth", 0.0)
                    fund.promoter_holding = fund_info.get("promoter_holding", 0.0)
                    fund.inst_holding = fund_info.get("inst_holding", 0.0)

                    # 1. Technical Indicators
                    tech = TechnicalIndicatorEngine.compute_all_indicators(df)

                    # 2. Multi-Pattern Detection (Cup & Handle, VCP, Flat Base)
                    pattern_res = PatternDetectorEngine.detect_best_pattern(df)

                    # 3. Multi-Factor Scoring
                    scores = SwingScoreEngine.calculate_scores(tech, pattern_res, fund_info)

                    # 4. Trade Plan
                    trade_plan = TradePlanGenerator.generate(
                        current_price=tech["latest_close"],
                        breakout_level=pattern_res["breakout_level"],
                        atr=tech["atr"],
                        pattern_res=pattern_res
                    )

                    # 5. AI Committee Specialist Sub-Agents Analysis
                    tech_agent_report = TechnicalAnalystAgent.analyze(tech, pattern_res)
                    fund_agent_report = FundamentalAnalystAgent.analyze(fund_info)
                    risk_agent_report = RiskManagerAgent.analyze(tech, pattern_res, trade_plan)
                    market_agent_report = MarketAnalystAgent.analyze(fund_info.get("sector", "Industrials"), market_health)
                    news_agent_report = NewsAnalystAgent.analyze(symbol, fund_info.get("name", symbol), fund_info)

                    # 6. AI Moderator Synthesis
                    committee_report = AIModeratorAgent.moderate(
                        symbol=symbol,
                        company_name=fund_info.get("name", symbol),
                        tech_report=tech_agent_report,
                        fund_report=fund_agent_report,
                        risk_report=risk_agent_report,
                        market_report=market_agent_report,
                        news_report=news_agent_report
                    )

                    # AI Explanation
                    ai_exp = AIExplanationSynthesizer.synthesize(
                        symbol=symbol,
                        company_name=fund_info.get("name", symbol),
                        scores=scores,
                        pattern=pattern_res,
                        tech=tech,
                        fund=fund_info
                    )

                    # Check qualification vs rejection (Min score 60/100 for high probability short-term setups)
                    if scores["overall_score"] >= 60.0:
                        # Upsert ScanResult in database
                        scan_res = db.query(ScanResult).filter(
                            ScanResult.symbol == symbol,
                            ScanResult.scan_date == scan_date
                        ).first()

                        if not scan_res:
                            scan_res = ScanResult(symbol=symbol, scan_date=scan_date)
                            db.add(scan_res)

                        scan_res.company_name = fund_info.get("name", symbol)
                        scan_res.sector = fund_info.get("sector", "Industrials")
                        scan_res.market_cap_category = cap_category
                        scan_res.overall_score = scores["overall_score"]
                        scan_res.trend_score = scores["trend_score"]
                        scan_res.pattern_score = scores["pattern_score"]
                        scan_res.volume_score = scores["volume_score"]
                        scan_res.momentum_score = scores["momentum_score"]
                        scan_res.fundamental_score = scores["fundamental_score"]
                        scan_res.risk_score = scores["risk_score"]
                        
                        scan_res.committee_rating = committee_report["rating"]
                        scan_res.committee_report = committee_report

                        scan_res.primary_pattern = pattern_res.get("pattern_name", "Cup and Handle")
                        scan_res.setup_status = pattern_res.get("status", "NEAR_BREAKOUT")
                        scan_res.current_price = tech["latest_close"]
                        scan_res.breakout_level = pattern_res.get("breakout_level", tech["latest_close"] * 1.02)
                        scan_res.distance_to_breakout_pct = pattern_res.get("distance_to_breakout_pct", 2.5)

                        scan_res.trade_plan = trade_plan
                        scan_res.ai_explanation = ai_exp
                    else:
                        # Store in ScanRejection table to explain rejections
                        rejection = db.query(ScanRejection).filter(
                            ScanRejection.symbol == symbol,
                            ScanRejection.scan_date == scan_date
                        ).first()

                        if not rejection:
                            rejection = ScanRejection(symbol=symbol, scan_date=scan_date)
                            db.add(rejection)

                        rejection.company_name = fund_info.get("name", symbol)
                        rejection.sector = fund_info.get("sector", "Industrials")
                        rejection.overall_score = scores["overall_score"]
                        rejection.primary_rejection_reason = pattern_res.get("reason", "Low overall multi-factor score (<60/100).")
                        rejection.detailed_reasons = {
                            "trend_findings": tech_agent_report["findings"],
                            "fundamental_findings": fund_agent_report["findings"],
                            "risk_findings": risk_agent_report["findings"]
                        }

                    db.commit()
                except Exception as ex:
                    print(f"Error scanning {symbol}: {ex}")
                    db.rollback()

                await asyncio.sleep(0.02)

            cls._status["last_scan_time"] = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S")
            cls._status["message"] = f"AI Committee Scan complete! Evaluated {total} stocks."
        except Exception as global_ex:
            cls._status["message"] = f"Scan error: {global_ex}"
        finally:
            cls._status["is_running"] = False
            db.close()
