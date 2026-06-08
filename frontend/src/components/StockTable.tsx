import { useCallback, useEffect, useRef, useState } from "react";
import type { KlineData, StockData } from "../types/stock";
import { formatCap, formatVolume } from "../utils/format";
import PriceChart from "./PriceChart";

interface Props {
  stocks: StockData[];
}

function fmt(num: number, decimals = 2): string {
  if (num === 0) return "-";
  return num.toFixed(decimals);
}

function PriceCell({ price, prevPrice }: { price: number; prevPrice: number }) {
  const [flash, setFlash] = useState<"up" | "down" | null>(null);
  const prevRef = useRef(prevPrice);

  useEffect(() => {
    if (prevRef.current > 0 && price !== prevRef.current) {
      setFlash(price > prevRef.current ? "up" : "down");
      const timer = setTimeout(() => setFlash(null), 800);
      prevRef.current = price;
      return () => clearTimeout(timer);
    }
    prevRef.current = price;
  }, [price]);

  const flashClass = flash === "up" ? "flash-up" : flash === "down" ? "flash-down" : "";

  return (
    <td className={`py-3 px-3 text-right font-mono font-semibold tabular-nums text-[15px] ${flashClass} ${
      price === 0 ? "text-slate-500" : "text-slate-100"
    }`}>
      {price === 0 ? "-" : price.toFixed(2)}
    </td>
  );
}

export default function StockTable({ stocks }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [klineCache, setKlineCache] = useState<Record<string, KlineData[]>>({});
  const [loadingKline, setLoadingKline] = useState(false);
  const [sortKey, setSortKey] = useState<"change_pct" | "volume" | "turnover" | "pe" | "volume_ratio">("change_pct");
  const prevPrices = useRef<Record<string, number>>({});

  const fetchKline = useCallback(
    async (code: string) => {
      if (klineCache[code]) return;
      setLoadingKline(true);
      try {
        const resp = await fetch(`/api/stock/${code}`);
        const data = await resp.json();
        setKlineCache((prev) => ({ ...prev, [code]: data.kline || [] }));
      } catch {
        // ignore
      } finally {
        setLoadingKline(false);
      }
    },
    [klineCache]
  );

  const toggleExpand = (code: string) => {
    if (expanded === code) {
      setExpanded(null);
    } else {
      setExpanded(code);
      fetchKline(code);
    }
  };

  const sorted = [...stocks].sort((a, b) => {
    switch (sortKey) {
      case "volume":
        return b.volume - a.volume;
      case "turnover":
        return b.turnover - a.turnover;
      case "pe":
        return a.pe - b.pe;
      case "volume_ratio":
        return b.volume_ratio - a.volume_ratio;
      default:
        return Math.abs(b.change_pct) - Math.abs(a.change_pct);
    }
  });

  const sortHeaders = [
    { key: "change_pct" as const, label: "涨跌幅", always: true, colClass: "" },
    { key: "volume_ratio" as const, label: "量比", always: false, colClass: "hidden md:table-cell" },
    { key: "volume" as const, label: "成交量", always: false, colClass: "hidden lg:table-cell" },
    { key: "turnover" as const, label: "换手率", always: false, colClass: "hidden lg:table-cell" },
    { key: "pe" as const, label: "市盈率", always: false, colClass: "hidden xl:table-cell" },
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-slate-900/80">
            <th className="text-left py-3.5 px-4 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              代码
            </th>
            <th className="text-left py-3.5 px-4 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              名称
            </th>
            <th className="text-right py-3.5 px-4 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
              最新价
            </th>
            {sortHeaders.map((h) => (
              <th
                key={h.key}
                className={`text-right py-3.5 px-4 text-[11px] font-semibold uppercase tracking-wider cursor-pointer select-none transition-colors hover:text-white ${
                  sortKey === h.key ? "text-cyan-400" : "text-slate-400"
                } ${h.colClass}`}
                onClick={() => setSortKey(h.key)}
              >
                <span className="inline-flex items-center gap-1">
                  {h.label}
                  {sortKey === h.key && <span className="text-[9px]">▼</span>}
                </span>
              </th>
            ))}
            <th className="text-right py-3.5 px-4 text-[11px] font-semibold text-slate-400 uppercase tracking-wider hidden lg:table-cell">
              外盘/内盘
            </th>
            <th className="text-right py-3.5 px-4 text-[11px] font-semibold text-slate-400 uppercase tracking-wider hidden xl:table-cell">
              总市值
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.04]">
          {sorted.map((stock) => {
            const up = stock.change_pct >= 0;
            const upColor = up ? "text-red-400" : "text-green-400";
            const upBg = up ? "bg-red-500/10" : "bg-green-500/10";
            const isExpanded = expanded === stock.code;
            const kline = klineCache[stock.code];
            const noData = stock.prev_close === 0;
            const prevPrice = prevPrices.current[stock.code] || stock.price;
            prevPrices.current[stock.code] = stock.price;
            const outIn = stock.outside_turnover > 0 && stock.inside_turnover > 0
              ? `${formatVolume(stock.outside_turnover)} / ${formatVolume(stock.inside_turnover)}`
              : "-";

            return (
              <tbody key={stock.code}>
                <tr
                  onClick={() => toggleExpand(stock.code)}
                  className={`cursor-pointer transition-all duration-150 hover:bg-white/[0.04] ${
                    isExpanded ? "bg-white/[0.03] ring-1 ring-inset ring-white/[0.06]" : ""
                  }`}
                >
                  <td className="py-3 px-4">
                    <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                      {stock.code}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-medium text-slate-200 text-[14px]">
                      {stock.name}
                    </span>
                  </td>
                  <PriceCell price={stock.price} prevPrice={prevPrice} />
                  <td className={`py-3 px-4 text-right`}>
                    <div className="flex items-center justify-end gap-2">
                      <div className="w-12 h-1.5 rounded-full bg-white/[0.06] overflow-hidden hidden sm:block">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${up ? "bg-red-500/60" : "bg-green-500/60"}`}
                          style={{ width: `${Math.min(Math.abs(stock.change_pct) * 6, 100)}%` }}
                        />
                      </div>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-md font-mono font-semibold text-[13px] tabular-nums ${upColor} ${upBg}`}>
                        {noData ? "-" : (up ? "+" : "") + stock.change_pct.toFixed(2) + "%"}
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[13px] hidden md:table-cell">
                    {stock.volume_ratio > 0 ? (
                      <span className={stock.volume_ratio >= 1 ? "text-amber-400" : "text-slate-500"}>
                        {stock.volume_ratio.toFixed(2)}
                      </span>
                    ) : "-"}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[13px] text-slate-400 hidden lg:table-cell">
                    {formatVolume(stock.volume)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[13px] text-slate-400 hidden lg:table-cell">
                    {stock.turnover > 0 ? fmt(stock.turnover) + "%" : "-"}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[13px] text-slate-400 hidden xl:table-cell">
                    {stock.pe > 0 ? fmt(stock.pe) : "-"}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[11px] text-slate-500 hidden lg:table-cell">
                    {outIn}
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums text-[13px] text-slate-400 hidden xl:table-cell">
                    {formatCap(stock.market_cap)}
                  </td>
                </tr>
                {isExpanded && (
                  <tr className="bg-[#0f1520]/80">
                    <td colSpan={12} className="px-4 py-4">
                      <div className="flex flex-col gap-3">
                        <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-[12px]">
                          <span className="text-slate-500">
                            今开 <span className="text-slate-200 ml-1 font-mono">{stock.open > 0 ? stock.open.toFixed(2) : "-"}</span>
                          </span>
                          <span className="text-slate-500">
                            最高 <span className="text-red-400 ml-1 font-mono">{stock.high > 0 ? stock.high.toFixed(2) : "-"}</span>
                          </span>
                          <span className="text-slate-500">
                            最低 <span className="text-green-400 ml-1 font-mono">{stock.low > 0 ? stock.low.toFixed(2) : "-"}</span>
                          </span>
                          <span className="text-slate-500">
                            昨收 <span className="text-slate-300 ml-1 font-mono">{stock.prev_close > 0 ? stock.prev_close.toFixed(2) : "-"}</span>
                          </span>
                          <span className="text-slate-500">
                            成交额 <span className="text-slate-300 ml-1 font-mono">{formatVolume(stock.amount)}</span>
                          </span>
                          <span className="text-slate-500">
                            振幅 <span className="text-slate-300 ml-1 font-mono">{stock.amplitude > 0 ? fmt(stock.amplitude) + "%" : "-"}</span>
                          </span>
                          <span className="text-slate-500">
                            量比 <span className="text-slate-300 ml-1 font-mono">{stock.volume_ratio > 0 ? stock.volume_ratio.toFixed(2) : "-"}</span>
                          </span>
                        </div>
                        {loadingKline && !kline && (
                          <div className="flex items-center gap-2 text-[12px] text-slate-500 py-6 justify-center">
                            <div className="w-4 h-4 border-2 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin" />
                            加载K线...
                          </div>
                        )}
                        {kline && kline.length > 0 && (
                          <div className="bg-[#0a0f17]/60 rounded-lg p-2">
                            <PriceChart data={kline} changePct={stock.change_pct} />
                          </div>
                        )}
                        {kline && kline.length === 0 && (
                          <div className="text-[12px] text-slate-600 py-6 text-center">暂无K线数据</div>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
