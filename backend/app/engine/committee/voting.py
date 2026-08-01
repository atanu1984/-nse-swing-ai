from typing import Dict, Any, List

class AICommitteeVotingEngine:
    """
    Computes individual BUY / HOLD / SELL votes for each of the 5 specialist agents:
    1. Technical Analyst
    2. Fundamental Analyst
    3. Risk Manager
    4. Market Analyst
    5. News Analyst
    
    Calculates the Committee Agreement Percentage and Moderator Recommendation.
    """

    @classmethod
    def compute_votes(
        cls,
        tech_report: Dict[str, Any],
        fund_report: Dict[str, Any],
        risk_report: Dict[str, Any],
        market_report: Dict[str, Any],
        news_report: Dict[str, Any],
        overall_score: float
    ) -> Dict[str, Any]:
        
        agents = [
            ("Technical Analyst", tech_report.get("score", 50.0)),
            ("Fundamental Analyst", fund_report.get("score", 50.0)),
            ("Risk Manager", risk_report.get("score", 50.0)),
            ("Market Analyst", market_report.get("score", 50.0)),
            ("News Analyst", news_report.get("score", 50.0)),
        ]

        votes = []
        buy_count = 0
        hold_count = 0
        sell_count = 0

        for agent_name, score in agents:
            if score >= 70.0:
                vote = "BUY"
                buy_count += 1
            elif score >= 50.0:
                vote = "HOLD"
                hold_count += 1
            else:
                vote = "SELL"
                sell_count += 1

            votes.append({
                "agent_name": agent_name,
                "score": score,
                "vote": vote
            })

        total = len(agents)
        agreement_pct = round((buy_count / total) * 100.0, 1)

        if buy_count >= 4:
            recommendation = "STRONG_BUY"
            recommendation_label = "Strong Committee Buy Consensus"
        elif buy_count >= 3:
            recommendation = "BUY"
            recommendation_label = "Moderate Committee Buy Vote"
        elif sell_count >= 2:
            recommendation = "SELL"
            recommendation_label = "Committee Recommends Caution / Avoid"
        else:
            recommendation = "HOLD"
            recommendation_label = "Committee Recommends Neutral / Watch"

        return {
            "agreement_pct": agreement_pct,
            "buy_votes": buy_count,
            "hold_votes": hold_count,
            "sell_votes": sell_count,
            "recommendation": recommendation,
            "recommendation_label": recommendation_label,
            "votes": votes
        }
