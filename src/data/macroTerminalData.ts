export type AssetId = 'gbpusd' | 'eurusd' | 'xauusd';
export type TimeframeId = 'H4' | 'D1' | 'W1' | 'M1' | 'Q1';
export type CycleFilterId =
  | 'all'
  | 'covid_qe'
  | 'tightening'
  | 'pivot2024'
  | 'recent2y'
  | 'last60'
  | 'last30';

export interface AssetDriverState {
  d1: number;
  d2: number;
  d3: number;
  d4: number;
  spot: number;
  beta: number;
  base: number;
}

export interface MacroBarPoint {
  date: string;
  label: string;
  year: number;
  open: number;
  high: number;
  low: number;
  spot: number; // Close price
  d1: number;
  d2: number;
  d3: number;
  d4: number;
  primary: number;
  secondary: number;
  isCurrent?: boolean;
  isLiveOhlc?: boolean;
  eventTag?: string;
  eventDetail?: string;
  eventTone?: 'cyan' | 'amber' | 'rose' | 'emerald' | 'purple';
}

export interface EnrichedMacroBarPoint extends MacroBarPoint {
  fairValue: number;
  fvUpper: number;
  fvLower: number;
  deviation: number; // pips for FX, USD for XAU
  zScore: number;
  ema20: number;
  sma50: number;
  barRange: number; // pips for FX, USD for XAU
  changePct: number;
  spreadSma20: number;
  spreadUpper: number;
  spreadLower: number;
  spreadDelta: number;
  rollingCorr: number;
}

export interface MacroRegimeZone {
  id: string;
  startYearMonth: string; // YYYY-MM
  endYearMonth: string;   // YYYY-MM
  shortLabel: string;
  fullTitle: string;
  fillColor: string;
  borderColor: string;
}

export interface HistoricalEventDef {
  yearMonth: string; // YYYY-MM
  exactDate: string; // YYYY-MM-DD
  tag: string;
  detail: string;
  tone: 'cyan' | 'amber' | 'rose' | 'emerald' | 'purple';
  assets?: AssetId[];
}

export const MACRO_REGIME_ZONES: MacroRegimeZone[] = [
  {
    id: 'zirp',
    startYearMonth: '2020-03',
    endYearMonth: '2021-12',
    shortLabel: 'COVID ZIRP & QE',
    fullTitle: '2020–2021: Lãi suất 0% & Nới lỏng định lượng (QE Vô hạn)',
    fillColor: 'rgba(0, 229, 255, 0.045)',
    borderColor: 'rgba(0, 229, 255, 0.25)',
  },
  {
    id: 'tightening',
    startYearMonth: '2022-03',
    endYearMonth: '2023-10',
    shortLabel: 'THẮT CHẶT +525bps',
    fullTitle: '2022–2023: Chu kỳ Thắt chặt Lịch sử của Fed, BoE & ECB',
    fillColor: 'rgba(255, 82, 82, 0.05)',
    borderColor: 'rgba(255, 82, 82, 0.25)',
  },
  {
    id: 'pivot',
    startYearMonth: '2024-07',
    endYearMonth: '2025-06',
    shortLabel: 'FED PIVOT & VÀNG BỨT PHÁ',
    fullTitle: '2024–2025: Đảo chiều Cắt giảm Lãi suất & Dòng vốn Trú ẩn Vàng',
    fillColor: 'rgba(0, 230, 118, 0.045)',
    borderColor: 'rgba(0, 230, 118, 0.25)',
  },
  {
    id: 'regime2026',
    startYearMonth: '2026-01',
    endYearMonth: '2026-12',
    shortLabel: 'ĐỊNH CHẾ LỢI SUẤT MỚI 2026',
    fullTitle: '2026: Đỉnh Vàng Lịch sử & Tái định giá Lợi suất Thực (Fed Warsh)',
    fillColor: 'rgba(179, 136, 255, 0.05)',
    borderColor: 'rgba(179, 136, 255, 0.28)',
  },
];

export const HISTORICAL_EVENTS: HistoricalEventDef[] = [
  {
    yearMonth: '2020-03',
    exactDate: '2020-03-15',
    tag: 'COVID ZIRP 0%',
    detail: 'Fed cắt khẩn cấp lãi suất về 0–0.25% & kích hoạt QE vô hạn',
    tone: 'cyan',
  },
  {
    yearMonth: '2020-08',
    exactDate: '2020-08-07',
    tag: 'TIPS -1.08%',
    detail: 'Lợi suất thực US10Y âm sâu kỷ lục (-1.08%), Vàng lập đỉnh $2,075',
    tone: 'emerald',
    assets: ['xauusd', 'eurusd'],
  },
  {
    yearMonth: '2022-03',
    exactDate: '2022-03-16',
    tag: 'Fed Liftoff',
    detail: 'Fed bắt đầu chu kỳ tăng lãi suất mạnh nhất 4 thập kỷ (+525 bps)',
    tone: 'amber',
  },
  {
    yearMonth: '2022-09',
    exactDate: '2022-09-26',
    tag: 'UK Gilt Shock / DXY 114',
    detail: 'Khủng hoảng Mini-Budget Anh đẩy UK2Y vọt 4.25%; EUR/USD xuyên thủng Parity (0.97)',
    tone: 'rose',
  },
  {
    yearMonth: '2023-10',
    exactDate: '2023-10-19',
    tag: 'Đỉnh US10Y 5.0%',
    detail: 'Lợi suất trái phiếu Mỹ chạm đỉnh 16 năm (US2Y 5.09%, US10Y ~5.0%)',
    tone: 'rose',
  },
  {
    yearMonth: '2024-09',
    exactDate: '2024-09-18',
    tag: 'Fed Pivot -50bps',
    detail: 'Fed đảo chiều cắt giảm 50 bps mở màn chu kỳ hạ lãi suất',
    tone: 'emerald',
  },
  {
    yearMonth: '2025-04',
    exactDate: '2025-04-09',
    tag: 'Tariff Shock',
    detail: 'Cú sốc thuế quan toàn cầu kích hoạt làn sóng mua Vàng vượt $3,300 & bán USD',
    tone: 'amber',
  },
  {
    yearMonth: '2026-01',
    exactDate: '2026-01-30',
    tag: 'Đỉnh Vàng $5,520',
    detail: 'Đỉnh chu kỳ Vàng trước khi lợi suất thực tăng trở lại dưới kỳ vọng Fed mới',
    tone: 'purple',
  },
  {
    yearMonth: '2026-12',
    exactDate: '2026-12-11',
    tag: 'FOMC T12/2026',
    detail: 'Chốt mặt bằng lợi suất cuối năm 2026 & đồng bộ Realtime Twelve Data',
    tone: 'cyan',
  },
];

export interface SliderSpec {
  label: string;
  min: number;
  max: number;
  step: number;
  isFutures?: boolean;
}

export interface ComputedMacroOutput {
  primaryVal: number;
  primaryText: string;
  primarySub: string;
  secondaryVal: number;
  secondaryText: string;
  secondarySub: string;
  fairValue: number;
  deviation: number;
  radarDriver: string;
}

export interface RawMonthlySeed {
  date: string;
  label: string;
  year: number;
  spot: number;
  d1: number;
  d2: number;
  d3: number;
  d4: number;
  isCurrent?: boolean;
}

export interface AssetConfig {
  id: AssetId;
  name: string;
  subTag: string;
  tdSymbol: 'GBP/USD' | 'EUR/USD' | 'XAU/USD';
  csvFilename: string;
  csvHeader: string;
  accentColor: string;
  decimals: number;
  threshold: number;
  unitLabel: string;
  defaults: AssetDriverState;
  sliders: {
    d1: SliderSpec;
    d2: SliderSpec;
    d3: SliderSpec;
    d4: SliderSpec | null;
    spotStep: number;
    baseStep: number;
  };
  labels: {
    simTitle: string;
    block1Title: string;
    block2Title: string;
    spotLabel: string;
    betaLabel: string;
    kpi1Label: string;
    kpi2Label: string;
    kpi2Tag: string;
    kpi3Label: string;
    kpi3Tag: string;
    corrTag: string;
    chart1Title: string;
    series0: string;
    series1: string;
    series2: string;
    yRightInverted: boolean;
  };
  compute: (st: AssetDriverState) => ComputedMacroOutput;
  historyM1: RawMonthlySeed[];
}

export const ASSET_CONFIGS: Record<AssetId, AssetConfig> = {
  gbpusd: {
    id: 'gbpusd',
    name: 'GBP/USD',
    subTag: 'BoE vs Fed',
    tdSymbol: 'GBP/USD',
    csvFilename: 'gbpusd_spread',
    csvHeader: 'Date,Open,High,Low,Close,UK2Y,US2Y,Spread2Y,SONIA,SOFR,FairValue,GapPips',
    accentColor: '#00e5ff',
    decimals: 4,
    threshold: 80,
    unitLabel: 'pips',
    defaults: {
      d1: 4.73,
      d2: 4.76,
      d3: 95.85,
      d4: 95.70,
      spot: 1.2935,
      beta: 135,
      base: 1.2940,
    },
    sliders: {
      d1: { label: 'UK 2Y Gilt Yield (%)', min: -0.20, max: 6.50, step: 0.01 },
      d2: { label: 'US 2Y Treasury Yield (%)', min: 0.00, max: 6.50, step: 0.01 },
      d3: { label: 'SONIA 3M Futures (Anh)', min: 93.50, max: 99.90, step: 0.01, isFutures: true },
      d4: { label: 'SOFR 3M Futures (Mỹ)', min: 93.50, max: 99.90, step: 0.01, isFutures: true },
      spotStep: 0.0005,
      baseStep: 0.0005,
    },
    labels: {
      simTitle: 'Bộ Mô Phỏng Định Giá GBP/USD',
      block1Title: '1. Lợi suất Trái phiếu 2 Năm',
      block2Title: '2. Hợp đồng Tương lai Lãi suất',
      spotLabel: '3. Tỷ giá GBP/USD Hiện tại',
      betaLabel: 'Beta (pips/10bps):',
      kpi1Label: 'GBP/USD hiện tại',
      kpi2Label: 'UK 2Y - US 2Y Spread',
      kpi2Tag: 'GILT - UST',
      kpi3Label: 'SONIA - SOFR Spread',
      kpi3Tag: 'FUTURES',
      corrTag: 'r = 0.85',
      chart1Title: 'Biểu đồ 1: Cấu trúc Giá OHLC, Fair Value Band & Spread Lãi suất GBP/USD',
      series0: 'GBP/USD',
      series1: 'Spread 2Y (UK2Y - US2Y %)',
      series2: 'Spread Kỳ vọng (SONIA - SOFR %)',
      yRightInverted: false,
    },
    compute(st) {
      const yieldSpread = st.d1 - st.d2;
      const futSpread = 100 - st.d3 - (100 - st.d4);
      const fairValue = st.base + yieldSpread * 10 * st.beta * 0.0001;
      const deviation = (fairValue - st.spot) * 10000;
      return {
        primaryVal: yieldSpread,
        primaryText: `${yieldSpread >= 0 ? '+' : ''}${yieldSpread.toFixed(2)}%`,
        primarySub: `(${yieldSpread >= 0 ? '+' : ''}${Math.round(yieldSpread * 100)} bps)`,
        secondaryVal: futSpread,
        secondaryText: `${futSpread >= 0 ? '+' : ''}${futSpread.toFixed(2)}%`,
        secondarySub: `(${futSpread >= 0 ? '+' : ''}${Math.round(futSpread * 100)} bps)`,
        fairValue,
        deviation,
        radarDriver: `${yieldSpread >= 0 ? '+' : ''}${yieldSpread.toFixed(2)}% (${yieldSpread >= 0 ? '+' : ''}${Math.round(yieldSpread * 100)} bps)`,
      };
    },
    historyM1: [
      { date: '2020-01-31', label: 'T1/20', year: 2020, spot: 1.3205, d1: 0.48, d2: 1.32, d3: 99.30, d4: 98.40 },
      { date: '2020-02-29', label: 'T2/20', year: 2020, spot: 1.2820, d1: 0.30, d2: 0.91, d3: 99.45, d4: 98.85 },
      { date: '2020-03-31', label: 'T3/20', year: 2020, spot: 1.2420, d1: 0.14, d2: 0.25, d3: 99.85, d4: 99.75 },
      { date: '2020-04-30', label: 'T4/20', year: 2020, spot: 1.2590, d1: 0.06, d2: 0.20, d3: 99.88, d4: 99.80 },
      { date: '2020-05-31', label: 'T5/20', year: 2020, spot: 1.2345, d1: -0.02, d2: 0.16, d3: 99.92, d4: 99.82 },
      { date: '2020-06-30', label: 'T6/20', year: 2020, spot: 1.2400, d1: -0.06, d2: 0.15, d3: 99.94, d4: 99.84 },
      { date: '2020-07-31', label: 'T7/20', year: 2020, spot: 1.3085, d1: -0.08, d2: 0.11, d3: 99.95, d4: 99.86 },
      { date: '2020-08-31', label: 'T8/20', year: 2020, spot: 1.3370, d1: -0.04, d2: 0.13, d3: 99.93, d4: 99.86 },
      { date: '2020-09-30', label: 'T9/20', year: 2020, spot: 1.2920, d1: -0.05, d2: 0.13, d3: 99.94, d4: 99.86 },
      { date: '2020-10-31', label: 'T10/20', year: 2020, spot: 1.2945, d1: -0.04, d2: 0.15, d3: 99.94, d4: 99.85 },
      { date: '2020-11-30', label: 'T11/20', year: 2020, spot: 1.3325, d1: -0.03, d2: 0.15, d3: 99.93, d4: 99.85 },
      { date: '2020-12-31', label: 'T12/20', year: 2020, spot: 1.3670, d1: -0.14, d2: 0.12, d3: 99.95, d4: 99.86 },
      { date: '2021-01-31', label: 'T1/21', year: 2021, spot: 1.3705, d1: -0.10, d2: 0.11, d3: 99.92, d4: 99.87 },
      { date: '2021-02-28', label: 'T2/21', year: 2021, spot: 1.3930, d1: 0.13, d2: 0.13, d3: 99.85, d4: 99.86 },
      { date: '2021-03-31', label: 'T3/21', year: 2021, spot: 1.3780, d1: 0.10, d2: 0.16, d3: 99.86, d4: 99.85 },
      { date: '2021-04-30', label: 'T4/21', year: 2021, spot: 1.3820, d1: 0.08, d2: 0.16, d3: 99.87, d4: 99.85 },
      { date: '2021-05-31', label: 'T5/21', year: 2021, spot: 1.4210, d1: 0.06, d2: 0.14, d3: 99.88, d4: 99.86 },
      { date: '2021-06-30', label: 'T6/21', year: 2021, spot: 1.3830, d1: 0.06, d2: 0.25, d3: 99.86, d4: 99.80 },
      { date: '2021-07-31', label: 'T7/21', year: 2021, spot: 1.3900, d1: 0.07, d2: 0.19, d3: 99.86, d4: 99.82 },
      { date: '2021-08-31', label: 'T8/21', year: 2021, spot: 1.3755, d1: 0.18, d2: 0.21, d3: 99.80, d4: 99.82 },
      { date: '2021-09-30', label: 'T9/21', year: 2021, spot: 1.3470, d1: 0.41, d2: 0.28, d3: 99.65, d4: 99.76 },
      { date: '2021-10-31', label: 'T10/21', year: 2021, spot: 1.3685, d1: 0.71, d2: 0.50, d3: 99.30, d4: 99.60 },
      { date: '2021-11-30', label: 'T11/21', year: 2021, spot: 1.3295, d1: 0.51, d2: 0.57, d3: 99.40, d4: 99.50 },
      { date: '2021-12-31', label: 'T12/21', year: 2021, spot: 1.3530, d1: 0.68, d2: 0.73, d3: 99.10, d4: 99.30 },
      { date: '2022-01-31', label: 'T1/22', year: 2022, spot: 1.3445, d1: 1.05, d2: 1.18, d3: 98.75, d4: 98.80 },
      { date: '2022-02-28', label: 'T2/22', year: 2022, spot: 1.3420, d1: 1.06, d2: 1.43, d3: 98.65, d4: 98.45 },
      { date: '2022-03-31', label: 'T3/22', year: 2022, spot: 1.3135, d1: 1.35, d2: 2.34, d3: 98.35, d4: 97.60 },
      { date: '2022-04-30', label: 'T4/22', year: 2022, spot: 1.2575, d1: 1.60, d2: 2.72, d3: 98.10, d4: 97.10 },
      { date: '2022-05-31', label: 'T5/22', year: 2022, spot: 1.2600, d1: 1.58, d2: 2.56, d3: 98.05, d4: 97.20 },
      { date: '2022-06-30', label: 'T6/22', year: 2022, spot: 1.2175, d1: 1.88, d2: 2.96, d3: 97.60, d4: 96.70 },
      { date: '2022-07-31', label: 'T7/22', year: 2022, spot: 1.2170, d1: 1.72, d2: 2.88, d3: 97.70, d4: 96.65 },
      { date: '2022-08-31', label: 'T8/22', year: 2022, spot: 1.1620, d1: 3.01, d2: 3.50, d3: 96.60, d4: 96.20 },
      { date: '2022-09-30', label: 'T9/22', year: 2022, spot: 1.1170, d1: 4.25, d2: 4.28, d3: 95.30, d4: 95.55 },
      { date: '2022-10-31', label: 'T10/22', year: 2022, spot: 1.1470, d1: 3.28, d2: 4.48, d3: 96.15, d4: 95.25 },
      { date: '2022-11-30', label: 'T11/22', year: 2022, spot: 1.2055, d1: 3.26, d2: 4.31, d3: 96.20, d4: 95.30 },
      { date: '2022-12-31', label: 'T12/22', year: 2022, spot: 1.2095, d1: 3.58, d2: 4.43, d3: 95.95, d4: 95.15 },
      { date: '2023-01-31', label: 'T1/23', year: 2023, spot: 1.2320, d1: 3.45, d2: 4.20, d3: 96.05, d4: 95.25 },
      { date: '2023-02-28', label: 'T2/23', year: 2023, spot: 1.2020, d1: 4.02, d2: 4.82, d3: 95.60, d4: 94.85 },
      { date: '2023-03-31', label: 'T3/23', year: 2023, spot: 1.2335, d1: 3.44, d2: 4.03, d3: 95.85, d4: 95.20 },
      { date: '2023-04-30', label: 'T4/23', year: 2023, spot: 1.2565, d1: 3.78, d2: 4.01, d3: 95.55, d4: 95.15 },
      { date: '2023-05-31', label: 'T5/23', year: 2023, spot: 1.2440, d1: 4.34, d2: 4.40, d3: 94.95, d4: 94.90 },
      { date: '2023-06-30', label: 'T6/23', year: 2023, spot: 1.2700, d1: 5.26, d2: 4.90, d3: 94.15, d4: 94.60 },
      { date: '2023-07-31', label: 'T7/23', year: 2023, spot: 1.2835, d1: 4.98, d2: 4.88, d3: 94.35, d4: 94.60 },
      { date: '2023-08-31', label: 'T8/23', year: 2023, spot: 1.2670, d1: 5.15, d2: 4.86, d3: 94.30, d4: 94.60 },
      { date: '2023-09-30', label: 'T9/23', year: 2023, spot: 1.2200, d1: 4.90, d2: 5.04, d3: 94.55, d4: 94.55 },
      { date: '2023-10-31', label: 'T10/23', year: 2023, spot: 1.2150, d1: 4.78, d2: 5.09, d3: 94.65, d4: 94.55 },
      { date: '2023-11-30', label: 'T11/23', year: 2023, spot: 1.2625, d1: 4.58, d2: 4.68, d3: 94.80, d4: 94.75 },
      { date: '2023-12-31', label: 'T12/23', year: 2023, spot: 1.2730, d1: 3.98, d2: 4.25, d3: 95.15, d4: 95.00 },
      { date: '2024-01-31', label: 'T1/24', year: 2024, spot: 1.2685, d1: 4.24, d2: 4.21, d3: 95.05, d4: 95.00 },
      { date: '2024-02-29', label: 'T2/24', year: 2024, spot: 1.2625, d1: 4.30, d2: 4.62, d3: 95.00, d4: 94.85 },
      { date: '2024-03-31', label: 'T3/24', year: 2024, spot: 1.2620, d1: 4.17, d2: 4.62, d3: 95.10, d4: 94.90 },
      { date: '2024-04-30', label: 'T4/24', year: 2024, spot: 1.2490, d1: 4.50, d2: 5.04, d3: 94.95, d4: 94.75 },
      { date: '2024-05-31', label: 'T5/24', year: 2024, spot: 1.2740, d1: 4.44, d2: 4.87, d3: 95.05, d4: 94.85 },
      { date: '2024-06-30', label: 'T6/24', year: 2024, spot: 1.2645, d1: 4.22, d2: 4.75, d3: 95.20, d4: 94.95 },
      { date: '2024-07-31', label: 'T7/24', year: 2024, spot: 1.2855, d1: 3.82, d2: 4.26, d3: 95.35, d4: 95.15 },
      { date: '2024-08-31', label: 'T8/24', year: 2024, spot: 1.3125, d1: 4.11, d2: 3.92, d3: 95.30, d4: 95.40 },
      { date: '2024-09-30', label: 'T9/24', year: 2024, spot: 1.3375, d1: 3.98, d2: 3.64, d3: 95.40, d4: 95.70 },
      { date: '2024-10-31', label: 'T10/24', year: 2024, spot: 1.2895, d1: 4.43, d2: 4.17, d3: 95.25, d4: 95.45 },
      { date: '2024-11-30', label: 'T11/24', year: 2024, spot: 1.2735, d1: 4.23, d2: 4.15, d3: 95.35, d4: 95.50 },
      { date: '2024-12-31', label: 'T12/24', year: 2024, spot: 1.2515, d1: 4.39, d2: 4.24, d3: 95.45, d4: 95.60 },
      { date: '2025-01-31', label: 'T1/25', year: 2025, spot: 1.2280, d1: 4.38, d2: 4.28, d3: 95.55, d4: 95.65 },
      { date: '2025-02-28', label: 'T2/25', year: 2025, spot: 1.2620, d1: 4.30, d2: 4.12, d3: 95.65, d4: 95.82 },
      { date: '2025-03-31', label: 'T3/25', year: 2025, spot: 1.2940, d1: 4.25, d2: 4.00, d3: 95.72, d4: 95.95 },
      { date: '2025-04-30', label: 'T4/25', year: 2025, spot: 1.3290, d1: 4.18, d2: 3.85, d3: 95.82, d4: 96.12 },
      { date: '2025-05-31', label: 'T5/25', year: 2025, spot: 1.3510, d1: 4.12, d2: 3.74, d3: 95.90, d4: 96.25 },
      { date: '2025-06-30', label: 'T6/25', year: 2025, spot: 1.3720, d1: 4.08, d2: 3.65, d3: 95.98, d4: 96.36 },
      { date: '2025-07-31', label: 'T7/25', year: 2025, spot: 1.3580, d1: 4.05, d2: 3.63, d3: 96.02, d4: 96.38 },
      { date: '2025-08-31', label: 'T8/25', year: 2025, spot: 1.3490, d1: 4.02, d2: 3.58, d3: 96.10, d4: 96.45 },
      { date: '2025-09-30', label: 'T9/25', year: 2025, spot: 1.3520, d1: 4.04, d2: 3.58, d3: 96.12, d4: 96.48 },
      { date: '2025-10-31', label: 'T10/25', year: 2025, spot: 1.3260, d1: 3.92, d2: 3.60, d3: 96.20, d4: 96.46 },
      { date: '2025-11-30', label: 'T11/25', year: 2025, spot: 1.3190, d1: 3.88, d2: 3.61, d3: 96.24, d4: 96.48 },
      { date: '2025-12-31', label: 'T12/25', year: 2025, spot: 1.3380, d1: 3.86, d2: 3.62, d3: 96.25, d4: 96.49 },
      { date: '2026-01-31', label: 'T1/26', year: 2026, spot: 1.3540, d1: 4.15, d2: 3.70, d3: 96.10, d4: 96.45 },
      { date: '2026-02-28', label: 'T2/26', year: 2026, spot: 1.3710, d1: 4.32, d2: 3.74, d3: 95.95, d4: 96.42 },
      { date: '2026-03-31', label: 'T3/26', year: 2026, spot: 1.3820, d1: 4.46, d2: 3.78, d3: 95.85, d4: 96.38 },
      { date: '2026-04-30', label: 'T4/26', year: 2026, spot: 1.3680, d1: 4.52, d2: 3.96, d3: 95.82, d4: 96.22 },
      { date: '2026-05-31', label: 'T5/26', year: 2026, spot: 1.3590, d1: 4.58, d2: 4.10, d3: 95.85, d4: 96.12 },
      { date: '2026-06-30', label: 'T6/26', year: 2026, spot: 1.3480, d1: 4.64, d2: 4.24, d3: 95.90, d4: 96.02 },
      { date: '2026-07-31', label: 'T7/26', year: 2026, spot: 1.3420, d1: 4.68, d2: 4.33, d3: 95.92, d4: 95.94 },
      { date: '2026-08-31', label: 'T8/26', year: 2026, spot: 1.3510, d1: 4.72, d2: 4.39, d3: 95.95, d4: 95.88 },
      { date: '2026-09-30', label: 'T9/26', year: 2026, spot: 1.3280, d1: 4.76, d2: 4.52, d3: 95.96, d4: 95.80 },
      { date: '2026-10-31', label: 'T10/26', year: 2026, spot: 1.3210, d1: 4.88, d2: 4.64, d3: 95.92, d4: 95.75 },
      { date: '2026-11-30', label: 'T11/26', year: 2026, spot: 1.3120, d1: 4.82, d2: 4.70, d3: 95.88, d4: 95.72 },
      { date: '2026-12-11', label: '11/12', year: 2026, spot: 1.2935, d1: 4.73, d2: 4.76, d3: 95.85, d4: 95.70, isCurrent: true },
    ],
  },

  eurusd: {
    id: 'eurusd',
    name: 'EUR/USD',
    subTag: 'ECB vs Fed',
    tdSymbol: 'EUR/USD',
    csvFilename: 'eurusd_spread',
    csvHeader: 'Date,Open,High,Low,Close,DE2Y,US2Y,Spread2Y,EURIBOR,SOFR,FairValue,GapPips',
    accentColor: '#b388ff',
    decimals: 5,
    threshold: 75,
    unitLabel: 'pips',
    defaults: {
      d1: 3.02,
      d2: 4.76,
      d3: 97.95,
      d4: 95.70,
      spot: 1.07855,
      beta: 95,
      base: 1.2440,
    },
    sliders: {
      d1: { label: 'DE 2Y Bund Yield (%)', min: -1.00, max: 4.50, step: 0.01 },
      d2: { label: 'US 2Y Treasury Yield (%)', min: 0.00, max: 6.50, step: 0.01 },
      d3: { label: 'Euribor 3M Futures (EU)', min: 95.50, max: 100.60, step: 0.01, isFutures: true },
      d4: { label: 'SOFR 3M Futures (Mỹ)', min: 93.50, max: 99.90, step: 0.01, isFutures: true },
      spotStep: 0.0001,
      baseStep: 0.0005,
    },
    labels: {
      simTitle: 'Bộ Mô Phỏng Định Giá EUR/USD',
      block1Title: '1. Lợi suất Trái phiếu 2 Năm (Đức – Mỹ)',
      block2Title: '2. Hợp đồng Tương lai (Euribor – SOFR)',
      spotLabel: '3. Tỷ giá EUR/USD Hiện tại',
      betaLabel: 'Beta (pips/10bps):',
      kpi1Label: 'EUR/USD hiện tại',
      kpi2Label: 'DE 2Y - US 2Y Spread',
      kpi2Tag: 'SCHATZ - UST',
      kpi3Label: 'Euribor - SOFR Spread',
      kpi3Tag: 'FUTURES',
      corrTag: 'r = 0.88',
      chart1Title: 'Biểu đồ 1: Cấu trúc Giá OHLC, Fair Value Band & Spread DE2Y – US2Y',
      series0: 'EUR/USD',
      series1: 'Spread 2Y (DE2Y - US2Y %)',
      series2: 'Spread Kỳ vọng (Euribor - SOFR %)',
      yRightInverted: false,
    },
    compute(st) {
      const yieldSpread = st.d1 - st.d2;
      const futSpread = 100 - st.d3 - (100 - st.d4);
      const fairValue = st.base + yieldSpread * 10 * st.beta * 0.0001;
      const deviation = (fairValue - st.spot) * 10000;
      return {
        primaryVal: yieldSpread,
        primaryText: `${yieldSpread >= 0 ? '+' : ''}${yieldSpread.toFixed(2)}%`,
        primarySub: `(${yieldSpread >= 0 ? '+' : ''}${Math.round(yieldSpread * 100)} bps)`,
        secondaryVal: futSpread,
        secondaryText: `${futSpread >= 0 ? '+' : ''}${futSpread.toFixed(2)}%`,
        secondarySub: `(${futSpread >= 0 ? '+' : ''}${Math.round(futSpread * 100)} bps)`,
        fairValue,
        deviation,
        radarDriver: `${yieldSpread.toFixed(2)}% (${Math.round(yieldSpread * 100)} bps)`,
      };
    },
    historyM1: [
      { date: '2020-01-31', label: 'T1/20', year: 2020, spot: 1.10900, d1: -0.66, d2: 1.32, d3: 100.40, d4: 98.40 },
      { date: '2020-02-29', label: 'T2/20', year: 2020, spot: 1.10250, d1: -0.77, d2: 0.91, d3: 100.48, d4: 98.85 },
      { date: '2020-03-31', label: 'T3/20', year: 2020, spot: 1.07400, d1: -0.70, d2: 0.25, d3: 100.38, d4: 99.75 },
      { date: '2020-04-30', label: 'T4/20', year: 2020, spot: 1.09550, d1: -0.76, d2: 0.20, d3: 100.32, d4: 99.80 },
      { date: '2020-05-31', label: 'T5/20', year: 2020, spot: 1.11000, d1: -0.66, d2: 0.16, d3: 100.35, d4: 99.82 },
      { date: '2020-06-30', label: 'T6/20', year: 2020, spot: 1.12350, d1: -0.70, d2: 0.15, d3: 100.42, d4: 99.84 },
      { date: '2020-07-31', label: 'T7/20', year: 2020, spot: 1.17750, d1: -0.72, d2: 0.11, d3: 100.46, d4: 99.86 },
      { date: '2020-08-31', label: 'T8/20', year: 2020, spot: 1.19350, d1: -0.66, d2: 0.13, d3: 100.48, d4: 99.86 },
      { date: '2020-09-30', label: 'T9/20', year: 2020, spot: 1.17200, d1: -0.71, d2: 0.13, d3: 100.50, d4: 99.86 },
      { date: '2020-10-31', label: 'T10/20', year: 2020, spot: 1.16450, d1: -0.80, d2: 0.15, d3: 100.52, d4: 99.85 },
      { date: '2020-11-30', label: 'T11/20', year: 2020, spot: 1.19250, d1: -0.75, d2: 0.15, d3: 100.53, d4: 99.85 },
      { date: '2020-12-31', label: 'T12/20', year: 2020, spot: 1.22150, d1: -0.72, d2: 0.12, d3: 100.54, d4: 99.86 },
      { date: '2021-01-31', label: 'T1/21', year: 2021, spot: 1.21350, d1: -0.74, d2: 0.11, d3: 100.54, d4: 99.87 },
      { date: '2021-02-28', label: 'T2/21', year: 2021, spot: 1.20750, d1: -0.66, d2: 0.13, d3: 100.53, d4: 99.86 },
      { date: '2021-03-31', label: 'T3/21', year: 2021, spot: 1.17300, d1: -0.70, d2: 0.16, d3: 100.54, d4: 99.85 },
      { date: '2021-04-30', label: 'T4/21', year: 2021, spot: 1.20200, d1: -0.68, d2: 0.16, d3: 100.53, d4: 99.85 },
      { date: '2021-05-31', label: 'T5/21', year: 2021, spot: 1.22250, d1: -0.66, d2: 0.14, d3: 100.54, d4: 99.86 },
      { date: '2021-06-30', label: 'T6/21', year: 2021, spot: 1.18550, d1: -0.67, d2: 0.25, d3: 100.54, d4: 99.80 },
      { date: '2021-07-31', label: 'T7/21', year: 2021, spot: 1.18700, d1: -0.77, d2: 0.19, d3: 100.55, d4: 99.82 },
      { date: '2021-08-31', label: 'T8/21', year: 2021, spot: 1.18100, d1: -0.72, d2: 0.21, d3: 100.55, d4: 99.82 },
      { date: '2021-09-30', label: 'T9/21', year: 2021, spot: 1.15800, d1: -0.69, d2: 0.28, d3: 100.54, d4: 99.76 },
      { date: '2021-10-31', label: 'T10/21', year: 2021, spot: 1.15600, d1: -0.60, d2: 0.50, d3: 100.52, d4: 99.60 },
      { date: '2021-11-30', label: 'T11/21', year: 2021, spot: 1.13350, d1: -0.74, d2: 0.57, d3: 100.55, d4: 99.50 },
      { date: '2021-12-31', label: 'T12/21', year: 2021, spot: 1.13700, d1: -0.64, d2: 0.73, d3: 100.54, d4: 99.30 },
      { date: '2022-01-31', label: 'T1/22', year: 2022, spot: 1.12350, d1: -0.53, d2: 1.18, d3: 100.50, d4: 98.80 },
      { date: '2022-02-28', label: 'T2/22', year: 2022, spot: 1.12200, d1: -0.53, d2: 1.43, d3: 100.45, d4: 98.45 },
      { date: '2022-03-31', label: 'T3/22', year: 2022, spot: 1.10650, d1: -0.08, d2: 2.34, d3: 100.15, d4: 97.60 },
      { date: '2022-04-30', label: 'T4/22', year: 2022, spot: 1.05450, d1: 0.25, d2: 2.72, d3: 99.85, d4: 97.10 },
      { date: '2022-05-31', label: 'T5/22', year: 2022, spot: 1.07300, d1: 0.50, d2: 2.56, d3: 99.60, d4: 97.20 },
      { date: '2022-06-30', label: 'T6/22', year: 2022, spot: 1.04800, d1: 0.65, d2: 2.96, d3: 99.30, d4: 96.70 },
      { date: '2022-07-31', label: 'T7/22', year: 2022, spot: 1.02200, d1: 0.28, d2: 2.88, d3: 99.45, d4: 96.65 },
      { date: '2022-08-31', label: 'T8/22', year: 2022, spot: 1.00550, d1: 1.19, d2: 3.50, d3: 98.60, d4: 96.20 },
      { date: '2022-09-30', label: 'T9/22', year: 2022, spot: 0.97400, d1: 1.75, d2: 4.28, d3: 97.80, d4: 95.55 },
      { date: '2022-10-31', label: 'T10/22', year: 2022, spot: 0.98850, d1: 1.94, d2: 4.48, d3: 97.65, d4: 95.25 },
      { date: '2022-11-30', label: 'T11/22', year: 2022, spot: 1.04050, d1: 2.13, d2: 4.31, d3: 97.55, d4: 95.30 },
      { date: '2022-12-31', label: 'T12/22', year: 2022, spot: 1.07050, d1: 2.74, d2: 4.43, d3: 96.95, d4: 95.15 },
      { date: '2023-01-31', label: 'T1/23', year: 2023, spot: 1.08600, d1: 2.65, d2: 4.20, d3: 97.00, d4: 95.25 },
      { date: '2023-02-28', label: 'T2/23', year: 2023, spot: 1.05750, d1: 3.13, d2: 4.82, d3: 96.55, d4: 94.85 },
      { date: '2023-03-31', label: 'T3/23', year: 2023, spot: 1.08400, d1: 2.68, d2: 4.03, d3: 96.80, d4: 95.20 },
      { date: '2023-04-30', label: 'T4/23', year: 2023, spot: 1.10200, d1: 2.69, d2: 4.01, d3: 96.70, d4: 95.15 },
      { date: '2023-05-31', label: 'T5/23', year: 2023, spot: 1.06900, d1: 2.72, d2: 4.40, d3: 96.55, d4: 94.90 },
      { date: '2023-06-30', label: 'T6/23', year: 2023, spot: 1.09100, d1: 3.20, d2: 4.90, d3: 96.25, d4: 94.60 },
      { date: '2023-07-31', label: 'T7/23', year: 2023, spot: 1.09950, d1: 3.04, d2: 4.88, d3: 96.20, d4: 94.60 },
      { date: '2023-08-31', label: 'T8/23', year: 2023, spot: 1.08400, d1: 2.98, d2: 4.86, d3: 96.20, d4: 94.60 },
      { date: '2023-09-30', label: 'T9/23', year: 2023, spot: 1.05750, d1: 3.20, d2: 5.04, d3: 96.05, d4: 94.55 },
      { date: '2023-10-31', label: 'T10/23', year: 2023, spot: 1.05750, d1: 3.01, d2: 5.09, d3: 96.05, d4: 94.55 },
      { date: '2023-11-30', label: 'T11/23', year: 2023, spot: 1.08850, d1: 2.81, d2: 4.68, d3: 96.15, d4: 94.75 },
      { date: '2023-12-31', label: 'T12/23', year: 2023, spot: 1.10350, d1: 2.40, d2: 4.25, d3: 96.35, d4: 95.00 },
      { date: '2024-01-31', label: 'T1/24', year: 2024, spot: 1.08150, d1: 2.42, d2: 4.21, d3: 96.35, d4: 95.00 },
      { date: '2024-02-29', label: 'T2/24', year: 2024, spot: 1.08050, d1: 2.90, d2: 4.62, d3: 96.25, d4: 94.85 },
      { date: '2024-03-31', label: 'T3/24', year: 2024, spot: 1.07900, d1: 2.85, d2: 4.62, d3: 96.30, d4: 94.90 },
      { date: '2024-04-30', label: 'T4/24', year: 2024, spot: 1.06650, d1: 3.03, d2: 5.04, d3: 96.35, d4: 94.75 },
      { date: '2024-05-31', label: 'T5/24', year: 2024, spot: 1.08450, d1: 3.09, d2: 4.87, d3: 96.45, d4: 94.85 },
      { date: '2024-06-30', label: 'T6/24', year: 2024, spot: 1.07150, d1: 2.83, d2: 4.75, d3: 96.65, d4: 94.95 },
      { date: '2024-07-31', label: 'T7/24', year: 2024, spot: 1.08250, d1: 2.53, d2: 4.26, d3: 96.80, d4: 95.15 },
      { date: '2024-08-31', label: 'T8/24', year: 2024, spot: 1.10450, d1: 2.39, d2: 3.92, d3: 96.95, d4: 95.40 },
      { date: '2024-09-30', label: 'T9/24', year: 2024, spot: 1.11350, d1: 2.07, d2: 3.64, d3: 97.20, d4: 95.70 },
      { date: '2024-10-31', label: 'T10/24', year: 2024, spot: 1.08850, d1: 2.28, d2: 4.17, d3: 97.25, d4: 95.45 },
      { date: '2024-11-30', label: 'T11/24', year: 2024, spot: 1.05750, d1: 1.95, d2: 4.15, d3: 97.45, d4: 95.50 },
      { date: '2024-12-31', label: 'T12/24', year: 2024, spot: 1.03550, d1: 2.08, d2: 4.24, d3: 97.50, d4: 95.60 },
      { date: '2025-01-31', label: 'T1/25', year: 2025, spot: 1.03200, d1: 2.18, d2: 4.28, d3: 97.45, d4: 95.65 },
      { date: '2025-02-28', label: 'T2/25', year: 2025, spot: 1.04800, d1: 2.14, d2: 4.12, d3: 97.60, d4: 95.82 },
      { date: '2025-03-31', label: 'T3/25', year: 2025, spot: 1.08200, d1: 2.15, d2: 4.00, d3: 97.70, d4: 95.95 },
      { date: '2025-04-30', label: 'T4/25', year: 2025, spot: 1.12400, d1: 2.10, d2: 3.85, d3: 97.80, d4: 96.12 },
      { date: '2025-05-31', label: 'T5/25', year: 2025, spot: 1.13900, d1: 2.08, d2: 3.74, d3: 97.88, d4: 96.25 },
      { date: '2025-06-30', label: 'T6/25', year: 2025, spot: 1.16800, d1: 2.07, d2: 3.65, d3: 97.95, d4: 96.36 },
      { date: '2025-07-31', label: 'T7/25', year: 2025, spot: 1.16100, d1: 2.08, d2: 3.63, d3: 97.96, d4: 96.38 },
      { date: '2025-08-31', label: 'T8/25', year: 2025, spot: 1.16500, d1: 2.05, d2: 3.58, d3: 97.98, d4: 96.45 },
      { date: '2025-09-30', label: 'T9/25', year: 2025, spot: 1.17200, d1: 2.06, d2: 3.58, d3: 98.00, d4: 96.48 },
      { date: '2025-10-31', label: 'T10/25', year: 2025, spot: 1.15400, d1: 2.04, d2: 3.60, d3: 98.00, d4: 96.46 },
      { date: '2025-11-30', label: 'T11/25', year: 2025, spot: 1.15100, d1: 2.03, d2: 3.61, d3: 98.02, d4: 96.48 },
      { date: '2025-12-31', label: 'T12/25', year: 2025, spot: 1.16900, d1: 2.08, d2: 3.62, d3: 98.00, d4: 96.49 },
      { date: '2026-01-31', label: 'T1/26', year: 2026, spot: 1.16400, d1: 2.25, d2: 3.70, d3: 97.98, d4: 96.45 },
      { date: '2026-02-28', label: 'T2/26', year: 2026, spot: 1.16000, d1: 2.38, d2: 3.74, d3: 97.98, d4: 96.42 },
      { date: '2026-03-31', label: 'T3/26', year: 2026, spot: 1.15500, d1: 2.48, d2: 3.78, d3: 97.96, d4: 96.38 },
      { date: '2026-04-30', label: 'T4/26', year: 2026, spot: 1.14800, d1: 2.58, d2: 3.96, d3: 97.96, d4: 96.22 },
      { date: '2026-05-31', label: 'T5/26', year: 2026, spot: 1.14100, d1: 2.66, d2: 4.10, d3: 97.95, d4: 96.12 },
      { date: '2026-06-30', label: 'T6/26', year: 2026, spot: 1.13200, d1: 2.74, d2: 4.24, d3: 97.95, d4: 96.02 },
      { date: '2026-07-31', label: 'T7/26', year: 2026, spot: 1.12400, d1: 2.80, d2: 4.33, d3: 97.95, d4: 95.94 },
      { date: '2026-08-31', label: 'T8/26', year: 2026, spot: 1.11600, d1: 2.85, d2: 4.39, d3: 97.95, d4: 95.88 },
      { date: '2026-09-30', label: 'T9/26', year: 2026, spot: 1.10400, d1: 2.90, d2: 4.52, d3: 97.96, d4: 95.80 },
      { date: '2026-10-31', label: 'T10/26', year: 2026, spot: 1.09500, d1: 2.95, d2: 4.64, d3: 97.96, d4: 95.75 },
      { date: '2026-11-30', label: 'T11/26', year: 2026, spot: 1.08700, d1: 2.99, d2: 4.70, d3: 97.95, d4: 95.72 },
      { date: '2026-12-11', label: '11/12', year: 2026, spot: 1.07855, d1: 3.02, d2: 4.76, d3: 97.95, d4: 95.70, isCurrent: true },
    ],
  },

  xauusd: {
    id: 'xauusd',
    name: 'XAU/USD',
    subTag: 'TIPS & DXY',
    tdSymbol: 'XAU/USD',
    csvFilename: 'xauusd_macro',
    csvHeader: 'Date,Open,High,Low,Close,US10Y_NOMINAL,BREAKEVEN_10Y,REAL_YIELD_TIPS,DXY,FairValue,GapUSD',
    accentColor: '#f5b82e',
    decimals: 2,
    threshold: 45,
    unitLabel: 'USD',
    defaults: {
      d1: 4.90,
      d2: 2.12,
      d3: 105.51,
      d4: 0,
      spot: 3721.05,
      beta: -450,
      base: 4970.0,
    },
    sliders: {
      d1: { label: 'US 10Y Nominal Yield (%)', min: 0.50, max: 5.80, step: 0.01 },
      d2: { label: '10Y Breakeven Inflation (%)', min: 0.80, max: 3.50, step: 0.01 },
      d3: { label: 'Chỉ số DXY Index', min: 89.00, max: 115.00, step: 0.05, isFutures: false },
      d4: null,
      spotStep: 1.0,
      baseStep: 10.0,
    },
    labels: {
      simTitle: 'Bộ Mô Phỏng Định Giá Vàng (XAU/USD)',
      block1Title: '1. Lợi suất Thực Mỹ (US 10Y TIPS)',
      block2Title: '2. Sức mạnh Đồng USD (DXY Index)',
      spotLabel: '3. Giá Vàng XAU/USD Hiện tại ($)',
      betaLabel: 'Beta ($/1% TIPS):',
      kpi1Label: 'XAU/USD hiện tại',
      kpi2Label: 'US 10Y Real Yield (TIPS)',
      kpi2Tag: 'INVERSE',
      kpi3Label: 'Chỉ số sức mạnh DXY',
      kpi3Tag: 'USD INDEX',
      corrTag: 'r = -0.79',
      chart1Title: 'Biểu đồ 1: Cấu trúc Giá OHLC, Fair Value Band & Lợi suất Thực US 10Y TIPS',
      series0: 'XAU/USD ($)',
      series1: 'US 10Y Real Yield TIPS (% - Đảo trục)',
      series2: '10Y Breakeven Inflation (%)',
      yRightInverted: true,
    },
    compute(st) {
      const realYield = st.d1 - st.d2;
      const dxy = st.d3;
      const fairValue = st.base + realYield * st.beta - (dxy - 105.51) * 18;
      const deviation = fairValue - st.spot;
      return {
        primaryVal: realYield,
        primaryText: `${realYield >= 0 ? '+' : ''}${realYield.toFixed(2)}%`,
        primarySub: `(${Math.round(realYield * 100)} bps TIPS)`,
        secondaryVal: dxy,
        secondaryText: `${dxy.toFixed(2)}`,
        secondarySub: 'DXY Index',
        fairValue,
        deviation,
        radarDriver: `${realYield >= 0 ? '+' : ''}${realYield.toFixed(2)}% | DXY ${dxy.toFixed(2)}`,
      };
    },
    historyM1: [
      { date: '2020-01-31', label: 'T1/20', year: 2020, spot: 1588.0, d1: 1.51, d2: 1.65, d3: 97.39, d4: 0 },
      { date: '2020-02-29', label: 'T2/20', year: 2020, spot: 1585.0, d1: 1.13, d2: 1.43, d3: 98.13, d4: 0 },
      { date: '2020-03-31', label: 'T3/20', year: 2020, spot: 1577.0, d1: 0.70, d2: 0.93, d3: 99.05, d4: 0 },
      { date: '2020-04-30', label: 'T4/20', year: 2020, spot: 1686.0, d1: 0.64, d2: 1.07, d3: 99.02, d4: 0 },
      { date: '2020-05-31', label: 'T5/20', year: 2020, spot: 1730.0, d1: 0.65, d2: 1.16, d3: 98.34, d4: 0 },
      { date: '2020-06-30', label: 'T6/20', year: 2020, spot: 1781.0, d1: 0.66, d2: 1.34, d3: 97.39, d4: 0 },
      { date: '2020-07-31', label: 'T7/20', year: 2020, spot: 1975.0, d1: 0.55, d2: 1.55, d3: 93.35, d4: 0 },
      { date: '2020-08-31', label: 'T8/20', year: 2020, spot: 1967.0, d1: 0.72, d2: 1.80, d3: 92.14, d4: 0 },
      { date: '2020-09-30', label: 'T9/20', year: 2020, spot: 1885.0, d1: 0.69, d2: 1.63, d3: 93.89, d4: 0 },
      { date: '2020-10-31', label: 'T10/20', year: 2020, spot: 1878.0, d1: 0.88, d2: 1.71, d3: 94.04, d4: 0 },
      { date: '2020-11-30', label: 'T11/20', year: 2020, spot: 1776.0, d1: 0.84, d2: 1.80, d3: 91.87, d4: 0 },
      { date: '2020-12-31', label: 'T12/20', year: 2020, spot: 1898.0, d1: 0.93, d2: 1.99, d3: 89.94, d4: 0 },
      { date: '2021-01-31', label: 'T1/21', year: 2021, spot: 1847.0, d1: 1.11, d2: 2.10, d3: 90.58, d4: 0 },
      { date: '2021-02-28', label: 'T2/21', year: 2021, spot: 1734.0, d1: 1.44, d2: 2.15, d3: 90.88, d4: 0 },
      { date: '2021-03-31', label: 'T3/21', year: 2021, spot: 1707.0, d1: 1.74, d2: 2.37, d3: 93.23, d4: 0 },
      { date: '2021-04-30', label: 'T4/21', year: 2021, spot: 1769.0, d1: 1.65, d2: 2.41, d3: 91.28, d4: 0 },
      { date: '2021-05-31', label: 'T5/21', year: 2021, spot: 1906.0, d1: 1.58, d2: 2.45, d3: 89.83, d4: 0 },
      { date: '2021-06-30', label: 'T6/21', year: 2021, spot: 1770.0, d1: 1.45, d2: 2.32, d3: 92.43, d4: 0 },
      { date: '2021-07-31', label: 'T7/21', year: 2021, spot: 1814.0, d1: 1.24, d2: 2.40, d3: 92.17, d4: 0 },
      { date: '2021-08-31', label: 'T8/21', year: 2021, spot: 1813.0, d1: 1.30, d2: 2.34, d3: 92.63, d4: 0 },
      { date: '2021-09-30', label: 'T9/21', year: 2021, spot: 1756.0, d1: 1.52, d2: 2.37, d3: 94.23, d4: 0 },
      { date: '2021-10-31', label: 'T10/21', year: 2021, spot: 1783.0, d1: 1.55, d2: 2.53, d3: 94.12, d4: 0 },
      { date: '2021-11-30', label: 'T11/21', year: 2021, spot: 1774.0, d1: 1.43, d2: 2.48, d3: 95.99, d4: 0 },
      { date: '2021-12-31', label: 'T12/21', year: 2021, spot: 1829.0, d1: 1.52, d2: 2.56, d3: 95.67, d4: 0 },
      { date: '2022-01-31', label: 'T1/22', year: 2022, spot: 1797.0, d1: 1.79, d2: 2.43, d3: 96.54, d4: 0 },
      { date: '2022-02-28', label: 'T2/22', year: 2022, spot: 1908.0, d1: 1.83, d2: 2.61, d3: 96.71, d4: 0 },
      { date: '2022-03-31', label: 'T3/22', year: 2022, spot: 1937.0, d1: 2.32, d2: 2.83, d3: 98.31, d4: 0 },
      { date: '2022-04-30', label: 'T4/22', year: 2022, spot: 1896.0, d1: 2.89, d2: 2.86, d3: 102.96, d4: 0 },
      { date: '2022-05-31', label: 'T5/22', year: 2022, spot: 1837.0, d1: 2.85, d2: 2.64, d3: 101.75, d4: 0 },
      { date: '2022-06-30', label: 'T6/22', year: 2022, spot: 1807.0, d1: 2.98, d2: 2.33, d3: 104.69, d4: 0 },
      { date: '2022-07-31', label: 'T7/22', year: 2022, spot: 1765.0, d1: 2.67, d2: 2.53, d3: 105.90, d4: 0 },
      { date: '2022-08-31', label: 'T8/22', year: 2022, spot: 1711.0, d1: 3.15, d2: 2.48, d3: 108.70, d4: 0 },
      { date: '2022-09-30', label: 'T9/22', year: 2022, spot: 1660.0, d1: 3.83, d2: 2.15, d3: 112.12, d4: 0 },
      { date: '2022-10-31', label: 'T10/22', year: 2022, spot: 1633.0, d1: 4.10, d2: 2.51, d3: 111.53, d4: 0 },
      { date: '2022-11-30', label: 'T11/22', year: 2022, spot: 1768.0, d1: 3.68, d2: 2.37, d3: 105.95, d4: 0 },
      { date: '2022-12-31', label: 'T12/22', year: 2022, spot: 1824.0, d1: 3.88, d2: 2.30, d3: 103.52, d4: 0 },
      { date: '2023-01-31', label: 'T1/23', year: 2023, spot: 1928.0, d1: 3.52, d2: 2.26, d3: 102.10, d4: 0 },
      { date: '2023-02-28', label: 'T2/23', year: 2023, spot: 1826.0, d1: 3.92, d2: 2.38, d3: 104.87, d4: 0 },
      { date: '2023-03-31', label: 'T3/23', year: 2023, spot: 1969.0, d1: 3.48, d2: 2.32, d3: 102.51, d4: 0 },
      { date: '2023-04-30', label: 'T4/23', year: 2023, spot: 1990.0, d1: 3.44, d2: 2.21, d3: 101.66, d4: 0 },
      { date: '2023-05-31', label: 'T5/23', year: 2023, spot: 1962.0, d1: 3.64, d2: 2.19, d3: 104.33, d4: 0 },
      { date: '2023-06-30', label: 'T6/23', year: 2023, spot: 1919.0, d1: 3.81, d2: 2.22, d3: 102.91, d4: 0 },
      { date: '2023-07-31', label: 'T7/23', year: 2023, spot: 1965.0, d1: 3.97, d2: 2.38, d3: 101.86, d4: 0 },
      { date: '2023-08-31', label: 'T8/23', year: 2023, spot: 1940.0, d1: 4.09, d2: 2.25, d3: 103.62, d4: 0 },
      { date: '2023-09-30', label: 'T9/23', year: 2023, spot: 1848.0, d1: 4.59, d2: 2.35, d3: 106.17, d4: 0 },
      { date: '2023-10-31', label: 'T10/23', year: 2023, spot: 1983.0, d1: 4.88, d2: 2.41, d3: 106.66, d4: 0 },
      { date: '2023-11-30', label: 'T11/23', year: 2023, spot: 2036.0, d1: 4.37, d2: 2.25, d3: 103.50, d4: 0 },
      { date: '2023-12-31', label: 'T12/23', year: 2023, spot: 2062.0, d1: 3.88, d2: 2.17, d3: 101.33, d4: 0 },
      { date: '2024-01-31', label: 'T1/24', year: 2024, spot: 2039.0, d1: 3.99, d2: 2.27, d3: 103.27, d4: 0 },
      { date: '2024-02-29', label: 'T2/24', year: 2024, spot: 2044.0, d1: 4.25, d2: 2.31, d3: 104.16, d4: 0 },
      { date: '2024-03-31', label: 'T3/24', year: 2024, spot: 2229.0, d1: 4.20, d2: 2.32, d3: 104.49, d4: 0 },
      { date: '2024-04-30', label: 'T4/24', year: 2024, spot: 2286.0, d1: 4.69, d2: 2.41, d3: 106.22, d4: 0 },
      { date: '2024-05-31', label: 'T5/24', year: 2024, spot: 2327.0, d1: 4.51, d2: 2.36, d3: 104.67, d4: 0 },
      { date: '2024-06-30', label: 'T6/24', year: 2024, spot: 2326.0, d1: 4.36, d2: 2.28, d3: 105.87, d4: 0 },
      { date: '2024-07-31', label: 'T7/24', year: 2024, spot: 2447.0, d1: 4.09, d2: 2.24, d3: 104.10, d4: 0 },
      { date: '2024-08-31', label: 'T8/24', year: 2024, spot: 2503.0, d1: 3.91, d2: 2.15, d3: 101.70, d4: 0 },
      { date: '2024-09-30', label: 'T9/24', year: 2024, spot: 2634.0, d1: 3.81, d2: 2.18, d3: 100.78, d4: 0 },
      { date: '2024-10-31', label: 'T10/24', year: 2024, spot: 2744.0, d1: 4.28, d2: 2.33, d3: 103.98, d4: 0 },
      { date: '2024-11-30', label: 'T11/24', year: 2024, spot: 2650.0, d1: 4.18, d2: 2.26, d3: 105.74, d4: 0 },
      { date: '2024-12-31', label: 'T12/24', year: 2024, spot: 2624.0, d1: 4.58, d2: 2.34, d3: 108.49, d4: 0 },
      { date: '2025-01-31', label: 'T1/25', year: 2025, spot: 2798.0, d1: 4.54, d2: 2.38, d3: 108.10, d4: 0 },
      { date: '2025-02-28', label: 'T2/25', year: 2025, spot: 2885.0, d1: 4.42, d2: 2.36, d3: 106.90, d4: 0 },
      { date: '2025-03-31', label: 'T3/25', year: 2025, spot: 3120.0, d1: 4.28, d2: 2.34, d3: 105.40, d4: 0 },
      { date: '2025-04-30', label: 'T4/25', year: 2025, spot: 3340.0, d1: 4.18, d2: 2.32, d3: 104.20, d4: 0 },
      { date: '2025-05-31', label: 'T5/25', year: 2025, spot: 3450.0, d1: 4.12, d2: 2.33, d3: 103.50, d4: 0 },
      { date: '2025-06-30', label: 'T6/25', year: 2025, spot: 3580.0, d1: 4.04, d2: 2.34, d3: 102.60, d4: 0 },
      { date: '2025-07-31', label: 'T7/25', year: 2025, spot: 3690.0, d1: 4.06, d2: 2.35, d3: 103.10, d4: 0 },
      { date: '2025-08-31', label: 'T8/25', year: 2025, spot: 3840.0, d1: 3.98, d2: 2.36, d3: 102.40, d4: 0 },
      { date: '2025-09-30', label: 'T9/25', year: 2025, spot: 3995.0, d1: 3.94, d2: 2.38, d3: 102.10, d4: 0 },
      { date: '2025-10-31', label: 'T10/25', year: 2025, spot: 4110.0, d1: 4.02, d2: 2.39, d3: 103.20, d4: 0 },
      { date: '2025-11-30', label: 'T11/25', year: 2025, spot: 4215.0, d1: 4.05, d2: 2.40, d3: 103.60, d4: 0 },
      { date: '2025-12-31', label: 'T12/25', year: 2025, spot: 4324.0, d1: 4.00, d2: 2.42, d3: 102.80, d4: 0 },
      { date: '2026-01-31', label: 'T1/26', year: 2026, spot: 5520.0, d1: 4.12, d2: 2.52, d3: 102.50, d4: 0 },
      { date: '2026-02-28', label: 'T2/26', year: 2026, spot: 5180.0, d1: 4.22, d2: 2.50, d3: 102.20, d4: 0 },
      { date: '2026-03-31', label: 'T3/26', year: 2026, spot: 4920.0, d1: 4.30, d2: 2.46, d3: 102.40, d4: 0 },
      { date: '2026-04-30', label: 'T4/26', year: 2026, spot: 4740.0, d1: 4.38, d2: 2.42, d3: 102.80, d4: 0 },
      { date: '2026-05-31', label: 'T5/26', year: 2026, spot: 4590.0, d1: 4.46, d2: 2.38, d3: 103.10, d4: 0 },
      { date: '2026-06-30', label: 'T6/26', year: 2026, spot: 4430.0, d1: 4.54, d2: 2.34, d3: 103.40, d4: 0 },
      { date: '2026-07-31', label: 'T7/26', year: 2026, spot: 4280.0, d1: 4.62, d2: 2.30, d3: 103.80, d4: 0 },
      { date: '2026-08-31', label: 'T8/26', year: 2026, spot: 4140.0, d1: 4.68, d2: 2.26, d3: 104.20, d4: 0 },
      { date: '2026-09-30', label: 'T9/26', year: 2026, spot: 3980.0, d1: 4.76, d2: 2.22, d3: 104.60, d4: 0 },
      { date: '2026-10-31', label: 'T10/26', year: 2026, spot: 3890.0, d1: 4.82, d2: 2.18, d3: 104.95, d4: 0 },
      { date: '2026-11-30', label: 'T11/26', year: 2026, spot: 3810.0, d1: 4.86, d2: 2.15, d3: 105.25, d4: 0 },
      { date: '2026-12-11', label: '11/12', year: 2026, spot: 3721.05, d1: 4.90, d2: 2.12, d3: 105.51, d4: 0, isCurrent: true },
    ],
  },
};

function findEventForDate(assetId: AssetId, dateStr: string, tf: TimeframeId): HistoricalEventDef | undefined {
  const ym = dateStr.slice(0, 7);
  return HISTORICAL_EVENTS.find((ev) => {
    if (ev.assets && !ev.assets.includes(assetId)) return false;
    if (tf === 'M1' || tf === 'Q1') {
      return ev.yearMonth === ym;
    }
    if (tf === 'W1') {
      const d0 = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`).getTime();
      const dEv = new Date(`${ev.exactDate}T00:00:00Z`).getTime();
      return Math.abs(d0 - dEv) <= 3.5 * 86400000;
    }
    return dateStr.slice(0, 10) === ev.exactDate;
  });
}

function synthesizeOhlc(
  openVal: number,
  closeVal: number,
  idx: number,
  decimals: number,
  volScale: number
): { open: number; high: number; low: number; spot: number } {
  const body = Math.abs(closeVal - openVal);
  const upperWickRatio = 0.35 + Math.abs(Math.sin(idx * 1.73 + 0.4)) * 0.65;
  const lowerWickRatio = 0.35 + Math.abs(Math.cos(idx * 1.37 + 0.9)) * 0.65;
  const minWick = volScale * (0.45 + Math.abs(Math.sin(idx * 2.11)) * 0.55);
  const high = Math.max(openVal, closeVal) + Math.max(body * upperWickRatio, minWick);
  const low = Math.min(openVal, closeVal) - Math.max(body * lowerWickRatio, minWick);
  return {
    open: Number(openVal.toFixed(decimals)),
    high: Number(high.toFixed(decimals)),
    low: Number(Math.max(0.0001, low).toFixed(decimals)),
    spot: Number(closeVal.toFixed(decimals)),
  };
}

function generateWeekdays(startIso: string, endIso: string): string[] {
  const dates: string[] = [];
  const cur = new Date(`${startIso}T00:00:00Z`);
  const end = new Date(`${endIso}T00:00:00Z`);
  while (cur <= end) {
    const day = cur.getUTCDay();
    if (day !== 0 && day !== 6) {
      dates.push(cur.toISOString().slice(0, 10));
    }
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  return dates;
}

function generateFridays(startIso: string, endIso: string): string[] {
  const dates: string[] = [];
  const cur = new Date(`${startIso}T00:00:00Z`);
  const end = new Date(`${endIso}T00:00:00Z`);
  while (cur.getUTCDay() !== 5) {
    cur.setUTCDate(cur.getUTCDate() + 1);
  }
  while (cur <= end) {
    dates.push(cur.toISOString().slice(0, 10));
    cur.setUTCDate(cur.getUTCDate() + 7);
  }
  return dates;
}

export function buildInitialTimeframes(): Record<AssetId, Record<TimeframeId, MacroBarPoint[]>> {
  const out = {} as Record<AssetId, Record<TimeframeId, MacroBarPoint[]>>;
  const weeklyFridays = generateFridays('2020-01-03', '2026-12-11');
  const daily2026 = generateWeekdays('2025-12-15', '2026-12-11'); // ~260 trading days (1 full year)

  (['gbpusd', 'eurusd', 'xauusd'] as AssetId[]).forEach((key) => {
    const cfg = ASSET_CONFIGS[key];
    const isXau = key === 'xauusd';

    // 1. M1 (84 monthly bars 2020-2026 with realistic monthly OHLC)
    const m1: MacroBarPoint[] = cfg.historyM1.map((item, idx, arr) => {
      const prevClose = idx > 0 ? arr[idx - 1].spot : item.spot * (isXau ? 0.988 : 0.996);
      const ohlc = synthesizeOhlc(
        prevClose,
        item.spot,
        idx,
        cfg.decimals,
        isXau ? item.spot * 0.022 : 0.0115
      );
      const primary = Number((item.d1 - item.d2).toFixed(2));
      const secondary = isXau
        ? Number(item.d2.toFixed(2))
        : Number((100 - item.d3 - (100 - item.d4)).toFixed(2));
      const ev = findEventForDate(key, item.date, 'M1');
      return {
        ...item,
        ...ohlc,
        primary,
        secondary,
        eventTag: ev?.tag,
        eventDetail: ev?.detail,
        eventTone: ev?.tone,
      };
    });

    // 2. Q1 (28 quarterly bars 2020-2026 aggregated accurately from M1 OHLC)
    const q1: MacroBarPoint[] = [];
    for (let i = 0; i < m1.length; i += 3) {
      const qSlice = m1.slice(i, i + 3);
      const firstPt = qSlice[0];
      const endPt = qSlice[qSlice.length - 1];
      const qHigh = Math.max(...qSlice.map((p) => p.high));
      const qLow = Math.min(...qSlice.map((p) => p.low));
      const qEv = qSlice.find((p) => p.eventTag);
      const qNum = Math.floor((i % 12) / 3) + 1;
      const yrShort = String(endPt.year).slice(-2);
      q1.push({
        ...endPt,
        open: firstPt.open,
        high: qHigh,
        low: qLow,
        label: `Q${qNum}/${yrShort}`,
        isCurrent: i + 3 >= m1.length,
        eventTag: qEv?.eventTag,
        eventDetail: qEv?.eventDetail,
        eventTone: qEv?.eventTone,
      });
    }

    // Helper to interpolate between monthly anchor points by date timestamp
    const m1Times = m1.map((p) => new Date(`${p.date}T00:00:00Z`).getTime());
    const interpAtTime = (ms: number, waveIdx: number, noiseAmpSpot: number, noiseAmpYield: number) => {
      if (ms <= m1Times[0]) return m1[0];
      if (ms >= m1Times[m1Times.length - 1]) return m1[m1.length - 1];
      let i0 = 0;
      while (i0 < m1Times.length - 2 && m1Times[i0 + 1] < ms) {
        i0++;
      }
      const i1 = i0 + 1;
      const span = Math.max(1, m1Times[i1] - m1Times[i0]);
      const t = (ms - m1Times[i0]) / span;
      const a = m1[i0];
      const b = m1[i1];
      const lerp = (v0: number, v1: number) => v0 + (v1 - v0) * t;
      const bridge = Math.sin(Math.PI * t); // 0 at monthly anchor endpoints!
      const wave =
        (Math.sin(waveIdx * 1.29) * 0.52 +
          Math.cos(waveIdx * 0.67) * 0.31 +
          Math.sin(waveIdx * 2.43) * 0.17) *
        bridge;

      const d1 = Number((lerp(a.d1, b.d1) + wave * noiseAmpYield).toFixed(2));
      const d2 = Number((lerp(a.d2, b.d2) - wave * noiseAmpYield * 0.7).toFixed(2));
      const d3 = Number(
        (lerp(a.d3, b.d3) + wave * (isXau ? noiseAmpYield * 11 : noiseAmpYield * 0.8)).toFixed(2)
      );
      const d4 = isXau ? 0 : Number((lerp(a.d4, b.d4) - wave * noiseAmpYield * 0.75).toFixed(2));
      const spotBase = lerp(a.spot, b.spot);
      const spot = Number(
        (spotBase + wave * (isXau ? spotBase * noiseAmpSpot : noiseAmpSpot)).toFixed(cfg.decimals)
      );
      return { spot, d1, d2, d3, d4 };
    };

    // 3. W1 (~362 weekly bars 2020-2026)
    let prevWClose = m1[0].open;
    const w1: MacroBarPoint[] = weeklyFridays.map((dateStr, idx) => {
      const isLast = idx === weeklyFridays.length - 1;
      const ms = new Date(`${dateStr}T00:00:00Z`).getTime();
      const raw = isLast
        ? m1[m1.length - 1]
        : interpAtTime(ms, idx, isXau ? 0.011 : 0.0065, 0.06);
      const ohlc = synthesizeOhlc(
        prevWClose,
        raw.spot,
        idx + 17,
        cfg.decimals,
        isXau ? raw.spot * 0.009 : 0.0048
      );
      prevWClose = ohlc.spot;
      const primary = Number((raw.d1 - raw.d2).toFixed(2));
      const secondary = isXau
        ? Number(raw.d2.toFixed(2))
        : Number((100 - raw.d3 - (100 - raw.d4)).toFixed(2));
      const parts = dateStr.split('-');
      const yr = parseInt(parts[0], 10);
      const ev = findEventForDate(key, dateStr, 'W1');
      return {
        date: dateStr,
        label: `${parts[2]}/${parts[1]}/${parts[0].slice(-2)}`,
        year: yr,
        ...ohlc,
        d1: raw.d1,
        d2: raw.d2,
        d3: raw.d3,
        d4: raw.d4,
        primary,
        secondary,
        isCurrent: isLast,
        eventTag: ev?.tag,
        eventDetail: ev?.detail,
        eventTone: ev?.tone,
      };
    });

    // 4. D1 (~260 daily bars covering full 12-month trading cycle)
    const firstD1Ms = new Date(`${daily2026[0]}T00:00:00Z`).getTime();
    let prevDClose = interpAtTime(firstD1Ms - 86400000, 0, isXau ? 0.006 : 0.0032, 0.03).spot;
    const d1Series: MacroBarPoint[] = daily2026.map((dateStr, idx) => {
      const isLast = idx === daily2026.length - 1;
      const ms = new Date(`${dateStr}T00:00:00Z`).getTime();
      const raw = isLast
        ? m1[m1.length - 1]
        : interpAtTime(ms, idx * 1.35, isXau ? 0.0075 : 0.0038, 0.035);
      const ohlc = synthesizeOhlc(
        prevDClose,
        raw.spot,
        idx + 53,
        cfg.decimals,
        isXau ? raw.spot * 0.0042 : 0.0022
      );
      prevDClose = ohlc.spot;
      const primary = Number((raw.d1 - raw.d2).toFixed(2));
      const secondary = isXau
        ? Number(raw.d2.toFixed(2))
        : Number((100 - raw.d3 - (100 - raw.d4)).toFixed(2));
      const parts = dateStr.split('-');
      const ev = findEventForDate(key, dateStr, 'D1');
      return {
        date: dateStr,
        label: `${parts[2]}/${parts[1]}`,
        year: parseInt(parts[0], 10),
        ...ohlc,
        d1: raw.d1,
        d2: raw.d2,
        d3: raw.d3,
        d4: raw.d4,
        primary,
        secondary,
        isCurrent: isLast,
        eventTag: ev?.tag,
        eventDetail: ev?.detail,
        eventTone: ev?.tone,
      };
    });

    // 5. H4 (120 4-Hour swing bars across the latest 20 trading days, 6 bars/day)
    const recent20D = d1Series.slice(-20);
    const hours = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00'];
    const h4Series: MacroBarPoint[] = [];
    let prevH4Close = recent20D[0].open;

    recent20D.forEach((dayBar, dIdx) => {
      const nextDay = recent20D[Math.min(recent20D.length - 1, dIdx + 1)];
      hours.forEach((hr, hIdx) => {
        const gIdx = dIdx * 6 + hIdx;
        const isLast = dIdx === recent20D.length - 1 && hIdx === hours.length - 1;
        const t = (hIdx + 1) / hours.length;
        const intraWave =
          Math.sin(gIdx * 1.45) * 0.35 + Math.cos(gIdx * 0.85) * 0.22;
        const targetClose = isLast
          ? dayBar.spot
          : dayBar.open +
            (dayBar.spot - dayBar.open) * t +
            intraWave * (isXau ? dayBar.spot * 0.0018 : 0.0009);
        const ohlc = synthesizeOhlc(
          prevH4Close,
          targetClose,
          gIdx + 101,
          cfg.decimals,
          isXau ? dayBar.spot * 0.0016 : 0.00085
        );
        prevH4Close = ohlc.spot;

        const d1Val = Number(
          (dayBar.d1 + (nextDay.d1 - dayBar.d1) * t * 0.35 + intraWave * 0.01).toFixed(2)
        );
        const d2Val = Number(
          (dayBar.d2 + (nextDay.d2 - dayBar.d2) * t * 0.35 - intraWave * 0.008).toFixed(2)
        );
        const d3Val = Number(
          (
            dayBar.d3 +
            (nextDay.d3 - dayBar.d3) * t * 0.35 +
            intraWave * (isXau ? 0.08 : 0.008)
          ).toFixed(2)
        );
        const d4Val = isXau
          ? 0
          : Number((dayBar.d4 + (nextDay.d4 - dayBar.d4) * t * 0.35 - intraWave * 0.008).toFixed(2));
        const primary = Number((d1Val - d2Val).toFixed(2));
        const secondary = isXau
          ? d2Val
          : Number((100 - d3Val - (100 - d4Val)).toFixed(2));

        h4Series.push({
          date: `${dayBar.date} ${hr}`,
          label: `${dayBar.label} ${hr.slice(0, 2)}h`,
          year: dayBar.year,
          ...ohlc,
          d1: isLast ? dayBar.d1 : d1Val,
          d2: isLast ? dayBar.d2 : d2Val,
          d3: isLast ? dayBar.d3 : d3Val,
          d4: isLast ? dayBar.d4 : d4Val,
          primary: isLast ? dayBar.primary : primary,
          secondary: isLast ? dayBar.secondary : secondary,
          isCurrent: isLast,
          eventTag: isLast ? dayBar.eventTag : undefined,
          eventDetail: isLast ? dayBar.eventDetail : undefined,
          eventTone: isLast ? dayBar.eventTone : undefined,
        });
      });
    });

    out[key] = { H4: h4Series, D1: d1Series, W1: w1, M1: m1, Q1: q1 };
  });

  return out;
}

/**
 * Enriches a series of MacroBarPoints with dynamic Fair Value, Equilibrium Bands,
 * EMA 20, SMA 50, Spread Bollinger Bands, Mispricing Z-Score, and Rolling Correlation r.
 */
export function enrichMacroSeries(
  assetId: AssetId,
  bars: MacroBarPoint[],
  currentDriver: AssetDriverState
): EnrichedMacroBarPoint[] {
  if (bars.length === 0) return [];
  const cfg = ASSET_CONFIGS[assetId];
  const isXau = assetId === 'xauusd';
  const pipScale = isXau ? 1 : 10000;
  const bandDeltaPrice = isXau ? cfg.threshold : cfg.threshold * 0.0001;

  // Compute dynamic historical Fair Value anchored gracefully across regimes:
  // For FX: FV(t) = rollingAnchorBase + yieldSpread(t) * 10 * beta * 0.0001
  // For XAU: structural regime anchor + TIPS & DXY sensitivity so FV tracks the 2020-2026 supercycle realistically
  const rawFv: number[] = bars.map((b, idx) => {
    if (idx === bars.length - 1) {
      return cfg.compute(currentDriver).fairValue;
    }
    if (!isXau) {
      const yieldSpread = b.d1 - b.d2;
      return currentDriver.base + yieldSpread * 10 * currentDriver.beta * 0.0001;
    }
    // For Gold across 2020-2026, central bank reserve accumulation shifted structural base upward while real yields + DXY drive swing deviations around trend
    const windowStart = Math.max(0, idx - 8);
    const slice = bars.slice(windowStart, idx + 1);
    const meanSpot = slice.reduce((s, p) => s + p.spot, 0) / slice.length;
    const meanTips = slice.reduce((s, p) => s + (p.d1 - p.d2), 0) / slice.length;
    const meanDxy = slice.reduce((s, p) => s + p.d3, 0) / slice.length;
    const realYield = b.d1 - b.d2;
    return (
      meanSpot +
      (realYield - meanTips) * currentDriver.beta * 0.55 -
      (b.d3 - meanDxy) * 16
    );
  });

  // EMA 20 & SMA 50 on Spot
  const k20 = 2 / (20 + 1);
  let emaVal = bars[0].spot;
  const ema20Arr: number[] = [];
  const sma50Arr: number[] = [];

  bars.forEach((b, idx) => {
    emaVal = idx === 0 ? b.spot : b.spot * k20 + emaVal * (1 - k20);
    ema20Arr.push(Number(emaVal.toFixed(cfg.decimals)));
    const sStart = Math.max(0, idx - 49);
    const sSlice = bars.slice(sStart, idx + 1);
    const sMean = sSlice.reduce((acc, p) => acc + p.spot, 0) / sSlice.length;
    sma50Arr.push(Number(sMean.toFixed(cfg.decimals)));
  });

  // Deviations, Z-Score (rolling 24 bars), Spread SMA20 + Bollinger (±1.5σ), Rolling Correlation (16 bars)
  const deviations = bars.map((b, idx) => (rawFv[idx] - b.spot) * pipScale);

  return bars.map((b, idx) => {
    const fv = Number(rawFv[idx].toFixed(cfg.decimals));
    const dev = Number(deviations[idx].toFixed(isXau ? 1 : 0));

    // Rolling Z-Score of mispricing gap
    const zStart = Math.max(0, idx - 23);
    const devWin = deviations.slice(zStart, idx + 1);
    const devMean = devWin.reduce((a, v) => a + v, 0) / devWin.length;
    const devVar =
      devWin.reduce((a, v) => a + (v - devMean) * (v - devMean), 0) /
      Math.max(1, devWin.length);
    const devStd = Math.max(isXau ? 12 : 18, Math.sqrt(devVar));
    const zScore = Number(((deviations[idx] - devMean) / devStd).toFixed(2));

    // Spread SMA 20 & ±1.5σ Bollinger
    const spStart = Math.max(0, idx - 19);
    const spWin = bars.slice(spStart, idx + 1).map((p) => p.primary);
    const spMean = spWin.reduce((a, v) => a + v, 0) / spWin.length;
    const spStd = Math.sqrt(
      spWin.reduce((a, v) => a + (v - spMean) * (v - spMean), 0) /
        Math.max(1, spWin.length)
    );
    const spreadSma20 = Number(spMean.toFixed(3));
    const spreadUpper = Number((spMean + 1.5 * spStd).toFixed(3));
    const spreadLower = Number((spMean - 1.5 * spStd).toFixed(3));
    const spreadDelta =
      idx === 0 ? 0 : Number((b.primary - bars[idx - 1].primary).toFixed(3));

    // Rolling Pearson Correlation r between Spot and Primary Spread (window = 16 bars)
    const cWinLen = Math.min(16, idx + 1);
    let rollingCorr = 0;
    if (cWinLen >= 5) {
      const cSlice = bars.slice(idx - cWinLen + 1, idx + 1);
      const xs = cSlice.map((p) => p.spot);
      const ys = cSlice.map((p) => p.primary);
      const mx = xs.reduce((a, v) => a + v, 0) / cWinLen;
      const my = ys.reduce((a, v) => a + v, 0) / cWinLen;
      let num = 0;
      let dx2 = 0;
      let dy2 = 0;
      for (let j = 0; j < cWinLen; j++) {
        const dx = xs[j] - mx;
        const dy = ys[j] - my;
        num += dx * dy;
        dx2 += dx * dx;
        dy2 += dy * dy;
      }
      const denom = Math.sqrt(dx2 * dy2);
      rollingCorr = denom > 1e-12 ? Number((num / denom).toFixed(2)) : 0;
    }

    const prevSpot = idx > 0 ? bars[idx - 1].spot : b.open;
    const changePct =
      prevSpot > 0 ? Number((((b.spot - prevSpot) / prevSpot) * 100).toFixed(2)) : 0;
    const barRange = Number(((b.high - b.low) * pipScale).toFixed(isXau ? 1 : 0));

    return {
      ...b,
      fairValue: fv,
      fvUpper: Number((fv + bandDeltaPrice).toFixed(cfg.decimals)),
      fvLower: Number((fv - bandDeltaPrice).toFixed(cfg.decimals)),
      deviation: dev,
      zScore,
      ema20: ema20Arr[idx],
      sma50: sma50Arr[idx],
      barRange,
      changePct,
      spreadSma20,
      spreadUpper,
      spreadLower,
      spreadDelta,
      rollingCorr,
    };
  });
}

export function computePearsonCorrelation(xs: number[], ys: number[]): number {
  const n = Math.min(xs.length, ys.length);
  if (n < 3) return 0;
  const mx = xs.reduce((a, v) => a + v, 0) / n;
  const my = ys.reduce((a, v) => a + v, 0) / n;
  let num = 0;
  let dx2 = 0;
  let dy2 = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    num += dx * dy;
    dx2 += dx * dx;
    dy2 += dy * dy;
  }
  const denom = Math.sqrt(dx2 * dy2);
  return denom > 1e-12 ? Number((num / denom).toFixed(2)) : 0;
}
