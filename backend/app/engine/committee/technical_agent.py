from typing import Dict, Any

class TechnicalAnalystAgent:
    """
    Specialist Agent: Technical Analyst
    Focuses strictly on chart structure, EMA alignment, pattern geometry, oscillators, and breakout volume.
    """
    
    @classmethod
    def analyze(cls, tech: Dict[str, Any], pattern: Dict[str, Any]) -> Dict[str, Any]:
        close = tech.get("latest_close", 0.0)
        ema20 = tech.get("ema20", 0.0)
        ema50 = tech.get("ema50", 0.0)
        ema200 = tech.get("ema200", 0.0)
        adx = tech.get("adx", 20.0)
        rsi = tech.get("rsi", 50.0)
        
        p_name = pattern.get("pattern_name", "Cup and Handle")
        p_score = pattern.get("pattern_score", 50.0)
        status = pattern.get("status", "NEAR_BREAKOUT")
        rim = pattern.get("breakout_level", close * 1.02)
        
        pct_52w = tech.get("pct_from_52w_high", 20.0)
        high_52w = tech.get("high_52w", 0.0)
        
        score = 30.0
        findings = []
        
        # Stage 2 Moving Average alignment check
        if close > ema20 > ema50 > ema200:
            score += 30.0
            findings.append("Perfect Stage 2 bullish moving average alignment (Close > 20 EMA > 50 EMA > 200 EMA).")
        elif close > ema200:
            score += 15.0
            findings.append("Stock is trading above its key 200-day long-term moving average.")
        else:
            findings.append("Caution: Price is trading below its 200-day moving average.")

        # 52-Week High Proximity Finding
        if pct_52w <= 12.0:
            score += 15.0
            findings.append(f"Strong 52-Week High Proximity: Trading within {pct_52w:.1f}% of 52-week peak (₹{high_52w:.2f}).")
        elif pct_52w <= 20.0:
            score += 8.0
            findings.append(f"Trading within {pct_52w:.1f}% of 52-week high (₹{high_52w:.2f}).")
        else:
            findings.append(f"Note: Stock is {pct_52w:.1f}% below its 52-week high.")

        # Pattern geometry
        if p_score >= 70:
            score += 15.0
            findings.append(f"High-quality {p_name} structure with quality score of {p_score:.1f}/100.")
        else:
            findings.append(f"Pattern quality is developing ({p_name}, score {p_score:.1f}/100).")

        # RSI Sweet spot check (50 - 68)
        if 50.0 <= rsi <= 68.0:
            score += 10.0
            findings.append(f"RSI is in the ideal momentum sweet spot ({rsi:.1f}) for a swing breakout.")
        elif rsi > 70:
            findings.append(f"RSI is slightly overbought ({rsi:.1f}); watch for near-term consolidation.")

        score = min(100.0, score)
        
        verdict = f"Technical Rating: {score:.0f}/100. {status} setup near ₹{rim:.2f} pivot."
        
        return {
            "agent_name": "Technical Analyst",
            "score": round(score, 1),
            "verdict": verdict,
            "findings": findings
        }
