from abc import ABC, abstractmethod
import pandas as pd
from typing import Dict, Any, List

class BaseDataProvider(ABC):
    @abstractmethod
    def fetch_historical_candles(self, symbol: str, period: str = "1y") -> pd.DataFrame:
        """Fetch daily OHLCV historical dataframe for a symbol."""
        pass

    @abstractmethod
    def fetch_fundamental_info(self, symbol: str) -> Dict[str, Any]:
        """Fetch fundamental company information and ratios."""
        pass

    @abstractmethod
    def get_market_universe(self) -> List[str]:
        """Get list of market symbols to scan."""
        pass
