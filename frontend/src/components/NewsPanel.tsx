import { useMemo, useState } from "react";
import type { NewsItem } from "../types/stock";
import { relativeTime } from "../utils/format";
import SentimentBadge from "./SentimentBadge";

interface Props {
  news: NewsItem[];
  loading: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
}

type FilterType = "all" | "bullish" | "bearish" | "neutral";

const filters: { key: FilterType; label: string }[] = [
  { key: "all", label: "全部" },
  { key: "bullish", label: "利好" },
  { key: "bearish", label: "利空" },
  { key: "neutral", label: "中性" },
];

export default function NewsPanel({ news, loading, hasMore, onLoadMore }: Props) {
  const [filter, setFilter] = useState<FilterType>("all");

  const filtered = useMemo(() => {
    if (filter === "all") return news;
    return news.filter((n) => n.sentiment === filter);
  }, [news, filter]);

  const counts = useMemo(() => {
    const bullish = news.filter((n) => n.sentiment === "bullish").length;
    const bearish = news.filter((n) => n.sentiment === "bearish").length;
    const neutral = news.filter((n) => n.sentiment === "neutral").length;
    return { bullish, bearish, neutral };
  }, [news]);

  if (loading && news.length === 0) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="skeleton h-20 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div>
      {/* Filter tabs */}
      <div className="flex gap-2 mb-4">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors ${
              filter === f.key
                ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/20"
                : "bg-white/[0.03] text-slate-400 border border-white/[0.05] hover:bg-white/[0.06]"
            }`}
          >
            {f.label}
            {f.key !== "all" && (
              <span className="ml-1 text-[10px] opacity-60">
                {f.key === "bullish" ? counts.bullish : f.key === "bearish" ? counts.bearish : counts.neutral}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* News list */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-[13px] text-slate-500">
          暂无相关新闻
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <a
              key={item.id}
              href={item.url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="block bg-[#0f172a] border border-white/[0.06] rounded-xl p-4 hover:border-white/[0.12] hover:bg-[#111d34] transition-all"
            >
              <div className="flex items-start justify-between gap-3 mb-1.5">
                <h3 className="text-[14px] text-slate-200 font-medium leading-relaxed flex-1">
                  {item.title}
                </h3>
                <SentimentBadge sentiment={item.sentiment} reason={item.sentiment_reason} />
              </div>
              {item.summary && item.summary !== item.title && (
                <p className="text-[12px] text-slate-500 leading-relaxed mb-2 line-clamp-2">
                  {item.summary}
                </p>
              )}
              <div className="flex items-center gap-3 text-[11px] text-slate-600">
                <span>{item.source}</span>
                <span>{relativeTime(item.publish_time)}</span>
              </div>
            </a>
          ))}

          {hasMore && (
            <button
              onClick={onLoadMore}
              className="w-full py-3 text-[13px] text-slate-500 hover:text-slate-300 bg-white/[0.02] hover:bg-white/[0.04] rounded-xl transition-colors"
            >
              {loading ? "加载中..." : "加载更多"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
