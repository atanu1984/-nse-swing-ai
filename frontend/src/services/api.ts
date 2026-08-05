import axios from 'axios';

const getBaseUrl = () => {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    return 'http://localhost:8000/api/v1';
  }
  return 'https://nse-swing-ai-backend.onrender.com/api/v1';
};

export const api = axios.create({
  baseURL: getBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface CommitteeVote {
  agent_name: string;
  score: number;
  vote: 'BUY' | 'HOLD' | 'SELL';
}

export interface CommitteeVotingData {
  agreement_pct: number;
  buy_votes: number;
  hold_votes: number;
  sell_votes: number;
  recommendation: string;
  recommendation_label: string;
  votes: CommitteeVote[];
}

export interface StatisticalProbabilities {
  p_target_1: number;
  p_target_2: number;
  p_stop_loss: number;
  expected_return_pct: number;
  confidence_interval_95: string;
  historical_sample_size: number;
  historical_win_rate: string;
  avg_holding_days: number;
}

export interface CommitteeReport {
  agent_name: string;
  score: number;
  verdict: string;
  findings: string[];
}

export interface CommitteeSynthesis {
  consensus_score: number;
  rating: string;
  rating_label: string;
  committee_verdict: string;
  reports: CommitteeReport[];
}

export interface ScanResult {
  id: number;
  symbol: string;
  company_name: string;
  sector: string;
  market_cap_category?: string;
  scan_date: string;
  overall_score: number;
  trend_score: number;
  pattern_score: number;
  volume_score: number;
  momentum_score: number;
  fundamental_score: number;
  risk_score: number;
  committee_rating?: string;
  committee_report?: CommitteeSynthesis;
  committee_voting?: CommitteeVotingData;
  probabilities?: StatisticalProbabilities;
  primary_pattern: string;
  setup_status: string;
  current_price: number;
  breakout_level: number;
  distance_to_breakout_pct: number;
  trade_plan: any;
  ai_explanation: any;
}

export interface DashboardSummary {
  total_scanned: number;
  high_confidence_count: number;
  near_breakout_count: number;
  confirmed_breakout_count: number;
  average_swing_score: number;
  top_opportunities: ScanResult[];
  near_breakout_list: ScanResult[];
  market_health: any;
  sector_rankings: any[];
  daily_brief?: any;
  scanner_status: any;
}

export interface StockDetailData {
  symbol: string;
  company_name: string;
  sector: string;
  scan_result: ScanResult | null;
  fundamentals: any;
  technical_summary: any;
  pattern_details: any;
  candles: any[];
  is_in_watchlist: boolean;
}

export interface MarketReplayItem {
  id: number;
  symbol: string;
  company_name: string;
  sector: string;
  pattern_name: string;
  entry_date: string;
  exit_date: string;
  entry_price: number;
  target_price: number;
  stop_loss_price: number;
  exit_price: number;
  outcome: string;
  return_pct: number;
  holding_days: number;
  key_lessons: string;
}

export const fetchDashboardSummary = async (): Promise<DashboardSummary> => {
  const response = await api.get('/dashboard/summary');
  return response.data;
};

export const fetchScanResults = async (filters: {
  min_score?: number;
  sector?: string;
  market_cap?: string;
  status?: string;
  search?: string;
}): Promise<ScanResult[]> => {
  const response = await api.get('/scanner/results', { params: filters });
  return response.data;
};

export const fetchRejections = async () => {
  const response = await api.get('/scanner/rejections');
  return response.data;
};

export const fetchMarketHealth = async () => {
  const response = await api.get('/market/health');
  return response.data;
};

export const fetchSectorDashboard = async () => {
  const response = await api.get('/sectors/dashboard');
  return response.data;
};

export const compareStocks = async (s1: string, s2: string, s3?: string) => {
  const response = await api.get('/stocks/compare', { params: { s1, s2, s3 } });
  return response.data;
};

export const fetchPortfolio = async () => {
  const response = await api.get('/portfolio');
  return response.data;
};

export const runBacktest = async (capital: number) => {
  const response = await api.post('/backtest', { capital });
  return response.data;
};

export const fetchStockDetail = async (symbol: string): Promise<StockDetailData> => {
  const response = await api.get(`/stocks/${symbol}`);
  return response.data;
};

export const sendAIChatMessage = async (message: string, symbol?: string) => {
  const response = await api.post('/ai/chat', { message, symbol });
  return response.data;
};

export const fetchMarketReplay = async (): Promise<MarketReplayItem[]> => {
  const response = await api.get('/market-replay');
  return response.data;
};

export const triggerScan = async () => {
  const response = await api.post('/scanner/run');
  return response.data;
};

export const fetchScannerStatus = async () => {
  const response = await api.get('/scanner/status');
  return response.data;
};

export const fetchWatchlist = async (): Promise<ScanResult[]> => {
  const response = await api.get('/watchlist');
  return response.data;
};

export const addToWatchlist = async (symbol: string) => {
  const response = await api.post(`/watchlist/${symbol}`);
  return response.data;
};

export const removeFromWatchlist = async (symbol: string) => {
  const response = await api.delete(`/watchlist/${symbol}`);
  return response.data;
};

export interface PaperTradePosition {
  id: number;
  symbol: string;
  company_name: string;
  sector: string;
  entry_date: string;
  entry_price: number;
  current_price: number;
  target_1: number;
  target_2: number;
  stop_loss: number;
  qty: number;
  invested_val: number;
  current_val: number;
  unrealized_pnl: number;
  unrealized_pnl_pct: number;
  ai_reason: string;
}

export interface ClosedTrade {
  id: number;
  symbol: string;
  company_name: string;
  sector: string;
  entry_date: string;
  exit_date: string;
  entry_price: number;
  exit_price: number;
  qty: number;
  invested_val: number;
  realized_pnl: number;
  return_pct: number;
  outcome: string;
  ai_reason: string;
}

export interface PaperTradeNotification {
  id: number;
  timestamp: string;
  type: string;
  symbol: string;
  title: string;
  message: string;
}

export interface MonthlyPerformance {
  month: string;
  return_pct: number;
  realized_pnl: number;
  win_rate: number;
  trades_count: number;
}

export interface PaperTraderSummary {
  initial_capital: number;
  available_cash: number;
  invested_capital: number;
  total_equity: number;
  total_realized_pnl: number;
  total_unrealized_pnl: number;
  total_pnl: number;
  total_return_pct: number;
  win_rate_pct: number;
  mode: string;
  monthly_performance: MonthlyPerformance[];
  active_positions: PaperTradePosition[];
  closed_journal: ClosedTrade[];
  notifications: PaperTradeNotification[];
}

export const fetchPaperTraderSummary = async (): Promise<PaperTraderSummary> => {
  const response = await api.get('/paper-trader/summary');
  return response.data;
};

export const triggerPaperTraderExecution = async (): Promise<PaperTraderSummary> => {
  const response = await api.post('/paper-trader/execute');
  return response.data;
};

export const resetPaperTraderAccount = async (): Promise<PaperTraderSummary> => {
  const response = await api.post('/paper-trader/reset');
  return response.data;
};

