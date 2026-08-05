import React, { useEffect, useRef } from 'react';
import { createChart, CandlestickSeries, HistogramSeries, LineSeries, ColorType, LineStyle } from 'lightweight-charts';

interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  ema20?: number;
  ema50?: number;
  ema150?: number;
  ema200?: number;
}

interface StockChartProps {
  candles: CandleData[];
  breakoutLevel?: number;
  stopLoss?: number;
  target1?: number;
  target2?: number;
  height?: number;
}

export const StockChart: React.FC<StockChartProps> = ({
  candles,
  breakoutLevel,
  stopLoss,
  target1,
  target2,
  height = 450
}) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!chartContainerRef.current || candles.length === 0) return;

    const chartContainer = chartContainerRef.current;
    chartContainer.innerHTML = '';

    const chart = createChart(chartContainer, {
      width: chartContainer.clientWidth,
      height: height,
      layout: {
        background: { type: ColorType.Solid, color: '#111827' },
        textColor: '#9CA3AF',
      },
      grid: {
        vertLines: { color: 'rgba(255, 255, 255, 0.04)' },
        horzLines: { color: 'rgba(255, 255, 255, 0.04)' },
      },
      crosshair: {
        mode: 1,
      },
      rightPriceScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
      },
      timeScale: {
        borderColor: 'rgba(255, 255, 255, 0.1)',
        timeVisible: true,
      },
    });

    // 1. Candlestick Series
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#10B981',
      downColor: '#EF4444',
      borderVisible: false,
      wickUpColor: '#10B981',
      wickDownColor: '#EF4444',
    });

    const seenTimes = new Set<string>();
    const uniqueCandles = candles.filter(c => {
      const t = String(c.time).slice(0, 10);
      if (!t || seenTimes.has(t)) return false;
      seenTimes.add(t);
      return true;
    });

    const formattedCandles = uniqueCandles.map(c => ({
      time: String(c.time).slice(0, 10),
      open: Number(c.open),
      high: Number(c.high),
      low: Number(c.low),
      close: Number(c.close),
    }));
    candleSeries.setData(formattedCandles);

    // 2. Volume Series (Histogram)
    const volumeSeries = chart.addSeries(HistogramSeries, {
      color: '#3B82F6',
      priceScaleId: '',
      priceFormat: { type: 'volume' },
    });

    chart.priceScale('').applyOptions({
      scaleMargins: {
        top: 0.8,
        bottom: 0,
      },
    });

    const formattedVolume = uniqueCandles.map(c => ({
      time: String(c.time).slice(0, 10),
      value: Number(c.volume),
      color: c.close >= c.open ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)',
    }));
    volumeSeries.setData(formattedVolume);

    // 3. Moving Averages Line Series
    if (uniqueCandles.length > 0 && uniqueCandles[0].ema20 !== undefined) {
      const ema20Series = chart.addSeries(LineSeries, { color: '#3B82F6', lineWidth: 1, title: 'EMA 20' });
      ema20Series.setData(uniqueCandles.map(c => ({ time: String(c.time).slice(0, 10), value: Number(c.ema20 || c.close) })));
    }
    if (uniqueCandles.length > 0 && uniqueCandles[0].ema50 !== undefined) {
      const ema50Series = chart.addSeries(LineSeries, { color: '#F59E0B', lineWidth: 1, title: 'EMA 50' });
      ema50Series.setData(uniqueCandles.map(c => ({ time: String(c.time).slice(0, 10), value: Number(c.ema50 || c.close) })));
    }
    if (uniqueCandles.length > 0 && uniqueCandles[0].ema200 !== undefined) {
      const ema200Series = chart.addSeries(LineSeries, { color: '#EC4899', lineWidth: 1, title: 'EMA 200' });
      ema200Series.setData(uniqueCandles.map(c => ({ time: String(c.time).slice(0, 10), value: Number(c.ema200 || c.close) })));
    }

    // 4. Setup Price Line Overlays (Breakout, Stop Loss, Target 1, Target 2)
    if (breakoutLevel && breakoutLevel > 0) {
      candleSeries.createPriceLine({
        price: breakoutLevel,
        color: '#10B981',
        lineWidth: 2,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: 'Breakout Level',
      });
    }

    if (stopLoss && stopLoss > 0) {
      candleSeries.createPriceLine({
        price: stopLoss,
        color: '#EF4444',
        lineWidth: 2,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: 'Stop Loss',
      });
    }

    if (target1 && target1 > 0) {
      candleSeries.createPriceLine({
        price: target1,
        color: '#8B5CF6',
        lineWidth: 2,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: 'Target 1',
      });
    }

    if (target2 && target2 > 0) {
      candleSeries.createPriceLine({
        price: target2,
        color: '#06B6D4',
        lineWidth: 2,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: 'Target 2',
      });
    }

    chart.timeScale().fitContent();

    const handleResize = () => {
      chart.applyOptions({ width: chartContainer.clientWidth });
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [candles, breakoutLevel, stopLoss, target1, target2, height]);

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-gray-800 bg-gray-900 p-2 shadow-2xl">
      <div className="mb-2 flex items-center justify-between px-2 text-xs text-gray-400">
        <div className="flex items-center space-x-4">
          <span className="flex items-center"><span className="mr-1.5 h-2.5 w-2.5 rounded-full bg-blue-500"></span>EMA 20</span>
          <span className="flex items-center"><span className="mr-1.5 h-2.5 w-2.5 rounded-full bg-amber-500"></span>EMA 50</span>
          <span className="flex items-center"><span className="mr-1.5 h-2.5 w-2.5 rounded-full bg-pink-500"></span>EMA 200</span>
        </div>
        {breakoutLevel && (
          <div className="flex items-center space-x-3 font-semibold">
            <span className="text-emerald-400">Breakout: ₹{breakoutLevel.toFixed(2)}</span>
            {stopLoss && <span className="text-red-400">SL: ₹{stopLoss.toFixed(2)}</span>}
            {target1 && <span className="text-purple-400">T1: ₹{target1.toFixed(2)}</span>}
          </div>
        )}
      </div>
      <div ref={chartContainerRef} className="w-full" />
    </div>
  );
};
