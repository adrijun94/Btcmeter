// Precio de BTC: velas diarias (UTC) + precio en directo.
// Orden de fuentes: copia local (data/btc-daily.json, la genera la Action),
// Binance (API pública de datos) y Coinbase como reserva.
(function () {
  'use strict';
  const DAY = 86400000;
  const HISTORY_START = Date.UTC(2019, 5, 1); // 1 jun 2019: cubre −240 días antes de mar 2020
  const CACHE_KEY = 'btcmeter.daily.v1';

  function dayStart(ms) { return Math.floor(ms / DAY) * DAY; }

  async function fetchJSON(url, timeoutMs = 15000) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const r = await fetch(url, { signal: ctrl.signal, cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status + ' en ' + url);
      return await r.json();
    } finally { clearTimeout(timer); }
  }

  function valid(c) {
    return c && Number.isFinite(c.t) && [c.o, c.h, c.l, c.c].every(v => Number.isFinite(v) && v > 0);
  }

  // ---- fuentes de velas diarias ----
  async function binanceDaily(startMs) {
    const out = [];
    let s = startMs;
    for (let i = 0; i < 20; i++) {
      const rows = await fetchJSON('https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=1d&limit=1000&startTime=' + s);
      if (!Array.isArray(rows) || !rows.length) break;
      for (const k of rows) out.push({ t: k[0], o: +k[1], h: +k[2], l: +k[3], c: +k[4] });
      if (rows.length < 1000) break;
      s = rows[rows.length - 1][0] + DAY;
    }
    return out;
  }

  async function coinbaseDaily(startMs) {
    const out = [];
    const now = Date.now();
    let s = dayStart(startMs);
    for (let i = 0; i < 40 && s <= now; i++) {
      const e = Math.min(s + 299 * DAY, now);
      const url = 'https://api.exchange.coinbase.com/products/BTC-USD/candles?granularity=86400&start=' +
        new Date(s).toISOString() + '&end=' + new Date(e).toISOString();
      const rows = await fetchJSON(url);
      if (!Array.isArray(rows)) throw new Error('Respuesta inesperada de Coinbase');
      for (const r of rows) out.push({ t: r[0] * 1000, l: r[1], h: r[2], o: r[3], c: r[4] });
      s = e + DAY;
    }
    return out;
  }

  function merge(base, extra) {
    const map = new Map();
    for (const c of base) if (valid(c)) map.set(dayStart(c.t), { ...c, t: dayStart(c.t) });
    for (const c of extra) if (valid(c)) map.set(dayStart(c.t), { ...c, t: dayStart(c.t) });
    return [...map.values()].sort((a, b) => a.t - b.t);
  }

  function readCache() {
    try {
      const raw = localStorage.getItem(CACHE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(valid) : [];
    } catch (_) { return []; }
  }
  function writeCache(candles) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(candles)); } catch (_) { /* sin espacio: da igual */ }
  }

  async function readLocalFile() {
    try {
      const j = await fetchJSON('data/btc-daily.json?v=' + Math.floor(Date.now() / 60000), 10000);
      const rows = Array.isArray(j && j.candles) ? j.candles : [];
      return rows.map(r => ({ t: r[0], o: r[1], h: r[2], l: r[3], c: r[4] })).filter(valid);
    } catch (_) { return []; }
  }

  // Devuelve { candles, source } — nunca lanza si hay algo que mostrar.
  async function loadDaily(known) {
    let candles = merge(known || [], await readLocalFile());
    // Lo que falta (o los últimos días, que pueden cambiar) se pide en directo.
    const from = candles.length && candles[0].t <= HISTORY_START + 2 * DAY
      ? candles[candles.length - 1].t - 3 * DAY
      : HISTORY_START;
    let source = candles.length ? 'copia guardada' : '';
    const errors = [];
    for (const [name, fn] of [['Binance', binanceDaily], ['Coinbase', coinbaseDaily]]) {
      try {
        const fresh = await fn(from);
        if (fresh.length) { candles = merge(candles, fresh); source = name; break; }
      } catch (e) { errors.push(name + ': ' + e.message); }
    }
    if (candles.length) writeCache(candles);
    return { candles, source, errors };
  }

  // ---- precio en directo ----
  // onTick({price, open24h, at, via}) ; onStatus('live'|'poll'|'off', texto)
  function startLive(onTick, onStatus) {
    let ws = null, pollTimer = null, retry = 0, which = 0, stopped = false;

    function poll() {
      clearInterval(pollTimer);
      const once = async () => {
        try {
          const j = await fetchJSON('https://data-api.binance.vision/api/v3/ticker/24hr?symbol=BTCUSDT', 8000);
          onTick({ price: +j.lastPrice, open24h: +j.openPrice, at: Date.now(), via: 'Binance' });
          onStatus('poll', 'cada 10 s');
        } catch (_) {
          try {
            const [t, s] = await Promise.all([
              fetchJSON('https://api.exchange.coinbase.com/products/BTC-USD/ticker', 8000),
              fetchJSON('https://api.exchange.coinbase.com/products/BTC-USD/stats', 8000)
            ]);
            onTick({ price: +t.price, open24h: +s.open, at: Date.now(), via: 'Coinbase' });
            onStatus('poll', 'cada 10 s');
          } catch (_) { onStatus('off', 'sin conexión'); }
        }
      };
      once();
      pollTimer = setInterval(once, 10000);
    }

    function connect() {
      if (stopped) return;
      try { if (ws) ws.close(); } catch (_) {}
      const useBinance = which % 2 === 0;
      try {
        // Binance: cada operación (aggTrade) + estadística de 24 h (miniTicker).
        ws = useBinance
          ? new WebSocket('wss://data-stream.binance.vision/stream?streams=btcusdt@aggTrade/btcusdt@miniTicker')
          : new WebSocket('wss://ws-feed.exchange.coinbase.com');
      } catch (_) { return fail(); }
      let gotData = false, open24h = 0;
      const watchdog = setTimeout(() => { if (!gotData) fail(); }, 10000);
      ws.onopen = () => {
        if (!useBinance) ws.send(JSON.stringify({ type: 'subscribe', product_ids: ['BTC-USD'], channels: ['ticker'] }));
      };
      ws.onmessage = (ev) => {
        let m; try { m = JSON.parse(ev.data); } catch (_) { return; }
        let tick = null;
        if (useBinance && m && m.data) {
          const x = m.data;
          if (x.e === '24hrMiniTicker') { open24h = +x.o; tick = { price: +x.c, open24h, via: 'Binance' }; }
          else if (x.e === 'aggTrade') tick = { price: +x.p, open24h, at: x.T, via: 'Binance' };
        } else if (!useBinance && m && m.type === 'ticker') {
          tick = { price: +m.price, open24h: +m.open_24h, at: Date.parse(m.time) || undefined, via: 'Coinbase' };
        }
        if (!tick || !(tick.price > 0)) return;
        if (!gotData) { gotData = true; retry = 0; clearInterval(pollTimer); pollTimer = null; onStatus('live', 'en directo · ' + tick.via); }
        if (!tick.at) tick.at = Date.now();
        onTick(tick);
      };
      ws.onerror = () => {};
      ws.onclose = () => { clearTimeout(watchdog); if (!stopped) fail(); };
      function fail() {
        clearTimeout(watchdog);
        ws.onclose = null;
        try { ws.close(); } catch (_) {}
        retry++; which++;
        if (!pollTimer) poll(); // mientras tanto, consulta periódica
        setTimeout(connect, Math.min(60000, 2000 * retry));
      }
    }

    connect();
    return () => { stopped = true; clearInterval(pollTimer); try { ws && ws.close(); } catch (_) {} };
  }

  window.BTCData = { DAY, dayStart, loadDaily, readCache, startLive, merge };
})();
