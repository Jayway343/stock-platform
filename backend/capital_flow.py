import asyncio
import time
from typing import Any

import aiohttp

FLOW_REALTIME_URL = "https://push2.eastmoney.com/api/qt/stock/get"
FLOW_HISTORY_URL = "https://push2his.eastmoney.com/api/qt/stock/fflow/daykline/get"
HEADERS = {
    "Referer": "https://quote.eastmoney.com/",
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
}

_cache: dict[str, dict[str, Any]] = {}
_cache_ttl = 30


async def _get_json(url: str, params: dict) -> Any:
    timeout = aiohttp.ClientTimeout(total=10)
    async with aiohttp.ClientSession(timeout=timeout, headers=HEADERS) as s:
        async with s.get(url, params=params) as resp:
            return await resp.json()


async def fetch_capital_flow(code: str, market: int = 0) -> dict[str, Any]:
    now = time.time()
    if code in _cache and now - _cache[code].get("_ts", 0) < _cache_ttl:
        return _cache[code]

    secid = f"{market}.{code}"
    realtime = None
    daily_flow: list[dict] = []

    # Try push2 realtime API
    try:
        data = await _get_json(FLOW_REALTIME_URL, {
            "secid": secid,
            "fields": "f47,f48,f49,f50,f51,f52,f53,f54,f55,f56,f57,f60,f61,f62,f63,f64,f65",
        })
        rt = data.get("data", {}) if data else {}
        if rt:
            realtime = {
                "main_force_net": _sfloat(rt.get("f47")),
                "super_large_net": _sfloat(rt.get("f48")),
                "large_net": _sfloat(rt.get("f49")),
                "medium_net": _sfloat(rt.get("f50")),
                "small_net": _sfloat(rt.get("f51")),
                "main_force_pct": _sfloat(rt.get("f60")),
                "super_large_pct": _sfloat(rt.get("f61")),
                "large_pct": _sfloat(rt.get("f62")),
                "medium_pct": _sfloat(rt.get("f63")),
                "small_pct": _sfloat(rt.get("f64")),
            }
    except Exception as e:
        print(f"[capital_flow] 实时资金流向获取失败 {code}: {type(e).__name__}")

    # Try history API
    try:
        data = await _get_json(FLOW_HISTORY_URL, {
            "secid": secid,
            "fields1": "f1,f2,f3,f4,f5,f6",
            "fields2": "f51,f52,f53,f54,f55",
            "klt": "1",
            "lmt": "30",
        })
        klines = data.get("data", {}).get("klines", []) if data else []
        for line in klines:
            parts = line.split(",")
            daily_flow.append({
                "date": parts[0],
                "main_force": _sfloat(parts[1]),
                "small": _sfloat(parts[2]),
                "medium": _sfloat(parts[3]),
                "large": _sfloat(parts[4]),
            })
        daily_flow.reverse()
    except Exception as e:
        print(f"[capital_flow] 历史资金流向获取失败 {code}: {type(e).__name__}")

    result = {"code": code, "realtime": realtime, "daily_flow": daily_flow, "_ts": now}
    _cache[code] = result
    return result


def _sfloat(val: Any) -> float:
    if val is None or val == "-" or val == "":
        return 0.0
    try:
        return float(val)
    except (ValueError, TypeError):
        return 0.0
