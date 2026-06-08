import type { MarketIndex } from "../types/stock";

interface Props {
  indices: MarketIndex[];
}

export default function MarketIndices({ indices }: Props) {
  if (indices.length === 0) return null;

  return (
    <div className="grid grid-cols-3 gap-3 mb-5">
      {indices.map((idx) => {
        const up = idx.change_pct >= 0;
        const color = up ? "text-red-400" : "text-green-400";
        const bg = up ? "bg-red-500/5" : "bg-green-500/5";
        const border = up ? "border-red-500/15" : "border-green-500/15";

        return (
          <div
            key={idx.code}
            className={`${bg} ${border} border rounded-xl p-4 backdrop-blur-sm transition-all duration-300 hover:scale-[1.02]`}
          >
            <div className="text-[11px] font-medium text-slate-400 mb-1.5">{idx.name}</div>
            <div className={`text-xl font-bold tabular-nums font-mono ${idx.price > 0 ? "text-slate-100" : "text-slate-600"}`}>
              {idx.price > 0 ? idx.price.toFixed(2) : "--.--"}
            </div>
            <div className="flex items-center gap-3 mt-1.5">
              <span className={`text-[13px] font-mono tabular-nums font-semibold ${color}`}>
                {idx.change_pct !== 0 ? (up ? "+" : "") + idx.change_pct.toFixed(2) + "%" : "--"}
              </span>
              <span className={`text-[12px] font-mono tabular-nums ${color}`}>
                {idx.change_amt !== 0 ? (up ? "+" : "") + idx.change_amt.toFixed(2) : "--"}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
