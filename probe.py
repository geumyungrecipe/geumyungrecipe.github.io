import json,re,os,urllib.request,urllib.parse,concurrent.futures as c
K=urllib.parse.quote(urllib.parse.unquote(os.environ['K'].strip()),safe='')
def get(u):
    try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30).read().decode()
    except Exception as e: return repr(e)[:200]
P=[f'https://ecos.bok.or.kr/api/StatisticItemList/sample/json/kr/{s}/{s+9}/403Y001' for s in range(190,720,10)]
with c.ThreadPoolExecutor(6) as ex:
    for t in ex.map(get,P):
        try: print('@@',' | '.join(f"{r['ITEM_NAME']}={r['ITEM_CODE']}" for r in json.loads(t)['StatisticItemList']['row'] if r['CYCLE']=='M'))
        except Exception: print('@@',t[:120])
