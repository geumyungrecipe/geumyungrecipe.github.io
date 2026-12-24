"""금융위원회 주식시세정보(공공데이터포털)로 코스피·코스닥의 상승·하락 종목 수와 상위 종목을 market.json에 저장합니다.

인증키는 저장소에 적지 않고 GitHub Secret(DATA_GO_KR_KEY)에서만 읽습니다.
"""
import http.client
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

API = 'https://apis.data.go.kr/1160100/GetStockSecuritiesInfoService_V3/getStockPriceInfo_V3'
OUT = 'market.json'
ROWS = 1000
LOOKBACK_DAYS = 14
TRIES = 5
# 일부만 올라온 날의 숫자를 쓰지 않도록 시장별 최소 종목 수를 확인합니다.
MIN_ITEMS = {'KOSPI': 500, 'KOSDAQ': 1000}
TOP = 10


class ApiError(Exception):
    pass


def fetch(key, day, page):
    query = urllib.parse.urlencode({
        'serviceKey': key, 'resultType': 'json', 'numOfRows': ROWS, 'pageNo': page, 'basDt': day,
    })
    # 예외 원문에는 인증키가 든 주소가 섞일 수 있어 종류만 남깁니다.
    request = urllib.request.Request(f'{API}?{query}', headers={'User-Agent': 'Mozilla/5.0', 'Accept': '*/*'})
    for attempt in range(1, TRIES + 1):
        try:
            with urllib.request.urlopen(request, timeout=60) as res:
                text = res.read().decode('utf-8', 'replace')
            break
        except urllib.error.HTTPError as e:
            problem, retry = f'HTTP {e.code}', e.code == 429 or e.code >= 500
        except (OSError, http.client.HTTPException) as e:
            problem, retry = type(e).__name__, True
        print(f'{day} {page}쪽 {attempt}번째 시도 실패: {problem}', flush=True)
        if not retry or attempt == TRIES:
            raise ApiError(problem)
        time.sleep(3 * attempt)
    try:
        data = json.loads(text)
        data = data.get('response', data)
        code = data['header']['resultCode']
        body = data.get('body') or {}
    except (ValueError, KeyError, TypeError, AttributeError):
        raise ApiError('응답 형식이 다릅니다: ' + text[:200].replace(key, '***')) from None
    if code not in ('00', '0'):
        raise ApiError(f"API 오류 {code}: {data['header'].get('resultMsg')}")
    items = (body.get('items') or {}).get('item') or []
    return (items if isinstance(items, list) else [items]), int(body.get('totalCount') or 0)


def fetch_day(key, day):
    rows, page = [], 1
    while True:
        items, total = fetch(key, day, page)
        rows += items
        if not items or len(rows) >= total:
            return rows
        page += 1


def count(rows):
    markets = {}
    for name in MIN_ITEMS:
        moves = [float(r.get('vs') or 0) for r in rows if r.get('mrktCtg') == name]
        markets[name] = {
            'up': sum(m > 0 for m in moves),
            'down': sum(m < 0 for m in moves),
            'flat': sum(m == 0 for m in moves),
        }
    return markets


def top(rows):
    """거래대금, 상승률, 하락률 상위 종목을 [이름, 종가, 등락률]로 돌려줍니다. 거래가 없던 종목은 뺍니다."""
    result = {}
    for name in MIN_ITEMS:
        traded = [r for r in rows if r.get('mrktCtg') == name and float(r.get('trPrc') or 0) > 0]

        def pick(chosen, field, reverse):
            chosen = sorted(chosen, key=lambda r: float(r.get(field) or 0), reverse=reverse)[:TOP]
            return [[r['itmsNm'], int(float(r['clpr'])), float(r.get('fltRt') or 0)] for r in chosen]

        result[name] = {
            'value': pick(traded, 'trPrc', True),
            'rise': pick([r for r in traded if float(r.get('fltRt') or 0) > 0], 'fltRt', True),
            'fall': pick([r for r in traded if float(r.get('fltRt') or 0) < 0], 'fltRt', False),
        }
    return result


def complete(markets):
    return all(sum(markets[n].values()) >= least and markets[n]['up'] + markets[n]['down'] > 0
               for n, least in MIN_ITEMS.items())


def main():
    key = urllib.parse.unquote(os.environ.get('DATA_GO_KR_KEY', '').strip())
    if not key:
        print('::notice::DATA_GO_KR_KEY가 아직 없어 건너뜁니다.')
        return 0
    today = datetime.now(timezone(timedelta(hours=9))).date()
    try:
        for back in range(LOOKBACK_DAYS):
            day = today - timedelta(days=back)
            if day.weekday() >= 5:
                continue
            rows = fetch_day(key, day.strftime('%Y%m%d'))
            markets = count(rows)
            if complete(markets):
                with open(OUT, 'w', encoding='utf-8') as f:
                    json.dump({'date': day.isoformat(), 'markets': markets, 'top': top(rows)}, f, ensure_ascii=False)
                    f.write('\n')
                print(day, markets)
                return 0
    except ApiError as e:
        print(f'::error::{e}')
        return 1
    print('::error::최근 자료를 찾지 못했습니다.')
    return 1


if __name__ == '__main__':
    sys.exit(main())
