"""금융위원회 시세정보(종목·지수)와 한국은행 ECOS로 daily.json을 만듭니다.

인증키는 GitHub Secret(ECOS_KEY, DATA_GO_KR_KEY)에서만 읽습니다. 키가 없거나 받지 못한 부분은 앞서 받은 자료를 그대로 둡니다.
"""
import json
import os
import sys
import time
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

OUT = 'daily.json'
KST = timezone(timedelta(hours=9))
STOCK_API = 'https://apis.data.go.kr/1160100/GetStockSecuritiesInfoService_V3/getStockPriceInfo_V3'
INDEX_API = 'https://apis.data.go.kr/1160100/GetMarketIndexInfoService_V3/getStockMarketIndex_V3'
INDEXES = {'kospi': '코스피', 'kosdaq': '코스닥'}
STOCKS = {'005930': '삼성전자', '000660': 'SK하이닉스'}
FOREIGN = {'kospiForeign': '0030000', 'kosdaqForeign': '0113000'}
VALUATION = {'per': '1110000', 'dividend': '1100000'}
EXPORTS = {'반도체': '3091AA', '자동차': '31211AA', '통신·방송장비': '30951AA', '자동차부품': '31213AA',
           '석유제품': '3041AA', '전지(이차전지 등)': '310131AA', '화장품': '305622AA', '철강': '3071AA'}


def load(url):
    # 예외 원문에는 인증키가 든 주소가 섞일 수 있어 종류만 남깁니다.
    problem = ''
    for attempt in range(4):
        try:
            request = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0', 'Accept': '*/*'})
            with urllib.request.urlopen(request, timeout=40) as res:
                return json.loads(res.read().decode('utf-8'))
        except Exception as e:
            problem = f"{type(e).__name__} {getattr(e, 'code', '')}"
            time.sleep(2 * attempt + 1)
    raise RuntimeError(problem)


def ecos(key, table, cycle, start, end, item):
    """[[시점, 값], ...]를 오래된 것부터 돌려줍니다. 체험용 키(sample)는 한 번에 10건만 됩니다."""
    size, rows, first = 10 if key == 'sample' else 1000, [], 1
    while True:
        data = load(f'https://ecos.bok.or.kr/api/StatisticSearch/{key}/json/kr/{first}/{first + size - 1}/{table}/{cycle}/{start}/{end}/{item}')
        if 'StatisticSearch' not in data:
            raise RuntimeError(f"ECOS {data.get('RESULT', {}).get('CODE')}")
        body = data['StatisticSearch']
        rows += [[r['TIME'], float(r['DATA_VALUE'])] for r in body['row'] if r.get('DATA_VALUE')]
        first += size
        if first > int(body['list_total_count']):
            return sorted(rows)


def stock(key, code):
    since = (datetime.now(KST) - timedelta(days=45)).strftime('%Y%m%d')
    query = urllib.parse.urlencode({'serviceKey': key, 'resultType': 'json', 'numOfRows': 60, 'likeSrtnCd': code, 'beginBasDt': since})
    data = load(f'{STOCK_API}?{query}')
    items = data.get('response', data)['body']['items']['item']
    return sorted([r['basDt'], int(r['clpr']), float(r['fltRt'])] for r in items if r['srtnCd'] == code)


def indexes(key):
    """지수 종가와 거래대금(억원)입니다."""
    since, out = (datetime.now(KST) - timedelta(days=45)).strftime('%Y%m%d'), {}
    for code, name in INDEXES.items():
        query = urllib.parse.urlencode({'serviceKey': key, 'resultType': 'json', 'numOfRows': 60, 'idxNm': name, 'beginBasDt': since})
        data = load(f'{INDEX_API}?{query}')
        items = sorted((r for r in data.get('response', data)['body']['items']['item'] if r['idxNm'] == name), key=lambda r: r['basDt'])
        if len(items) < 2:
            raise RuntimeError(f'{name} 자료가 부족합니다')
        out[code] = [[r['basDt'], float(r['clpr'])] for r in items]
        out[code + 'Value'] = [[r['basDt'], round(int(r['trPrc']) / 1e8)] for r in items]
    return out


def coin(market):
    rows = load(f'https://api.upbit.com/v1/candles/days?count=30&market={market}')
    return [r['trade_price'] for r in reversed(rows)]


def main():
    now = datetime.now(KST)
    try:
        with open(OUT, encoding='utf-8') as f:
            out = json.load(f)
    except (OSError, ValueError):
        out = {}
    failed = False

    def part(name, make):
        nonlocal failed
        try:
            out[name] = make()
        except Exception as e:
            failed = True
            print(f'::error::{name}: {type(e).__name__} {e if isinstance(e, RuntimeError) else ""}')

    data_key = urllib.parse.unquote(os.environ.get('DATA_GO_KR_KEY', '').strip())
    ecos_key = os.environ.get('ECOS_KEY', '').strip()
    part('coins', lambda: {name: coin(name) for name in ('KRW-BTC', 'KRW-ETH')})
    if data_key:
        part('stocks', lambda: {name: stock(data_key, code) for code, name in STOCKS.items()})
        part('market', lambda: {**out.get('market', {}), **indexes(data_key)})
    if ecos_key:
        day, month = '%Y%m%d', '%Y%m'
        since = (now - timedelta(days=45)).strftime(day)
        part('market', lambda: {**out.get('market', {}), **{n: ecos(ecos_key, '802Y001', 'D', since, now.strftime(day), i) for n, i in FOREIGN.items()}})
        start = f'{now.year - 10}{now.month:02d}'
        part('valuation', lambda: {n: ecos(ecos_key, '901Y014', 'M', start, now.strftime(month), i) for n, i in VALUATION.items()})
        start = f'{now.year - 2}{now.month:02d}'
        part('exports', lambda: {n: ecos(ecos_key, '403Y001', 'M', start, now.strftime(month), i) for n, i in EXPORTS.items()})
    else:
        print('::notice::ECOS_KEY가 아직 없어 한국은행 자료는 건너뜁니다.')
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')
    print({k: {n: v[-1] for n, v in p.items() if v} for k, p in out.items()})
    return int(failed)


if __name__ == '__main__':
    sys.exit(main())
