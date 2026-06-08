import { useState } from "react";
import type { StockData } from "../types/stock";

interface Props {
  stocks: StockData[];
  selectedCode: string | null;
  onSelect: (code: string) => void;
}

export default function StockSelector({ stocks, selectedCode, onSelect }: Props) {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);

  const filtered = stocks.filter(
    (s) =>
      s.code.includes(search) ||
      s.name.includes(search)
  );

  const selected = stocks.find((s) => s.code === selectedCode);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between bg-[#0f172a] border border-white/[0.08] rounded-xl px-4 py-3 hover:border-white/[0.15] transition-colors"
      >
        {selected ? (
          <div className="flex items-center gap-3">
            <span className="text-slate-200 font-medium">{selected.name}</span>
            <span className="text-[11px] text-slate-500 font-mono">{selected.code}</span>
            <span className={`text-[13px] font-mono ${selected.change_pct >= 0 ? "text-red-400" : "text-green-400"}`}>
              {selected.price > 0 ? selected.price.toFixed(2) : "--"}
            </span>
          </div>
        ) : (
          <span className="text-slate-500">请选择股票...</span>
        )}
        <svg className={`w-4 h-4 text-slate-500 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="absolute z-30 top-full left-0 right-0 mt-1 bg-[#0f172a] border border-white/[0.1] rounded-xl shadow-2xl shadow-black/40 max-h-64 overflow-hidden">
          <div className="p-2 border-b border-white/[0.06]">
            <input
              type="text"
              placeholder="搜索代码或名称..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#0a0e17] border border-white/[0.06] rounded-lg px-3 py-1.5 text-[13px] text-slate-200 placeholder-slate-600 outline-none focus:border-cyan-500/30"
            />
          </div>
          <div className="overflow-y-auto max-h-48">
            {filtered.map((s) => (
              <button
                key={s.code}
                onClick={() => {
                  onSelect(s.code);
                  setOpen(false);
                  setSearch("");
                }}
                className={`w-full flex items-center justify-between px-4 py-2.5 hover:bg-white/[0.04] transition-colors text-left ${
                  s.code === selectedCode ? "bg-cyan-500/10" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-slate-300 text-[13px]">{s.name}</span>
                  <span className="text-[11px] text-slate-500 font-mono">{s.code}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[13px] text-slate-300 font-mono">{s.price > 0 ? s.price.toFixed(2) : "--"}</span>
                  <span className={`text-[12px] font-mono ${s.change_pct >= 0 ? "text-red-400" : "text-green-400"}`}>
                    {s.change_pct !== 0 ? (s.change_pct >= 0 ? "+" : "") + s.change_pct.toFixed(2) + "%" : "--"}
                  </span>
                </div>
              </button>
            ))}
            {filtered.length === 0 && (
              <div className="px-4 py-6 text-center text-[13px] text-slate-600">无匹配结果</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
