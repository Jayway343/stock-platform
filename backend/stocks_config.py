# AI/大数据板块成分股
# 市场代码: 0=深交所, 1=上交所
STOCKS = [
    {"code": "002230", "market": 0, "name": "科大讯飞"},
    {"code": "603019", "market": 1, "name": "中科曙光"},
    {"code": "688256", "market": 1, "name": "寒武纪"},
    {"code": "000977", "market": 0, "name": "浪潮信息"},
    {"code": "002415", "market": 0, "name": "海康威视"},
    {"code": "300229", "market": 0, "name": "拓尔思"},
    {"code": "688327", "market": 1, "name": "云从科技"},
    {"code": "688207", "market": 1, "name": "格灵深瞳"},
    {"code": "300496", "market": 0, "name": "中科创达"},
    {"code": "688088", "market": 1, "name": "虹软科技"},
    {"code": "002362", "market": 0, "name": "汉王科技"},
    {"code": "002253", "market": 0, "name": "川大智胜"},
    {"code": "300222", "market": 0, "name": "科大智能"},
    {"code": "300468", "market": 0, "name": "四方精创"},
    {"code": "300033", "market": 0, "name": "同花顺"},
    {"code": "300166", "market": 0, "name": "东方国信"},
    {"code": "002236", "market": 0, "name": "大华股份"},
    {"code": "000938", "market": 0, "name": "紫光股份"},
    {"code": "300308", "market": 0, "name": "中际旭创"},
    {"code": "601138", "market": 1, "name": "工业富联"},
]


# 大盘指数
MARKET_INDICES = [
    {"code": "000001", "market": 1, "name": "上证指数"},
    {"code": "399001", "market": 0, "name": "深证成指"},
    {"code": "399006", "market": 0, "name": "创业板指"},
]


def build_secids() -> str:
    """构建东方财富API需要的secid列表参数"""
    return ",".join(f"{s['market']}.{s['code']}" for s in STOCKS)


def build_index_secids() -> str:
    """构建大盘指数的secid列表"""
    return ",".join(f"{i['market']}.{i['code']}" for i in MARKET_INDICES)


def get_stock_name(code: str) -> str:
    for s in STOCKS:
        if s["code"] == code:
            return s["name"]
    return code
