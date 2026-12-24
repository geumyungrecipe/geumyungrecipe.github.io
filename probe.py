import json,urllib.request,concurrent.futures as c
B='https://ecos.bok.or.kr/api/'
def g(p):
    try: return p,urllib.request.urlopen(urllib.request.Request(B+p,headers={'User-Agent':'Mozilla/5.0'}),timeout=30).read().decode()
    except Exception as e: return p,repr(e)[:200]
P=[f'StatisticItemList/sample/json/kr/{s}/{s+9}/{t}' for t in('802Y001','901Y014') for s in(1,11,21)]
P+=[f'StatisticTableList/sample/json/kr/{s}/{s+9}' for s in range(1,900,10)]
with c.ThreadPoolExecutor(6) as ex:
    for p,t in ex.map(g,P):
        try:
            d=json.loads(t);k=list(d)[0]
            if 'row' not in d[k]: print('@@',p,t[:150]);continue
            for r in d[k]['row']:
                n=r.get('STAT_NAME','')+' '+str(r.get('ITEM_NAME',''))
                if 'Item' in p or any(w in n for w in('주식','주가','수출','PER','증권시장','순매수','예탁')): print('@@',p.split('/')[0][9:13],r.get('STAT_CODE'),r.get('CYCLE'),n,r.get('ITEM_CODE'),r.get('START_TIME'),r.get('END_TIME'),r.get('SRCH_YN'))
        except Exception as e: print('@@',p,t[:150])
