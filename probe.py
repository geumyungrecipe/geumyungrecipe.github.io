import json,urllib.request,concurrent.futures as c
B='https://ecos.bok.or.kr/api/'
def g(p):
    try: return p,urllib.request.urlopen(urllib.request.Request(B+p,headers={'User-Agent':'Mozilla/5.0'}),timeout=30).read().decode()
    except Exception as e: return p,repr(e)[:200]
P=[f'StatisticItemList/sample/json/kr/{s}/{s+9}/901Y014' for s in(31,41,51,61)]
P+=[f'StatisticItemList/sample/json/kr/{s}/{s+9}/901Y092' for s in range(1,220,10)]
P+=[f'StatisticSearch/sample/json/kr/1/10/802Y001/D/20261220/20261224/{i}' for i in('0001000','0089000','0030000','0113000','0088000','0091000')]
P+=['StatisticSearch/sample/json/kr/1/10/901Y014/M/202607/202611/1110000','StatisticSearch/sample/json/kr/1/10/901Y014/M/202607/202611/1100000']
with c.ThreadPoolExecutor(6) as ex:
    for p,t in ex.map(g,P):
        try:
            d=json.loads(t);k=list(d)[0]
            if 'row' not in d[k]: print('@@',p,t[:150]);continue
            if 'Search' in p:
                print('@@V',[(r['ITEM_NAME1'],r['TIME'],r['DATA_VALUE'],r['UNIT_NAME']) for r in d[k]['row']]);continue
            for r in d[k]['row']:
                n=r.get('STAT_NAME','')+' '+str(r.get('ITEM_NAME',''))
                if 'Item' in p or any(w in n for w in('주식','주가','수출','PER','증권시장','순매수','예탁')): print('@@',p.split('/')[0][9:13],r.get('STAT_CODE'),r.get('CYCLE'),n,r.get('ITEM_CODE'),r.get('START_TIME'),r.get('END_TIME'),r.get('UNIT_NAME'),r.get('P_ITEM_CODE'))
        except Exception as e: print('@@',p,t[:150])
