import { useCallback, useState } from "react";
import type { StockData } from "../types/stock";

export interface StocksState {
  stocks: StockData[];
  updatedAt: number;
}

export function useStocks() {
  const [state, setState] = useState<StocksState>({ stocks: [], updatedAt: 0 });

  const handleTick = useCallback((data: any[], updatedAt: number) => {
    setState({ stocks: data as StockData[], updatedAt });
  }, []);

  return { ...state, handleTick };
}
