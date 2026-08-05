import numpy as np
from typing import Dict, Any
from app.core.config import settings

class SwingScoreEngine:
    """
    Multi-Factor Quantitative Swing Scoring Engine.
    Aggregates sub-scores across Trend, Pattern, Volume, Momentum, Fundamentals, and Risk.
    """

    @classmethod
    def calculate_scores(
        cls,
        tech_summary: Dict[str, Any],
        pattern_res: Dict[str, Any],
        fund_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Compute all 6 sub-scores and the composite Overall Swing Score (0 - 100)."""

        # 1. Trend Score (25%)
        trend_score = cls._compute_trend_score(tech_summary)

        # 2. Pattern Score (25%)
        pattern_score = float(pattern_res.get("pattern_score", 40.0))

        # 3. Volume Score (15%)
        volume_score = cls._compute_volume_score(tech_summary, pattern_res)

        # 4. Momentum Score (10%)
        momentum_score = cls._compute_momentum_score(tech_summary)

        # 5. Fundamental Score (20%)
        fundamental_score = cls._compute_fundamental_score(fund_data)

        # 6. Risk Score (5%)
        risk_score = cls._compute_risk_score(tech_summary, pattern_res)

        # Overall Composite Score
        overall = (
            settings.WEIGHT_TREND * trend_score +
            settings.WEIGHT_PATTERN * pattern_score +
            settings.WEIGHT_FUNDAMENTALS * fundamental_score +
            settings.WEIGHT_VOLUME * volume_score +
            settings.WEIGHT_MOMENTUM * momentum_score +
            settings.WEIGHT_RISK * risk_score
        )

        overall = float(np.round(max(0.0, min(100.0, overall)), 1))

        return {
            "overall_score": overall,
            "trend_score": float(np.round(trend_score, 1)),
            "pattern_score": float(np.round(pattern_score, 1)),
            "volume_score": float(np.round(volume_score, 1)),
            "momentum_score": float(np.round(momentum_score, 1)),
            "fundamental_score": float(np.round(fundamental_score, 1)),
            "risk_score": float(np.round(risk_score, 1)),
        }

    @staticmethod
    def _compute_trend_score(tech: Dict[str, Any]) -> float:
        close = tech.get("latest_close", 0)
        ema20 = tech.get("ema20", 0)
        ema50 = tech.get("ema50", 0)
        ema150 = tech.get("ema150", 0)
        ema200 = tech.get("ema200", 0)
        adx = tech.get("adx", 20.0)
        pct_from_52w = tech.get("pct_from_52w_high", 20.0)

        score = 30.0

        # Stage 2 Moving Average alignment check
        if close > ema20 > ema50 > ema150 > ema200:
            score += 35.0
        elif close > ema20 and close > ema50 and close > ema200:
            score += 20.0
        elif close > ema200:
            score += 10.0

        # 52-Week High Proximity Bonus
        if pct_from_52w <= 10.0:
            score += 20.0
        elif pct_from_52w <= 18.0:
            score += 12.0
        elif pct_from_52w > 30.0:
            score -= 10.0

        # ADX trend strength & direction (+DI > -DI) check
        adx_bullish = tech.get("adx_bullish", True)
        if adx_bullish:
            if adx > 25.0:
                score += 15.0
            elif adx > 20.0:
                score += 8.0
        else:
            if adx > 25.0:
                score -= 15.0  # Strong bearish downtrend penalty

        return max(0.0, min(100.0, score))

    @staticmethod
    def _compute_volume_score(tech: Dict[str, Any], pattern: Dict[str, Any]) -> float:
        vol_ratio = tech.get("vol_ratio", 1.0)
        dryup_ratio = pattern.get("volume_dryup_ratio", 1.0)

        score = 50.0

        # Volume dry-up in handle/consolidation
        if dryup_ratio < 0.7:
            score += 30.0
        elif dryup_ratio < 0.85:
            score += 20.0

        # Breakout volume spike
        if vol_ratio > 1.5:
            score += 20.0
        elif vol_ratio > 1.2:
            score += 10.0

        return min(100.0, score)

    @staticmethod
    def _compute_momentum_score(tech: Dict[str, Any]) -> float:
        rsi = tech.get("rsi", 50.0)
        macd_hist = tech.get("macd_hist", 0.0)

        score = 50.0

        # RSI Sweet spot for swing breakouts (52 to 68)
        if 52.0 <= rsi <= 68.0:
            score += 35.0
        elif 45.0 <= rsi <= 72.0:
            score += 20.0

        # MACD Histogram bullish expansion
        if macd_hist > 0:
            score += 15.0

        return min(100.0, score)

    @staticmethod
    def _compute_fundamental_score(fund: Dict[str, Any]) -> float:
        is_verified = fund.get("is_verified", True)
        rev_g = fund.get("rev_growth", 0.0)
        prof_g = fund.get("profit_growth", 0.0)
        roe = fund.get("roe", 0.0)
        de = fund.get("debt_equity")

        if not is_verified:
            return 25.0

        score = 25.0

        # Growth metrics
        if rev_g >= 12.0 and prof_g >= 12.0:
            score += 35.0
        elif rev_g >= 5.0 or prof_g >= 5.0:
            score += 20.0

        # ROE quality
        if roe >= 15.0:
            score += 25.0
        elif roe >= 10.0:
            score += 15.0

        # Debt safety (only if verified non-null)
        if de is not None:
            if de <= 0.5:
                score += 15.0
            elif de <= 1.0:
                score += 10.0

        return min(100.0, score)

    @staticmethod
    def _compute_risk_score(tech: Dict[str, Any], pattern: Dict[str, Any]) -> float:
        atr = tech.get("atr", 10.0)
        close = tech.get("latest_close", 100.0)

        atr_pct = (atr / close) * 100.0 if close > 0 else 5.0
        score = 50.0

        # Volatility squeeze (Low ATR % implies tight consolidation & manageable risk)
        if atr_pct < 2.5:
            score += 35.0
        elif atr_pct < 4.0:
            score += 20.0

        # Near breakout tightness
        dist = pattern.get("distance_to_breakout_pct", 5.0)
        if 0.0 <= dist <= 3.0:
            score += 15.0

        return min(100.0, score)
