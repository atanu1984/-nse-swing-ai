import pandas as pd
from typing import Dict, Any, List
from app.engine.patterns.cup_and_handle import CupAndHandleDetector
from app.engine.patterns.vcp import VCPDetector
from app.engine.patterns.flat_base import FlatBaseDetector

class PatternDetectorEngine:
    """
    Master Algorithmic Multi-Pattern Engine for Swing Setup Detection.
    Evaluates Cup & Handle, Volatility Contraction Pattern (VCP), and Flat Base setups concurrently
    and selects the best high-probability pattern.
    """

    @classmethod
    def detect_best_pattern(cls, df: pd.DataFrame) -> Dict[str, Any]:
        """
        Detect best available technical pattern for a given stock DataFrame.
        Evaluates Cup & Handle, VCP, and Flat Base, returning the setup with highest score.
        """
        if len(df) < 80:
            return {
                "detected": False,
                "pattern_name": "None",
                "status": "NO_SETUP",
                "pattern_score": 40.0,
                "breakout_level": 0.0,
                "current_price": float(df['close'].iloc[-1]) if not df.empty else 0.0,
                "distance_to_breakout_pct": 0.0,
                "cup_depth_pct": 0.0,
                "handle_retrace_pct": 0.0,
                "volume_dryup_ratio": 1.0,
                "left_peak_price": 0.0,
                "cup_bottom_price": 0.0,
                "handle_low_price": 0.0,
                "reason": "Insufficient historical candles (<80)."
            }

        cup_res = CupAndHandleDetector.detect(df)
        vcp_res = VCPDetector.detect(df)
        flat_res = FlatBaseDetector.detect(df)

        all_results: List[Dict[str, Any]] = [cup_res, vcp_res, flat_res]
        detected_setups = [r for r in all_results if r.get("detected", False)]

        if not detected_setups:
            # Fallback to the result with highest pattern score if none met strict criteria
            best_candidate = max(all_results, key=lambda x: x.get("pattern_score", 0.0))
            return best_candidate

        # Rank detected setups by pattern_score
        best_setup = max(detected_setups, key=lambda x: x.get("pattern_score", 0.0))
        return best_setup
