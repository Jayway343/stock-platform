import type { MarketIndex, ViewType } from "../types/stock";

interface Props {
  connected: boolean;
  updatedAt: number;
  activeView: ViewType;
  onViewChange: (view: ViewType) => void;
  indices: MarketIndex[];
}

const tabs: { key: ViewType; label: string }[] = [
  { key: "market", label: "市场总览" },
  { key: "analysis", label: "个股分析" },
  { key: "news", label: "财经资讯" },
];

export default function Header({ connected, updatedAt, activeView, onViewChange, indices }: Props) {
  const timeStr =
    updatedAt > 0
      ? new Date(updatedAt * 1000).toLocaleTimeString("zh-CN", { hour12: false })
      : "--:--:--";

  return (
    <header className="sticky top-0 z-20 border-b border-white/[0.06] bg-[#0f172a]/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="max-w-7xl mx-auto px-4 md:px-6">
        {/* Top row */}
        <div className="py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-cyan-500/20">
              AI
            </div>
            <div>
              <h1 className="text-base md:text-lg font-semibold text-white tracking-tight leading-tight">
                A股科技板块监控
              </h1>
              <p className="text-[11px] text-slate-500 leading-tight">人工智能 · 大数据</p>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500">
              <span>数据刷新</span>
              <span className="text-slate-300 font-mono tabular-nums">{timeStr}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span
                  className={`absolute inset-0 rounded-full ${
                    connected ? "bg-emerald-400" : "bg-rose-400"
                  } ${connected ? "animate-pulse" : ""}`}
                />
                {connected && (
                  <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-75" />
                )}
              </span>
              <span className={`text-xs font-medium ${connected ? "text-emerald-400" : "text-rose-400"}`}>
                {connected ? "实时" : "重连中"}
              </span>
            </div>
          </div>
        </div>

        {/* Index ticker */}
        <div className="pb-2 flex gap-4 overflow-x-auto text-xs scrollbar-none">
          {indices.map((idx) => {
            const up = idx.change_pct >= 0;
            const color = up ? "text-red-400" : "text-green-400";
            return (
              <div key={idx.code} className="flex items-center gap-1.5 shrink-0">
                <span className="text-slate-500 whitespace-nowrap">{idx.name}</span>
                <span className={`font-mono tabular-nums ${idx.price > 0 ? "text-slate-200" : "text-slate-600"}`}>
                  {idx.price > 0 ? idx.price.toFixed(2) : "--.--"}
                </span>
                <span className={`font-mono tabular-nums ${color}`}>
                  {idx.change_pct !== 0 ? (up ? "+" : "") + idx.change_pct.toFixed(2) + "%" : "--"}
                </span>
              </div>
            );
          })}
        </div>

        {/* Nav tabs */}
        <nav className="flex gap-1 -mb-px">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => onViewChange(tab.key)}
              className={`px-4 py-2 text-[13px] font-medium transition-colors border-b-2 -mb-[1px] ${
                activeView === tab.key
                  ? "text-cyan-400 border-cyan-400"
                  : "text-slate-500 border-transparent hover:text-slate-300 hover:border-slate-600"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
