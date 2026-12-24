"""금융위원회 주식시세정보(공공데이터포털)로 코스피·코스닥의 상승·하락 종목 수를 세어 market.json에 저장합니다.

인증키는 저장소에 적지 않고 GitHub Secret(DATA_GO_KR_KEY)에서만 읽습니다.
"""
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone

API = 'https://apis.data.go.kr/1160100/GetStockSecuritiesInfoService_V3/getStockPriceInfo_V3'
OUT = 'market.json'
ROWS = 1000
LOOKBACK_DAYS = 14
# 일부만 올라온 날의 숫자를 쓰지 않도록 시장별 최소 종목 수를 확인합니다.
MIN_ITEMS = {'KOSPI': 500, 'KOSDAQ': 1000}


class ApiError(Exception):
    pass


def fetch(key, day, page):
    query = urllib.parse.urlencode({
        'serviceKey': key, 'resultType': 'json', 'numOfRows': ROWS, 'pageNo': page, 'basDt': day,
    })
    # 예외 원문에는 인증키가 든 주소가 섞일 수 있어 종류만 남깁니다.
    try:
        with urllib.request.urlopen(f'{API}?{query}', timeout=60) as res:
            text = res.read().decode('utf-8', 'replace')
    except urllib.error.HTTPError as e:
        raise ApiError(f'HTTP {e.code}') from None
    except OSError as e:
        raise ApiError(type(e).__name__) from None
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
            markets = count(fetch_day(key, day.strftime('%Y%m%d')))
            if complete(markets):
                with open(OUT, 'w', encoding='utf-8') as f:
                    json.dump({'date': day.isoformat(), 'markets': markets}, f)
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
