"""코스피·코스닥 주식 히트맵 자료(heatmap.json)를 만듭니다.

시세·시가총액: 금융위원회 주식시세정보(공공데이터포털). 업종: 한국거래소 KIND 상장법인목록.
날마다의 등락률을 prices 브랜치(STORE 폴더)에 모아 두고 이어 곱해 기간 수익률을 구합니다.
등락률은 권리락·액면분할을 반영한 기준가 대비라서 종가를 바로 나누는 것보다 정확합니다.
"""
import json
import os
import sys
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import date, datetime, timedelta, timezone
from html.parser import HTMLParser

from heatmap_sectors import SECTORS, sector_of
from update_market import MIN_ITEMS, ApiError, fetch_day

STORE = os.environ.get('STORE', 'prices')
OUT = 'heatmap.json'
KIND = 'https://kind.krx.co.kr/corpgeneral/corpList.do?method=download&searchType=13'
KEEP = {'KOSPI': 600, 'KOSDAQ': 500}  # 시가총액 순으로 화면에 그릴 종목 수
HISTORY_DAYS = 380


def path(name):
    return os.path.join(STORE, name)


def read(name, default):
    try:
        with open(path(name), encoding='utf-8') as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def write(target, value):
    with open(target, 'w', encoding='utf-8') as f:
        json.dump(value, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')


def code_of(row):
    return row['srtnCd'].lstrip('A')


class Table(HTMLParser):
    def __init__(self):
        super().__init__()
        self.rows, self.cell = [], None

    def handle_starttag(self, tag, attrs):
        if tag == 'tr':
            self.rows.append([])
        elif tag in ('td', 'th') and self.rows:
            self.cell = ''

    def handle_data(self, text):
        if self.cell is not None:
            self.cell += text

    def handle_endtag(self, tag):
        if tag in ('td', 'th') and self.cell is not None:
            self.rows[-1].append(self.cell.strip())
            self.cell = None


def industries():
    """종목코드별 업종. KIND에 연결되지 않으면 앞서 받아 둔 것을 씁니다."""
    old = read('industries.json', {})
    for _ in range(3):
        try:
            request = urllib.request.Request(KIND, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(request, timeout=20) as res:
                table = Table()
                table.feed(res.read().decode('euc-kr', 'replace'))
            head, *rows = [r for r in table.rows if r]
            c, i = head.index('종목코드'), head.index('업종')
            new = {r[c].zfill(6): r[i] for r in rows if len(r) == len(head)}
            if len(new) > 2000:
                old.update(new)
                write(path('industries.json'), old)
                break
            print('KIND 목록이 짧습니다:', len(new))
        except Exception as e:  # 업종은 예비 자료가 있으므로 멈추지 않습니다.
            print('KIND 연결 실패:', type(e).__name__)
    return old


def shift(day, months):
    y, m = divmod(day.year * 12 + day.month - 1 - months, 12)
    m += 1
    last = (date(y + m // 12, m % 12 + 1, 1) - timedelta(days=1)).day
    return date(y, m, min(day.day, last))


def main():
    key = urllib.parse.unquote(os.environ.get('DATA_GO_KR_KEY', '').strip())
    if not key:
        print('::notice::DATA_GO_KR_KEY가 아직 없어 건너뜁니다.')
        return 0
    os.makedirs(path('days'), exist_ok=True)
    closed = set(read('closed.json', []))
    today = datetime.now(timezone(timedelta(hours=9))).date()
    want = [today - timedelta(days=n) for n in range(HISTORY_DAYS)]
    have = {f[:8] for f in os.listdir(path('days'))}
    todo = [t for t in (d.strftime('%Y%m%d') for d in want if d.weekday() < 5) if t not in have and t not in closed]
    rows_of, empty = {}, []

    def work(day):
        try:
            rows = [r for r in fetch_day(key, day) if r.get('mrktCtg') in MIN_ITEMS]
        except ApiError as e:
            print(day, e)
            return
        if not rows:
            empty.append(day)
        elif all(sum(r['mrktCtg'] == m for r in rows) >= n for m, n in MIN_ITEMS.items()):
            write(path(f'days/{day}.json'), {code_of(r): float(r.get('fltRt') or 0) for r in rows})
            rows_of[day] = rows

    with ThreadPoolExecutor(4) as pool:
        list(pool.map(work, todo))
    days = sorted(f[:8] for f in os.listdir(path('days')))
    if not days:
        print('::error::받은 자료가 없습니다.')
        return 1
    # 뒤 날짜 자료가 이미 있는데 비어 있으면 휴장일입니다. 최근 빈 날은 아직 안 올라온 것이라 남겨 둡니다.
    write(path('closed.json'), sorted(closed | {d for d in empty if d < days[-1]}))
    missing = [d for d in todo if d < days[-1] and d not in days and d not in empty]
    if missing:
        print('::error::빠진 날짜가 있어 다음 실행에서 다시 받습니다:', ', '.join(sorted(missing)))
        return 1
    end = days[-1]
    iso = lambda d: d and f'{d[:4]}-{d[4:6]}-{d[6:]}'
    try:
        with open(OUT, encoding='utf-8') as f:
            done = json.load(f)['date'] == iso(end)
    except (OSError, ValueError, KeyError):
        done = False
    if done and os.environ.get('GITHUB_EVENT_NAME') == 'schedule':
        print(end, '자료가 이미 반영되어 있습니다.')
        return 0
    last = datetime.strptime(end, '%Y%m%d').date()
    rows = rows_of.get(end) or [r for r in fetch_day(key, end) if r.get('mrktCtg') in MIN_ITEMS]
    kinds = industries()
    if not kinds:
        print('::error::업종 자료가 없습니다.')
        return 1

    begins = [last - timedelta(days=7), shift(last, 1), shift(last, 3), shift(last, 6), date(last.year - 1, 12, 31), shift(last, 12)]
    bases = [max((d for d in days if d <= b.strftime('%Y%m%d')), default=None) for b in begins]
    rates = {d: read(f'days/{d}.json', {}) for d in days}

    def total(code, base):
        if base is None or code not in rates[base]:
            return None
        value = 1.0
        for d in days:
            if d > base:
                value *= 1 + rates[d].get(code, 0) / 100
        return round((value - 1) * 100, 2)

    items, lost = [], {}
    for market, name in enumerate(MIN_ITEMS):
        chosen = sorted((r for r in rows if r['mrktCtg'] == name), key=lambda r: -float(r.get('mrktTotAmt') or 0))[:KEEP[name]]
        for r in chosen:
            code, cap = code_of(r), round(float(r.get('mrktTotAmt') or 0) / 1e8)
            kind = kinds.get(code) or kinds.get(code[:5] + '0') or ''
            sector = sector_of(code, r['itmsNm'], kind)
            if sector is None:
                sector = '산업재'
                lost[r['itmsNm']] = [code, kind, cap]
            items.append([code, r['itmsNm'], market, SECTORS.index(sector), cap, int(float(r['clpr'])),
                          [float(r.get('fltRt') or 0)] + [total(code, b) for b in bases]])
    if lost:
        print('업종을 정하지 못해 산업재로 넣음:', json.dumps(lost, ensure_ascii=False))
    before = [d for d in days if d < end]
    write(OUT, {'date': iso(end), 'bases': [iso(before[-1] if before else None)] + [iso(b) for b in bases], 'sectors': SECTORS, 'items': items})
    print(end, len(items), '종목', '기준일', bases)
    return 0


if __name__ == '__main__':
    sys.exit(main())
