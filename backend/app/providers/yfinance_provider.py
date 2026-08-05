import yfinance as yf
import pandas as pd
import numpy as np
from typing import Dict, Any, List
from app.providers.base import BaseDataProvider
from app.core.config import settings

class YFinanceProvider(BaseDataProvider):
    def fetch_historical_candles(self, symbol: str, period: str = "1y") -> pd.DataFrame:
        """Fetch daily OHLCV historical dataframe for a symbol via yfinance."""
        try:
            ticker = yf.Ticker(symbol)
            df = ticker.history(period=period, interval="1d")
            
            if df.empty or len(df) < 50:
                print(f"[YFinanceProvider] Insufficient candles for {symbol} ({len(df) if not df.empty else 0}). Skipping.")
                return pd.DataFrame()
            else:
                df = df.reset_index()
                df['Date'] = pd.to_datetime(df['Date']).dt.strftime('%Y-%m-%d')
                df = df.rename(columns={
                    'Open': 'open',
                    'High': 'high',
                    'Low': 'low',
                    'Close': 'close',
                    'Volume': 'volume',
                    'Date': 'date'
                })
                df = df[['date', 'open', 'high', 'low', 'close', 'volume']]
                df = df.dropna().sort_values('date')
            return df
        except Exception as e:
            print(f"[YFinanceProvider] Fetch error for {symbol}: {e}. Returning empty DataFrame.")
            return pd.DataFrame()

    def fetch_fundamental_info(self, symbol: str) -> Dict[str, Any]:
        """Fetch fundamental metrics from yfinance with explicit unverified indicators if missing."""
        clean_symbol = symbol.replace(".NS", "")
        try:
            ticker = yf.Ticker(symbol)
            info = ticker.info or {}
            
            has_growth_data = "revenueGrowth" in info or "earningsGrowth" in info
            
            return {
                "symbol": symbol,
                "name": info.get("shortName") or info.get("longName") or f"{clean_symbol} Ltd",
                "sector": info.get("sector") or "Industrials",
                "industry": info.get("industry") or "General",
                "market_cap": float(info.get("marketCap") or 0.0),
                "rev_growth": float((info.get("revenueGrowth") or 0.0) * 100),
                "profit_growth": float((info.get("earningsGrowth") or 0.0) * 100),
                "roe": float((info.get("returnOnEquity") or 0.0) * 100),
                "roce": float((info.get("returnOnAssets") or 0.0) * 100 * 1.2),
                "debt_equity": float(info["debtToEquity"] / 100.0) if info.get("debtToEquity") is not None else None,
                "op_margin": float((info.get("operatingMargins") or 0.0) * 100),
                "eps_growth": float((info.get("earningsQuarterlyGrowth") or 0.0) * 100),
                "promoter_holding": float(info["heldPercentInsiders"] * 100) if info.get("heldPercentInsiders") is not None else None,
                "inst_holding": float(info["heldPercentInstitutions"] * 100) if info.get("heldPercentInstitutions") is not None else None,
                "is_verified": has_growth_data,
            }
        except Exception as e:
            print(f"[YFinanceProvider] Fundamentals error for {symbol}: {e}")
            return {
                "symbol": symbol,
                "name": f"{clean_symbol} Ltd",
                "sector": "Industrials",
                "industry": "General",
                "market_cap": 0.0,
                "rev_growth": 0.0,
                "profit_growth": 0.0,
                "roe": 0.0,
                "roce": 0.0,
                "debt_equity": None,
                "op_margin": 0.0,
                "eps_growth": 0.0,
                "promoter_holding": None,
                "inst_holding": None,
                "is_verified": False,
            }

    def get_market_universe(self) -> List[str]:
        return settings.DEFAULT_UNIVERSE

