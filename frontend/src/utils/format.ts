export function formatAmount(num: number): string {
  if (num === 0 || num === undefined || num === null) return "-";
  const abs = Math.abs(num);
  const sign = num < 0 ? "-" : "";
  if (abs >= 1e12) return sign + (abs / 1e12).toFixed(2) + "万亿";
  if (abs >= 1e8) return sign + (abs / 1e8).toFixed(2) + "亿";
  if (abs >= 1e4) return sign + (abs / 1e4).toFixed(0) + "万";
  return sign + abs.toFixed(2);
}

export function formatPct(num: number): string {
  if (num === 0) return "-";
  return (num >= 0 ? "+" : "") + num.toFixed(2) + "%";
}

export function formatPrice(num: number): string {
  if (num === 0) return "-";
  return num.toFixed(2);
}

export function formatVolume(num: number): string {
  if (num === 0) return "-";
  if (num >= 1e8) return (num / 1e8).toFixed(2) + "亿";
  if (num >= 1e4) return (num / 1e4).toFixed(0) + "万";
  return num.toFixed(0);
}

export function formatCap(num: number): string {
  if (num === 0) return "-";
  if (num >= 1e12) return (num / 1e12).toFixed(2) + "万亿";
  if (num >= 1e8) return (num / 1e8).toFixed(2) + "亿";
  return num.toFixed(0);
}

export function relativeTime(isoStr: string): string {
  if (!isoStr) return "";
  const diff = Date.now() - new Date(isoStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "刚刚";
  if (mins < 60) return `${mins}分钟前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}小时前`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}天前`;
  return new Date(isoStr).toLocaleDateString("zh-CN");
}

export function calcMA(data: number[], period: number): (number | null)[] {
  return data.map((_, i) => {
    if (i < period - 1) return null;
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) sum += data[j];
    return sum / period;
  });
}
