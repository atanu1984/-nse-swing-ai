import pandas as pd
import numpy as np
from typing import Dict, Any

class FlatBaseDetector:
    """
    Algorithmic pattern detection engine for CANSLIM Flat Base swing setups.
    Analyzes sideways consolidation range (5 - 15 weeks), max base depth (<= 15%),
    volume dry-up in base, and pivot breakout proximity.
    """

    @classmethod
    def detect(cls, df: pd.DataFrame) -> Dict[str, Any]:
        """
        Detect Flat Base pattern from daily OHLCV DataFrame.
        Returns setup quality dictionary, status, resistance level, base low, and score.
        """
        if len(df) < 80:
            return cls._no_pattern_result("Insufficient historical data (<80 candles for Flat Base).")

        close = df['close'].values
        high = df['high'].values
        low = df['low'].values
        volume = df['volume'].values
        n = len(df)

        # 1. Base Duration (25 to 75 candles, i.e., 5 to 15 weeks)
        lookback_window = min(n - 10, 75)
        if lookback_window < 25:
            return cls._no_pattern_result("Flat base lookback window too short (<25 candles).")

        base_high_slice = high[n - lookback_window : n - 3]
        base_low_slice = low[n - lookback_window : n - 3]
        base_vol_slice = volume[n - lookback_window : n - 3]

        resistance_level = float(np.max(base_high_slice))
        support_level = float(np.min(base_low_slice))

        if resistance_level <= 0:
            return cls._no_pattern_result("Invalid flat base prices.")

        # 2. Maximum Base Depth Check (Should not exceed 15.0%)
        base_depth_pct = (resistance_level - support_level) / resistance_level * 100.0

        if base_depth_pct > 15.0 or base_depth_pct < 3.0:
            return cls._no_pattern_result(f"Flat base depth {base_depth_pct:.1f}% outside ideal range (3%-15%).")

        # 3. Volume Contraction in base
        prior_vol = np.mean(volume[max(0, n - lookback_window - 20) : n - lookback_window])
        base_vol = np.mean(base_vol_slice)
        vol_dryup_ratio = float(base_vol / prior_vol) if prior_vol > 0 else 1.0

        # 4. Breakout Proximity & Setup Status
        current_price = float(close[-1])
        dist_to_breakout_pct = ((resistance_level - current_price) / resistance_level) * 100.0
        latest_vol_ratio = float(volume[-1] / np.mean(volume[-20:])) if len(volume) >= 20 else 1.0

        if current_price >= resistance_level * 0.995 and latest_vol_ratio > 1.3:
            status = "CONFIRMED_BREAKOUT"
        elif current_price >= resistance_level * 0.965 and dist_to_breakout_pct <= 3.5:
            status = "NEAR_BREAKOUT"
        else:
            status = "FORMING"

        # Quality Score Calculation (0 - 100)
        tightness_score = 100.0 - abs(base_depth_pct - 7.5) * 4.0  # 7.5% is ideal flat base depth
        tightness_score = max(50.0, min(100.0, tightness_score))

        vol_score = 90.0 if vol_dryup_ratio < 0.75 else (75.0 if vol_dryup_ratio < 1.0 else 50.0)
        prox_score = 100.0 if dist_to_breakout_pct <= 3.0 else (80.0 if dist_to_breakout_pct <= 6.0 else 50.0)

        pattern_quality_score = (tightness_score * 0.4) + (vol_score * 0.3) + (prox_score * 0.3)

        return {
            "detected": True,
            "pattern_name": "Flat Base",
            "status": status,
            "pattern_score": float(np.round(pattern_quality_score, 1)),
            "breakout_level": float(np.round(resistance_level, 2)),
            "current_price": float(np.round(current_price, 2)),
            "distance_to_breakout_pct": float(np.round(dist_to_breakout_pct, 2)),
            "cup_depth_pct": float(np.round(base_depth_pct, 1)),
            "handle_retrace_pct": float(np.round(base_depth_pct * 0.4, 1)),
            "volume_dryup_ratio": float(np.round(vol_dryup_ratio, 2)),
            "left_peak_price": float(np.round(resistance_level, 2)),
            "cup_bottom_price": float(np.round(support_level, 2)),
            "handle_low_price": float(np.round(support_level * 1.01, 2)),
            "reason": f"Valid Flat Base: Depth {base_depth_pct:.1f}% over {lookback_window} candles, vol dryup ratio {vol_dryup_ratio:.2f}."
        }

    @staticmethod
    def _no_pattern_result(reason: str) -> Dict[str, Any]:
        return {
            "detected": False,
            "pattern_name": "None",
            "status": "NO_SETUP",
            "pattern_score": 40.0,
            "breakout_level": 0.0,
            "current_price": 0.0,
            "distance_to_breakout_pct": 0.0,
            "cup_depth_pct": 0.0,
            "handle_retrace_pct": 0.0,
            "volume_dryup_ratio": 1.0,
            "left_peak_price": 0.0,
            "cup_bottom_price": 0.0,
            "handle_low_price": 0.0,
            "reason": reason
        }
