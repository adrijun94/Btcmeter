// Lee feeds RSS de medios de bitcoin y escribe data/headlines.json.
// Para cambiar los medios, edita la lista FEEDS.
import { writeFile } from 'node:fs/promises';

const FEEDS = [
  { source: 'Cointelegraph (ES)', url: 'https://es.cointelegraph.com/rss/tag/bitcoin' },
  { source: 'CriptoNoticias', url: 'https://www.criptonoticias.com/feed/', filter: true },
  { source: 'Bitcoin Magazine', url: 'https://bitcoinmagazine.com/.rss/full/' },
  { source: 'Cointelegraph', url: 'https://cointelegraph.com/rss/tag/bitcoin' },
  { source: 'CoinDesk', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/', filter: true },
  { source: 'Decrypt', url: 'https://decrypt.co/feed', filter: true }
];
const KEYWORDS = /\b(bitcoin|btc|satoshi|halving|saylor|strategy|etf|miner[oa]s?|mining|minería)\b/i;
const MAX = 40;
const OUT = new URL('../data/headlines.json', import.meta.url);

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
function clean(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]*>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .replace(/\s+/g, ' ').trim();
}
function tag(block, name) {
  const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? clean(m[1]) : '';
}

export function parseFeed(xml, source, filter) {
  const items = [];
  const blocks = xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || [];
  for (const b of blocks) {
    const title = tag(b, 'title');
    let link = tag(b, 'link');
    if (!link) { const m = b.match(/<link[^>]*href="([^"]+)"/i); link = m ? m[1] : ''; }
    const date = new Date(tag(b, 'pubDate') || tag(b, 'published') || tag(b, 'updated') || tag(b, 'dc:date'));
    if (!title || !/^https?:\/\//.test(link)) continue;
    if (filter && !KEYWORDS.test(title + ' ' + tag(b, 'description').slice(0, 400))) continue;
    items.push({ title, link, source, date: isNaN(date) ? null : date.toISOString() });
  }
  return items;
}

async function main() {
  const all = [];
  await Promise.all(FEEDS.map(async (f) => {
    try {
      const ctrl = new AbortController(); setTimeout(() => ctrl.abort(), 20000);
      const r = await fetch(f.url, { signal: ctrl.signal, headers: { 'User-Agent': 'Mozilla/5.0 (compatible; btcmeter-site)' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const items = parseFeed(await r.text(), f.source, f.filter);
      console.log(`${f.source}: ${items.length}`);
      all.push(...items);
    } catch (e) { console.warn(`${f.source}: ${e.message}`); }
  }));
  const seen = new Set(), out = [];
  for (const i of all.sort((a, b) => (b.date || '').localeCompare(a.date || ''))) {
    const key = i.link.split('?')[0];
    if (seen.has(key)) continue;
    seen.add(key); out.push(i);
    if (out.length >= MAX) break;
  }
  await writeFile(OUT, JSON.stringify({ updated: new Date().toISOString(), items: out }, null, 1));
  console.log(`Titulares: ${out.length}`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
