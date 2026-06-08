import ReactECharts from "echarts-for-react";
import type { CapitalFlowDaily, CapitalFlowRealtime } from "../types/stock";
import { formatAmount } from "../utils/format";

interface Props {
  realtime: CapitalFlowRealtime | null;
  daily: CapitalFlowDaily[];
  loading: boolean;
}

export default function CapitalFlowPanel({ realtime, daily, loading }: Props) {
  if (loading) {
    return (
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-16 rounded-lg" />
          ))}
        </div>
        <div className="skeleton h-40 rounded-lg" />
      </div>
    );
  }

  if (!realtime) {
    return (
      <div className="text-center py-10 text-[13px] text-slate-500">
        暂无资金流向数据
      </div>
    );
  }

  const flowItems = [
    { label: "主力净流入", value: realtime.main_force_net, pct: realtime.main_force_pct, emphasis: true },
    { label: "超大单", value: realtime.super_large_net, pct: realtime.super_large_pct },
    { label: "大单", value: realtime.large_net, pct: realtime.large_pct },
    { label: "中单", value: realtime.medium_net, pct: realtime.medium_pct },
    { label: "小单", value: realtime.small_net, pct: realtime.small_pct },
  ];

  const chartOption = daily.length > 0 ? {
    grid: { top: 10, right: 10, bottom: 25, left: 50 },
    xAxis: {
      type: "category",
      data: daily.map((d) => d.date.slice(5)),
      axisLine: { lineStyle: { color: "#1e293b" } },
      axisTick: { show: false },
      axisLabel: { color: "#475569", fontSize: 9, interval: Math.floor(daily.length / 5) },
    },
    yAxis: {
      type: "value",
      splitLine: { lineStyle: { color: "#1a2332" } },
      axisLabel: { color: "#475569", fontSize: 9, formatter: (v: number) => (v / 1e8).toFixed(1) + "亿" },
    },
    series: [
      {
        type: "bar",
        data: daily.map((d) => ({
          value: d.main_force,
          itemStyle: { color: d.main_force >= 0 ? "#ef444480" : "#22c55e80" },
        })),
        barWidth: "60%",
      },
    ],
    tooltip: {
      trigger: "axis",
      backgroundColor: "#1e293b",
      borderColor: "#334155",
      textStyle: { color: "#e2e8f0", fontSize: 11 },
      formatter: (params: any[]) => {
        const p = params[0];
        return `${p.name}<br/>主力净流入: <span style="color:${p.data.value >= 0 ? '#ef4444' : '#22c55e'}">${formatAmount(p.data.value)}</span>`;
      },
    },
  } : null;

  return (
    <div className="space-y-3">
      {/* Realtime flow cards */}
      <div className="grid grid-cols-3 gap-2">
        {flowItems.slice(0, 3).map((item) => (
          <div
            key={item.label}
            className={`rounded-lg p-3 ${item.emphasis ? "bg-white/[0.04] border border-white/[0.06]" : "bg-white/[0.02]"}`}
          >
            <div className="text-[10px] text-slate-500 mb-1">{item.label}</div>
            <div className={`text-[13px] font-mono font-semibold ${item.value >= 0 ? "text-red-400" : "text-green-400"}`}>
              {formatAmount(item.value)}
            </div>
            <div className={`text-[11px] font-mono ${item.pct >= 0 ? "text-red-400/60" : "text-green-400/60"}`}>
              {item.pct !== 0 ? (item.pct >= 0 ? "+" : "") + item.pct.toFixed(2) + "%" : ""}
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {flowItems.slice(3).map((item) => (
          <div key={item.label} className="rounded-lg p-3 bg-white/[0.02]">
            <div className="text-[10px] text-slate-500 mb-1">{item.label}</div>
            <div className={`text-[13px] font-mono font-semibold ${item.value >= 0 ? "text-red-400" : "text-green-400"}`}>
              {formatAmount(item.value)}
            </div>
          </div>
        ))}
      </div>

      {/* Historical flow chart */}
      {chartOption && (
        <div className="bg-[#0a0f17]/60 rounded-lg p-2">
          <div className="text-[11px] text-slate-500 px-2 pt-1 mb-1">近30日主力资金流向</div>
          <ReactECharts option={chartOption} style={{ height: 160, width: "100%" }} opts={{ renderer: "svg" }} />
        </div>
      )}
    </div>
  );
}
