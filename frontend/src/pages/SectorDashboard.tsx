import React, { useEffect, useState } from 'react';
import { PieChart, RefreshCw, Flame, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { fetchSectorDashboard } from '../services/api';

export const SectorDashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSectors = async () => {
      try {
        setLoading(true);
        const res = await fetchSectorDashboard();
        setData(res);
      } catch (err) {
        console.error('Error fetching sector dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    loadSectors();
  }, []);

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
          <PieChart className="h-6 w-6" />
          <span className="text-xs font-bold uppercase tracking-wider">Sector Relative Strength & Rotation Intelligence</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white">NSE Sector Intelligence Dashboard</h1>
        <p className="mt-2 text-sm text-gray-300 max-w-3xl">
          {data.sector_rotation_summary}
        </p>
      </div>

      {/* Top Sector Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="glass-card p-5 border-l-4 border-l-purple-500">
          <span className="text-xs text-gray-400 font-semibold uppercase">Top Leading Sector</span>
          <div className="text-2xl font-black text-white mt-1">{data.leading_sector}</div>
          <span className="text-xs text-purple-400 font-bold">Rank #1 in Relative Strength</span>
        </div>

        <div className="glass-card p-5 border-l-4 border-l-emerald-500">
          <span className="text-xs text-gray-400 font-semibold uppercase">Highest Momentum</span>
          <div className="text-2xl font-black text-emerald-400 mt-1">{data.strongest_momentum}</div>
          <span className="text-xs text-emerald-400/80 font-bold">Strong Capital Inflow</span>
        </div>

        <div className="glass-card p-5 border-l-4 border-l-indigo-500">
          <span className="text-xs text-gray-400 font-semibold uppercase">Institutional Rotation</span>
          <div className="text-lg font-bold text-indigo-300 mt-1">High-Beta Equities</div>
          <span className="text-xs text-gray-400">Outperforming Defensive Sectors</span>
        </div>
      </div>

      {/* Sector Leaderboard Grid */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Flame className="h-5 w-5 text-amber-400" />
          Ranked Sector Leaderboard
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.sectors.map((sec: any) => (
            <div key={sec.rank} className="glass-card p-5 space-y-4 border border-gray-800 hover:border-purple-500/30 transition-all">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-500/20 text-xs font-bold text-purple-300">
                    #{sec.rank}
                  </span>
                  <h3 className="text-base font-bold text-white">{sec.sector}</h3>
                </div>

                <span className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-300 border border-emerald-500/30">
                  {sec.status}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs rounded-xl bg-gray-900/80 p-3 border border-gray-800">
                <div>
                  <span className="text-gray-400 text-[10px] block">Momentum</span>
                  <span className="font-bold text-purple-300">{sec.momentum_score}</span>
                </div>
                <div>
                  <span className="text-gray-400 text-[10px] block">Weekly</span>
                  <span className="font-bold text-emerald-400">{sec.weekly_trend}</span>
                </div>
                <div>
                  <span className="text-gray-400 text-[10px] block">Monthly</span>
                  <span className="font-bold text-emerald-400">{sec.monthly_trend}</span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-gray-300">
                <div className="flex items-center gap-1 text-emerald-400 font-semibold">
                  <ArrowUpRight className="h-3.5 w-3.5" />
                  <span>Top Sector Stocks: {sec.top_stocks.join(', ')}</span>
                </div>
                <div className="flex items-center gap-1 text-gray-500 text-[11px]">
                  <ArrowDownRight className="h-3.5 w-3.5" />
                  <span>Lagging: {sec.worst_stocks.join(', ')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
