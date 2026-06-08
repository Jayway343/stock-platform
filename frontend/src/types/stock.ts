export interface StockData {
  code: string;
  name: string;
  price: number;
  change_pct: number;
  change_amt: number;
  volume: number;
  amount: number;
  amplitude: number;
  turnover: number;
  pe: number;
  volume_ratio: number;
  high: number;
  low: number;
  open: number;
  prev_close: number;
  market_cap: number;
  outside_turnover: number;
  inside_turnover: number;
  eps: number;
  bvps: number;
}

export interface KlineData {
  date: string;
  open: number;
  close: number;
  high: number;
  low: number;
  volume: number;
  amount: number;
  ma5: number | null;
  ma10: number | null;
  ma20: number | null;
}

export interface MarketIndex {
  code: string;
  name: string;
  price: number;
  change_pct: number;
  change_amt: number;
  volume: number;
  amount: number;
  high: number;
  low: number;
  open: number;
  prev_close: number;
  market_cap: number;
}

export interface FinancialReport {
  date: string;
  eps: number;
  roe: number;
  revenue: number;
  net_profit: number;
  revenue_growth: number;
  profit_growth: number;
  gross_margin: number;
  bps: number;
}

export interface CapitalFlowRealtime {
  main_force_net: number;
  super_large_net: number;
  large_net: number;
  medium_net: number;
  small_net: number;
  main_force_pct: number;
  super_large_pct: number;
  large_pct: number;
  medium_pct: number;
  small_pct: number;
}

export interface CapitalFlowDaily {
  date: string;
  main_force: number;
  large: number;
  medium: number;
  small: number;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  source: string;
  publish_time: string;
  url: string;
  sentiment: "bullish" | "bearish" | "neutral";
  sentiment_reason: string;
}

export interface WsMessage {
  type: "snapshot" | "tick" | "indices";
  data: StockData[] | MarketIndex[];
  updated_at: number;
}

export type ViewType = "market" | "analysis" | "news";
