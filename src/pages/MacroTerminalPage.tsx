import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Chart from 'chart.js/auto';
import {
  ASSET_CONFIGS,
  buildInitialTimeframes,
  type AssetDriverState,
  type AssetId,
  type CycleFilterId,
  type MacroBarPoint,
  type TimeframeId,
} from '../data/macroTerminalData';

const HARDCODED_TWELVEDATA_API_KEY = '5049b6a29a4d492b8517a4c8f3d13a5c';

type TdSymbol = 'GBP/USD' | 'EUR/USD' | 'XAU/USD';
type PillState = { state: 'idle' | 'ok' | 'warn'; text: string };

function computeSma(arr: number[], period: number): number[] {
  return arr.map((_, idx) => {
    const start = Math.max(0, idx - period + 1);
    const slice = arr.slice(start, idx + 1);
    const sum = slice.reduce((a, b) => a + b, 0);
    return Number((sum / slice.length).toFixed(2));
  });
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

export const MacroTerminalPage: React.FC = () => {
  // Per-asset simulator states
  const [assetStates, setAssetStates] = useState<Record<AssetId, AssetDriverState>>(() => ({
    gbpusd: { ...ASSET_CONFIGS.gbpusd.defaults },
    eurusd: { ...ASSET_CONFIGS.eurusd.defaults },
    xauusd: { ...ASSET_CONFIGS.xauusd.defaults },
  }));

  // Multi-timeframe series storage
  const [seriesStore, setSeriesStore] = useState<
    Record<AssetId, Record<TimeframeId, MacroBarPoint[]>>
  >(() => buildInitialTimeframes());

  const [activeAssetId, setActiveAssetId] = useState<AssetId>('gbpusd');
  const [activeTimeframe, setActiveTimeframe] = useState<TimeframeId>('M1');
  const [activeCycle, setActiveCycle] = useState<CycleFilterId>('all');
  const [seriesVisibility, setSeriesVisibility] = useState<[boolean, boolean, boolean]>([
    true,
    true,
    true,
  ]);

  // Toast notification
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 2800);
  }, []);

  // Tick flash tracker: increments key so CSS animation replays on each price change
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
  const [modalSpot, setModalSpot] = useState(0);

  // Chart Canvas & Instance Refs
  const canvas1Ref = useRef<HTMLCanvasElement | null>(null);
  const canvas2Ref = useRef<HTMLCanvasElement | null>(null);
  const chart1Ref = useRef<Chart | null>(null);
  const chart2Ref = useRef<Chart | null>(null);

  const cfg = ASSET_CONFIGS[activeAssetId];
  const currentSt = assetStates[activeAssetId];
  const currentComputed = useMemo(() => cfg.compute(currentSt), [cfg, currentSt]);
  const currentSignal = getSignalBadge(currentComputed.deviation, cfg.threshold);

  // Build synchronized series for active asset & timeframe (last bar synced to simulator)
  const syncedSeriesForActive = useMemo(() => {
    const baseArr = seriesStore[activeAssetId][activeTimeframe];
    if (!baseArr || baseArr.length === 0) return [];
    const copy = baseArr.slice();
    const last = { ...copy[copy.length - 1] };
    last.spot = currentSt.spot;
    last.d1 = currentSt.d1;
    last.d2 = currentSt.d2;
    last.d3 = currentSt.d3;
    last.d4 = currentSt.d4;
    last.primary = Number(currentComputed.primaryVal.toFixed(2));
    last.secondary =
      activeAssetId === 'xauusd'
        ? Number(currentSt.d2.toFixed(2))
        : Number(currentComputed.secondaryVal.toFixed(2));
    copy[copy.length - 1] = last;
    return copy;
  }, [activeAssetId, activeTimeframe, currentComputed, currentSt, seriesStore]);

  // Filtered slice for Chart 1 & Chart 2
  const chartDataSlice = useMemo(() => {
    if (activeCycle === 'tightening') {
      return syncedSeriesForActive.filter((d) => d.year === 2022 || d.year === 2023);
    }
    if (activeCycle === 'recent2y') {
      return syncedSeriesForActive.filter((d) => d.year === 2025 || d.year === 2026);
    }
    if (activeCycle === 'last20') {
      return syncedSeriesForActive.slice(-20);
    }
    return syncedSeriesForActive;
  }, [activeCycle, syncedSeriesForActive]);

  // Render / Update Chart.js Charts
  useEffect(() => {
    if (!canvas1Ref.current || !canvas2Ref.current) return;

    if (chart1Ref.current) {
      chart1Ref.current.destroy();
      chart1Ref.current = null;
    }
    if (chart2Ref.current) {
      chart2Ref.current.destroy();
      chart2Ref.current = null;
    }

    const labels = chartDataSlice.map((d) => d.label);
    const spotArr = chartDataSlice.map((d) => d.spot);
    const primaryArr = chartDataSlice.map((d) => d.primary);
    const secondaryArr = chartDataSlice.map((d) => d.secondary);
    const smaPeriod = Math.min(20, Math.max(5, Math.floor(primaryArr.length / 3)));
    const smaArr = computeSma(primaryArr, smaPeriod);

    const ctx1 = canvas1Ref.current.getContext('2d');
    if (ctx1) {
      chart1Ref.current = new Chart(ctx1, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: cfg.labels.series0,
              data: spotArr,
              borderColor: '#00e5ff',
              backgroundColor: 'rgba(0, 229, 255, 0.08)',
              borderWidth: 2.2,
              pointRadius: chartDataSlice.map((d) =>
                d.isCurrent ? 5 : chartDataSlice.length > 50 ? 1 : 2.5
              ),
              pointBackgroundColor: chartDataSlice.map((d) =>
                d.isCurrent ? '#ffffff' : '#00e5ff'
              ),
              tension: 0.25,
              yAxisID: 'yLeft',
              fill: true,
              hidden: !seriesVisibility[0],
            },
            {
              label: cfg.labels.series1,
              data: primaryArr,
              borderColor: '#00e676',
              borderWidth: 2.2,
              pointRadius: chartDataSlice.map((d) =>
                d.isCurrent ? 5 : chartDataSlice.length > 50 ? 1 : 2.5
              ),
              pointBackgroundColor: chartDataSlice.map((d) =>
                d.isCurrent ? '#ffffff' : '#00e676'
              ),
              tension: 0.25,
              yAxisID: 'yRight',
              hidden: !seriesVisibility[1],
            },
            {
              label: cfg.labels.series2,
              data: secondaryArr,
              borderColor: '#b388ff',
              borderDash: [5, 4],
              borderWidth: 1.8,
              pointRadius: 0,
              tension: 0.25,
              yAxisID: 'yRight',
              hidden: !seriesVisibility[2],
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0b0e14',
              titleColor: '#f8fafc',
              bodyColor: '#e2e8f0',
              borderColor: '#2a2e39',
              borderWidth: 1,
              padding: 10,
              titleFont: { family: 'JetBrains Mono', size: 12 },
              bodyFont: { family: 'JetBrains Mono', size: 11 },
              callbacks: {
                title: (items) => {
                  const pt = chartDataSlice[items[0].dataIndex];
                  return pt ? `${pt.date} (${activeTimeframe})` : '';
                },
                label: (ctx) => {
                  const val = ctx.parsed.y ?? 0;
                  if (ctx.datasetIndex === 0) {
                    return ` ${cfg.name}: ${formatSpot(activeAssetId, val)}`;
                  }
                  const sign = val >= 0 ? '+' : '';
                  return ` ${ctx.dataset.label}: ${sign}${val.toFixed(2)}% (${sign}${Math.round(
                    val * 100
                  )} bps)`;
                },
              },
            },
          },
          scales: {
            x: {
              grid: { color: 'rgba(42, 46, 57, 0.5)' },
              ticks: {
                color: '#94a3b8',
                maxTicksLimit: 14,
                font: { family: 'JetBrains Mono', size: 11 },
              },
            },
            yLeft: {
              type: 'linear',
              position: 'left',
              grid: { color: 'rgba(42, 46, 57, 0.5)' },
              ticks: {
                color: '#00e5ff',
                font: { family: 'JetBrains Mono', size: 11 },
                callback: (v) =>
                  activeAssetId === 'xauusd'
                    ? `$${Number(v).toLocaleString('en-US', { maximumFractionDigits: 0 })}`
                    : Number(v).toFixed(3),
              },
            },
            yRight: {
              type: 'linear',
              position: 'right',
              reverse: cfg.labels.yRightInverted,
              grid: { drawOnChartArea: false },
              ticks: {
                color: '#00e676',
                font: { family: 'JetBrains Mono', size: 11 },
                callback: (v) => `${Number(v) >= 0 ? '+' : ''}${Number(v).toFixed(2)}%`,
              },
            },
          },
        },
      });
    }

    const ctx2 = canvas2Ref.current.getContext('2d');
    if (ctx2) {
      chart2Ref.current = new Chart(ctx2, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              type: 'line',
              label: 'Spread SMA (Đường trung bình)',
              data: smaArr,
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
              borderWidth: 1.8,
              pointRadius: 0,
              tension: 0.3,
              order: 2,
            },
            {
              type: 'bar',
              label: cfg.labels.series1,
              data: primaryArr,
              backgroundColor: primaryArr.map((v) => {
                if (activeAssetId === 'xauusd')
                  return v <= 1.5 ? 'rgba(0, 230, 118, 0.65)' : 'rgba(255, 82, 82, 0.65)';
                if (activeAssetId === 'eurusd')
                  return v >= -1.65 ? 'rgba(0, 230, 118, 0.65)' : 'rgba(255, 82, 82, 0.65)';
                return v >= 0 ? 'rgba(0, 230, 118, 0.65)' : 'rgba(255, 82, 82, 0.65)';
              }),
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
          plugins: {
            legend: {
              position: 'top',
              labels: {
                color: '#cbd5e1',
                font: { family: 'Inter', size: 11 },
                boxWidth: 10,
                usePointStyle: true,
              },
            },
            tooltip: {
              backgroundColor: '#0b0e14',
              borderColor: '#2a2e39',
              borderWidth: 1,
              titleFont: { family: 'JetBrains Mono', size: 11 },
              bodyFont: { family: 'JetBrains Mono', size: 11 },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: {
                color: '#94a3b8',
                maxTicksLimit: 14,
                font: { family: 'JetBrains Mono', size: 10 },
              },
            },
            y: {
              grid: { color: 'rgba(42, 46, 57, 0.5)' },
              ticks: {
                color: '#cbd5e1',
                font: { family: 'JetBrains Mono', size: 10 },
                callback: (v) => `${Number(v) >= 0 ? '+' : ''}${Number(v).toFixed(2)}%`,
              },
            },
          },
        },
      });
    }

    return () => {
      chart1Ref.current?.destroy();
      chart1Ref.current = null;
      chart2Ref.current?.destroy();
      chart2Ref.current = null;
    };
  }, [activeAssetId, activeTimeframe, cfg, chartDataSlice, seriesVisibility]);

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
    if (tf === 'D1' && (activeCycle === 'tightening' || activeCycle === 'recent2y')) {
      setActiveCycle('all');
    }
  };

  const handleSetCycle = (cyc: CycleFilterId) => {
    setActiveCycle(cyc);
    if ((cyc === 'tightening' || cyc === 'recent2y') && activeTimeframe === 'D1') {
      setActiveTimeframe('M1');
    } else if (cyc === 'last20') {
      setActiveTimeframe('D1');
    }
  };

  const toggleSeries = (idx: 0 | 1 | 2) => {
    setSeriesVisibility((prev) => {
      const next: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean];
      next[idx] = !next[idx];
      return next;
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

  // Auto-connect on mount (debounced 150ms so StrictMode dev double-mount fires only once)
  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      connectRealtime(true);
    }, 150);
    return () => {
      window.clearTimeout(initTimer);
    };
  }, [connectRealtime]);

  // Copy & CSV Export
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
    syncedSeriesForActive.forEach((pt) => {
      if (activeAssetId === 'xauusd') {
        rows.push(
          `${pt.date},${pt.d1.toFixed(2)},${pt.d2.toFixed(2)},${pt.primary.toFixed(2)},${pt.d3.toFixed(2)}`
        );
      } else {
        rows.push(
          `${pt.date},${pt.d1.toFixed(2)},${pt.d2.toFixed(2)},${pt.d3.toFixed(2)},${pt.d4.toFixed(2)}`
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
    showToast(`Đã xuất ${filename} (${syncedSeriesForActive.length} dòng) cho cTrader!`);
  };

  // Append D1 Modal
  const openAppendModal = () => {
    const d1Series = seriesStore[activeAssetId].D1;
    const lastDate = d1Series[d1Series.length - 1].date;
    const dt = new Date(`${lastDate}T00:00:00Z`);
    dt.setUTCDate(dt.getUTCDate() + 1);
    if (dt.getUTCDay() === 6) dt.setUTCDate(dt.getUTCDate() + 2);
    if (dt.getUTCDay() === 0) dt.setUTCDate(dt.getUTCDate() + 1);

    setModalDate(dt.toISOString().slice(0, 10));
    setModalD1(currentSt.d1);
    setModalD2(currentSt.d2);
    setModalD3(currentSt.d3);
    setModalD4(currentSt.d4);
    setModalSpot(currentSt.spot);
    setModalOpen(true);
  };

  const submitAppendD1Bar = () => {
    if (
      !modalDate ||
      Number.isNaN(modalD1) ||
      Number.isNaN(modalD2) ||
      Number.isNaN(modalD3) ||
      Number.isNaN(modalSpot)
    ) {
      showToast('Vui lòng nhập đầy đủ thông số hợp lệ!');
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

    const newBar: MacroBarPoint = {
      date: modalDate,
      label,
      year: parseInt(parts[0], 10) || 2026,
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
    showToast(`Đã lưu nến D1 (${modalDate}) cho ${cfg.name}`);
  };

  // Format gap text for active asset
  const gapSign = currentComputed.deviation >= 0 ? '+' : '';
  const activeGapText =
    activeAssetId === 'xauusd'
      ? `${gapSign}$${currentComputed.deviation.toFixed(1)}`
      : `${gapSign}${Math.round(currentComputed.deviation)} pips`;

  const tfBadgeText =
    activeTimeframe === 'M1'
      ? `M1 (${syncedSeriesForActive.length} THÁNG • 2020–2026)`
      : activeTimeframe === 'Q1'
      ? `Q1 (${syncedSeriesForActive.length} QUÝ • 2020–2026)`
      : `D1 (${syncedSeriesForActive.length} PHIÊN GẦN NHẤT)`;

  const activeFlash = tickFlash[activeAssetId];

  return (
    <div className="macro-terminal-scope min-h-screen bg-[#0b0e14] pt-[72px] text-[#e2e8f0] antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 transition-all duration-300">
          <div className="flex items-center gap-2.5 rounded-xl border border-[#00e5ff]/50 bg-[#181d2b] px-4 py-3 text-cyan-100 shadow-2xl">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#00e5ff]" />
            <span className="font-mono text-xs font-medium sm:text-sm">{toastMsg}</span>
          </div>
        </div>
      )}

      {/* TOP TERMINAL HEADER BAR */}
      <div className="border-b border-[#2a2e39] bg-[#131722]">
        <div className="mx-auto max-w-[1440px] space-y-4 px-4 py-4 sm:px-6">
          {/* Row 1: Title + Asset Switcher Tabs */}
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#00e5ff]/30 bg-[#00e5ff]/10">
                <svg
                  className="h-5 w-5 text-[#00e5ff]"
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
                    MULTI-ASSET MACRO &amp; RATE SPREAD TERMINAL (2020 – 2026)
                  </h1>
                  <span className="shrink-0 rounded border border-[#b388ff]/30 bg-[#b388ff]/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#b388ff]">
                    7-YEAR CYCLE • SWING H4–D1
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-400">
                  Chuỗi vĩ mô 2020–12/2026 (COVID ZIRP • Thắt chặt 2022 • Đỉnh Vàng &amp; Fed Warsh 2026) + Twelve Data Realtime
                </p>
              </div>
            </div>

            {/* Asset Switcher Tabs */}
            <div className="grid w-full shrink-0 grid-cols-3 gap-1.5 rounded-xl border border-[#2a2e39] bg-[#0b0e14] p-1.5 lg:w-auto">
              {(['gbpusd', 'eurusd', 'xauusd'] as AssetId[]).map((id) => {
                const c = ASSET_CONFIGS[id];
                const isAct = id === activeAssetId;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveAssetId(id)}
                    style={
                      isAct
                        ? {
                            backgroundColor: `${c.accentColor}22`,
                            color: c.accentColor,
                            borderColor: `${c.accentColor}66`,
                          }
                        : {
                            backgroundColor: 'transparent',
                            color: '#94a3b8',
                            borderColor: 'transparent',
                          }
                    }
                    className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border px-3 py-2 text-xs font-bold transition sm:flex-row sm:gap-2 sm:px-5 sm:text-sm"
                  >
                    <span className="font-mono">{c.name}</span>
                    <span className="text-[10px] font-normal opacity-80">{c.subTag}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Row 2: Hardcoded Twelve Data Realtime Feed Status Bar */}
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#2a2e39] bg-[#0b0e14] p-3 xl:flex-row xl:items-center">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2.5">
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
                  TWELVE DATA REALTIME:
                </span>
              </div>

              <span className="rounded-lg border border-[#00e5ff]/25 bg-[#131722] px-3 py-1 font-mono text-[11px] text-cyan-200">
                API Tích hợp sẵn • Tự động đồng bộ Live
              </span>

              <button
                type="button"
                onClick={manualRefreshNow}
                className="shrink-0 cursor-pointer rounded-lg border border-[#2a2e39] bg-[#131722] px-3 py-1.5 font-mono text-xs font-semibold text-slate-300 transition hover:border-[#00e5ff]/40 hover:text-[#00e5ff]"
              >
                Làm mới giá
              </button>

              <button
                type="button"
                onClick={toggleRealtimeConnection}
                className={`shrink-0 cursor-pointer rounded-lg border px-3.5 py-1.5 font-mono text-xs font-bold transition ${
                  connStatus.type !== 'offline'
                    ? 'border-[#ff5252]/40 bg-[#ff5252]/15 text-[#ff5252] hover:bg-[#ff5252]/25'
                    : 'border-[#00e5ff]/40 bg-[#00e5ff]/20 text-[#00e5ff] hover:bg-[#00e5ff]/30'
                }`}
              >
                {connStatus.type !== 'offline' ? 'Tạm dừng' : 'Kết nối lại'}
              </button>
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 font-mono text-[11px] xl:justify-end">
              <div className="flex items-center gap-1.5">
                {(['GBP/USD', 'EUR/USD', 'XAU/USD'] as TdSymbol[]).map((sym) => {
                  const pill = symbolPills[sym];
                  const cls =
                    pill.state === 'ok'
                      ? 'border-[#00e676]/40 bg-[#00e676]/15 text-[#00e676]'
                      : pill.state === 'warn'
                      ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                      : 'border-slate-700/80 bg-slate-800/80 text-slate-400';
                  return (
                    <span key={sym} className={`rounded border px-2 py-0.5 ${cls}`}>
                      {pill.text}
                    </span>
                  );
                })}
              </div>

              <span
                className={`rounded-md border px-2.5 py-1 font-semibold ${
                  connStatus.type === 'live'
                    ? 'border-[#00e676]/40 bg-[#00e676]/15 text-[#00e676]'
                    : connStatus.type === 'rest'
                    ? 'border-[#00e5ff]/40 bg-[#00e5ff]/15 text-[#00e5ff]'
                    : 'border-slate-700 bg-slate-800/90 text-slate-300'
                }`}
              >
                {connStatus.text}
              </span>

              <span className="text-slate-400">
                Tick:{' '}
                <strong className="num text-slate-200">{lastTickTime}</strong>
              </span>
            </div>
          </div>

          {/* Row 3: 3 Cross-Asset Radar Cards */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {(
              [
                {
                  id: 'gbpusd' as AssetId,
                  tag: 'UK2Y - US2Y',
                  driverLabel: 'Spread: ',
                },
                {
                  id: 'eurusd' as AssetId,
                  tag: 'DE2Y - US2Y',
                  driverLabel: 'Spread: ',
                },
                {
                  id: 'xauusd' as AssetId,
                  tag: 'US10Y TIPS',
                  driverLabel: 'TIPS: ',
                },
              ] as const
            ).map((r) => {
              const rCfg = ASSET_CONFIGS[r.id];
              const rSt = assetStates[r.id];
              const rRes = rCfg.compute(rSt);
              const rBadge = getSignalBadge(rRes.deviation, rCfg.threshold);
              const isSelected = r.id === activeAssetId;
              const sign = rRes.deviation >= 0 ? '+' : '';
              const devStr =
                r.id === 'xauusd'
                  ? `(${sign}$${rRes.deviation.toFixed(1)})`
                  : `(${sign}${Math.round(rRes.deviation)} pips)`;
              const fl = tickFlash[r.id];

              return (
                <div
                  key={r.id}
                  onClick={() => setActiveAssetId(r.id)}
                  style={{
                    borderColor: isSelected ? `${rCfg.accentColor}99` : '#2a2e39',
                    borderWidth: isSelected ? 2 : 1,
                  }}
                  className="cursor-pointer rounded-xl bg-[#0b0e14] p-3.5 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold text-white">
                        {rCfg.name}
                      </span>
                      <span
                        className="rounded px-1.5 py-0.5 font-mono text-[10px]"
                        style={{
                          backgroundColor: `${rCfg.accentColor}1a`,
                          color: rCfg.accentColor,
                        }}
                      >
                        {r.tag}
                      </span>
                    </div>
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold ${rBadge.cls}`}
                    >
                      {rBadge.text}
                    </span>
                  </div>

                  <div className="mt-2 flex items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-1.5">
                      <span
                        key={fl ? `${r.id}-${fl.seq}` : r.id}
                        className={`num rounded px-1 font-mono text-lg font-bold text-white ${
                          fl ? (fl.dir === 'up' ? 'tick-up' : 'tick-down') : ''
                        }`}
                      >
                        {formatSpot(r.id, rSt.spot)}
                      </span>
                      <span
                        className={`num font-mono text-xs ${
                          rRes.deviation >= rCfg.threshold
                            ? 'text-[#00e676]'
                            : rRes.deviation <= -rCfg.threshold
                            ? 'text-[#ff5252]'
                            : 'text-slate-400'
                        }`}
                      >
                        {devStr}
                      </span>
                    </div>
                    <div className="truncate text-right font-mono text-xs">
                      <span className="text-slate-400">{r.driverLabel}</span>
                      <span
                        className="num font-bold"
                        style={{ color: rCfg.accentColor }}
                      >
                        {rRes.radarDriver}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* MAIN 12-COLUMN RESPONSIVE GRID */}
      <div className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6">
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* LEFT COLUMN (4 COLS): LIVE YIELD & RATE SPREAD SIMULATOR */}
          <aside className="space-y-4 rounded-2xl border border-[#2a2e39] bg-[#131722] p-5 lg:col-span-4">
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
                Reset về chốt phiên 11/12/2026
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
                  <span className="num font-mono text-sm font-bold text-[#00e5ff]">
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

          {/* RIGHT COLUMN (8 COLS): 4 KPI CARDS + DUAL-AXIS CHART + DIVERGENCE CHART */}
          <section className="min-w-0 space-y-6 lg:col-span-8">
            {/* TOP 4 KPI SUMMARY CARDS */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
              {/* KPI 1 */}
              <div className="flex flex-col justify-between rounded-xl border border-[#2a2e39] bg-[#131722] p-3.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-medium">{cfg.labels.kpi1Label}</span>
                  <span className="rounded border border-[#00e5ff]/20 bg-[#00e5ff]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#00e5ff]">
                    SPOT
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
                  <span className="font-mono text-[11px] text-slate-400">11/12/2026</span>
                </div>
              </div>

              {/* KPI 2 */}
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

              {/* KPI 3 */}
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

              {/* KPI 4 */}
              <div className="flex flex-col justify-between rounded-xl border border-[#2a2e39] bg-[#131722] p-3.5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-medium">Swing Fair Value Gap</span>
                  <span className="shrink-0 rounded border border-[#00e676]/20 bg-[#00e676]/10 px-1.5 py-0.5 font-mono text-[10px] text-[#00e676]">
                    {cfg.labels.corrTag}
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
                  <span className="font-mono text-[11px] text-slate-400">
                    FV: {formatSpot(activeAssetId, currentComputed.fairValue)}
                  </span>
                </div>
              </div>
            </div>

            {/* MAIN MULTI-AXIS CHART PANEL */}
            <div className="space-y-3 rounded-2xl border border-[#2a2e39] bg-[#131722] p-4 sm:p-5">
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
                    Trục trái: Giá Spot | Trục phải: Chênh lệch lợi suất (%) • Điểm cuối đồng bộ trực tiếp với bộ mô phỏng &amp; Realtime
                  </p>
                </div>

                {/* Timeframe Switcher + Add D1 Bar */}
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1 rounded-xl border border-[#2a2e39] bg-[#0b0e14] p-1">
                    {(
                      [
                        { id: 'M1', label: `M1 Tháng (${seriesStore[activeAssetId].M1.length})` },
                        { id: 'Q1', label: `Q1 Quý (${seriesStore[activeAssetId].Q1.length})` },
                        { id: 'D1', label: `D1 Ngày (${seriesStore[activeAssetId].D1.length})` },
                      ] as const
                    ).map((tf) => {
                      const active = activeTimeframe === tf.id;
                      return (
                        <button
                          key={tf.id}
                          type="button"
                          onClick={() => handleSetTimeframe(tf.id)}
                          className={`cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold transition ${
                            active
                              ? 'border-[#00e676]/40 bg-[#00e676]/20 text-[#00e676]'
                              : 'border-transparent text-slate-400 hover:text-white'
                          }`}
                        >
                          {tf.label}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={openAppendModal}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-[#b388ff]/40 bg-[#b388ff]/15 px-3 py-2 font-mono text-xs font-bold text-[#b388ff] transition hover:bg-[#b388ff]/25"
                  >
                    + Thêm nến D1
                  </button>
                </div>
              </div>

              {/* Quick Cycle Zoom Buttons Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2a2e39] bg-[#0b0e14] p-2">
                <span className="px-1.5 font-mono text-[11px] text-slate-400">
                  Lọc chu kỳ vĩ mô:
                </span>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'all', label: 'Toàn bộ 2020–2026' },
                      { id: 'tightening', label: 'Chu kỳ Thắt chặt 2022–2023' },
                      { id: 'recent2y', label: 'Chu kỳ 2025–2026' },
                      { id: 'last20', label: '20 phiên gần nhất' },
                    ] as const
                  ).map((cyc) => {
                    const active = activeCycle === cyc.id;
                    return (
                      <button
                        key={cyc.id}
                        type="button"
                        onClick={() => handleSetCycle(cyc.id)}
                        className={`cursor-pointer rounded-lg border px-2.5 py-1 font-mono text-xs transition ${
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
              </div>

              {/* Series Legend Toggles */}
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    {
                      idx: 0 as const,
                      label: cfg.labels.series0,
                      dot: 'bg-[#00e5ff]',
                      onCls: 'border-[#00e5ff]/40 bg-[#00e5ff]/15 text-[#00e5ff]',
                    },
                    {
                      idx: 1 as const,
                      label: cfg.labels.series1,
                      dot: 'bg-[#00e676]',
                      onCls: 'border-[#00e676]/40 bg-[#00e676]/15 text-[#00e676]',
                    },
                    {
                      idx: 2 as const,
                      label: cfg.labels.series2,
                      dot: 'bg-[#b388ff]',
                      onCls: 'border-[#b388ff]/40 bg-[#b388ff]/15 text-[#b388ff]',
                    },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.idx}
                    type="button"
                    onClick={() => toggleSeries(s.idx)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-xs transition ${
                      seriesVisibility[s.idx]
                        ? s.onCls
                        : 'border-[#2a2e39] bg-[#0b0e14] text-slate-500'
                    }`}
                  >
                    <span className={`h-2 w-2 rounded-full ${s.dot}`} />
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>

              <div className="relative h-[340px] w-full">
                <canvas ref={canvas1Ref} />
              </div>
            </div>

            {/* SECONDARY DIVERGENCE CHART PANEL */}
            <div className="rounded-2xl border border-[#2a2e39] bg-[#131722] p-4 sm:p-5">
              <div className="flex flex-col justify-between gap-2 border-b border-[#2a2e39] pb-3 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-sm font-bold text-white sm:text-base">
                    Biểu đồ 2: Phân tích Động lực Dẫn dắt (Spread Cột vs. SMA 20 &amp; Kỳ vọng)
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Nhận diện phân kỳ sớm &amp; giao cắt SMA 20 của Spread trên khung Swing H4–D1
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3 font-mono text-[11px]">
                  <span className="flex items-center gap-1 text-[#00e676]">
                    <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#00e676]/70" /> Thuận chiều tăng
                  </span>
                  <span className="flex items-center gap-1 text-[#ff5252]">
                    <span className="inline-block h-2.5 w-2.5 rounded-sm bg-[#ff5252]/70" /> Áp lực giảm
                  </span>
                </div>
              </div>

              <div className="relative mt-3 h-[200px] w-full">
                <canvas ref={canvas2Ref} />
              </div>
            </div>
          </section>
        </div>

        {/* BOTTOM ROW: TRADINGVIEW FORMULAS & CTRADER CSV EXPORT */}
        <section className="space-y-4 rounded-2xl border border-[#2a2e39] bg-[#131722] p-5">
          <div className="flex flex-col justify-between gap-3 border-b border-[#2a2e39] pb-3.5 md:flex-row md:items-center">
            <div>
              <h3 className="text-sm font-bold text-white sm:text-base">
                Công thức TradingView (1-Click Copy) &amp; Xuất Dữ liệu cTrader (2020–2026)
              </h3>
              <p className="mt-0.5 text-xs text-slate-400">
                Sao chép công thức lên TradingView hoặc tải file CSV chuẩn 5 cột để nạp trực tiếp vào C# Indicator trên cTrader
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
                Xuất CSV cho cTrader ({cfg.csvFilename}_{activeTimeframe}.csv)
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'GBP/USD Spread 2Y',
                code: 'TVC:GB02Y - TVC:US02Y',
                titleCls: 'text-[#00e5ff]',
                btnCls:
                  'border-[#00e5ff]/30 bg-[#00e5ff]/15 text-[#00e5ff] hover:bg-[#00e5ff]/25',
              },
              {
                title: 'EUR/USD Spread 2Y',
                code: 'TVC:DE02Y - TVC:US02Y',
                titleCls: 'text-[#b388ff]',
                btnCls:
                  'border-[#b388ff]/30 bg-[#b388ff]/15 text-[#b388ff] hover:bg-[#b388ff]/25',
              },
              {
                title: 'XAU/USD Real Yield (Invert)',
                code: 'FRED:DFII10',
                titleCls: 'text-[#00e676]',
                btnCls:
                  'border-[#00e676]/30 bg-[#00e676]/15 text-[#00e676] hover:bg-[#00e676]/25',
              },
              {
                title: 'SONIA vs SOFR Futures',
                code: 'CME:SR31! - ICE:SO31!',
                titleCls: 'text-amber-400',
                btnCls:
                  'border-amber-400/30 bg-amber-400/15 text-amber-300 hover:bg-amber-400/25',
              },
            ].map((f) => (
              <div
                key={f.code}
                className="flex items-center justify-between gap-2 rounded-xl border border-[#2a2e39] bg-[#0b0e14] p-3"
              >
                <div className="min-w-0">
                  <span className={`block truncate text-[11px] font-semibold ${f.titleCls}`}>
                    {f.title}
                  </span>
                  <code className="block truncate font-mono text-xs font-bold text-white">
                    {f.code}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={() => copyFormula(f.code)}
                  className={`shrink-0 cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold transition ${f.btnCls}`}
                >
                  Copy
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* MODAL: APPEND NEW D1 BAR */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md space-y-4 rounded-2xl border border-[#2a2e39] bg-[#131722] p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#2a2e39] pb-3">
              <div>
                <h3 className="text-sm font-bold text-white sm:text-base">
                  Thêm Nến D1 Mới ({cfg.name})
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  Cập nhật dữ liệu chốt ngày mới vào chuỗi biểu đồ &amp; CSV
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

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Giá đóng cửa {cfg.name}
                </label>
                <input
                  type="number"
                  step={cfg.sliders.spotStep}
                  value={modalSpot}
                  onChange={(e) => setModalSpot(parseFloat(e.target.value))}
                  className="num w-full rounded-lg border border-[#2a2e39] bg-[#0b0e14] px-3 py-2 font-mono text-sm font-bold text-white focus:border-[#00e676] focus:outline-none"
                />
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
                Lưu nến D1
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
