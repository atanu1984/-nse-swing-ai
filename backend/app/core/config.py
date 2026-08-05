import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    PROJECT_NAME: str = "NSE Swing AI"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    # Data Provider configuration ('angelone', 'zerodha', 'yfinance')
    DATA_PROVIDER: str = os.getenv("DATA_PROVIDER", "angelone")
    
    # Angel One Smart API Credentials
    ANGEL_API_KEY: str = os.getenv("ANGEL_API_KEY", "")
    ANGEL_CLIENT_ID: str = os.getenv("ANGEL_CLIENT_ID", "")
    ANGEL_PASSWORD: str = os.getenv("ANGEL_PASSWORD", "")
    ANGEL_TOTP_KEY: str = os.getenv("ANGEL_TOTP_KEY", "")
    
    # Zerodha Kite Connect Credentials
    ZERODHA_API_KEY: str = os.getenv("ZERODHA_API_KEY", "")
    ZERODHA_API_SECRET: str = os.getenv("ZERODHA_API_SECRET", "")
    ZERODHA_ACCESS_TOKEN: str = os.getenv("ZERODHA_ACCESS_TOKEN", "")

    # SQLite Database URI
    DATABASE_URL: str = "sqlite:///./swing_ai.db"
    
    # Swing Score Engine Component Weights (Sum = 1.0)
    WEIGHT_TREND: float = 0.25
    WEIGHT_PATTERN: float = 0.25
    WEIGHT_FUNDAMENTALS: float = 0.20
    WEIGHT_VOLUME: float = 0.15
    WEIGHT_MOMENTUM: float = 0.10
    WEIGHT_RISK: float = 0.05


    # Categorized Market Cap Universes
    LARGE_CAP_SYMBOLS = [
        "RELIANCE.NS", "TCS.NS", "HDFCBANK.NS", "ICICIBANK.NS", "INFY.NS",
        "BHARTIARTL.NS", "ITC.NS", "SBIN.NS", "LT.NS", "HINDUNILVR.NS",
        "KOTAKBANK.NS", "TATAMOTORS.NS", "BAJFINANCE.NS", "ADANIENT.NS", "MARUTI.NS",
        "SUNPHARMA.NS", "AXISBANK.NS", "TITAN.NS", "NTPC.NS", "TATASTEEL.NS",
        "POWERGRID.NS", "M&M.NS", "ASIANPAINT.NS", "ULTRACEMCO.NS", "COALINDIA.NS",
        "ONGC.NS", "BAJAJFINSV.NS", "NESTLEIND.NS", "JSWSTEEL.NS", "GRASIM.NS",
        "TECHM.NS", "HCLTECH.NS", "CIPLA.NS", "WIPRO.NS", "EICHERMOT.NS",
        "DIVISLAB.NS", "APOLLOHOSP.NS", "DRREDDY.NS", "SBILIFE.NS", "HEROMOTOCO.NS",
        "HDFCLIFE.NS", "BRITANNIA.NS", "TRENT.NS", "BEL.NS", "HAL.NS",
        "VBL.NS", "SHRIRAMFIN.NS", "BPCL.NS", "TATAPOWER.NS", "INDUSINDBK.NS",
        "IOC.NS", "DLF.NS", "PIDILITIND.NS", "CHOLAFIN.NS", "GAIL.NS",
        "AMBUJACEM.NS", "VEDL.NS", "BANKBARODA.NS", "INDIGO.NS", "HAVELLS.NS"
    ]

    MID_CAP_SYMBOLS = [
        "PERSISTENT.NS", "COFORGE.NS", "DIXON.NS", "POLYCAB.NS", "TATACOMM.NS",
        "APOLLOTYRE.NS", "AUBANK.NS", "BALKRISIND.NS", "BANDHANBNK.NS", "BHARATFORG.NS",
        "CONCOR.NS", "CUMMINSIND.NS", "ESCORTS.NS", "FEDERALBNK.NS", "GODREJPROP.NS",
        "IDFCFIRSTB.NS", "INDIAMART.NS", "IPCALAB.NS", "JINDALSTEL.NS", "JUBLFOOD.NS",
        "LTIM.NS", "LUPIN.NS", "MAXHEALTH.NS", "MPHASIS.NS", "MRF.NS",
        "NMDC.NS", "OBEROIRLTY.NS", "OFSS.NS", "PIIND.NS", "PNB.NS",
        "RECLTD.NS", "PFC.NS", "SRF.NS", "SUPREMEIND.NS", "TATAELXSI.NS",
        "TORNTPHARM.NS", "VOLTAS.NS", "ZEEL.NS", "ASTRAL.NS", "ASHOKLEY.NS",
        "TATAINVEST.NS", "MUTHOOTFIN.NS", "SUNDARMFIN.NS", "BOSCHLTD.NS", "COLPAL.NS"
    ]

    SMALL_CAP_SYMBOLS = [
        "CDSL.NS", "BSOFT.NS", "CYIENT.NS", "KAYNES.NS", "ANGELONE.NS",
        "CEATLTD.NS", "CERA.NS", "COCHINSHIP.NS", "DATAPATTE.NS", "ECLERX.NS",
        "HAPPSTMNDS.NS", "HFCL.NS", "HOMEFIRST.NS", "IONEXCHANG.NS", "KEC.NS",
        "KPITTECH.NS", "LATENTVIEW.NS", "MAPMYINDIA.NS", "MASTEK.NS", "METROPOLIS.NS",
        "NUVAMA.NS", "PGHL.NS", "RADICO.NS", "RITES.NS", "ROUTE.NS",
        "SJS.NS", "SONACOMS.NS", "SUPRIYA.NS", "SUVENPHAR.NS", "SYRMA.NS"
    ]

    @property
    def DEFAULT_UNIVERSE(self):
        return list(set(self.LARGE_CAP_SYMBOLS + self.MID_CAP_SYMBOLS + self.SMALL_CAP_SYMBOLS))

    def get_market_cap_category(self, symbol: str) -> str:
        formatted = symbol.upper()
        if not formatted.endswith(".NS") and "." not in formatted:
            formatted += ".NS"
            
        if formatted in self.LARGE_CAP_SYMBOLS:
            return "LargeCap"
        elif formatted in self.MID_CAP_SYMBOLS:
            return "MidCap"
        elif formatted in self.SMALL_CAP_SYMBOLS:
            return "SmallCap"
        return "MidCap"

settings = Settings()
