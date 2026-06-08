import asyncio
import json
from contextlib import asynccontextmanager

import uvicorn
from fastapi import FastAPI, Query, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from starlette.responses import JSONResponse

from capital_flow import fetch_capital_flow
from financial_data import fetch_financial_data
from news_service import fetch_news
from stock_data import (
    fetch_kline,
    fetch_market_indices,
    fetch_realtime_quotes,
    get_cached_indices,
    get_cached_stocks,
)
from stocks_config import STOCKS, get_stock_name

_ws_clients: set[WebSocket] = set()
_lifecycle_tasks: list[asyncio.Task] = []


async def broadcast(message: str):
    global _ws_clients
    disconnected: set[WebSocket] = set()
    for ws in _ws_clients:
        try:
            await ws.send_text(message)
        except Exception:
            disconnected.add(ws)
    _ws_clients -= disconnected


async def poll_quotes():
    """每3秒轮询股票行情 + 大盘指数，通过WS广播"""
    while True:
        result = await fetch_realtime_quotes()
        if result:
            msg = json.dumps(
                {"type": "tick", "data": result["data"], "updated_at": result["updated_at"]},
                ensure_ascii=False,
            )
            await broadcast(msg)

        indices = await fetch_market_indices()
        if indices:
            msg = json.dumps(
                {"type": "indices", "data": indices["data"], "updated_at": indices["updated_at"]},
                ensure_ascii=False,
            )
            await broadcast(msg)
        await asyncio.sleep(3)


async def poll_news():
    """每60秒轮询新闻"""
    while True:
        await fetch_news(page=1, size=50)
        await asyncio.sleep(60)


@asynccontextmanager
async def lifespan(app: FastAPI):
    print("[startup] 正在获取初始行情数据...")
    await fetch_realtime_quotes()
    await fetch_market_indices()
    print("[startup] 正在获取财经资讯...")
    await fetch_news()
    global _lifecycle_tasks
    _lifecycle_tasks = [
        asyncio.create_task(poll_quotes()),
        asyncio.create_task(poll_news()),
    ]
    print("[startup] 后台轮询已启动 (行情每3秒, 新闻每60秒)")
    yield
    for t in _lifecycle_tasks:
        t.cancel()


app = FastAPI(title="A股科技板块实时监控", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/stocks")
async def api_stocks():
    return JSONResponse(get_cached_stocks(), headers={"Cache-Control": "no-cache"})


@app.get("/api/indices")
async def api_indices():
    return JSONResponse(get_cached_indices(), headers={"Cache-Control": "no-cache"})


@app.get("/api/stock/{code}")
async def api_stock_detail(code: str):
    cache = get_cached_stocks()
    stock = None
    for s in cache["data"]:
        if s["code"] == code:
            stock = s
            break

    market = 0
    for s in STOCKS:
        if s["code"] == code:
            market = s["market"]
            break

    kline = await fetch_kline(code, market, days=60)
    return JSONResponse(
        {"stock": stock, "kline": kline.get("klines", []), "name": get_stock_name(code)},
        headers={"Cache-Control": "no-cache"},
    )


@app.get("/api/stock/{code}/financial")
async def api_stock_financial(code: str):
    market = 0
    for s in STOCKS:
        if s["code"] == code:
            market = s["market"]
            break
    data = await fetch_financial_data(code, market)
    return JSONResponse(data, headers={"Cache-Control": "max-age=600"})


@app.get("/api/stock/{code}/capital-flow")
async def api_stock_capital_flow(code: str):
    market = 0
    for s in STOCKS:
        if s["code"] == code:
            market = s["market"]
            break
    data = await fetch_capital_flow(code, market)
    return JSONResponse(data, headers={"Cache-Control": "max-age=10"})


@app.get("/api/news")
async def api_news(page: int = Query(1, ge=1), size: int = Query(20, ge=1, le=50)):
    data = await fetch_news(page=page, size=size)
    return JSONResponse(data, headers={"Cache-Control": "max-age=60"})


@app.websocket("/ws/realtime")
async def ws_realtime(websocket: WebSocket):
    await websocket.accept()
    _ws_clients.add(websocket)

    # 发送初始快照
    cached = get_cached_stocks()
    await websocket.send_text(
        json.dumps(
            {"type": "snapshot", "data": cached["data"], "updated_at": cached["updated_at"]},
            ensure_ascii=False,
        )
    )
    indices = get_cached_indices()
    if indices["data"]:
        await websocket.send_text(
            json.dumps(
                {"type": "indices", "data": indices["data"], "updated_at": indices["updated_at"]},
                ensure_ascii=False,
            )
        )

    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        pass
    finally:
        _ws_clients.discard(websocket)


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")
