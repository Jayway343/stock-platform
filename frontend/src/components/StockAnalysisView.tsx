import { useState } from "react";
import type { StockData } from "../types/stock";
import { useStockAnalysis } from "../hooks/useStockAnalysis";
import { formatAmount, formatPct } from "../utils/format";
import CapitalFlowPanel from "./CapitalFlowPanel";
import FinancialMetrics from "./FinancialMetrics";
import StockSelector from "./StockSelector";

interface Props {
  stocks: StockData[];
}

export default function StockAnalysisView({ stocks }: Props) {
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const {
    financial,
    capitalFlowRealtime,
    capitalFlowDaily,
    loadingFinancial,
    loadingCapitalFlow,
  } = useStockAnalysis(selectedCode);

  const selected = stocks.find((s) => s.code === selectedCode);
  const up = selected && selected.change_pct >= 0;

  return (
    <div className="space-y-5">
      <StockSelector stocks={stocks} selectedCode={selectedCode} onSelect={setSelectedCode} />

      {!selected ? (
        <div className="text-center py-16 text-[13px] text-slate-500">
          请选择一只股票开始分析
        </div>
      ) : (
        <>
          {/* Stock overview */}
          <div className="bg-[#0f172a] border border-white/[0.06] rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-slate-200 font-semibold text-lg">{selected.name}</span>
                <span className="text-[12px] text-slate-500 font-mono">{selected.code}</span>
              </div>
              <div className="flex items-center gap-4 text-[12px] text-slate-500">
                <span>市值 {formatAmount(selected.market_cap)}</span>
                <span>PE {selected.pe > 0 ? selected.pe.toFixed(2) : "-"}</span>
                <span>换手 {selected.turnover > 0 ? selected.turnover.toFixed(2) + "%" : "-"}</span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold font-mono text-slate-100">
                {selected.price > 0 ? selected.price.toFixed(2) : "--"}
              </div>
              <div className={`text-sm font-mono font-semibold ${up ? "text-red-400" : "text-green-400"}`}>
                {formatPct(selected.change_pct)}
              </div>
            </div>
          </div>

          {/* Two-column analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Financial metrics */}
            <div className="bg-[#0f172a] border border-white/[0.06] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-4 rounded-full bg-gradient-to-b from-cyan-400 to-blue-500" />
                <h3 className="text-[13px] font-semibold text-slate-300 uppercase tracking-wider">财务分析</h3>
              </div>
              <FinancialMetrics data={financial} loading={loadingFinancial} />
            </div>

            {/* Capital flow */}
            <div className="bg-[#0f172a] border border-white/[0.06] rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-1 h-4 rounded-full bg-gradient-to-b from-cyan-400 to-blue-500" />
                <h3 className="text-[13px] font-semibold text-slate-300 uppercase tracking-wider">资金流向</h3>
              </div>
              <CapitalFlowPanel
                realtime={capitalFlowRealtime}
                daily={capitalFlowDaily}
                loading={loadingCapitalFlow}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
