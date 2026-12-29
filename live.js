/* 구글 블로그의 시황, 유튜브, 오늘 장 한눈에(today), 가장 빠른 시황(flash), 밸류에이션(value) 화면을 그립니다.
   <div data-live="market" data-yt="유튜브 채널 번호(UC…)"> 안의 링크를 탭 화면으로 바꿉니다. 이 파일을 못 읽으면 원래 링크가 그대로 남습니다. */
(function () {
  var MARKET = 'https://geumyungrecipe.github.io/market.json', data;
  var DAILY = 'https://geumyungrecipe.github.io/daily.json';
  /* 공시: 운영자 구글 계정의 앱스 스크립트(scripts/feed_webapp.gs)가 몇 분 안에 모은 목록이고, 늦거나 안 되면 저장소의 목록을 씁니다. */
  var FEED = 'https://script.google.com/macros/s/AKfycbwhZuDAcPF5ejOysRvsy0T3yCzlE_qT4BrsUQfYQ65QaeALT_jTgl3sAKtfvZXtp9K5/exec';
  var FEED_BACKUP = 'https://raw.githubusercontent.com/geumyungrecipe/geumyungrecipe.github.io/data/feed.json';
  var SCHEDULE = 'https://geumyungrecipe.github.io/schedule.json';
  var HEATMAP = 'https://geumyungrecipe.github.io/heatmap.json';
  var NAVER = 'https://finance.naver.com/';
  var css = '.gl-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px}'
    + '.gl-tabs button,.gl-tabs a{font-family:inherit;font-size:16px;font-weight:700;line-height:1.4;border:1px solid #d9d2c3;border-radius:4px;background:#fff;color:#0e1b38!important;padding:11px 18px;cursor:pointer;text-decoration:none!important}'
    + '.gl-tabs button:hover,.gl-tabs a:hover{border-color:#b98d3c}.gl-tabs button[aria-pressed=true]{background:#0e1b38;border-color:#0e1b38;color:#fff!important}'
    + '.gl-video{position:relative;aspect-ratio:16/9;background:#0e1b38}.gl-video.tall{aspect-ratio:9/16;width:min(100%,400px);margin:0 auto}'
    + '.gl-video iframe{position:absolute;inset:0;width:100%;height:100%;border:0}'
    + '.gl-tv{border:1px solid #e6dfd0;overflow:hidden}.gl-note{font-size:14px;color:#5a6377;margin:12px 0 0}.gl-note a{color:#8a6420;text-decoration:underline}'
    + '.gl-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:22px 28px}'
    + '.gl-grid h3{margin:0 0 6px;font-size:18px;color:#0e1b38}.gl-grid table{width:100%;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums}'
    + '.gl-grid td{border:0!important;border-bottom:1px solid #e6dfd0!important;padding:8px 2px!important}.gl-grid td+td{text-align:right;white-space:nowrap;padding-left:10px!important}'
    + '.gl-up{color:#c62f2f}.gl-down{color:#2560bd}'
    + '.gl-page{color:#17203a}.gl-page *{box-sizing:border-box}.gl-page a{color:inherit;text-decoration:none}.gl-page p{margin:0}'
    + '.gl-stamp{display:inline-block;background:#f3ead6;color:#5b4212;border-radius:99px;padding:6px 16px;font-size:14px;font-weight:700;margin:0 0 14px}'
    + '.gl-box{border:1px solid #e6dfd0;border-radius:10px;background:#fff;padding:18px 20px;margin:0 0 14px}'
    + '.gl-box h3,.gl-sec{font-size:18px;color:#0e1b38;margin:0 0 10px}.gl-box h3 small,.gl-sec small,.gl-tile small{font:400 13px/1.5 "Noto Sans KR",sans-serif;color:#5a6377;letter-spacing:0}'
    + '.gl-key{border-color:#c9a04e;background:#fdfaf3}.gl-key b{display:block;color:#8a6420;font-size:14px}.gl-key p{font-weight:700;font-size:18px}'
    + '.gl-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:0 0 14px}'
    + '.gl-tile{border:1px solid #e6dfd0;border-radius:10px;background:#fff;padding:14px;min-width:0;overflow:hidden}.gl-tile b{display:block;font-size:15px;color:#0e1b38}.gl-tile small{display:block}'
    + '.gl-tile strong{display:block;font-size:21px;line-height:1.4;font-variant-numeric:tabular-nums;color:#0e1b38}.gl-tile em{display:block;font-style:normal;font-weight:700;font-size:15px}'
    + '.gl-tile svg,.gl-band svg{display:block;width:100%;height:44px;margin-top:6px}.gl-tile.tv{padding:0;height:178px}'
    + '.gl-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 20px}.gl-row b{font-weight:700}'
    + '.gl-chips{display:flex;flex-wrap:wrap;gap:8px}.gl-chips span{border:1px solid #e6dfd0;border-radius:8px;padding:8px 12px;font-size:14px}.gl-chips b{display:block}'
    + '.gl-three{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px;margin:0 0 14px}.gl-three .gl-box{margin:0}'
    + '.gl-lines p{padding:7px 0;border-bottom:1px solid #eee8db;font-size:15px;line-height:1.6}.gl-lines p:last-child{border:0}.gl-lines a{color:inherit!important;text-decoration:none!important}.gl-lines a:hover{color:#8a6420!important}'
    + '.gl-alert{border-color:#e3b5ae;background:#fdf4f2}.gl-alert h3{margin:0 0 4px}'
    + '.gl-feed{padding:0;overflow:hidden}.gl-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 20px;background:#0e1b38;color:#fff}.gl-head h3{color:#fff;margin:0}'
    + '.gl-head small{font-size:13px;color:#cfd6e6}.gl-head button{font:700 13px/1.4 "Noto Sans KR",sans-serif;color:#fff;background:none;border:1px solid #7f8ba8;border-radius:4px;padding:5px 12px;cursor:pointer;white-space:nowrap}'
    + '.gl-roll{height:460px;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}'
    + '.gl-fill,.gl-fill .gl-feed{height:100%}.gl-fill .gl-feed{display:flex;flex-direction:column;border:0;border-radius:0;margin:0}.gl-fill .gl-roll{flex:1 0 460px;height:0}'
    + '.gl-item{display:grid!important;grid-template-columns:62px 1fr;gap:12px;padding:12px 20px;border-bottom:1px solid #eee8db;font-size:16px;line-height:1.55}.gl-item:hover{background:#faf7f0}'
    + '.gl-item time{color:#8a6420;font-weight:700;font-variant-numeric:tabular-nums}.gl-item b{display:block}.gl-item b small{font-weight:400;color:#5a6377}.gl-item span span{color:#3b455c;font-size:15px}'
    + '.gl-item.new{background:#fdf6e3}.gl-item i{font-style:normal;font-size:12px;font-weight:700;color:#c62f2f;margin-left:6px}'
    + '.gl-cta{display:inline-block;background:#0e1b38;color:#fff!important;font-weight:700;border-radius:4px;padding:14px 28px;margin:4px 0 0}'
    + '.gl-bands{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px;margin:0 0 26px}.gl-band{margin:0}.gl-band svg{height:120px}'
    + '.gl-band .gl-row strong{font-size:24px;color:#0e1b38}.gl-foot{display:flex;justify-content:space-between;gap:8px;font-size:13px;color:#5a6377;margin-top:6px}'
    + '.gl-kind{display:inline-block;font-size:12px;font-weight:700;line-height:1.5;border-radius:4px;padding:1px 7px;margin-right:8px;background:#edf0f6;color:#33415f}.gl-kind.earn{background:#f3ead6;color:#6b4c10}.gl-kind.price{background:#fbe9e6;color:#9c2b20}.gl-kind.rate{background:#e4edfb;color:#1d4f9e}'
    + '.events small{white-space:nowrap;color:#5a6377}#menu-schedule .events{padding-left:0}'
    + '.gl-more{display:block;width:100%;font:700 16px/1.4 "Noto Sans KR",sans-serif;border:1px solid #d9d2c3;border-radius:4px;background:#fff;color:#0e1b38;padding:12px;margin:14px 0 0;cursor:pointer}'
    + '.gl-heat{position:relative}.gl-bar{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0 0 12px}'
    + '.gl-seg{display:flex;border:1px solid #d9d2c3;border-radius:99px;padding:3px;background:#fff}.gl-bar button{font:700 14px/1.4 "Noto Sans KR",sans-serif;border:0;border-radius:99px;background:none;color:#5a6377;padding:7px 13px;cursor:pointer;white-space:nowrap}'
    + '.gl-bar button:hover{color:#0e1b38}.gl-bar button[aria-pressed=true]{background:#0e1b38;color:#fff}.gl-bar .gl-full{border:1px solid #d9d2c3;background:#fff;color:#0e1b38;padding:10px 16px}'
    + '.gl-scale{display:flex;margin-left:auto;gap:3px;font-size:12px;color:#5a6377;text-align:center;font-variant-numeric:tabular-nums}.gl-scale i{display:block;width:34px;height:12px}'
    + '.gl-map{position:relative;height:760px;overflow:hidden}.gl-map>*{position:absolute;overflow:hidden;white-space:nowrap}'
    + '.gl-heat-sec h2 small{display:inline-block;font:700 16px/1.5 "Noto Sans KR",sans-serif;letter-spacing:0;color:#8a6420;margin-left:8px}.gl-panel{background:#232733;border-radius:6px}.gl-sector{font-size:13px;font-weight:700;line-height:22px;color:#fff;padding:0 6px}'
    + '.gl-cell{display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font-weight:700;line-height:1.25;text-shadow:0 1px 2px rgba(0,0,0,.35);font-variant-numeric:tabular-nums}.gl-cell:hover,.gl-cell.on{box-shadow:inset 0 0 0 2px #fff}'
    + '.gl-map .gl-tip{z-index:2;pointer-events:none;background:#fff;color:#17203a;border-radius:6px;padding:10px 14px;font-size:14px;line-height:1.6;box-shadow:0 6px 24px rgba(0,0,0,.35)}.gl-tip b{display:block;font-size:16px}'
    + '.gl-heat.full{position:fixed;inset:0;z-index:9999;background:#fff;padding:12px;display:flex;flex-direction:column}.gl-heat.full .gl-map{flex:1;height:auto}.gl-heat.full .gl-note{display:none}'
    + '@media(max-width:760px){.gl-map{height:1120px}.gl-bar button{padding:7px 10px;font-size:13px}.gl-scale{margin:0}.gl-scale i{width:30px}.gl-heat.full{overflow:auto}}'
    + '@media(max-width:760px){.gl-tiles{grid-template-columns:1fr 1fr}}@media(max-width:560px){.gl-item{grid-template-columns:50px 1fr;padding:12px 14px}.gl-head{padding:12px 14px}}';

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function note(box, text, url, label) {
    var p = el('p', 'gl-note', text);
    if (url) {
      var a = el('a', '', label);
      a.href = url; a.target = '_blank'; a.rel = 'noopener';
      p.append(' ', a);
    }
    box.append(p);
  }
  function video(box, prefix, title, tall) {
    var id = box.parentNode.dataset.yt.slice(2), w = el('div', 'gl-video' + (tall ? ' tall' : '')), f = el('iframe');
    f.title = title;
    f.allow = 'encrypted-media; fullscreen; picture-in-picture';
    f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.src = 'https://www.youtube-nocookie.com/embed/videoseries?list=' + prefix + id;
    w.append(f);
    box.append(w);
  }
  function quotes(box, list) {
    /* 위젯이 제 칸의 높이를 바꾸므로 바깥 칸에 줄 수만큼 높이를 정해 둡니다. */
    var frame = el('div', 'gl-tv'), w = el('div', 'tradingview-widget-container'), s = el('script');
    frame.style.height = 60 + list.reduce(function (n, g) { return n + 1 + g[1].length; }, 0) * 38 + 'px';
    s.src = 'https://s3.tradingview.com/external-embedding/embed-widget-market-quotes.js';
    s.async = true;
    s.text = JSON.stringify({
      width: '100%', height: '100%', locale: 'kr', colorTheme: 'light', showSymbolLogo: true,
      symbolsGroups: list.map(function (g) {
        return { name: g[0], symbols: g[1].map(function (x) { return { name: x[0], displayName: x[1] }; }) };
      })
    });
    w.append(el('div', 'tradingview-widget-container__widget'), s);
    frame.append(w);
    box.append(frame);
    note(box, '시세 제공: TradingView. 일부 시세는 늦게 표시될 수 있습니다.');
  }
  function korea(box) {
    var LINK = '실시간 지수는 네이버 증권에서 보기';
    data = data || fetch(MARKET, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
    data.then(function (m) {
      if (!m || !m.top) return note(box, '자료를 불러오지 못했습니다.', NAVER + 'sise/', LINK);
      var grid = el('div', 'gl-grid'), d = m.date.split('-');
      [['KOSPI', '코스피'], ['KOSDAQ', '코스닥']].forEach(function (k) {
        [['value', '거래대금 상위'], ['rise', '상승 상위'], ['fall', '하락 상위']].forEach(function (t) {
          var sec = el('section'), table = el('table');
          sec.append(el('h3', '', k[1] + ' ' + t[1]), table);
          m.top[k[0]][t[0]].forEach(function (x) {
            var tr = table.insertRow(), r = +x[2];
            tr.insertCell().textContent = x[0];
            tr.insertCell().textContent = (+x[1]).toLocaleString('ko-KR') + '원';
            var c = tr.insertCell();
            c.textContent = (r > 0 ? '+' : '') + r.toFixed(2) + '%';
            c.className = r > 0 ? 'gl-up' : r < 0 ? 'gl-down' : '';
          });
          grid.append(sec);
        });
      });
      box.append(grid);
      note(box, +d[1] + '월 ' + +d[2] + '일 마감 기준. 출처: 금융위원회 주식시세정보(공공데이터포털).', NAVER + 'sise/', LINK);
    });
  }
  var shorts = ['shorts', '시황 영상', function (b) { video(b, 'UUSH', '시황 영상', true); }];
  var VIEWS = {
    market: [
      ['korea', '국내 증시', korea],
      ['world', '해외 증시', function (b) {
        quotes(b, [['미국', [['FOREXCOM:SPXUSD', 'S&P 500'], ['FOREXCOM:NSXUSD', '나스닥 100'], ['FOREXCOM:DJI', '다우존스']]],
          ['아시아', [['INDEX:NKY', '닛케이 225'], ['HSI:HSI', '홍콩 항셍'], ['SSE:000001', '상하이 종합']]]]);
      }],
      ['fx', '환율·금리·유가', function (b) {
        quotes(b, [['환율', [['FX_IDC:USDKRW', '미국 달러'], ['FX_IDC:JPYKRW', '일본 엔(1엔)'], ['FX_IDC:EURKRW', '유로'], ['FX_IDC:CNYKRW', '중국 위안']]],
          ['금리', [['FRED:DGS10', '미국 국채 10년(%)'], ['FRED:DGS2', '미국 국채 2년(%)'], ['ECONOMICS:KRINTR', '한국 기준금리(%)']]],
          ['원자재', [['TVC:USOIL', 'WTI유'], ['TVC:UKOIL', '브렌트유'], ['OANDA:XAUUSD', '금']]]]);
      }],
      shorts,
      ['news', '증권 뉴스', NAVER + 'news/']
    ],
    youtube: [
      ['live', '라이브', function (b) { video(b, 'UULV', '라이브', false); }],
      shorts,
      ['all', '전체 영상', function (b) { video(b, 'UU', '전체 영상', false); }]
    ]
  };

  /* ---- 오늘 장 한눈에, 가장 빠른 시황, 밸류에이션 ---- */
  var SVG = 'http://www.w3.org/2000/svg';
  function load(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }
  function filled(f) { return f && f.updated && f.items.length ? f : null; }
  function backup() { return load(FEED_BACKUP + '?t=' + Math.floor(Date.now() / 60000)).then(filled); }
  function filings() {
    var late = new Promise(function (done) { setTimeout(done, 12000, null); });
    return Promise.race([load(FEED).then(filled), late]).then(function (f) { return f || backup(); });
  }
  function shape(tag, attrs) {
    var e = document.createElementNS(SVG, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  }
  function line(values, color, band) {
    var all = band ? values.concat(band) : values, lo = Math.min.apply(0, all), hi = Math.max.apply(0, all);
    var y = function (v) { return (38 - (v - lo) / (hi - lo || 1) * 36).toFixed(2); };
    var svg = shape('svg', { viewBox: '0 0 100 40', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    if (band) {
      svg.append(shape('rect', { x: 0, width: 100, y: y(band[1]), height: y(band[0]) - y(band[1]), fill: '#e9edf6' }));
      svg.append(shape('line', { x1: 0, x2: 100, y1: y(band[2]), y2: y(band[2]), stroke: '#7f8ba8', 'stroke-dasharray': '4 3', 'vector-effect': 'non-scaling-stroke' }));
    }
    svg.append(shape('polyline', { points: values.map(function (v, i) { return (i / (values.length - 1) * 100).toFixed(2) + ',' + y(v); }).join(' '), fill: 'none', stroke: color, 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' }));
    return svg;
  }
  var tone = function (v) { return v > 0 ? 'gl-up' : v < 0 ? 'gl-down' : ''; };
  var pct = function (v) { return (v > 0 ? '+' : '') + v.toFixed(2) + '%'; };
  var fix = function (v, n) { return v.toLocaleString('ko-KR', { minimumFractionDigits: n, maximumFractionDigits: n }); };
  var md = function (t) { return +t.slice(4, 6) + '/' + +t.slice(6, 8); };
  var ym = function (t) { return t.slice(0, 4) + '.' + t.slice(4, 6); };
  var last = function (a) { return a[a.length - 1]; };
  var change = function (a) { var n = a.length; return n > 1 ? (a[n - 1][1] / a[n - 2][1] - 1) * 100 : 0; };
  var minute = function (t) { return +t.slice(5, 7) + '/' + +t.slice(8, 10) + ' ' + t.slice(11, 16); };
  var won = function (v) { return fix(Math.abs(v), 0) + '억 순매' + (v < 0 ? '도' : '수'); };
  function box(parent, title, small, cls) {
    var b = el('section', 'gl-box' + (cls ? ' ' + cls : ''));
    if (title) {
      var h = el('h3', '', title);
      if (small) h.append(' ', el('small', '', small));
      b.append(h);
    }
    parent.append(b);
    return b;
  }
  function tile(parent, name, small, value, rate, values) {
    var t = el('div', 'gl-tile');
    t.append(el('b', '', name), el('small', '', small), el('strong', '', value), el('em', tone(rate), pct(rate)));
    if (values && values.length > 1) t.append(line(values, rate < 0 ? '#2560bd' : '#c62f2f'));
    parent.append(t);
    return t;
  }
  function widget(parent, name, config) {
    var w = el('div', 'tradingview-widget-container'), s = el('script');
    s.src = 'https://s3.tradingview.com/external-embedding/embed-widget-' + name + '.js';
    s.async = true;
    s.text = JSON.stringify(config);
    w.append(el('div', 'tradingview-widget-container__widget'), s);
    parent.append(w);
  }
  function cta(root) {
    var a = el('a', 'gl-cta', '무료방 신청');
    a.href = '/?menu=apply';
    root.append(a);
  }
  /* 업비트 공개 시세. 1분마다 다시 읽습니다. */
  function coin(place) {
    var api = 'https://api.upbit.com/v1/';
    function read() {
      if (document.hidden) return;
      load(api + 'ticker?markets=KRW-BTC,KRW-ETH').then(function (rows) {
        if (!rows) return;
        var at = new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit', hour12: false });
        place(rows, at);
      });
    }
    read();
    setInterval(read, 60000);
  }
  function summary(d) {
    var k = d.market.kospi, q = d.market.kosdaq, f = last(d.market.kospiForeign);
    var text = md(last(k)[0]) + ' 마감: 코스피 ' + fix(last(k)[1], 2) + ' (' + pct(change(k)) + '), 코스닥 ' + fix(last(q)[1], 2) + ' (' + pct(change(q)) + ')';
    return f[0] === last(k)[0] ? text + ', 외국인 코스피 ' + won(f[1]) : text;
  }
  function today(root) {
    var head = el('p', 'gl-stamp', '자료를 불러오는 중입니다'), key = el('div'), tiles = el('div', 'gl-tiles'), rest = el('div');
    root.append(head, key, tiles, rest);
    data = data || load(MARKET);
    Promise.all([load(DAILY), data, filings()]).then(function (all) {
      var d = all[0] || {}, m = all[1], f = all[2], mk = d.market;
      head.textContent = mk ? '국내 자료 ' + md(last(mk.kospi)[0]) + ' 마감 기준 · 하루 한 번 갱신' : '국내 자료를 불러오지 못했습니다';
      if (mk) {
        var k = box(key, '', '', 'gl-key');
        k.append(el('b', '', '한 줄 요약'), el('p', '', summary(d)));
        [['kospi', '코스피'], ['kosdaq', '코스닥']].forEach(function (x) {
          var a = mk[x[0]];
          tile(tiles, x[1], md(last(a)[0]) + ' 종가', fix(last(a)[1], 2), change(a), a.map(function (r) { return r[1]; }));
        });
      }
      for (var name in d.stocks || {}) {
        var a = d.stocks[name];
        tile(tiles, name, md(last(a)[0]) + ' 종가', fix(last(a)[1], 0) + '원', last(a)[2], a.map(function (r) { return r[1]; }));
      }
      [['NASDAQ:NVDA', '엔비디아'], ['NASDAQ:MU', '마이크론']].forEach(function (x) {
        var t = el('div', 'gl-tile tv');
        tiles.append(t);
        widget(t, 'mini-symbol-overview', { symbol: x[0], width: '100%', height: 178, locale: 'kr', dateRange: '1D', colorTheme: 'light', isTransparent: true, autosize: false, noTimeScale: true });
      });
      var coins = [tile(tiles, '비트코인', '업비트', '-', 0), tile(tiles, '이더리움', '업비트', '-', 0)];

      if (m && m.top) {
        var up = box(rest, '🎯 많이 오른 종목', +m.date.slice(5, 7) + '/' + +m.date.slice(8) + ' 마감, 코스피·코스닥 상승률 상위'), chips = el('div', 'gl-chips');
        m.top.KOSPI.rise.concat(m.top.KOSDAQ.rise).sort(function (a, b) { return b[2] - a[2]; }).slice(0, 8).forEach(function (x) {
          var c = el('span');
          c.append(el('b', '', x[0]), fix(x[1], 0) + '원 ', el('b', tone(x[2]), pct(x[2])));
          c.lastChild.style.display = 'inline';
          chips.append(c);
        });
        up.append(chips);
      }
      if (mk) [['코스피', 'kospi'], ['코스닥', 'kosdaq']].forEach(function (x) {
        var b = box(rest), row = el('div', 'gl-row'), g = last(mk[x[1] + 'Foreign']), v = last(mk[x[1] + 'Value']), r = el('span');
        /* 외국인 수급은 같은 날 자료일 때만 보여 줍니다. */
        var both = g && g[0] === v[0];
        row.append(el('span', '', x[0] + (both ? ' 수급 · ' : ' · ') + md(v[0])));
        if (both) r.append(el('b', tone(g[1]), '외국인 ' + won(g[1])), ' / ');
        r.append('거래대금 ' + (v[1] / 1e4).toFixed(1) + '조');
        row.append(r);
        b.append(row);
      });
      var tv = el('div');
      rest.append(tv);
      quotes(tv, [['미국 지수', [['FOREXCOM:DJI', '다우'], ['FOREXCOM:SPXUSD', 'S&P 500'], ['FOREXCOM:NSXUSD', '나스닥 100']]],
        ['환율·원자재', [['FX_IDC:USDKRW', '원/달러 환율'], ['OANDA:XAUUSD', '금(온스)'], ['TVC:USOIL', 'WTI 유가']]]]);
      tv.style.marginBottom = '14px';
      coin(function (rows, at) {
        rows.forEach(function (x, n) {
          var c = coins[n].children, rate = x.signed_change_rate;
          c[1].textContent = '업비트 ' + at + ' · 09시 대비';
          c[2].textContent = n ? fix(x.trade_price, 0) + '원' : fix(x.trade_price / 1e4, 0) + '만원';
          c[3].textContent = pct(rate * 100);
          c[3].className = tone(rate);
        });
      });
      ['KRW-BTC', 'KRW-ETH'].forEach(function (name, n) {
        var a = d.coins && d.coins[name];
        if (a) coins[n].append(line(a, last(a) < a[a.length - 2] ? '#2560bd' : '#c62f2f'));
      });

      var plan = box(rest, '증시 일정과 실적'), list = el('div', 'gl-lines'), src = document.querySelectorAll('#menu-schedule .events li');
      [].slice.call(src, 0, 3).forEach(function (li) { list.append(el('p', '', li.children[0].textContent + ' ' + li.children[1].textContent)); });
      if (f) f.items.filter(function (i) { return /잠정|손익구조/.test(i.x) && i.t.slice(0, 10) === f.items[0].t.slice(0, 10); }).slice(0, 6).forEach(function (i) {
        var p = el('p'), l = el('a', '', minute(i.t) + ' ' + i.c + ' ' + i.x);
        l.href = i.u; l.target = '_blank'; l.rel = 'noopener';
        p.append(l);
        list.append(p);
      });
      plan.append(list);
      cta(rest);
      note(rest, '자료: 금융위원회 시세정보(지수·거래대금·종목), 한국은행 경제통계시스템(외국인 수급), TradingView(미국·환율·원자재), 업비트(코인), 금융감독원 전자공시(실적). 작은 그래프는 최근 한 달 흐름이고, 엔비디아와 마이크론은 하루 흐름입니다.');
    });
  }

  function item(i, fresh) {
    var a = el('a', 'gl-item' + (fresh ? ' new' : '')), s = el('span'), b = el('b', '', (i.k ? '📌 ' : '') + i.c + ' ');
    a.href = i.u; a.target = '_blank'; a.rel = 'noopener';
    b.append(el('small', '', i.m));
    if (fresh) b.append(el('i', '', '새 소식'));
    s.append(b, el('span', '', i.x));
    a.append(el('time', '', i.t.slice(11, 16)), s);
    return a;
  }
  /* 위로 올라가는 공시·발표 목록. 가장 빠른 시황과 블로그 첫 화면이 함께 씁니다. */
  function rolling(parent, onRows) {
    var feed = el('section', 'gl-box gl-feed'), bar = el('div', 'gl-head'), text = el('div'), when = el('small', '', '불러오는 중'), stop = el('button', '', '멈춤'), roll = el('div', 'gl-roll');
    parent.append(feed);
    stop.type = 'button';
    text.append(el('h3', '', '⚡ 공시·발표 모아보기'), when);
    bar.append(text, stop);
    feed.append(bar, roll);

    /* 목록을 두 벌 이어 붙여 끝에 닿으면 처음으로 돌아갑니다. 마우스를 올리거나 직접 밀면 잠시 멈춥니다. */
    var seen = {}, first = true, settled = false, stamp = '', shown = '', half = 0, hold = 0, paused = matchMedia('(prefers-reduced-motion: reduce)').matches, over = false, at = 0;
    function draw(f) {
      var lists = [el('div'), el('div')], day = f.items[0].t.slice(0, 10), rows = f.items.filter(function (i) { return i.t.slice(0, 10) === day; });
      if (rows.length < 12) rows = f.items.slice(0, 40);
      lists[1].setAttribute('aria-hidden', 'true');
      lists.forEach(function (l, n) {
        var prev = '';
        rows.forEach(function (i) {
          if (i.t.slice(0, 10) !== prev && rows[0].t.slice(0, 10) !== last(rows).t.slice(0, 10)) l.append(el('p', 'gl-note', +i.t.slice(5, 7) + '월 ' + +i.t.slice(8, 10) + '일'));
          prev = i.t.slice(0, 10);
          var a = item(i, settled && !seen[i.u]);
          if (n) a.tabIndex = -1;
          l.append(a);
        });
      });
      rows.forEach(function (i) { seen[i.u] = 1; });
      first = false;
      roll.replaceChildren(lists[0], lists[1]);
      half = lists[1].offsetTop - lists[0].offsetTop;
      roll.scrollTop = at = 0;
      hold = Date.now() + 2500;
      if (onRows) onRows(rows, day);
    }
    function show(f) {
      if (!f || f.updated < shown) return;
      shown = f.updated;
      when.textContent = minute(f.updated) + '까지 모은 공시 · 자동 갱신';
      var now = f.items[0].u + f.items.length;
      if (now !== stamp) { stamp = now; draw(f); }
    }
    function read() {
      if (document.hidden) return;
      if (first) backup().then(show);
      filings().then(function (f) {
        if (f) show(f); else if (first) when.textContent = '공시를 불러오지 못했습니다';
        settled = !first;
      });
    }
    function label() { stop.textContent = paused ? '움직이기' : '멈춤'; }
    label();
    stop.onclick = function () { paused = !paused; over = false; label(); };
    roll.onmouseenter = function () { over = true; };
    roll.onmouseleave = function () { over = false; };
    roll.onfocusin = function () { hold = Date.now() + 8000; };
    ['wheel', 'touchstart', 'touchmove', 'keydown'].forEach(function (n) { roll.addEventListener(n, function () { hold = Date.now() + 5000; }, { passive: true }); });
    var before = 0;
    requestAnimationFrame(function step(t) {
      var gap = Math.min(t - before, 100);
      before = t;
      if (!paused && !over && Date.now() > hold && half > roll.clientHeight) {
        if (Math.abs(roll.scrollTop - at) > 2) at = roll.scrollTop;
        at += gap * 0.035;
        if (at >= half) at -= half;
        roll.scrollTop = at;
      }
      requestAnimationFrame(step);
    });
    read();
    setInterval(read, 60000);
    document.addEventListener('visibilitychange', read);
  }
  function flash(root) {
    var warn = box(root, '🚨 새 공시와 발표를 올라오는 대로 모읍니다', '', 'gl-alert');
    warn.append(el('p', '', '코스피·코스닥 상장사의 공시와 한국은행 발표입니다. 📌 표시는 계약, 증자, 실적, 거래정지처럼 주가에 영향을 줄 수 있는 공시입니다.'));
    var three = el('div', 'gl-three');
    root.append(three);
    var us = box(three, '🌅 미국 증시', '마지막 시세'), mid = box(three, '🚨 주요 공시', ''), end = box(three, '🌇 마감 시황', '');
    widget(us, 'market-overview', { width: '100%', height: 260, locale: 'kr', colorTheme: 'light', isTransparent: true, showSymbolLogo: false, showChart: false, dateRange: '1D',
      tabs: [{ title: '미국', symbols: [{ s: 'FOREXCOM:DJI', d: '다우' }, { s: 'FOREXCOM:SPXUSD', d: 'S&P 500' }, { s: 'FOREXCOM:NSXUSD', d: '나스닥 100' }] }] });
    var midList = el('div', 'gl-lines'), endList = el('div', 'gl-lines');
    mid.append(midList); end.append(endList);
    rolling(root, function (rows, day) {
      var main = rows.filter(function (i) { return i.k; });
      mid.querySelector('h3').replaceChildren('🚨 주요 공시 ', el('small', '', +day.slice(5, 7) + '/' + +day.slice(8) + ' ' + main.length + '건'));
      midList.replaceChildren();
      main.slice(0, 4).forEach(function (i) {
        var p = el('p'), a = el('a', '', i.t.slice(11, 16) + ' ' + i.c + ' ' + i.x);
        a.href = i.u; a.target = '_blank'; a.rel = 'noopener';
        p.append(a);
        midList.append(p);
      });
    });

    data = data || load(MARKET);
    Promise.all([load(DAILY), data]).then(function (all) {
      var d = all[0], m = all[1];
      if (d && d.market) endList.append(el('p', '', summary(d)));
      if (d && d.stocks) endList.append(el('p', '', Object.keys(d.stocks).map(function (n) { var a = last(d.stocks[n]); return n + ' ' + fix(a[1], 0) + '원 (' + pct(a[2]) + ')'; }).join(' · ')));
      if (m) endList.append(el('p', '', '코스피 상승 ' + +m.markets.KOSPI.up + ' · 하락 ' + +m.markets.KOSPI.down + ', 코스닥 상승 ' + +m.markets.KOSDAQ.up + ' · 하락 ' + +m.markets.KOSDAQ.down));
      if (m && m.top) endList.append(el('p', '', '상승 상위: ' + m.top.KOSPI.rise.concat(m.top.KOSDAQ.rise).sort(function (a, b) { return b[2] - a[2]; }).slice(0, 4).map(function (x) { return x[0] + ' ' + pct(x[2]); }).join(' · ')));
      if (m) end.querySelector('h3').append(' ', el('small', '', +m.date.slice(5, 7) + '/' + +m.date.slice(8)));
    });

    cta(root);
    note(root, '자료: 금융감독원 전자공시시스템(DART) 최근공시, 한국은행 보도자료, 한국은행 경제통계시스템, 금융위원회 주식시세정보, TradingView.');
  }

  function value(root) {
    var bands = el('div', 'gl-bands'), title = el('h3', 'gl-sec', '🚢 수출 데이터 '), tiles = el('div', 'gl-tiles');
    root.append(bands, title, tiles);
    load(DAILY).then(function (d) {
      if (!d || !d.valuation) { bands.append(el('p', '', '자료를 불러오지 못했습니다.')); title.remove(); return; }
      [['per', '코스피 PER', '배', 1], ['dividend', '코스피 배당수익률', '%', -1]].forEach(function (x) {
        var a = d.valuation[x[0]], v = a.map(function (r) { return r[1]; }), n = v.length, avg = v.reduce(function (s, y) { return s + y; }, 0) / n;
        var sd = Math.sqrt(v.reduce(function (s, y) { return s + (y - avg) * (y - avg); }, 0) / n), cur = last(v), z = (cur - avg) / sd * x[3];
        var b = box(bands, '', '', 'gl-band'), top = el('div', 'gl-row'), name = el('b', '', x[1] + ' '), foot = el('div', 'gl-foot');
        name.append(el('small', '', ym(last(a)[0]) + ' 월말'));
        top.append(name, el('strong', '', cur.toFixed(2) + x[2]));
        b.append(top, el('b', z < -1 ? 'gl-down' : z > 1 ? 'gl-up' : '', z < -1 ? '싼 편 (평균에서 1σ 넘게 벗어남)' : z > 1 ? '비싼 편 (평균에서 1σ 넘게 벗어남)' : '보통 (평균 ±1σ 안)'));
        b.append(line(v, '#b98d3c', [avg - sd, avg + sd, avg]));
        foot.append(el('span', '', ym(a[0][0])), el('span', '', '10년 평균 ' + avg.toFixed(2) + x[2] + ' (띠 ' + (avg - sd).toFixed(2) + '~' + (avg + sd).toFixed(2) + ')'), el('span', '', '최근'));
        b.append(foot);
      });
      var names = Object.keys(d.exports || {});
      if (!names.length) return title.remove();
      title.append(el('small', '', ym(last(d.exports[names[0]])[0]) + ' 수출금액지수, 한국은행 (매달 갱신)'));
      names.forEach(function (n) {
        var a = d.exports[n], now = last(a), old = a.filter(function (r) { return +r[0] === +now[0] - 100; })[0];
        if (!old) return;
        var t = tile(tiles, n, '1년 전 같은 달보다', '', (now[1] / old[1] - 1) * 100, a.slice(-13).map(function (r) { return r[1]; }));
        t.children[2].textContent = pct((now[1] / old[1] - 1) * 100);
        t.children[2].className = tone(now[1] - old[1]);
        t.children[3].textContent = '지수 ' + fix(now[1], 1);
        t.children[3].className = '';
      });
      cta(root);
      note(root, '자료: 한국은행 경제통계시스템. 점선은 10년 평균, 옅은 띠는 평균 ±1 표준편차입니다. 배당수익률은 높을수록 주가가 싼 편입니다. 수출 지수는 달러 수출금액을 지수로 나타낸 값입니다.');
    });
  }
  /* 주식 히트맵. 자료는 scripts/update_heatmap.py가 만든 heatmap.json입니다.
     칸 넓이는 시가총액의 제곱근입니다. 시가총액 그대로 그리면 삼성전자와 SK하이닉스가 화면을 거의 다 차지합니다. */
  function heatmap(root) {
    var NAMES = [['1일', 3], ['1주', 6], ['1개월', 12], ['3개월', 20], ['6개월', 30], ['올해', 40], ['1년', 50]];
    var wrap = el('div', 'gl-heat'), bar = el('div', 'gl-bar'), map = el('div', 'gl-map'), scale = el('div', 'gl-scale'), full = el('button', 'gl-full', '전체 화면'), tip = el('div', 'gl-tip');
    var market = -1, term = 0, d;
    function choose(list, now, set) {
      var seg = el('div', 'gl-seg');
      list.forEach(function (x) {
        var b = el('button', '', x[0]);
        b.type = 'button';
        b.setAttribute('aria-pressed', x[1] === now);
        b.onclick = function () {
          [].forEach.call(seg.children, function (c) { c.setAttribute('aria-pressed', c === b); });
          set(x[1]);
          draw();
        };
        seg.append(b);
      });
      bar.append(seg);
    }
    function color(rate) {
      if (rate == null) return '#5b5f6b';
      var t = Math.max(-1, Math.min(1, rate / NAMES[term][1])), to = t < 0 ? [229, 50, 56] : [31, 160, 74], from = [65, 69, 84];
      return 'rgb(' + from.map(function (c, i) { return Math.round(c + (to[i] - c) * Math.abs(t)); }).join(',') + ')';
    }
    /* 넓이가 큰 순서로 넣으면서 칸이 정사각형에 가깝도록 줄을 나눕니다. */
    function split(list, x, y, w, h) {
      var out = [], sum = list.reduce(function (s, i) { return s + i.v; }, 0), k = w * h / sum, at = 0;
      while (at < list.length) {
        var side = Math.min(w, h), row = 0, n = at, worst = Infinity;
        while (n < list.length) {
          var next = row + list[n].v * k, r = Math.max(side * side * list[at].v * k / (next * next), next * next / (side * side * list[n].v * k));
          if (r > worst) break;
          worst = r; row = next; n++;
        }
        var thick = row / side, pos = 0;
        for (; at < n; at++) {
          var len = list[at].v * k / thick;
          out.push(w >= h ? [list[at], x, y + pos, thick, len] : [list[at], x + pos, y, len, thick]);
          pos += len;
        }
        if (w >= h) { x += thick; w -= thick; } else { y += thick; h -= thick; }
      }
      return out;
    }
    /* 두 줄로 나눌 자리. 띄어쓰기나 영문과 한글 사이를 먼저 찾고, 영문 단어 안에서는 자르지 않습니다. */
    function fold(name) {
      var best = name.length, score = Infinity;
      for (var c = 1; c < name.length; c++) {
        var a = name.charAt(c - 1), b = name.charAt(c), latin = /[\w&.-]/;
        if (latin.test(a) && latin.test(b)) continue;
        var s = Math.abs(c - name.length / 2) - (a === ' ' || latin.test(a) !== latin.test(b) ? 1.2 : 0);
        if (s < score) { score = s; best = c; }
      }
      return best;
    }
    function put(e, x, y, w, h) {
      e.style.cssText += 'left:' + x + 'px;top:' + y + 'px;width:' + Math.max(0, w) + 'px;height:' + Math.max(0, h) + 'px;';
      map.append(e);
    }
    function show(e, i) {
      [].forEach.call(map.querySelectorAll('.on'), function (c) { c.classList.remove('on'); });
      e.classList.add('on');
      var r = i[6][term], line = el('span', '', NAMES[term][0] + ' ' + (r == null ? '자료 없음' : pct(r)));
      line.style.fontWeight = 700;
      tip.replaceChildren(el('b', '', i[1]), line, ' · ' + fix(i[5], 0) + '원', el('br'), (i[2] ? '코스닥' : '코스피') + ' · 시가총액 ' + (i[4] >= 1e4 ? fix(i[4] / 1e4, 1) + '조' : fix(i[4], 0) + '억') + '원');
      line.style.color = r > 0 ? '#1a7f3c' : r < 0 ? '#c62f2f' : '';
      map.append(tip);
      var x = e.offsetLeft + e.offsetWidth / 2 - tip.offsetWidth / 2, y = e.offsetTop - tip.offsetHeight - 6;
      tip.style.left = Math.max(4, Math.min(x, map.clientWidth - tip.offsetWidth - 4)) + 'px';
      tip.style.top = (y < 4 ? Math.min(e.offsetTop + e.offsetHeight + 6, map.clientHeight - tip.offsetHeight - 4) : y) + 'px';
    }
    function draw() {
      var W = map.clientWidth, H = map.clientHeight, small = W < 700, groups = {};
      if (!d || !W) return;
      map.replaceChildren();
      d.items.filter(function (i) { return market < 0 || i[2] === market; }).sort(function (a, b) { return b[4] - a[4]; })
        .slice(0, Math.max(50, Math.min(170, Math.round(W * H / (small ? 6000 : 6600))))).forEach(function (i) { (groups[i[3]] = groups[i[3]] || []).push({ v: Math.sqrt(i[4]), i: i }); });
      var sectors = Object.keys(groups).map(function (s) { return { s: s, list: groups[s], v: groups[s].reduce(function (n, x) { return n + x.v; }, 0) }; }).sort(function (a, b) { return b.v - a.v; });
      /* 섹터끼리 떨어져 보이도록 사이를 비웁니다. */
      var gap = small ? 8 : 12;
      split(sectors, 0, 0, W + gap, H + gap).forEach(function (g) {
        g[3] -= gap; g[4] -= gap;
        put(el('div', 'gl-panel'), g[1], g[2], g[3], g[4]);
        var now = 0, old = 0, title = el('div', 'gl-sector', d.sectors[g[0].s] + ' ');
        /* 업종 등락률은 화면에 보이는 칸 수와 상관없이 그 업종의 모든 종목으로 셉니다. */
        d.items.forEach(function (i) { var r = i[6][term]; if (i[3] === +g[0].s && (market < 0 || i[2] === market) && r != null) { now += i[4]; old += i[4] / (1 + r / 100); } });
        if (old) title.append(pct((now / old - 1) * 100));
        title.title = title.textContent;
        title.style.fontSize = Math.max(8, Math.min(13, (g[3] - 12) / (title.textContent.length * .72))) + 'px';
        put(title, g[1], g[2], g[3], 22);
        split(g[0].list, g[1] + 2, g[2] + 23, g[3] - 4, g[4] - 25).forEach(function (c) {
          var i = c[0].i, r = i[6][term], w = c[3] - 2, h = c[4] - 2, cell = el('div', 'gl-cell');
          var size = Math.min(24, (w - 6) / (i[1].length * .95), h / 2.7), cut = fold(i[1]), two = Math.min(13, (w - 4) / (Math.max(cut, i[1].length - cut) * .98), h / 4), text = r == null ? '-' : pct(r), lines = [i[1]];
          /* 이름이 길어 글씨가 너무 작아지면 두 줄로 나눕니다. */
          if (size < 10 && two > size) { size = two; lines = [i[1].slice(0, cut), i[1].slice(cut)]; }
          cell.style.background = color(r);
          cell.setAttribute('role', 'img');
          cell.setAttribute('aria-label', i[1] + ' ' + text);
          if (size >= 5.5) {
            var rate = el('span', '', text);
            lines.forEach(function (t) { var name = el('span', '', t); name.style.fontSize = size + 'px'; cell.append(name); });
            rate.style.fontSize = Math.min(Math.max(9, size * .72), (w - 4) / (text.length * .6)) + 'px';
            cell.append(rate);
          }
          cell.onmouseenter = cell.onclick = function () { show(cell, i); };
          put(cell, c[1] + 1, c[2] + 1, w, h);
        });
      });
      scale.replaceChildren.apply(scale, [-1, -.5, 0, .5, 1].map(function (t) {
        var v = NAMES[term][1] * t, s = el('span'), i = el('i');
        i.style.background = color(v);
        s.append(i, (v > 0 ? '+' : '') + v + '%');
        return s;
      }));
    }
    function leave() {
      wrap.classList.remove('full');
      document.documentElement.style.overflow = '';
      full.textContent = '전체 화면';
      if (document.fullscreenElement) document.exitFullscreen();
    }
    choose([['전체', -1], ['코스피', 0], ['코스닥', 1]], market, function (v) { market = v; });
    choose(NAMES.map(function (n, i) { return [n[0], i]; }), term, function (v) { term = v; });
    full.type = 'button';
    full.onclick = function () {
      if (wrap.classList.contains('full')) return leave();
      wrap.classList.add('full');
      document.documentElement.style.overflow = 'hidden';
      full.textContent = '닫기';
      if (wrap.requestFullscreen) wrap.requestFullscreen().catch(function () {});
    };
    document.addEventListener('fullscreenchange', function () { if (!document.fullscreenElement) leave(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && wrap.classList.contains('full')) leave(); });
    map.onmouseleave = function () { tip.remove(); [].forEach.call(map.querySelectorAll('.on'), function (c) { c.classList.remove('on'); }); };
    bar.append(full, scale);
    wrap.append(bar, map);
    root.append(wrap);
    load(HEATMAP).then(function (json) {
      if (!json || !json.items) { (root.closest('.gl-heat-sec') || root).remove(); return; }
      d = json;
      var title = document.querySelector('.gl-heat-sec h2'), day = +d.date.slice(5, 7) + '월 ' + +d.date.slice(8) + '일';
      if (title) title.append(' ', el('small', '', day + ' 마감 기준'));
      note(wrap, day + ' 마감 기준. 자료: 금융위원회 주식시세정보, 한국거래소 KIND(업종).');
      new ResizeObserver(draw).observe(map);
      draw();
    });
  }
  var PAGES = { heatmap: heatmap, today: today, flash: flash, value: value, feed: function (root) { root.classList.add('gl-fill'); rolling(root); } };

  function build(root) {
    var page = PAGES[root.dataset.live];
    if (page) {
      root.replaceChildren();
      root.className = 'gl-page';
      root.dataset.ready = '1';
      return page(root);
    }
    var yt = /^UC[\w-]{22}$/.test(root.dataset.yt || '');
    var views = VIEWS[root.dataset.live].filter(function (v) { return yt || !/shorts|live|all/.test(v[0]); });
    if (!views.length) return;
    var tabs = el('div', 'gl-tabs'), panel = el('div'), buttons = {};
    function open(key) {
      var v = views.filter(function (x) { return x[0] === key && typeof x[2] === 'function'; })[0] || views[0];
      for (var k in buttons) buttons[k].setAttribute('aria-pressed', k === v[0]);
      /* 늦게 온 자료가 다른 탭에 섞이지 않도록 매번 새 칸에 그립니다. */
      var next = el('div');
      panel.replaceWith(next);
      panel = next;
      v[2](panel);
    }
    views.forEach(function (v) {
      var b;
      if (typeof v[2] === 'string') {
        b = el('a', '', v[1] + ' ↗');
        b.href = v[2]; b.target = '_blank'; b.rel = 'noopener';
      } else {
        b = el('button', '', v[1]);
        b.type = 'button';
        b.onclick = function () { open(v[0]); };
        buttons[v[0]] = b;
      }
      tabs.append(b);
    });
    root.replaceChildren(tabs, panel);
    root.className = '';
    root.dataset.ready = '1';
    open(/([a-z]+)$/.test(location.hash) ? RegExp.$1 : '');
    root.openTab = open;
  }
  /* 증시 일정: 테마가 그린 휴장일·만기일에 schedule.json의 실적·물가·금리 일정을 섞습니다. 못 읽으면 원래 목록이 남습니다.
     events는 [한국 날짜, 한국 시각, 종류, 내용], pending은 [종류, 내용, 1년 전 발표일, 이 날짜가 지나면 숨김]입니다. */
  function plan() {
    var page = document.querySelector('#menu-schedule ul.events'), KINDS = { base: '휴장·만기', earn: '실적', price: '물가', rate: '금리' };
    if (!page) return;
    load(SCHEDULE).then(function (d) {
      if (!d || !d.events) return;
      var day = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10), kind = '', all = false;
      var rows = [].map.call(page.children, function (li) { return [li.children[0].dateTime, '', 'base', li.children[1].textContent]; })
        .concat(d.events).filter(function (e) { return e[0] >= day; })
        .sort(function (a, b) { return a[0] + a[1] < b[0] + b[1] ? -1 : a[0] + a[1] > b[0] + b[1] ? 1 : 0; });
      var wait = (d.pending || []).filter(function (p) { return p[3] >= day; });
      var ymd = function (t) { return +t.slice(0, 4) + '. ' + +t.slice(5, 7) + '. ' + +t.slice(8) + '.'; };
      function tag(k) { return el('span', 'gl-kind ' + k, KINDS[k]); }
      function fill(ul, list) {
        ul.replaceChildren.apply(ul, list.map(function (e) {
          var li = el('li'), t = el('time', '', ymd(e[0]).slice(2) + ' (' + '일월화수목금토'.charAt(new Date(e[0] + 'T00:00:00Z').getUTCDay()) + ')'), s = el('span');
          t.dateTime = e[0];
          s.append(tag(e[2]), ' ' + e[3] + (e[1] ? ' ' + e[1] : ''));
          li.append(t, s);
          return li;
        }));
      }
      document.querySelectorAll('ul.events').forEach(function (ul) {
        if (ul !== page) fill(ul, rows.slice(0, +ul.dataset.limit || rows.length));
      });

      var tabs = el('div', 'gl-tabs'), more = el('button', 'gl-more', '이후 일정 모두 보기'), later = el('div'), list = el('ul', 'events');
      function draw() {
        var hit = function (k) { return !kind || k === kind; }, shown = rows.filter(function (e) { return hit(e[2]); }), left = wait.filter(function (p) { return hit(p[0]); });
        fill(page, all ? shown : shown.slice(0, 15));
        more.style.display = all || shown.length <= 15 ? 'none' : '';
        later.style.display = left.length ? '' : 'none';
        list.replaceChildren.apply(list, left.map(function (p) {
          var li = el('li'), s = el('span');
          s.append(tag(p[0]), ' ' + p[1]);
          if (p[2]) s.append(' ', el('small', '', '(1년 전 발표 ' + ymd(p[2]) + ')'));
          li.append(el('time', '', '날짜 미정'), s);
          return li;
        }));
        [].forEach.call(tabs.children, function (b) { b.setAttribute('aria-pressed', b.value === kind); });
      }
      [['', '전체']].concat(Object.keys(KINDS).map(function (k) { return [k, KINDS[k]]; })).forEach(function (k) {
        var b = el('button', '', k[1]);
        b.type = 'button';
        b.value = k[0];
        b.onclick = function () { kind = k[0]; all = false; draw(); };
        tabs.append(b);
      });
      more.type = 'button';
      more.onclick = function () { all = true; draw(); };
      later.append(el('h2', '', '아직 날짜가 발표되지 않은 일정'), list);
      page.before(tabs);
      page.after(more);
      page.parentNode.after(later);
      note(later.parentNode, '날짜와 시각은 한국 시간이며 ' + ymd(d.checked) + ' 확인 기준입니다. 발표 기관이나 회사 사정으로 바뀔 수 있습니다. 1년 전 발표일은 현지 날짜입니다. 자료: 한국은행, 국가데이터처, 미국 연방준비제도, 미국 노동통계국, 미국 경제분석국, 각 회사 공지.');
      var lead = document.querySelector('#menu-schedule .page-head p');
      if (lead) lead.textContent = '휴장일과 만기일, 주요 기업 실적, 물가지표, 금리 결정을 한곳에서 확인하세요.';
      draw();
    });
  }
  /* 숨은 화면은 건너뜁니다. 화면이 바뀌면 grLive()를 다시 부릅니다. */
  window.grLive = function () {
    document.querySelectorAll('[data-live]').forEach(function (r) {
      if (!r.dataset.ready && r.offsetParent) build(r);
    });
  };
  document.head.append(el('style', '', css));
  /* 블로그 첫 화면의 대문 바로 아래에 히트맵 자리를 만듭니다. */
  var hero = document.querySelector('.home > .hero');
  if (hero) {
    var sec = el('section', 'wrap sec gl-heat-sec'), head = el('div', 'sec-head'), place = el('div');
    place.dataset.live = 'heatmap';
    head.append(el('h2', '', '주식 히트맵'));
    sec.append(head, place);
    hero.after(sec);
  }
  window.grLive();
  plan();
})();
