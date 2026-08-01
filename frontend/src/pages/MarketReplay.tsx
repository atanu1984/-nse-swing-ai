import React, { useEffect, useState } from 'react';
import { History, CheckCircle, XCircle, BookOpen, Clock } from 'lucide-react';
import { fetchMarketReplay } from '../services/api';
import type { MarketReplayItem } from '../services/api';

export const MarketReplayPage: React.FC = () => {
  const [items, setItems] = useState<MarketReplayItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const data = await fetchMarketReplay();
        setItems(data);
      } catch (err) {
        console.error('Error fetching market replay items:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-purple-400 animate-pulse font-semibold">Loading Market Replay Post-Trade Library...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-900/40 via-indigo-900/30 to-gray-900 border border-purple-500/20 p-8 shadow-2xl backdrop-blur-xl">
        <div className="flex items-center space-x-3 text-purple-400 mb-2">
          <History className="h-6 w-6" />
          <span className="text-xs font-bold uppercase tracking-wider">Educational Post-Trade Learning Library</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">Market Replay & Pattern Performance</h1>
        <p className="mt-2 text-sm text-gray-300 max-w-3xl">
          Examine real historical swing trade setups after trade closure. Study what signals drove target achievement, how stop losses protected capital, and key trading lessons to build pattern recognition mastery over time.
        </p>
      </div>

      {/* Grid of Historical Trade Replays */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const isWinner = item.outcome === 'TARGET_HIT';

          return (
            <div
              key={item.id}
              className="glass-card p-6 flex flex-col justify-between space-y-5 border border-gray-800 hover:border-purple-500/40 transition-all"
            >
              <div>
                {/* Title & Badge */}
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-white">{item.symbol.replace('.NS', '')}</h3>
                    <p className="text-xs text-gray-400">{item.company_name}</p>
                  </div>

                  <span
                    className={`inline-flex items-center space-x-1 rounded-lg px-2.5 py-1 text-xs font-extrabold border ${
                      isWinner
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-red-500/20 text-red-300 border-red-500/30'
                    }`}
                  >
                    {isWinner ? <CheckCircle className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
                    <span>{isWinner ? 'TARGET HIT' : 'STOP LOSS HIT'}</span>
                  </span>
                </div>

                {/* Trade Performance Metrics */}
                <div className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-gray-900/90 p-4 border border-gray-800 text-xs">
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase">Entry Price</span>
                    <span className="font-bold text-white">₹{item.entry_price.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase">Exit Price</span>
                    <span className="font-bold text-white">₹{item.exit_price.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase">Trade Return</span>
                    <span className={`font-black ${isWinner ? 'text-emerald-400' : 'text-red-400'}`}>
                      {isWinner ? '+' : ''}{item.return_pct}%
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase">Holding Period</span>
                    <span className="font-semibold text-purple-300 flex items-center gap-1">
                      <Clock className="h-3 w-3 text-purple-400" />
                      {item.holding_days} Days
                    </span>
                  </div>
                </div>

                {/* Setup Boundaries Summary */}
                <div className="mt-3 flex justify-between text-xs px-1 text-gray-400">
                  <span>Target: <strong className="text-purple-400">₹{item.target_price.toFixed(2)}</strong></span>
                  <span>SL: <strong className="text-red-400">₹{item.stop_loss_price.toFixed(2)}</strong></span>
                </div>
              </div>

              {/* Key Trading Lessons */}
              <div className="rounded-xl bg-purple-950/20 p-4 border border-purple-500/20 text-xs text-gray-300 space-y-1.5">
                <span className="font-bold text-purple-300 flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5 text-purple-400" />
                  Key Trade Lesson:
                </span>
                <p className="leading-relaxed text-gray-300 text-[11px] font-medium">
                  {item.key_lessons}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
