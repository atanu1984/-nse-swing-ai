from typing import Dict, Any

class FundamentalAnalystAgent:
    """
    Specialist Agent: Fundamental Analyst
    Evaluates revenue/earnings growth, return on equity (ROE), balance sheet leverage, and institutional backing.
    """
    
    @classmethod
    def analyze(cls, fund: Dict[str, Any]) -> Dict[str, Any]:
        is_verified = fund.get("is_verified", True)
        rev_g = fund.get("rev_growth", 0.0)
        prof_g = fund.get("profit_growth", 0.0)
        roe = fund.get("roe", 0.0)
        de = fund.get("debt_equity")
        promoter = fund.get("promoter_holding")
        inst = fund.get("inst_holding")
        
        if not is_verified:
            return {
                "agent_name": "Fundamental Analyst",
                "score": 35.0,
                "verdict": "Fundamental Rating: 35/100 (Unverified Data). Technical price-action rules primary.",
                "findings": ["Fundamental indicators unverified; reliance placed on technical Stage 2 structure."]
            }

        score = 25.0
        findings = []
        
        # Revenue & Profit Growth
        if rev_g >= 12.0 and prof_g >= 15.0:
            score += 30.0
            findings.append(f"Strong top & bottom-line growth: Revenue +{rev_g:.1f}% YoY, Net Profit +{prof_g:.1f}% YoY.")
        elif rev_g > 5.0 or prof_g > 5.0:
            score += 15.0
            findings.append(f"Moderate growth profile: Revenue +{rev_g:.1f}% YoY, Profit +{prof_g:.1f}% YoY.")
        else:
            findings.append(f"Subdued growth rates (Rev +{rev_g:.1f}%, Profit +{prof_g:.1f}%).")

        # ROE Quality
        if roe >= 15.0:
            score += 20.0
            findings.append(f"High Return on Equity (ROE {roe:.1f}%), indicating strong capital efficiency.")
        elif roe >= 10.0:
            score += 10.0
            findings.append(f"Acceptable ROE of {roe:.1f}%.")

        # Debt Safety
        if de is not None:
            if de <= 0.5:
                score += 15.0
                findings.append(f"Conservative balance sheet with low Debt/Equity ratio of {de:.2f}.")
            elif de <= 1.0:
                score += 10.0
                findings.append(f"Manageable Debt/Equity ratio of {de:.2f}.")
            else:
                findings.append(f"Elevated Debt/Equity ratio of {de:.2f}; leverage requires monitoring.")

        # Institutional Backing
        if inst is not None and inst >= 25.0:
            findings.append(f"Solid institutional interest with {inst:.1f}% FII/DII holding.")

        score = min(100.0, score)
        verdict = f"Fundamental Rating: {score:.0f}/100. Growth & capital efficiency support swing setup."
        
        return {
            "agent_name": "Fundamental Analyst",
            "score": round(score, 1),
            "verdict": verdict,
            "findings": findings
        }
