import asyncio
import json
import time
from typing import Any

import aiohttp

from stocks_config import MARKET_INDICES, STOCKS

SINA_QUOTE_URL = "https://hq.sinajs.cn/list="

_stock_cache: dict[str, dict[str, Any]] = {}
_index_cache: dict[str, dict[str, Any]] = {}
_last_update: float = 0
_lock = asyncio.Lock()

HEADERS = {
    "Referer": "https://finance.sina.com.cn/",
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
}


def _sina_symbol(stock: dict) -> str:
    prefix = "sh" if stock["market"] == 1 else "sz"
    return f"{prefix}{stock['code']}"


def get_cached_stocks() -> dict[str, Any]:
    return {"data": list(_stock_cache.values()), "updated_at": _last_update}


def get_cached_indices() -> dict[str, Any]:
    return {"data": list(_index_cache.values()), "updated_at": _last_update}


async def _fetch_sina(symbols: list[str]) -> dict[str, list[str]]:
    url = SINA_QUOTE_URL + ",".join(symbols)
    timeout = aiohttp.ClientTimeout(total=10)
    async with aiohttp.ClientSession(timeout=timeout, headers=HEADERS) as s:
        async with s.get(url) as resp:
            raw = await resp.text(encoding="gb2312")
    result: dict[str, list[str]] = {}
    for line in raw.strip().split("\n"):
        line = line.strip()
        if not line or "=" not in line:
            continue
        key = line.split("=")[0].replace("var hq_str_", "")
        val = line.split('"')[1] if '"' in line else ""
        result[key] = val.split(",")
    return result


async def fetch_realtime_quotes() -> dict[str, Any] | None:
    global _stock_cache, _last_update
    symbols = [_sina_symbol(s) for s in STOCKS]
    try:
        data = await _fetch_sina(symbols)
        if not data:
            return None
        updated = False
        async with _lock:
            for stock in STOCKS:
                sym = _sina_symbol(stock)
                fields = data.get(sym)
                if not fields or len(fields) < 10:
                    continue
                prev_close = _safe_float(fields[2]) if len(fields) > 2 else 0
                price = _safe_float(fields[3]) if len(fields) > 3 else 0
                high = _safe_float(fields[4]) if len(fields) > 4 else 0
                low = _safe_float(fields[5]) if len(fields) > 5 else 0
                open_ = _safe_float(fields[1]) if len(fields) > 1 else 0
                volume = _safe_float(fields[8]) if len(fields) > 8 else 0
                amount = _safe_float(fields[9]) if len(fields) > 9 else 0

                if prev_close > 0:
                    change_pct = round((price - prev_close) / prev_close * 100, 2)
                    change_amt = round(price - prev_close, 2)
                    amplitude = round((high - low) / prev_close * 100, 2) if high > 0 and low > 0 else 0
                else:
                    change_pct = 0
                    change_amt = 0
                    amplitude = 0
                turnover = round(volume / (_stock_cache.get(stock["code"], {}).get("_total_shares", 0)) * 100, 2) if _stock_cache.get(stock["code"], {}).get("_total_shares", 0) > 0 else 0

                _stock_cache[stock["code"]] = {
                    "code": stock["code"],
                    "name": stock["name"],
                    "price": price,
                    "change_pct": change_pct,
                    "change_amt": change_amt,
                    "volume": volume,
                    "amount": amount,
                    "amplitude": amplitude,
                    "turnover": turnover,
                    "pe": 0,
                    "volume_ratio": 0,
                    "high": high,
                    "low": low,
                    "open": open_,
                    "prev_close": prev_close,
                    "market_cap": 0,
                    "outside_turnover": 0,
                    "inside_turnover": 0,
                    "eps": 0,
                    "bvps": 0,
                }
            _last_update = time.time()
            updated = True
        if updated:
            return {"data": list(_stock_cache.values()), "updated_at": _last_update}
    except Exception as e:
        print(f"[stock_data] 获取行情失败: {type(e).__name__}: {e}")
    return None


async def fetch_market_indices() -> dict[str, Any] | None:
    global _index_cache
    idx_symbols: dict[str, str] = {
        "000001": "s_sh000001",
        "399001": "s_sz399001",
        "399006": "s_sz399006",
    }
    try:
        data = await _fetch_sina(list(idx_symbols.values()))
        async with _lock:
            for idx in MARKET_INDICES:
                sym = idx_symbols.get(idx["code"], "")
                fields = data.get(sym)
                if not fields or len(fields) < 6:
                    continue
                price = _safe_float(fields[1]) if len(fields) > 1 else 0
                change_amt = _safe_float(fields[2]) if len(fields) > 2 else 0
                change_pct = _safe_float(fields[3]) if len(fields) > 3 else 0
                volume = _safe_float(fields[4]) * 100 if len(fields) > 4 else 0  # 手 -> 股
                amount = _safe_float(fields[5]) * 10000 if len(fields) > 5 else 0  # 万元 -> 元

                _index_cache[idx["code"]] = {
                    "code": idx["code"],
                    "name": idx["name"],
                    "price": price,
                    "change_pct": change_pct,
                    "change_amt": change_amt,
                    "volume": volume,
                    "amount": amount,
                    "high": 0,
                    "low": 0,
                    "open": 0,
                    "prev_close": 0,
                    "market_cap": 0,
                }
            return {"data": list(_index_cache.values()), "updated_at": time.time()}
    except Exception as e:
        print(f"[stock_data] 获取指数失败: {type(e).__name__}: {e}")
    return None


async def fetch_kline(code: str, market: int = 0, days: int = 60) -> dict[str, Any]:
    prefix = "sh" if market == 1 else "sz"
    param = f"{prefix}{code},day,,,{days},qfq"
    url = "https://proxy.finance.qq.com/ifzqgtimg/appstock/app/fqkline/get"
    try:
        timeout = aiohttp.ClientTimeout(total=10)
        async with aiohttp.ClientSession(timeout=timeout) as s:
            async with s.get(url, params={"param": param}) as resp:
                text = await resp.text()
        data = json.loads(text)

        if data.get("code") == 0 and data.get("data"):
            stock_key = f"{prefix}{code}"
            stock_data = data["data"].get(stock_key, {})
            klines = stock_data.get("qfqday") or stock_data.get("day") or []
            raw = []
            for line in klines:
                if len(line) >= 6:
                    raw.append({
                        "date": line[0],
                        "open": float(line[1]),
                        "close": float(line[2]),
                        "high": float(line[3]),
                        "low": float(line[4]),
                        "volume": float(line[5]),
                        "amount": float(line[6]) if len(line) > 6 else 0,
                    })
            ma5 = _calc_ma([d["close"] for d in raw], 5)
            ma10 = _calc_ma([d["close"] for d in raw], 10)
            ma20 = _calc_ma([d["close"] for d in raw], 20)
            for i, d in enumerate(raw):
                d["ma5"] = ma5[i]
                d["ma10"] = ma10[i]
                d["ma20"] = ma20[i]
            return {"klines": raw, "name": ""}
    except Exception as e:
        print(f"[stock_data] 获取K线失败 {code}: {e}")
    return {"klines": [], "name": ""}


def _calc_ma(values: list[float], period: int) -> list[float | None]:
    result: list[float | None] = []
    total = 0.0
    for i, v in enumerate(values):
        total += v
        if i >= period:
            total -= values[i - period]
            result.append(total / period)
        elif i == period - 1:
            result.append(total / period)
        else:
            result.append(None)
    return result


def _safe_float(val: Any) -> float:
    if val is None or val == "-" or val == "":
        return 0.0
    try:
        return float(val)
    except (ValueError, TypeError):
        return 0.0
