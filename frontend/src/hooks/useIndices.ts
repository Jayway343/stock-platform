import { useCallback, useEffect, useState } from "react";
import type { MarketIndex } from "../types/stock";

export function useIndices() {
  const [indices, setIndices] = useState<MarketIndex[]>([
    { code: "000001", name: "上证指数", price: 0, change_pct: 0, change_amt: 0, volume: 0, amount: 0, high: 0, low: 0, open: 0, prev_close: 0, market_cap: 0 },
    { code: "399001", name: "深证成指", price: 0, change_pct: 0, change_amt: 0, volume: 0, amount: 0, high: 0, low: 0, open: 0, prev_close: 0, market_cap: 0 },
    { code: "399006", name: "创业板指", price: 0, change_pct: 0, change_amt: 0, volume: 0, amount: 0, high: 0, low: 0, open: 0, prev_close: 0, market_cap: 0 },
  ]);

  const handleIndices = useCallback((data: any[], _updatedAt: number) => {
    setIndices((prev) => {
      const map = new Map(data.map((d: any) => [d.code, d as MarketIndex]));
      return prev.map((item) => map.get(item.code) || item);
    });
  }, []);

  useEffect(() => {
    fetch("/api/indices")
      .then((r) => r.json())
      .then((data) => {
        if (data.data && data.data.length > 0) {
          setIndices((prev) => {
            const map = new Map(data.data.map((d: any) => [d.code, d as MarketIndex]));
            return prev.map((item) => map.get(item.code) || item);
          });
        }
      })
      .catch(() => {});
  }, []);

  return { indices, handleIndices };
}
