import React, { useEffect, useState } from 'react';
import { Briefcase, RefreshCw, TrendingUp } from 'lucide-react';
import { fetchPortfolio, runBacktest } from '../services/api';

export const PortfolioPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [backtestRes, setBacktestRes] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [capital, setCapital] = useState<number>(500000);

  useEffect(() => {
    const loadPortfolio = async () => {
      try {
        setLoading(true);
        const res = await fetchPortfolio();
        setData(res);
        const bt = await runBacktest(500000);
        setBacktestRes(bt);
      } catch (err) {
        console.error('Error fetching portfolio:', err);
      } finally {
        setLoading(false);
      }
    };
    loadPortfolio();
  }, []);

  const handleRunBacktest = async (cap: number) => {
    setCapital(cap);
    try {
      const bt = await runBacktest(cap);
      setBacktestRes(bt);
    } catch (err) {
      console.error('Error running backtest:', err);
    }
  };

  if (loading || !data) {
    return (
      <div className="flex h-96 items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      {/* Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-900/40 via-indigo-900/30 to-gray-900 border border-purple-500/20 p-8 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center space-x-3 text-purple-400 mb-2">
          <Briefcase className="h-6 w-6" />
          <span className="text-xs font-bold uppercase tracking-wider">AI Portfolio Manager & Backtesting Engine</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">Portfolio AI Review & Backtest</h1>
        <p className="mt-2 text-sm text-gray-300 max-w-3xl">
          Track holdings, P&L, and AI action recommendations. Run historical capital backtests across ₹1L, ₹5L, or ₹10L simulated portfolios.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass-card p-5 border-l-4 border-l-purple-500">
          <span className="text-xs text-gray-400 font-semibold uppercase">Total Current Value</span>
          <div className="text-2xl font-black text-white mt-1">₹{data.total_current.toLocaleString('en-IN')}</div>
          <span className="text-xs text-gray-400">Invested: ₹{data.total_invested.toLocaleString('en-IN')}</span>
        </div>

        <div className="glass-card p-5 border-l-4 border-l-emerald-500">
          <span className="text-xs text-gray-400 font-semibold uppercase">Total Unrealized P&L</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">
            +₹{data.total_unrealized_pnl.toLocaleString('en-IN')} ({data.total_pnl_pct}%)
          </div>
          <span className="text-xs text-emerald-400/80 font-bold">Strong Outperformance</span>
        </div>

        <div className="glass-card p-5 border-l-4 border-l-indigo-500">
          <span className="text-xs text-gray-400 font-semibold uppercase">Portfolio Risk Score</span>
          <div className="text-2xl font-black text-indigo-300 mt-1">{data.portfolio_risk_score}/100</div>
          <span className="text-xs text-gray-400">{data.diversification_score}</span>
        </div>
      </div>

      {/* Holdings List */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white">Current Holdings & AI Action Review</h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {data.holdings.map((h: any) => (
            <div key={h.symbol} className="glass-card p-5 space-y-4 border border-gray-800">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">{h.symbol.replace('.NS', '')}</h3>
                  <p className="text-xs text-gray-400">{h.company_name}</p>
                </div>
                <span className="rounded-lg bg-purple-500/20 px-2 py-1 text-xs font-bold text-purple-300 border border-purple-500/30">
                  {h.ai_recommendation}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs rounded-xl bg-gray-900/80 p-3 border border-gray-800">
                <div>
                  <span className="text-gray-400 text-[10px] block">Avg Buy</span>
                  <span className="font-bold text-white">₹{h.avg_buy_price}</span>
                </div>
                <div>
                  <span className="text-gray-400 text-[10px] block">Current</span>
                  <span className="font-bold text-white">₹{h.current_price}</span>
                </div>
                <div>
                  <span className="text-gray-400 text-[10px] block">Unrealized P&L</span>
                  <span className="font-black text-emerald-400">+₹{h.unrealized_pnl} ({h.pnl_pct}%)</span>
                </div>
                <div>
                  <span className="text-gray-400 text-[10px] block">Quantity</span>
                  <span className="font-bold text-purple-300">{h.qty}</span>
                </div>
              </div>

              <p className="text-[11px] text-gray-300 leading-relaxed font-medium bg-purple-950/20 p-3 rounded-xl border border-purple-500/20">
                💡 <strong>AI Guidance:</strong> {h.ai_reason}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Capital Backtest Section */}
      {backtestRes && (
        <div className="glass-card p-6 space-y-4 border border-indigo-500/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-indigo-400" />
                Capital Backtesting Simulator
              </h2>
              <p className="text-xs text-gray-400">Historical simulation of Cup & Handle strategy performance</p>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => handleRunBacktest(100000)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${capital === 100000 ? 'bg-purple-600 text-white' : 'bg-gray-900 text-gray-400'}`}
              >
                ₹1 Lakh
              </button>
              <button
                onClick={() => handleRunBacktest(500000)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${capital === 500000 ? 'bg-purple-600 text-white' : 'bg-gray-900 text-gray-400'}`}
              >
                ₹5 Lakh
              </button>
              <button
                onClick={() => handleRunBacktest(1000000)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${capital === 1000000 ? 'bg-purple-600 text-white' : 'bg-gray-900 text-gray-400'}`}
              >
                ₹10 Lakh
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="rounded-xl bg-gray-900/80 p-3 border border-gray-800">
              <span className="text-gray-400 text-[10px] block">Simulated CAGR</span>
              <span className="text-xl font-black text-emerald-400">+{backtestRes.cagr_pct}%</span>
            </div>

            <div className="rounded-xl bg-gray-900/80 p-3 border border-gray-800">
              <span className="text-gray-400 text-[10px] block">Max Drawdown</span>
              <span className="text-xl font-black text-red-400">{backtestRes.max_drawdown_pct}%</span>
            </div>

            <div className="rounded-xl bg-gray-900/80 p-3 border border-gray-800">
              <span className="text-gray-400 text-[10px] block">Historical Win Rate</span>
              <span className="text-xl font-black text-purple-300">{backtestRes.win_rate_pct}%</span>
            </div>

            <div className="rounded-xl bg-gray-900/80 p-3 border border-gray-800">
              <span className="text-gray-400 text-[10px] block">Simulated Ending Capital</span>
              <span className="text-xl font-black text-white">₹{backtestRes.ending_capital.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
