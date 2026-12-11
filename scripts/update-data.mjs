// Descarga las velas diarias de BTC (desde jun 2019) a data/btc-daily.json.
// La ejecuta la GitHub Action; si falla, el navegador las pide en directo igualmente.
import { writeFile, readFile } from 'node:fs/promises';

const DAY = 86400000;
const START = Date.UTC(2019, 5, 1);
const OUT = new URL('../data/btc-daily.json', import.meta.url);

async function getJSON(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'btcmeter-site' } });
  if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
  return r.json();
}

async function coinbase() {
  const out = [];
  for (let s = START; s <= Date.now(); ) {
    const e = Math.min(s + 299 * DAY, Date.now());
    const rows = await getJSON(`https://api.exchange.coinbase.com/products/BTC-USD/candles?granularity=86400&start=${new Date(s).toISOString()}&end=${new Date(e).toISOString()}`);
    for (const r of rows) out.push([r[0] * 1000, r[3], r[2], r[1], r[4]]); // t, o, h, l, c
    s = e + DAY;
  }
  return out;
}

async function binance() {
  const out = [];
  for (let s = START; ; ) {
    const rows = await getJSON(`https://data-api.binance.vision/api/v3/klines?symbol=BTCUSDT&interval=1d&limit=1000&startTime=${s}`);
    for (const k of rows) out.push([k[0], +k[1], +k[2], +k[3], +k[4]]);
    if (rows.length < 1000) break;
    s = rows[rows.length - 1][0] + DAY;
  }
  return out;
}

let candles = null, source = null;
for (const [name, fn] of [['Coinbase', coinbase], ['Binance', binance]]) {
  try { candles = await fn(); source = name; if (candles.length > 500) break; }
  catch (e) { console.warn(`${name}: ${e.message}`); candles = null; }
}

if (!candles || candles.length < 500) {
  console.warn('No se pudieron descargar las velas; se conserva el archivo anterior si existe.');
  try { await readFile(OUT); } catch { await writeFile(OUT, JSON.stringify({ updated: null, source: null, candles: [] })); }
  process.exit(0);
}

const map = new Map();
for (const c of candles) if (c.every(v => Number.isFinite(v))) map.set(Math.floor(c[0] / DAY) * DAY, [Math.floor(c[0] / DAY) * DAY, ...c.slice(1)]);
const sorted = [...map.values()].sort((a, b) => a[0] - b[0]);
await writeFile(OUT, JSON.stringify({ updated: new Date().toISOString(), source, candles: sorted }));
console.log(`${sorted.length} velas de ${source}`);
