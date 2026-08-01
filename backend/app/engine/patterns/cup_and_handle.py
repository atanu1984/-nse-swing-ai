import pandas as pd
import numpy as np
from typing import Dict, Any, Optional

class CupAndHandleDetector:
    """
    Algorithmic pattern detection engine for Cup and Handle swing setups.
    Analyzes price geometry, left peak, u-shaped bottom, right peak, handle depth,
    volume contraction, and breakout proximity.
    """

    @classmethod
    def detect(cls, df: pd.DataFrame) -> Dict[str, Any]:
        """
        Detect Cup and Handle pattern from OHLCV candles DataFrame.
        Returns setup quality dictionary, status, rim level, handle low, and confidence.
        """
        if len(df) < 80:
            return cls._no_pattern_result("Insufficient historical data (<80 candles).")

        close = df['close'].values
        high = df['high'].values
        low = df['low'].values
        volume = df['volume'].values
        n = len(df)

        # 1. Search for Left Peak (Rim) in window 30 to 140 candles ago
        lookback_window = min(n - 20, 140)
        left_peak_idx = int(np.argmax(high[n - lookback_window : n - 30])) + (n - lookback_window)
        left_peak_price = float(high[left_peak_idx])

        # 2. Search for Cup Bottom between Left Peak and recent 15 candles
        if left_peak_idx >= n - 20:
            return cls._no_pattern_result("Left peak too recent to form cup.")

        cup_bottom_slice = low[left_peak_idx : n - 15]
        if len(cup_bottom_slice) == 0:
            return cls._no_pattern_result("Invalid cup slice.")

        cup_bottom_idx = int(np.argmin(cup_bottom_slice)) + left_peak_idx
        cup_bottom_price = float(low[cup_bottom_idx])

        # Cup Depth = (Left Peak - Cup Bottom) / Left Peak
        cup_depth_pct = (left_peak_price - cup_bottom_price) / left_peak_price * 100.0

        # Rule Rejection: Cup depth must be between 8% and 38%
        if cup_depth_pct < 8.0 or cup_depth_pct > 38.0:
            return cls._no_pattern_result(f"Cup depth {cup_depth_pct:.1f}% outside ideal range (8%-38%).")

        # 3. Search for Right Peak (Recovery near rim)
        right_peak_slice = high[cup_bottom_idx : n - 5]
        if len(right_peak_slice) == 0:
            return cls._no_pattern_result("Invalid right peak slice.")
        
        right_peak_idx = int(np.argmax(right_peak_slice)) + cup_bottom_idx
        right_peak_price = float(high[right_peak_idx])

        # Breakout level is the Rim Level (max of left and right peak)
        rim_level = max(left_peak_price, right_peak_price)

        # Right peak should recover to within 6% of rim level
        recovery_ratio = right_peak_price / left_peak_price
        if recovery_ratio < 0.92:
            return cls._no_pattern_result(f"Right peak failed to recover close to rim ({recovery_ratio*100:.1f}%).")

        # 4. Handle Analysis (From Right Peak to current candle)
        handle_slice_low = low[right_peak_idx:]
        handle_slice_vol = volume[right_peak_idx:]
        
        if len(handle_slice_low) < 3:
            return cls._no_pattern_result("Handle length too short (<3 candles).")

        handle_low_price = float(np.min(handle_slice_low))
        cup_height = left_peak_price - cup_bottom_price
        handle_depth = right_peak_price - handle_low_price
        handle_retrace_pct = (handle_depth / cup_height) * 100.0 if cup_height > 0 else 100.0

        # Rule Rejection: Handle depth should not exceed 45% of cup height
        if handle_retrace_pct > 45.0:
            return cls._no_pattern_result(f"Handle retraced too deeply ({handle_retrace_pct:.1f}% of cup).")

        # 5. Volume Dry-Up in Handle Check
        avg_vol_prior = np.mean(volume[max(0, left_peak_idx - 20) : left_peak_idx])
        avg_vol_handle = np.mean(handle_slice_vol) if len(handle_slice_vol) > 0 else avg_vol_prior
        vol_dryup_ratio = avg_vol_handle / avg_vol_prior if avg_vol_prior > 0 else 1.0

        # 6. Breakout Proximity & Setup Status
        current_price = float(close[-1])
        dist_to_breakout_pct = ((rim_level - current_price) / rim_level) * 100.0
        latest_vol_ratio = float(volume[-1] / np.mean(volume[-20:])) if len(volume) >= 20 else 1.0

        if current_price >= rim_level * 0.995 and latest_vol_ratio > 1.3:
            status = "CONFIRMED_BREAKOUT"
        elif current_price >= rim_level * 0.965 and dist_to_breakout_pct <= 3.5:
            status = "NEAR_BREAKOUT"
        else:
            status = "FORMING"

        # Pattern Quality Score calculation (0 - 100)
        symmetry_score = 100 - abs(right_peak_idx - cup_bottom_idx - (cup_bottom_idx - left_peak_idx)) * 1.5
        symmetry_score = max(40.0, min(100.0, symmetry_score))

        depth_score = 100.0 - abs(cup_depth_pct - 20.0) * 2.0  # 20% is ideal cup depth
        depth_score = max(50.0, min(100.0, depth_score))

        vol_score = 100.0 if vol_dryup_ratio < 0.75 else (80.0 if vol_dryup_ratio < 1.0 else 50.0)
        
        pattern_quality_score = (symmetry_score * 0.3) + (depth_score * 0.4) + (vol_score * 0.3)

        return {
            "detected": True,
            "pattern_name": "Cup and Handle",
            "status": status,
            "pattern_score": float(np.round(pattern_quality_score, 1)),
            "breakout_level": float(np.round(rim_level, 2)),
            "current_price": float(np.round(current_price, 2)),
            "distance_to_breakout_pct": float(np.round(dist_to_breakout_pct, 2)),
            "cup_depth_pct": float(np.round(cup_depth_pct, 1)),
            "handle_retrace_pct": float(np.round(handle_retrace_pct, 1)),
            "volume_dryup_ratio": float(np.round(vol_dryup_ratio, 2)),
            "left_peak_price": float(np.round(left_peak_price, 2)),
            "cup_bottom_price": float(np.round(cup_bottom_price, 2)),
            "handle_low_price": float(np.round(handle_low_price, 2)),
            "reason": f"Valid Cup & Handle: Cup depth {cup_depth_pct:.1f}%, handle retrace {handle_retrace_pct:.1f}%, vol dryup ratio {vol_dryup_ratio:.2f}."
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
