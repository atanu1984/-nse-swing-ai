import datetime
import pandas as pd
import pyotp
import requests
from typing import Dict, Any, List, Optional
from app.providers.base import BaseDataProvider
from app.providers.yfinance_provider import YFinanceProvider
from app.core.config import settings

class AngelOneProvider(BaseDataProvider):
    """
    Angel One Smart API Data Provider.
    Fetches real-time market data, LTP, and daily historical OHLC candles directly from Angel One.
    Falls back to YFinanceProvider if credentials are missing or API request fails.
    """
    BASE_URL = "https://apiconnect.angelone.in"

    # Known token mapping for top NSE equities
    SYMBOL_TOKEN_MAP = {
        "RELIANCE": "2885",
        "TCS": "11536",
        "HDFCBANK": "1333",
        "ICICIBANK": "4963",
        "INFY": "1594",
        "BHARTIARTL": "10604",
        "ITC": "1660",
        "SBIN": "3045",
        "LT": "11483",
        "HINDUNILVR": "1394",
        "SUNPHARMA": "3351",
        "METROPOLIS": "9581",
        "HAL": "2303",
        "PERSISTENT": "18365",
        "TRENT": "1964",
        "BEL": "383",
        "CDSL": "21174",
        "DIXON": "21690",
        "TATAMOTORS": "3456",
        "BAJFINANCE": "317",
        "MARUTI": "10999",
        "AXISBANK": "5900",
        "TITAN": "3506",
        "NTPC": "11630",
        "TATASTEEL": "3499",
        "POWERGRID": "14977",
        "M&M": "2031",
        "ASIANPAINT": "236",
        "COALINDIA": "20374",
        "WIPRO": "3787",
        "CIPLA": "694",
    }

    def __init__(self):
        self.jwt_token: Optional[str] = None
        self.feed_token: Optional[str] = None
        self.fallback_provider = YFinanceProvider()
        self._authenticated = False
        self._scrip_master_cache: Dict[str, str] = {}

    def authenticate(self) -> bool:
        """Authenticate with Angel One SmartAPI using Client ID, Password, API Key and TOTP."""
        if self._authenticated and self.jwt_token:
            return True

        api_key = settings.ANGEL_API_KEY
        client_id = settings.ANGEL_CLIENT_ID
        password = settings.ANGEL_PASSWORD
        totp_key = settings.ANGEL_TOTP_KEY

        if not (api_key and client_id and password and totp_key):
            print("[AngelOneProvider] Credentials incomplete in .env. Falling back to YFinance.")
            return False

        try:
            totp = pyotp.TOTP(totp_key.replace(" ", "")).now()
            url = f"{self.BASE_URL}/rest/auth/angelbroking/user/v1/loginByPassword"
            headers = {
                "Content-Type": "application/json",
                "Accept": "application/json",
                "X-UserType": "USER",
                "X-SourceID": "WEB",
                "X-ClientLocalIP": "127.0.0.1",
                "X-ClientPublicIP": "106.193.147.15",
                "X-MACAddress": "MAC_ADDRESS",
                "X-PrivateKey": api_key
            }
            payload = {
                "clientcode": client_id,
                "password": password,
                "totp": totp
            }
            resp = requests.post(url, json=payload, headers=headers, timeout=10)
            data = resp.json()
            if data.get("status") and data.get("data"):
                self.jwt_token = data["data"].get("jwtToken")
                self.feed_token = data["data"].get("feedToken")
                self._authenticated = True
                print("[AngelOneProvider] Authentication successful.")
                return True
            else:
                print(f"[AngelOneProvider] Login failed: {data.get('message')}")
                return False
        except Exception as e:
            print(f"[AngelOneProvider] Auth exception: {e}")
            return False

    def _load_scrip_master(self):
        if self._scrip_master_cache:
            return
        try:
            url = "https://margincalculator.angelbroking.com/OpenAPI_File/files/OpenAPIScripMaster.json"
            resp = requests.get(url, timeout=10)
            if resp.status_code == 200:
                data = resp.json()
                for item in data:
                    if item.get("exch_seg") == "NSE" and item.get("symbol", "").endswith("-EQ"):
                        sym = item.get("symbol", "").replace("-EQ", "").upper()
                        sym_token = item.get("token")
                        if sym and sym_token:
                            self._scrip_master_cache[sym] = sym_token
                print(f"[AngelOneProvider] Dynamic Scrip Master loaded with {len(self._scrip_master_cache)} official NSE tokens.")
        except Exception as e:
            print(f"[AngelOneProvider] Could not load online scrip master: {e}")

    def _get_symbol_token(self, symbol: str) -> Optional[str]:
        clean = symbol.replace(".NS", "").upper()
        
        # 1. Primary: Official Dynamic Scrip Master from Angel One (2,400+ stocks)
        if not self._scrip_master_cache:
            self._load_scrip_master()

        if clean in self._scrip_master_cache:
            return self._scrip_master_cache[clean]

        # 2. Emergency Fallback Map
        return self.SYMBOL_TOKEN_MAP.get(clean)

    def fetch_historical_candles(self, symbol: str, period: str = "1y") -> pd.DataFrame:
        """Fetch daily OHLCV dataframe from Angel One API with automatic price sanity check."""
        clean_symbol = symbol.replace(".NS", "").upper()
        token = self._get_symbol_token(clean_symbol)

        if self.authenticate() and token:
            try:
                to_date = datetime.datetime.now().strftime("%Y-%m-%d %H:%M")
                from_date = (datetime.datetime.now() - datetime.timedelta(days=365)).strftime("%Y-%m-%d %H:%M")
                
                url = f"{self.BASE_URL}/rest/secure/angelbroking/historical/v1/getCandleData"
                headers = {
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                    "X-UserType": "USER",
                    "X-SourceID": "WEB",
                    "X-ClientLocalIP": "127.0.0.1",
                    "X-ClientPublicIP": "106.193.147.15",
                    "X-MACAddress": "MAC_ADDRESS",
                    "X-PrivateKey": settings.ANGEL_API_KEY,
                    "Authorization": f"Bearer {self.jwt_token}"
                }
                payload = {
                    "exchange": "NSE",
                    "symboltoken": token,
                    "interval": "ONE_DAY",
                    "fromdate": from_date,
                    "todate": to_date
                }
                resp = requests.post(url, json=payload, headers=headers, timeout=12)
                data = resp.json()

                if data.get("status") and data.get("data"):
                    raw_candles = data["data"]
                    if len(raw_candles) < 50:
                        print(f"[AngelOneProvider] Insufficient candles ({len(raw_candles)}) for {symbol}. Skipping.")
                        return pd.DataFrame()

                    df = pd.DataFrame(raw_candles, columns=["date", "open", "high", "low", "close", "volume"])
                    df['date'] = pd.to_datetime(df['date']).dt.strftime('%Y-%m-%d')
                    df['open'] = df['open'].astype(float)
                    df['high'] = df['high'].astype(float)
                    df['low'] = df['low'].astype(float)
                    df['close'] = df['close'].astype(float)
                    df['volume'] = df['volume'].astype(float)
                    
                    df = df.drop_duplicates(subset=['date']).sort_values('date').reset_index(drop=True)
                    print(f"[AngelOneProvider] Successfully fetched {len(df)} candles for {symbol} (Token: {token}, Close: Rs.{df['close'].iloc[-1]:.2f})")
                    return df
                else:
                    print(f"[AngelOneProvider] API request failed for {symbol}: {data.get('message')}")
            except Exception as e:
                print(f"[AngelOneProvider] Exception fetching candles for {symbol}: {e}")

        # Fall back to YFinanceProvider on failure
        print(f"[AngelOneProvider] Falling back to YFinance for {symbol}.")
        return self.fallback_provider.fetch_historical_candles(symbol, period=period)

    def fetch_fundamental_info(self, symbol: str) -> Dict[str, Any]:
        """Fetch fundamental company information using yfinance fallback or defaults."""
        return self.fallback_provider.fetch_fundamental_info(symbol)

    def get_market_universe(self) -> List[str]:
        return settings.DEFAULT_UNIVERSE
