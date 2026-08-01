import React, { useEffect, useState } from 'react';
import { BookmarkCheck, Trash2, ChevronRight, RefreshCw } from 'lucide-react';
import { fetchWatchlist, removeFromWatchlist } from '../services/api';
import type { ScanResult } from '../services/api';

interface WatchlistProps {
  onSelectStock: (symbol: string) => void;
}

export const WatchlistPage: React.FC<WatchlistProps> = ({ onSelectStock }) => {
  const [items, setItems] = useState<ScanResult[]>([]);
  const [loading, setLoading] = useState(true);

  const loadWatchlist = async () => {
    try {
      setLoading(true);
      const data = await fetchWatchlist();
      setItems(data);
    } catch (err) {
      console.error('Error fetching watchlist:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWatchlist();
  }, []);

  const handleRemove = async (e: React.MouseEvent, symbol: string) => {
    e.stopPropagation();
    try {
      await removeFromWatchlist(symbol);
      setItems(items.filter(i => i.symbol !== symbol));
    } catch (err) {
      console.error('Error removing stock:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-purple-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <BookmarkCheck className="h-6 w-6 text-purple-400" />
          Saved Swing Watchlist
        </h1>
        <p className="text-xs text-gray-400">Track high-quality candidates saved for entry monitoring</p>
      </div>

      {items.length === 0 ? (
        <div className="glass-card p-12 text-center text-gray-400">
          Your watchlist is empty. Browse the Scanner and click "Add to Watchlist" to track candidates.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectStock(item.symbol)}
              className="glass-card glass-card-hover cursor-pointer p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white">{item.symbol.replace('.NS', '')}</h3>
                    <p className="text-xs text-gray-400">{item.company_name}</p>
                  </div>
                  <span className="rounded-lg bg-purple-500/20 px-2.5 py-1 text-xs font-extrabold text-purple-300">
                    Score: {item.overall_score}
                  </span>
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex justify-between text-gray-300">
                    <span className="text-gray-400">Current Price:</span>
                    <span className="font-semibold text-white">₹{item.current_price.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span className="text-gray-400">Breakout Level:</span>
                    <span className="font-semibold text-emerald-400">₹{item.breakout_level.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-gray-800 flex items-center justify-between">
                <button
                  onClick={(e) => handleRemove(e, item.symbol)}
                  className="inline-flex items-center space-x-1 text-xs text-red-400 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>

                <span className="text-xs font-semibold text-purple-400 flex items-center">
                  Chart & Plan <ChevronRight className="h-4 w-4 ml-0.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
