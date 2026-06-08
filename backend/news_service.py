import hashlib
import time
from datetime import datetime
from typing import Any

import aiohttp

NEWS_URL = "https://feed.mix.sina.com.cn/api/roll/get"
# lid=2509 = A股新闻, lid=168 = 宏观财经
NEWS_LIDS = ["2509", "168"]
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
}

_BULLISH_KEYWORDS = [
    "大涨", "涨停", "突破", "利好", "增长", "盈利", "扭亏",
    "政策支持", "放量", "反弹", "抄底", "增持", "回购",
    "创新高", "加速", "超预期", "景气", "扩张", "降准", "降息",
    "上升", "走强", "强劲", "繁荣", "复苏", "净流入", "中标",
    "签约", "获批", "扶持", "补贴", "合作", "布局", "加码",
]

_BEARISH_KEYWORDS = [
    "大跌", "跌停", "破位", "利空", "亏损", "减持", "风险",
    "处罚", "立案", "退市", "警示", "下调", "萎缩",
    "暴雷", "违约", "崩盘", "失守", "加息", "缩表",
    "下滑", "疲软", "承压", "低迷", "净流出", "诉讼",
    "冻结", "停产", "限产", "监管", "警告", "贸易摩擦",
]

_cache: dict[str, Any] = {}
_cache_ts: float = 0
_cache_ttl = 60


def _analyze_sentiment(title: str, summary: str) -> dict[str, str]:
    text = (title + " " + (summary or "")).lower()
    bullish_score = 0
    bearish_score = 0
    bullish_hits: list[str] = []
    bearish_hits: list[str] = []

    for kw in _BULLISH_KEYWORDS:
        if kw.lower() in text:
            bullish_score += 1
            bullish_hits.append(kw)

    for kw in _BEARISH_KEYWORDS:
        if kw.lower() in text:
            bearish_score += 1
            bearish_hits.append(kw)

    if bullish_score > bearish_score:
        return {"sentiment": "bullish", "reason": f"关键词: {', '.join(bullish_hits[:3])}"}
    elif bearish_score > bullish_score:
        return {"sentiment": "bearish", "reason": f"关键词: {', '.join(bearish_hits[:3])}"}
    else:
        return {"sentiment": "neutral", "reason": ""}


def _parse_time(ctime_str: str) -> str:
    try:
        ts = int(ctime_str)
        return datetime.fromtimestamp(ts).isoformat()
    except (ValueError, TypeError):
        return ctime_str


async def fetch_news(page: int = 1, size: int = 20) -> dict[str, Any]:
    global _cache_ts
    now = time.time()
    if _cache and now - _cache_ts < _cache_ttl:
        cached_page = _cache.get("all_news", [])
        start = (page - 1) * size
        return {
            "news": cached_page[start : start + size],
            "total": len(cached_page),
            "ts": _cache_ts,
        }

    all_news: list[dict] = []
    try:
        timeout = aiohttp.ClientTimeout(total=15)
        async with aiohttp.ClientSession(timeout=timeout, headers=HEADERS) as session:
            for lid in NEWS_LIDS:
                params = {"pageid": "153", "lid": lid, "num": "30"}
                try:
                    async with session.get(NEWS_URL, params=params) as resp:
                        data = await resp.json()
                    items = data.get("result", {}).get("data", [])
                    for item in items:
                        title = item.get("title", "") or item.get("stitle", "")
                        summary = item.get("intro", "") or item.get("summary", "")
                        sentiment = _analyze_sentiment(title, summary)
                        news_id = item.get("docid", "")
                        if not news_id:
                            news_id = hashlib.md5(title.encode()).hexdigest()[:16]
                        all_news.append({
                            "id": str(news_id),
                            "title": title,
                            "summary": summary if summary else title,
                            "source": item.get("media_name", "") or "新浪财经",
                            "publish_time": _parse_time(item.get("ctime", "")),
                            "url": item.get("url", "") or item.get("wapurl", ""),
                            "sentiment": sentiment["sentiment"],
                            "sentiment_reason": sentiment["reason"],
                        })
                except Exception as e:
                    print(f"[news] 获取lid={lid}失败: {e}")
                    continue

        all_news.sort(key=lambda x: x.get("publish_time", ""), reverse=True)

        _cache["all_news"] = all_news
        _cache_ts = now
        start = (page - 1) * size
        return {"news": all_news[start : start + size], "total": len(all_news), "ts": now}
    except Exception as e:
        print(f"[news] 获取新闻失败: {type(e).__name__}: {e}")
        if _cache.get("all_news"):
            start = (page - 1) * size
            return {"news": _cache["all_news"][start : start + size], "total": len(_cache["all_news"]), "ts": _cache_ts}
        return {"news": [], "total": 0, "ts": now}
