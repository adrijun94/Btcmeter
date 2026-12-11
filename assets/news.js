// Noticias propias (data/posts.json) y titulares automáticos (data/headlines.json).
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => { if (typeof u !== 'string' || !u.trim()) return null; try { const x = new URL(u, location.href); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (_) { return null; } };
  const I = window.I18N, t = I.t;
  const fmtDay = { format: (d) => new Intl.DateTimeFormat(I.locale, { day: 'numeric', month: 'long', year: 'numeric' }).format(d) };
  const fmtShort = { format: (d) => new Intl.DateTimeFormat(I.locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(d) };
  // Campos de una noticia: en español (titulo, texto…) o en inglés (title, text…);
  // cada uno puede ser un texto o un objeto por idioma { "en": "…", "es": "…" }.
  const field = (p, es, en) => I.pick(p[es] ?? p[en]);

  function parseDate(s) { if (!s) return null; const d = new Date(s); return isNaN(d) ? null : d; }

  async function getJSON(url) {
    const r = await fetch(url + (url.includes('?') ? '&' : '?') + 'v=' + Math.floor(Date.now() / 60000), { cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }

  async function renderPosts(el) {
    try {
      const posts = await getJSON('data/posts.json');
      const list = (Array.isArray(posts) ? posts : []).filter(p => p && field(p, 'titulo', 'title') && (p.publicar ?? p.publish) !== false)
        .sort((a, b) => (parseDate(b.fecha ?? b.date) || 0) - (parseDate(a.fecha ?? a.date) || 0));
      if (!list.length) { el.innerHTML = `<p class="muted">${esc(t('news.none'))}</p>`; return; }
      el.innerHTML = list.map(p => {
        const d = parseDate(p.fecha ?? p.date);
        const title = field(p, 'titulo', 'title'), text = field(p, 'texto', 'text');
        const link = safeUrl(field(p, 'enlace', 'link')), img = safeUrl(field(p, 'imagen', 'image'));
        const external = link && new URL(link).origin !== location.origin;
        return `<article class="post">
          ${d ? `<time datetime="${esc(d.toISOString())}">${esc(fmtDay.format(d))}</time>` : ''}
          <h3>${esc(title)}</h3>
          ${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : ''}
          ${text ? `<p>${esc(text)}</p>` : ''}
          ${link ? `<a href="${esc(link)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(t('news.more'))}</a>` : ''}
        </article>`;
      }).join('');
    } catch (e) {
      el.innerHTML = `<p class="muted">${esc(t('news.failed'))}</p>`;
    }
  }

  async function renderHeadlines(el, info) {
    const box = document.getElementById('aiSummary');
    try {
      const j = await getJSON('data/headlines.json');
      const items = (Array.isArray(j.items) ? j.items : []).filter(i => i && i.title && safeUrl(i.link));
      const upd = parseDate(j.updated);
      info.textContent = upd ? t('head.updated', { date: fmtShort.format(upd) }) : t('head.info');

      // Resumen IA (en el idioma de la página; si falta, en inglés)
      const sm = j.summary && j.summary.text;
      const smText = sm && (sm[I.lang] || sm.en);
      if (box && smText) {
        document.getElementById('aiText').textContent = smText;
        const d = parseDate(j.summary.updated);
        document.getElementById('aiWhen').textContent = d ? t('ai.when', { date: fmtShort.format(d) }) : '';
        box.hidden = false;
      } else if (box) box.hidden = true;

      if (!items.length) { el.innerHTML = `<li class="muted">${esc(t('head.none'))}</li>`; return; }
      el.innerHTML = items.slice(0, 30).map(i => {
        const d = parseDate(i.date);
        const shown = (I.lang !== 'en' && i.t && i.t[I.lang]) || i.title;
        const translated = shown !== i.title;
        return `<li><a href="${esc(safeUrl(i.link))}" target="_blank" rel="noopener noreferrer" hreflang="en"${translated ? ` lang="${esc(I.lang)}"` : ''}>${esc(shown)}</a>
          ${translated ? `<div class="orig" lang="en">${esc(t('head.orig', { title: i.title }))}</div>` : ''}
          <div class="meta">${esc(i.source || '')}${d ? ' · ' + esc(fmtShort.format(d)) : ''}</div></li>`;
      }).join('');
    } catch (e) {
      if (box) box.hidden = true;
      el.innerHTML = `<li class="muted">${esc(t('head.none'))}</li>`;
    }
  }

  window.BTCNews = { renderPosts, renderHeadlines };
})();
