import React from 'react';
import { Users, CheckCircle2, MinusCircle, AlertCircle } from 'lucide-react';
import type { CommitteeVotingData } from '../services/api';

interface AICommitteeVotingProps {
  voting?: CommitteeVotingData;
}

export const AICommitteeVoting: React.FC<AICommitteeVotingProps> = ({ voting }) => {
  if (!voting) return null;

  const { agreement_pct, recommendation_label, votes } = voting;

  return (
    <div className="glass-card p-6 space-y-6 border border-purple-500/20">
      {/* Header & Agreement Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <div className="flex items-center space-x-2">
            <Users className="h-5 w-5 text-purple-400" />
            <h2 className="text-lg font-bold text-white">AI Investment Committee Voting</h2>
          </div>
          <p className="text-xs text-gray-400 mt-1">{recommendation_label}</p>
        </div>

        <div className="flex items-center space-x-3">
          <div className="rounded-xl bg-purple-500/10 px-4 py-2 border border-purple-500/30 text-center">
            <span className="text-[10px] text-gray-400 block uppercase">Committee Consensus</span>
            <span className="text-xl font-black text-purple-300">{agreement_pct}% BUY</span>
          </div>
        </div>
      </div>

      {/* Vote Breakdown Grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {votes.map((v, idx) => {
          const isBuy = v.vote === 'BUY';
          const isHold = v.vote === 'HOLD';

          return (
            <div
              key={idx}
              className={`rounded-xl p-4 border flex flex-col justify-between space-y-3 transition-all ${
                isBuy
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : isHold
                  ? 'bg-amber-500/10 border-amber-500/30'
                  : 'bg-red-500/10 border-red-500/30'
              }`}
            >
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 block">{v.agent_name}</span>
                <span className="text-xs text-gray-300">Score: <strong>{v.score}/100</strong></span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-gray-800/60">
                <span
                  className={`inline-flex items-center space-x-1 text-xs font-black px-2 py-0.5 rounded ${
                    isBuy
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : isHold
                      ? 'bg-amber-500/20 text-amber-300'
                      : 'bg-red-500/20 text-red-300'
                  }`}
                >
                  {isBuy && <CheckCircle2 className="h-3.5 w-3.5" />}
                  {isHold && <MinusCircle className="h-3.5 w-3.5" />}
                  {!isBuy && !isHold && <AlertCircle className="h-3.5 w-3.5" />}
                  <span>{v.vote}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
