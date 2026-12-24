/* 시황과 유튜브를 홈페이지 안에서 보여 줍니다. 공개 홈페이지, 구글 블로그, 워드프레스가 함께 씁니다.
   <div data-live="market" data-yt="유튜브 채널 번호(UC…)"> 안의 링크를 탭 화면으로 바꿉니다. 이 파일을 못 읽으면 원래 링크가 그대로 남습니다. */
(function () {
  var MARKET = 'https://geumyungrecipe.github.io/market.json', data;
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
    + '.gl-up{color:#c62f2f}.gl-down{color:#2560bd}';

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

  function build(root) {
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
  /* 숨은 화면은 건너뜁니다. 화면이 바뀌면 grLive()를 다시 부릅니다. */
  window.grLive = function () {
    document.querySelectorAll('[data-live]').forEach(function (r) {
      if (!r.dataset.ready && r.offsetParent) build(r);
    });
  };
  document.head.append(el('style', '', css));
  window.grLive();
})();
