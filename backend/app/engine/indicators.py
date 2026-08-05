import pandas as pd
import numpy as np
from typing import Dict, Any, Tuple, List

class TechnicalIndicatorEngine:
    @staticmethod
    def calculate_ema(series: pd.Series, span: int) -> pd.Series:
        """Calculate Exponential Moving Average."""
        return series.ewm(span=span, adjust=False).mean()

    @staticmethod
    def calculate_rsi(close: pd.Series, period: int = 14) -> pd.Series:
        """Calculate Relative Strength Index (14-period)."""
        delta = close.diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=period).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=period).mean()
        
        rs = gain / loss.replace(0, np.nan)
        rsi = 100 - (100 / (1 + rs))
        return rsi.fillna(50.0)

    @staticmethod
    def calculate_atr(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 14) -> pd.Series:
        """Calculate Average True Range (14-period)."""
        tr1 = high - low
        tr2 = (high - close.shift(1)).abs()
        tr3 = (low - close.shift(1)).abs()
        tr = pd.concat([tr1, tr2, tr3], axis=1).max(axis=1)
        return tr.rolling(window=period).mean().fillna(tr1.mean())

    @staticmethod
    def calculate_adx(high: pd.Series, low: pd.Series, close: pd.Series, period: int = 14) -> Tuple[pd.Series, pd.Series, pd.Series]:
        """Calculate Average Directional Index (ADX) along with +DI and -DI for trend direction."""
        up_move = high.diff()
        down_move = low.diff().abs()
        
        plus_dm = np.where((up_move > down_move) & (up_move > 0), up_move, 0.0)
        minus_dm = np.where((down_move > up_move) & (down_move > 0), down_move, 0.0)
        
        tr = TechnicalIndicatorEngine.calculate_atr(high, low, close, period)
        plus_di = 100 * (pd.Series(plus_dm, index=high.index).rolling(period).mean() / tr).fillna(20.0)
        minus_di = 100 * (pd.Series(minus_dm, index=high.index).rolling(period).mean() / tr).fillna(20.0)
        
        dx = 100 * (plus_di - minus_di).abs() / (plus_di + minus_di).replace(0, np.nan)
        adx = dx.rolling(period).mean().fillna(20.0)
        return adx, plus_di, minus_di

    @staticmethod
    def calculate_macd(close: pd.Series, fast: int = 12, slow: int = 26, signal: int = 9) -> Tuple[pd.Series, pd.Series, pd.Series]:
        """Calculate MACD line, Signal line, and Histogram."""
        ema_fast = TechnicalIndicatorEngine.calculate_ema(close, fast)
        ema_slow = TechnicalIndicatorEngine.calculate_ema(close, slow)
        macd_line = ema_fast - ema_slow
        signal_line = TechnicalIndicatorEngine.calculate_ema(macd_line, signal)
        histogram = macd_line - signal_line
        return macd_line, signal_line, histogram

    @staticmethod
    def find_pivots(df: pd.DataFrame) -> Tuple[List[float], List[float]]:
        """Find key horizontal support and resistance pivot levels."""
        highs = df['high'].values
        lows = df['low'].values
        
        resistance_pivots = []
        support_pivots = []
        
        window = 5
        for i in range(window, len(df) - window):
            if highs[i] == max(highs[i-window:i+window+1]):
                resistance_pivots.append(float(highs[i]))
            if lows[i] == min(lows[i-window:i+window+1]):
                support_pivots.append(float(lows[i]))
                
        res_sorted = [float(x) for x in sorted(resistance_pivots, reverse=True)[:3]] if resistance_pivots else [float(df['high'].max())]
        sup_sorted = [float(x) for x in sorted(support_pivots)[:3]] if support_pivots else [float(df['low'].min())]
        return res_sorted, sup_sorted

    @classmethod
    def compute_all_indicators(cls, df: pd.DataFrame) -> Dict[str, Any]:
        """Compute complete technical indicator dataset for a stock DataFrame."""
        if len(df) < 50:
            raise ValueError("DataFrame needs at least 50 historical candles for indicator calculations.")

        df = df.copy()
        close = df['close']
        high = df['high']
        low = df['low']
        volume = df['volume']

        # Exponential Moving Averages
        df['ema20'] = cls.calculate_ema(close, 20)
        df['ema50'] = cls.calculate_ema(close, 50)
        df['ema150'] = cls.calculate_ema(close, 150)
        df['ema200'] = cls.calculate_ema(close, 200)

        # Oscillators & Volatility
        df['rsi'] = cls.calculate_rsi(close, 14)
        df['atr'] = cls.calculate_atr(high, low, close, 14)
        
        adx, plus_di, minus_di = cls.calculate_adx(high, low, close, 14)
        df['adx'] = adx
        df['plus_di'] = plus_di
        df['minus_di'] = minus_di
        
        macd, signal, hist = cls.calculate_macd(close)
        df['macd'] = macd
        df['macd_signal'] = signal
        df['macd_hist'] = hist

        # Volume Indicators
        df['vol_20ma'] = volume.rolling(20).mean().fillna(volume.mean())
        df['vol_ratio'] = volume / df['vol_20ma'].replace(0, np.nan)
        latest = df.iloc[-1]

        # 52-Week High Calculation
        lookback_52w = min(len(df), 252)
        high_52w = float(high.tail(lookback_52w).max())
        latest_close = float(latest['close'])
        pct_from_52w_high = float(np.round(((high_52w - latest_close) / high_52w) * 100.0, 2)) if high_52w > 0 else 0.0

        adx_bullish = bool(latest['plus_di'] >= latest['minus_di'])

        ma_alignment = bool(
            latest_close >= latest['ema20'] and
            latest['ema20'] >= latest['ema50'] and
            latest['ema50'] >= latest['ema150']
        )

        res_levels, sup_levels = cls.find_pivots(df)

        return {
            "df": df,
            "latest_close": latest_close,
            "latest_volume": float(latest['volume']),
            "high_52w": high_52w,
            "pct_from_52w_high": pct_from_52w_high,
            "ema20": float(latest['ema20']),
            "ema50": float(latest['ema50']),
            "ema150": float(latest['ema150']),
            "ema200": float(latest['ema200']),
            "rsi": float(latest['rsi']),
            "adx": float(latest['adx']),
            "plus_di": float(latest['plus_di']),
            "minus_di": float(latest['minus_di']),
            "adx_bullish": adx_bullish,
            "atr": float(latest['atr']),
            "macd": float(latest['macd']),
            "macd_signal": float(latest['macd_signal']),
            "macd_hist": float(latest['macd_hist']),
            "vol_20ma": float(latest['vol_20ma']),
            "vol_ratio": float(latest['vol_ratio']),
            "ma_alignment": ma_alignment,
            "resistance_levels": res_levels,
            "support_levels": sup_levels,
        }
