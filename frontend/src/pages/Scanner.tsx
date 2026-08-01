import React, { useEffect, useState } from 'react';
import { Search, RefreshCw, ChevronRight, SlidersHorizontal, ArrowUpDown } from 'lucide-react';
import { fetchScanResults } from '../services/api';
import type { ScanResult } from '../services/api';

interface ScannerProps {
  onSelectStock: (symbol: string) => void;
}

export const Scanner: React.FC<ScannerProps> = ({ onSelectStock }) => {
  const [results, setResults] = useState<ScanResult[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState('');
  const [minScore, setMinScore] = useState(0);
  const [marketCap, setMarketCap] = useState('All');
  const [sector, setSector] = useState('All');
  const [status, setStatus] = useState('All');
  const [sortBy, setSortBy] = useState<'score' | 'distance'>('score');

  const loadResults = async () => {
    try {
      setLoading(true);
      const data = await fetchScanResults({
        min_score: minScore,
        market_cap: marketCap !== 'All' ? marketCap : undefined,
        sector: sector !== 'All' ? sector : undefined,
        status: status !== 'All' ? status : undefined,
        search: search ? search : undefined,
      });
      setResults(data);
    } catch (err) {
      console.error('Error loading scan results:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResults();
  }, [minScore, marketCap, sector, status]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadResults();
  };

  const sortedResults = [...results].sort((a, b) => {
    if (sortBy === 'score') {
      return b.overall_score - a.overall_score;
    } else {
      return a.distance_to_breakout_pct - b.distance_to_breakout_pct;
    }
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Categorized Market Swing Scanner</h1>
          <p className="text-xs text-gray-400">Scan across LargeCap (Top 200), MidCap (Top 250), and Liquid SmallCap (Top 100) stocks</p>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative min-w-[280px]">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search Ticker or Name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl bg-gray-900 border border-gray-800 py-2.5 pl-10 pr-4 text-xs text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none"
          />
        </form>
      </div>

      {/* Filter Control Bar */}
      <div className="glass-card p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-2 text-xs text-gray-400">
            <SlidersHorizontal className="h-4 w-4 text-purple-400" />
            <span className="font-semibold text-white">Filters:</span>
          </div>

          {/* Market Cap Filter */}
          <div className="flex items-center space-x-2">
            <label className="text-xs text-gray-400">Cap Category:</label>
            <select
              value={marketCap}
              onChange={(e) => setMarketCap(e.target.value)}
              className="rounded-lg bg-gray-900 border border-gray-800 px-3 py-1.5 text-xs text-white focus:border-purple-500 focus:outline-none font-semibold text-purple-300"
            >
              <option value="All">All Categories</option>
              <option value="LargeCap">LargeCap (Top 200)</option>
              <option value="MidCap">MidCap (Top 250)</option>
              <option value="SmallCap">SmallCap (Top 100)</option>
            </select>
          </div>

          {/* Min Score Filter */}
          <div className="flex items-center space-x-2">
            <label className="text-xs text-gray-400">Min Score:</label>
            <select
              value={minScore}
              onChange={(e) => setMinScore(Number(e.target.value))}
              className="rounded-lg bg-gray-900 border border-gray-800 px-3 py-1.5 text-xs text-white focus:border-purple-500 focus:outline-none"
            >
              <option value={0}>All Scores</option>
              <option value={60}>60+ (Fair Setup)</option>
              <option value={70}>70+ (Good Setup)</option>
              <option value={80}>80+ (Top Candidate)</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center space-x-2">
            <label className="text-xs text-gray-400">Status:</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="rounded-lg bg-gray-900 border border-gray-800 px-3 py-1.5 text-xs text-white focus:border-purple-500 focus:outline-none"
            >
              <option value="All">All Statuses</option>
              <option value="NEAR_BREAKOUT">Near Breakout</option>
              <option value="CONFIRMED_BREAKOUT">Confirmed Breakout</option>
              <option value="FORMING">Forming</option>
            </select>
          </div>

          {/* Sector Filter */}
          <div className="flex items-center space-x-2">
            <label className="text-xs text-gray-400">Sector:</label>
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="rounded-lg bg-gray-900 border border-gray-800 px-3 py-1.5 text-xs text-white focus:border-purple-500 focus:outline-none"
            >
              <option value="All">All Sectors</option>
              <option value="Financial Services">Financial Services</option>
              <option value="Technology">Technology</option>
              <option value="Consumer Goods">Consumer Goods</option>
              <option value="Industrials">Industrials</option>
              <option value="Healthcare">Healthcare</option>
              <option value="Energy">Energy</option>
            </select>
          </div>
        </div>

        {/* Sort Toggle */}
        <div className="flex items-center space-x-2">
          <ArrowUpDown className="h-4 w-4 text-gray-400" />
          <button
            onClick={() => setSortBy(sortBy === 'score' ? 'distance' : 'score')}
            className="text-xs text-purple-400 hover:text-purple-300 font-semibold"
          >
            Sort by: {sortBy === 'score' ? 'Overall Score' : 'Distance to Rim'}
          </button>
        </div>
      </div>

      {/* Results Table */}
      <div className="glass-card overflow-hidden">
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <RefreshCw className="h-8 w-8 animate-spin text-purple-500" />
          </div>
        ) : sortedResults.length === 0 ? (
          <div className="p-12 text-center text-gray-400">
            No stock setup candidates matched your filter criteria. Try lowering the score threshold.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-300">
              <thead className="bg-gray-900/80 text-gray-400 uppercase tracking-wider text-[11px] border-b border-gray-800">
                <tr>
                  <th className="py-3.5 px-4 font-semibold">Symbol</th>
                  <th className="py-3.5 px-4 font-semibold">Cap Class</th>
                  <th className="py-3.5 px-4 font-semibold">Sector</th>
                  <th className="py-3.5 px-4 font-semibold">Swing Score</th>
                  <th className="py-3.5 px-4 font-semibold">Setup Status</th>
                  <th className="py-3.5 px-4 font-semibold">Price</th>
                  <th className="py-3.5 px-4 font-semibold">Breakout Level</th>
                  <th className="py-3.5 px-4 font-semibold">Dist to Rim</th>
                  <th className="py-3.5 px-4 font-semibold">Risk:Reward</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/60">
                {sortedResults.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => onSelectStock(item.symbol)}
                    className="hover:bg-purple-950/20 transition-colors cursor-pointer group"
                  >
                    <td className="py-4 px-4 font-bold text-white group-hover:text-purple-400">
                      {item.symbol.replace('.NS', '')}
                      <span className="block text-[10px] font-normal text-gray-400 truncate max-w-[150px]">
                        {item.company_name}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.market_cap_category === 'LargeCap'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          : item.market_cap_category === 'MidCap'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                      }`}>
                        {item.market_cap_category || 'MidCap'}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-gray-400">{item.sector}</td>

                    <td className="py-4 px-4">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-extrabold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        {item.overall_score}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold ${
                        item.setup_status === 'CONFIRMED_BREAKOUT'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}>
                        {item.setup_status}
                      </span>
                    </td>

                    <td className="py-4 px-4 font-semibold text-white">₹{item.current_price.toFixed(2)}</td>

                    <td className="py-4 px-4 font-semibold text-emerald-400">₹{item.breakout_level.toFixed(2)}</td>

                    <td className="py-4 px-4 font-semibold text-amber-400">
                      {item.distance_to_breakout_pct.toFixed(1)}%
                    </td>

                    <td className="py-4 px-4 text-purple-300 font-medium">
                      {item.trade_plan?.risk_reward_ratio || '1:2.5'}
                    </td>

                    <td className="py-4 px-4 text-right">
                      <button className="inline-flex items-center space-x-1 text-xs font-semibold text-purple-400 hover:text-purple-300">
                        <span>Details</span>
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
