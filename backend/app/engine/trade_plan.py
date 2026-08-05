import numpy as np
from typing import Dict, Any

class TradePlanGenerator:
    """
    Generates an objective, risk-managed swing trade plan with Entry, Stop Loss,
    Targets, Risk/Reward ratio, and position sizing guidelines.
    """

    @classmethod
    def generate(
        cls,
        current_price: float,
        breakout_level: float,
        atr: float,
        pattern_res: Dict[str, Any]
    ) -> Dict[str, Any]:
        
        # If breakout level not detected, use ATR or 20-day high as default pivot
        if breakout_level <= 0:
            breakout_level = current_price * 1.02

        entry_min = float(np.round(breakout_level, 2))
        entry_max = float(np.round(breakout_level * 1.015, 2))

        # Stop Loss: Handle low or 1.5 * ATR below breakout level
        handle_low = pattern_res.get("handle_low_price", 0.0)
        if handle_low > 0 and handle_low < breakout_level:
            stop_loss = handle_low * 0.99
        else:
            stop_loss = breakout_level - (1.5 * atr)

        stop_loss = float(np.round(max(stop_loss, breakout_level * 0.90), 2))

        # Measured Move / Cup Height target calculation
        left_peak = pattern_res.get("left_peak_price", breakout_level)
        cup_bottom = pattern_res.get("cup_bottom_price", breakout_level * 0.82)
        cup_height = max(left_peak - cup_bottom, breakout_level * 0.15)

        target_1 = float(np.round(entry_min + cup_height, 2))
        target_2 = float(np.round(entry_min + (1.5 * cup_height), 2))

        # Risk Reward Ratio
        risk_per_share = entry_min - stop_loss
        reward_per_share = target_1 - entry_min

        rr_ratio = float(np.round(reward_per_share / risk_per_share, 2)) if risk_per_share > 0 else 2.5
        max_risk_pct = float(np.round((risk_per_share / entry_min) * 100.0, 2)) if entry_min > 0 else 5.0
        target_1_gain_pct = float(np.round(((target_1 - entry_min) / entry_min) * 100.0, 2))
        target_2_gain_pct = float(np.round(((target_2 - entry_min) / entry_min) * 100.0, 2))

        # Dynamic ATR-Based 1-3 Month Swing Holding Period Estimate (2 to 12 weeks)
        atr_pct = (atr / current_price) * 100.0 if current_price > 0 else 3.0
        atr_multiples_t1 = (target_1 - entry_min) / atr if atr > 0 else 5.0
        
        # High volatility moves faster; lower volatility requires longer base expansion
        volatility_factor = 1.8 if atr_pct > 4.0 else (2.4 if atr_pct > 2.5 else 3.2)
        est_trading_days = int(np.clip(atr_multiples_t1 * volatility_factor, 10, 60))
        
        est_weeks_min = max(2, int(np.ceil(est_trading_days / 5.0)))
        est_weeks_max = min(12, max(est_weeks_min + 2, int(np.ceil(est_weeks_min * 1.5))))

        return {
            "entry_zone": f"₹{entry_min:.2f} - ₹{entry_max:.2f}",
            "entry_trigger": f"Buy on daily close above ₹{entry_min:.2f} with 1.3x+ volume spike.",
            "stop_loss": stop_loss,
            "target_1": target_1,
            "target_2": target_2,
            "target_1_gain_pct": target_1_gain_pct,
            "target_2_gain_pct": target_2_gain_pct,
            "risk_reward_ratio": f"1:{rr_ratio:.1f}",
            "max_risk_pct": max_risk_pct,
            "target_1_weeks": est_weeks_min,
            "target_2_weeks": est_weeks_max,
            "suggested_holding_duration": f"{est_weeks_min} to {est_weeks_max} Weeks (1-3 Month Swing)",
            "position_sizing_advice": f"Risk limited to {max_risk_pct:.1f}%. Max recommended allocation: 8% - 10% of portfolio capital."
        }
