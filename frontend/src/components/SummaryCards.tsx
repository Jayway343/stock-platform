import { useMemo } from "react";
import type { StockData } from "../types/stock";
import { formatVolume, formatAmount } from "../utils/format";

interface Props {
  stocks: StockData[];
}

export default function SummaryCards({ stocks }: Props) {
  const stats = useMemo(() => {
    const up = stocks.filter((s) => s.change_pct > 0);
    const down = stocks.filter((s) => s.change_pct < 0);
    const flat = stocks.filter((s) => s.change_pct === 0 && s.price > 0);
    const avgChange =
      stocks.length > 0
        ? stocks.reduce((sum, s) => sum + s.change_pct, 0) / stocks.length
        : 0;
    const totalAmount = stocks.reduce((sum, s) => sum + s.amount, 0);
    const totalVolume = stocks.reduce((sum, s) => sum + s.volume, 0);
    const topGainer = [...stocks].sort((a, b) => b.change_pct - a.change_pct)[0];
    const topLoser = [...stocks].sort((a, b) => a.change_pct - b.change_pct)[0];

    return { up, down, flat, avgChange, totalAmount, totalVolume, topGainer, topLoser };
  }, [stocks]);

  const cards = [
    {
      label: "上涨",
      value: stats.up.length,
      sub: `${stats.up.length} 只`,
      color: "text-red-400",
      bg: "bg-red-500/10",
      border: "border-red-500/20",
    },
    {
      label: "下跌",
      value: stats.down.length,
      sub: `${stats.down.length} 只`,
      color: "text-green-400",
      bg: "bg-green-500/10",
      border: "border-green-500/20",
    },
    {
      label: "涨跌比",
      value: `${stats.up.length}/${stats.down.length}/${stats.flat.length}`,
      sub: "涨/跌/平",
      color: "text-slate-200",
      bg: "bg-slate-500/10",
      border: "border-slate-500/20",
    },
    {
      label: "平均涨跌",
      value: `${stats.avgChange >= 0 ? "+" : ""}${stats.avgChange.toFixed(2)}%`,
      sub: stats.topGainer ? `${stats.topGainer.name} 领涨` : "板块均值",
      color: stats.avgChange >= 0 ? "text-red-400" : "text-green-400",
      bg: stats.avgChange >= 0 ? "bg-red-500/10" : "bg-green-500/10",
      border: stats.avgChange >= 0 ? "border-red-500/20" : "border-green-500/20",
    },
    {
      label: "成交额",
      value: formatAmount(stats.totalAmount),
      sub: "板块总成交",
      color: "text-slate-300",
      bg: "bg-slate-500/10",
      border: "border-slate-500/20",
    },
    {
      label: "成交量",
      value: formatVolume(stats.totalVolume),
      sub: "板块总成交",
      color: "text-slate-300",
      bg: "bg-slate-500/10",
      border: "border-slate-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-5">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`${card.bg} ${card.border} border rounded-xl p-3.5 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02]`}
        >
          <div className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mb-1.5">
            {card.label}
          </div>
          <div className={`text-lg font-bold tabular-nums ${card.color}`}>
            {card.value}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 truncate">{card.sub}</div>
        </div>
      ))}
    </div>
  );
}
