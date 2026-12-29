import os,time,urllib.parse,urllib.request,urllib.error
k=urllib.parse.unquote(os.environ['K'].strip())
B='https://apis.data.go.kr/1160100/'
for p in ('GetMarketIndexInfoService_V3/getStockMarketIndex_V3','service/GetMarketIndexInfoService/getStockMarketIndex','GetStockSecuritiesInfoService_V3/getStockPriceInfo_V3'):
    q=urllib.parse.urlencode({'serviceKey':k,'resultType':'json','numOfRows':3,'pageNo':1,'idxNm':'코스피'} if 'Index' in p else {'serviceKey':k,'resultType':'json','numOfRows':1,'pageNo':1})
    for n in range(4):
        try:
            t=urllib.request.urlopen(B+p+'?'+q,timeout=25).read().decode()[:900]; break
        except urllib.error.HTTPError as e:
            t=f'HTTP {e.code} '+e.read().decode('utf-8','replace')[:300]; break
        except Exception as e:
            t=type(e).__name__; time.sleep(4)
    print('@@',p,t.replace(k,'***'),flush=True)
