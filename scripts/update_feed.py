"""DART 최근 공시 RSS와 한국은행 보도자료 RSS를 모아 feed.json에 저장합니다. 인증키가 필요 없습니다.

DART에 연결되지 않으면 한국거래소 KIND의 오늘의 공시 RSS로 대신합니다.
"""
import json
import re
import sys
import time
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime

DART = 'https://dart.fss.or.kr/api/todayRSS.xml'
BOK = 'https://www.bok.or.kr/portal/bbs/P0000559/news.rss?menuNo=200690'
KIND = ('https://kind.krx.co.kr/disclosure/rsstodaydistribute.do?method=searchRssTodayDistribute'
        '&repIsuSrtCd=&mktTpCd=0&searchCorpName=&currentPageSize=100')
OUT = 'feed.json'
KST = timezone(timedelta(hours=9))
KEEP = 200
KEEP_DAYS = 4  # 주말과 이어진 휴장일에도 마지막 거래일 공시가 남도록
MARKETS = {'유가': '코스피', '코스닥': '코스닥'}
# 투자자에게 의미가 적은 발행 서류는 뺍니다.
SKIP = re.compile('일괄신고|증권발행실적|투자설명서|파생결합|상품ㆍ용역거래|유동화')
KEY = re.compile('공급계약|유상증자|무상증자|전환사채|신주인수권|잠정|손익구조|합병|분할|자기주식|최대주주변경|거래정지'
                 '|상장폐지|관리종목|조회공시|영업정지|횡령|배임|소송|타법인주식|시설투자|배당|투자판단|감자|영업양수|영업양도')


def read(url):
    request = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
    for attempt in range(3):
        try:
            with urllib.request.urlopen(request, timeout=20) as res:
                return ET.fromstring(res.read().strip())
        except (OSError, ET.ParseError):
            if attempt == 2:
                raise
            time.sleep(3 * attempt + 2)


def stamp(node):
    return parsedate_to_datetime(node.findtext('pubDate')).astimezone(KST).strftime('%Y-%m-%dT%H:%M')


def dart():
    for node in read(DART).iter('item'):
        found = re.match(r'\((.+?)\)(.+?) - (.+)', (node.findtext('title') or '').strip(), re.S)
        link = (node.findtext('link') or '').strip()
        if not found or found[1] not in MARKETS or SKIP.search(found[3]) or not link.startswith('https://dart.fss.or.kr/'):
            continue
        title = ' '.join(found[3].split())
        yield {'t': stamp(node), 'm': MARKETS[found[1]], 'c': found[2].strip(), 'x': title, 'u': link,
               'k': int(bool(KEY.search(title)))}


def kind():
    for node in read(KIND).iter('item'):
        author = (node.findtext('author') or '').strip()
        found = re.match(r'\[(유|코)\](.+)', author)
        title = ' '.join((node.findtext('title') or '').strip().removeprefix(author).split())
        link = re.sub(r'^http://kind\.krx\.co\.kr(:80)?/', 'https://kind.krx.co.kr/', (node.findtext('link') or '').strip())
        if not found or not title or SKIP.search(title) or not link.startswith('https://kind.krx.co.kr/'):
            continue
        yield {'t': stamp(node), 'm': '코스피' if found[1] == '유' else '코스닥', 'c': found[2].strip(), 'x': title, 'u': link,
               'k': int(bool(KEY.search(title)))}


def same(i):
    """두 곳에서 받은 같은 공시를 알아보는 표시입니다."""
    return i['t'][:10], i['c'], re.sub(r'\[.*?\]|\s', '', i['x'])


def bok():
    for node in read(BOK).iter('item'):
        link = (node.findtext('link') or '').strip()
        if link.startswith('https://www.bok.or.kr/'):
            yield {'t': stamp(node), 'm': '발표', 'c': '한국은행', 'x': ' '.join(node.findtext('title').split()), 'u': link, 'k': 1}


def main():
    now = datetime.now(KST)
    try:
        with open(OUT, encoding='utf-8') as f:
            items = {i['u']: i for i in json.load(f)['items']}
    except (OSError, ValueError, KeyError):
        items = {}
    try:
        fresh = list(dart())
        known = {same(i) for i in fresh}
        items = {u: i for u, i in items.items() if 'kind.krx' not in u or same(i) not in known}
        items.update((i['u'], i) for i in fresh)
    except Exception as e:
        print(f'::warning::DART: {type(e).__name__}, KIND로 대신합니다.')
        try:
            known = {same(i) for i in items.values()}
            items.update((i['u'], i) for i in kind() if same(i) not in known)
        except Exception as e:  # 둘 다 못 읽으면 앞서 모은 자료와 기준 시각을 그대로 둡니다.
            print(f"::warning::KIND: {type(e).__name__} {getattr(e, 'code', '')}")
            return 0 if items else 1
    try:
        items.update((i['u'], i) for i in bok())
    except Exception as e:
        print(f'::warning::한국은행: {type(e).__name__}')
    oldest = (now - timedelta(days=KEEP_DAYS)).strftime('%Y-%m-%dT%H:%M')
    rows = sorted((i for i in items.values() if i['t'] >= oldest), key=lambda i: (i['t'], i['u']), reverse=True)[:KEEP]
    with open(OUT, 'w', encoding='utf-8') as f:
        json.dump({'updated': now.strftime('%Y-%m-%dT%H:%M'), 'items': rows}, f, ensure_ascii=False)
    print(len(rows), rows[:3])
    return 0


if __name__ == '__main__':
    sys.exit(main())
