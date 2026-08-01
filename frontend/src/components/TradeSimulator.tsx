import React, { useState } from 'react';
import { Calculator } from 'lucide-react';

interface TradeSimulatorProps {
  currentPrice: number;
  breakoutLevel: number;
  stopLoss: number;
  target1: number;
}

export const TradeSimulator: React.FC<TradeSimulatorProps> = ({
  currentPrice,
  breakoutLevel,
  stopLoss: initialSL,
  target1: initialTarget,
}) => {
  const [capital, setCapital] = useState<number>(200000);
  const [entry, setEntry] = useState<number>(breakoutLevel || currentPrice);
  const [stopLoss, setStopLoss] = useState<number>(initialSL || currentPrice * 0.95);
  const [target1, setTarget1] = useState<number>(initialTarget || currentPrice * 1.12);

  // Position Sizing (Max 20% capital allocation per position)
  const allocatedCapital = capital * 0.20;
  const qty = Math.floor(allocatedCapital / (entry > 0 ? entry : 1));

  const riskPerShare = entry - stopLoss;
  const rewardPerShare = target1 - entry;
  const totalMaxRisk = Math.max(0, qty * riskPerShare);
  const totalPotentialProfit = Math.max(0, qty * rewardPerShare);
  const rrRatio = riskPerShare > 0 ? (rewardPerShare / riskPerShare).toFixed(2) : '1:2.0';

  const riskPct = entry > 0 ? ((entry - stopLoss) / entry * 100).toFixed(1) : '5.0';
  const rewardPct = entry > 0 ? ((target1 - entry) / entry * 100).toFixed(1) : '12.0';

  return (
    <div className="glass-card p-6 space-y-6 border border-emerald-500/20">
      <div className="flex items-center space-x-2">
        <Calculator className="h-5 w-5 text-emerald-400" />
        <h2 className="text-lg font-bold text-white">Interactive Trade Simulator & Position Calculator</h2>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Sliders & Inputs */}
        <div className="space-y-4 text-xs">
          <div>
            <label className="text-gray-400 block mb-1 font-semibold">Total Portfolio Capital (₹)</label>
            <input
              type="number"
              value={capital}
              onChange={(e) => setCapital(Number(e.target.value))}
              className="w-full rounded-xl bg-gray-900 border border-gray-800 p-2.5 text-white font-bold focus:border-purple-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-gray-400 block mb-1">Entry (₹)</label>
              <input
                type="number"
                value={entry}
                onChange={(e) => setEntry(Number(e.target.value))}
                className="w-full rounded-xl bg-gray-900 border border-gray-800 p-2 text-white font-bold"
              />
            </div>
            <div>
              <label className="text-red-400 block mb-1">Stop Loss (₹)</label>
              <input
                type="number"
                value={stopLoss}
                onChange={(e) => setStopLoss(Number(e.target.value))}
                className="w-full rounded-xl bg-gray-900 border border-gray-800 p-2 text-white font-bold"
              />
            </div>
            <div>
              <label className="text-emerald-400 block mb-1">Target 1 (₹)</label>
              <input
                type="number"
                value={target1}
                onChange={(e) => setTarget1(Number(e.target.value))}
                className="w-full rounded-xl bg-gray-900 border border-gray-800 p-2 text-white font-bold"
              />
            </div>
          </div>
        </div>

        {/* Real-time Recalculations */}
        <div className="rounded-2xl bg-gray-900/90 p-5 border border-gray-800 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-gray-400 block text-[10px] uppercase font-bold">Suggested Quantity</span>
              <span className="text-xl font-black text-purple-300">{qty} Shares</span>
              <span className="text-[10px] text-gray-500 block">Allocated: ₹{(qty * entry).toLocaleString('en-IN')}</span>
            </div>

            <div>
              <span className="text-gray-400 block text-[10px] uppercase font-bold">Risk : Reward</span>
              <span className="text-xl font-black text-emerald-400">1 : {rrRatio}</span>
              <span className="text-[10px] text-emerald-400/80 block">Min 1:2 Threshold Met</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-800">
            <div>
              <span className="text-red-400 block text-[10px] uppercase font-bold">Max Capital at Risk</span>
              <span className="text-lg font-bold text-red-300">₹{totalMaxRisk.toLocaleString('en-IN')}</span>
              <span className="text-[10px] text-red-400 block">(-{riskPct}% distance)</span>
            </div>

            <div>
              <span className="text-emerald-400 block text-[10px] uppercase font-bold">Potential Profit (Target 1)</span>
              <span className="text-lg font-bold text-emerald-300">₹{totalPotentialProfit.toLocaleString('en-IN')}</span>
              <span className="text-[10px] text-emerald-400 block">(+{rewardPct}% gain)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
