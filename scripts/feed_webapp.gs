/* 금융레시피 블로그의 "공시·발표 모아보기"에 최근 공시를 보내 줍니다.
   읽기만 하는 프로그램이며 계정의 메일이나 파일에는 접근하지 않습니다. */
var DART = 'https://dart.fss.or.kr/api/todayRSS.xml';
var BOK = 'https://www.bok.or.kr/portal/bbs/P0000559/news.rss?menuNo=200690';
var SEED = 'https://raw.githubusercontent.com/geumyungrecipe/geumyungrecipe.github.io/data/feed.json';
var MARKETS = { '유가': '코스피', '코스닥': '코스닥' };
var SKIP = /일괄신고|증권발행실적|투자설명서|파생결합|상품ㆍ용역거래|유동화/;
var KEY = /공급계약|유상증자|무상증자|전환사채|신주인수권|잠정|손익구조|합병|분할|자기주식|최대주주변경|거래정지|상장폐지|관리종목|조회공시|영업정지|횡령|배임|소송|타법인주식|시설투자|배당|투자판단|감자|영업양수|영업양도/;
var FRESH_SECONDS = 90;

function doGet() {
  var cache = CacheService.getScriptCache();
  if (!cache.get('fresh')) {
    try { refresh(); } catch (e) { console.warn('공시를 받지 못함: ' + e.message); }
  }
  return ContentService.createTextOutput(cache.get('feed') || '{"items":[]}').setMimeType(ContentService.MimeType.JSON);
}

/* 새 공시를 받아 앞서 모은 목록에 더합니다. 5분마다 자동으로도 실행됩니다. */
function refresh() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    var cache = CacheService.getScriptCache();
    cache.put('fresh', '1', FRESH_SECONDS);
    var kept = JSON.parse(cache.get('feed') || '{"updated":"","items":[]}');
    var seed = attempt(function () { return JSON.parse(UrlFetchApp.fetch(SEED).getContentText()).items; });
    var filings = attempt(dart);
    var known = {}, items = {};
    filings.forEach(function (i) { known[same(i)] = true; });
    seed.concat(kept.items).forEach(function (i) {
      if (i.u.indexOf('kind.krx') < 0 || !known[same(i)]) items[i.u] = i;
    });
    filings.concat(attempt(bok)).forEach(function (i) { items[i.u] = i; });
    var oldest = stamp(new Date(Date.now() - 4 * 86400000));
    var rows = Object.keys(items).map(function (u) { return items[u]; })
      .filter(function (i) { return i.t >= oldest; })
      .sort(function (a, b) { return a.t < b.t ? 1 : a.t > b.t ? -1 : a.u < b.u ? 1 : -1; })
      .slice(0, 200);
    cache.put('feed', JSON.stringify({ updated: filings.length ? stamp(new Date()) : kept.updated, items: rows }), 21600);
    console.log('읽은 공시 ' + filings.length + '건, 모은 공시 ' + rows.length + '건');
  } finally {
    lock.releaseLock();
  }
}

function stamp(date) {
  return Utilities.formatDate(date, 'Asia/Seoul', "yyyy-MM-dd'T'HH:mm");
}

/* 한 곳의 연결이 안 되어도 나머지는 그대로 보여 줍니다. */
function attempt(job) {
  try { return job(); } catch (e) { console.warn(e.message); return []; }
}

/* 두 곳에서 받은 같은 공시를 알아보는 표시입니다. */
function same(i) {
  return [i.t.slice(0, 10), i.c, i.x.replace(/\[.*?\]|\s/g, '')].join('|');
}

function read(url) {
  return XmlService.parse(UrlFetchApp.fetch(url).getContentText('UTF-8').trim()).getRootElement().getChild('channel').getChildren('item').map(function (node) {
    return { t: stamp(new Date(node.getChildText('pubDate'))), x: node.getChildText('title').trim().replace(/\s+/g, ' '), u: node.getChildText('link').trim() };
  });
}

function dart() {
  return read(DART).map(function (i) {
    var m = /^\((.+?)\)(.+?) - (.+)$/.exec(i.x);
    if (!m || !MARKETS[m[1]] || SKIP.test(m[3]) || i.u.indexOf('https://dart.fss.or.kr/') !== 0) return null;
    return { t: i.t, m: MARKETS[m[1]], c: m[2].trim(), x: m[3], u: i.u, k: KEY.test(m[3]) ? 1 : 0 };
  }).filter(Boolean);
}

function bok() {
  return read(BOK).filter(function (i) { return i.u.indexOf('https://www.bok.or.kr/') === 0; })
    .map(function (i) { return { t: i.t, m: '발표', c: '한국은행', x: i.x, u: i.u, k: 1 }; });
}
