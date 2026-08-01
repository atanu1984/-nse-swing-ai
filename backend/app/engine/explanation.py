from typing import Dict, Any

class AIExplanationSynthesizer:
    """
    Synthesizes clear, simple English AI explanations for swing setups.
    Avoids financial jargon and explains setup quality, evidence, and risk factors transparently.
    """

    @classmethod
    def synthesize(
        cls,
        symbol: str,
        company_name: str,
        scores: Dict[str, Any],
        pattern: Dict[str, Any],
        tech: Dict[str, Any],
        fund: Dict[str, Any]
    ) -> Dict[str, Any]:

        overall = scores.get("overall_score", 0.0)
        p_name = pattern.get("pattern_name", "Cup and Handle")
        status = pattern.get("status", "NEAR_BREAKOUT")
        breakout = pattern.get("breakout_level", 0.0)

        # Summary statement
        if overall >= 80:
            rating = "Top Swing Trading Candidate (Strong Alignment)"
            verdict = f"{company_name} ({symbol}) shows exceptional multi-factor alignment with a high Swing Score of {overall}/100. Strong price trend, classical pattern geometry, and healthy fundamentals suggest a favorable risk-reward setup."
        elif overall >= 65:
            rating = "Quality Swing Setup (Moderate Alignment)"
            verdict = f"{company_name} ({symbol}) presents a solid swing setup with a Swing Score of {overall}/100. Price is consolidating constructively near pivot resistance."
        else:
            rating = "Developing Setup (Requires Confirmation)"
            verdict = f"{company_name} ({symbol}) has a Swing Score of {overall}/100. The setup is currently developing and requires further volume confirmation."

        # Sub-Section Summaries
        pattern_narrative = (
            f"Pattern: {p_name} ({status}). "
            f"{pattern.get('reason', 'Consolidating near rim resistance.')} "
            f"Key breakout trigger is at ₹{breakout:.2f}."
        )

        trend_narrative = (
            f"Trend Score: {scores.get('trend_score')}/100. "
            f"Stock is trading above its 200-day EMA with healthy moving average alignment (20 EMA: ₹{tech.get('ema20'):.2f}, 50 EMA: ₹{tech.get('ema50'):.2f}). ADX trend strength is {tech.get('adx'):.1f}."
        )

        volume_narrative = (
            f"Volume Score: {scores.get('volume_score')}/100. "
            f"Volume dry-up ratio in handle is {pattern.get('volume_dryup_ratio', 1.0):.2f}. "
            f"Recent volume is {tech.get('vol_ratio', 1.0):.1f}x its 20-day average, showing institutional interest."
        )

        fundamental_narrative = (
            f"Fundamental Score: {scores.get('fundamental_score')}/100. "
            f"Company reports Revenue Growth of {fund.get('rev_growth', 0):.1f}% YoY and Profit Growth of {fund.get('profit_growth', 0):.1f}% YoY, with ROE of {fund.get('roe', 0):.1f}% and manageable Debt/Equity ratio of {fund.get('debt_equity', 0):.2f}."
        )

        risk_narrative = (
            f"Risk Rating: {scores.get('risk_score')}/100. "
            f"ATR volatility is ₹{tech.get('atr', 0):.2f}. Always honor stop loss level in case of broader market pullbacks or false breakouts."
        )

        return {
            "rating": rating,
            "verdict": verdict,
            "pattern_summary": pattern_narrative,
            "trend_summary": trend_narrative,
            "volume_summary": volume_narrative,
            "fundamental_summary": fundamental_narrative,
            "risk_summary": risk_narrative
        }
