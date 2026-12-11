// Gráfico "caída COVID vs caída actual" con uPlot.
(function () {
  'use strict';
  const { DAY } = window.BTCData;
  const I = window.I18N;
  const COLORS = { covid: '#d9821f', now: '#4a9de8', text: '#a4a9b1', text1: '#e9eaec', grid: '#2c3036', surface: '#17191d' };
  const FROM = -30, TO = 183; // de un mes antes del mínimo a seis meses después
  const BASE_WINDOW = 3;      // el "mínimo" se busca ±3 días alrededor del día 0
  const MIN_SPAN = 7;         // zoom máximo: una semana

  // ---- formatos según el idioma ----
  const cache = {};
  function nf(kind) {
    const key = I.locale + kind;
    if (!cache[key]) {
      const l = I.locale;
      cache[key] = {
        usd: () => new Intl.NumberFormat(l, { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }),
        date: () => new Intl.DateTimeFormat(l, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }),
        month: () => new Intl.DateTimeFormat(l, { month: 'short', year: 'numeric', timeZone: 'UTC' }),
        dec1: () => new Intl.NumberFormat(l, { maximumFractionDigits: 1 }),
        dec2: () => new Intl.NumberFormat(l, { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
        int: () => new Intl.NumberFormat(l, { maximumFractionDigits: 0 })
      }[kind]();
    }
    return cache[key];
  }
  const fmtUSD = { format: (v) => nf('usd').format(v) };
  const fmtDate = { format: (v) => nf('date').format(v) };
  const fmtMonth = { format: (v) => nf('month').format(v) };
  const fmtAxisUSD = (v) => v < 1000 ? '$' + nf('int').format(v) : '$' + nf('dec1').format(Math.round(v / 100) / 10) + 'k';
  const fmtX = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + I.t('day.suffix');
  const fmtMult = (v) => (v >= 10 ? nf('dec1').format(v) : nf('dec2').format(v)) + '×';
  const fmtRise = (m) => {
    const p = (m - 1) * 100;
    const s = Math.abs(p) >= 100 ? nf('int').format(Math.abs(p)) : nf('dec1').format(Math.abs(p));
    return (p > 0.05 ? '+' : p < -0.05 ? '−' : '') + s + ' %';
  };

  function byDay(candles) { const m = new Map(); for (const c of candles) m.set(c.t, c); return m; }

  // Día con el mínimo intradía más bajo entre start y end (incluidos).
  function lowestDay(candles, start, end) {
    let best = null;
    for (const c of candles) if (c.t >= start && c.t <= end && (!best || c.l < best.l)) best = c;
    return best ? best.t : null;
  }

  function baseOf(map, anchor) {
    let base = Infinity;
    for (let d = -BASE_WINDOW; d <= BASE_WINDOW; d++) {
      const c = map.get(anchor + d * DAY);
      if (c && c.l < base) base = c.l;
    }
    return Number.isFinite(base) ? base : null;
  }

  function compute(candles, anchorA, anchorB) {
    const map = byDay(candles);
    const baseA = baseOf(map, anchorA), baseB = baseOf(map, anchorB);
    const xs = [], ya = [], yb = [], pa = [], pb = [];
    for (let d = FROM; d <= TO; d++) {
      const ca = map.get(anchorA + d * DAY), cb = map.get(anchorB + d * DAY);
      xs.push(d);
      ya.push(ca && baseA ? ca.c / baseA : null); pa.push(ca ? ca.c : null);
      yb.push(cb && baseB ? cb.c / baseB : null); pb.push(cb ? cb.c : null);
    }
    return { xs, ya, yb, pa, pb, baseA, baseB, anchorA, anchorB };
  }

  function lastIdx(arr) { for (let i = arr.length - 1; i >= 0; i--) if (arr[i] != null) return i; return -1; }

  // Marcas "redondas" de precio para cada eje (escala logarítmica).
  const NICE = [[1], [1, 2, 5], [1, 1.5, 2, 3, 5, 7], [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9]];
  function priceTicks(lo, hi) {
    let best = [];
    for (const set of NICE) {
      const t = [];
      for (let e = Math.floor(Math.log10(lo)) - 1; e <= Math.ceil(Math.log10(hi)); e++)
        for (const m of set) { const v = m * Math.pow(10, e); if (v >= lo && v <= hi) t.push(v); }
      if (t.length <= 8) best = t; else break;
    }
    return best.length >= 3 ? best : linearTicks(lo, hi);
  }
  // Para rangos estrechos (con zoom): marcas a paso fijo 1-2-5.
  function linearTicks(lo, hi) {
    const mag = Math.pow(10, Math.floor(Math.log10(Math.max(hi - lo, 1e-9))) - 1);
    for (const k of [1, 2, 2.5, 5, 10, 20, 25, 50, 100]) {
      const step = k * mag, out = [];
      for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toPrecision(12));
      if (out.length <= 7) return out;
    }
    return [lo, hi];
  }
  // Marcas del eje normalizado (subida desde el mínimo): 0 %, +10 %, +25 %…
  const RISES = [0, 5, 10, 15, 20, 25, 30, 40, 50, 60, 75, 100, 125, 150, 200, 250, 300, 400, 500, 700, 1000, 1500, 2000];
  function riseTicks(lo, hi) {
    const all = RISES.map(p => 1 + p / 100).filter(m => m >= lo * 0.999 && m <= hi * 1.001);
    if (all.length < 3) return linearTicks((lo - 1) * 100, (hi - 1) * 100).map(p => 1 + p / 100);
    if (all.length <= 8) return all;
    const out = [], n = 7, a = Math.log(all[0]), b = Math.log(all[all.length - 1]);
    for (let k = 0; k <= n; k++) {
      const target = a + (b - a) * k / n;
      const best = all.reduce((p, c) => Math.abs(Math.log(c) - target) < Math.abs(Math.log(p) - target) ? c : p);
      if (!out.includes(best)) out.push(best);
    }
    return out;
  }

  function create(el, tipEl, labels, onZoom) {
    let u = null, model = null, mode = 'prices';
    let preset = [FROM, TO], view = [FROM, TO], stack = [];

    const isMax = () => !!el.closest('.max');
    function size() {
      const w = el.clientWidth || 600;
      if (isMax()) {
        const top = el.getBoundingClientRect().top;
        return { width: w, height: Math.max(260, Math.round(window.innerHeight - top - 40)) };
      }
      return { width: w, height: Math.max(300, Math.min(480, Math.round(w * 0.5))) };
    }

    function notify() { onZoom && onZoom({ canUndo: stack.length > 0, zoomed: view[0] !== preset[0] || view[1] !== preset[1] }); }
    function applyView() { if (u) u.setScale('x', { min: view[0], max: view[1] }); notify(); }
    function clamp(a, b) {
      let span = Math.max(MIN_SPAN, b - a);
      span = Math.min(span, TO - FROM);
      a = Math.max(FROM, Math.min(a, TO - span));
      return [Math.round(a), Math.round(a + span)];
    }
    function zoomTo(a, b) {
      const next = clamp(a, b);
      if (next[0] === view[0] && next[1] === view[1]) return;
      stack.push(view); view = next; applyView();
    }

    function xSplits(u, ax, min, max) {
      const span = max - min, room = Math.max(2, Math.floor(u.bbox.width / (devicePixelRatio || 1) / 56));
      const step = [1, 2, 7, 15, 30, 60, 90].find(s => span / s <= room) || 90;
      const out = []; for (let v = Math.ceil(min / step) * step; v <= max; v += step) out.push(v); return out;
    }
    const splitsFor = (key) => (u, ax, min, max) => {
      const base = model && model[key];
      if (!base) return [];
      return priceTicks(min * base, max * base).map(p => p / base);
    };
    const valuesFor = (key) => (u, vals) => vals.map(v => fmtAxisUSD(v * ((model && model[key]) || 0)));

    function drawOverlay(u) {
      const ctx = u.ctx, dpr = devicePixelRatio || 1;
      const { left, top, width, height } = u.bbox;
      ctx.save();
      ctx.beginPath(); ctx.rect(left, top, width, height); ctx.clip();
      ctx.setLineDash([4 * dpr, 4 * dpr]); ctx.lineWidth = 1 * dpr;
      const x0 = u.valToPos(0, 'x', true), y1 = u.valToPos(1, 'y', true);
      ctx.strokeStyle = 'rgba(217,130,31,.7)';
      ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x0, top + height); ctx.stroke();
      ctx.strokeStyle = 'rgba(164,169,177,.55)';
      ctx.beginPath(); ctx.moveTo(left, y1); ctx.lineTo(left + width, y1); ctx.stroke();
      ctx.setLineDash([]);
      ctx.lineWidth = 2 * dpr; ctx.fillStyle = COLORS.surface;
      ctx.beginPath(); ctx.arc(x0, y1, 7 * dpr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = COLORS.now; ctx.beginPath(); ctx.arc(x0, y1, 5 * dpr, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // etiquetas directas al final de cada línea
      ctx.save();
      ctx.font = `${12 * dpr}px system-ui, sans-serif`;
      ctx.textBaseline = 'middle';
      const ends = [];
      [[1, labels.a, COLORS.covid], [2, labels.b, COLORS.now]].forEach(([si, text, color]) => {
        const data = u.data[si], xmin = u.scales.x.min, xmax = u.scales.x.max;
        let i = -1;
        for (let k = data.length - 1; k >= 0; k--) if (data[k] != null && u.data[0][k] <= xmax && u.data[0][k] >= xmin) { i = k; break; }
        if (i < 0) return;
        ends.push({ x: u.valToPos(u.data[0][i], 'x', true), y: u.valToPos(data[i], 'y', true), text, color });
      });
      if (ends.length === 2 && Math.abs(ends[0].y - ends[1].y) < 16 * dpr) {
        const [a, b] = ends[0].y < ends[1].y ? ends : [ends[1], ends[0]];
        const mid = (a.y + b.y) / 2; a.y = mid - 8 * dpr; b.y = mid + 8 * dpr;
      }
      for (const e of ends) {
        const tw = ctx.measureText(e.text).width;
        let x = e.x + 8 * dpr;
        if (x + tw + 14 * dpr > left + width) x = e.x - tw - 22 * dpr;
        const y = Math.min(top + height - 8 * dpr, Math.max(top + 8 * dpr, e.y - 12 * dpr));
        ctx.fillStyle = 'rgba(23,25,29,.85)';
        ctx.fillRect(x - 3 * dpr, y - 9 * dpr, tw + 20 * dpr, 18 * dpr);
        ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(x + 4 * dpr, y, 4 * dpr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = COLORS.text1; ctx.fillText(e.text, x + 12 * dpr, y);
      }
      ctx.restore();
    }

    function showTip(u) {
      const i = u.cursor.idx;
      if (i == null || !model) { tipEl.hidden = true; return; }
      const d = model.xs[i];
      const rel = mode === 'norm' ? fmtRise : fmtMult;
      const rows = [];
      if (model.ya[i] != null) rows.push([COLORS.covid, fmtDate.format(model.anchorA + d * DAY), model.pa[i], model.ya[i]]);
      if (model.yb[i] != null) rows.push([COLORS.now, fmtDate.format(model.anchorB + d * DAY), model.pb[i], model.yb[i]]);
      if (!rows.length) { tipEl.hidden = true; return; }
      tipEl.innerHTML = `<div class="d">${I.t('tip.day', { d: fmtX(d) })}</div>` + rows.map(r =>
        `<div class="r"><b style="background:${r[0]}"></b><span>${r[1]}</span><span class="p">${fmtUSD.format(r[2])}</span><span class="x">${rel(r[3])}</span></div>`).join('');
      tipEl.hidden = false;
      const box = el.parentElement.getBoundingClientRect(), over = u.over.getBoundingClientRect();
      const cx = over.left - box.left + u.cursor.left, cy = over.top - box.top + u.cursor.top;
      const tw = tipEl.offsetWidth, th = tipEl.offsetHeight;
      let x = cx + 14; if (x + tw > box.width) x = cx - tw - 14; if (x < 0) x = 0;
      let y = cy - th - 12; if (y < 0) y = cy + 16;
      tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
    }

    function onSelect(u) {
      const s = u.select;
      if (s.width > 4) {
        const a = u.posToVal(s.left, 'x'), b = u.posToVal(s.left + s.width, 'x');
        u.setSelect({ left: 0, top: 0, width: 0, height: 0 }, false);
        zoomTo(a, b);
      }
    }

    function axes() {
      const base = { stroke: COLORS.text, grid: { stroke: COLORS.grid, width: 1 }, ticks: { stroke: COLORS.grid, width: 1, size: 4 }, font: '12px system-ui, sans-serif', labelSize: 22, labelFont: '600 12px system-ui, sans-serif' };
      const x = { ...base, splits: xSplits, values: (u, vals) => vals.map(fmtX) };
      if (mode === 'norm') {
        return [x, { ...base, scale: 'y', side: 1, size: 70, splits: (u, ax, min, max) => riseTicks(min, max),
          values: (u, vals) => vals.map(fmtRise), label: I.t('axis.norm') }];
      }
      return [x,
        { ...base, scale: 'y', side: 3, size: 62, grid: { show: false }, splits: splitsFor('baseA'), values: valuesFor('baseA'),
          label: I.t('axis.price', { label: labels.a }), stroke: COLORS.covid },
        { ...base, scale: 'y', side: 1, size: 66, splits: splitsFor('baseB'), values: valuesFor('baseB'),
          label: I.t('axis.price', { label: labels.b }), stroke: COLORS.now }];
    }

    function build() {
      if (u) { u.destroy(); u = null; }
      tipEl.hidden = true;
      const opts = {
        ...size(),
        padding: [10, 4, 0, mode === 'norm' ? 14 : 4],
        legend: { show: false },
        cursor: { y: false, drag: { x: true, y: false, setScale: false }, points: { size: 8, width: 2, fill: COLORS.surface } },
        scales: {
          x: { time: false, range: () => view },
          y: { distr: 3, log: 2, range: (u, min, max) => {
            // con el día 0 a la vista se ve siempre la línea del mínimo; con zoom, la escala se ajusta a lo visible
            const withLow = view[0] <= 0 && view[1] >= 0;
            return withLow ? [Math.min(0.95, min / 1.06), Math.max(1.5, max * 1.08)] : [min / 1.04, max * 1.04];
          } }
        },
        axes: axes(),
        series: [
          {},
          { label: labels.a, stroke: COLORS.covid, width: 2, spanGaps: false, points: { show: false } },
          { label: labels.b, stroke: COLORS.now, width: 2.25, spanGaps: false, points: { show: false } }
        ],
        hooks: { draw: [drawOverlay], setCursor: [showTip], setSelect: [onSelect] }
      };
      u = new uPlot(opts, [model.xs, model.ya, model.yb], el);
      u.over.addEventListener('mouseleave', () => { tipEl.hidden = true; });
      u.over.addEventListener('dblclick', () => api.undo());
      notify();
    }

    const api = {
      update(m, newLabels) {
        model = m;
        const labelsChanged = newLabels && (newLabels.a !== labels.a || newLabels.b !== labels.b);
        if (newLabels) Object.assign(labels, newLabels);
        if (!u || labelsChanged) { build(); return; }
        const { left, top } = u.cursor;
        u.setData([m.xs, m.ya, m.yb]);
        u.setScale('x', { min: view[0], max: view[1] });
        if (left >= 0 && top >= 0 && !tipEl.hidden) u.setCursor({ left, top });
      },
      setRange(r) {
        const p = r === 'all' ? [FROM, TO] : String(r).split(',').map(Number);
        view = clamp(p[0], p[1]); preset = view.slice(); stack = []; applyView();
      },
      setMode(m) { if (m !== mode) { mode = m; if (model) build(); } },
      rebuild() { if (model) build(); },
      zoomIn() { const c = (view[0] + view[1]) / 2, h = (view[1] - view[0]) / 4; zoomTo(c - h, c + h); },
      zoomOut() { const c = (view[0] + view[1]) / 2, h = (view[1] - view[0]); zoomTo(c - h, c + h); },
      undo() { if (stack.length) { view = stack.pop(); applyView(); } },
      reset() { stack = []; view = preset.slice(); applyView(); },
      resize() { if (u) u.setSize(size()); }
    };
    return api;
  }

  function tableHTML(m, labels) {
    const t = I.t;
    let h = `<thead><tr><th>${t('table.day')}</th><th>${t('table.date', { label: labels.a })}</th><th>${t('table.price')}</th><th>×</th><th>${t('table.date', { label: labels.b })}</th><th>${t('table.price')}</th><th>×</th></tr></thead><tbody>`;
    const last = lastIdx(m.yb);
    for (let i = 0; i < m.xs.length; i++) {
      const d = m.xs[i];
      if (d % 5 !== 0 && i !== last) continue;
      if (m.ya[i] == null && m.yb[i] == null) continue;
      const cell = (p, y) => y == null ? '<td>—</td><td>—</td>' : `<td>${fmtUSD.format(p)}</td><td>${fmtMult(y)}</td>`;
      h += `<tr><td>${fmtX(d)}</td><td>${fmtDate.format(m.anchorA + d * DAY)}</td>${cell(m.pa[i], m.ya[i])}<td>${fmtDate.format(m.anchorB + d * DAY)}</td>${cell(m.pb[i], m.yb[i])}</tr>`;
    }
    return h + '</tbody>';
  }

  window.BTCChart = { create, compute, lowestDay, tableHTML, lastIdx, fmtUSD, fmtDate, fmtMonth, fmtMult, fmtRise, fmtX, COLORS };
})();
