import json,re,os,urllib.request,urllib.parse,concurrent.futures as c
K=urllib.parse.quote(urllib.parse.unquote(os.environ['K'].strip()),safe='')
def get(u):
    try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30).read().decode()
    except Exception as e: return repr(e)[:200]
P=[f'https://ecos.bok.or.kr/api/StatisticItemList/sample/json/kr/{s}/{s+9}/403Y001' for s in range(1,190,10)]
with c.ThreadPoolExecutor(6) as ex:
    for t in ex.map(get,P):
        try: print('@@',' | '.join(f"{r['ITEM_NAME']}={r['ITEM_CODE']}~{r['END_TIME']}" for r in json.loads(t)['StatisticItemList']['row']))
        except Exception: print('@@',t[:120])
b=get('https://www.bok.or.kr/portal/bbs/P0000559/news.rss?menuNo=200690')
print('@@bok',re.findall(r'<(?:pubDate|dc:date|title)>[^<]*',b)[:9],re.findall(r'<(\w+[:\w]*)[ >]',b[b.find('<item>'):b.find('</item>')])[-6:])
print('@@sam',get('https://apis.data.go.kr/1160100/GetStockSecuritiesInfoService_V3/getStockPriceInfo_V3?serviceKey='+K+'&resultType=json&numOfRows=5&likeSrtnCd=005930&beginBasDt=20261214').replace(K,'*')[:900])
d=get('https://dart.fss.or.kr/api/todayRSS.xml');print('@@dart',len(re.findall('<item>',d)),re.findall(r'<title>[^<]*',d)[1:60])
