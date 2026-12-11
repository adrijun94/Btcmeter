(function () {
  'use strict';
  const { DAY, dayStart, loadDaily, readCache, startLive } = window.BTCData;
  const C = window.BTCChart;
  const $ = (id) => document.getElementById(id);
  const ANCHOR_KEY = 'btcmeter.anchors.v1';
  const COVID_SEARCH = [Date.UTC(2020, 1, 15), Date.UTC(2020, 3, 15)];
  const RECENT_DAYS = 90;
  const I = window.I18N, t = I.t;
  const MODE_KEY = 'btcmeter.ymode';
  const fmtPct = (v) => (v >= 0 ? '+' : '−') + new Intl.NumberFormat(I.locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(Math.abs(v * 100)) + ' %';
  const fmtTime = (d) => new Intl.DateTimeFormat(I.locale, { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(d);
  let yMode = (() => { try { return localStorage.getItem(MODE_KEY) === 'norm' ? 'norm' : 'prices'; } catch (_) { return 'prices'; } })();
  let status = { kind: '', via: '' };

  let candles = readCache();
  let live = null;           // último tick
  let lastFetch = 0, source = '';
  let manual = loadManual();
  let chart = null, redrawTimer = null;

  function loadManual() { try { return JSON.parse(localStorage.getItem(ANCHOR_KEY)) || {}; } catch (_) { return {}; } }
  function saveManual() { try { localStorage.setItem(ANCHOR_KEY, JSON.stringify(manual)); } catch (_) {} }
  const toInput = (t) => new Date(t).toISOString().slice(0, 10);
  const fromInput = (s) => { const t = Date.parse(s + 'T00:00:00Z'); return Number.isFinite(t) ? t : null; };

  function anchors() {
    const today = dayStart(Date.now());
    const a = manual.a ?? C.lowestDay(candles, COVID_SEARCH[0], COVID_SEARCH[1]);
    const b = manual.b ?? C.lowestDay(candles, today - RECENT_DAYS * DAY, today);
    return { a, b };
  }

  // Aplica el precio en directo a la vela de hoy (UTC).
  function applyLive() {
    if (!live || !candles.length) return;
    const today = dayStart(live.at);
    const last = candles[candles.length - 1];
    if (last.t === today) {
      last.c = live.price; last.h = Math.max(last.h, live.price); last.l = Math.min(last.l, live.price);
    } else if (last.t === today - DAY) {
      candles.push({ t: today, o: last.c, h: Math.max(last.c, live.price), l: Math.min(last.c, live.price), c: live.price });
    }
  }

  function stat(k, v, n, cls) {
    return `<div class="stat"><div class="k">${k}</div><div class="v ${cls || ''}">${v}</div>${n ? `<div class="n">${n}</div>` : ''}</div>`;
  }

  function render() {
    if (!candles.length) return;
    applyLive();
    const { a, b } = anchors();
    if (a == null || b == null) { $('chartMsg').textContent = t('msg.noData'); return; }
    const m = C.compute(candles, a, b);
    if (!m.baseA || !m.baseB) { $('chartMsg').textContent = t('msg.noBase'); return; }
    $('chartMsg').textContent = '';
    const labels = { a: 'BTC · ' + C.fmtMonth.format(a), b: 'BTC · ' + C.fmtMonth.format(b) };
    if (!chart) { chart = C.create($('chart'), $('tip'), labels, onZoom); chart.setMode(yMode); }
    chart.update(m, labels);

    $('legend').innerHTML =
      `<span><b style="background:${C.COLORS.covid}"></b>${labels.a} (${t('legend.covid')})</span>` +
      `<span><b style="background:${C.COLORS.now}"></b>${labels.b} (${t('legend.now')})</span>`;
    $('anchorA').value = toInput(a); $('anchorB').value = toInput(b);
    $('dataTable').innerHTML = C.tableHTML(m, labels);

    // Cifras clave
    const price = live ? live.price : candles[candles.length - 1].c;
    const ath = candles.reduce((mx, c) => Math.max(mx, c.h), 0);
    const iNow = C.lastIdx(m.yb), dNow = iNow >= 0 ? m.xs[iNow] : 0;
    const covidSame = m.ya[iNow], iHalf = m.xs.indexOf(182), covidHalf = m.ya[iHalf];
    let html = '';
    html += stat(t('stat.fromLow'), fmtPct(price / m.baseB - 1), t('stat.lowNote', { price: C.fmtUSD.format(m.baseB), date: C.fmtDate.format(b) }), price >= m.baseB ? 'up' : 'down');
    html += stat(t('stat.days'), String(dNow), t('stat.timesLow', { x: C.fmtMult(price / m.baseB) }));
    if (covidSame != null) html += stat(t('stat.sameDay', { d: C.fmtX(dNow) }), C.fmtMult(covidSame), `${C.fmtDate.format(a + dNow * DAY)} · ${C.fmtUSD.format(m.pa[iNow])}`);
    if (covidHalf != null) html += stat(t('stat.half'), C.fmtMult(covidHalf), `${C.fmtDate.format(a + 182 * DAY)} · ${C.fmtUSD.format(m.pa[iHalf])}`);
    html += stat(t('stat.fromAth'), fmtPct(price / ath - 1), t('stat.athNote', { price: C.fmtUSD.format(ath) }), 'down');
    $('stats').innerHTML = html;

    $('chartFoot').textContent = t('foot.text', { source: source || t('foot.saved') }) +
      (live ? ' ' + t('foot.last', { time: fmtTime(live.at), via: live.via }) : '');
    $('chartSub').textContent = t(yMode === 'norm' ? 'chart.sub.norm' : 'chart.sub.prices');
  }

  function scheduleRender() {
    if (redrawTimer) return;
    redrawTimer = setTimeout(() => { redrawTimer = null; render(); }, 1000);
  }

  async function refresh() {
    lastFetch = Date.now();
    const res = await loadDaily(candles);
    if (res.candles.length) {
      candles = res.candles; source = res.source;
      render();
    } else if (!candles.length) {
      $('chartMsg').textContent = t('msg.failed');
      setTimeout(refresh, 60000);
    }
  }

  let headerFrame = 0;
  function onTick(tick) {
    const first = !live;
    if (!(tick.open24h > 0) && live) tick.open24h = live.open24h;
    live = tick;
    if (!headerFrame) headerFrame = requestAnimationFrame(() => {
      headerFrame = 0;
      $('livePrice').textContent = C.fmtUSD.format(live.price);
      if (live.open24h > 0) {
        const ch = live.price / live.open24h - 1, el = $('liveChange');
        el.textContent = fmtPct(ch) + ' ' + t('chg.24h'); el.className = 'ticker-chg ' + (ch >= 0 ? 'up' : 'down');
      }
      document.title = C.fmtUSD.format(live.price) + ' · BTCmeter';
    });
    if (first) render(); else scheduleRender();
  }

  function onStatus(kind, via) {
    status = { kind, via: via || status.via };
    const el = $('liveStatus');
    el.className = 'status ' + kind;
    el.querySelector('span').textContent = kind === 'live' ? t('status.live', { via: status.via }) : t('status.' + kind);
  }

  // ---- controles del gráfico ----
  function onZoom(z) {
    $('zoomUndo').disabled = !z.canUndo;
    $('zoomReset').disabled = !z.zoomed;
  }
  function choose(group, btn) { group.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === btn)); }
  $('rangeButtons').querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => {
    choose($('rangeButtons'), btn);
    chart && chart.setRange(btn.dataset.range);
  }));
  function setYMode(m) {
    yMode = m;
    try { localStorage.setItem(MODE_KEY, m); } catch (_) {}
    choose($('yModeButtons'), $('yModeButtons').querySelector(`[data-ymode="${m}"]`));
    $('chartSub').textContent = t(m === 'norm' ? 'chart.sub.norm' : 'chart.sub.prices');
    chart && chart.setMode(m);
  }
  $('yModeButtons').querySelectorAll('button').forEach(btn => btn.addEventListener('click', () => setYMode(btn.dataset.ymode)));
  $('zoomIn').addEventListener('click', () => chart && chart.zoomIn());
  $('zoomOut').addEventListener('click', () => chart && chart.zoomOut());
  $('zoomUndo').addEventListener('click', () => chart && chart.undo());
  $('zoomReset').addEventListener('click', () => chart && chart.reset());

  // Pantalla completa: la API del navegador si existe; si no (iPhone), la tarjeta ocupa toda la ventana.
  const card = $('grafico');
  function setMax(on) {
    card.classList.toggle('max', on);
    document.body.classList.toggle('has-max', on);
    const b = $('fullBtn');
    b.dataset.i18nTitle = on ? 'full.off' : 'full.on';
    b.textContent = on ? '✕' : '⛶';
    I.apply();
    setTimeout(() => chart && chart.resize(), 60);
  }
  $('fullBtn').addEventListener('click', async () => {
    const on = !card.classList.contains('max');
    if (on) {
      setMax(true);
      try { if (card.requestFullscreen) await card.requestFullscreen(); } catch (_) {}
    } else {
      if (document.fullscreenElement) { try { await document.exitFullscreen(); } catch (_) {} }
      setMax(false);
    }
  });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && card.classList.contains('max')) setMax(false); else chart && chart.resize(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && card.classList.contains('max')) setMax(false); });

  $('anchorA').addEventListener('change', e => { manual.a = fromInput(e.target.value) ?? undefined; saveManual(); render(); });
  $('anchorB').addEventListener('change', e => { manual.b = fromInput(e.target.value) ?? undefined; saveManual(); render(); });
  $('anchorsAuto').addEventListener('click', () => { manual = {}; saveManual(); render(); });
  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => chart && chart.resize(), 150); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - lastFetch > 5 * 60000) refresh();
  });

  // ---- idioma ----
  const sel = $('langSelect');
  sel.innerHTML = Object.entries(I.LANGS).map(([k, v]) => `<option value="${k}">${v.name}</option>`).join('');
  sel.value = I.lang;
  sel.addEventListener('change', () => I.set(sel.value));
  I.onChange(() => {
    if (status.kind) onStatus(status.kind, status.via);
    else $('liveStatus').querySelector('span').textContent = t('status.connecting');
    if (chart) { render(); chart.rebuild(); }
    window.BTCNews.renderPosts($('posts'));
    window.BTCNews.renderHeadlines($('headlines'), $('headlinesInfo'));
    if (live) onTick(live);
  });
  I.apply();
  $('liveStatus').querySelector('span').textContent = t('status.connecting');
  $('headlinesInfo').textContent = t('head.info');
  if (!candles.length) $('chartMsg').textContent = t('msg.loading');
  setYMode(yMode);

  // Arranque
  if (candles.length) render();
  refresh();
  setInterval(refresh, 5 * 60000);                // velas: cada 5 min
  startLive(onTick, onStatus);                     // precio: en directo
  window.BTCNews.renderPosts($('posts'));
  window.BTCNews.renderHeadlines($('headlines'), $('headlinesInfo'));
  setInterval(() => window.BTCNews.renderHeadlines($('headlines'), $('headlinesInfo')), 5 * 60000);
})();
