import type { FinancialReport } from "../types/stock";
import { formatAmount, formatPct } from "../utils/format";

interface Props {
  data: FinancialReport[] | null;
  loading: boolean;
}

export default function FinancialMetrics({ data, loading }: Props) {
  if (loading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-10 w-full" />
        ))}
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="text-center py-10 text-[13px] text-slate-500">
        暂无财务数据
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-[12px]">
        <thead>
          <tr className="border-b border-white/[0.06]">
            <th className="text-left py-2.5 px-2 text-[11px] font-medium text-slate-500 uppercase">报告期</th>
            <th className="text-right py-2.5 px-2 text-[11px] font-medium text-slate-500 uppercase">ROE(%)</th>
            <th className="text-right py-2.5 px-2 text-[11px] font-medium text-slate-500 uppercase">净利润</th>
            <th className="text-right py-2.5 px-2 text-[11px] font-medium text-slate-500 uppercase">营收</th>
            <th className="text-right py-2.5 px-2 text-[11px] font-medium text-slate-500 uppercase">净利同比</th>
            <th className="text-right py-2.5 px-2 text-[11px] font-medium text-slate-500 uppercase">营收同比</th>
            <th className="text-right py-2.5 px-2 text-[11px] font-medium text-slate-500 uppercase">毛利率</th>
            <th className="text-right py-2.5 px-2 text-[11px] font-medium text-slate-500 uppercase">EPS</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.04]">
          {data.map((r, i) => (
            <tr key={r.date} className="hover:bg-white/[0.02]">
              <td className="py-2.5 px-2 text-slate-400 font-mono">{r.date.slice(0, 7)}</td>
              <td className="py-2.5 px-2 text-right font-mono text-slate-200">
                {r.roe > 0 ? r.roe.toFixed(2) : "-"}
              </td>
              <td className="py-2.5 px-2 text-right font-mono text-slate-200">
                {r.net_profit !== 0 ? formatAmount(r.net_profit) : "-"}
              </td>
              <td className="py-2.5 px-2 text-right font-mono text-slate-200">
                {r.revenue !== 0 ? formatAmount(r.revenue) : "-"}
              </td>
              <td className={`py-2.5 px-2 text-right font-mono ${r.profit_growth >= 0 ? "text-red-400" : "text-green-400"}`}>
                {formatPct(r.profit_growth)}
              </td>
              <td className={`py-2.5 px-2 text-right font-mono ${r.revenue_growth >= 0 ? "text-red-400" : "text-green-400"}`}>
                {formatPct(r.revenue_growth)}
              </td>
              <td className="py-2.5 px-2 text-right font-mono text-slate-200">
                {r.gross_margin > 0 ? r.gross_margin.toFixed(2) + "%" : "-"}
              </td>
              <td className="py-2.5 px-2 text-right font-mono text-slate-200">
                {r.eps > 0 ? r.eps.toFixed(2) : "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
