from typing import Dict, Any

class MarketAnalystAgent:
    """
    Specialist Agent: Market Analyst
    Evaluates broader market regime (Nifty 50 trend), sector relative strength, advance/decline environment, and market health.
    """
    
    @classmethod
    def analyze(cls, sector: str, market_health: Dict[str, Any]) -> Dict[str, Any]:
        regime = market_health.get("regime", "BULLISH")
        nifty_status = market_health.get("nifty_trend", "Trading above 50 & 200 EMA")
        health_score = market_health.get("health_score", 82.0)
        leading_sectors = market_health.get("leading_sectors", ["Technology", "Financial Services", "Industrials"])
        
        score = 50.0
        findings = []
        
        if regime == "BULLISH":
            score += 30.0
            findings.append("Overall market regime is BULLISH. Tailwinds favor breakout swing trades.")
        elif regime == "NEUTRAL":
            score += 15.0
            findings.append("Overall market regime is NEUTRAL. Selectivity is advised.")
        else:
            findings.append("Caution: Overall market regime is BEARISH; reduce position sizing.")

        if sector in leading_sectors:
            score += 20.0
            findings.append(f"Sector '{sector}' is currently ranked in the top performing market sectors.")
        else:
            findings.append(f"Sector '{sector}' exhibits average relative strength.")

        score = min(100.0, score)
        verdict = f"Market Rating: {score:.0f}/100. Nifty health score is {health_score:.0f}/100."
        
        return {
            "agent_name": "Market Analyst",
            "score": round(score, 1),
            "verdict": verdict,
            "findings": findings
        }
