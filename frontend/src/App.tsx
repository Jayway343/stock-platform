import { useState } from "react";
import Header from "./components/Header";
import MarketIndices from "./components/MarketIndices";
import NewsPanel from "./components/NewsPanel";
import StockAnalysisView from "./components/StockAnalysisView";
import StockTable from "./components/StockTable";
import SummaryCards from "./components/SummaryCards";
import { useIndices } from "./hooks/useIndices";
import { useNews } from "./hooks/useNews";
import { useStocks } from "./hooks/useStocks";
import { useWebSocket } from "./hooks/useWebSocket";
import type { ViewType } from "./types/stock";

export default function App() {
  const [view, setView] = useState<ViewType>("market");
  const { stocks, updatedAt, handleTick } = useStocks();
  const { indices, handleIndices } = useIndices();
  const { news, loading: newsLoading, hasMore, loadMore } = useNews();

  const { connected } = useWebSocket({
    onTick: handleTick,
    onIndices: handleIndices,
  });

  return (
    <div className="min-h-screen bg-[#0a0e17]">
      <Header
        connected={connected}
        updatedAt={updatedAt}
        activeView={view}
        onViewChange={setView}
        indices={indices}
      />

      <main className="max-w-7xl mx-auto px-3 md:px-5 py-5">
        {view === "market" && (
          <>
            {stocks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-40 gap-4">
                <div className="relative">
                  <div className="w-10 h-10 border-2 border-cyan-500/20 border-t-cyan-400 rounded-full animate-spin" />
                  <div className="absolute inset-0 w-10 h-10 border-2 border-blue-500/10 border-b-blue-400 rounded-full animate-spin" style={{ animationDuration: "1.5s", animationDirection: "reverse" }} />
                </div>
                <p className="text-slate-500 text-sm font-medium">正在获取行情数据...</p>
              </div>
            ) : (
              <>
                <MarketIndices indices={indices} />
                <SummaryCards stocks={stocks} />

                <div className="bg-[#0f172a] border border-white/[0.06] rounded-2xl overflow-hidden shadow-2xl shadow-black/20">
                  <div className="px-4 py-3 border-b border-white/[0.04] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-1 h-4 rounded-full bg-gradient-to-b from-cyan-400 to-blue-500" />
                      <h2 className="text-[13px] font-semibold text-slate-300 uppercase tracking-wider">
                        实时行情
                      </h2>
                      <span className="text-[11px] text-slate-600">· 点击行查看K线</span>
                    </div>
                    <span className="text-[11px] text-slate-600">
                      共 {stocks.length} 只
                    </span>
                  </div>
                  <StockTable stocks={stocks} />
                </div>
              </>
            )}
          </>
        )}

        {view === "analysis" && (
          <StockAnalysisView stocks={stocks} />
        )}

        {view === "news" && (
          <div className="bg-[#0f172a] border border-white/[0.06] rounded-2xl overflow-hidden shadow-2xl shadow-black/20">
            <div className="px-4 py-3 border-b border-white/[0.04] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-1 h-4 rounded-full bg-gradient-to-b from-cyan-400 to-blue-500" />
                <h2 className="text-[13px] font-semibold text-slate-300 uppercase tracking-wider">
                  财经资讯
                </h2>
                <span className="text-[11px] text-slate-600">· 利好/利空自动分析</span>
              </div>
              <span className="text-[11px] text-slate-600">
                共 {news.length} 条
              </span>
            </div>
            <div className="p-4">
              <NewsPanel news={news} loading={newsLoading} hasMore={hasMore} onLoadMore={loadMore} />
            </div>
          </div>
        )}

        <footer className="text-center text-[11px] text-slate-700 mt-8 pb-8">
          数据来源：东方财富 · 仅供参考，不构成投资建议 · 约3秒延迟
        </footer>
      </main>
    </div>
  );
}
