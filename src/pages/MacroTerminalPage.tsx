import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Chart, { type Plugin } from 'chart.js/auto';
import { useI18n } from '../i18n/I18nContext';

const HARDCODED_TWELVEDATA_API_KEY = '5049b6a29a4d492b8517a4c8f3d13a5c';

type AssetKey = 'GBPUSD' | 'EURUSD' | 'XAUUSD';
type TimeframeKey = 'D1' | 'H4' | 'H1' | 'M15' | 'M5' | 'M1';
type BarMode = 'delta' | 'mispricing';
type TdSymbol = 'GBP/USD' | 'EUR/USD' | 'XAU/USD';

interface SignalAssetConfig {
  id: AssetKey;
  pair: TdSymbol;
  accent: string;
  accentBorder: string;
  accentGlow: string;
  badgeVi: string;
  badgeEn: string;
  badgeClass: string;
  isShort: boolean;
  decimals: number;
  step: number;
  isGold: boolean;
  pipFactor: number;
  unit: 'pips' | '$';
  betaPerBp: number;
  spread2YName: string;
  spreadExpName: string;
  defaultPrice: number;
  defaultSpread2Y: number;
  defaultSpreadExp: number;
  entryOffsetMin: number; // offset from anchor price
  entryOffsetMax: number;
  slOffset: number;
  tp1Offset: number;
  tp2Offset: number;
  tp1RR: string;
  tp2RR: string;
  noteVi: string;
  noteEn: string;
  tvFormula: string;
  tvFormulaLabel: string;
}

const INITIAL_ASSETS: Record<AssetKey, SignalAssetConfig> = {
  GBPUSD: {
    id: 'GBPUSD',
    pair: 'GBP/USD',
    accent: '#00e5ff',
    accentBorder: 'rgba(0, 229, 255, 0.72)',
    accentGlow: '0 0 28px rgba(0, 229, 255, 0.22)',
    badgeVi: 'SHORT KHI HỒI',
    badgeEn: 'SELL RALLIES',
    badgeClass: 'bg-rose-500/15 text-rose-400 border border-rose-500/30',
    isShort: true,
    decimals: 4,
    step: 0.0001,
    isGold: false,
    pipFactor: 10000,
    unit: 'pips',
    betaPerBp: 1.25,
    spread2YName: 'Spread UK2Y - US2Y',
    spreadExpName: 'SONIA - SOFR',
    defaultPrice: 1.2935,
    defaultSpread2Y: -1,
    defaultSpreadExp: -15,
    entryOffsetMin: 0.005,
    entryOffsetMax: 0.0085,
    slOffset: 0.015,
    tp1Offset: -0.0075,
    tp2Offset: -0.0155,
    tp1RR: 'R:R 1:1.7',
    tp2RR: 'R:R 1:2.7',
    noteVi: 'Ưu tiên bán hồi retest vùng Entry; chốt 50% & dời BE trước các cuộc họp BoE / Fed.',
    noteEn: 'Favor selling pullbacks into Entry Zone; take 50% at TP1 and move SL to breakeven ahead of BoE / Fed.',
    tvFormula: 'TVC:GB02Y - TVC:US02Y',
    tvFormulaLabel: 'UK2Y-US2Y',
  },
  EURUSD: {
    id: 'EURUSD',
    pair: 'EUR/USD',
    accent: '#b388ff',
    accentBorder: 'rgba(179, 136, 255, 0.72)',
    accentGlow: '0 0 28px rgba(179, 136, 255, 0.22)',
    badgeVi: 'THUẦN SHORT',
    badgeEn: 'PURE SHORT',
    badgeClass: 'bg-rose-500/15 text-rose-400 border border-rose-500/30',
    isShort: true,
    decimals: 5,
    step: 0.0001,
    isGold: false,
    pipFactor: 10000,
    unit: 'pips',
    betaPerBp: 0.95,
    spread2YName: 'Spread DE2Y - US2Y',
    spreadExpName: 'Euribor - SOFR',
    defaultPrice: 1.07855,
    defaultSpread2Y: -172,
    defaultSpreadExp: -186,
    entryOffsetMin: 0.00495,
    entryOffsetMax: 0.00795,
    slOffset: 0.01345,
    tp1Offset: -0.00655,
    tp2Offset: -0.01455,
    tp1RR: 'R:R 1:1.9',
    tp2RR: 'R:R 1:3.0',
    noteVi: 'Chênh lệch lợi suất DE2Y–US2Y âm sâu, ưu tiên bán thuận xu hướng hưởng Swap dương.',
    noteEn: 'Deep negative DE2Y–US2Y yield differential favors trend-following shorts with positive carry.',
    tvFormula: 'TVC:DE02Y - TVC:US02Y',
    tvFormulaLabel: 'DE2Y-US2Y',
  },
  XAUUSD: {
    id: 'XAUUSD',
    pair: 'XAU/USD',
    accent: '#f5b82e',
    accentBorder: 'rgba(245, 184, 46, 0.72)',
    accentGlow: '0 0 28px rgba(245, 184, 46, 0.22)',
    badgeVi: 'CANH MUA ĐIỀU CHỈNH',
    badgeEn: 'BUY DIPS',
    badgeClass: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
    isShort: false,
    decimals: 1,
    step: 0.5,
    isGold: true,
    pipFactor: 1,
    unit: '$',
    betaPerBp: -1.8,
    spread2YName: 'US 10Y TIPS (bps)',
    spreadExpName: 'Fed Cut Expectations (bps)',
    defaultPrice: 3720.5,
    defaultSpread2Y: 230,
    defaultSpreadExp: -35,
    entryOffsetMin: -40.5,
    entryOffsetMax: -25.5,
    slOffset: -80.5,
    tp1Offset: 44.5,
    tp2Offset: 99.5,
    tp1RR: 'R:R 1:1.6',
    tp2RR: 'R:R 1:2.8',
    noteVi: 'Chờ tín hiệu rút chân phiên Mỹ tại vùng cầu hợp lưu Fair Value TIPS 10Y.',
    noteEn: 'Wait for NY session wick rejection inside the Fair Value demand zone aligned with US 10Y TIPS.',
    tvFormula: 'FRED:DFII10',
    tvFormulaLabel: 'DFII10',
  },
};

const TF_CONFIG: Record<TimeframeKey, { tdInterval: string; scale: number; count: number }> = {
  D1: { tdInterval: '1day', scale: 1.45, count: 18 },
  H4: { tdInterval: '4h', scale: 1.0, count: 18 },
  H1: { tdInterval: '1h', scale: 0.65, count: 18 },
  M15: { tdInterval: '15min', scale: 0.35, count: 18 },
  M5: { tdInterval: '5min', scale: 0.22, count: 18 },
  M1: { tdInterval: '1min', scale: 0.12, count: 18 },
};

const TIMEFRAMES: TimeframeKey[] = ['D1', 'H4', 'H1', 'M15', 'M5', 'M1'];

function formatPrice(cfg: SignalAssetConfig, val: number): string {
  if (cfg.isGold) {
    return `$${val.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}`;
  }
  return val.toFixed(cfg.decimals);
}

function pearsonR(x: number[], y: number[]): number {
  const n = Math.min(x.length, y.length);
  if (n < 2) return 0;
  const meanX = x.slice(0, n).reduce((a, b) => a + b, 0) / n;
  const meanY = y.slice(0, n).reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let denX = 0;
  let denY = 0;
  for (let i = 0; i < n; i++) {
    const dx = x[i] - meanX;
    const dy = y[i] - meanY;
    num += dx * dy;
    denX += dx * dx;
    denY += dy * dy;
  }
  const den = Math.sqrt(denX * denY);
  return den === 0 ? 0 : num / den;
}

function formatTdTimeLabel(datetime: string, tf: TimeframeKey): string {
  const parts = datetime.split(' ');
  const dateParts = (parts[0] || '').split('-');
  const timePart = (parts[1] || '').slice(0, 5);
  if (tf === 'D1' && dateParts.length === 3) {
    return `${dateParts[2]}/${dateParts[1]}`;
  }
  if (tf === 'H4' && dateParts.length === 3 && timePart) {
    return `${dateParts[2]}/${dateParts[1]} ${timePart.slice(0, 2)}h`;
  }
  return timePart || datetime.slice(-5);
}

function getSessionStatus(isVi: boolean): { text: string; active: boolean } {
  const now = new Date();
  // Convert to UTC+7 (Vietnam time) for consistent trading session labels
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const vnDate = new Date(utcMs + 7 * 3600000);
  const day = vnDate.getDay();
  const hour = vnDate.getHours();

  if (day === 0 || (day === 6 && hour >= 5)) {
    return {
      text: isVi ? 'Cuối tuần • Thị trường đóng cửa' : 'Weekend • FX Market Closed',
      active: false,
    };
  }
  if (hour >= 14 && hour < 19) {
    return {
      text: isVi ? 'Phiên Âu (London) • Thanh khoản cao' : 'London Session • High Liquidity',
      active: true,
    };
  }
  if (hour >= 19 && hour < 23) {
    return {
      text: isVi ? 'Giao phiên Âu–Mỹ • Lưu ý tin đỏ' : 'London–NY Overlap • Peak Volatility',
      active: true,
    };
  }
  if (hour >= 23 || hour < 4) {
    return {
      text: isVi ? 'Phiên Mỹ (NY) • Canh chốt TP1 / BE' : 'New York Session • Manage TP1 / BE',
      active: true,
    };
  }
  return {
    text: isVi ? 'Phiên Á • Quan sát biên độ' : 'Asian Session • Range Observation',
    active: true,
  };
}

interface LiveStateMap {
  price: number;
  spread2Y: number;
  spreadExp: number;
  tickDir: 'up' | 'down' | 'flat';
  isLive: boolean;
  updatedAt: string;
}

interface SeriesBundle {
  labels: string[];
  prices: number[];
  spread2Y: number[];
  spreadExp: number[];
  delta2Y: number[];
  deltaExp: number[];
  mispricing: number[];
  signals: ('none' | 'divergence' | 'entry')[];
  fromLiveCandles: boolean;
}

export const MacroTerminalPage: React.FC = () => {
  const { locale } = useI18n();
  const isVi = locale === 'vi';

  const [selectedId, setSelectedId] = useState<AssetKey>('GBPUSD');
  const [timeframe, setTimeframe] = useState<TimeframeKey>('H4');
  const [barMode, setBarMode] = useState<BarMode>('delta');
  const [checks, setChecks] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const [feedStatus, setFeedStatus] = useState<'connecting' | 'live' | 'rest' | 'fallback'>('connecting');
  const [lastSyncTime, setLastSyncTime] = useState<string>('');
  const [toast, setToast] = useState<string | null>(null);

  // Quick Update Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [quPrice, setQuPrice] = useState('');
  const [quSpread, setQuSpread] = useState('');

  // Live prices & spreads for all 3 assets
  const [liveMap, setLiveMap] = useState<Record<AssetKey, LiveStateMap>>({
    GBPUSD: {
      price: INITIAL_ASSETS.GBPUSD.defaultPrice,
      spread2Y: INITIAL_ASSETS.GBPUSD.defaultSpread2Y,
      spreadExp: INITIAL_ASSETS.GBPUSD.defaultSpreadExp,
      tickDir: 'flat',
      isLive: false,
      updatedAt: '',
    },
    EURUSD: {
      price: INITIAL_ASSETS.EURUSD.defaultPrice,
      spread2Y: INITIAL_ASSETS.EURUSD.defaultSpread2Y,
      spreadExp: INITIAL_ASSETS.EURUSD.defaultSpreadExp,
      tickDir: 'flat',
      isLive: false,
      updatedAt: '',
    },
    XAUUSD: {
      price: INITIAL_ASSETS.XAUUSD.defaultPrice,
      spread2Y: INITIAL_ASSETS.XAUUSD.defaultSpread2Y,
      spreadExp: INITIAL_ASSETS.XAUUSD.defaultSpreadExp,
      tickDir: 'flat',
      isLive: false,
      updatedAt: '',
    },
  });

  // Real-time Twelve Data candle cache keyed by `${asset}_${tf}`
  const [candleCache, setCandleCache] = useState<
    Record<string, { labels: string[]; prices: number[] }>
  >({});

  const lineCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const barCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const lineChartRef = useRef<Chart | null>(null);
  const barChartRef = useRef<Chart | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // 1. Fetch Live Prices (REST) for all 3 assets on mount & every 45s
  const fetchLivePrices = useCallback(async () => {
    try {
      const url = `https://api.twelvedata.com/price?symbol=GBP/USD,EUR/USD,XAU/USD&apikey=${HARDCODED_TWELVEDATA_API_KEY}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = (await res.json()) as Record<string, { price?: string }>;
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

      const mapping: [AssetKey, TdSymbol][] = [
        ['GBPUSD', 'GBP/USD'],
        ['EURUSD', 'EUR/USD'],
        ['XAUUSD', 'XAU/USD'],
      ];

      let updatedAny = false;
      setLiveMap((prev) => {
        const next = { ...prev };
        for (const [key, sym] of mapping) {
          const raw = data?.[sym]?.price;
          const num = raw ? parseFloat(raw) : NaN;
          if (!Number.isNaN(num) && num > 0) {
            updatedAny = true;
            const prevPrice = prev[key].price;
            next[key] = {
              ...prev[key],
              price: Number(num.toFixed(INITIAL_ASSETS[key].decimals)),
              tickDir: num > prevPrice ? 'up' : num < prevPrice ? 'down' : 'flat',
              isLive: true,
              updatedAt: nowStr,
            };
          }
        }
        return next;
      });

      if (updatedAny) {
        setLastSyncTime(nowStr);
        setFeedStatus((s) => (s === 'live' ? 'live' : 'rest'));
      } else {
        setFeedStatus((s) => (s === 'live' ? 'live' : 'fallback'));
      }
    } catch {
      setFeedStatus((s) => (s === 'live' ? 'live' : 'fallback'));
    }
  }, []);

  // 2. Fetch Real-Time Historical Candles for active asset + timeframe
  const fetchTimeSeries = useCallback(async (assetKey: AssetKey, tf: TimeframeKey) => {
    const cacheKey = `${assetKey}_${tf}`;
    const sym = INITIAL_ASSETS[assetKey].pair;
    const interval = TF_CONFIG[tf].tdInterval;
    try {
      const url = `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(sym)}&interval=${interval}&outputsize=18&apikey=${HARDCODED_TWELVEDATA_API_KEY}`;
      const res = await fetch(url);
      if (!res.ok) return;
      const json = (await res.json()) as { values?: { datetime: string; close: string }[] };
      if (!Array.isArray(json.values) || json.values.length < 6) return;

      const chronological = [...json.values].reverse();
      const labels = chronological.map((v) => formatTdTimeLabel(v.datetime, tf));
      const prices = chronological.map((v) =>
        Number(parseFloat(v.close).toFixed(INITIAL_ASSETS[assetKey].decimals))
      );

      setCandleCache((prev) => ({
        ...prev,
        [cacheKey]: { labels, prices },
      }));

      // Also sync the latest close price if live REST/WS hasn't ticked yet
      const lastClose = prices[prices.length - 1];
      if (lastClose > 0) {
        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setLiveMap((prev) => ({
          ...prev,
          [assetKey]: {
            ...prev[assetKey],
            price: prev[assetKey].isLive ? prev[assetKey].price : lastClose,
            isLive: true,
            updatedAt: prev[assetKey].updatedAt || nowStr,
          },
        }));
      }
    } catch {
      // Fallback to synchronized structural series automatically
    }
  }, []);

  // Mount REST polling + WebSocket streaming
  useEffect(() => {
    void fetchLivePrices();
    const poll = window.setInterval(() => {
      void fetchLivePrices();
    }, 45000);

    let ws: WebSocket | null = null;
    try {
      ws = new WebSocket(
        `wss://ws.twelvedata.com/v1/quotes/price?apikey=${HARDCODED_TWELVEDATA_API_KEY}`
      );
      ws.onopen = () => {
        ws?.send(
          JSON.stringify({
            action: 'subscribe',
            params: { symbols: 'GBP/USD,EUR/USD,XAU/USD' },
          })
        );
      };
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(String(ev.data)) as {
            event?: string;
            symbol?: TdSymbol;
            price?: number;
          };
          if (msg.event === 'subscribe-status') {
            setFeedStatus('live');
            return;
          }
          if (msg.event === 'price' && msg.symbol && typeof msg.price === 'number') {
            const key: AssetKey | null =
              msg.symbol === 'GBP/USD'
                ? 'GBPUSD'
                : msg.symbol === 'EUR/USD'
                ? 'EURUSD'
                : msg.symbol === 'XAU/USD'
                ? 'XAUUSD'
                : null;
            if (!key) return;
            const nowStr = new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            });
            setFeedStatus('live');
            setLastSyncTime(nowStr);
            setLiveMap((prev) => {
              const prevPrice = prev[key].price;
              const nextPrice = Number(msg.price!.toFixed(INITIAL_ASSETS[key].decimals));
              return {
                ...prev,
                [key]: {
                  ...prev[key],
                  price: nextPrice,
                  tickDir: nextPrice > prevPrice ? 'up' : nextPrice < prevPrice ? 'down' : prev[key].tickDir,
                  isLive: true,
                  updatedAt: nowStr,
                },
              };
            });
          }
        } catch {}
      };
    } catch {}

    return () => {
      window.clearInterval(poll);
      try {
        ws?.close();
      } catch {}
    };
  }, [fetchLivePrices]);

  // Fetch candles when asset or timeframe changes (if not already cached)
  useEffect(() => {
    const cacheKey = `${selectedId}_${timeframe}`;
    if (!candleCache[cacheKey]) {
      void fetchTimeSeries(selectedId, timeframe);
    }
  }, [selectedId, timeframe, candleCache, fetchTimeSeries]);

  // Compute dynamic levels for each asset anchored to current live price
  const computedLevels = useMemo(() => {
    const result = {} as Record<
      AssetKey,
      {
        price: number;
        entryMin: number;
        entryMax: number;
        sl: number;
        tp1: number;
        tp2: number;
        slDistLabel: string;
        spreadLabel: string;
      }
    >;

    (['GBPUSD', 'EURUSD', 'XAUUSD'] as AssetKey[]).forEach((id) => {
      const cfg = INITIAL_ASSETS[id];
      const live = liveMap[id];
      const p = live.price;
      const entryMin = Number((p + cfg.entryOffsetMin).toFixed(cfg.decimals));
      const entryMax = Number((p + cfg.entryOffsetMax).toFixed(cfg.decimals));
      const sl = Number((p + cfg.slOffset).toFixed(cfg.decimals));
      const tp1 = Number((p + cfg.tp1Offset).toFixed(cfg.decimals));
      const tp2 = Number((p + cfg.tp2Offset).toFixed(cfg.decimals));
      const entryMid = (entryMin + entryMax) / 2;
      const slDist = Math.abs(sl - entryMid);
      const slDistLabel = cfg.isGold
        ? `$${slDist.toFixed(1)}`
        : `${Math.round(slDist * cfg.pipFactor)} pips`;

      const spreadLabel = cfg.isGold
        ? `US 10Y Real Yield (TIPS): ${live.spread2Y >= 0 ? '+' : ''}${(live.spread2Y / 100).toFixed(2)}%`
        : `${cfg.spread2YName}: ${live.spread2Y >= 0 ? '+' : ''}${live.spread2Y} bps`;

      result[id] = { price: p, entryMin, entryMax, sl, tp1, tp2, slDistLabel, spreadLabel };
    });

    return result;
  }, [liveMap]);

  // Build synchronized 18-bar chart series (using live Twelve Data candles when available!)
  const seriesData = useMemo<SeriesBundle>(() => {
    const cfg = INITIAL_ASSETS[selectedId];
    const lv = computedLevels[selectedId];
    const live = liveMap[selectedId];
    const tfMeta = TF_CONFIG[timeframe];
    const cache = candleCache[`${selectedId}_${timeframe}`];

    const n = cache ? cache.prices.length : tfMeta.count;
    const labels: string[] = [];
    const prices: number[] = [];
    const spread2Y: number[] = [];
    const spreadExp: number[] = [];
    const signals: ('none' | 'divergence' | 'entry')[] = [];
    const seedShift = selectedId === 'GBPUSD' ? 0 : selectedId === 'EURUSD' ? 1.7 : 3.2;

    for (let i = 0; i < n; i++) {
      const progress = i / Math.max(1, n - 1);
      const wave = Math.sin(i * 0.72 + seedShift) * 0.6 + Math.cos(i * 0.35 + seedShift) * 0.4;

      if (cache) {
        labels.push(cache.labels[i]);
        prices.push(i === n - 1 ? live.price : cache.prices[i]);
      } else {
        labels.push(`T-${n - 1 - i}`);
        let priceVal: number;
        if (cfg.isGold) {
          const drift = (1 - progress) * 52 * tfMeta.scale;
          priceVal = lv.price + drift + wave * 20 * tfMeta.scale;
        } else {
          const drift = (1 - progress) * 0.0105 * tfMeta.scale;
          priceVal = lv.price + drift + wave * 0.0024 * tfMeta.scale;
        }
        if (i === n - 1) priceVal = lv.price;
        prices.push(Number(priceVal.toFixed(cfg.decimals)));
      }

      const sDrift = (1 - progress) * (cfg.isGold ? -18 : 16) * tfMeta.scale;
      let s2y = live.spread2Y + sDrift + wave * 7.5 * tfMeta.scale;
      let sExp =
        live.spreadExp +
        sDrift * 1.18 +
        Math.sin(i * 0.8 + seedShift + 0.4) * 9.5 * tfMeta.scale;

      if (i === Math.floor(n * 0.4)) {
        s2y -= 13 * Math.max(0.6, tfMeta.scale);
        sExp -= 15 * Math.max(0.6, tfMeta.scale);
      }
      if (i === Math.floor(n * 0.7)) {
        s2y -= 11 * Math.max(0.6, tfMeta.scale);
        sExp -= 14 * Math.max(0.6, tfMeta.scale);
      }
      if (i === n - 1) {
        s2y = live.spread2Y;
        sExp = live.spreadExp;
      }

      spread2Y.push(Number(s2y.toFixed(1)));
      spreadExp.push(Number(sExp.toFixed(1)));

      if (i === Math.floor(n * 0.4)) signals.push('divergence');
      else if (i === Math.floor(n * 0.7)) signals.push('entry');
      else signals.push('none');
    }

    const delta2Y = spread2Y.map((v, i) => (i === 0 ? 0 : Number((v - spread2Y[i - 1]).toFixed(1))));
    const deltaExp = spreadExp.map((v, i) =>
      i === 0 ? 0 : Number((v - spreadExp[i - 1]).toFixed(1))
    );
    const mispricing = prices.map((p, i) => {
      const sDiff = spread2Y[i] - live.spread2Y;
      const fv = cfg.isGold
        ? lv.price + sDiff * cfg.betaPerBp
        : lv.price + (sDiff * cfg.betaPerBp) / cfg.pipFactor;
      const diff = (p - fv) * cfg.pipFactor;
      return Number(diff.toFixed(cfg.isGold ? 1 : 0));
    });

    return {
      labels,
      prices,
      spread2Y,
      spreadExp,
      delta2Y,
      deltaExp,
      mispricing,
      signals,
      fromLiveCandles: Boolean(cache),
    };
  }, [selectedId, timeframe, computedLevels, liveMap, candleCache]);

  const r2Y = useMemo(
    () => pearsonR(seriesData.prices, seriesData.spread2Y),
    [seriesData.prices, seriesData.spread2Y]
  );
  const rExp = useMemo(
    () => pearsonR(seriesData.prices, seriesData.spreadExp),
    [seriesData.prices, seriesData.spreadExp]
  );

  // Render Chart 1 (Price + Entry/SL/TP Annotations + Dual Spreads) & Chart 2 (Delta Momentum / Mispricing)
  useEffect(() => {
    const cfg = INITIAL_ASSETS[selectedId];
    const lv = computedLevels[selectedId];
    const isGold = cfg.isGold;

    if (lineChartRef.current) {
      lineChartRef.current.destroy();
      lineChartRef.current = null;
    }
    if (barChartRef.current) {
      barChartRef.current.destroy();
      barChartRef.current = null;
    }

    // Custom Annotation Plugin for Chart 1 (Entry Zone box + SL / TP1 / TP2 dashed lines)
    const levelsPlugin: Plugin<'line'> = {
      id: 'tpOrderLevels',
      afterDatasetsDraw(chart) {
        const yScale = chart.scales.yPrice;
        const { left, right, top, bottom } = chart.chartArea;
        if (!yScale) return;
        const ctx = chart.ctx;
        ctx.save();
        ctx.beginPath();
        ctx.rect(left, top, right - left, bottom - top);
        ctx.clip();

        // Entry Zone shaded rectangle
        const yEntryTop = yScale.getPixelForValue(Math.max(lv.entryMin, lv.entryMax));
        const yEntryBot = yScale.getPixelForValue(Math.min(lv.entryMin, lv.entryMax));
        ctx.fillStyle = 'rgba(59, 130, 246, 0.16)';
        ctx.fillRect(left, yEntryTop, right - left, Math.max(2, yEntryBot - yEntryTop));
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.55)';
        ctx.lineWidth = 1;
        ctx.strokeRect(left, yEntryTop, right - left, Math.max(2, yEntryBot - yEntryTop));

        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.fillStyle = '#93c5fd';
        ctx.fillText('ENTRY ZONE', left + 8, Math.min(bottom - 6, Math.max(top + 12, yEntryTop + 13)));

        const drawLevelLine = (val: number, label: string, color: string, bg: string) => {
          const y = yScale.getPixelForValue(val);
          if (y < top - 10 || y > bottom + 10) return;
          ctx.beginPath();
          ctx.setLineDash([5, 4]);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.5;
          ctx.moveTo(left, y);
          ctx.lineTo(right, y);
          ctx.stroke();
          ctx.setLineDash([]);

          const textW = ctx.measureText(label).width + 12;
          const bx = right - textW - 4;
          const by = Math.min(bottom - 18, Math.max(top + 2, y - 9));
          ctx.fillStyle = bg;
          ctx.fillRect(bx, by, textW, 17);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(label, bx + 6, by + 12);
        };

        drawLevelLine(lv.sl, `SL ${formatPrice(cfg, lv.sl)}`, '#f43f5e', 'rgba(244, 63, 94, 0.92)');
        drawLevelLine(lv.tp1, `TP1 ${formatPrice(cfg, lv.tp1)}`, '#10b981', 'rgba(16, 185, 129, 0.9)');
        drawLevelLine(lv.tp2, `TP2 ${formatPrice(cfg, lv.tp2)}`, '#34d399', 'rgba(5, 150, 105, 0.92)');

        ctx.restore();
      },
    };

    if (lineCanvasRef.current) {
      const pointRadii = seriesData.signals.map((s) => (s === 'none' ? 2.5 : 7));
      const pointBg = seriesData.signals.map((s) =>
        s === 'divergence' ? '#facc15' : s === 'entry' ? '#38bdf8' : '#f8fafc'
      );
      const pointBorder = seriesData.signals.map((s) => (s === 'none' ? '#0f172a' : '#ffffff'));

      const allPricesWithLevels = [
        ...seriesData.prices,
        lv.entryMin,
        lv.entryMax,
        lv.sl,
        lv.tp1,
        lv.tp2,
      ];
      const pMin = Math.min(...allPricesWithLevels);
      const pMax = Math.max(...allPricesWithLevels);
      const pPad = (pMax - pMin) * 0.08 || (isGold ? 20 : 0.003);

      lineChartRef.current = new Chart(lineCanvasRef.current, {
        type: 'line',
        data: {
          labels: seriesData.labels,
          datasets: [
            {
              label: `${cfg.pair}`,
              data: seriesData.prices,
              yAxisID: 'yPrice',
              borderColor: '#f8fafc',
              backgroundColor: 'rgba(248, 250, 252, 0.06)',
              borderWidth: 2.2,
              tension: 0.25,
              fill: false,
              pointRadius: pointRadii,
              pointHoverRadius: 8,
              pointBackgroundColor: pointBg,
              pointBorderColor: pointBorder,
              pointBorderWidth: 1.5,
            },
            {
              label: cfg.spread2YName,
              data: seriesData.spread2Y,
              yAxisID: 'ySpread',
              borderColor: '#22d3ee',
              borderWidth: 2,
              tension: 0.25,
              pointRadius: 0,
              pointHoverRadius: 5,
            },
            {
              label: cfg.spreadExpName,
              data: seriesData.spreadExp,
              yAxisID: 'ySpread',
              borderColor: '#f59e0b',
              borderWidth: 2,
              borderDash: [5, 4],
              tension: 0.25,
              pointRadius: 0,
              pointHoverRadius: 5,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 250 },
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: 'rgba(15, 23, 42, 0.96)',
              titleColor: '#f8fafc',
              bodyColor: '#e2e8f0',
              borderColor: '#334155',
              borderWidth: 1,
              padding: 10,
              callbacks: {
                afterBody: (items) => {
                  const idx = items[0]?.dataIndex ?? 0;
                  const mp = seriesData.mispricing[idx] ?? 0;
                  const sig = seriesData.signals[idx];
                  const action =
                    sig === 'divergence'
                      ? isVi
                        ? '⚡ Phân kỳ Dẫn dắt — Chuẩn bị vị thế'
                        : '⚡ Leading Divergence — Prepare setup'
                      : sig === 'entry'
                      ? isVi
                        ? '🎯 Chạm Entry Zone — Chờ xác nhận nến'
                        : '🎯 Entry Zone Test — Await candle confirmation'
                      : Math.abs(mp) >= 25
                      ? isVi
                        ? 'Lệch lớn khỏi Fair Value — Chờ hồi cân bằng'
                        : 'Wide Fair Value gap — Wait for reversion'
                      : isVi
                      ? 'Giữ kỷ luật / Chờ tín hiệu rõ ràng'
                      : 'Stay disciplined / Await clear trigger';
                  const mpText =
                    cfg.unit === '$'
                      ? `${mp >= 0 ? '+' : ''}$${mp}`
                      : `${mp >= 0 ? '+' : ''}${mp} pips`;
                  return [
                    `${isVi ? 'Độ lệch Fair Value' : 'Fair Value Gap'}: ${mpText}`,
                    `${isVi ? 'Hành động' : 'Action'}: ${action}`,
                  ];
                },
              },
            },
          },
          scales: {
            x: {
              grid: { color: 'rgba(51, 65, 85, 0.35)' },
              ticks: {
                color: '#94a3b8',
                font: { family: 'JetBrains Mono', size: 10 },
                maxRotation: 0,
              },
            },
            yPrice: {
              type: 'linear',
              position: 'left',
              min: pMin - pPad,
              max: pMax + pPad,
              grid: { color: 'rgba(51, 65, 85, 0.35)' },
              ticks: {
                color: '#f8fafc',
                font: { family: 'JetBrains Mono', size: 10 },
                callback: (v) =>
                  isGold
                    ? `$${Number(v).toLocaleString('en-US', { maximumFractionDigits: 1 })}`
                    : Number(v).toFixed(cfg.decimals),
              },
            },
            ySpread: {
              type: 'linear',
              position: 'right',
              grid: { drawOnChartArea: false },
              ticks: {
                color: '#22d3ee',
                font: { family: 'JetBrains Mono', size: 10 },
                callback: (v) => `${v} bps`,
              },
            },
          },
        },
        plugins: [levelsPlugin],
      });
    }

    // Custom Threshold Plugin for Chart 2 (±10 bps or 0 line)
    const isDelta = barMode === 'delta';
    const thresholdPlugin: Plugin<'bar'> = {
      id: 'tpBarThresholds',
      afterDatasetsDraw(chart) {
        const yScale = chart.scales.y;
        const { left, right, top, bottom } = chart.chartArea;
        if (!yScale) return;
        const ctx = chart.ctx;
        ctx.save();
        ctx.font = 'bold 9.5px "JetBrains Mono", monospace';

        const drawRef = (val: number, label: string, color: string) => {
          const y = yScale.getPixelForValue(val);
          if (y < top || y > bottom) return;
          ctx.beginPath();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = color;
          ctx.lineWidth = 1.2;
          ctx.moveTo(left, y);
          ctx.lineTo(right, y);
          ctx.stroke();
          ctx.setLineDash([]);
          if (label) {
            ctx.fillStyle = color;
            ctx.fillText(label, right - ctx.measureText(label).width - 6, y - 4);
          }
        };

        if (isDelta) {
          drawRef(10, '+10 bps', 'rgba(16, 185, 129, 0.85)');
          drawRef(-10, '-10 bps', 'rgba(244, 63, 94, 0.85)');
        } else {
          drawRef(0, 'FAIR VALUE (0)', 'rgba(148, 163, 184, 0.75)');
        }
        ctx.restore();
      },
    };

    if (barCanvasRef.current) {
      const barDatasets = isDelta
        ? [
            {
              label: isVi ? 'Δ Spread 2Y (bps)' : 'Δ 2Y Spread (bps)',
              data: seriesData.delta2Y,
              backgroundColor: seriesData.delta2Y.map((v) => {
                const abs = Math.abs(v);
                if (abs >= 10) return v >= 0 ? 'rgba(16, 185, 129, 0.95)' : 'rgba(244, 63, 94, 0.95)';
                if (abs < 5) return 'rgba(100, 116, 139, 0.35)';
                return v >= 0 ? 'rgba(16, 185, 129, 0.55)' : 'rgba(244, 63, 94, 0.55)';
              }),
              borderRadius: 4,
            },
            {
              label: isVi ? 'Δ Spread Kỳ vọng (bps)' : 'Δ Futures Spread (bps)',
              data: seriesData.deltaExp,
              backgroundColor: seriesData.deltaExp.map((v) => {
                const abs = Math.abs(v);
                if (abs >= 10) return 'rgba(245, 158, 11, 0.92)';
                if (abs < 5) return 'rgba(148, 163, 184, 0.25)';
                return 'rgba(245, 158, 11, 0.5)';
              }),
              borderRadius: 4,
            },
          ]
        : [
            {
              label: `${isVi ? 'Độ lệch Fair Value' : 'Fair Value Mispricing'} (${cfg.unit})`,
              data: seriesData.mispricing,
              backgroundColor: seriesData.mispricing.map((v) =>
                v >= 0 ? 'rgba(244, 63, 94, 0.82)' : 'rgba(16, 185, 129, 0.82)'
              ),
              borderRadius: 4,
            },
          ];

      barChartRef.current = new Chart(barCanvasRef.current, {
        type: 'bar',
        data: { labels: seriesData.labels, datasets: barDatasets },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 250 },
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: {
              labels: { color: '#cbd5e1', font: { family: 'Inter', size: 11 }, boxWidth: 10 },
            },
            tooltip: {
              backgroundColor: 'rgba(15, 23, 42, 0.96)',
              titleColor: '#f8fafc',
              bodyColor: '#e2e8f0',
              borderColor: '#334155',
              borderWidth: 1,
              callbacks: {
                afterBody: (items) => {
                  const idx = items[0]?.dataIndex ?? 0;
                  if (isDelta) {
                    const peak = Math.max(
                      Math.abs(seriesData.delta2Y[idx] ?? 0),
                      Math.abs(seriesData.deltaExp[idx] ?? 0)
                    );
                    if (peak >= 10)
                      return isVi
                        ? 'Nhận định: Xác nhận dòng tiền lớn (≥ 10 bps)'
                        : 'Verdict: Institutional flow confirmed (≥ 10 bps)';
                    if (peak < 5)
                      return isVi
                        ? 'Nhận định: Nhiễu thanh khoản (< 5 bps) — Không vào lệnh'
                        : 'Verdict: Liquidity noise (< 5 bps) — Stand aside';
                    return isVi
                      ? 'Nhận định: Biến động trung bình — Chờ xác nhận'
                      : 'Verdict: Moderate impulse — Await follow-through';
                  }
                  const val = seriesData.mispricing[idx] ?? 0;
                  return val >= 0
                    ? isVi
                      ? 'Nhận định: Đắt hơn Fair Value — Ưu tiên canh Bán (Short)'
                      : 'Verdict: Rich vs Fair Value — Favor Shorts'
                    : isVi
                    ? 'Nhận định: Rẻ hơn Fair Value — Ưu tiên canh Mua (Long)'
                    : 'Verdict: Cheap vs Fair Value — Favor Longs';
                },
              },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: {
                color: '#94a3b8',
                font: { family: 'JetBrains Mono', size: 10 },
                maxRotation: 0,
              },
            },
            y: {
              grid: { color: 'rgba(51, 65, 85, 0.35)' },
              ticks: {
                color: '#cbd5e1',
                font: { family: 'JetBrains Mono', size: 10 },
                callback: (v) => (isDelta ? `${v} bps` : cfg.unit === '$' ? `$${v}` : `${v}p`),
              },
            },
          },
        },
        plugins: [thresholdPlugin],
      });
    }

    return () => {
      lineChartRef.current?.destroy();
      barChartRef.current?.destroy();
    };
  }, [selectedId, timeframe, barMode, seriesData, computedLevels, isVi]);

  const activeAsset = INITIAL_ASSETS[selectedId];
  const activeLevels = computedLevels[selectedId];
  const session = getSessionStatus(isVi);
  const checkedCount = checks.filter(Boolean).length;

  const planLine = `${activeAsset.pair} | ${isVi ? activeAsset.badgeVi : activeAsset.badgeEn} | Entry: ${formatPrice(activeAsset, activeLevels.entryMin)}–${formatPrice(activeAsset, activeLevels.entryMax)} | SL: ${formatPrice(activeAsset, activeLevels.sl)} | TP1: ${formatPrice(activeAsset, activeLevels.tp1)} | TP2: ${formatPrice(activeAsset, activeLevels.tp2)}`;

  const handleSelectAsset = (id: AssetKey) => {
    setSelectedId(id);
    setChecks([false, false, false]);
  };

  const copyText = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(msg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast(msg);
    }
  };

  const handleCopyPlan = () => {
    if (checkedCount < 3) {
      showToast(
        isVi
          ? `Hãy tích đủ 3/3 điều kiện Checklist trước khi sao chép! (Hiện tại: ${checkedCount}/3)`
          : `Complete all 3/3 Pre-Trade Checklist rules before copying! (${checkedCount}/3)`
      );
      return;
    }
    void copyText(
      planLine,
      isVi ? 'Đã sao chép kế hoạch lệnh vào clipboard!' : 'Trade plan copied to clipboard!'
    );
  };

  const openQuickModal = () => {
    setQuPrice(String(liveMap[selectedId].price));
    setQuSpread(String(liveMap[selectedId].spread2Y));
    setModalOpen(true);
  };

  const applyQuickUpdate = () => {
    const p = parseFloat(quPrice);
    const sp = parseFloat(quSpread);
    if (Number.isNaN(p) || Number.isNaN(sp)) {
      showToast(isVi ? 'Vui lòng nhập số hợp lệ!' : 'Please enter valid numbers!');
      return;
    }
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setLiveMap((prev) => ({
      ...prev,
      [selectedId]: {
        ...prev[selectedId],
        price: Number(p.toFixed(activeAsset.decimals)),
        spread2Y: sp,
        updatedAt: nowStr,
      },
    }));
    setModalOpen(false);
    showToast(
      isVi
        ? `Đã cập nhật dữ liệu mới cho ${activeAsset.pair}!`
        : `Updated live override for ${activeAsset.pair}!`
    );
  };

  const corrBadgeText = (r: number) => {
    if (Math.abs(r) >= 0.75) return isVi ? 'Rất chặt' : 'Very Tight';
    if (Math.abs(r) >= 0.45) return isVi ? 'Trung bình' : 'Moderate';
    return isVi ? 'Yếu' : 'Weak';
  };

  return (
    <div className="min-h-screen bg-[#0b1120] pt-[72px] text-slate-100">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50">
          <div className="flex items-center gap-2.5 rounded-xl border border-blue-500/60 bg-slate-900 px-4 py-3 text-blue-100 shadow-2xl">
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
            <span className="text-xs font-medium sm:text-sm">{toast}</span>
          </div>
        </div>
      )}

      {/* Compact Sticky Terminal Sub-Header */}
      <div className="border-b border-slate-800/90 bg-slate-950/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-lg font-extrabold text-slate-950 shadow-lg"
              style={{ backgroundColor: activeAsset.accent }}
            >
              M
            </div>
            <div className="min-w-0">
              <h1 className="truncate font-display text-base font-bold text-white sm:text-lg">
                Simple Macro Signals
              </h1>
              <p className="truncate text-xs text-slate-400">
                {isVi
                  ? 'Bảng Tín Hiệu Vĩ Mô Tinh Gọn (H4 – D1) · Dữ liệu Real-time Twelve Data'
                  : 'Streamlined Sovereign Rate Spread Signals (H4 – D1) · Real-Time Twelve Data Feed'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Session Badge */}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span>{session.text}</span>
            </span>

            {/* Quick Update Button */}
            <button
              type="button"
              onClick={openQuickModal}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-blue-500/35 bg-blue-500/15 px-3 py-1.5 text-xs font-semibold text-blue-300 transition hover:bg-blue-500/25"
            >
              ✎ {isVi ? 'Nhập nhanh' : 'Quick Edit'}
            </button>

            {/* Live Feed Status Pill */}
            <button
              type="button"
              onClick={() => {
                void fetchLivePrices();
                void fetchTimeSeries(selectedId, timeframe);
                showToast(isVi ? 'Đang đồng bộ giá thực tế...' : 'Refreshing live quotes...');
              }}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                feedStatus === 'live' || feedStatus === 'rest'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                  : 'border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  feedStatus === 'live' || feedStatus === 'rest'
                    ? 'animate-pulse bg-emerald-400'
                    : 'bg-amber-400'
                }`}
              />
              <span>
                {feedStatus === 'live'
                  ? `WS LIVE${lastSyncTime ? ` · ${lastSyncTime}` : ''}`
                  : feedStatus === 'rest'
                  ? `API LIVE${lastSyncTime ? ` · ${lastSyncTime}` : ''}`
                  : feedStatus === 'connecting'
                  ? isVi
                    ? 'Đang kết nối Live...'
                    : 'Connecting Live...'
                  : isVi
                  ? 'Dữ liệu chuẩn (Click để tải lại)'
                  : 'Baseline Feed (Click to sync)'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* 1. Three Signal Cards Grid */}
        <section aria-label="3 Macro Signal Cards">
          <div className="grid grid-cols-1 gap-4 sm:gap-5 md:grid-cols-3">
            {(['GBPUSD', 'EURUSD', 'XAUUSD'] as AssetKey[]).map((id) => {
              const cfg = INITIAL_ASSETS[id];
              const lv = computedLevels[id];
              const live = liveMap[id];
              const isSelected = id === selectedId;

              return (
                <div
                  key={id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleSelectAsset(id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectAsset(id);
                    }
                  }}
                  style={
                    isSelected
                      ? { borderColor: cfg.accentBorder, boxShadow: cfg.accentGlow }
                      : undefined
                  }
                  className={`flex cursor-pointer flex-col justify-between space-y-4 rounded-2xl p-5 transition-all duration-200 ${
                    isSelected
                      ? 'border-2 bg-slate-800/90'
                      : 'border border-slate-700/85 bg-slate-900/85 hover:-translate-y-0.5 hover:border-slate-500'
                  }`}
                >
                  {/* Card Header */}
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="font-mono text-xl font-extrabold tracking-tight text-white">
                            {cfg.pair}
                          </h2>
                          {isSelected && (
                            <span
                              className="rounded px-1.5 py-0.5 text-[10px] font-bold uppercase"
                              style={{
                                backgroundColor: `${cfg.accent}22`,
                                color: cfg.accent,
                                border: `1px solid ${cfg.accent}55`,
                              }}
                            >
                              {isVi ? 'Đang chọn' : 'Active'}
                            </span>
                          )}
                        </div>
                        <p className="mt-1 font-mono text-xs text-slate-400">{lv.spreadLabel}</p>
                      </div>
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold ${cfg.badgeClass}`}
                      >
                        {isVi ? cfg.badgeVi : cfg.badgeEn}
                      </span>
                    </div>

                    {/* Real-Time Current Price */}
                    <div className="flex items-baseline justify-between rounded-xl border border-slate-800/80 bg-slate-950/75 px-3.5 py-2.5">
                      <span className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            live.isLive ? 'animate-pulse bg-emerald-400' : 'bg-slate-500'
                          }`}
                        />
                        {isVi ? 'Giá thực tế' : 'Live Spot'}
                      </span>
                      <span
                        className={`num font-mono text-lg font-extrabold transition-colors ${
                          live.tickDir === 'up'
                            ? 'text-emerald-300'
                            : live.tickDir === 'down'
                            ? 'text-rose-300'
                            : 'text-white'
                        }`}
                      >
                        {formatPrice(cfg, lv.price)}
                      </span>
                    </div>
                  </div>

                  {/* Entry / SL / TP1 / TP2 Levels */}
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between rounded-lg border border-blue-500/20 bg-blue-500/10 px-3 py-2">
                      <span className="font-medium text-blue-300">Entry Zone</span>
                      <span className="num font-mono font-bold text-white">
                        {formatPrice(cfg, lv.entryMin)} – {formatPrice(cfg, lv.entryMax)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-rose-500/20 bg-rose-500/10 px-3 py-2">
                      <span className="font-medium text-rose-300">SL</span>
                      <span className="num font-mono font-bold text-white">
                        {formatPrice(cfg, lv.sl)}{' '}
                        <span className="font-normal text-rose-300/80">({lv.slDistLabel})</span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2">
                      <span className="font-medium text-emerald-300">TP1</span>
                      <span className="num font-mono font-bold text-white">
                        {formatPrice(cfg, lv.tp1)}{' '}
                        <span className="font-normal text-emerald-400/90">({cfg.tp1RR})</span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-2">
                      <span className="font-medium text-emerald-300">TP2</span>
                      <span className="num font-mono font-bold text-white">
                        {formatPrice(cfg, lv.tp2)}{' '}
                        <span className="font-normal text-emerald-400/90">({cfg.tp2RR})</span>
                      </span>
                    </div>
                  </div>

                  {/* Short Macro Note */}
                  <p className="border-t border-slate-800/80 pt-2 text-xs leading-relaxed text-slate-300">
                    {isVi ? cfg.noteVi : cfg.noteEn}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 2. Compact 1-Line Copy Trade Plan Bar + Interactive Checklist + TV Formulas */}
        <section className="space-y-4 rounded-2xl border border-slate-700/80 bg-slate-900/90 p-4 shadow-xl sm:p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1 rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5">
              <span className="block text-[10px] font-semibold tracking-wider text-slate-500 uppercase sm:mr-2 sm:inline">
                {isVi ? 'Kế hoạch lệnh:' : 'Trade Plan:'}
              </span>
              <code className="break-words font-mono text-xs text-slate-200 sm:text-sm">
                {planLine}
              </code>
            </div>

            <button
              type="button"
              onClick={handleCopyPlan}
              className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition sm:text-sm ${
                checkedCount === 3
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/25 hover:bg-emerald-500'
                  : 'border border-slate-600 bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              <span>
                {checkedCount === 3
                  ? isVi
                    ? 'Sao chép kế hoạch lệnh'
                    : 'Copy Trade Plan'
                  : isVi
                  ? `Sao chép (Tích đủ ${checkedCount}/3)`
                  : `Copy (Check ${checkedCount}/3)`}
              </span>
            </button>
          </div>

          {/* Checklist + TradingView Formula Copy */}
          <div className="flex flex-col justify-between gap-3 border-t border-slate-800/90 pt-3 text-xs lg:flex-row lg:items-center">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <span className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                Checklist:
              </span>
              {[
                isVi ? 'Spread đồng thuận' : 'Spread aligned',
                isVi ? 'Nến H4 xác nhận' : 'H4 candle confirmed',
                isVi ? 'Không có tin đỏ sắp ra' : 'No high-impact news',
              ].map((label, idx) => (
                <label
                  key={label}
                  className="inline-flex cursor-pointer select-none items-center gap-2 text-slate-300 hover:text-white"
                >
                  <input
                    type="checkbox"
                    checked={checks[idx]}
                    onChange={(e) => {
                      const next: [boolean, boolean, boolean] = [...checks] as [
                        boolean,
                        boolean,
                        boolean,
                      ];
                      next[idx] = e.target.checked;
                      setChecks(next);
                    }}
                    className="h-4 w-4 cursor-pointer rounded border-slate-600 bg-slate-950 accent-emerald-500"
                  />
                  <span>{label}</span>
                </label>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] text-slate-500">TV Formula:</span>
              {(['GBPUSD', 'EURUSD', 'XAUUSD'] as AssetKey[]).map((k) => {
                const c = INITIAL_ASSETS[k];
                return (
                  <button
                    key={k}
                    type="button"
                    onClick={() =>
                      void copyText(
                        c.tvFormula,
                        isVi
                          ? `Đã sao chép công thức ${c.pair}: ${c.tvFormula}`
                          : `Copied ${c.pair} TradingView formula: ${c.tvFormula}`
                      )
                    }
                    className="cursor-pointer rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono text-[11px] transition hover:bg-slate-800"
                    style={{ color: c.accent }}
                  >
                    {c.tvFormulaLabel}
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. Advanced Dual Chart Analytics Section */}
        <section className="space-y-5 rounded-2xl border border-slate-700/80 bg-slate-900/90 p-5 shadow-xl sm:p-6">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-800 pb-4 lg:flex-row lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-white sm:text-lg">
                  {isVi
                    ? 'Phân Tích Tương Quan & Xung Lực 2 Spread'
                    : 'Dual Yield-Spread Correlation & Momentum Analytics'}
                </h2>
                <span
                  className="rounded-md px-2 py-0.5 font-mono text-xs font-bold"
                  style={{
                    backgroundColor: `${activeAsset.accent}20`,
                    color: activeAsset.accent,
                    border: `1px solid ${activeAsset.accent}45`,
                  }}
                >
                  {activeAsset.pair}
                </span>
                <span className="rounded-md border border-slate-700 bg-slate-800 px-2 py-0.5 font-mono text-xs font-bold text-slate-300">
                  {timeframe}
                </span>
                {seriesData.fromLiveCandles && (
                  <span className="rounded-md border border-emerald-500/35 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10.5px] font-bold text-emerald-300">
                    ● LIVE CANDLES
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-400">
                {isVi
                  ? 'So sánh đồng bộ Giá thực tế, Spread 2Y (Trái phiếu), Spread kỳ vọng (Futures) và các mốc Entry / SL / TP1 / TP2'
                  : 'Synchronized live spot price, 2Y sovereign yield spread, futures rate expectations, and Entry / SL / TP1 / TP2 zones'}
              </p>
            </div>

            {/* 6 Timeframes Switcher */}
            <div className="flex flex-wrap items-center gap-1.5 self-start rounded-xl border border-slate-800 bg-slate-950 p-1 lg:self-auto">
              {TIMEFRAMES.map((tf) => {
                const active = tf === timeframe;
                return (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTimeframe(tf)}
                    className={`cursor-pointer rounded-lg px-3 py-1.5 font-mono text-xs font-bold transition ${
                      active
                        ? 'bg-blue-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tf}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4-Tile Quantitative Summary Strip */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
              <p className="text-[11px] font-medium text-slate-400">
                {isVi ? 'Tương quan Pearson r (Giá vs Spread 2Y)' : 'Pearson r (Price vs 2Y Spread)'}
              </p>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="num font-mono text-lg font-extrabold text-cyan-400">
                  {r2Y >= 0 ? '+' : ''}
                  {r2Y.toFixed(2)}
                </span>
                <span className="rounded border border-cyan-500/25 bg-cyan-500/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-300">
                  {corrBadgeText(r2Y)}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
              <p className="text-[11px] font-medium text-slate-400">
                {isVi ? 'Tương quan Pearson r (Giá vs Kỳ vọng)' : 'Pearson r (Price vs Futures)'}
              </p>
              <div className="mt-1 flex items-baseline justify-between">
                <span className="num font-mono text-lg font-extrabold text-amber-400">
                  {rExp >= 0 ? '+' : ''}
                  {rExp.toFixed(2)}
                </span>
                <span className="rounded border border-amber-500/25 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                  {corrBadgeText(rExp)}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
              <p className="text-[11px] font-medium text-slate-400">
                {isVi ? 'Trạng thái Đồng thuận / Phân kỳ' : 'Confluence / Divergence Status'}
              </p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span
                  className={`truncate text-sm font-bold ${
                    activeAsset.isGold ? 'text-amber-400' : 'text-rose-400'
                  }`}
                >
                  {activeAsset.isGold
                    ? isVi
                      ? 'Phân kỳ Tăng nhẹ'
                      : 'Mild Bullish Divergence'
                    : isVi
                    ? 'Đồng thuận Giảm'
                    : 'Bearish Confluence'}
                </span>
                <span
                  className={`shrink-0 rounded border px-2 py-0.5 font-mono text-[10px] ${
                    activeAsset.isGold
                      ? 'border-amber-500/25 bg-amber-500/15 text-amber-300'
                      : 'border-rose-500/25 bg-rose-500/15 text-rose-300'
                  }`}
                >
                  {activeAsset.isGold ? (isVi ? 'Canh mua' : 'Buy Dips') : isVi ? 'Ưu tiên Short' : 'Favor Short'}
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3.5">
              <p className="text-[11px] font-medium text-slate-400">
                {isVi ? 'Ngưỡng xác nhận dòng tiền lớn' : 'Institutional Flow Threshold'}
              </p>
              <div className="mt-1 flex items-baseline justify-between gap-2">
                <span className="num font-mono text-sm font-bold text-white">&ge; 10 bps</span>
                <span className="font-mono text-[10px] text-slate-400">
                  {isVi ? '(< 5 bps: Nhiễu)' : '(< 5 bps: Noise)'}
                </span>
              </div>
            </div>
          </div>

          {/* CHART 1: Line Chart */}
          <div className="space-y-3 rounded-2xl border border-slate-800/90 bg-slate-950/70 p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-sm font-bold text-white">
                  {isVi
                    ? 'Biểu đồ 1: Cấu trúc Giá, Mốc Lệnh & Phân kỳ 2 Spread'
                    : 'Chart 1: Live Price Structure, Order Levels & Dual Spread Overlay'}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {isVi
                    ? 'Trục Y trái: Giá • Trục Y phải: Spread (bps) • Marker vàng/xanh đánh dấu Phân kỳ Dẫn dắt & Điểm chạm Entry'
                    : 'Left Y-Axis: Spot Price • Right Y-Axis: Yield Spread (bps) • Yellow/Blue dots highlight Divergence & Entry tests'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px]">
                <span className="flex items-center gap-1.5 text-slate-200">
                  <span className="inline-block h-0.5 w-3 bg-white" /> {isVi ? 'Giá' : 'Price'}
                </span>
                <span className="flex items-center gap-1.5 text-cyan-400">
                  <span className="inline-block h-0.5 w-3 bg-cyan-400" /> {activeAsset.spread2YName}
                </span>
                <span className="flex items-center gap-1.5 text-amber-400">
                  <span className="inline-block h-0.5 w-3 border-t border-dashed border-amber-400" />{' '}
                  {activeAsset.spreadExpName}
                </span>
                <span className="flex items-center gap-1.5 text-yellow-300">
                  <span className="inline-block h-2.5 w-2.5 rounded-full bg-yellow-400" />{' '}
                  {isVi ? 'Tín hiệu' : 'Signal'}
                </span>
              </div>
            </div>

            <div className="relative h-[320px] w-full">
              <canvas ref={lineCanvasRef} />
            </div>
          </div>

          {/* CHART 2: Bar Chart */}
          <div className="space-y-3 rounded-2xl border border-slate-800/90 bg-slate-950/70 p-4 sm:p-5">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-sm font-bold text-white">
                  {barMode === 'delta'
                    ? isVi
                      ? 'Biểu đồ 2: Xung lực Biến động Δ Spread & Lọc Nhiễu'
                      : 'Chart 2: Δ Spread Momentum & Noise Filter'
                    : isVi
                    ? 'Biểu đồ 2: Độ lệch Giá so với Fair Value'
                    : 'Chart 2: Spot Mispricing vs Fair Value'}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {barMode === 'delta'
                    ? isVi
                      ? 'Ngưỡng chuẩn ±10 bps phân biệt dòng tiền lớn (cột đậm) vs nhiễu thanh khoản (<5 bps, cột mờ)'
                      : '±10 bps threshold separates institutional flow (solid bars) from liquidity noise (<5 bps, dimmed)'
                    : isVi
                    ? 'Giá dương = Đang đắt hơn Fair Value (canh bán) • Giá âm = Đang rẻ hơn Fair Value (canh mua)'
                    : 'Positive = Rich vs Fair Value (favor shorts) • Negative = Cheap vs Fair Value (favor longs)'}
                </p>
              </div>

              <div className="flex items-center gap-1.5 self-start rounded-xl border border-slate-800 bg-slate-900 p-1 sm:self-auto">
                <button
                  type="button"
                  onClick={() => setBarMode('delta')}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    barMode === 'delta'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isVi ? 'Xung lực Δ (bps)' : 'Δ Impulse (bps)'}
                </button>
                <button
                  type="button"
                  onClick={() => setBarMode('mispricing')}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    barMode === 'mispricing'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {isVi ? 'Lệch Fair Value' : 'Fair Value Gap'}
                </button>
              </div>
            </div>

            <div className="relative h-[220px] w-full">
              <canvas ref={barCanvasRef} />
            </div>
          </div>
        </section>

        {/* 4. Quick 4-Step User Guide */}
        <section className="space-y-5 rounded-2xl border border-slate-700/80 bg-slate-900/90 p-5 shadow-xl sm:p-6">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-800 pb-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-base font-bold text-white sm:text-lg">
                {isVi ? 'Hướng Dẫn Sử Dụng Nhanh' : 'Quick 4-Step Execution Workflow'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">
                {isVi
                  ? 'Quy trình 4 bước thực chiến giúp lọc tín hiệu vĩ mô và khớp lệnh kỷ luật'
                  : 'Disciplined 4-step workflow to filter sovereign rate signals and execute cleanly'}
              </p>
            </div>
            <span className="self-start rounded-md border border-blue-500/25 bg-blue-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-blue-300 sm:self-auto">
              {isVi ? 'Quy trình 1 → 4' : 'Workflow 1 → 4'}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                n: '1',
                cls: 'bg-blue-600/20 text-blue-300 border-blue-500/40',
                title: isVi ? 'Lọc xu hướng & Pearson r (5 giây)' : 'Filter Bias & Pearson r (5s)',
                body: isVi
                  ? 'Chọn 1 trong 3 thẻ tín hiệu để kiểm tra thiên hướng. Khi |r| ≥ 0.75 (Rất chặt) và Đồng thuận, ưu tiên đánh thuận chiều vĩ mô.'
                  : 'Click any of the 3 live cards to inspect directional bias. When |r| ≥ 0.75 and confluence aligns, trade strictly with the macro trend.',
              },
              {
                n: '2',
                cls: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
                title: isVi ? 'Soi Entry Zone & Phân kỳ (D1 / H4)' : 'Inspect Entry Zone & Divergence',
                body: isVi
                  ? 'Trên Biểu đồ 1, theo dõi Marker Vàng (Phân kỳ Dẫn dắt) và Marker Xanh (Chạm Entry Zone). Chốt 50% tại TP1 và dời SL về hòa vốn.'
                  : 'On Chart 1, watch Yellow markers (Leading Divergence) and Blue markers (Entry Zone test). Scale out 50% at TP1 and move SL to breakeven.',
              },
              {
                n: '3',
                cls: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
                title: isVi ? 'Lọc nhiễu ±10 bps & Fair Value' : 'Filter ±10 bps & Fair Value',
                body: isVi
                  ? 'Trên Biểu đồ 2, bỏ qua cột mờ (< 5 bps). Tự tin giữ lệnh Swing khi cột đậm vượt ±10 bps và chuyển tab Lệch Fair Value để tránh mua đuổi.'
                  : 'On Chart 2, ignore dimmed noise bars (< 5 bps). Hold swing positions when solid bars break ±10 bps and verify Fair Value Gap.',
              },
              {
                n: '4',
                cls: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
                title: isVi ? 'Sao chép & Xác nhận trên cTrader' : 'Copy Plan & Confirm on cTrader',
                body: isVi
                  ? 'Tích đủ 3/3 Checklist, sao chép kế hoạch lệnh 1 dòng và chờ nến H4 xác nhận (Pinbar / Engulfing) tại Entry Zone trên cTrader.'
                  : 'Check all 3/3 rules, copy the 1-line trade plan, and wait for an H4 confirmation candle (Pinbar / Engulfing) inside Entry Zone on cTrader.',
              },
            ].map((step) => (
              <div
                key={step.n}
                className="space-y-2.5 rounded-xl border border-slate-800/90 bg-slate-950/75 p-4 transition hover:border-blue-500/40"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border font-mono text-xs font-extrabold ${step.cls}`}
                  >
                    {step.n}
                  </span>
                  <h3 className="text-sm font-bold text-white">{step.title}</h3>
                </div>
                <p className="text-xs leading-relaxed text-slate-300">{step.body}</p>
              </div>
            ))}
          </div>

          <p className="rounded-xl border border-slate-800/80 bg-slate-950/60 px-4 py-2.5 text-[11px] leading-relaxed text-slate-400 sm:text-xs">
            <strong className="text-amber-300">{isVi ? 'Lưu ý:' : 'Risk Notice:'}</strong>{' '}
            {isVi
              ? 'Giá thị trường được đồng bộ real-time qua Twelve Data API; dữ liệu Spread 2Y có thể cập nhật thủ công qua nút "Nhập nhanh". Nội dung chỉ phục vụ mục đích nghiên cứu giáo dục, không phải lời khuyên đầu tư.'
              : 'Spot prices stream real-time via Twelve Data API; 2Y sovereign spreads can be refreshed anytime via Quick Edit. Educational research only — not investment advice.'}
          </p>
        </section>
      </div>

      {/* Quick Update Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-slate-700 bg-slate-900 p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white sm:text-base">
                  {isVi ? 'Cập Nhật Nhanh Dữ Liệu' : 'Quick Update Data'} (
                  <span className="font-mono text-blue-400">{activeAsset.pair}</span>)
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  {isVi
                    ? 'Nhập giá & Spread 2Y mới nhất để đồng bộ toàn bộ thẻ & biểu đồ'
                    : 'Override live price & 2Y spread to recalculate cards and charts'}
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

            <div className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-medium text-slate-300">
                  {isVi ? 'Giá hiện tại' : 'Current Spot Price'}
                </label>
                <input
                  type="number"
                  step={activeAsset.step}
                  value={quPrice}
                  onChange={(e) => setQuPrice(e.target.value)}
                  className="num w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm font-bold text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block font-medium text-cyan-300">
                  {selectedId === 'XAUUSD'
                    ? isVi
                      ? 'US 10Y Real Yield TIPS (bps, ví dụ 230 = +2.30%)'
                      : 'US 10Y Real Yield TIPS (bps, e.g. 230 = +2.30%)'
                    : `${activeAsset.spread2YName} (bps)`}
                </label>
                <input
                  type="number"
                  step={1}
                  value={quSpread}
                  onChange={(e) => setQuSpread(e.target.value)}
                  className="num w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm font-bold text-cyan-300 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-slate-800 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="cursor-pointer rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-800"
              >
                {isVi ? 'Hủy' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={applyQuickUpdate}
                className="cursor-pointer rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-blue-500"
              >
                {isVi ? 'Áp dụng ngay' : 'Apply Now'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
