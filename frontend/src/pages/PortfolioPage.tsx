import React, { useEffect, useState } from 'react';
import { Briefcase, RefreshCw, TrendingUp, Play, RotateCcw, Bell } from 'lucide-react';
import { fetchPaperTraderSummary, triggerPaperTraderExecution, resetPaperTraderAccount, runBacktest } from '../services/api';
import type { PaperTraderSummary } from '../services/api';

export const PortfolioPage: React.FC = () => {
  const [data, setData] = useState<PaperTraderSummary | null>(null);
  const [backtestRes, setBacktestRes] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [capital, setCapital] = useState<number>(500000);
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'CLOSED' | 'MONTHLY' | 'NOTIFICATIONS'>('ACTIVE');

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetchPaperTraderSummary();
      setData(res);
      const bt = await runBacktest(capital);
      setBacktestRes(bt);
    } catch (err) {
      console.error('Error fetching paper trader summary:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleExecute = async () => {
    try {
      setExecuting(true);
      const res = await triggerPaperTraderExecution();
      setData(res);
    } catch (err) {
      console.error('Error executing paper trades:', err);
    } finally {
      setExecuting(false);
    }
  };

  const handleReset = async () => {
    if (!window.confirm('Reset Paper Trading account back to initial ₹5,00,000 capital? All open positions and trade history will be reset.')) {
      return;
    }
    try {
      setResetting(true);
      const res = await resetPaperTraderAccount();
      setData(res);
    } catch (err) {
      console.error('Error resetting paper trader account:', err);
    } finally {
      setResetting(false);
    }
  };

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
        <div className="flex flex-col items-center space-y-3">
          <RefreshCw className="h-8 w-8 animate-spin text-purple-500" />
          <span className="text-xs text-gray-400 font-semibold">Loading AI Trade Tracker & Portfolio...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      {/* Banner & Control Actions */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-900/40 via-indigo-900/30 to-gray-900 border border-purple-500/20 p-8 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-3 text-purple-400 mb-2">
              <Briefcase className="h-6 w-6" />
              <span className="text-xs font-bold uppercase tracking-wider">Automated Trade Tracker & Paper Portfolio</span>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                LIVE PAPER ENGINE
              </span>
            </div>
            <h1 className="text-3xl font-extrabold text-white">AI Trade Tracker & Performance Journal</h1>
            <p className="mt-2 text-sm text-gray-300 max-w-2xl">
              Real-time paper trading simulation with ₹5,00,000 capital. Monitors open swing trades, executes target exits & stop loss management, and logs full trade journal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleExecute}
              disabled={executing}
              className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 hover:from-emerald-500 hover:to-teal-500 transition-all disabled:opacity-50"
            >
              <Play className={`h-4 w-4 ${executing ? 'animate-spin' : ''}`} />
              <span>{executing ? 'Evaluating...' : 'Evaluate & Auto-Execute'}</span>
            </button>

            <button
              onClick={handleReset}
              disabled={resetting}
              className="flex items-center space-x-2 rounded-xl bg-gray-900 border border-gray-700 px-4 py-2.5 text-xs font-bold text-gray-300 hover:bg-gray-800 hover:text-white transition-all disabled:opacity-50"
            >
              <RotateCcw className={`h-4 w-4 text-rose-400 ${resetting ? 'animate-spin' : ''}`} />
              <span>Reset Portfolio</span>
            </button>
          </div>
        </div>
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <div className="glass-card p-4 border-l-4 border-l-purple-500">
          <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider block">Total Equity</span>
          <div className="text-xl font-black text-white mt-1">₹{data.total_equity.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-purple-300 font-bold">Initial: ₹{data.initial_capital.toLocaleString('en-IN')}</span>
        </div>

        <div className="glass-card p-4 border-l-4 border-l-emerald-500">
          <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider block">Total P&L</span>
          <div className={`text-xl font-black mt-1 ${data.total_pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {data.total_pnl >= 0 ? '+' : ''}₹{data.total_pnl.toLocaleString('en-IN')}
          </div>
          <span className={`text-[10px] font-bold ${data.total_return_pct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {data.total_return_pct >= 0 ? '+' : ''}{data.total_return_pct}% Return
          </span>
        </div>

        <div className="glass-card p-4 border-l-4 border-l-indigo-500">
          <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider block">Available Cash</span>
          <div className="text-xl font-black text-indigo-300 mt-1">₹{data.available_cash.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-gray-400">Ready for setups</span>
        </div>

        <div className="glass-card p-4 border-l-4 border-l-amber-500">
          <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider block">Invested Capital</span>
          <div className="text-xl font-black text-amber-300 mt-1">₹{data.invested_capital.toLocaleString('en-IN')}</div>
          <span className="text-[10px] text-gray-400">{data.active_positions.length} Active Position(s)</span>
        </div>

        <div className="glass-card p-4 border-l-4 border-l-cyan-500">
          <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider block">Unrealized P&L</span>
          <div className={`text-xl font-black mt-1 ${data.total_unrealized_pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {data.total_unrealized_pnl >= 0 ? '+' : ''}₹{data.total_unrealized_pnl.toLocaleString('en-IN')}
          </div>
          <span className="text-[10px] text-gray-400">Open trades</span>
        </div>

        <div className="glass-card p-4 border-l-4 border-l-teal-500">
          <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider block">Win Rate %</span>
          <div className="text-xl font-black text-teal-300 mt-1">{data.win_rate_pct}%</div>
          <span className="text-[10px] text-teal-400 font-bold">Closed: {data.closed_journal.length} Trades</span>
        </div>
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-gray-800 space-x-4">
        <button
          onClick={() => setActiveTab('ACTIVE')}
          className={`pb-3 text-sm font-bold transition-all ${
            activeTab === 'ACTIVE'
              ? 'border-b-2 border-purple-500 text-purple-400'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Active Open Positions ({data.active_positions.length})
        </button>

        <button
          onClick={() => setActiveTab('CLOSED')}
          className={`pb-3 text-sm font-bold transition-all ${
            activeTab === 'CLOSED'
              ? 'border-b-2 border-purple-500 text-purple-400'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Closed Trade Journal ({data.closed_journal.length})
        </button>

        <button
          onClick={() => setActiveTab('MONTHLY')}
          className={`pb-3 text-sm font-bold transition-all ${
            activeTab === 'MONTHLY'
              ? 'border-b-2 border-purple-500 text-purple-400'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Monthly P&L Performance
        </button>

        <button
          onClick={() => setActiveTab('NOTIFICATIONS')}
          className={`pb-3 text-sm font-bold transition-all ${
            activeTab === 'NOTIFICATIONS'
              ? 'border-b-2 border-purple-500 text-purple-400'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Notifications Feed ({data.notifications.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'ACTIVE' && (
        <div className="space-y-4">
          {data.active_positions.length === 0 ? (
            <div className="glass-card p-12 text-center text-gray-400 space-y-3">
              <Briefcase className="h-10 w-10 mx-auto text-gray-600" />
              <p className="font-bold text-white">No Active Open Paper Positions</p>
              <p className="text-xs">Run a Live Market Scan from the Scanner or click "Evaluate & Auto-Execute" to enter breakout setups.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {data.active_positions.map((pos) => (
                <div key={pos.id} className="glass-card p-5 space-y-4 border border-gray-800 hover:border-purple-500/40 transition-all">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-lg font-bold text-white">{pos.symbol.replace('.NS', '')}</h3>
                        <span className="rounded bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-300">
                          {pos.sector}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400">{pos.company_name}</p>
                    </div>

                    <div className="text-right">
                      <span className={`text-sm font-extrabold block ${pos.unrealized_pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {pos.unrealized_pnl >= 0 ? '+' : ''}₹{pos.unrealized_pnl.toLocaleString('en-IN')}
                      </span>
                      <span className={`text-xs font-bold ${pos.unrealized_pnl_pct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        ({pos.unrealized_pnl_pct >= 0 ? '+' : ''}{pos.unrealized_pnl_pct}%)
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-2 rounded-xl bg-gray-900/80 p-3 border border-gray-800 text-xs">
                    <div>
                      <span className="text-gray-400 text-[10px] block">Entry Price</span>
                      <span className="font-bold text-white">₹{pos.entry_price}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 text-[10px] block">Current</span>
                      <span className="font-bold text-white">₹{pos.current_price}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 text-[10px] block">Target 1</span>
                      <span className="font-bold text-emerald-400">₹{pos.target_1}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 text-[10px] block">Stop Loss</span>
                      <span className="font-bold text-rose-400">₹{pos.stop_loss}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-400 pt-1">
                    <span>Qty: <strong className="text-white">{pos.qty}</strong> shares</span>
                    <span>Invested: <strong className="text-white">₹{pos.invested_val.toLocaleString('en-IN')}</strong></span>
                    <span>Entered: <strong className="text-white">{pos.entry_date}</strong></span>
                  </div>

                  <p className="text-[11px] text-purple-300 leading-relaxed font-medium bg-purple-950/20 p-3 rounded-xl border border-purple-500/20">
                    💡 <strong>AI Trade Thesis:</strong> {pos.ai_reason}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'CLOSED' && (
        <div className="space-y-4">
          {data.closed_journal.length === 0 ? (
            <div className="glass-card p-12 text-center text-gray-400">
              <p className="font-bold text-white">No Closed Trade History Yet</p>
              <p className="text-xs">Trades will automatically move here when Target 1 or Stop-Loss is hit.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-800">
              <table className="w-full text-left text-xs text-gray-300">
                <thead className="bg-gray-900/80 text-[11px] uppercase font-bold text-gray-400">
                  <tr>
                    <th className="px-4 py-3">Symbol</th>
                    <th className="px-4 py-3">Entry Date</th>
                    <th className="px-4 py-3">Exit Date</th>
                    <th className="px-4 py-3">Buy Price</th>
                    <th className="px-4 py-3">Sell Price</th>
                    <th className="px-4 py-3">Qty</th>
                    <th className="px-4 py-3">Realized P&L</th>
                    <th className="px-4 py-3">Return %</th>
                    <th className="px-4 py-3">Outcome</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800 bg-[#0f1422]">
                  {data.closed_journal.map((trade) => (
                    <tr key={trade.id} className="hover:bg-gray-800/40">
                      <td className="px-4 py-3 font-bold text-white">{trade.symbol.replace('.NS', '')}</td>
                      <td className="px-4 py-3 text-gray-400">{trade.entry_date}</td>
                      <td className="px-4 py-3 text-gray-400">{trade.exit_date}</td>
                      <td className="px-4 py-3 text-white">₹{trade.entry_price}</td>
                      <td className="px-4 py-3 text-white">₹{trade.exit_price}</td>
                      <td className="px-4 py-3 text-purple-300">{trade.qty}</td>
                      <td className={`px-4 py-3 font-extrabold ${trade.realized_pnl >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {trade.realized_pnl >= 0 ? '+' : ''}₹{trade.realized_pnl.toLocaleString('en-IN')}
                      </td>
                      <td className={`px-4 py-3 font-bold ${trade.return_pct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {trade.return_pct >= 0 ? '+' : ''}{trade.return_pct}%
                      </td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          trade.outcome.includes('TARGET') 
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}>
                          {trade.outcome.replace('CLOSED_', '')}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'MONTHLY' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.monthly_performance.map((m) => (
            <div key={m.month} className="glass-card p-5 space-y-3 border border-gray-800">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-400">{m.month}</span>
                <span className={`text-xs font-black ${m.return_pct >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {m.return_pct >= 0 ? '+' : ''}{m.return_pct}%
                </span>
              </div>
              <div className="text-xl font-extrabold text-white">
                {m.realized_pnl >= 0 ? '+' : ''}₹{m.realized_pnl.toLocaleString('en-IN')}
              </div>
              <div className="flex items-center justify-between text-[11px] text-gray-400 pt-2 border-t border-gray-800">
                <span>Win Rate: <strong className="text-purple-300">{m.win_rate}%</strong></span>
                <span>Trades: <strong className="text-white">{m.trades_count}</strong></span>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'NOTIFICATIONS' && (
        <div className="space-y-3">
          {data.notifications.map((n) => (
            <div key={n.id} className="glass-card p-4 flex items-start space-x-3 border border-gray-800">
              <Bell className="h-5 w-5 text-purple-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="flex items-center space-x-3">
                  <h4 className="text-sm font-bold text-white">{n.title}</h4>
                  <span className="text-[10px] text-gray-500">{n.timestamp}</span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">{n.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Capital Backtesting Simulator */}
      {backtestRes && (
        <div className="glass-card p-6 space-y-4 border border-indigo-500/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-indigo-400" />
                Capital Backtesting Simulator
              </h2>
              <p className="text-xs text-gray-400">Historical simulation of Cup & Handle strategy performance across capital tiers</p>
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
