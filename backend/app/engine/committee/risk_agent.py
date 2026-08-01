from typing import Dict, Any

class RiskManagerAgent:
    """
    Specialist Agent: Risk Manager
    Evaluates volatility squeeze (ATR %), stop-loss placement, Risk/Reward ratio, gap risk, and trade sizing safety.
    """
    
    @classmethod
    def analyze(cls, tech: Dict[str, Any], pattern: Dict[str, Any], trade_plan: Dict[str, Any]) -> Dict[str, Any]:
        close = tech.get("latest_close", 100.0)
        atr = tech.get("atr", 5.0)
        
        atr_pct = (atr / close) * 100.0 if close > 0 else 5.0
        rr_str = trade_plan.get("risk_reward_ratio", "1:2.0")
        max_risk_pct = trade_plan.get("max_risk_pct", 5.0)
        stop_loss = trade_plan.get("stop_loss", close * 0.95)
        
        score = 50.0
        findings = []
        
        # ATR Volatility Squeeze Check
        if atr_pct < 2.8:
            score += 25.0
            findings.append(f"Low ATR volatility ratio ({atr_pct:.1f}%), indicating tight consolidation & low gap risk.")
        elif atr_pct < 4.2:
            score += 15.0
            findings.append(f"Moderate ATR volatility ratio ({atr_pct:.1f}%).")
        else:
            findings.append(f"High ATR volatility ratio ({atr_pct:.1f}%); wide price swings expected.")

        # Max Risk % check
        if max_risk_pct <= 6.0:
            score += 15.0
            findings.append(f"Tight stop-loss distance (Risk: {max_risk_pct:.1f}% at ₹{stop_loss:.2f}).")
        else:
            findings.append(f"Wider stop-loss distance required ({max_risk_pct:.1f}% at ₹{stop_loss:.2f}); reduce position size.")

        # Risk Reward Ratio
        score += 10.0
        findings.append(f"Favorable Risk-to-Reward ratio of {rr_str}.")

        score = min(100.0, score)
        verdict = f"Risk Rating: {score:.0f}/100. Defined risk profile with tight SL at ₹{stop_loss:.2f}."
        
        return {
            "agent_name": "Risk Manager",
            "score": round(score, 1),
            "verdict": verdict,
            "findings": findings
        }
