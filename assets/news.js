// Noticias propias (data/posts.json) y titulares automáticos (data/headlines.json).
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = (u) => { if (typeof u !== 'string' || !u.trim()) return null; try { const x = new URL(u, location.href); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (_) { return null; } };
  const fmtDay = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  const fmtShort = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  function parseDate(s) { if (!s) return null; const d = new Date(s); return isNaN(d) ? null : d; }

  async function getJSON(url) {
    const r = await fetch(url + (url.includes('?') ? '&' : '?') + 'v=' + Math.floor(Date.now() / 60000), { cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r.json();
  }

  async function renderPosts(el) {
    try {
      const posts = await getJSON('data/posts.json');
      const list = (Array.isArray(posts) ? posts : []).filter(p => p && p.titulo && p.publicar !== false)
        .sort((a, b) => (parseDate(b.fecha) || 0) - (parseDate(a.fecha) || 0));
      if (!list.length) { el.innerHTML = '<p class="muted">Todavía no hay noticias.</p>'; return; }
      el.innerHTML = list.map(p => {
        const d = parseDate(p.fecha);
        const link = safeUrl(p.enlace), img = safeUrl(p.imagen);
        return `<article class="post">
          ${d ? `<time datetime="${esc(d.toISOString())}">${esc(fmtDay.format(d))}</time>` : ''}
          <h3>${esc(p.titulo)}</h3>
          ${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : ''}
          ${p.texto ? `<p>${esc(p.texto)}</p>` : ''}
          ${link ? `<a href="${esc(link)}" target="_blank" rel="noopener noreferrer">Leer más →</a>` : ''}
        </article>`;
      }).join('');
    } catch (e) {
      el.innerHTML = '<p class="muted">No se pudieron cargar las noticias.</p>';
    }
  }

  async function renderHeadlines(el, info) {
    try {
      const j = await getJSON('data/headlines.json');
      const items = (Array.isArray(j.items) ? j.items : []).filter(i => i && i.title && safeUrl(i.link));
      const upd = parseDate(j.updated);
      if (upd) info.textContent = 'Recopilados automáticamente de medios especializados · actualizado ' + fmtShort.format(upd);
      if (!items.length) { el.innerHTML = '<li class="muted">Aún no hay titulares (se cargan con la actualización automática).</li>'; return; }
      el.innerHTML = items.slice(0, 30).map(i => {
        const d = parseDate(i.date);
        return `<li><a href="${esc(safeUrl(i.link))}" target="_blank" rel="noopener noreferrer">${esc(i.title)}</a>
          <div class="meta">${esc(i.source || '')}${d ? ' · ' + esc(fmtShort.format(d)) : ''}</div></li>`;
      }).join('');
    } catch (e) {
      el.innerHTML = '<li class="muted">Aún no hay titulares (se cargan con la actualización automática).</li>';
    }
  }

  window.BTCNews = { renderPosts, renderHeadlines };
})();
