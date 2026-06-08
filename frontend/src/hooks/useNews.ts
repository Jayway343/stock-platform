import { useCallback, useEffect, useState } from "react";
import type { NewsItem } from "../types/stock";

export function useNews() {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const fetchNews = useCallback(async (p: number) => {
    setLoading(true);
    try {
      const resp = await fetch(`/api/news?page=${p}&size=20`);
      const data = await resp.json();
      if (p === 1) {
        setNews(data.news || []);
      } else {
        setNews((prev) => [...prev, ...(data.news || [])]);
      }
      setHasMore(data.news && data.news.length === 20);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNews(1);
  }, [fetchNews]);

  const loadMore = useCallback(() => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchNews(nextPage);
  }, [page, fetchNews]);

  return { news, loading, hasMore, loadMore };
}
