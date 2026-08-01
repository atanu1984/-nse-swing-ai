import React, { useState } from 'react';
import { ArrowLeftRight, RefreshCw } from 'lucide-react';
import { compareStocks } from '../services/api';
import type { ScanResult } from '../services/api';

export const StockComparisonPage: React.FC = () => {
  const [s1, setS1] = useState('HAL.NS');
  const [s2, setS2] = useState('BEL.NS');
  const [items, setItems] = useState<ScanResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleCompare = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      setLoading(true);
      const res = await compareStocks(s1, s2);
      setItems(res.comparison || []);
      setSearched(true);
    } catch (err) {
      console.error('Error comparing stocks:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <ArrowLeftRight className="h-6 w-6 text-purple-400" />
          Side-by-Side Stock Comparison Tool
        </h1>
        <p className="text-xs text-gray-400">
          Compare multi-factor scores, AI committee voting, technical pivot levels, and fundamental metrics side-by-side.
        </p>
      </div>

      {/* Input Bar */}
      <form onSubmit={handleCompare} className="glass-card p-4 flex flex-col sm:flex-row gap-3 items-center">
        <input
          type="text"
          value={s1}
          onChange={(e) => setS1(e.target.value)}
          placeholder="Stock 1 (e.g. HAL.NS)"
          className="rounded-xl bg-gray-900 border border-gray-800 p-2.5 text-xs text-white uppercase font-bold focus:border-purple-500 focus:outline-none w-full sm:w-48"
        />
        <span className="text-xs text-gray-500 font-bold">VS</span>
        <input
          type="text"
          value={s2}
          onChange={(e) => setS2(e.target.value)}
          placeholder="Stock 2 (e.g. BEL.NS)"
          className="rounded-xl bg-gray-900 border border-gray-800 p-2.5 text-xs text-white uppercase font-bold focus:border-purple-500 focus:outline-none w-full sm:w-48"
        />
        <button
          type="submit"
          className="rounded-xl bg-purple-600 px-6 py-2.5 text-xs font-bold text-white hover:bg-purple-500 shadow-lg shadow-purple-500/20"
        >
          Compare Equities
        </button>
      </form>

      {loading && (
        <div className="flex h-64 items-center justify-center">
          <RefreshCw className="h-8 w-8 animate-spin text-purple-500" />
        </div>
      )}

      {/* Comparison Grid */}
      {searched && !loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((item) => (
            <div key={item.symbol} className="glass-card p-6 space-y-6 border border-purple-500/20">
              <div className="flex justify-between items-start border-b border-gray-800 pb-4">
                <div>
                  <h2 className="text-2xl font-black text-white">{item.symbol.replace('.NS', '')}</h2>
                  <p className="text-xs text-gray-400">{item.company_name}</p>
                </div>
                <div className="text-right">
                  <span className="text-3xl font-black text-purple-300">{item.overall_score}/100</span>
                  <span className="text-[10px] text-gray-400 block uppercase">Swing Score</span>
                </div>
              </div>

              {/* Committee Consensus */}
              <div className="rounded-xl bg-purple-500/10 p-4 border border-purple-500/30 flex items-center justify-between text-xs">
                <span className="font-bold text-purple-300">Committee Vote:</span>
                <span className="font-black text-emerald-400">{item.committee_voting?.agreement_pct}% BUY Consensus</span>
              </div>

              {/* Sub-Score Breakdown Table */}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between py-1 border-b border-gray-800/60">
                  <span className="text-gray-400">Current Price:</span>
                  <span className="font-bold text-white">₹{item.current_price.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-800/60">
                  <span className="text-gray-400">Breakout Pivot:</span>
                  <span className="font-bold text-emerald-400">₹{item.breakout_level.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-800/60">
                  <span className="text-gray-400">Target 1:</span>
                  <span className="font-bold text-purple-400">₹{item.trade_plan?.target_1?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-800/60">
                  <span className="text-gray-400">Stop Loss:</span>
                  <span className="font-bold text-red-400">₹{item.trade_plan?.stop_loss?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-800/60">
                  <span className="text-gray-400">Statistical Win Probability:</span>
                  <span className="font-bold text-indigo-300">{item.probabilities?.p_target_1}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
