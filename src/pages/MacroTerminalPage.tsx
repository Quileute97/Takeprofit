import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Chart, { type Plugin } from 'chart.js/auto';
import {
  ASSET_CONFIGS,
  MACRO_REGIME_ZONES,
  buildInitialTimeframes,
  computePearsonCorrelation,
  enrichMacroSeries,
  type AssetDriverState,
  type AssetId,
  type CycleFilterId,
  type EnrichedMacroBarPoint,
  type MacroBarPoint,
  type TimeframeId,
} from '../data/macroTerminalData';

const HARDCODED_TWELVEDATA_API_KEY = '5049b6a29a4d492b8517a4c8f3d13a5c';

type TdSymbol = 'GBP/USD' | 'EUR/USD' | 'XAU/USD';
type PillState = { state: 'idle' | 'ok' | 'warn'; text: string };
type SpotChartStyle = 'candles' | 'area';
type Chart3Mode = 'mispricing' | 'correlation';

interface OverlayVisibility {
  spot: boolean;
  fairValueBand: boolean;
  movingAverages: boolean;
  primarySpread: boolean;
  secondarySpread: boolean;
  macroAnnotations: boolean;
}

function getSignalBadge(deviation: number, threshold: number) {
  if (deviation >= threshold) {
    return {
      text: 'BULLISH',
      cls: 'bg-[#00e676]/15 text-[#00e676] border border-[#00e676]/40',
    };
  }
  if (deviation <= -threshold) {
    return {
      text: 'BEARISH',
      cls: 'bg-[#ff5252]/15 text-[#ff5252] border border-[#ff5252]/40',
    };
  }
  return {
    text: 'NEUTRAL',
    cls: 'bg-slate-800 text-slate-300 border border-slate-700',
  };
}

function formatSpot(assetId: AssetId, val: number): string {
  if (assetId === 'xauusd') {
    return `$${val.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return val.toFixed(ASSET_CONFIGS[assetId].decimals);
}

function formatGap(assetId: AssetId, deviation: number): string {
  const sign = deviation >= 0 ? '+' : '';
  if (assetId === 'xauusd') {
    return `${sign}$${deviation.toFixed(1)}`;
  }
  return `${sign}${Math.round(deviation)} pips`;
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

const ASSET_TAB_THEMES: Record<
  AssetId,
  {
    accent: string;
    softBg: string;
    border: string;
    headerTint: string;
    glow: string;
    tdSymbol: TdSymbol;
    driverTag: string;
    driverLabel: string;
    formulas: { title: string; code: string }[];
  }
> = {
  gbpusd: {
    accent: '#00e5ff',
    softBg: 'rgba(0, 229, 255, 0.14)',
    border: 'rgba(0, 229, 255, 0.45)',
    headerTint: 'radial-gradient(65% 130% at 0% 0%, rgba(0, 229, 255, 0.14), transparent 72%)',
    glow: '0 0 28px -6px rgba(0, 229, 255, 0.45)',
    tdSymbol: 'GBP/USD',
    driverTag: 'UK2Y - US2Y',
    driverLabel: '2Y Spread: ',
    formulas: [
      { title: 'GBP/USD 2Y Yield Spread', code: 'TVC:GB02Y - TVC:US02Y' },
      { title: 'SONIA vs SOFR Futures', code: 'CME:SR31! - ICE:SO31!' },
      { title: 'UK 2Y Gilt Yield', code: 'TVC:GB02Y' },
      { title: 'US 2Y Treasury Yield', code: 'TVC:US02Y' },
    ],
  },
  eurusd: {
    accent: '#b388ff',
    softBg: 'rgba(179, 136, 255, 0.16)',
    border: 'rgba(179, 136, 255, 0.48)',
    headerTint: 'radial-gradient(65% 130% at 0% 0%, rgba(179, 136, 255, 0.16), transparent 72%)',
    glow: '0 0 28px -6px rgba(179, 136, 255, 0.48)',
    tdSymbol: 'EUR/USD',
    driverTag: 'DE2Y - US2Y',
    driverLabel: '2Y Spread: ',
    formulas: [
      { title: 'EUR/USD 2Y Yield Spread', code: 'TVC:DE02Y - TVC:US02Y' },
      { title: 'Euribor vs SOFR Futures', code: 'CME:SR31! - ICE:ER1!' },
      { title: 'Germany 2Y Bund Yield', code: 'TVC:DE02Y' },
      { title: 'US 2Y Treasury Yield', code: 'TVC:US02Y' },
    ],
  },
  xauusd: {
    accent: '#f5b82e',
    softBg: 'rgba(245, 184, 46, 0.16)',
    border: 'rgba(245, 184, 46, 0.5)',
    headerTint: 'radial-gradient(65% 130% at 0% 0%, rgba(245, 184, 46, 0.16), transparent 72%)',
    glow: '0 0 28px -6px rgba(245, 184, 46, 0.45)',
    tdSymbol: 'XAU/USD',
    driverTag: 'US10Y TIPS & DXY',
    driverLabel: 'Real Yield TIPS: ',
    formulas: [
      { title: 'US 10Y Real Yield (TIPS)', code: 'FRED:DFII10' },
      { title: 'US Dollar Index (DXY)', code: 'TVC:DXY' },
      { title: 'Spot Gold (XAU/USD)', code: 'OANDA:XAUUSD' },
      { title: 'US 10Y Nominal Treasury', code: 'TVC:US10Y' },
    ],
  },
};

export const MacroTerminalPage: React.FC = () => {
  // Per-asset simulator states
  const [assetStates, setAssetStates] = useState<Record<AssetId, AssetDriverState>>(() => ({
    gbpusd: { ...ASSET_CONFIGS.gbpusd.defaults },
    eurusd: { ...ASSET_CONFIGS.eurusd.defaults },
    xauusd: { ...ASSET_CONFIGS.xauusd.defaults },
  }));

  // Multi-timeframe series storage (H4, D1, W1, M1, Q1)
  const [seriesStore, setSeriesStore] = useState<
    Record<AssetId, Record<TimeframeId, MacroBarPoint[]>>
  >(() => buildInitialTimeframes());

  const [activeAssetId, setActiveAssetId] = useState<AssetId>('gbpusd');
  const [activeTimeframe, setActiveTimeframe] = useState<TimeframeId>('M1');
  const [activeCycle, setActiveCycle] = useState<CycleFilterId>('all');
  const [spotChartStyle, setSpotChartStyle] = useState<SpotChartStyle>('candles');
  const [chart3Mode, setChart3Mode] = useState<Chart3Mode>('mispricing');
  const [expandedChart, setExpandedChart] = useState(false);
  const [showDataTable, setShowDataTable] = useState(false);

  // Fine-grained viewport zoom range [startPct, endPct] within active cycle slice
  const [zoomWindow, setZoomWindow] = useState<[number, number]>([0, 100]);

  // Rich Chart 1 Overlay Toggles
  const [overlays, setOverlays] = useState<OverlayVisibility>({
    spot: true,
    fairValueBand: true,
    movingAverages: true,
    primarySpread: true,
    secondarySpread: true,
    macroAnnotations: true,
  });

  // Hover bar index synced across HUD & charts (null => defaults to latest bar)
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const hoverIdxRef = useRef<number | null>(null);

  // Live Twelve Data OHLC Sync state
  const [ohlcSyncLoading, setOhlcSyncLoading] = useState(false);
  const [syncedOhlcBadges, setSyncedOhlcBadges] = useState<Record<string, number>>({});
  const ohlcCacheRef = useRef<Set<string>>(new Set());

  // Toast notification
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 3000);
  }, []);

  // Tick flash tracker
  const [tickFlash, setTickFlash] = useState<
    Partial<Record<AssetId, { dir: 'up' | 'down'; seq: number }>>
  >({});

  // Twelve Data Realtime Engine State (Hardcoded API Key & Auto-Connect)
  const [connStatus, setConnStatus] = useState<{
    type: 'offline' | 'rest' | 'live';
    text: string;
  }>({ type: 'rest', text: 'Đang đồng bộ Twelve Data...' });
  const [lastTickTime, setLastTickTime] = useState('--:--:--');
  const [symbolPills, setSymbolPills] = useState<Record<TdSymbol, PillState>>({
    'GBP/USD': { state: 'idle', text: 'GBP: Chờ' },
    'EUR/USD': { state: 'idle', text: 'EUR: Chờ' },
    'XAU/USD': { state: 'idle', text: 'XAU: Chờ' },
  });

  const isConnectedRef = useRef(false);
  const wsRef = useRef<WebSocket | null>(null);
  const restTimerRef = useRef<number | null>(null);

  // Append D1 Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [modalDate, setModalDate] = useState('2026-12-14');
  const [modalD1, setModalD1] = useState(0);
  const [modalD2, setModalD2] = useState(0);
  const [modalD3, setModalD3] = useState(0);
  const [modalD4, setModalD4] = useState(0);
  const [modalOpenPrice, setModalOpenPrice] = useState(0);
  const [modalHighPrice, setModalHighPrice] = useState(0);
  const [modalLowPrice, setModalLowPrice] = useState(0);
  const [modalSpot, setModalSpot] = useState(0);

  // Chart Canvas & Instance Refs (3 synchronized panels)
  const canvas1Ref = useRef<HTMLCanvasElement | null>(null);
  const canvas2Ref = useRef<HTMLCanvasElement | null>(null);
  const canvas3Ref = useRef<HTMLCanvasElement | null>(null);
  const chart1Ref = useRef<Chart | null>(null);
  const chart2Ref = useRef<Chart | null>(null);
  const chart3Ref = useRef<Chart | null>(null);

  const cfg = ASSET_CONFIGS[activeAssetId];
  const currentSt = assetStates[activeAssetId];
  const currentComputed = useMemo(() => cfg.compute(currentSt), [cfg, currentSt]);
  const currentSignal = getSignalBadge(currentComputed.deviation, cfg.threshold);

  // Synchronize latest bar in active series with live simulator & realtime feed
  const enrichedFullSeries = useMemo<EnrichedMacroBarPoint[]>(() => {
    const baseArr = seriesStore[activeAssetId][activeTimeframe];
    if (!baseArr || baseArr.length === 0) return [];
    const copy = baseArr.slice();
    const last = { ...copy[copy.length - 1] };
    last.spot = currentSt.spot;
    last.high = Math.max(last.high, currentSt.spot);
    last.low = Math.min(last.low, currentSt.spot);
    last.d1 = currentSt.d1;
    last.d2 = currentSt.d2;
    last.d3 = currentSt.d3;
    last.d4 = currentSt.d4;
    last.primary = Number(currentComputed.primaryVal.toFixed(2));
    last.secondary =
      activeAssetId === 'xauusd'
        ? Number(currentSt.d2.toFixed(2))
        : Number(currentComputed.secondaryVal.toFixed(2));
    last.isCurrent = true;
    copy[copy.length - 1] = last;
    return enrichMacroSeries(activeAssetId, copy, currentSt);
  }, [activeAssetId, activeTimeframe, currentComputed, currentSt, seriesStore]);

  // Apply cycle preset filter
  const cycleFilteredSlice = useMemo<EnrichedMacroBarPoint[]>(() => {
    if (activeCycle === 'covid_qe') {
      const f = enrichedFullSeries.filter((d) => d.year === 2020 || d.year === 2021);
      return f.length >= 4 ? f : enrichedFullSeries;
    }
    if (activeCycle === 'tightening') {
      const f = enrichedFullSeries.filter((d) => d.year === 2022 || d.year === 2023);
      return f.length >= 4 ? f : enrichedFullSeries;
    }
    if (activeCycle === 'pivot2024') {
      const f = enrichedFullSeries.filter((d) => d.year === 2024);
      return f.length >= 4 ? f : enrichedFullSeries;
    }
    if (activeCycle === 'recent2y') {
      const f = enrichedFullSeries.filter((d) => d.year === 2025 || d.year === 2026);
      return f.length >= 4 ? f : enrichedFullSeries;
    }
    if (activeCycle === 'last60') {
      return enrichedFullSeries.slice(-60);
    }
    if (activeCycle === 'last30') {
      return enrichedFullSeries.slice(-30);
    }
    return enrichedFullSeries;
  }, [activeCycle, enrichedFullSeries]);

  // Apply fine-grained viewport zoom [startPct, endPct]
  const chartDataSlice = useMemo<EnrichedMacroBarPoint[]>(() => {
    const total = cycleFilteredSlice.length;
    if (total <= 6) return cycleFilteredSlice;
    const [sPct, ePct] = zoomWindow;
    if (sPct <= 0 && ePct >= 100) return cycleFilteredSlice;
    const startIdx = Math.max(0, Math.min(total - 5, Math.floor((sPct / 100) * total)));
    const endIdx = Math.max(startIdx + 5, Math.min(total, Math.ceil((ePct / 100) * total)));
    return cycleFilteredSlice.slice(startIdx, endIdx);
  }, [cycleFilteredSlice, zoomWindow]);

  // Reset hover index when visible slice length changes
  useEffect(() => {
    hoverIdxRef.current = null;
    setHoverIdx(null);
  }, [activeAssetId, activeTimeframe, activeCycle, zoomWindow]);

  // Active inspected bar for the top TradingView-style HUD
  const inspectedBar = useMemo<EnrichedMacroBarPoint | null>(() => {
    if (chartDataSlice.length === 0) return null;
    if (hoverIdx !== null && hoverIdx >= 0 && hoverIdx < chartDataSlice.length) {
      return chartDataSlice[hoverIdx];
    }
    return chartDataSlice[chartDataSlice.length - 1];
  }, [chartDataSlice, hoverIdx]);

  // Quantitative summary stats for the active visible viewport
  const viewportStats = useMemo(() => {
    if (chartDataSlice.length === 0) {
      return {
        high: 0,
        highDate: '',
        low: 0,
        lowDate: '',
        avgRange: 0,
        spreadMin: 0,
        spreadMax: 0,
        maxPosGap: 0,
        maxNegGap: 0,
        pearsonR: 0,
        extremeRatio: 0,
      };
    }
    let high = -Infinity;
    let highDate = '';
    let low = Infinity;
    let lowDate = '';
    let sumRange = 0;
    let spreadMin = Infinity;
    let spreadMax = -Infinity;
    let maxPosGap = -Infinity;
    let maxNegGap = Infinity;
    let extremeCount = 0;

    chartDataSlice.forEach((b) => {
      if (b.high > high) {
        high = b.high;
        highDate = b.date;
      }
      if (b.low < low) {
        low = b.low;
        lowDate = b.date;
      }
      sumRange += b.barRange;
      if (b.primary < spreadMin) spreadMin = b.primary;
      if (b.primary > spreadMax) spreadMax = b.primary;
      if (b.deviation > maxPosGap) maxPosGap = b.deviation;
      if (b.deviation < maxNegGap) maxNegGap = b.deviation;
      if (Math.abs(b.deviation) >= cfg.threshold) extremeCount++;
    });

    const pearsonR = computePearsonCorrelation(
      chartDataSlice.map((b) => b.spot),
      chartDataSlice.map((b) => b.primary)
    );

    return {
      high,
      highDate,
      low,
      lowDate,
      avgRange: Number((sumRange / chartDataSlice.length).toFixed(activeAssetId === 'xauusd' ? 1 : 0)),
      spreadMin,
      spreadMax,
      maxPosGap,
      maxNegGap,
      pearsonR,
      extremeRatio: Math.round((extremeCount / chartDataSlice.length) * 100),
    };
  }, [activeAssetId, cfg.threshold, chartDataSlice]);

  // Fetch REAL OHLC candles from Twelve Data /time_series and merge into seriesStore
  const syncLiveTwelveDataOhlc = useCallback(
    async (targetAsset: AssetId, targetTf: TimeframeId, silent = false) => {
      if (targetTf === 'Q1') {
        if (!silent) {
          showToast('Khung Q1 Quý được tổng hợp chuẩn xác từ chuỗi 84 tháng M1 (2020–2026).');
        }
        return;
      }
      const cacheKey = `${targetAsset}:${targetTf}`;
      const intervalMap: Record<Exclude<TimeframeId, 'Q1'>, { interval: string; size: number }> = {
        H4: { interval: '4h', size: 120 },
        D1: { interval: '1day', size: 120 },
        W1: { interval: '1week', size: 100 },
        M1: { interval: '1month', size: 84 },
      };
      const spec = intervalMap[targetTf];
      const targetCfg = ASSET_CONFIGS[targetAsset];

      setOhlcSyncLoading(true);
      try {
        const url = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(
          targetCfg.tdSymbol
        )}&interval=${spec.interval}&outputsize=${spec.size}&apikey=${encodeURIComponent(
          HARDCODED_TWELVEDATA_API_KEY
        )}`;
        const resp = await fetch(url);
        const data = await resp.json();

        if (!data || !Array.isArray(data.values) || data.values.length === 0) {
          if (!silent) {
            showToast(
              data?.message
                ? `Twelve Data OHLC: ${data.message}`
                : 'Tạm chạm giới hạn 8 credits/phút của Twelve Data, vui lòng thử lại sau ít giây.'
            );
          }
          return;
        }

        // Twelve Data returns newest first -> reverse to chronological order
        const rawCandles = [...data.values].reverse();
        const parsedCandles = rawCandles
          .map((v: { datetime: string; open: string; high: string; low: string; close: string }) => ({
            datetime: String(v.datetime),
            open: Number(parseFloat(v.open).toFixed(targetCfg.decimals)),
            high: Number(parseFloat(v.high).toFixed(targetCfg.decimals)),
            low: Number(parseFloat(v.low).toFixed(targetCfg.decimals)),
            close: Number(parseFloat(v.close).toFixed(targetCfg.decimals)),
          }))
          .filter(
            (c) =>
              !Number.isNaN(c.open) &&
              !Number.isNaN(c.high) &&
              !Number.isNaN(c.low) &&
              !Number.isNaN(c.close)
          );

        if (parsedCandles.length === 0) return;

        setSeriesStore((prev) => {
          const existing = prev[targetAsset][targetTf].slice();
          const mergeCount = Math.min(existing.length, parsedCandles.length);
          const startOffset = existing.length - mergeCount;

          for (let i = 0; i < mergeCount; i++) {
            const barIdx = startOffset + i;
            const c = parsedCandles[parsedCandles.length - mergeCount + i];
            const oldBar = existing[barIdx];

            let nextLabel = oldBar.label;
            let nextDate = oldBar.date;
            if (targetTf === 'H4') {
              nextDate = c.datetime.slice(0, 16);
              const dtPart = c.datetime.slice(5, 10).split('-');
              const hrPart = c.datetime.slice(11, 13);
              if (dtPart.length === 2) {
                nextLabel = `${dtPart[1]}/${dtPart[0]} ${hrPart}h`;
              }
            } else if (targetTf === 'D1') {
              nextDate = c.datetime.slice(0, 10);
              const parts = nextDate.split('-');
              if (parts.length === 3) nextLabel = `${parts[2]}/${parts[1]}`;
            }

            existing[barIdx] = {
              ...oldBar,
              date: nextDate,
              label: nextLabel,
              open: c.open,
              high: c.high,
              low: c.low,
              spot: c.close,
              isLiveOhlc: true,
            };
          }

          return {
            ...prev,
            [targetAsset]: {
              ...prev[targetAsset],
              [targetTf]: existing,
            },
          };
        });

        // Sync latest spot price as well
        const latestClose = parsedCandles[parsedCandles.length - 1].close;
        setAssetStates((prev) => ({
          ...prev,
          [targetAsset]: {
            ...prev[targetAsset],
            spot: latestClose,
          },
        }));

        ohlcCacheRef.current.add(cacheKey);
        setSyncedOhlcBadges((prev) => ({
          ...prev,
          [cacheKey]: parsedCandles.length,
        }));

        if (!silent) {
          showToast(
            `Đã nạp ${parsedCandles.length} nến OHLC thực (${targetTf}) của ${targetCfg.name} từ Twelve Data!`
          );
        }
      } catch {
        if (!silent) {
          showToast('Lỗi kết nối khi tải chuỗi nến OHLC từ Twelve Data.');
        }
      } finally {
        setOhlcSyncLoading(false);
      }
    },
    [showToast]
  );

  // Auto-fetch real OHLC once when user switches to H4 or D1 if not yet cached
  useEffect(() => {
    if (activeTimeframe !== 'H4' && activeTimeframe !== 'D1') return;
    const cacheKey = `${activeAssetId}:${activeTimeframe}`;
    if (ohlcCacheRef.current.has(cacheKey)) return;
    const timer = window.setTimeout(() => {
      if (!ohlcCacheRef.current.has(cacheKey)) {
        syncLiveTwelveDataOhlc(activeAssetId, activeTimeframe, true);
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [activeAssetId, activeTimeframe, syncLiveTwelveDataOhlc]);

  // Render / Update 3 Synchronized Institutional Chart.js Panels
  useEffect(() => {
    if (!canvas1Ref.current || !canvas2Ref.current || !canvas3Ref.current) return;
    if (chartDataSlice.length === 0) return;

    chart1Ref.current?.destroy();
    chart1Ref.current = null;
    chart2Ref.current?.destroy();
    chart2Ref.current = null;
    chart3Ref.current?.destroy();
    chart3Ref.current = null;

    const labels = chartDataSlice.map((d) => d.label);
    const spotArr = chartDataSlice.map((d) => d.spot);
    const highArr = chartDataSlice.map((d) => d.high);
    const lowArr = chartDataSlice.map((d) => d.low);
    const fvArr = chartDataSlice.map((d) => d.fairValue);
    const fvUpperArr = chartDataSlice.map((d) => d.fvUpper);
    const fvLowerArr = chartDataSlice.map((d) => d.fvLower);
    const ema20Arr = chartDataSlice.map((d) => d.ema20);
    const sma50Arr = chartDataSlice.map((d) => d.sma50);
    const primaryArr = chartDataSlice.map((d) => d.primary);
    const secondaryArr = chartDataSlice.map((d) => d.secondary);

    // Compute clean yLeft bounds so OHLC wicks & Fair Value Bands never clip
    const priceCandidates: number[] = [];
    if (overlays.spot) {
      if (spotChartStyle === 'candles') {
        priceCandidates.push(...highArr, ...lowArr);
      } else {
        priceCandidates.push(...spotArr);
      }
    }
    if (overlays.fairValueBand) {
      priceCandidates.push(...fvUpperArr, ...fvLowerArr);
    }
    if (overlays.movingAverages) {
      priceCandidates.push(...ema20Arr, ...sma50Arr);
    }
    const minPriceRaw =
      priceCandidates.length > 0 ? Math.min(...priceCandidates) : Math.min(...lowArr);
    const maxPriceRaw =
      priceCandidates.length > 0 ? Math.max(...priceCandidates) : Math.max(...highArr);
    const pricePad = Math.max(
      activeAssetId === 'xauusd' ? 18 : 0.0025,
      (maxPriceRaw - minPriceRaw) * 0.09
    );

    // Find Highest High & Lowest Low indices in visible slice
    let hhIdx = 0;
    let llIdx = 0;
    chartDataSlice.forEach((b, idx) => {
      if (b.high > chartDataSlice[hhIdx].high) hhIdx = idx;
      if (b.low < chartDataSlice[llIdx].low) llIdx = idx;
    });

    // Shared hover sync callback across all 3 charts
    const handleHoverIndex = (idx: number | null) => {
      if (hoverIdxRef.current !== idx) {
        hoverIdxRef.current = idx;
        setHoverIdx(idx);
        // Trigger lightweight redraw on sibling canvases so vertical crosshair tracks smoothly
        chart1Ref.current?.draw();
        chart2Ref.current?.draw();
        chart3Ref.current?.draw();
      }
    };

    // Plugin 1: Macro Regime Background Shading (before datasets)
    const regimeZonesPlugin: Plugin = {
      id: 'macroRegimeZones',
      beforeDatasetsDraw(chart) {
        if (!overlays.macroAnnotations) return;
        const { ctx, chartArea, scales } = chart;
        const xScale = scales.x;
        if (!xScale || !chartArea) return;

        ctx.save();
        MACRO_REGIME_ZONES.forEach((zone) => {
          let firstIdx = -1;
          let lastIdx = -1;
          chartDataSlice.forEach((bar, i) => {
            const ym = bar.date.slice(0, 7);
            if (ym >= zone.startYearMonth && ym <= zone.endYearMonth) {
              if (firstIdx === -1) firstIdx = i;
              lastIdx = i;
            }
          });
          if (firstIdx === -1 || lastIdx === -1 || lastIdx <= firstIdx) return;

          const x1 = Math.max(chartArea.left, xScale.getPixelForValue(firstIdx));
          const x2 = Math.min(chartArea.right, xScale.getPixelForValue(lastIdx));
          if (x2 - x1 < 28) return;

          ctx.fillStyle = zone.fillColor;
          ctx.fillRect(x1, chartArea.top, x2 - x1, chartArea.bottom - chartArea.top);

          ctx.strokeStyle = zone.borderColor;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x1, chartArea.top);
          ctx.lineTo(x2, chartArea.top);
          ctx.stroke();

          if (x2 - x1 >= 78) {
            ctx.font = '600 9.5px "JetBrains Mono", monospace';
            ctx.fillStyle = 'rgba(203, 213, 225, 0.72)';
            ctx.textAlign = 'left';
            ctx.fillText(zone.shortLabel, x1 + 5, chartArea.top + 13);
          }
        });
        ctx.restore();
      },
    };

    // Plugin 2: Crisp Japanese Candlesticks + Event Pins + HH/LL + Live Price Lines + Crosshair
    const institutionalCanvasPlugin: Plugin = {
      id: 'institutionalCanvasLayer',
      afterDatasetsDraw(chart) {
        const { ctx, chartArea, scales } = chart;
        const xScale = scales.x;
        const yLeft = scales.yLeft;
        if (!xScale || !yLeft || !chartArea) return;

        const count = chartDataSlice.length;
        const plotWidth = chartArea.right - chartArea.left;
        const stepPx = count > 1 ? plotWidth / count : 16;
        const bodyWidth = Math.max(2.5, Math.min(13, stepPx * 0.62));

        // A. Draw OHLC Candlesticks if 'candles' mode & Spot overlay enabled
        if (overlays.spot && spotChartStyle === 'candles') {
          ctx.save();
          // Clip strictly inside chartArea
          ctx.beginPath();
          ctx.rect(
            chartArea.left,
            chartArea.top,
            chartArea.right - chartArea.left,
            chartArea.bottom - chartArea.top
          );
          ctx.clip();

          chartDataSlice.forEach((bar, i) => {
            const cx = xScale.getPixelForValue(i);
            if (cx < chartArea.left - 10 || cx > chartArea.right + 10) return;

            const yOpen = yLeft.getPixelForValue(bar.open);
            const yClose = yLeft.getPixelForValue(bar.spot);
            const yHigh = yLeft.getPixelForValue(bar.high);
            const yLow = yLeft.getPixelForValue(bar.low);

            const isBull = bar.spot >= bar.open;
            const wickColor = isBull ? '#00e676' : '#ff5252';
            const fillColor = isBull
              ? 'rgba(0, 230, 118, 0.88)'
              : 'rgba(255, 82, 82, 0.88)';

            // High-Low Wick
            ctx.strokeStyle = wickColor;
            ctx.lineWidth = count > 140 ? 1 : 1.35;
            ctx.beginPath();
            ctx.moveTo(cx, yHigh);
            ctx.lineTo(cx, yLow);
            ctx.stroke();

            // Open-Close Body
            const topY = Math.min(yOpen, yClose);
            const rawBodyH = Math.abs(yClose - yOpen);
            const bodyH = Math.max(1.8, rawBodyH);

            ctx.fillStyle = fillColor;
            ctx.fillRect(cx - bodyWidth / 2, topY, bodyWidth, bodyH);

            if (bodyWidth >= 4.5) {
              ctx.strokeStyle = isBull ? '#34d399' : '#fb7185';
              ctx.lineWidth = 0.8;
              ctx.strokeRect(cx - bodyWidth / 2, topY, bodyWidth, bodyH);
            }

            // Highlight active live last candle
            if (bar.isCurrent) {
              ctx.strokeStyle = '#ffffff';
              ctx.lineWidth = 1.4;
              ctx.strokeRect(cx - bodyWidth / 2 - 1, topY - 1, bodyWidth + 2, bodyH + 2);
            }
          });
          ctx.restore();
        }

        // B. Horizontal Reference Lines for Current Spot & Current Fair Value + Right-Edge Tags
        const lastBar = chartDataSlice[count - 1];
        if (lastBar) {
          ctx.save();
          const drawPriceLevel = (
            priceVal: number,
            tagText: string,
            bgHex: string,
            textHex: string,
            dash: number[]
          ) => {
            const yPx = yLeft.getPixelForValue(priceVal);
            if (yPx < chartArea.top || yPx > chartArea.bottom) return;

            ctx.strokeStyle = bgHex;
            ctx.lineWidth = 1;
            ctx.setLineDash(dash);
            ctx.beginPath();
            ctx.moveTo(chartArea.left, yPx);
            ctx.lineTo(chartArea.right, yPx);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.font = '700 9.5px "JetBrains Mono", monospace';
            const padX = 5;
            const tw = ctx.measureText(tagText).width + padX * 2;
            const th = 16;
            const bx = chartArea.left + 6;
            const by = Math.max(chartArea.top + 4, Math.min(chartArea.bottom - th - 2, yPx - th / 2));

            ctx.fillStyle = 'rgba(11, 14, 20, 0.92)';
            roundRectPath(ctx, bx, by, tw, th, 4);
            ctx.fill();
            ctx.strokeStyle = bgHex;
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.fillStyle = textHex;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(tagText, bx + padX, by + th / 2 + 0.5);
          };

          if (overlays.fairValueBand) {
            drawPriceLevel(
              lastBar.fairValue,
              `FV ${formatSpot(activeAssetId, lastBar.fairValue)}`,
              'rgba(250, 204, 21, 0.65)',
              '#fde047',
              [3, 4]
            );
          }
          if (overlays.spot) {
            drawPriceLevel(
              lastBar.spot,
              `SPOT ${formatSpot(activeAssetId, lastBar.spot)}`,
              'rgba(0, 229, 255, 0.7)',
              '#00e5ff',
              [2, 3]
            );
          }
          ctx.restore();
        }

        // C. Macro Event Vertical Pins & Highest High (HH) / Lowest Low (LL) Callouts
        if (overlays.macroAnnotations) {
          ctx.save();
          let lastLabelRightPx = -999;
          let rowToggle = 0;

          chartDataSlice.forEach((bar, i) => {
            if (!bar.eventTag) return;
            const cx = xScale.getPixelForValue(i);
            if (cx < chartArea.left + 8 || cx > chartArea.right - 8) return;

            const toneColors: Record<string, { stroke: string; text: string }> = {
              cyan: { stroke: 'rgba(0, 229, 255, 0.55)', text: '#67e8f9' },
              amber: { stroke: 'rgba(251, 191, 36, 0.6)', text: '#fcd34d' },
              rose: { stroke: 'rgba(255, 82, 82, 0.6)', text: '#fda4af' },
              emerald: { stroke: 'rgba(0, 230, 118, 0.6)', text: '#6ee7b7' },
              purple: { stroke: 'rgba(179, 136, 255, 0.65)', text: '#d8b4fe' },
            };
            const palette = toneColors[bar.eventTone || 'cyan'];

            ctx.strokeStyle = palette.stroke;
            ctx.lineWidth = 1;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(cx, chartArea.top + 18);
            ctx.lineTo(cx, chartArea.bottom);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.font = '700 9px "JetBrains Mono", monospace';
            const labelTxt = bar.eventTag;
            const w = ctx.measureText(labelTxt).width + 10;
            const h = 15;
            if (cx - w / 2 < lastLabelRightPx + 6) {
              rowToggle = (rowToggle + 1) % 3;
            } else {
              rowToggle = 0;
            }
            const bx = Math.max(
              chartArea.left + 2,
              Math.min(chartArea.right - w - 2, cx - w / 2)
            );
            const by = chartArea.top + 19 + rowToggle * 17;
            lastLabelRightPx = bx + w;

            ctx.fillStyle = 'rgba(11, 14, 20, 0.92)';
            roundRectPath(ctx, bx, by, w, h, 4);
            ctx.fill();
            ctx.strokeStyle = palette.stroke;
            ctx.lineWidth = 1;
            ctx.stroke();

            ctx.fillStyle = palette.text;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(labelTxt, bx + 5, by + h / 2 + 0.5);
          });

          // Swing High (HH) & Swing Low (LL) Callouts
          if (overlays.spot && count >= 5) {
            const drawExtremePin = (idx: number, isHigh: boolean) => {
              const b = chartDataSlice[idx];
              const price = isHigh ? b.high : b.low;
              const cx = xScale.getPixelForValue(idx);
              const cy = yLeft.getPixelForValue(price);
              if (cx < chartArea.left || cx > chartArea.right) return;

              const txt = `${isHigh ? 'ĐỈNH' : 'ĐÁY'} ${formatSpot(activeAssetId, price)}`;
              ctx.font = '700 9.5px "JetBrains Mono", monospace';
              const w = ctx.measureText(txt).width + 10;
              const h = 15;
              const bx = Math.max(
                chartArea.left + 4,
                Math.min(chartArea.right - w - 4, cx - w / 2)
              );
              const by = isHigh
                ? Math.max(chartArea.top + 4, cy - h - 6)
                : Math.min(chartArea.bottom - h - 4, cy + 6);

              ctx.fillStyle = isHigh ? 'rgba(0, 230, 118, 0.18)' : 'rgba(255, 82, 82, 0.18)';
              roundRectPath(ctx, bx, by, w, h, 4);
              ctx.fill();
              ctx.strokeStyle = isHigh ? 'rgba(0, 230, 118, 0.7)' : 'rgba(255, 82, 82, 0.7)';
              ctx.lineWidth = 1;
              ctx.stroke();

              ctx.fillStyle = isHigh ? '#6ee7b7' : '#fda4af';
              ctx.textAlign = 'left';
              ctx.textBaseline = 'middle';
              ctx.fillText(txt, bx + 5, by + h / 2 + 0.5);
            };
            drawExtremePin(hhIdx, true);
            if (llIdx !== hhIdx) drawExtremePin(llIdx, false);
          }
          ctx.restore();
        }

        // D. Synchronized Vertical & Horizontal Crosshair Guide
        const activeIdx = hoverIdxRef.current;
        if (activeIdx !== null && activeIdx >= 0 && activeIdx < count) {
          const b = chartDataSlice[activeIdx];
          const cx = xScale.getPixelForValue(activeIdx);
          const cy = yLeft.getPixelForValue(b.spot);
          if (cx >= chartArea.left && cx <= chartArea.right) {
            ctx.save();
            ctx.strokeStyle = 'rgba(226, 232, 240, 0.42)';
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(cx, chartArea.top);
            ctx.lineTo(cx, chartArea.bottom);
            if (cy >= chartArea.top && cy <= chartArea.bottom) {
              ctx.moveTo(chartArea.left, cy);
              ctx.lineTo(chartArea.right, cy);
            }
            ctx.stroke();
            ctx.setLineDash([]);

            if (cy >= chartArea.top && cy <= chartArea.bottom) {
              ctx.fillStyle = '#00e5ff';
              ctx.beginPath();
              ctx.arc(cx, cy, 4, 0, Math.PI * 2);
              ctx.fill();
              ctx.strokeStyle = '#0b0e14';
              ctx.lineWidth = 1.5;
              ctx.stroke();
            }
            ctx.restore();
          }
        }
      },
    };

    // Shared vertical crosshair plugin for Chart 2 & Chart 3
    const subChartCrosshairPlugin: Plugin = {
      id: 'subChartCrosshair',
      afterDatasetsDraw(chart) {
        const activeIdx = hoverIdxRef.current;
        if (activeIdx === null || activeIdx < 0 || activeIdx >= chartDataSlice.length) return;
        const { ctx, chartArea, scales } = chart;
        const xScale = scales.x;
        if (!xScale || !chartArea) return;
        const cx = xScale.getPixelForValue(activeIdx);
        if (cx < chartArea.left || cx > chartArea.right) return;

        ctx.save();
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.38)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(cx, chartArea.top);
        ctx.lineTo(cx, chartArea.bottom);
        ctx.stroke();
        ctx.restore();
      },
    };

    // -------------------------------------------------------------------------
    // CHART 1: MAIN INSTITUTIONAL MULTI-AXIS OHLC + FAIR VALUE BAND + SPREAD
    // -------------------------------------------------------------------------
    const ctx1 = canvas1Ref.current.getContext('2d');
    if (ctx1) {
      const grad = ctx1.createLinearGradient(0, 0, 0, expandedChart ? 560 : 420);
      grad.addColorStop(0, 'rgba(0, 229, 255, 0.22)');
      grad.addColorStop(1, 'rgba(0, 229, 255, 0.0)');

      chart1Ref.current = new Chart(ctx1, {
        type: 'line',
        plugins: [regimeZonesPlugin, institutionalCanvasPlugin],
        data: {
          labels,
          datasets: [
            // 0: Spot Line / Area (transparent stroke in candle mode so tooltips/hover still snap accurately)
            {
              label: cfg.labels.series0,
              data: spotArr,
              borderColor:
                spotChartStyle === 'candles' ? 'rgba(0, 229, 255, 0.01)' : '#00e5ff',
              backgroundColor: spotChartStyle === 'candles' ? 'transparent' : grad,
              borderWidth: spotChartStyle === 'candles' ? 0.5 : 2.3,
              pointRadius:
                spotChartStyle === 'candles'
                  ? 0
                  : chartDataSlice.map((d) =>
                      d.isCurrent ? 5 : chartDataSlice.length > 60 ? 0 : 2
                    ),
              pointBackgroundColor: '#ffffff',
              tension: 0.2,
              yAxisID: 'yLeft',
              fill: spotChartStyle === 'area',
              hidden: !overlays.spot,
              order: 2,
            },
            // 1: Fair Value Upper Equilibrium Band (+Threshold)
            {
              label: `Biên trên Fair Value (+${cfg.threshold} ${cfg.unitLabel})`,
              data: fvUpperArr,
              borderColor: 'rgba(250, 204, 21, 0.22)',
              borderWidth: 1,
              borderDash: [2, 3],
              pointRadius: 0,
              tension: 0.25,
              yAxisID: 'yLeft',
              fill: false,
              hidden: !overlays.fairValueBand,
              order: 6,
            },
            // 2: Fair Value Lower Equilibrium Band (-Threshold, fills to dataset 1)
            {
              label: `Biên dưới Fair Value (-${cfg.threshold} ${cfg.unitLabel})`,
              data: fvLowerArr,
              borderColor: 'rgba(250, 204, 21, 0.22)',
              backgroundColor: 'rgba(250, 204, 21, 0.075)',
              borderWidth: 1,
              borderDash: [2, 3],
              pointRadius: 0,
              tension: 0.25,
              yAxisID: 'yLeft',
              fill: '-1',
              hidden: !overlays.fairValueBand,
              order: 6,
            },
            // 3: Model Fair Value Center Curve
            {
              label: 'Fair Value Định lượng (FV)',
              data: fvArr,
              borderColor: '#facc15',
              borderWidth: 1.9,
              borderDash: [6, 3],
              pointRadius: 0,
              tension: 0.25,
              yAxisID: 'yLeft',
              fill: false,
              hidden: !overlays.fairValueBand,
              order: 3,
            },
            // 4: EMA 20
            {
              label: 'EMA 20 (Xu hướng ngắn)',
              data: ema20Arr,
              borderColor: '#fb923c',
              borderWidth: 1.5,
              pointRadius: 0,
              tension: 0.25,
              yAxisID: 'yLeft',
              fill: false,
              hidden: !overlays.movingAverages,
              order: 4,
            },
            // 5: SMA 50
            {
              label: 'SMA 50 (Xu hướng trung hạn)',
              data: sma50Arr,
              borderColor: '#f472b6',
              borderDash: [4, 3],
              borderWidth: 1.4,
              pointRadius: 0,
              tension: 0.25,
              yAxisID: 'yLeft',
              fill: false,
              hidden: !overlays.movingAverages,
              order: 5,
            },
            // 6: Primary Yield Spread (yRight)
            {
              label: cfg.labels.series1,
              data: primaryArr,
              borderColor: '#00e676',
              borderWidth: 2.1,
              pointRadius: chartDataSlice.map((d) => (d.isCurrent ? 4.5 : 0)),
              pointBackgroundColor: '#ffffff',
              tension: 0.25,
              yAxisID: 'yRight',
              hidden: !overlays.primarySpread,
              order: 1,
            },
            // 7: Secondary Futures / Breakeven Spread (yRight)
            {
              label: cfg.labels.series2,
              data: secondaryArr,
              borderColor: '#b388ff',
              borderDash: [5, 4],
              borderWidth: 1.6,
              pointRadius: 0,
              tension: 0.25,
              yAxisID: 'yRight',
              hidden: !overlays.secondarySpread,
              order: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          interaction: { mode: 'index', intersect: false },
          onHover: (_event, elements) => {
            if (elements && elements.length > 0) {
              handleHoverIndex(elements[0].index);
            }
          },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: 'rgba(11, 14, 20, 0.96)',
              titleColor: '#f8fafc',
              bodyColor: '#e2e8f0',
              footerColor: '#fde047',
              borderColor: '#334155',
              borderWidth: 1,
              padding: 11,
              titleFont: { family: 'JetBrains Mono', size: 12, weight: 'bold' },
              bodyFont: { family: 'JetBrains Mono', size: 11 },
              footerFont: { family: 'JetBrains Mono', size: 10.5 },
              filter: (item) => item.datasetIndex !== 1 && item.datasetIndex !== 2,
              callbacks: {
                title: (items) => {
                  const pt = chartDataSlice[items[0].dataIndex];
                  if (!pt) return '';
                  const tag = pt.isLiveOhlc ? ' • Twelve Data OHLC' : '';
                  return `${pt.date} (${activeTimeframe}${tag})`;
                },
                beforeBody: (items) => {
                  const pt = chartDataSlice[items[0].dataIndex];
                  if (!pt) return [];
                  const sign = pt.changePct >= 0 ? '+' : '';
                  return [
                    `O: ${formatSpot(activeAssetId, pt.open)}   H: ${formatSpot(activeAssetId, pt.high)}`,
                    `L: ${formatSpot(activeAssetId, pt.low)}   C: ${formatSpot(activeAssetId, pt.spot)} (${sign}${pt.changePct}%)`,
                    `Biên độ nến: ${pt.barRange} ${cfg.unitLabel} | Z-Score: ${pt.zScore >= 0 ? '+' : ''}${pt.zScore}σ`,
                  ];
                },
                label: (ctx) => {
                  const pt = chartDataSlice[ctx.dataIndex];
                  const val = ctx.parsed.y ?? 0;
                  if (ctx.datasetIndex === 0) {
                    return ` Đóng cửa ${cfg.name}: ${formatSpot(activeAssetId, val)}`;
                  }
                  if (ctx.datasetIndex === 3) {
                    return ` Fair Value: ${formatSpot(activeAssetId, val)} (Gap: ${formatGap(
                      activeAssetId,
                      pt.deviation
                    )})`;
                  }
                  if (ctx.datasetIndex === 4 || ctx.datasetIndex === 5) {
                    return ` ${ctx.dataset.label}: ${formatSpot(activeAssetId, val)}`;
                  }
                  const sign = val >= 0 ? '+' : '';
                  return ` ${ctx.dataset.label}: ${sign}${val.toFixed(2)}% (${sign}${Math.round(
                    val * 100
                  )} bps)`;
                },
                footer: (items) => {
                  const pt = chartDataSlice[items[0].dataIndex];
                  if (!pt?.eventTag) return '';
                  return `★ ${pt.eventTag}: ${pt.eventDetail || ''}`;
                },
              },
            },
          },
          scales: {
            x: {
              grid: { color: 'rgba(42, 46, 57, 0.45)' },
              ticks: {
                color: '#94a3b8',
                maxTicksLimit: expandedChart ? 18 : 13,
                font: { family: 'JetBrains Mono', size: 10.5 },
              },
            },
            yLeft: {
              type: 'linear',
              position: 'left',
              min: Number((minPriceRaw - pricePad).toFixed(cfg.decimals)),
              max: Number((maxPriceRaw + pricePad).toFixed(cfg.decimals)),
              grid: { color: 'rgba(42, 46, 57, 0.45)' },
              ticks: {
                color: '#00e5ff',
                maxTicksLimit: 9,
                font: { family: 'JetBrains Mono', size: 10.5 },
                callback: (v) =>
                  activeAssetId === 'xauusd'
                    ? `$${Number(v).toLocaleString('en-US', { maximumFractionDigits: 0 })}`
                    : Number(v).toFixed(cfg.decimals === 5 ? 4 : 3),
              },
            },
            yRight: {
              type: 'linear',
              position: 'right',
              reverse: cfg.labels.yRightInverted,
              grid: { drawOnChartArea: false },
              ticks: {
                color: '#00e676',
                maxTicksLimit: 8,
                font: { family: 'JetBrains Mono', size: 10.5 },
                callback: (v) => `${Number(v) >= 0 ? '+' : ''}${Number(v).toFixed(2)}%`,
              },
            },
          },
        },
      });
    }

    // -------------------------------------------------------------------------
    // CHART 2: 4-STATE SPREAD MOMENTUM HISTOGRAM + SMA 20 + BOLLINGER (±1.5σ)
    // -------------------------------------------------------------------------
    const ctx2 = canvas2Ref.current.getContext('2d');
    if (ctx2) {
      const spSmaArr = chartDataSlice.map((d) => d.spreadSma20);
      const spUpperArr = chartDataSlice.map((d) => d.spreadUpper);
      const spLowerArr = chartDataSlice.map((d) => d.spreadLower);

      const barColors = chartDataSlice.map((d) => {
        const isBullRegime =
          activeAssetId === 'xauusd'
            ? d.primary <= d.spreadSma20
            : d.primary >= d.spreadSma20;
        const isExpandingBull =
          activeAssetId === 'xauusd' ? d.spreadDelta <= 0 : d.spreadDelta >= 0;

        if (isBullRegime) {
          return isExpandingBull
            ? 'rgba(0, 230, 118, 0.85)' // Strong bullish momentum expansion
            : 'rgba(52, 211, 153, 0.42)'; // Bullish but consolidating
        }
        return !isExpandingBull
          ? 'rgba(255, 82, 82, 0.85)' // Strong bearish pressure expansion
          : 'rgba(251, 113, 133, 0.42)'; // Bearish pressure easing (early reversal watch)
      });

      chart2Ref.current = new Chart(ctx2, {
        type: 'bar',
        plugins: [subChartCrosshairPlugin],
        data: {
          labels,
          datasets: [
            {
              type: 'line',
              label: 'Bollinger Spread (+1.5σ)',
              data: spUpperArr,
              borderColor: 'rgba(255, 183, 77, 0.35)',
              borderDash: [2, 3],
              borderWidth: 1,
              pointRadius: 0,
              tension: 0.3,
              fill: false,
              order: 1,
            },
            {
              type: 'line',
              label: 'Bollinger Spread (-1.5σ)',
              data: spLowerArr,
              borderColor: 'rgba(255, 183, 77, 0.35)',
              backgroundColor: 'rgba(255, 183, 77, 0.06)',
              borderDash: [2, 3],
              borderWidth: 1,
              pointRadius: 0,
              tension: 0.3,
              fill: '-1',
              order: 1,
            },
            {
              type: 'line',
              label: 'Spread SMA 20',
              data: spSmaArr,
              borderColor: '#ffb74d',
              borderWidth: 2,
              pointRadius: 0,
              tension: 0.3,
              order: 1,
            },
            {
              type: 'line',
              label: cfg.labels.series2,
              data: secondaryArr,
              borderColor: '#b388ff',
              borderDash: [4, 4],
              borderWidth: 1.6,
              pointRadius: 0,
              tension: 0.3,
              order: 2,
            },
            {
              type: 'bar',
              label: cfg.labels.series1,
              data: primaryArr,
              backgroundColor: barColors,
              borderRadius: 2,
              order: 3,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          interaction: { mode: 'index', intersect: false },
          onHover: (_event, elements) => {
            if (elements && elements.length > 0) {
              handleHoverIndex(elements[0].index);
            }
          },
          plugins: {
            legend: {
              position: 'top',
              labels: {
                color: '#cbd5e1',
                font: { family: 'Inter', size: 10.5 },
                boxWidth: 10,
                usePointStyle: true,
                filter: (item) => (item.datasetIndex ?? 0) >= 2,
              },
            },
            tooltip: {
              backgroundColor: 'rgba(11, 14, 20, 0.95)',
              borderColor: '#334155',
              borderWidth: 1,
              titleFont: { family: 'JetBrains Mono', size: 11 },
              bodyFont: { family: 'JetBrains Mono', size: 10.5 },
              callbacks: {
                title: (items) => {
                  const pt = chartDataSlice[items[0].dataIndex];
                  return pt ? `${pt.date} • Xung lực Spread` : '';
                },
                afterBody: (items) => {
                  const pt = chartDataSlice[items[0].dataIndex];
                  if (!pt) return '';
                  const dBps = Math.round(pt.spreadDelta * 100);
                  return `Biến thiên kỳ này: ${dBps >= 0 ? '+' : ''}${dBps} bps | BB(±1.5σ): [${pt.spreadLower.toFixed(
                    2
                  )}%, ${pt.spreadUpper.toFixed(2)}%]`;
                },
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: {
                color: '#94a3b8',
                maxTicksLimit: 13,
                font: { family: 'JetBrains Mono', size: 10 },
              },
            },
            y: {
              grid: { color: 'rgba(42, 46, 57, 0.45)' },
              ticks: {
                color: '#cbd5e1',
                maxTicksLimit: 6,
                font: { family: 'JetBrains Mono', size: 10 },
                callback: (v) => `${Number(v) >= 0 ? '+' : ''}${Number(v).toFixed(2)}%`,
              },
            },
          },
        },
      });
    }

    // -------------------------------------------------------------------------
    // CHART 3: QUANTITATIVE MISPRICING GAP + Z-SCORE (σ) OR ROLLING CORR + ATR
    // -------------------------------------------------------------------------
    const ctx3 = canvas3Ref.current.getContext('2d');
    if (ctx3) {
      if (chart3Mode === 'mispricing') {
        const devArr = chartDataSlice.map((d) => d.deviation);
        const zArr = chartDataSlice.map((d) => d.zScore);
        const posThreshArr = chartDataSlice.map(() => cfg.threshold);
        const negThreshArr = chartDataSlice.map(() => -cfg.threshold);

        chart3Ref.current = new Chart(ctx3, {
          type: 'bar',
          plugins: [subChartCrosshairPlugin],
          data: {
            labels,
            datasets: [
              {
                type: 'line',
                label: 'Z-Score Độ lệch (σ)',
                data: zArr,
                borderColor: '#f59e0b',
                borderWidth: 1.9,
                pointRadius: 0,
                tension: 0.28,
                yAxisID: 'yZ',
                order: 1,
              },
              {
                type: 'line',
                label: `Ngưỡng Định giá Thấp (+${cfg.threshold} ${cfg.unitLabel})`,
                data: posThreshArr,
                borderColor: 'rgba(0, 230, 118, 0.5)',
                borderDash: [4, 4],
                borderWidth: 1.1,
                pointRadius: 0,
                yAxisID: 'yGap',
                order: 2,
              },
              {
                type: 'line',
                label: `Ngưỡng Định giá Cao (-${cfg.threshold} ${cfg.unitLabel})`,
                data: negThreshArr,
                borderColor: 'rgba(255, 82, 82, 0.5)',
                borderDash: [4, 4],
                borderWidth: 1.1,
                pointRadius: 0,
                yAxisID: 'yGap',
                order: 2,
              },
              {
                type: 'bar',
                label: `Mispricing Gap (FV - Spot • ${cfg.unitLabel})`,
                data: devArr,
                backgroundColor: devArr.map((v) => {
                  if (v >= cfg.threshold) return 'rgba(0, 230, 118, 0.82)';
                  if (v <= -cfg.threshold) return 'rgba(255, 82, 82, 0.82)';
                  return v >= 0
                    ? 'rgba(56, 189, 248, 0.42)'
                    : 'rgba(148, 163, 184, 0.38)';
                }),
                borderRadius: 2,
                yAxisID: 'yGap',
                order: 3,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            interaction: { mode: 'index', intersect: false },
            onHover: (_event, elements) => {
              if (elements && elements.length > 0) {
                handleHoverIndex(elements[0].index);
              }
            },
            plugins: {
              legend: {
                position: 'top',
                labels: {
                  color: '#cbd5e1',
                  font: { family: 'Inter', size: 10.5 },
                  boxWidth: 10,
                  usePointStyle: true,
                  filter: (item) => item.datasetIndex === 0 || item.datasetIndex === 3,
                },
              },
              tooltip: {
                backgroundColor: 'rgba(11, 14, 20, 0.95)',
                borderColor: '#334155',
                borderWidth: 1,
                titleFont: { family: 'JetBrains Mono', size: 11 },
                bodyFont: { family: 'JetBrains Mono', size: 10.5 },
              },
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: {
                  color: '#94a3b8',
                  maxTicksLimit: 13,
                  font: { family: 'JetBrains Mono', size: 10 },
                },
              },
              yGap: {
                type: 'linear',
                position: 'left',
                grid: { color: 'rgba(42, 46, 57, 0.45)' },
                ticks: {
                  color: '#e2e8f0',
                  maxTicksLimit: 6,
                  font: { family: 'JetBrains Mono', size: 10 },
                  callback: (v) =>
                    activeAssetId === 'xauusd'
                      ? `${Number(v) >= 0 ? '+' : ''}$${Number(v).toFixed(0)}`
                      : `${Number(v) >= 0 ? '+' : ''}${Number(v).toFixed(0)}p`,
                },
              },
              yZ: {
                type: 'linear',
                position: 'right',
                suggestedMin: -2.5,
                suggestedMax: 2.5,
                grid: { drawOnChartArea: false },
                ticks: {
                  color: '#f59e0b',
                  maxTicksLimit: 5,
                  font: { family: 'JetBrains Mono', size: 10 },
                  callback: (v) => `${Number(v) >= 0 ? '+' : ''}${Number(v).toFixed(1)}σ`,
                },
              },
            },
          },
        });
      } else {
        const corrArr = chartDataSlice.map((d) => d.rollingCorr);
        const rangeArr = chartDataSlice.map((d) => d.barRange);

        chart3Ref.current = new Chart(ctx3, {
          type: 'bar',
          plugins: [subChartCrosshairPlugin],
          data: {
            labels,
            datasets: [
              {
                type: 'line',
                label: 'Tương quan Trượt r(16) (Spot vs Spread)',
                data: corrArr,
                borderColor: '#00e5ff',
                backgroundColor: 'rgba(0, 229, 255, 0.1)',
                borderWidth: 2,
                pointRadius: 0,
                tension: 0.3,
                fill: true,
                yAxisID: 'yCorr',
                order: 1,
              },
              {
                type: 'bar',
                label: `Biên độ Dao động Nến (High - Low • ${cfg.unitLabel})`,
                data: rangeArr,
                backgroundColor: 'rgba(179, 136, 255, 0.42)',
                borderRadius: 2,
                yAxisID: 'yAtr',
                order: 2,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            interaction: { mode: 'index', intersect: false },
            onHover: (_event, elements) => {
              if (elements && elements.length > 0) {
                handleHoverIndex(elements[0].index);
              }
            },
            plugins: {
              legend: {
                position: 'top',
                labels: {
                  color: '#cbd5e1',
                  font: { family: 'Inter', size: 10.5 },
                  boxWidth: 10,
                  usePointStyle: true,
                },
              },
              tooltip: {
                backgroundColor: 'rgba(11, 14, 20, 0.95)',
                borderColor: '#334155',
                borderWidth: 1,
                titleFont: { family: 'JetBrains Mono', size: 11 },
                bodyFont: { family: 'JetBrains Mono', size: 10.5 },
              },
            },
            scales: {
              x: {
                grid: { display: false },
                ticks: {
                  color: '#94a3b8',
                  maxTicksLimit: 13,
                  font: { family: 'JetBrains Mono', size: 10 },
                },
              },
              yCorr: {
                type: 'linear',
                position: 'left',
                min: -1,
                max: 1,
                grid: { color: 'rgba(42, 46, 57, 0.45)' },
                ticks: {
                  color: '#00e5ff',
                  stepSize: 0.5,
                  font: { family: 'JetBrains Mono', size: 10 },
                  callback: (v) => `r=${Number(v).toFixed(1)}`,
                },
              },
              yAtr: {
                type: 'linear',
                position: 'right',
                grid: { drawOnChartArea: false },
                ticks: {
                  color: '#b388ff',
                  maxTicksLimit: 5,
                  font: { family: 'JetBrains Mono', size: 10 },
                  callback: (v) =>
                    activeAssetId === 'xauusd'
                      ? `$${Number(v).toFixed(0)}`
                      : `${Number(v).toFixed(0)}p`,
                },
              },
            },
          },
        });
      }
    }

    return () => {
      chart1Ref.current?.destroy();
      chart1Ref.current = null;
      chart2Ref.current?.destroy();
      chart2Ref.current = null;
      chart3Ref.current?.destroy();
      chart3Ref.current = null;
    };
  }, [
    activeAssetId,
    activeTimeframe,
    cfg,
    chart3Mode,
    chartDataSlice,
    expandedChart,
    overlays,
    spotChartStyle,
  ]);

  // Cleanup WebSocket & Polling on unmount
  useEffect(() => {
    return () => {
      isConnectedRef.current = false;
      if (restTimerRef.current) window.clearInterval(restTimerRef.current);
      if (wsRef.current) {
        try {
          wsRef.current.close();
        } catch {}
      }
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Handlers
  const updateDriver = (key: keyof AssetDriverState, value: number) => {
    if (Number.isNaN(value)) return;
    setAssetStates((prev) => ({
      ...prev,
      [activeAssetId]: {
        ...prev[activeAssetId],
        [key]: value,
      },
    }));
  };

  const resetCurrentAsset = () => {
    setAssetStates((prev) => ({
      ...prev,
      [activeAssetId]: { ...ASSET_CONFIGS[activeAssetId].defaults },
    }));
    showToast(`Đã đặt lại thông số ${cfg.name} về chốt phiên 11/12/2026`);
  };

  const handleSetTimeframe = (tf: TimeframeId) => {
    setActiveTimeframe(tf);
    setZoomWindow([0, 100]);
    if (
      (tf === 'D1' || tf === 'H4') &&
      (activeCycle === 'covid_qe' || activeCycle === 'tightening' || activeCycle === 'pivot2024')
    ) {
      setActiveCycle('all');
    }
  };

  const handleSetCycle = (cyc: CycleFilterId) => {
    setActiveCycle(cyc);
    setZoomWindow([0, 100]);
    if (
      (cyc === 'covid_qe' || cyc === 'tightening' || cyc === 'pivot2024') &&
      (activeTimeframe === 'D1' || activeTimeframe === 'H4')
    ) {
      setActiveTimeframe('W1');
    }
  };

  const toggleOverlay = (key: keyof OverlayVisibility) => {
    setOverlays((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // Viewport Zoom & Pan Controls
  const handleZoomStep = (dir: 'in' | 'out' | 'left' | 'right' | 'reset') => {
    setZoomWindow(([s, e]) => {
      if (dir === 'reset') return [0, 100];
      const span = e - s;
      if (dir === 'in') {
        const nextSpan = Math.max(15, span * 0.7);
        return [Math.max(0, e - nextSpan), e];
      }
      if (dir === 'out') {
        const nextSpan = Math.min(100, span * 1.35);
        const ns = Math.max(0, e - nextSpan);
        const ne = Math.min(100, ns + nextSpan);
        return [ns, ne];
      }
      const shift = Math.max(5, span * 0.25);
      if (dir === 'left') {
        const ns = Math.max(0, s - shift);
        return [ns, Math.min(100, ns + span)];
      }
      const ne = Math.min(100, e + shift);
      return [Math.max(0, ne - span), ne];
    });
  };

  // Realtime Engine
  const applyIncomingLivePrice = useCallback((symbol: string, rawPrice: string | number) => {
    const price = typeof rawPrice === 'number' ? rawPrice : parseFloat(rawPrice);
    if (Number.isNaN(price) || price <= 0) return;

    const nowStr = new Date().toLocaleTimeString('vi-VN', { hour12: false });
    setLastTickTime(nowStr);

    const map: Record<string, AssetId> = {
      'GBP/USD': 'gbpusd',
      'EUR/USD': 'eurusd',
      'XAU/USD': 'xauusd',
    };
    const targetId = map[symbol];
    if (!targetId) return;

    const targetCfg = ASSET_CONFIGS[targetId];
    const formattedPrice = Number(price.toFixed(targetCfg.decimals));

    setAssetStates((prev) => {
      const prevSpot = prev[targetId].spot;
      if (formattedPrice !== prevSpot) {
        const dir: 'up' | 'down' = formattedPrice > prevSpot ? 'up' : 'down';
        setTickFlash((f) => ({
          ...f,
          [targetId]: { dir, seq: (f[targetId]?.seq ?? 0) + 1 },
        }));
      }
      return {
        ...prev,
        [targetId]: {
          ...prev[targetId],
          spot: formattedPrice,
        },
      };
    });
  }, []);

  const fetchRestSnapshotsIndividually = useCallback(
    async (key: string) => {
      const symbols: TdSymbol[] = ['GBP/USD', 'EUR/USD', 'XAU/USD'];
      const shortNames: Record<TdSymbol, string> = {
        'GBP/USD': 'GBP',
        'EUR/USD': 'EUR',
        'XAU/USD': 'XAU',
      };

      const requests = symbols.map(async (sym) => {
        const url = `https://api.twelvedata.com/price?symbol=${encodeURIComponent(
          sym
        )}&apikey=${encodeURIComponent(key)}`;
        const resp = await fetch(url);
        const data = await resp.json();
        if (data && data.price) {
          return { sym, ok: true as const, price: data.price };
        }
        return {
          sym,
          ok: false as const,
          code: data?.code,
          message: data?.message || 'Gói Free không hỗ trợ',
        };
      });

      const results = await Promise.allSettled(requests);
      let successCount = 0;
      let authErrorMsg: string | null = null;
      const nextPills = {} as Record<TdSymbol, PillState>;

      results.forEach((res, idx) => {
        const sym = symbols[idx];
        const short = shortNames[sym];
        if (res.status === 'fulfilled' && res.value.ok) {
          successCount++;
          applyIncomingLivePrice(sym, res.value.price);
          nextPills[sym] = { state: 'ok', text: `${short}: Live` };
        } else {
          const reason =
            res.status === 'fulfilled' ? res.value : { code: 0, message: 'Lỗi mạng' };
          if (reason.code === 401) {
            authErrorMsg = reason.message || 'API Key không hợp lệ';
          }
          nextPills[sym] = { state: 'warn', text: `${short}: Giới hạn Free` };
        }
      });

      setSymbolPills(nextPills);
      return { successCount, authErrorMsg };
    },
    [applyIncomingLivePrice]
  );

  const disconnectRealtime = useCallback(
    (silent = false) => {
      isConnectedRef.current = false;
      if (restTimerRef.current) {
        window.clearInterval(restTimerRef.current);
        restTimerRef.current = null;
      }
      if (wsRef.current) {
        try {
          wsRef.current.close();
        } catch {}
        wsRef.current = null;
      }
      setSymbolPills({
        'GBP/USD': { state: 'idle', text: 'GBP: Tạm dừng' },
        'EUR/USD': { state: 'idle', text: 'EUR: Tạm dừng' },
        'XAU/USD': { state: 'idle', text: 'XAU: Tạm dừng' },
      });
      setConnStatus({ type: 'offline', text: 'Tạm dừng (Chốt 11/12/2026)' });
      if (!silent) {
        showToast('Đã tạm dừng kết nối Twelve Data Realtime');
      }
    },
    [showToast]
  );

  const connectRealtime = useCallback(
    async (silentToast = false) => {
      if (isConnectedRef.current) return;

      isConnectedRef.current = true;
      setConnStatus({ type: 'rest', text: 'Đang đồng bộ Twelve Data...' });

      const { successCount, authErrorMsg } = await fetchRestSnapshotsIndividually(
        HARDCODED_TWELVEDATA_API_KEY
      );

      if (!isConnectedRef.current) return;

      if (successCount === 0) {
        isConnectedRef.current = false;
        setConnStatus({
          type: 'offline',
          text: authErrorMsg ? 'Lỗi xác thực API (401)' : 'Tạm gián đoạn kết nối API',
        });
        if (!silentToast) {
          showToast(
            authErrorMsg
              ? `Lỗi API: ${authErrorMsg}`
              : 'Không lấy được dữ liệu từ Twelve Data.'
          );
        }
        return;
      }

      setConnStatus({ type: 'live', text: `Live Feed (${successCount}/3 mã)` });
      if (!silentToast) {
        showToast(`Đã đồng bộ trực tiếp ${successCount}/3 mã từ Twelve Data!`);
      }

      if (restTimerRef.current) window.clearInterval(restTimerRef.current);
      restTimerRef.current = window.setInterval(() => {
        if (isConnectedRef.current) {
          fetchRestSnapshotsIndividually(HARDCODED_TWELVEDATA_API_KEY);
        }
      }, 30000);

      try {
        const ws = new WebSocket(
          `wss://ws.twelvedata.com/v1/quotes/price?apikey=${encodeURIComponent(
            HARDCODED_TWELVEDATA_API_KEY
          )}`
        );
        wsRef.current = ws;

        ws.onopen = () => {
          if (!isConnectedRef.current) {
            ws.close();
            return;
          }
          setConnStatus({ type: 'live', text: 'WebSocket Live + REST 30s' });
          ws.send(
            JSON.stringify({
              action: 'subscribe',
              params: { symbols: 'GBP/USD,EUR/USD,XAU/USD' },
            })
          );
        };

        ws.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            if (msg.event === 'price' && msg.symbol && msg.price) {
              applyIncomingLivePrice(msg.symbol, msg.price);
            }
          } catch {}
        };

        ws.onerror = () => {
          if (isConnectedRef.current) {
            setConnStatus({
              type: 'rest',
              text: `REST Auto-Sync 30s (${successCount}/3 mã)`,
            });
          }
        };

        ws.onclose = () => {
          if (isConnectedRef.current) {
            setConnStatus({
              type: 'rest',
              text: `REST Auto-Sync 30s (${successCount}/3 mã)`,
            });
          }
        };
      } catch {
        setConnStatus({
          type: 'rest',
          text: `REST Auto-Sync 30s (${successCount}/3 mã)`,
        });
      }
    },
    [applyIncomingLivePrice, fetchRestSnapshotsIndividually, showToast]
  );

  const toggleRealtimeConnection = () => {
    if (isConnectedRef.current) {
      disconnectRealtime(false);
    } else {
      connectRealtime(false);
    }
  };

  const manualRefreshNow = async () => {
    const { successCount } = await fetchRestSnapshotsIndividually(
      HARDCODED_TWELVEDATA_API_KEY
    );
    if (successCount > 0) {
      showToast(`Đã cập nhật giá mới nhất cho ${successCount}/3 mã!`);
    }
  };

  // Auto-connect on mount (debounced 150ms for StrictMode)
  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      connectRealtime(true);
    }, 150);
    return () => {
      window.clearTimeout(initTimer);
    };
  }, [connectRealtime]);

  // Copy & Enriched OHLC + Fair Value CSV Export
  const copyFormula = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      showToast(`Đã sao chép: ${code}`);
    } catch {
      showToast(`Đã sao chép: ${code}`);
    }
  };

  const exportCurrentAssetCsv = () => {
    const rows = [cfg.csvHeader];
    enrichedFullSeries.forEach((pt) => {
      if (activeAssetId === 'xauusd') {
        rows.push(
          [
            pt.date,
            pt.open.toFixed(2),
            pt.high.toFixed(2),
            pt.low.toFixed(2),
            pt.spot.toFixed(2),
            pt.d1.toFixed(2),
            pt.d2.toFixed(2),
            pt.primary.toFixed(2),
            pt.d3.toFixed(2),
            pt.fairValue.toFixed(2),
            pt.deviation.toFixed(1),
          ].join(',')
        );
      } else {
        rows.push(
          [
            pt.date,
            pt.open.toFixed(cfg.decimals),
            pt.high.toFixed(cfg.decimals),
            pt.low.toFixed(cfg.decimals),
            pt.spot.toFixed(cfg.decimals),
            pt.d1.toFixed(2),
            pt.d2.toFixed(2),
            pt.primary.toFixed(2),
            pt.d3.toFixed(2),
            pt.d4.toFixed(2),
            pt.fairValue.toFixed(cfg.decimals),
            Math.round(pt.deviation),
          ].join(',')
        );
      }
    });

    const filename = `${cfg.csvFilename}_${activeTimeframe}.csv`;
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Đã xuất ${filename} (${enrichedFullSeries.length} dòng OHLC + Fair Value) cho cTrader!`);
  };

  // Append D1 Modal
  const openAppendModal = () => {
    const d1Series = seriesStore[activeAssetId].D1;
    const lastBar = d1Series[d1Series.length - 1];
    const dt = new Date(`${lastBar.date.slice(0, 10)}T00:00:00Z`);
    dt.setUTCDate(dt.getUTCDate() + 1);
    if (dt.getUTCDay() === 6) dt.setUTCDate(dt.getUTCDate() + 2);
    if (dt.getUTCDay() === 0) dt.setUTCDate(dt.getUTCDate() + 1);

    const pad = activeAssetId === 'xauusd' ? 14 : 0.0028;
    setModalDate(dt.toISOString().slice(0, 10));
    setModalD1(currentSt.d1);
    setModalD2(currentSt.d2);
    setModalD3(currentSt.d3);
    setModalD4(currentSt.d4);
    setModalOpenPrice(lastBar.spot);
    setModalHighPrice(Number((Math.max(lastBar.spot, currentSt.spot) + pad).toFixed(cfg.decimals)));
    setModalLowPrice(Number((Math.min(lastBar.spot, currentSt.spot) - pad).toFixed(cfg.decimals)));
    setModalSpot(currentSt.spot);
    setModalOpen(true);
  };

  const submitAppendD1Bar = () => {
    if (
      !modalDate ||
      Number.isNaN(modalD1) ||
      Number.isNaN(modalD2) ||
      Number.isNaN(modalD3) ||
      Number.isNaN(modalOpenPrice) ||
      Number.isNaN(modalHighPrice) ||
      Number.isNaN(modalLowPrice) ||
      Number.isNaN(modalSpot)
    ) {
      showToast('Vui lòng nhập đầy đủ thông số OHLC & Lợi suất hợp lệ!');
      return;
    }

    const parts = modalDate.split('-');
    const label = parts.length === 3 ? `${parts[2]}/${parts[1]}` : modalDate;
    const primary = Number((modalD1 - modalD2).toFixed(2));
    const d4Val = cfg.sliders.d4 ? modalD4 : 0;
    const secondary =
      activeAssetId === 'xauusd'
        ? Number(modalD2.toFixed(2))
        : Number((100 - modalD3 - (100 - d4Val)).toFixed(2));

    const cleanHigh = Math.max(modalHighPrice, modalOpenPrice, modalSpot);
    const cleanLow = Math.min(modalLowPrice, modalOpenPrice, modalSpot);

    const newBar: MacroBarPoint = {
      date: modalDate,
      label,
      year: parseInt(parts[0], 10) || 2026,
      open: modalOpenPrice,
      high: cleanHigh,
      low: cleanLow,
      spot: modalSpot,
      d1: modalD1,
      d2: modalD2,
      d3: modalD3,
      d4: d4Val,
      primary,
      secondary,
      isCurrent: true,
    };

    setSeriesStore((prev) => {
      const prevD1: MacroBarPoint[] = prev[activeAssetId].D1.map((pt) => ({
        ...pt,
        isCurrent: false,
      }));
      if (prevD1[prevD1.length - 1]?.date === modalDate) {
        prevD1[prevD1.length - 1] = newBar;
      } else {
        prevD1.push(newBar);
      }
      return {
        ...prev,
        [activeAssetId]: {
          ...prev[activeAssetId],
          D1: prevD1,
        },
      };
    });

    setAssetStates((prev) => ({
      ...prev,
      [activeAssetId]: {
        ...prev[activeAssetId],
        d1: modalD1,
        d2: modalD2,
        d3: modalD3,
        d4: d4Val,
        spot: modalSpot,
      },
    }));

    setModalOpen(false);
    setActiveTimeframe('D1');
    setActiveCycle('all');
    setZoomWindow([0, 100]);
    showToast(`Đã lưu nến OHLC D1 (${modalDate}) cho ${cfg.name}`);
  };

  const activeGapText = formatGap(activeAssetId, currentComputed.deviation);
  const activeOhlcSyncCount = syncedOhlcBadges[`${activeAssetId}:${activeTimeframe}`];

  const tfBadgeText =
    activeTimeframe === 'H4'
      ? `H4 (${chartDataSlice.length}/${enrichedFullSeries.length} NẾN 4H SWING)`
      : activeTimeframe === 'D1'
      ? `D1 (${chartDataSlice.length}/${enrichedFullSeries.length} PHIÊN NGÀY)`
      : activeTimeframe === 'W1'
      ? `W1 (${chartDataSlice.length}/${enrichedFullSeries.length} TUẦN • 2020–2026)`
      : activeTimeframe === 'M1'
      ? `M1 (${chartDataSlice.length}/${enrichedFullSeries.length} THÁNG • 2020–2026)`
      : `Q1 (${chartDataSlice.length}/${enrichedFullSeries.length} QUÝ • 2020–2026)`;

  const activeFlash = tickFlash[activeAssetId];
  const activeTheme = ASSET_TAB_THEMES[activeAssetId];
  const activeSignalBadge = getSignalBadge(currentComputed.deviation, cfg.threshold);
  const activePill = symbolPills[activeTheme.tdSymbol];

  return (
    <div className="macro-terminal-scope min-h-screen bg-[#0b0e14] pt-[72px] text-[#e2e8f0] antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 transition-all duration-300">
          <div
            className="flex items-center gap-2.5 rounded-xl border bg-[#181d2b] px-4 py-3 text-white shadow-2xl"
            style={{ borderColor: activeTheme.border }}
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: activeTheme.accent }}
            />
            <span className="font-mono text-xs font-medium sm:text-sm">{toastMsg}</span>
          </div>
        </div>
      )}

      {/* TOP TERMINAL HEADER BAR (Per-Asset Signature Theme) */}
      <div
        className="border-b bg-[#131722] transition-colors duration-300"
        style={{
          borderColor: activeTheme.border,
          backgroundImage: activeTheme.headerTint,
        }}
      >
        <div className="mx-auto max-w-[1440px] space-y-4 px-4 py-4 sm:px-6">
          {/* Row 1: Active Asset Title + Distinct Colored Asset Tabs */}
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors"
                style={{
                  borderColor: activeTheme.border,
                  backgroundColor: activeTheme.softBg,
                  color: activeTheme.accent,
                }}
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z"
                  />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="truncate text-sm font-bold tracking-wide text-white uppercase sm:text-base lg:text-lg">
                    <span style={{ color: activeTheme.accent }}>{cfg.name}</span> — MACRO &amp; RATE SPREAD TERMINAL
                  </h1>
                  <span
                    className="shrink-0 rounded border px-2 py-0.5 font-mono text-[11px] font-bold"
                    style={{
                      borderColor: activeTheme.border,
                      backgroundColor: activeTheme.softBg,
                      color: activeTheme.accent,
                    }}
                  >
                    {activeTheme.driverTag} • 5 TF H4–Q1
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-400">
                  Dedicated {cfg.name} workspace ({cfg.subTag}): OHLC Candlesticks, Fair Value Band, Z-Score &amp; Live Twelve Data
                </p>
              </div>
            </div>

            {/* Distinct Color-Coded Asset Switcher Tabs */}
            <div className="grid w-full shrink-0 grid-cols-3 gap-2 rounded-xl border border-[#2a2e39] bg-[#0b0e14] p-1.5 lg:w-auto">
              {(['gbpusd', 'eurusd', 'xauusd'] as AssetId[]).map((id) => {
                const c = ASSET_CONFIGS[id];
                const tTheme = ASSET_TAB_THEMES[id];
                const isAct = id === activeAssetId;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveAssetId(id)}
                    style={
                      isAct
                        ? {
                            backgroundColor: tTheme.softBg,
                            color: tTheme.accent,
                            borderColor: tTheme.border,
                            boxShadow: tTheme.glow,
                          }
                        : {
                            backgroundColor: 'rgba(255,255,255,0.02)',
                            color: '#94a3b8',
                            borderColor: `${tTheme.accent}28`,
                          }
                    }
                    className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border px-3 py-2 text-xs font-bold transition sm:flex-row sm:gap-2 sm:px-5 sm:text-sm"
                  >
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{
                        backgroundColor: tTheme.accent,
                        boxShadow: isAct ? `0 0 8px ${tTheme.accent}` : 'none',
                      }}
                    />
                    <span className="font-mono">{c.name}</span>
                    <span className="text-[10px] font-normal opacity-80">{c.subTag}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: Active-Asset-Only Twelve Data Realtime Feed Status Bar */}
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#2a2e39] bg-[#0b0e14] p-3 xl:flex-row xl:items-center">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <div className="flex shrink-0 items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    connStatus.type === 'live'
                      ? 'animate-pulse bg-[#00e676]'
                      : connStatus.type === 'rest'
                      ? 'bg-[#00e5ff]'
                      : 'bg-slate-500'
                  }`}
                />
                <span className="font-mono text-xs font-bold text-slate-200">
                  TWELVE DATA ({cfg.name}):
                </span>
              </div>

              <button
                type="button"
                onClick={manualRefreshNow}
                className="shrink-0 cursor-pointer rounded-lg border border-[#2a2e39] bg-[#131722] px-3 py-1.5 font-mono text-xs font-semibold text-slate-300 transition hover:text-white"
                style={{ borderColor: activeTheme.border }}
              >
                Refresh {cfg.name} Spot
              </button>

              <button
                type="button"
                disabled={ohlcSyncLoading || activeTimeframe === 'Q1'}
                onClick={() => syncLiveTwelveDataOhlc(activeAssetId, activeTimeframe, false)}
                style={{
                  borderColor: activeTheme.border,
                  backgroundColor: activeTheme.softBg,
                  color: activeTheme.accent,
                }}
                className="shrink-0 cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-45"
              >
                {ohlcSyncLoading
                  ? `Loading ${cfg.name} OHLC...`
                  : activeOhlcSyncCount
                  ? `✓ ${activeOhlcSyncCount} live ${activeTimeframe} bars (${cfg.name})`
                  : `Sync Live ${cfg.name} ${activeTimeframe}`}
              </button>

              <button
                type="button"
                onClick={toggleRealtimeConnection}
                className={`shrink-0 cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition ${
                  connStatus.type !== 'offline'
                    ? 'border-[#ff5252]/40 bg-[#ff5252]/15 text-[#ff5252] hover:bg-[#ff5252]/25'
                    : 'border-[#00e676]/40 bg-[#00e676]/20 text-[#00e676] hover:bg-[#00e676]/30'
                }`}
              >
                {connStatus.type !== 'offline' ? 'Pause Feed' : 'Reconnect'}
              </button>
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 font-mono text-[11px] xl:justify-end">
              {/* ONLY the currently selected asset's feed status pill */}
              <span
                className="rounded border px-2.5 py-0.5 font-bold"
                style={{
                  borderColor: activeTheme.border,
                  backgroundColor: activeTheme.softBg,
                  color: activeTheme.accent,
                }}
              >
                {activePill.text}
              </span>

              <span
                className={`rounded-md border px-2.5 py-1 font-semibold ${
                  connStatus.type === 'live'
                    ? 'border-[#00e676]/30 bg-[#00e676]/15 text-[#00e676]'
                    : connStatus.type === 'rest'
                    ? 'border-[#00e5ff]/30 bg-[#00e5ff]/15 text-[#00e5ff]'
                    : 'border-slate-700 bg-slate-800 text-slate-300'
                }`}
              >
                {connStatus.text}
              </span>

              <span className="text-slate-400">
                Tick: <strong className="num text-slate-200">{lastTickTime}</strong>
              </span>
            </div>
          </div>

          {/* Row 3: Active-Asset-Only Focused Executive Strip (ONLY selected tab info) */}
          <div
            className="grid grid-cols-2 items-center gap-3 rounded-xl border-2 bg-[#0b0e14] p-4 sm:grid-cols-4"
            style={{ borderColor: activeTheme.border }}
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-base font-extrabold text-white">{cfg.name}</span>
                <span
                  className="rounded px-2 py-0.5 font-mono text-[10px] font-bold"
                  style={{
                    backgroundColor: activeTheme.softBg,
                    color: activeTheme.accent,
                  }}
                >
                  {activeTheme.driverTag}
                </span>
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span
                  key={activeFlash ? `${activeAssetId}-${activeFlash.seq}` : activeAssetId}
                  className={`num rounded px-1 font-mono text-xl font-extrabold text-white ${
                    activeFlash ? (activeFlash.dir === 'up' ? 'tick-up' : 'tick-down') : ''
                  }`}
                >
                  {formatSpot(activeAssetId, currentSt.spot)}
                </span>
              </div>
            </div>

            <div>
              <span className="block font-mono text-[11px] text-slate-400">Model Fair Value</span>
              <strong
                className="num mt-0.5 block font-mono text-lg font-extrabold"
                style={{ color: activeTheme.accent }}
              >
                {formatSpot(activeAssetId, currentComputed.fairValue)}
              </strong>
            </div>

            <div>
              <span className="block font-mono text-[11px] text-slate-400">
                {activeTheme.driverLabel}
              </span>
              <strong
                className="num mt-0.5 block font-mono text-lg font-extrabold"
                style={{ color: activeTheme.accent }}
              >
                {currentComputed.radarDriver}
              </strong>
            </div>

            <div className="flex flex-col items-start sm:items-end">
              <span className="block font-mono text-[11px] text-slate-400">Mispricing Signal</span>
              <div className="mt-1 flex items-center gap-2">
                <span
                  className={`num font-mono text-sm font-bold ${
                    currentComputed.deviation >= cfg.threshold
                      ? 'text-[#00e676]'
                      : currentComputed.deviation <= -cfg.threshold
                      ? 'text-[#ff5252]'
                      : 'text-slate-300'
                  }`}
                >
                  {activeGapText}
                </span>
                <span className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${activeSignalBadge.cls}`}>
                  {activeSignalBadge.text}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MAIN 12-COLUMN RESPONSIVE GRID */}
      <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN (4 COLS -> 3 COLS IN EXPANDED FOCUS MODE): LIVE YIELD SIMULATOR */}
          <aside
            className={`space-y-4 rounded-2xl border border-[#2a2e39] bg-[#131722] p-5 ${
              expandedChart ? 'lg:col-span-3' : 'lg:col-span-4'
            }`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#2a2e39] pb-3">
              <div className="min-w-0">
                <h2 className="truncate text-sm font-bold text-white sm:text-base">
                  {cfg.labels.simTitle}
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Kéo thanh trượt hoặc nhập số để kiểm tra độ lệch Fair Value
                </p>
              </div>
              <button
                type="button"
                onClick={resetCurrentAsset}
                className="shrink-0 cursor-pointer rounded-lg border border-[#2a2e39] bg-[#0b0e14] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#00e5ff] transition hover:bg-[#1c2233]"
              >
                Reset 11/12/26
              </button>
            </div>

            {/* BLOCK 1: BOND YIELDS */}
            <div className="space-y-3 rounded-xl border border-[#2a2e39] bg-[#0b0e14] p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                  {cfg.labels.block1Title}
                </span>
                <span className="num rounded bg-[#00e5ff]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#00e5ff]">
                  {currentComputed.primarySub.replace(/[()]/g, '')}
                </span>
              </div>

              {/* Driver 1 */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-medium text-[#00e5ff]">
                    {cfg.sliders.d1.label}
                  </label>
                  <input
                    type="number"
                    step={cfg.sliders.d1.step}
                    value={currentSt.d1}
                    onChange={(e) => updateDriver('d1', parseFloat(e.target.value))}
                    className="num w-24 rounded border border-[#2a2e39] bg-[#131722] px-2 py-1 text-right font-mono text-xs font-bold text-[#00e5ff] focus:border-[#00e5ff] focus:outline-none"
                  />
                </div>
                <input
                  type="range"
                  min={cfg.sliders.d1.min}
                  max={cfg.sliders.d1.max}
                  step={cfg.sliders.d1.step}
                  value={currentSt.d1}
                  onChange={(e) => updateDriver('d1', parseFloat(e.target.value))}
                  className="terminal-range"
                />
              </div>

              {/* Driver 2 */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-medium text-[#b388ff]">
                    {cfg.sliders.d2.label}
                  </label>
                  <input
                    type="number"
                    step={cfg.sliders.d2.step}
                    value={currentSt.d2}
                    onChange={(e) => updateDriver('d2', parseFloat(e.target.value))}
                    className="num w-24 rounded border border-[#2a2e39] bg-[#131722] px-2 py-1 text-right font-mono text-xs font-bold text-[#b388ff] focus:border-[#b388ff] focus:outline-none"
                  />
                </div>
                <input
                  type="range"
                  min={cfg.sliders.d2.min}
                  max={cfg.sliders.d2.max}
                  step={cfg.sliders.d2.step}
                  value={currentSt.d2}
                  onChange={(e) => updateDriver('d2', parseFloat(e.target.value))}
                  className="terminal-range purple-thumb"
                />
              </div>
            </div>

            {/* BLOCK 2: FUTURES EXPECTATIONS OR DXY */}
            <div className="space-y-3 rounded-xl border border-[#2a2e39] bg-[#0b0e14] p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                  {cfg.labels.block2Title}
                </span>
                <span className="num rounded bg-[#b388ff]/15 px-2 py-0.5 font-mono text-xs font-bold text-[#b388ff]">
                  {currentComputed.secondarySub.replace(/[()]/g, '')}
                </span>
              </div>

              {/* Driver 3 */}
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <label className="truncate font-medium text-[#00e5ff]">
                    {cfg.sliders.d3.label}
                  </label>
                  <div className="flex shrink-0 items-center gap-2">
                    {cfg.sliders.d3.isFutures && (
                      <span className="font-mono text-[11px] text-slate-400">
                        LS:{' '}
                        <strong className="num text-[#00e5ff]">
                          {(100 - currentSt.d3).toFixed(2)}%
                        </strong>
                      </span>
                    )}
                    <input
                      type="number"
                      step={cfg.sliders.d3.step}
                      value={currentSt.d3}
                      onChange={(e) => updateDriver('d3', parseFloat(e.target.value))}
                      className="num w-24 rounded border border-[#2a2e39] bg-[#131722] px-2 py-1 text-right font-mono text-xs font-bold text-[#00e5ff] focus:border-[#00e5ff] focus:outline-none"
                    />
                  </div>
                </div>
                <input
                  type="range"
                  min={cfg.sliders.d3.min}
                  max={cfg.sliders.d3.max}
                  step={cfg.sliders.d3.step}
                  value={currentSt.d3}
                  onChange={(e) => updateDriver('d3', parseFloat(e.target.value))}
                  className="terminal-range"
                />
              </div>

              {/* Driver 4 */}
              {cfg.sliders.d4 && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label className="truncate font-medium text-[#b388ff]">
                      {cfg.sliders.d4.label}
                    </label>
                    <div className="flex shrink-0 items-center gap-2">
                      {cfg.sliders.d4.isFutures && (
                        <span className="font-mono text-[11px] text-slate-400">
                          LS:{' '}
                          <strong className="num text-[#b388ff]">
                            {(100 - currentSt.d4).toFixed(2)}%
                          </strong>
                        </span>
                      )}
                      <input
                        type="number"
                        step={cfg.sliders.d4.step}
                        value={currentSt.d4}
                        onChange={(e) => updateDriver('d4', parseFloat(e.target.value))}
                        className="num w-24 rounded border border-[#2a2e39] bg-[#131722] px-2 py-1 text-right font-mono text-xs font-bold text-[#b388ff] focus:border-[#b388ff] focus:outline-none"
                      />
                    </div>
                  </div>
                  <input
                    type="range"
                    min={cfg.sliders.d4.min}
                    max={cfg.sliders.d4.max}
                    step={cfg.sliders.d4.step}
                    value={currentSt.d4}
                    onChange={(e) => updateDriver('d4', parseFloat(e.target.value))}
                    className="terminal-range purple-thumb"
                  />
                </div>
              )}
            </div>

            {/* BLOCK 3: SPOT, BETA, BASE & FAIR VALUE OUTPUT */}
            <div className="space-y-3 rounded-xl border border-[#2a2e39] bg-[#0b0e14] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold tracking-wider text-slate-300 uppercase">
                  {cfg.labels.spotLabel}
                </label>
                <input
                  type="number"
                  step={cfg.sliders.spotStep}
                  value={currentSt.spot}
                  onChange={(e) => updateDriver('spot', parseFloat(e.target.value))}
                  className="num w-28 rounded border border-[#2a2e39] bg-[#131722] px-2.5 py-1 text-right font-mono text-sm font-bold text-white focus:border-[#00e5ff] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <div className="flex items-center justify-between rounded-lg border border-[#2a2e39] bg-[#131722] px-2.5 py-1.5">
                  <span className="text-[11px] text-slate-400">{cfg.labels.betaLabel}</span>
                  <input
                    type="number"
                    step={1}
                    value={currentSt.beta}
                    onChange={(e) => updateDriver('beta', parseFloat(e.target.value))}
                    className="num w-16 bg-transparent text-right font-mono text-xs font-bold text-slate-200 focus:outline-none"
                  />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-[#2a2e39] bg-[#131722] px-2.5 py-1.5">
                  <span className="text-[11px] text-slate-400">Base:</span>
                  <input
                    type="number"
                    step={cfg.sliders.baseStep}
                    value={currentSt.base}
                    onChange={(e) => updateDriver('base', parseFloat(e.target.value))}
                    className="num w-20 bg-transparent text-right font-mono text-xs font-bold text-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-[#2a2e39] bg-[#131722] p-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Fair Value ước tính:</span>
                  <span className="num font-mono text-sm font-bold text-[#fde047]">
                    {formatSpot(activeAssetId, currentComputed.fairValue)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Độ lệch (Mispricing):</span>
                  <span
                    className={`num font-mono font-semibold ${
                      currentComputed.deviation >= cfg.threshold
                        ? 'text-[#00e676]'
                        : currentComputed.deviation <= -cfg.threshold
                        ? 'text-[#ff5252]'
                        : 'text-slate-300'
                    }`}
                  >
                    {activeGapText}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-[#2a2e39] pt-2">
                  <span className="text-xs text-slate-400">Tín hiệu Swing H4–D1:</span>
                  <span
                    className={`rounded px-2.5 py-0.5 font-mono text-xs font-bold ${currentSignal.cls}`}
                  >
                    {currentSignal.text}
                  </span>
                </div>
              </div>
            </div>
          </aside>

          {/* RIGHT COLUMN (8 COLS -> 9 COLS IN EXPANDED FOCUS MODE): 3-PANE INSTITUTIONAL CHARTS */}
          <section
            className={`min-w-0 space-y-5 ${
              expandedChart ? 'lg:col-span-9' : 'lg:col-span-8'
            }`}
          >
            {/* TOP 4 KPI SUMMARY CARDS */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
              <div className="flex flex-col justify-between rounded-xl border border-[#2a2e39] bg-[#131722] p-3.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-medium">{cfg.labels.kpi1Label}</span>
                  <span className="rounded border border-[#00e5ff]/20 bg-[#00e5ff]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#00e5ff]">
                    SPOT LIVE
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-1">
                  <span
                    key={activeFlash ? `kpi-${activeAssetId}-${activeFlash.seq}` : activeAssetId}
                    className={`num rounded px-1 font-mono text-xl font-bold text-white sm:text-2xl ${
                      activeFlash ? (activeFlash.dir === 'up' ? 'tick-up' : 'tick-down') : ''
                    }`}
                  >
                    {formatSpot(activeAssetId, currentSt.spot)}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">{activeTimeframe}</span>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-[#2a2e39] bg-[#131722] p-3.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="truncate font-medium">{cfg.labels.kpi2Label}</span>
                  <span className="shrink-0 rounded border border-[#00e5ff]/20 bg-[#00e5ff]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#00e5ff]">
                    {cfg.labels.kpi2Tag}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-1">
                  <span
                    className="num font-mono text-xl font-bold sm:text-2xl"
                    style={{ color: cfg.accentColor }}
                  >
                    {currentComputed.primaryText}
                  </span>
                  <span className="num font-mono text-xs font-semibold text-slate-300">
                    {currentComputed.primarySub}
                  </span>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-[#2a2e39] bg-[#131722] p-3.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="truncate font-medium">{cfg.labels.kpi3Label}</span>
                  <span className="shrink-0 rounded border border-[#b388ff]/20 bg-[#b388ff]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#b388ff]">
                    {cfg.labels.kpi3Tag}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-1">
                  <span className="num font-mono text-xl font-bold text-[#b388ff] sm:text-2xl">
                    {currentComputed.secondaryText}
                  </span>
                  <span className="num font-mono text-xs font-semibold text-slate-300">
                    {currentComputed.secondarySub}
                  </span>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-xl border border-[#2a2e39] bg-[#131722] p-3.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-medium">Swing Fair Value Gap</span>
                  <span className="shrink-0 rounded border border-[#00e676]/20 bg-[#00e676]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#00e676]">
                    r(vùng) = {viewportStats.pearsonR}
                  </span>
                </div>
                <div className="mt-2 flex items-baseline justify-between gap-1">
                  <span
                    className={`num font-mono text-xl font-bold sm:text-2xl ${
                      currentComputed.deviation >= cfg.threshold
                        ? 'text-[#00e676]'
                        : currentComputed.deviation <= -cfg.threshold
                        ? 'text-[#ff5252]'
                        : 'text-slate-200'
                    }`}
                  >
                    {activeGapText}
                  </span>
                  <span className="font-mono text-[11px] text-[#fde047]">
                    FV: {formatSpot(activeAssetId, currentComputed.fairValue)}
                  </span>
                </div>
              </div>
            </div>

            {/* CHART 1: MAIN MULTI-LAYER INSTITUTIONAL CHART PANEL */}
            <div
              onMouseLeave={() => {
                hoverIdxRef.current = null;
                setHoverIdx(null);
              }}
              className="space-y-3 rounded-2xl border border-[#2a2e39] bg-[#131722] p-4 sm:p-5"
            >
              {/* Header Row: Title + 5 Timeframes + Chart Mode + Focus + Append D1 */}
              <div className="flex flex-col justify-between gap-3 border-b border-[#2a2e39] pb-3 xl:flex-row xl:items-center">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-white sm:text-base">
                      {cfg.labels.chart1Title}
                    </h2>
                    <span className="rounded border border-[#00e676]/30 bg-[#00e676]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#00e676]">
                      {tfBadgeText}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Trục trái: Nến OHLC / Đường Giá + Dải Fair Value (±{cfg.threshold} {cfg.unitLabel}) + EMA20/SMA50 | Trục phải: Chênh lệch Lợi suất (%)
                  </p>
                </div>

                {/* 5 Timeframes + Candlestick/Area Switcher + Expand + Add D1 */}
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {/* 5 Timeframes */}
                  <div className="flex items-center gap-0.5 rounded-xl border border-[#2a2e39] bg-[#0b0e14] p-1">
                    {(
                      [
                        { id: 'H4', label: 'H4' },
                        { id: 'D1', label: 'D1' },
                        { id: 'W1', label: 'W1' },
                        { id: 'M1', label: 'M1' },
                        { id: 'Q1', label: 'Q1' },
                      ] as const
                    ).map((tf) => {
                      const active = activeTimeframe === tf.id;
                      const count = seriesStore[activeAssetId][tf.id].length;
                      return (
                        <button
                          key={tf.id}
                          type="button"
                          onClick={() => handleSetTimeframe(tf.id)}
                          title={`${tf.id} (${count} nến)`}
                          className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold transition ${
                            active
                              ? 'border-[#00e676]/40 bg-[#00e676]/20 text-[#00e676]'
                              : 'border-transparent text-slate-400 hover:text-white'
                          }`}
                        >
                          {tf.label}
                          <span className="ml-1 hidden text-[10px] font-normal opacity-75 sm:inline">
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Candlestick vs Area Switcher */}
                  <div className="flex items-center gap-0.5 rounded-xl border border-[#2a2e39] bg-[#0b0e14] p-1">
                    <button
                      type="button"
                      onClick={() => setSpotChartStyle('candles')}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold transition ${
                        spotChartStyle === 'candles'
                          ? 'border-[#00e5ff]/40 bg-[#00e5ff]/20 text-[#00e5ff]'
                          : 'border-transparent text-slate-400 hover:text-white'
                      }`}
                    >
                      Nến OHLC
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpotChartStyle('area')}
                      className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold transition ${
                        spotChartStyle === 'area'
                          ? 'border-[#00e5ff]/40 bg-[#00e5ff]/20 text-[#00e5ff]'
                          : 'border-transparent text-slate-400 hover:text-white'
                      }`}
                    >
                      Đường Vùng
                    </button>
                  </div>

                  {/* Focus Height Toggle */}
                  <button
                    type="button"
                    onClick={() => setExpandedChart((v) => !v)}
                    className={`cursor-pointer rounded-xl border px-2.5 py-2 font-mono text-xs font-bold transition ${
                      expandedChart
                        ? 'border-amber-400/50 bg-amber-400/15 text-amber-300'
                        : 'border-[#2a2e39] bg-[#0b0e14] text-slate-300 hover:text-white'
                    }`}
                  >
                    {expandedChart ? 'Thu gọn' : 'Phóng rộng'}
                  </button>

                  <button
                    type="button"
                    onClick={openAppendModal}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#b388ff]/40 bg-[#b388ff]/15 px-3 py-2 font-mono text-xs font-bold text-[#b388ff] transition hover:bg-[#b388ff]/25"
                  >
                    + Nến D1
                  </button>
                </div>
              </div>

              {/* Cycle Preset Filter + Interactive Zoom Brush Controls */}
              <div className="flex flex-col justify-between gap-2.5 rounded-xl border border-[#2a2e39] bg-[#0b0e14] p-2.5 xl:flex-row xl:items-center">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-1 font-mono text-[11px] text-slate-400">Chu kỳ:</span>
                  {(
                    [
                      { id: 'all', label: 'Toàn bộ' },
                      { id: 'covid_qe', label: 'COVID & QE (20–21)' },
                      { id: 'tightening', label: 'Thắt chặt (22–23)' },
                      { id: 'pivot2024', label: 'Fed Pivot (2024)' },
                      { id: 'recent2y', label: 'Chu kỳ 25–26' },
                      { id: 'last60', label: '60 nến' },
                      { id: 'last30', label: '30 nến' },
                    ] as const
                  ).map((cyc) => {
                    const active = activeCycle === cyc.id;
                    return (
                      <button
                        key={cyc.id}
                        type="button"
                        onClick={() => handleSetCycle(cyc.id)}
                        className={`cursor-pointer rounded-lg border px-2 py-1 font-mono text-[11px] transition ${
                          active
                            ? 'border-[#00e5ff]/40 bg-[#00e5ff]/20 font-bold text-[#00e5ff]'
                            : 'border-[#2a2e39] bg-[#131722] font-semibold text-slate-400 hover:text-white'
                        }`}
                      >
                        {cyc.label}
                      </button>
                    );
                  })}
                </div>

                {/* Interactive Zoom & Pan Toolbar */}
                <div className="flex shrink-0 flex-wrap items-center gap-1.5 font-mono text-[11px]">
                  <span className="text-slate-400">
                    Zoom ({Math.round(zoomWindow[1] - zoomWindow[0])}%):
                  </span>
                  <button
                    type="button"
                    onClick={() => handleZoomStep('left')}
                    disabled={zoomWindow[0] <= 0}
                    className="cursor-pointer rounded border border-[#2a2e39] bg-[#131722] px-2 py-1 text-slate-300 hover:text-white disabled:opacity-35"
                    title="Trượt sang trái"
                  >
                    ◀
                  </button>
                  <button
                    type="button"
                    onClick={() => handleZoomStep('in')}
                    className="cursor-pointer rounded border border-[#2a2e39] bg-[#131722] px-2 py-1 font-bold text-[#00e5ff] hover:border-[#00e5ff]/40"
                    title="Phóng to chi tiết nến"
                  >
                    + Phóng to
                  </button>
                  <button
                    type="button"
                    onClick={() => handleZoomStep('out')}
                    disabled={zoomWindow[0] <= 0 && zoomWindow[1] >= 100}
                    className="cursor-pointer rounded border border-[#2a2e39] bg-[#131722] px-2 py-1 text-slate-300 hover:text-white disabled:opacity-35"
                    title="Thu nhỏ"
                  >
                    - Thu nhỏ
                  </button>
                  <button
                    type="button"
                    onClick={() => handleZoomStep('right')}
                    disabled={zoomWindow[1] >= 100}
                    className="cursor-pointer rounded border border-[#2a2e39] bg-[#131722] px-2 py-1 text-slate-300 hover:text-white disabled:opacity-35"
                    title="Trượt sang phải"
                  >
                    ▶
                  </button>
                  {(zoomWindow[0] > 0 || zoomWindow[1] < 100) && (
                    <button
                      type="button"
                      onClick={() => handleZoomStep('reset')}
                      className="cursor-pointer rounded border border-amber-400/40 bg-amber-400/15 px-2 py-1 text-amber-300"
                    >
                      100%
                    </button>
                  )}
                </div>
              </div>

              {/* 6 Multi-Layer Overlay Toggles */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(
                  [
                    {
                      key: 'spot' as const,
                      label: `${cfg.name} (${spotChartStyle === 'candles' ? 'OHLC' : 'Line'})`,
                      dot: 'bg-[#00e5ff]',
                      onCls: 'border-[#00e5ff]/40 bg-[#00e5ff]/15 text-[#00e5ff]',
                    },
                    {
                      key: 'fairValueBand' as const,
                      label: `Fair Value & Dải ±${cfg.threshold}${cfg.unitLabel === 'USD' ? '$' : 'p'}`,
                      dot: 'bg-[#fde047]',
                      onCls: 'border-yellow-400/40 bg-yellow-400/15 text-yellow-200',
                    },
                    {
                      key: 'movingAverages' as const,
                      label: 'EMA 20 & SMA 50',
                      dot: 'bg-orange-400',
                      onCls: 'border-orange-400/40 bg-orange-400/15 text-orange-200',
                    },
                    {
                      key: 'primarySpread' as const,
                      label: cfg.labels.series1,
                      dot: 'bg-[#00e676]',
                      onCls: 'border-[#00e676]/40 bg-[#00e676]/15 text-[#00e676]',
                    },
                    {
                      key: 'secondarySpread' as const,
                      label: cfg.labels.series2,
                      dot: 'bg-[#b388ff]',
                      onCls: 'border-[#b388ff]/40 bg-[#b388ff]/15 text-[#b388ff]',
                    },
                    {
                      key: 'macroAnnotations' as const,
                      label: 'Vùng Chu kỳ, Sự kiện & Đỉnh/Đáy',
                      dot: 'bg-rose-400',
                      onCls: 'border-rose-400/40 bg-rose-400/15 text-rose-200',
                    },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleOverlay(item.key)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] transition ${
                      overlays[item.key]
                        ? item.onCls
                        : 'border-[#2a2e39] bg-[#0b0e14] text-slate-500'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              {/* LIVE TRADINGVIEW-STYLE OHLC + MACRO CROSSHAIR INSPECTOR HUD */}
              {inspectedBar && (
                <div className="space-y-1.5 rounded-xl border border-[#2a2e39] bg-[#0b0e14] px-3 py-2.5 font-mono text-[11px]">
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="rounded bg-[#182032] px-2 py-0.5 font-bold text-white">
                        {inspectedBar.date}
                      </span>
                      {inspectedBar.isCurrent && (
                        <span className="rounded bg-[#00e676]/20 px-1.5 py-0.5 text-[10px] font-bold text-[#00e676]">
                          LIVE
                        </span>
                      )}
                      {inspectedBar.isLiveOhlc && (
                        <span className="rounded bg-[#00e5ff]/20 px-1.5 py-0.5 text-[10px] font-semibold text-[#00e5ff]">
                          TwelveData OHLC
                        </span>
                      )}
                      <span className="text-slate-400">
                        O <strong className="num text-slate-200">{formatSpot(activeAssetId, inspectedBar.open)}</strong>
                      </span>
                      <span className="text-slate-400">
                        H <strong className="num text-[#00e676]">{formatSpot(activeAssetId, inspectedBar.high)}</strong>
                      </span>
                      <span className="text-slate-400">
                        L <strong className="num text-[#ff5252]">{formatSpot(activeAssetId, inspectedBar.low)}</strong>
                      </span>
                      <span className="text-slate-400">
                        C{' '}
                        <strong
                          className={`num ${
                            inspectedBar.spot >= inspectedBar.open
                              ? 'text-[#00e676]'
                              : 'text-[#ff5252]'
                          }`}
                        >
                          {formatSpot(activeAssetId, inspectedBar.spot)}
                        </strong>{' '}
                        <span
                          className={
                            inspectedBar.changePct >= 0 ? 'text-[#00e676]' : 'text-[#ff5252]'
                          }
                        >
                          ({inspectedBar.changePct >= 0 ? '+' : ''}
                          {inspectedBar.changePct}%)
                        </span>
                      </span>
                      <span className="text-slate-400">
                        Biên độ:{' '}
                        <strong className="num text-slate-200">
                          {inspectedBar.barRange} {cfg.unitLabel}
                        </strong>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-slate-400">
                        FV:{' '}
                        <strong className="num text-[#fde047]">
                          {formatSpot(activeAssetId, inspectedBar.fairValue)}
                        </strong>
                      </span>
                      <span className="text-slate-400">
                        Gap:{' '}
                        <strong
                          className={`num ${
                            inspectedBar.deviation >= cfg.threshold
                              ? 'text-[#00e676]'
                              : inspectedBar.deviation <= -cfg.threshold
                              ? 'text-[#ff5252]'
                              : 'text-slate-200'
                          }`}
                        >
                          {formatGap(activeAssetId, inspectedBar.deviation)}
                        </strong>
                      </span>
                      <span className="text-slate-400">
                        Z:{' '}
                        <strong className="num text-amber-300">
                          {inspectedBar.zScore >= 0 ? '+' : ''}
                          {inspectedBar.zScore}σ
                        </strong>
                      </span>
                      <span className="text-slate-400">
                        Spread:{' '}
                        <strong className="num text-[#00e676]">
                          {inspectedBar.primary >= 0 ? '+' : ''}
                          {inspectedBar.primary.toFixed(2)}%
                        </strong>
                      </span>
                      <span className="text-slate-400">
                        r(16):{' '}
                        <strong className="num text-[#00e5ff]">{inspectedBar.rollingCorr}</strong>
                      </span>
                    </div>
                  </div>

                  {inspectedBar.eventTag && (
                    <div className="flex items-center gap-2 border-t border-[#2a2e39]/80 pt-1.5 text-[11px] text-amber-200">
                      <span className="rounded bg-amber-400/20 px-1.5 py-0.5 font-bold text-amber-300">
                        ★ SỰ KIỆN VĨ MÔ: {inspectedBar.eventTag}
                      </span>
                      <span className="truncate text-slate-300">{inspectedBar.eventDetail}</span>
                    </div>
                  )}
                </div>
              )}

              {/* Main Chart 1 Canvas */}
              <div
                className={`relative w-full transition-all duration-200 ${
                  expandedChart ? 'h-[560px]' : 'h-[430px]'
                }`}
              >
                <canvas ref={canvas1Ref} />
              </div>
            </div>

            {/* CHART 2: 4-STATE SPREAD MOMENTUM + SMA 20 + BOLLINGER (±1.5σ) */}
            <div
              onMouseLeave={() => {
                hoverIdxRef.current = null;
                setHoverIdx(null);
              }}
              className="rounded-2xl border border-[#2a2e39] bg-[#131722] p-4 sm:p-5"
            >
              <div className="flex flex-col justify-between gap-2 border-b border-[#2a2e39] pb-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-sm font-bold text-white sm:text-base">
                    Biểu đồ 2: Xung lực Spread 4 Trạng thái, SMA 20 &amp; Dải Bollinger Lợi suất (±1.5σ)
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Màu đậm: Xung lực lợi suất đang mở rộng mạnh | Màu nhạt: Xung lực chững lại / Cảnh báo phân kỳ đảo chiều sớm
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2.5 font-mono text-[10.5px]">
                  <span className="flex items-center gap-1 text-[#00e676]">
                    <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#00e676]" /> Tăng mở rộng
                  </span>
                  <span className="flex items-center gap-1 text-emerald-300/80">
                    <span className="inline-block h-2.5 w-2.5 rounded-sm bg-emerald-400/45" /> Tăng tích lũy
                  </span>
                  <span className="flex items-center gap-1 text-[#ff5252]">
                    <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#ff5252]" /> Giảm mở rộng
                  </span>
                  <span className="flex items-center gap-1 text-rose-300/80">
                    <span className="inline-block h-2.5 w-2.5 rounded-sm bg-rose-400/45" /> Giảm thu hẹp
                  </span>
                </div>
              </div>

              <div className="relative mt-3 h-[235px] w-full">
                <canvas ref={canvas2Ref} />
              </div>
            </div>

            {/* CHART 3: QUANT MISPRICING GAP + Z-SCORE (σ) OR ROLLING CORRELATION + ATR */}
            <div
              onMouseLeave={() => {
                hoverIdxRef.current = null;
                setHoverIdx(null);
              }}
              className="rounded-2xl border border-[#2a2e39] bg-[#131722] p-4 sm:p-5"
            >
              <div className="flex flex-col justify-between gap-3 border-b border-[#2a2e39] pb-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-sm font-bold text-white sm:text-base">
                    {chart3Mode === 'mispricing'
                      ? `Biểu đồ 3: Định lượng Độ lệch Fair Value (${cfg.unitLabel}) & Chuẩn hóa Z-Score (σ)`
                      : 'Biểu đồ 3: Hệ số Tương quan Trượt r(16) & Biên độ Dao động Nến (Volatility)'}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    {chart3Mode === 'mispricing'
                      ? `Phát hiện điểm cực trị hồi quy trung bình (Mean-Reversion) khi Gap vượt ngưỡng ±${cfg.threshold} ${cfg.unitLabel} hoặc |Z-Score| > 1.5σ`
                      : 'Kiểm định độ tin cậy vĩ mô: |r| > 0.65 cho thấy tỷ giá đang bám chặt chênh lệch lãi suất'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1 rounded-xl border border-[#2a2e39] bg-[#0b0e14] p-1">
                  <button
                    type="button"
                    onClick={() => setChart3Mode('mispricing')}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold transition ${
                      chart3Mode === 'mispricing'
                        ? 'border-amber-400/40 bg-amber-400/15 text-amber-300'
                        : 'border-transparent text-slate-400 hover:text-white'
                    }`}
                  >
                    Mispricing &amp; Z-Score
                  </button>
                  <button
                    type="button"
                    onClick={() => setChart3Mode('correlation')}
                    className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold transition ${
                      chart3Mode === 'correlation'
                        ? 'border-[#00e5ff]/40 bg-[#00e5ff]/15 text-[#00e5ff]'
                        : 'border-transparent text-slate-400 hover:text-white'
                    }`}
                  >
                    Tương quan r &amp; Biên độ
                  </button>
                </div>
              </div>

              <div className="relative mt-3 h-[225px] w-full">
                <canvas ref={canvas3Ref} />
              </div>
            </div>

            {/* 6-METRIC VIEWPORT QUANTITATIVE SUMMARY STRIP */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
              <div className="rounded-xl border border-[#2a2e39] bg-[#131722] p-3">
                <span className="block font-mono text-[10.5px] text-slate-400">Đỉnh vùng xem</span>
                <strong className="num mt-1 block font-mono text-sm text-[#00e676]">
                  {formatSpot(activeAssetId, viewportStats.high)}
                </strong>
                <span className="font-mono text-[10px] text-slate-500">{viewportStats.highDate}</span>
              </div>

              <div className="rounded-xl border border-[#2a2e39] bg-[#131722] p-3">
                <span className="block font-mono text-[10.5px] text-slate-400">Đáy vùng xem</span>
                <strong className="num mt-1 block font-mono text-sm text-[#ff5252]">
                  {formatSpot(activeAssetId, viewportStats.low)}
                </strong>
                <span className="font-mono text-[10px] text-slate-500">{viewportStats.lowDate}</span>
              </div>

              <div className="rounded-xl border border-[#2a2e39] bg-[#131722] p-3">
                <span className="block font-mono text-[10.5px] text-slate-400">Biên độ TB / nến</span>
                <strong className="num mt-1 block font-mono text-sm text-white">
                  {viewportStats.avgRange} {cfg.unitLabel}
                </strong>
                <span className="font-mono text-[10px] text-slate-500">
                  {chartDataSlice.length} nến ({activeTimeframe})
                </span>
              </div>

              <div className="rounded-xl border border-[#2a2e39] bg-[#131722] p-3">
                <span className="block font-mono text-[10.5px] text-slate-400">Biên Spread vùng xem</span>
                <strong className="num mt-1 block font-mono text-sm text-[#00e5ff]">
                  {viewportStats.spreadMin.toFixed(2)}% → {viewportStats.spreadMax.toFixed(2)}%
                </strong>
                <span className="font-mono text-[10px] text-slate-500">
                  Δ {Math.round((viewportStats.spreadMax - viewportStats.spreadMin) * 100)} bps
                </span>
              </div>

              <div className="rounded-xl border border-[#2a2e39] bg-[#131722] p-3">
                <span className="block font-mono text-[10.5px] text-slate-400">Cực trị Mispricing</span>
                <strong className="num mt-1 block font-mono text-xs text-amber-300">
                  {formatGap(activeAssetId, viewportStats.maxNegGap)} /{' '}
                  {formatGap(activeAssetId, viewportStats.maxPosGap)}
                </strong>
                <span className="font-mono text-[10px] text-slate-500">
                  {viewportStats.extremeRatio}% nến vượt ngưỡng
                </span>
              </div>

              <div className="rounded-xl border border-[#2a2e39] bg-[#131722] p-3">
                <span className="block font-mono text-[10.5px] text-slate-400">Tương quan vùng xem</span>
                <strong className="num mt-1 block font-mono text-sm text-[#b388ff]">
                  r = {viewportStats.pearsonR}
                </strong>
                <span className="font-mono text-[10px] text-slate-500">
                  {Math.abs(viewportStats.pearsonR) >= 0.65 ? 'Bám sát lãi suất' : 'Phân kỳ / Nhiễu vĩ mô'}
                </span>
              </div>
            </div>

            {/* COLLAPSIBLE BAR-BY-BAR DATA INSPECTOR TABLE */}
            <div className="rounded-2xl border border-[#2a2e39] bg-[#131722] p-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-xs font-bold tracking-wide text-white uppercase sm:text-sm">
                    Bảng Sổ Cái Dữ Liệu Chi Tiết Từng Nến ({cfg.name} • {activeTimeframe})
                  </h3>
                  <p className="text-xs text-slate-400">
                    Tra cứu trực tiếp OHLC, Lợi suất thành phần, Fair Value, Mispricing Gap &amp; Z-Score của các phiên trong vùng đang xem
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowDataTable((v) => !v)}
                  className="shrink-0 cursor-pointer rounded-xl border border-[#2a2e39] bg-[#0b0e14] px-3.5 py-2 font-mono text-xs font-bold text-[#00e5ff] transition hover:border-[#00e5ff]/40"
                >
                  {showDataTable ? 'Ẩn bảng chi tiết ▲' : `Mở bảng chi tiết (${chartDataSlice.length} nến) ▼`}
                </button>
              </div>

              {showDataTable && (
                <div className="mt-4 max-h-[340px] overflow-auto rounded-xl border border-[#2a2e39] bg-[#0b0e14]">
                  <table className="w-full border-collapse text-left font-mono text-xs">
                    <thead className="sticky top-0 z-10 bg-[#181e2c] text-[11px] text-slate-300">
                      <tr>
                        <th className="px-3 py-2.5">Thời gian</th>
                        <th className="px-3 py-2.5 text-right">Open</th>
                        <th className="px-3 py-2.5 text-right">High</th>
                        <th className="px-3 py-2.5 text-right">Low</th>
                        <th className="px-3 py-2.5 text-right">Close</th>
                        <th className="px-3 py-2.5 text-right">Spread</th>
                        <th className="px-3 py-2.5 text-right">Fair Value</th>
                        <th className="px-3 py-2.5 text-right">Gap</th>
                        <th className="px-3 py-2.5 text-right">Z-Score</th>
                        <th className="px-3 py-2.5 text-center">Tín hiệu</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#2a2e39]/60">
                      {[...chartDataSlice]
                        .reverse()
                        .slice(0, 60)
                        .map((row) => {
                          const sig = getSignalBadge(row.deviation, cfg.threshold);
                          return (
                            <tr
                              key={row.date}
                              className="transition hover:bg-[#131722]"
                            >
                              <td className="whitespace-nowrap px-3 py-2 text-slate-200">
                                {row.date}
                                {row.eventTag && (
                                  <span className="ml-1.5 rounded bg-amber-400/15 px-1.5 py-0.5 text-[10px] text-amber-300">
                                    {row.eventTag}
                                  </span>
                                )}
                              </td>
                              <td className="num px-3 py-2 text-right text-slate-400">
                                {formatSpot(activeAssetId, row.open)}
                              </td>
                              <td className="num px-3 py-2 text-right text-[#00e676]">
                                {formatSpot(activeAssetId, row.high)}
                              </td>
                              <td className="num px-3 py-2 text-right text-[#ff5252]">
                                {formatSpot(activeAssetId, row.low)}
                              </td>
                              <td className="num px-3 py-2 text-right font-bold text-white">
                                {formatSpot(activeAssetId, row.spot)}
                              </td>
                              <td className="num px-3 py-2 text-right text-[#00e5ff]">
                                {row.primary >= 0 ? '+' : ''}
                                {row.primary.toFixed(2)}%
                              </td>
                              <td className="num px-3 py-2 text-right text-[#fde047]">
                                {formatSpot(activeAssetId, row.fairValue)}
                              </td>
                              <td
                                className={`num px-3 py-2 text-right font-semibold ${
                                  row.deviation >= cfg.threshold
                                    ? 'text-[#00e676]'
                                    : row.deviation <= -cfg.threshold
                                    ? 'text-[#ff5252]'
                                    : 'text-slate-300'
                                }`}
                              >
                                {formatGap(activeAssetId, row.deviation)}
                              </td>
                              <td className="num px-3 py-2 text-right text-amber-300">
                                {row.zScore >= 0 ? '+' : ''}
                                {row.zScore}σ
                              </td>
                              <td className="px-3 py-2 text-center">
                                <span
                                  className={`rounded px-2 py-0.5 text-[10px] font-bold ${sig.cls}`}
                                >
                                  {sig.text}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* BOTTOM ROW: TRADINGVIEW FORMULAS & CTRADER CSV EXPORT */}
        <section className="space-y-4 rounded-2xl border border-[#2a2e39] bg-[#131722] p-5">
          <div className="flex flex-col justify-between gap-3 border-b border-[#2a2e39] pb-3.5 md:flex-row md:items-center">
            <div>
              <h3 className="text-sm font-bold text-white sm:text-base">
                Công thức TradingView (1-Click Copy) &amp; Xuất Dữ liệu OHLC + Fair Value cho cTrader
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Sao chép công thức lên TradingView hoặc tải file CSV đầy đủ 12 cột (OHLC + Lợi suất + Fair Value + Gap) cho C# Indicator trên cTrader
              </p>
            </div>
            <button
              type="button"
              onClick={exportCurrentAssetCsv}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#00e676]/40 bg-[#00e676]/15 px-4 py-2.5 font-mono text-xs font-bold text-[#00e676] transition hover:bg-[#00e676]/25"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
              <span>
                Xuất CSV OHLC + FV ({cfg.csvFilename}_{activeTimeframe}.csv)
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {activeTheme.formulas.map((f) => (
              <div
                key={f.code}
                className="flex items-center justify-between gap-2 rounded-xl border bg-[#0b0e14] p-3 transition-colors"
                style={{ borderColor: `${activeTheme.accent}33` }}
              >
                <div className="min-w-0">
                  <span
                    className="block truncate text-[11px] font-semibold"
                    style={{ color: activeTheme.accent }}
                  >
                    {f.title}
                  </span>
                  <code className="block truncate font-mono text-xs font-bold text-white">
                    {f.code}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => copyFormula(f.code)}
                  style={{
                    borderColor: activeTheme.border,
                    backgroundColor: activeTheme.softBg,
                    color: activeTheme.accent,
                  }}
                  className="shrink-0 cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold transition hover:opacity-85"
                >
                  Copy
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* MODAL: APPEND NEW D1 OHLC BAR */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg space-y-4 rounded-2xl border border-[#2a2e39] bg-[#131722] p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#2a2e39] pb-3">
              <div>
                <h3 className="text-sm font-bold text-white sm:text-base">
                  Thêm Nến OHLC D1 Mới ({cfg.name})
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  Cập nhật đầy đủ Open / High / Low / Close &amp; Lợi suất vào biểu đồ
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded-lg p-1 text-slate-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Ngày giao dịch (YYYY-MM-DD)
                </label>
                <input
                  type="date"
                  value={modalDate}
                  onChange={(e) => setModalDate(e.target.value)}
                  className="w-full rounded-lg border border-[#2a2e39] bg-[#0b0e14] px-3 py-2 font-mono text-xs text-white focus:border-[#00e5ff] focus:outline-none"
                />
              </div>

              {/* OHLC 4 inputs */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-300">Open</label>
                  <input
                    type="number"
                    step={cfg.sliders.spotStep}
                    value={modalOpenPrice}
                    onChange={(e) => setModalOpenPrice(parseFloat(e.target.value))}
                    className="num w-full rounded-lg border border-[#2a2e39] bg-[#0b0e14] px-2.5 py-2 font-mono text-xs font-bold text-white focus:border-[#00e5ff] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#00e676]">High</label>
                  <input
                    type="number"
                    step={cfg.sliders.spotStep}
                    value={modalHighPrice}
                    onChange={(e) => setModalHighPrice(parseFloat(e.target.value))}
                    className="num w-full rounded-lg border border-[#2a2e39] bg-[#0b0e14] px-2.5 py-2 font-mono text-xs font-bold text-[#00e676] focus:border-[#00e676] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#ff5252]">Low</label>
                  <input
                    type="number"
                    step={cfg.sliders.spotStep}
                    value={modalLowPrice}
                    onChange={(e) => setModalLowPrice(parseFloat(e.target.value))}
                    className="num w-full rounded-lg border border-[#2a2e39] bg-[#0b0e14] px-2.5 py-2 font-mono text-xs font-bold text-[#ff5252] focus:border-[#ff5252] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#00e5ff]">Close</label>
                  <input
                    type="number"
                    step={cfg.sliders.spotStep}
                    value={modalSpot}
                    onChange={(e) => setModalSpot(parseFloat(e.target.value))}
                    className="num w-full rounded-lg border border-[#2a2e39] bg-[#0b0e14] px-2.5 py-2 font-mono text-xs font-bold text-[#00e5ff] focus:border-[#00e5ff] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#00e5ff]">
                    {cfg.sliders.d1.label}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={modalD1}
                    onChange={(e) => setModalD1(parseFloat(e.target.value))}
                    className="num w-full rounded-lg border border-[#2a2e39] bg-[#0b0e14] px-3 py-2 font-mono text-xs font-bold text-[#00e5ff] focus:border-[#00e5ff] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#b388ff]">
                    {cfg.sliders.d2.label}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={modalD2}
                    onChange={(e) => setModalD2(parseFloat(e.target.value))}
                    className="num w-full rounded-lg border border-[#2a2e39] bg-[#0b0e14] px-3 py-2 font-mono text-xs font-bold text-[#b388ff] focus:border-[#b388ff] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#00e5ff]">
                    {cfg.sliders.d3.label}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={modalD3}
                    onChange={(e) => setModalD3(parseFloat(e.target.value))}
                    className="num w-full rounded-lg border border-[#2a2e39] bg-[#0b0e14] px-3 py-2 font-mono text-xs font-bold text-[#00e5ff] focus:border-[#00e5ff] focus:outline-none"
                  />
                </div>
                {cfg.sliders.d4 && (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#b388ff]">
                      {cfg.sliders.d4.label}
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={modalD4}
                      onChange={(e) => setModalD4(parseFloat(e.target.value))}
                      className="num w-full rounded-lg border border-[#2a2e39] bg-[#0b0e14] px-3 py-2 font-mono text-xs font-bold text-[#b388ff] focus:border-[#b388ff] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-[#2a2e39] pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded-xl bg-[#0b0e14] px-3.5 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-800"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={submitAppendD1Bar}
                className="cursor-pointer rounded-xl border border-[#00e676]/40 bg-[#00e676]/20 px-4 py-2 font-mono text-xs font-bold text-[#00e676] transition hover:bg-[#00e676]/30"
              >
                Lưu nến OHLC D1
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
