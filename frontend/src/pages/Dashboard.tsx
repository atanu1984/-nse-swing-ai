import React, { useEffect, useState } from 'react';
import { 
  Target, 
  CheckCircle, 
  Zap, 
  RefreshCw, 
  ChevronRight, 
  Award, 
  Layers, 
  ShieldCheck, 
  Activity, 
  PieChart, 
  Sparkles 
} from 'lucide-react';
import { fetchDashboardSummary, triggerScan, fetchScannerStatus } from '../services/api';
import type { DashboardSummary } from '../services/api';

interface DashboardProps {
  onSelectStock: (symbol: string) => void;
  onNavigateScanner: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onSelectStock, onNavigateScanner }) => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanMsg, setScanMsg] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await fetchDashboardSummary();
      setSummary(data);
    } catch (err) {
      console.error('Error fetching dashboard summary:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();

    const interval = setInterval(async () => {
      try {
        const status = await fetchScannerStatus();
        setIsScanning(status.is_running);
        setScanProgress(status.progress_pct);
        setScanMsg(status.message);

        if (!status.is_running && isScanning) {
          loadData();
        }
      } catch (err) {
        // Silent error
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isScanning]);

  const handleStartScan = async () => {
    try {
      await triggerScan();
      setIsScanning(true);
    } catch (err) {
      console.error('Error starting scan:', err);
    }
  };

  if (loading && !summary) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <RefreshCw className="h-10 w-10 animate-spin text-purple-500" />
          <p className="text-gray-400">Loading AI Investment Committee Dashboard...</p>
        </div>
      </div>
    );
  }

  const marketHealth = summary?.market_health || {};
  const brief = summary?.daily_brief || {};

  return (
    <div className="space-y-8 pb-12">
      {/* Top Hero Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-900/40 via-indigo-900/30 to-gray-900 border border-purple-500/20 p-8 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-6 md:space-y-0">
          <div>
            <div className="inline-flex items-center space-x-2 rounded-full bg-purple-500/10 px-3 py-1 text-xs font-semibold text-purple-400 border border-purple-500/20 mb-3">
              <Zap className="h-3.5 w-3.5 text-purple-400 animate-pulse" />
              <span>7-Layer AI Investment Committee Pipeline Active</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white md:text-4xl">
              AI-Powered Swing Trading Assistant
            </h1>
            <p className="mt-2 text-sm text-gray-300 max-w-2xl">
              Multi-agent expert committee (Technical, Fundamental, Risk, Market, and News Analysts) reviewing Indian equities to surface highest-probability swing setups.
            </p>
          </div>

          <div className="flex items-center space-x-4">
            <button
              onClick={handleStartScan}
              disabled={isScanning}
              className={`flex items-center space-x-2 rounded-xl px-5 py-3 font-semibold text-white shadow-lg transition-all ${
                isScanning
                  ? 'bg-purple-800 opacity-70 cursor-not-allowed'
                  : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 hover:shadow-purple-500/25 active:scale-95'
              }`}
            >
              <RefreshCw className={`h-5 w-5 ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'Committee Reviewing...' : 'Trigger AI Scan'}</span>
            </button>
          </div>
        </div>

        {/* Live Scanner Progress Bar */}
        {isScanning && (
          <div className="mt-6 space-y-2 rounded-xl bg-gray-950/60 p-4 border border-purple-500/30">
            <div className="flex justify-between text-xs font-medium text-purple-300">
              <span>{scanMsg}</span>
              <span>{scanProgress}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-gray-800 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-purple-500 via-indigo-400 to-emerald-400 transition-all duration-300 ease-out"
                style={{ width: `${scanProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Daily AI Market Brief Card */}
      {brief.headline && (
        <div className="glass-card p-6 border-l-4 border-l-amber-500 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-amber-400 font-bold text-sm">
              <Sparkles className="h-4 w-4 animate-pulse" />
              <span>Daily AI Market Brief ({brief.date})</span>
            </div>
            <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-500/30">
              EXECUTIVE BRIEFING
            </span>
          </div>

          <p className="text-xs text-gray-200 font-semibold leading-relaxed">
            {brief.headline}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-gray-800">
            <div>
              <span className="text-gray-400 text-[10px] uppercase block font-bold">Actionable Strategy:</span>
              <span className="text-gray-300">{brief.actionable_takeaway}</span>
            </div>
            <div>
              <span className="text-gray-400 text-[10px] uppercase block font-bold">Risk Catalyst Watch:</span>
              <span className="text-amber-300 font-medium">{brief.key_risk_event}</span>
            </div>
          </div>
        </div>
      )}

      {/* Market Regime & Health Widget */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="glass-card p-6 lg:col-span-2 space-y-4 border-l-4 border-l-purple-500">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-purple-400" />
              <h2 className="text-base font-bold text-white">Nifty 50 Market Regime & Health</h2>
            </div>
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-black text-emerald-300 border border-emerald-500/30">
              REGIME: {marketHealth.regime || 'BULLISH'}
            </span>
          </div>

          <p className="text-xs text-gray-300 font-medium">
            {marketHealth.nifty_status}. Market Breadth: <strong className="text-purple-300">{marketHealth.market_breadth}</strong>. Advance/Decline: <strong className="text-emerald-400">{marketHealth.advance_decline_ratio}</strong>.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-2 text-xs">
            <div className="rounded-xl bg-gray-900/80 p-3 border border-gray-800">
              <span className="text-[10px] text-gray-400 block">Nifty Health Score</span>
              <span className="text-lg font-black text-emerald-400">{marketHealth.health_score || 84}/100</span>
            </div>

            <div className="rounded-xl bg-gray-900/80 p-3 border border-gray-800">
              <span className="text-[10px] text-gray-400 block">India VIX Est</span>
              <span className="text-lg font-black text-purple-300">{marketHealth.india_vix_est || 13.8}</span>
            </div>

            <div className="rounded-xl bg-gray-900/80 p-3 border border-gray-800">
              <span className="text-[10px] text-gray-400 block">High Confidence Trades</span>
              <span className="text-lg font-black text-indigo-300">{summary?.high_confidence_count || 4} Candidates</span>
            </div>
          </div>
        </div>

        {/* Sector Strength Leaderboard */}
        <div className="glass-card p-6 space-y-4 border-l-4 border-l-indigo-500">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <PieChart className="h-5 w-5 text-indigo-400" />
              <h2 className="text-base font-bold text-white">Top NSE Sector Leaders</h2>
            </div>
          </div>

          <div className="space-y-2 text-xs">
            {summary?.sector_rankings?.map((sec: any) => (
              <div key={sec.rank} className="flex items-center justify-between rounded-lg bg-gray-900/60 px-3 py-2 border border-gray-800">
                <span className="font-semibold text-white">#{sec.rank} {sec.sector}</span>
                <span className="font-bold text-purple-400">{sec.momentum_score} Score</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Summary Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="glass-card p-6 border-l-4 border-l-purple-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Total Scanned</span>
            <Layers className="h-5 w-5 text-purple-400" />
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-white">{summary?.total_scanned || 0}</span>
            <span className="text-xs text-purple-400 font-medium">Nifty Universe</span>
          </div>
        </div>

        <div className="glass-card p-6 border-l-4 border-l-amber-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Near Breakouts</span>
            <Target className="h-5 w-5 text-amber-400" />
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-amber-400">{summary?.near_breakout_count || 0}</span>
            <span className="text-xs text-amber-400/80 font-medium">Within 3.5% of Rim</span>
          </div>
        </div>

        <div className="glass-card p-6 border-l-4 border-l-emerald-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Confirmed Breakouts</span>
            <CheckCircle className="h-5 w-5 text-emerald-400" />
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-emerald-400">{summary?.confirmed_breakout_count || 0}</span>
            <span className="text-xs text-emerald-400/80 font-medium">With Volume Spike</span>
          </div>
        </div>

        <div className="glass-card p-6 border-l-4 border-l-indigo-500">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">High Confidence</span>
            <ShieldCheck className="h-5 w-5 text-indigo-400" />
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-indigo-300">{summary?.high_confidence_count || 0}</span>
            <span className="text-xs text-gray-400 font-medium">Approved Candidates</span>
          </div>
        </div>
      </div>

      {/* Top Ranked Swing Opportunities Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Award className="h-5 w-5 text-purple-400" />
              AI Committee Top Approved Candidates
            </h2>
            <p className="text-xs text-gray-400">Reviewed and endorsed by all 5 specialist agents</p>
          </div>
          <button
            onClick={onNavigateScanner}
            className="flex items-center space-x-1 text-xs font-semibold text-purple-400 hover:text-purple-300 transition-colors"
          >
            <span>View Full Scanner</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {summary?.top_opportunities.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectStock(item.symbol)}
              className="glass-card glass-card-hover cursor-pointer p-6 flex flex-col justify-between relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-bl from-purple-500/10 to-transparent rounded-bl-3xl" />
              
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-purple-400 transition-colors">
                      {item.symbol.replace('.NS', '')}
                    </h3>
                    <p className="text-xs text-gray-400 truncate max-w-[140px]">{item.company_name}</p>
                  </div>

                  <div className="flex flex-col items-end">
                    <span className="rounded-lg bg-purple-500/20 px-2.5 py-1 text-xs font-extrabold text-purple-300 border border-purple-500/30">
                      Score: {item.overall_score}
                    </span>
                    <span className="mt-1 text-[10px] text-gray-400">{item.sector}</span>
                  </div>
                </div>

                <div className="mt-5 space-y-2 text-xs">
                  <div className="flex justify-between text-gray-300">
                    <span className="text-gray-400">Price:</span>
                    <span className="font-semibold text-white">₹{item.current_price.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span className="text-gray-400">Breakout Level:</span>
                    <span className="font-semibold text-emerald-400">₹{item.breakout_level.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span className="text-gray-400">Distance to Rim:</span>
                    <span className="font-semibold text-amber-400">{item.distance_to_breakout_pct.toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-800 flex items-center justify-between">
                <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {item.committee_rating || 'HIGH_CONFIDENCE'}
                </span>

                <span className="text-[11px] font-medium text-purple-400 group-hover:translate-x-1 transition-transform flex items-center">
                  Details <ChevronRight className="h-3.5 w-3.5 ml-0.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
