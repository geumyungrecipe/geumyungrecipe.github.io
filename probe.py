import os,urllib.request,urllib.parse,concurrent.futures as c
K=urllib.parse.quote(urllib.parse.unquote(os.environ['K'].strip()),safe='')
U={
'dart':'https://dart.fss.or.kr/api/todayRSS.xml',
'kind':'https://kind.krx.co.kr/disclosure/rsstodaydistribute.do?method=searchRssTodayDistribute&repIsuSrtCd=&mktTpCd=0&searchCorpName=&currentPageSize=50',
'korea_fsc':'https://www.korea.kr/rss/dept_fsc.xml','korea_moef':'https://www.korea.kr/rss/dept_moef.xml','korea_motie':'https://www.korea.kr/rss/dept_motie.xml','korea_policy':'https://www.korea.kr/rss/policy.xml','korea_press':'https://www.korea.kr/rss/pressrelease.xml',
'fsc':'http://www.fsc.go.kr/about/fsc_bbs_rss/?fid=0111','bok':'https://www.bok.or.kr/portal/bbs/P0000559/news.rss?menuNo=200690',
'fss':'https://www.fss.or.kr/fss/kr/rss/rss.xml',
'idx':'https://apis.data.go.kr/1160100/service/GetMarketIndexInfoService/getStockMarketIndex?serviceKey='+K+'&resultType=json&numOfRows=3&idxNm='+urllib.parse.quote('코스피'),
'idx3':'https://apis.data.go.kr/1160100/GetMarketIndexInfoService_V3/getStockMarketIndex_V3?serviceKey='+K+'&resultType=json&numOfRows=3',
'upbit':'https://api.upbit.com/v1/ticker?markets=KRW-BTC,KRW-ETH',
}
def g(i):
    n,u=i
    try:
        r=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=25);b=r.read()
        return n,r.status,r.headers.get('content-type'),len(b),b[:1800].decode('utf-8','replace')
    except Exception as e: return n,type(e).__name__,getattr(e,'code',''),str(getattr(e,'reason',''))[:80]
with c.ThreadPoolExecutor(8) as p:
    for r in p.map(g,U.items()): print('=====',*[str(x).replace(K,'***') for x in r],flush=True)
