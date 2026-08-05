import pandas as pd
import numpy as np
from typing import Dict, Any

class VCPDetector:
    """
    Algorithmic pattern detection engine for Volatility Contraction Patterns (VCP).
    Analyzes multi-wave price contractions (T1, T2, T3), progressive depth reduction,
    volume contraction/dry-up, and pivot breakout proximity.
    """

    @classmethod
    def detect(cls, df: pd.DataFrame) -> Dict[str, Any]:
        """
        Detect Volatility Contraction Pattern (VCP) from daily OHLCV DataFrame.
        Returns setup dictionary, status, breakout level, contraction depths, and score.
        """
        if len(df) < 80:
            return cls._no_pattern_result("Insufficient historical data (<80 candles for VCP).")

        close = df['close'].values
        high = df['high'].values
        low = df['low'].values
        volume = df['volume'].values
        n = len(df)

        # 1. Prior Uptrend Check (Stage 2 context)
        lookback = min(n, 200)
        low_52w = float(np.min(low[n - lookback :]))
        high_52w = float(np.max(high[n - lookback :]))
        current_price = float(close[-1])

        if current_price < low_52w * 1.15:
            return cls._no_pattern_result("Stock lacks prior uptrend (less than 15% above 52W low).")

        # 2. Identify major high (Pivot Resistance / Base Top) in last 120 candles
        base_window = min(n - 10, 120)
        top_idx = int(np.argmax(high[n - base_window : n - 20])) + (n - base_window)
        pivot_level = float(high[top_idx])

        # 3. Analyze contraction waves between Base Top and current candle
        base_slice_low = low[top_idx:]
        base_slice_high = high[top_idx:]
        base_slice_vol = volume[top_idx:]

        if len(base_slice_low) < 15:
            return cls._no_pattern_result("Base duration too short (<15 candles).")

        # Find 1st Contraction Low (T1)
        t1_low_idx = int(np.argmin(base_slice_low[: min(len(base_slice_low), 40)]))
        t1_low = float(base_slice_low[t1_low_idx])
        t1_depth_pct = (pivot_level - t1_low) / pivot_level * 100.0

        if t1_depth_pct < 6.0 or t1_depth_pct > 35.0:
            return cls._no_pattern_result(f"First contraction T1 depth {t1_depth_pct:.1f}% outside 6%-35% range.")

        # Find 2nd Contraction (T2) after T1 low
        if t1_low_idx + 5 >= len(base_slice_low):
            return cls._no_pattern_result("Insufficient candles for T2 contraction.")

        t2_high_slice = base_slice_high[t1_low_idx:]
        t2_peak_idx = int(np.argmax(t2_high_slice)) + t1_low_idx
        t2_peak = float(base_slice_high[t2_peak_idx])

        t2_low_slice = base_slice_low[t2_peak_idx:]
        if len(t2_low_slice) < 3:
            return cls._no_pattern_result("Insufficient candles for T2 low.")

        t2_low = float(np.min(t2_low_slice))
        t2_depth_pct = (t2_peak - t2_low) / t2_peak * 100.0

        # Contraction Rule: T2 depth MUST be strictly less than T1 depth
        if t2_depth_pct >= t1_depth_pct * 0.90:
            return cls._no_pattern_result(f"T2 depth ({t2_depth_pct:.1f}%) not smaller than T1 ({t1_depth_pct:.1f}%).")

        # Check for 3rd Contraction (T3) if available
        t3_detected = False
        t3_depth_pct = 0.0
        if len(t2_low_slice) >= 10:
            t3_low_recent = float(np.min(low[-10:]))
            t3_depth_pct = (current_price - t3_low_recent) / current_price * 100.0
            if t3_depth_pct < t2_depth_pct:
                t3_detected = True

        # 4. Volume Contraction in recent 10 candles vs base start
        vol_early = np.mean(volume[max(0, top_idx - 20) : top_idx])
        vol_recent = np.mean(volume[-10:])
        vol_dryup_ratio = float(vol_recent / vol_early) if vol_early > 0 else 1.0

        # 5. Breakout Proximity & Setup Status
        dist_to_breakout_pct = ((pivot_level - current_price) / pivot_level) * 100.0
        latest_vol_ratio = float(volume[-1] / np.mean(volume[-20:])) if len(volume) >= 20 else 1.0

        if current_price >= pivot_level * 0.995 and latest_vol_ratio > 1.3:
            status = "CONFIRMED_BREAKOUT"
        elif current_price >= pivot_level * 0.965 and dist_to_breakout_pct <= 3.5:
            status = "NEAR_BREAKOUT"
        else:
            status = "FORMING"

        # VCP Pattern Score (0 - 100)
        contraction_score = 90.0 if t3_detected else (78.0 if t2_depth_pct < 12.0 else 65.0)
        vol_score = 95.0 if vol_dryup_ratio < 0.65 else (80.0 if vol_dryup_ratio < 0.85 else 55.0)
        prox_score = 100.0 if dist_to_breakout_pct <= 3.0 else (80.0 if dist_to_breakout_pct <= 6.0 else 50.0)

        pattern_quality_score = (contraction_score * 0.4) + (vol_score * 0.35) + (prox_score * 0.25)

        num_contractions = 3 if t3_detected else 2

        return {
            "detected": True,
            "pattern_name": "Volatility Contraction (VCP)",
            "status": status,
            "pattern_score": float(np.round(pattern_quality_score, 1)),
            "breakout_level": float(np.round(pivot_level, 2)),
            "current_price": float(np.round(current_price, 2)),
            "distance_to_breakout_pct": float(np.round(dist_to_breakout_pct, 2)),
            "cup_depth_pct": float(np.round(t1_depth_pct, 1)),
            "handle_retrace_pct": float(np.round(t2_depth_pct, 1)),
            "volume_dryup_ratio": float(np.round(vol_dryup_ratio, 2)),
            "left_peak_price": float(np.round(pivot_level, 2)),
            "cup_bottom_price": float(np.round(t1_low, 2)),
            "handle_low_price": float(np.round(t2_low, 2)),
            "reason": f"Valid VCP ({num_contractions} contractions): T1 depth {t1_depth_pct:.1f}%, T2 depth {t2_depth_pct:.1f}%, vol dryup ratio {vol_dryup_ratio:.2f}."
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
