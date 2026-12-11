(function () {
  'use strict';
  const { DAY, dayStart, loadDaily, readCache, startLive } = window.BTCData;
  const C = window.BTCChart;
  const $ = (id) => document.getElementById(id);
  const ANCHOR_KEY = 'btcmeter.anchors.v1';
  const COVID_SEARCH = [Date.UTC(2020, 1, 15), Date.UTC(2020, 3, 15)];
  const RECENT_DAYS = 90;
  const fmtPct = (v) => (v >= 0 ? '+' : '−') + Math.abs(v * 100).toFixed(1).replace('.', ',') + ' %';
  const fmtTime = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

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
    if (a == null || b == null) { $('chartMsg').textContent = 'Faltan datos para alguna de las dos fechas elegidas.'; return; }
    const m = C.compute(candles, a, b);
    if (!m.baseA || !m.baseB) { $('chartMsg').textContent = 'Faltan datos de precio alrededor del día 0 elegido.'; return; }
    $('chartMsg').textContent = '';
    const labels = { a: 'BTC · ' + C.fmtMonth.format(a), b: 'BTC · ' + C.fmtMonth.format(b) };
    if (!chart) chart = C.create($('chart'), $('tip'), labels);
    chart.update(m, labels);

    $('legend').innerHTML =
      `<span><b style="background:${C.COLORS.covid}"></b>${labels.a} (caída COVID)</span>` +
      `<span><b style="background:${C.COLORS.now}"></b>${labels.b} (caída actual)</span>`;
    $('anchorA').value = toInput(a); $('anchorB').value = toInput(b);
    $('dataTable').innerHTML = C.tableHTML(m, labels);

    // Cifras clave
    const price = live ? live.price : candles[candles.length - 1].c;
    const ath = candles.reduce((mx, c) => Math.max(mx, c.h), 0);
    const iNow = C.lastIdx(m.yb), dNow = iNow >= 0 ? m.xs[iNow] : 0;
    const covidSame = m.ya[iNow], iHalf = m.xs.indexOf(182), covidHalf = m.ya[iHalf];
    let html = '';
    html += stat('Desde el mínimo actual', fmtPct(price / m.baseB - 1), `mínimo ${C.fmtUSD.format(m.baseB)} · ${C.fmtDate.format(b)}`, price >= m.baseB ? 'up' : 'down');
    html += stat('Días desde el mínimo', String(dNow), `${C.fmtMult(price / m.baseB)} el mínimo`);
    if (covidSame != null) html += stat(`En 2020, día ${C.fmtX(dNow)}`, C.fmtMult(covidSame), `${C.fmtDate.format(a + dNow * DAY)} · ${C.fmtUSD.format(m.pa[iNow])}`);
    if (covidHalf != null) html += stat('En 2020, 6 meses después', C.fmtMult(covidHalf), `${C.fmtDate.format(a + 182 * DAY)} · ${C.fmtUSD.format(m.pa[iHalf])}`);
    html += stat('Desde el máximo histórico', fmtPct(price / ath - 1), 'máximo ' + C.fmtUSD.format(ath), 'down');
    $('stats').innerHTML = html;

    $('chartFoot').textContent =
      `Velas diarias en UTC (${source || 'copia guardada'}); el último punto se mueve con el precio en directo. ` +
      `El día 0 de cada línea es su día de precio más bajo; las dos líneas comparten la escala relativa a su mínimo (el mismo nivel = la misma subida en %), y cada eje la traduce al precio de su ciclo. ` +
      (live ? `Último precio: ${fmtTime.format(live.at)} (${live.via}).` : '');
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
      $('chartMsg').textContent = 'No se pudieron descargar los precios. Se reintentará en un minuto.';
      setTimeout(refresh, 60000);
    }
  }

  let headerFrame = 0;
  function onTick(t) {
    const first = !live;
    if (!(t.open24h > 0) && live) t.open24h = live.open24h;
    live = t;
    if (!headerFrame) headerFrame = requestAnimationFrame(() => {
      headerFrame = 0;
      $('livePrice').textContent = C.fmtUSD.format(live.price);
      if (live.open24h > 0) {
        const ch = live.price / live.open24h - 1, el = $('liveChange');
        el.textContent = fmtPct(ch) + ' 24 h'; el.className = 'ticker-chg ' + (ch >= 0 ? 'up' : 'down');
      }
      document.title = C.fmtUSD.format(live.price) + ' · BTCmeter';
    });
    if (first) render(); else scheduleRender();
  }

  function onStatus(kind, text) {
    const el = $('liveStatus');
    el.className = 'status ' + kind;
    el.querySelector('span').textContent = text;
  }

  // Controles
  document.querySelectorAll('.controls button').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.controls button').forEach(b => b.classList.toggle('on', b === btn));
    chart && chart.setRange(btn.dataset.range);
  }));
  $('anchorA').addEventListener('change', e => { manual.a = fromInput(e.target.value) ?? undefined; saveManual(); render(); });
  $('anchorB').addEventListener('change', e => { manual.b = fromInput(e.target.value) ?? undefined; saveManual(); render(); });
  $('anchorsAuto').addEventListener('click', () => { manual = {}; saveManual(); render(); });
  let resizeTimer;
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => chart && chart.resize(), 150); });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - lastFetch > 5 * 60000) refresh();
  });

  // Arranque
  if (candles.length) render();
  refresh();
  setInterval(refresh, 5 * 60000);                // velas: cada 5 min
  startLive(onTick, onStatus);                     // precio: en directo
  window.BTCNews.renderPosts($('posts'));
  window.BTCNews.renderHeadlines($('headlines'), $('headlinesInfo'));
  setInterval(() => window.BTCNews.renderHeadlines($('headlines'), $('headlinesInfo')), 5 * 60000);
})();
