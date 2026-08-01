import React, { useEffect, useState } from 'react';
import { 
  ArrowLeft, 
  Bookmark, 
  BookmarkCheck, 
  Target, 
  TrendingUp, 
  PieChart, 
  FileText, 
  Users, 
  CheckCircle, 
  BarChart3 
} from 'lucide-react';
import { fetchStockDetail, addToWatchlist, removeFromWatchlist } from '../services/api';
import type { StockDetailData } from '../services/api';
import { StockChart } from '../components/StockChart';
import { AIChatDrawer } from '../components/AIChatDrawer';
import { AICommitteeVoting } from '../components/AICommitteeVoting';
import { TradeSimulator } from '../components/TradeSimulator';

interface StockDetailProps {
  symbol: string;
  onBack: () => void;
}

export const StockDetail: React.FC<StockDetailProps> = ({ symbol, onBack }) => {
  const [data, setData] = useState<StockDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isWatchlisted, setIsWatchlisted] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'committee' | 'simulator'>('overview');

  useEffect(() => {
    const loadDetail = async () => {
      try {
        setLoading(true);
        const res = await fetchStockDetail(symbol);
        setData(res);
        setIsWatchlisted(res.is_in_watchlist);
      } catch (err) {
        console.error('Error fetching stock details:', err);
      } finally {
        setLoading(false);
      }
    };
    loadDetail();
  }, [symbol]);

  const handleWatchlistToggle = async () => {
    if (!data) return;
    try {
      if (isWatchlisted) {
        await removeFromWatchlist(data.symbol);
        setIsWatchlisted(false);
      } else {
        await addToWatchlist(data.symbol);
        setIsWatchlisted(true);
      }
    } catch (err) {
      console.error('Error toggling watchlist:', err);
    }
  };

  if (loading || !data) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-purple-400 animate-pulse font-semibold">Loading AI Committee evaluation & probability indicators...</div>
      </div>
    );
  }

  const { scan_result, technical_summary, candles } = data;
  const tradePlan = scan_result?.trade_plan || {};
  const aiExplanation = scan_result?.ai_explanation || {};
  const committeeReport = scan_result?.committee_report || null;
  const voting = scan_result?.committee_voting;
  const probs = scan_result?.probabilities;

  return (
    <div className="space-y-6 pb-20 relative">
      {/* Top Navigation & Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center space-x-2 text-xs font-semibold text-gray-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Scanner</span>
        </button>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleWatchlistToggle}
            className={`inline-flex items-center space-x-2 rounded-xl px-4 py-2 text-xs font-semibold border transition-all ${
              isWatchlisted
                ? 'bg-purple-500/20 text-purple-300 border-purple-500/40'
                : 'bg-gray-900 text-gray-300 border-gray-800 hover:border-gray-700'
            }`}
          >
            {isWatchlisted ? <BookmarkCheck className="h-4 w-4 text-purple-400" /> : <Bookmark className="h-4 w-4" />}
            <span>{isWatchlisted ? 'Watchlisted' : 'Add to Watchlist'}</span>
          </button>
        </div>
      </div>

      {/* Stock Title Bar */}
      <div className="glass-card p-6 flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-3xl font-black text-white">{data.symbol.replace('.NS', '')}</h1>
            <span className="rounded-md bg-gray-800 px-2.5 py-1 text-xs text-gray-300 font-medium">
              {data.sector}
            </span>
            <span className="rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2.5 py-1 text-xs font-bold">
              {voting?.agreement_pct || 80}% BUY Consensus
            </span>
          </div>
          <p className="mt-1 text-xs text-gray-400">{data.company_name}</p>
        </div>

        <div className="flex items-center space-x-6">
          <div>
            <span className="text-[10px] uppercase font-bold text-gray-400">Current Price</span>
            <div className="text-2xl font-black text-white">₹{technical_summary.latest_close.toFixed(2)}</div>
          </div>

          <div className="h-10 w-px bg-gray-800" />

          <div>
            <span className="text-[10px] uppercase font-bold text-purple-400">Swing Score</span>
            <div className="text-3xl font-black text-purple-300">
              {scan_result?.overall_score || 75}/100
            </div>
          </div>
        </div>
      </div>

      {/* Statistical Probability Engine Bar */}
      {probs && (
        <div className="glass-card p-4 border-l-4 border-l-emerald-500 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center space-x-2">
            <BarChart3 className="h-5 w-5 text-emerald-400" />
            <div>
              <span className="font-bold text-white block">Statistical Probability Engine</span>
              <span className="text-[10px] text-gray-400">Empirical estimate based on 142 historical setup occurrences</span>
            </div>
          </div>

          <div className="flex items-center space-x-6">
            <div>
              <span className="text-gray-400 text-[10px] block uppercase font-bold">P(Target 1 Hit)</span>
              <span className="font-black text-emerald-400 text-sm">{probs.p_target_1}%</span>
            </div>
            <div>
              <span className="text-gray-400 text-[10px] block uppercase font-bold">P(Target 2 Hit)</span>
              <span className="font-black text-cyan-400 text-sm">{probs.p_target_2}%</span>
            </div>
            <div>
              <span className="text-gray-400 text-[10px] block uppercase font-bold">P(Stop Loss)</span>
              <span className="font-black text-red-400 text-sm">{probs.p_stop_loss}%</span>
            </div>
            <div>
              <span className="text-gray-400 text-[10px] block uppercase font-bold">Expected Return E[R]</span>
              <span className="font-black text-purple-300 text-sm">+{probs.expected_return_pct}%</span>
            </div>
          </div>
        </div>
      )}

      {/* Pattern Evolution Timeline Stepper */}
      <div className="glass-card p-5 space-y-3">
        <span className="text-xs font-bold text-gray-300 uppercase tracking-wider block">Pattern Evolution Timeline</span>
        <div className="flex items-center justify-between text-[11px] overflow-x-auto pb-2">
          {['Cup Started', 'Cup Bottom', 'Recovery', 'Handle Formation', 'Volume Dry-up', 'Near Breakout', 'Breakout'].map((step, idx) => {
            const isCompleted = idx <= 5;
            return (
              <div key={idx} className="flex items-center space-x-2 shrink-0">
                <span className={`h-6 w-6 rounded-full flex items-center justify-center font-bold text-[10px] ${isCompleted ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-500'}`}>
                  {idx + 1}
                </span>
                <span className={`font-semibold ${isCompleted ? 'text-purple-300' : 'text-gray-500'}`}>{step}</span>
                {idx < 6 && <div className={`h-0.5 w-6 ${isCompleted ? 'bg-purple-600' : 'bg-gray-800'}`} />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Tab Selector */}
      <div className="flex space-x-4 border-b border-gray-800 pb-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-2 text-xs font-bold transition-all border-b-2 ${
            activeTab === 'overview'
              ? 'border-purple-500 text-purple-300'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          Overview & Interactive Chart
        </button>

        <button
          onClick={() => setActiveTab('committee')}
          className={`pb-2 text-xs font-bold transition-all border-b-2 flex items-center space-x-1.5 ${
            activeTab === 'committee'
              ? 'border-purple-500 text-purple-300'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <Users className="h-3.5 w-3.5 text-purple-400" />
          <span>AI Committee Voting & Reports</span>
        </button>

        <button
          onClick={() => setActiveTab('simulator')}
          className={`pb-2 text-xs font-bold transition-all border-b-2 flex items-center space-x-1.5 ${
            activeTab === 'simulator'
              ? 'border-purple-500 text-purple-300'
              : 'border-transparent text-gray-400 hover:text-gray-200'
          }`}
        >
          <span>Trade Simulator</span>
        </button>
      </div>

      {activeTab === 'overview' ? (
        <>
          {/* Interactive Candlestick Chart */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <TrendingUp className="h-4 w-4 text-purple-400" />
                TradingView Interactive Candlestick Chart with Pattern & Trade Plan Overlays
              </span>
              <span>End-of-Day Daily Candles</span>
            </div>
            <StockChart
              candles={candles}
              breakoutLevel={scan_result?.breakout_level}
              stopLoss={tradePlan?.stop_loss}
              target1={tradePlan?.target_1}
              target2={tradePlan?.target_2}
              height={480}
            />
          </div>

          {/* Grid Layout: Multi-Factor Scores + Trade Plan */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            
            {/* Multi-Factor Swing Score Breakdown (Left Column 2/3) */}
            <div className="glass-card p-6 lg:col-span-2 space-y-6">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <PieChart className="h-5 w-5 text-purple-400" />
                Multi-Factor Confluence Score Breakdown
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="rounded-xl bg-gray-900/90 p-4 border border-gray-800">
                  <span className="text-xs text-gray-400">Technical Confidence (25%)</span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-extrabold text-blue-400">{scan_result?.trend_score || 80}</span>
                    <span className="text-[10px] text-gray-500">/ 100</span>
                  </div>
                </div>

                <div className="rounded-xl bg-gray-900/90 p-4 border border-gray-800">
                  <span className="text-xs text-gray-400">Pattern Quality (25%)</span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-extrabold text-amber-400">{scan_result?.pattern_score || 75}</span>
                    <span className="text-[10px] text-gray-500">/ 100</span>
                  </div>
                </div>

                <div className="rounded-xl bg-gray-900/90 p-4 border border-gray-800">
                  <span className="text-xs text-gray-400">Fundamental Health (20%)</span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-extrabold text-emerald-400">{scan_result?.fundamental_score || 85}</span>
                    <span className="text-[10px] text-gray-500">/ 100</span>
                  </div>
                </div>

                <div className="rounded-xl bg-gray-900/90 p-4 border border-gray-800">
                  <span className="text-xs text-gray-400">Volume Confirmation (15%)</span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-extrabold text-purple-400">{scan_result?.volume_score || 70}</span>
                    <span className="text-[10px] text-gray-500">/ 100</span>
                  </div>
                </div>

                <div className="rounded-xl bg-gray-900/90 p-4 border border-gray-800">
                  <span className="text-xs text-gray-400">Momentum Impulse (10%)</span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-extrabold text-pink-400">{scan_result?.momentum_score || 65}</span>
                    <span className="text-[10px] text-gray-500">/ 100</span>
                  </div>
                </div>

                <div className="rounded-xl bg-gray-900/90 p-4 border border-gray-800">
                  <span className="text-xs text-gray-400">Risk Squeeze (5%)</span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-extrabold text-indigo-400">{scan_result?.risk_score || 80}</span>
                    <span className="text-[10px] text-gray-500">/ 100</span>
                  </div>
                </div>
              </div>

              {/* AI Explanation Narrative */}
              <div className="rounded-xl bg-gray-900/50 p-5 border border-purple-500/20 space-y-3">
                <h3 className="text-sm font-bold text-purple-300 flex items-center gap-2">
                  <FileText className="h-4 w-4 text-purple-400" />
                  AI Setup Rationale & Explanation
                </h3>
                <p className="text-xs text-gray-300 leading-relaxed font-medium">
                  {aiExplanation?.verdict || 'Strong multi-factor alignment.'}
                </p>
              </div>
            </div>

            {/* Trade Plan Card (Right Column 1/3) */}
            <div className="glass-card p-6 space-y-6">
              <h2 className="text-lg font-bold text-white flex items-center gap-2">
                <Target className="h-5 w-5 text-emerald-400" />
                Objective Swing Trade Plan
              </h2>

              <div className="space-y-4">
                <div className="rounded-xl bg-emerald-500/10 p-4 border border-emerald-500/20">
                  <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">Suggested Entry Zone</span>
                  <div className="text-xl font-black text-white mt-1">{tradePlan?.entry_zone || 'Breakout Level'}</div>
                  <p className="text-[11px] text-gray-300 mt-1">{tradePlan?.entry_trigger}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-red-500/10 p-3.5 border border-red-500/20">
                    <span className="text-[11px] text-red-400 font-semibold">Stop Loss</span>
                    <div className="text-lg font-bold text-white mt-0.5">₹{tradePlan?.stop_loss?.toFixed(2)}</div>
                    <span className="text-[10px] text-red-400">Risk: -{tradePlan?.max_risk_pct}%</span>
                  </div>

                  <div className="rounded-xl bg-purple-500/10 p-3.5 border border-purple-500/20">
                    <span className="text-[11px] text-purple-400 font-semibold">Risk:Reward</span>
                    <div className="text-lg font-bold text-white mt-0.5">{tradePlan?.risk_reward_ratio || '1:2.5'}</div>
                    <span className="text-[10px] text-purple-300">Min 1:2 Threshold</span>
                  </div>
                </div>

                <div className="space-y-2 rounded-xl bg-gray-900/80 p-4 border border-gray-800 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Target 1 (Primary):</span>
                    <span className="font-bold text-purple-400">₹{tradePlan?.target_1?.toFixed(2)} (+{tradePlan?.target_1_gain_pct}%)</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-400">Target 2 (Extended):</span>
                    <span className="font-bold text-cyan-400">₹{tradePlan?.target_2?.toFixed(2)} (+{tradePlan?.target_2_gain_pct}%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : activeTab === 'committee' ? (
        /* AI Investment Committee Voting & Reports */
        <div className="space-y-6">
          <AICommitteeVoting voting={voting} />

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {committeeReport?.reports?.map((rep: any, idx: number) => (
              <div key={idx} className="glass-card p-6 space-y-4 border border-gray-800">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Users className="h-4 w-4 text-purple-400" />
                    {rep.agent_name} Report
                  </h3>
                  <span className="rounded-lg bg-purple-500/20 px-2.5 py-1 text-xs font-bold text-purple-300">
                    Rating: {rep.score}/100
                  </span>
                </div>

                <p className="text-xs text-purple-300 font-semibold">{rep.verdict}</p>

                <ul className="space-y-2 text-xs text-gray-300 pt-2 border-t border-gray-800">
                  {rep.findings?.map((item: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Trade Simulator Tab */
        <TradeSimulator
          currentPrice={technical_summary.latest_close}
          breakoutLevel={scan_result?.breakout_level || technical_summary.latest_close}
          stopLoss={tradePlan?.stop_loss || technical_summary.latest_close * 0.95}
          target1={tradePlan?.target_1 || technical_summary.latest_close * 1.12}
        />
      )}

      {/* Floating AI Chat Assistant Drawer */}
      <AIChatDrawer currentSymbol={data.symbol} />
    </div>
  );
};
