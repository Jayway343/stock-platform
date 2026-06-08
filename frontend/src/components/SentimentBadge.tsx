interface Props {
  sentiment: "bullish" | "bearish" | "neutral";
  reason?: string;
}

const config = {
  bullish: { label: "利好", bg: "bg-red-500/15", text: "text-red-400", border: "border-red-500/20" },
  bearish: { label: "利空", bg: "bg-green-500/15", text: "text-green-400", border: "border-green-500/20" },
  neutral: { label: "中性", bg: "bg-slate-500/10", text: "text-slate-400", border: "border-slate-500/20" },
};

export default function SentimentBadge({ sentiment, reason }: Props) {
  const c = config[sentiment];
  return (
    <span
      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium ${c.bg} ${c.text} ${c.border} border`}
      title={reason}
    >
      {c.label}
    </span>
  );
}
