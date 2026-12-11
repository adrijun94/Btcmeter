// Gráfico "caída COVID vs caída actual" con uPlot.
(function () {
  'use strict';
  const { DAY } = window.BTCData;
  const COLORS = { covid: '#d9821f', now: '#4a9de8', text: '#a4a9b1', text1: '#e9eaec', grid: '#2c3036', surface: '#17191d' };
  const FROM = -30, TO = 183; // de un mes antes del mínimo a seis meses después
  const BASE_WINDOW = 3; // el "mínimo" se busca ±3 días alrededor del día 0

  const fmtUSD = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  const fmtDate = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const fmtMonth = new Intl.DateTimeFormat('es-ES', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  const fmtAxisUSD = (v) => {
    if (v < 1000) return '$' + Math.round(v);
    const k = Math.round(v / 100) / 10;
    return '$' + (Number.isInteger(k) ? String(k) : k.toFixed(1).replace('.', ',')) + 'k';
  };
  const fmtX = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + 'd';
  const fmtMult = (v) => (v >= 10 ? v.toFixed(1) : v.toFixed(2)).replace('.', ',') + '×';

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

  function create(el, tipEl, labels) {
    let u = null, model = null, range = 'all';

    function size() {
      const w = el.clientWidth || 600;
      return { width: w, height: Math.max(300, Math.min(480, Math.round(w * 0.5))) };
    }

    function xRange() {
      if (range === 'all') return [FROM, TO];
      const [a, b] = String(range).split(',').map(Number); return [Math.max(FROM, a), Math.min(TO, b)];
    }

    function xSplits(u, ax, min, max) {
      const span = max - min, step = span > 150 ? 30 : span > 60 ? 15 : 7;
      const out = []; for (let v = Math.ceil(min / step) * step; v <= max; v += step) out.push(v); return out;
    }

    // Marcas de precio "redondas" para cada eje: el eje izquierdo usa el mínimo
    // de 2020 y el derecho el mínimo actual (las dos líneas comparten la escala ×).
    const NICE = [[1], [1, 2, 5], [1, 1.5, 2, 3, 5, 7], [1, 1.25, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8, 9]];
    function priceTicks(lo, hi) {
      let best = [];
      for (const set of NICE) {
        const t = [];
        for (let e = Math.floor(Math.log10(lo)) - 1; e <= Math.ceil(Math.log10(hi)); e++)
          for (const m of set) { const v = m * Math.pow(10, e); if (v >= lo && v <= hi) t.push(v); }
        if (t.length <= 8) best = t; else break;
      }
      return best.length >= 2 ? best : [lo, hi];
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
      // línea vertical en el día 0 y línea horizontal en 1×
      ctx.setLineDash([4 * dpr, 4 * dpr]); ctx.lineWidth = 1 * dpr;
      const x0 = u.valToPos(0, 'x', true), y1 = u.valToPos(1, 'y', true);
      ctx.strokeStyle = 'rgba(217,130,31,.7)';
      ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x0, top + height); ctx.stroke();
      ctx.strokeStyle = 'rgba(164,169,177,.55)';
      ctx.beginPath(); ctx.moveTo(left, y1); ctx.lineTo(left + width, y1); ctx.stroke();
      ctx.setLineDash([]);
      // círculo en el mínimo (día 0, 1×)
      ctx.lineWidth = 2 * dpr; ctx.strokeStyle = COLORS.surface; ctx.fillStyle = COLORS.surface;
      ctx.beginPath(); ctx.arc(x0, y1, 7 * dpr, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = COLORS.now; ctx.beginPath(); ctx.arc(x0, y1, 5 * dpr, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // etiquetas directas al final de cada línea (texto neutro + punto de color)
      ctx.save();
      ctx.font = `${12 * dpr}px system-ui, sans-serif`;
      ctx.textBaseline = 'middle';
      const ends = [];
      [[1, labels.a, COLORS.covid], [2, labels.b, COLORS.now]].forEach(([si, text, color]) => {
        const data = u.data[si];
        const [xmin, xmax] = [u.scales.x.min, u.scales.x.max];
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
        if (x + tw + 14 * dpr > left + width) x = e.x - tw - 22 * dpr; // no salirse por la derecha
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
      const rows = [];
      if (model.ya[i] != null) rows.push([COLORS.covid, labels.a, fmtDate.format(model.anchorA + d * DAY), model.pa[i], model.ya[i]]);
      if (model.yb[i] != null) rows.push([COLORS.now, labels.b, fmtDate.format(model.anchorB + d * DAY), model.pb[i], model.yb[i]]);
      if (!rows.length) { tipEl.hidden = true; return; }
      tipEl.innerHTML = `<div class="d">Día ${fmtX(d)} desde el mínimo</div>` + rows.map(r =>
        `<div class="r"><b style="background:${r[0]}"></b><span>${r[2]}</span><span class="p">${fmtUSD.format(r[3])}</span><span class="x">${fmtMult(r[4])}</span></div>`).join('');
      tipEl.hidden = false;
      const box = el.parentElement.getBoundingClientRect(), over = u.over.getBoundingClientRect();
      const cx = over.left - box.left + u.cursor.left, cy = over.top - box.top + u.cursor.top;
      const tw = tipEl.offsetWidth, th = tipEl.offsetHeight;
      let x = cx + 14; if (x + tw > box.width) x = cx - tw - 14; if (x < 0) x = 0;
      let y = cy - th - 12; if (y < 0) y = cy + 16;
      tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
    }

    function build() {
      const axisBase = { stroke: COLORS.text, grid: { stroke: COLORS.grid, width: 1 }, ticks: { stroke: COLORS.grid, width: 1, size: 4 }, font: '12px system-ui, sans-serif' };
      const opts = {
        ...size(),
        padding: [10, 4, 0, 4],
        legend: { show: false },
        cursor: { y: false, drag: { x: false, y: false }, points: { size: 8, width: 2, fill: COLORS.surface } },
        scales: {
          x: { time: false, range: () => xRange() },
          y: { distr: 3, log: 2, range: (u, min, max) => [Math.min(0.95, min / 1.06), Math.max(1.5, max * 1.08)] }
        },
        axes: [
          { ...axisBase, splits: xSplits, values: (u, vals) => vals.map(fmtX) },
          { ...axisBase, scale: 'y', side: 3, size: 62, grid: { show: false }, splits: splitsFor('baseA'), values: valuesFor('baseA'),
            label: labels.a + ' (US$)', labelSize: 22, labelFont: '600 12px system-ui, sans-serif', stroke: COLORS.covid },
          { ...axisBase, scale: 'y', side: 1, size: 66, splits: splitsFor('baseB'), values: valuesFor('baseB'),
            label: labels.b + ' (US$)', labelSize: 22, labelFont: '600 12px system-ui, sans-serif', stroke: COLORS.now }
        ],
        series: [
          {},
          { label: labels.a, stroke: COLORS.covid, width: 2, spanGaps: false, points: { show: false } },
          { label: labels.b, stroke: COLORS.now, width: 2.25, spanGaps: false, points: { show: false } }
        ],
        hooks: { draw: [drawOverlay], setCursor: [showTip] }
      };
      u = new uPlot(opts, [model.xs, model.ya, model.yb], el);
      u.over.addEventListener('mouseleave', () => { tipEl.hidden = true; });
    }

    return {
      update(m, newLabels) {
        model = m;
        if (newLabels) Object.assign(labels, newLabels);
        if (!u) { build(); return; }
        u.series[1].label = labels.a; u.series[2].label = labels.b;
        u.axes[1].label = labels.a + ' (US$)'; u.axes[2].label = labels.b + ' (US$)';
        const { left, top } = u.cursor; // conservar la ficha si el ratón está encima
        u.setData([m.xs, m.ya, m.yb]);
        u.setScale('x', { min: xRange()[0], max: xRange()[1] });
        if (left >= 0 && top >= 0 && !tipEl.hidden) u.setCursor({ left, top });
      },
      setRange(r) { range = r; if (u) u.setScale('x', { min: xRange()[0], max: xRange()[1] }); },
      resize() { if (u) u.setSize(size()); }
    };
  }

  function tableHTML(m, labels) {
    let h = `<thead><tr><th>Día</th><th>Fecha (${labels.a})</th><th>Precio</th><th>×</th><th>Fecha (${labels.b})</th><th>Precio</th><th>×</th></tr></thead><tbody>`;
    for (let i = 0; i < m.xs.length; i++) {
      const d = m.xs[i];
      if (d % 10 !== 0 && i !== lastIdx(m.yb)) continue;
      if (m.ya[i] == null && m.yb[i] == null) continue;
      const cell = (p, y) => y == null ? '<td>—</td><td>—</td>' : `<td>${fmtUSD.format(p)}</td><td>${fmtMult(y)}</td>`;
      h += `<tr><td>${fmtX(d)}</td><td>${fmtDate.format(m.anchorA + d * DAY)}</td>${cell(m.pa[i], m.ya[i])}<td>${fmtDate.format(m.anchorB + d * DAY)}</td>${cell(m.pb[i], m.yb[i])}</tr>`;
    }
    return h + '</tbody>';
  }

  window.BTCChart = { create, compute, lowestDay, tableHTML, lastIdx, fmtUSD, fmtDate, fmtMonth, fmtMult, fmtX, COLORS };
})();
