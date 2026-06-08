import ReactECharts from "echarts-for-react";
import type { KlineData } from "../types/stock";

interface Props {
  data: KlineData[];
  changePct: number;
  height?: number;
}

export default function PriceChart({ data, changePct, height = 200 }: Props) {
  if (data.length === 0) return null;

  const dates = data.map((d) => d.date.slice(5));
  const ohlc = data.map((d) => [d.open, d.close, d.low, d.high]);
  const volumes = data.map((d) => d.volume);
  const upColor = changePct >= 0 ? "#ef4444" : "#22c55e";
  const downColor = changePct >= 0 ? "#22c55e" : "#ef4444";

  const option = {
    grid: [
      { left: "8%", right: "3%", top: "5%", height: "65%" },
      { left: "8%", right: "3%", top: "78%", height: "15%" },
    ],
    xAxis: [
      {
        type: "category",
        data: dates,
        gridIndex: 0,
        axisLine: { lineStyle: { color: "#1e293b" } },
        axisTick: { show: false },
        axisLabel: { color: "#475569", fontSize: 9, interval: Math.floor(dates.length / 4) },
      },
      {
        type: "category",
        data: dates,
        gridIndex: 1,
        axisLine: { lineStyle: { color: "#1e293b" } },
        axisTick: { show: false },
        axisLabel: { show: false },
      },
    ],
    yAxis: [
      {
        type: "value",
        gridIndex: 0,
        splitLine: { lineStyle: { color: "#1a2332" } },
        axisLabel: { color: "#475569", fontSize: 9 },
        scale: true,
      },
      {
        type: "value",
        gridIndex: 1,
        splitLine: { show: false },
        axisLabel: { color: "#475569", fontSize: 8, formatter: (v: number) => v >= 1e8 ? (v / 1e8).toFixed(1) + "亿" : (v / 1e4).toFixed(0) + "万" },
        scale: true,
      },
    ],
    series: [
      {
        name: "K线",
        type: "candlestick",
        data: ohlc,
        xAxisIndex: 0,
        yAxisIndex: 0,
        itemStyle: {
          color: upColor,
          color0: downColor,
          borderColor: upColor,
          borderColor0: downColor,
        },
        markPoint: {
          data: [
            {
              name: "最新",
              coord: [dates.length - 1, ohlc[ohlc.length - 1][1]],
              value: ohlc[ohlc.length - 1][1].toFixed(2),
              symbol: "pin",
              symbolSize: 28,
              itemStyle: { color: upColor },
              label: {
                show: true,
                fontSize: 9,
                color: "#fff",
                fontWeight: "bold",
                formatter: "{c}",
              },
            },
          ],
        },
      },
      {
        name: "MA5",
        type: "line",
        data: data.map((d) => d.ma5),
        xAxisIndex: 0,
        yAxisIndex: 0,
        smooth: true,
        showSymbol: false,
        lineStyle: { color: "#f59e0b", width: 1, type: "solid" },
      },
      {
        name: "MA10",
        type: "line",
        data: data.map((d) => d.ma10),
        xAxisIndex: 0,
        yAxisIndex: 0,
        smooth: true,
        showSymbol: false,
        lineStyle: { color: "#3b82f6", width: 1, type: "solid" },
      },
      {
        name: "MA20",
        type: "line",
        data: data.map((d) => d.ma20),
        xAxisIndex: 0,
        yAxisIndex: 0,
        smooth: true,
        showSymbol: false,
        lineStyle: { color: "#8b5cf6", width: 1, type: "solid" },
      },
      {
        name: "成交量",
        type: "bar",
        data: volumes.map((v, i) => {
          const close = data[i].close;
          const open = data[i].open;
          const color = close >= open ? upColor : downColor;
          return { value: v, itemStyle: { color: color + "60" } };
        }),
        xAxisIndex: 1,
        yAxisIndex: 1,
      },
    ],
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "cross" },
      backgroundColor: "#1e293b",
      borderColor: "#334155",
      textStyle: { color: "#e2e8f0", fontSize: 11 },
      formatter: (params: any[]) => {
        const k = params.find((p: any) => p.seriesName === "K线");
        const v = params.find((p: any) => p.seriesName === "成交量");
        if (!k) return "";
        const d = k.data;
        return `${k.name}<br/>
          开: ${d[1]}<br/>
          收: ${d[2]}<br/>
          高: ${d[3]}<br/>
          低: ${d[4]}${v ? `<br/>量: ${(v.data.value / 1e4).toFixed(0)}万` : ""}`;
      },
    },
  };

  return (
    <ReactECharts
      option={option}
      style={{ height, width: "100%" }}
      opts={{ renderer: "svg" }}
    />
  );
}
