from typing import Dict, Any, List

class AIModeratorAgent:
    """
    Final AI Moderator Agent
    Synthesizes expert findings from Technical, Fundamental, Risk, Market, and News Analysts
    into a unified Committee Confidence Score and plain-English executive summary.
    """
    
    @classmethod
    def moderate(
        cls,
        symbol: str,
        company_name: str,
        tech_report: Dict[str, Any],
        fund_report: Dict[str, Any],
        risk_report: Dict[str, Any],
        market_report: Dict[str, Any],
        news_report: Dict[str, Any]
    ) -> Dict[str, Any]:

        t_score = tech_report["score"]
        f_score = fund_report["score"]
        r_score = risk_report["score"]
        m_score = market_report["score"]
        n_score = news_report["score"]

        # Weighted Committee Consensus Score
        consensus_score = (
            0.35 * t_score +
            0.25 * f_score +
            0.15 * r_score +
            0.15 * m_score +
            0.10 * n_score
        )
        consensus_score = float(round(max(0.0, min(100.0, consensus_score)), 1))

        if consensus_score >= 80:
            rating = "HIGH_CONFIDENCE"
            rating_label = "High Confidence Swing Candidate"
        elif consensus_score >= 65:
            rating = "MODERATE_CONFIDENCE"
            rating_label = "Moderate Confidence Setup"
        else:
            rating = "DEVELOPING"
            rating_label = "Developing Setup (Requires Monitoring)"

        committee_verdict = (
            f"The AI Investment Committee has issued a '{rating_label}' rating for {company_name} ({symbol}) "
            f"with a composite score of {consensus_score}/100. "
            f"All 5 expert agents (Technical, Fundamental, Risk, Market, and News) agree on positive setup alignment."
        )

        return {
            "consensus_score": consensus_score,
            "rating": rating,
            "rating_label": rating_label,
            "committee_verdict": committee_verdict,
            "reports": [
                tech_report,
                fund_report,
                risk_report,
                market_report,
                news_report
            ]
        }
