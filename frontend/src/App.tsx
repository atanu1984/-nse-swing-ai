import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  SlidersHorizontal, 
  BookmarkCheck, 
  Search, 
  Zap, 
  History, 
  AlertOctagon, 
  PieChart, 
  ArrowLeftRight, 
  Briefcase 
} from 'lucide-react';
import { Dashboard } from './pages/Dashboard';
import { Scanner } from './pages/Scanner';
import { StockDetail } from './pages/StockDetail';
import { WatchlistPage } from './pages/Watchlist';
import { MarketReplayPage } from './pages/MarketReplay';
import { RejectionsPage } from './pages/Rejections';
import { SectorDashboard } from './pages/SectorDashboard';
import { StockComparisonPage } from './pages/StockComparison';
import { PortfolioPage } from './pages/PortfolioPage';

type Page = 
  | 'dashboard' 
  | 'scanner' 
  | 'stock_detail' 
  | 'watchlist' 
  | 'market_replay' 
  | 'rejections'
  | 'sectors'
  | 'compare'
  | 'portfolio';

export function App() {
  const [currentPage, setCurrentPage] = useState<Page>('dashboard');
  const [selectedSymbol, setSelectedSymbol] = useState<string>('RELIANCE.NS');
  const [headerSearch, setHeaderSearch] = useState<string>('');

  const navigateToStock = (symbol: string) => {
    setSelectedSymbol(symbol);
    setCurrentPage('stock_detail');
  };

  const handleHeaderSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (headerSearch.trim()) {
      navigateToStock(headerSearch.trim().toUpperCase());
      setHeaderSearch('');
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0b0f19] text-gray-100">
      {/* Sidebar Navigation */}
      <aside className="hidden w-64 flex-col border-r border-gray-800 bg-[#0f1422] p-6 lg:flex">
        <div className="flex items-center space-x-3 pb-6 border-b border-gray-800">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 shadow-lg shadow-purple-500/20">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-white tracking-wide">NSE Swing AI</h1>
            <span className="text-[10px] text-purple-400 font-semibold uppercase tracking-wider">Professional Platform</span>
          </div>
        </div>

        <nav className="mt-8 space-y-2 flex-1">
          <button
            onClick={() => setCurrentPage('dashboard')}
            className={`flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-xs font-semibold transition-all ${
              currentPage === 'dashboard'
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Dashboard</span>
          </button>

          <button
            onClick={() => setCurrentPage('scanner')}
            className={`flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-xs font-semibold transition-all ${
              currentPage === 'scanner'
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Swing Scanner</span>
          </button>

          <button
            onClick={() => setCurrentPage('sectors')}
            className={`flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-xs font-semibold transition-all ${
              currentPage === 'sectors'
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
            }`}
          >
            <PieChart className="h-4 w-4 text-indigo-400" />
            <span>Sector Intelligence</span>
          </button>

          <button
            onClick={() => setCurrentPage('compare')}
            className={`flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-xs font-semibold transition-all ${
              currentPage === 'compare'
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
            }`}
          >
            <ArrowLeftRight className="h-4 w-4 text-purple-400" />
            <span>Stock Comparison</span>
          </button>

          <button
            onClick={() => setCurrentPage('portfolio')}
            className={`flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-xs font-semibold transition-all ${
              currentPage === 'portfolio'
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
            }`}
          >
            <Briefcase className="h-4 w-4 text-emerald-400" />
            <span>Portfolio AI</span>
          </button>

          <button
            onClick={() => setCurrentPage('market_replay')}
            className={`flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-xs font-semibold transition-all ${
              currentPage === 'market_replay'
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
            }`}
          >
            <History className="h-4 w-4 text-amber-400" />
            <span>Market Replay Library</span>
          </button>

          <button
            onClick={() => setCurrentPage('rejections')}
            className={`flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-xs font-semibold transition-all ${
              currentPage === 'rejections'
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
            }`}
          >
            <AlertOctagon className="h-4 w-4 text-red-400" />
            <span>Explain Rejections</span>
          </button>

          <button
            onClick={() => setCurrentPage('watchlist')}
            className={`flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-xs font-semibold transition-all ${
              currentPage === 'watchlist'
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                : 'text-gray-400 hover:bg-gray-800/50 hover:text-white'
            }`}
          >
            <BookmarkCheck className="h-4 w-4" />
            <span>Watchlist</span>
          </button>
        </nav>

        <div className="pt-6 border-t border-gray-800 text-[10px] text-gray-500 text-center">
          NSE Swing AI v4.0.0 • Professional Trading Platform
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Header */}
        <header className="flex h-16 items-center justify-between border-b border-gray-800 bg-[#0f1422] px-6">
          <div className="flex items-center space-x-4 lg:hidden">
            <Zap className="h-6 w-6 text-purple-500" />
            <span className="font-extrabold text-white text-base">NSE Swing AI</span>
          </div>

          <form onSubmit={handleHeaderSearchSubmit} className="relative w-72">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Quick Ticker Search (e.g. INFY, TCS)..."
              value={headerSearch}
              onChange={(e) => setHeaderSearch(e.target.value)}
              className="w-full rounded-xl bg-gray-900 border border-gray-800 py-2 pl-9 pr-4 text-xs text-white placeholder-gray-500 focus:border-purple-500 focus:outline-none"
            />
          </form>

          {/* Mobile Tab Switches */}
          <div className="flex items-center space-x-2 lg:hidden">
            <button
              onClick={() => setCurrentPage('dashboard')}
              className={`p-2 rounded-lg text-xs font-semibold ${currentPage === 'dashboard' ? 'bg-purple-600 text-white' : 'text-gray-400'}`}
            >
              Dashboard
            </button>
            <button
              onClick={() => setCurrentPage('scanner')}
              className={`p-2 rounded-lg text-xs font-semibold ${currentPage === 'scanner' ? 'bg-purple-600 text-white' : 'text-gray-400'}`}
            >
              Scanner
            </button>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          {currentPage === 'dashboard' && (
            <Dashboard
              onSelectStock={navigateToStock}
              onNavigateScanner={() => setCurrentPage('scanner')}
            />
          )}

          {currentPage === 'scanner' && (
            <Scanner onSelectStock={navigateToStock} />
          )}

          {currentPage === 'stock_detail' && (
            <StockDetail
              symbol={selectedSymbol}
              onBack={() => setCurrentPage('scanner')}
            />
          )}

          {currentPage === 'sectors' && (
            <SectorDashboard />
          )}

          {currentPage === 'compare' && (
            <StockComparisonPage />
          )}

          {currentPage === 'portfolio' && (
            <PortfolioPage />
          )}

          {currentPage === 'market_replay' && (
            <MarketReplayPage />
          )}

          {currentPage === 'rejections' && (
            <RejectionsPage />
          )}

          {currentPage === 'watchlist' && (
            <WatchlistPage onSelectStock={navigateToStock} />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
