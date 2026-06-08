import asyncio
import time
from typing import Any

import aiohttp

FINANCIAL_URL = "https://emweb.securities.eastmoney.com/PC_HSF10/NewFinanceAnalysis/ZYZBAjaxNew"
HEADERS = {
    "Referer": "https://emweb.securities.eastmoney.com/",
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
}

_cache: dict[str, dict[str, Any]] = {}
_cache_ttl = 3600


async def fetch_financial_data(code: str, market: int = 0) -> dict[str, Any]:
    t = time.time()
    if code in _cache and t - _cache[code].get("_ts", 0) < _cache_ttl:
        return _cache[code]

    prefix = "SH" if market == 1 else "SZ"
    params = {"type": "0", "code": f"{prefix}{code}"}
    try:
        timeout = aiohttp.ClientTimeout(total=15)
        async with aiohttp.ClientSession(timeout=timeout, headers=HEADERS) as session:
            async with session.get(FINANCIAL_URL, params=params) as resp:
                data = await resp.json()

        reports = []
        if data.get("data"):
            for item in data["data"]:
                rd = item.get("REPORT_DATE", "")
                reports.append({
                    "date": rd[:10] if rd else "",
                    "eps": _sfloat(item.get("EPSJB")),
                    "roe": _sfloat(item.get("ROEJQ")),
                    "revenue": _sfloat(item.get("TOTALOPERATEREVE")),
                    "net_profit": _sfloat(item.get("PARENTNETPROFIT")),
                    "revenue_growth": _sfloat(item.get("TOTALOPERATEREVETZ")),
                    "profit_growth": _sfloat(item.get("PARENTNETPROFITTZ")),
                    "gross_margin": _sfloat(item.get("XSMLL")),
                    "bps": _sfloat(item.get("BPS")),
                })
            reports.reverse()

        result = {"code": code, "reports": reports, "_ts": t}
        _cache[code] = result
        return result
    except Exception as e:
        print(f"[financial] 获取财务数据失败 {code}: {type(e).__name__}: {e}")
        cached = _cache.get(code)
        return cached if cached else {"code": code, "reports": [], "_ts": t}


def _sfloat(val: Any) -> float:
    if val is None or val == "-" or val == "":
        return 0.0
    try:
        return float(val)
    except (ValueError, TypeError):
        return 0.0
