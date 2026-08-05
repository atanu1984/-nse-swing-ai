import React, { useEffect, useState } from 'react';
import { 
  Target, 
  CheckCircle, 
  Zap, 
  RefreshCw, 
  ChevronRight, 
  Award, 
  ShieldCheck, 
  PieChart
} from 'lucide-react';
import { fetchDashboardSummary, triggerScan, fetchScannerStatus } from '../services/api';
import type { DashboardSummary, ScanResult } from '../services/api';

interface DashboardProps {
  onSelectStock: (symbol: string) => void;
  onNavigateScanner: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onSelectStock, onNavigateScanner: _onNavigateScanner }) => {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [activeTab, setActiveTab] = useState<'ACTIONABLE' | 'TOP' | 'NEAR' | 'CONFIRMED'>('ACTIONABLE');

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

  const brief = summary?.daily_brief || {};

  const actionableNowList = (summary as any)?.actionable_now_list || [];
  const topOpportunities = summary?.top_opportunities || [];
  const nearBreakoutList = summary?.near_breakout_list || [];
  const confirmedBreakoutList = (summary as any)?.confirmed_breakout_list || [];

  let displayedList = actionableNowList.length > 0 ? actionableNowList : topOpportunities;
  if (activeTab === 'ACTIONABLE') {
    displayedList = actionableNowList.length > 0 ? actionableNowList : topOpportunities;
  } else if (activeTab === 'NEAR') {
    displayedList = nearBreakoutList;
  } else if (activeTab === 'CONFIRMED') {
    displayedList = confirmedBreakoutList.length > 0 ? confirmedBreakoutList : topOpportunities.filter(i => i.setup_status === 'CONFIRMED_BREAKOUT');
  } else if (activeTab === 'TOP') {
    displayedList = topOpportunities;
  }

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
              className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-purple-500/20 hover:from-purple-500 hover:to-indigo-500 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'Scanning NSE 500...' : 'Run Live Market Scan'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Daily AI Brief & Market Health Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="glass-card p-6 space-y-4 border-l-4 border-l-amber-500 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-amber-400 flex items-center gap-2">
              <Zap className="h-5 w-5" />
              Daily AI Market Brief
            </h2>
            <span className="rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-300 border border-amber-500/20">
              Regime: {brief.market_regime || 'BULLISH'}
            </span>
          </div>

          <p className="text-sm font-medium text-white leading-relaxed">
            {brief.headline || 'Nifty 50 trades in Stage 2 Uptrend above 20 & 50 EMA. Tech & Defense sectors leading.'}
          </p>

          <div className="rounded-xl bg-gray-900/60 p-4 border border-gray-800 space-y-2 text-xs">
            <div className="text-gray-300">
              <span className="font-bold text-amber-300">💡 Strategy: </span>
              {brief.actionable_takeaway || 'Focus on MidCap Technology & Industrials near pivot breakouts.'}
            </div>
            {brief.key_risk_event && (
              <div className="text-amber-400">
                <span className="font-bold">⚠️ Risk Watch: </span>
                {brief.key_risk_event}
              </div>
            )}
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

      {/* Summary Metric Cards (Clickable filters) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div 
          onClick={() => setActiveTab('ACTIONABLE')}
          className={`glass-card p-6 border-l-4 border-l-rose-500 cursor-pointer transition-all ${activeTab === 'ACTIONABLE' ? 'ring-2 ring-rose-500 bg-rose-500/10' : ''}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-rose-300">Actionable Entry Now</span>
            <Zap className="h-5 w-5 text-rose-400 animate-pulse" />
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-rose-400">{(summary as any)?.actionable_now_count || actionableNowList.length}</span>
            <span className="text-xs text-rose-300/80 font-medium">Ready To Trade</span>
          </div>
        </div>

        <div 
          onClick={() => setActiveTab('NEAR')}
          className={`glass-card p-6 border-l-4 border-l-amber-500 cursor-pointer transition-all ${activeTab === 'NEAR' ? 'ring-2 ring-amber-500 bg-amber-500/10' : ''}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Near Breakouts</span>
            <Target className="h-5 w-5 text-amber-400" />
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-amber-400">{summary?.near_breakout_count || 0}</span>
            <span className="text-xs text-amber-400/80 font-medium">Within 2.5% of Rim</span>
          </div>
        </div>

        <div 
          onClick={() => setActiveTab('CONFIRMED')}
          className={`glass-card p-6 border-l-4 border-l-emerald-500 cursor-pointer transition-all ${activeTab === 'CONFIRMED' ? 'ring-2 ring-emerald-500 bg-emerald-500/10' : ''}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Confirmed Breakouts</span>
            <CheckCircle className="h-5 w-5 text-emerald-400" />
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-emerald-400">{summary?.confirmed_breakout_count || 0}</span>
            <span className="text-xs text-emerald-400/80 font-medium">With Volume Spike</span>
          </div>
        </div>

        <div 
          onClick={() => setActiveTab('TOP')}
          className={`glass-card p-6 border-l-4 border-l-purple-500 cursor-pointer transition-all ${activeTab === 'TOP' ? 'ring-2 ring-purple-500 bg-purple-500/10' : ''}`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">All Approved</span>
            <ShieldCheck className="h-5 w-5 text-purple-400" />
          </div>
          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-3xl font-bold text-purple-300">{summary?.total_scanned || 0}</span>
            <span className="text-xs text-gray-400 font-medium">Ranked Universe</span>
          </div>
        </div>
      </div>

      {/* Tab Selectors & Candidates Grid (Up to 20 Stocks List) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Award className="h-5 w-5 text-purple-400" />
              {activeTab === 'ACTIONABLE' ? '⚡ Actionable Immediate Entry Setups' : activeTab === 'NEAR' ? 'Near Breakout Swing Candidates' : activeTab === 'CONFIRMED' ? 'Confirmed Breakout Swing Candidates' : 'AI Committee Top Approved Candidates'}
            </h2>
            <p className="text-xs text-gray-400">
              {activeTab === 'ACTIONABLE' ? 'Stocks trading in active entry range near rim with high AI probability' : 'Displaying highest-ranked swing candidates'}
            </p>
          </div>

          <div className="flex flex-wrap items-center space-x-2 bg-gray-900/80 p-1 rounded-xl border border-gray-800">
            <button
              onClick={() => setActiveTab('ACTIONABLE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'ACTIONABLE' ? 'bg-rose-600 text-white shadow-lg shadow-rose-500/20' : 'text-gray-400 hover:text-white'}`}
            >
              ⚡ ENTRY NOW ({actionableNowList.length})
            </button>
            <button
              onClick={() => setActiveTab('TOP')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'TOP' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Top Approved ({topOpportunities.length})
            </button>
            <button
              onClick={() => setActiveTab('NEAR')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'NEAR' ? 'bg-amber-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Near Breakouts ({nearBreakoutList.length})
            </button>
            <button
              onClick={() => setActiveTab('CONFIRMED')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${activeTab === 'CONFIRMED' ? 'bg-emerald-600 text-white' : 'text-gray-400 hover:text-white'}`}
            >
              Confirmed Breakouts ({confirmedBreakoutList.length})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          {displayedList.map((item: ScanResult) => (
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
                    <span className="text-gray-400">Breakout Pivot:</span>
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
                  {item.setup_status || item.committee_rating || 'HIGH_CONFIDENCE'}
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
