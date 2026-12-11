// Textos de la web en 5 idiomas. Inglés por defecto.
// Para corregir una traducción, cambia el texto aquí.
(function () {
  'use strict';
  const LANGS = {
    en: { name: 'English', locale: 'en-US' },
    es: { name: 'Español', locale: 'es-ES' },
    de: { name: 'Deutsch', locale: 'de-DE' },
    fr: { name: 'Français', locale: 'fr-FR' },
    pl: { name: 'Polski', locale: 'pl-PL' }
  };

  const T = {
    en: {
      tagline: 'Bitcoin news and charts',
      'nav.chart': 'Chart', 'nav.news': 'News', 'nav.headlines': 'Headlines',
      'status.connecting': 'connecting…', 'status.live': 'live · {via}', 'status.poll': 'every 10 s', 'status.off': 'offline',
      'chg.24h': '24 h',
      'chart.title': 'COVID crash vs current crash',
      'chart.sub.prices': 'Both lines start at the low of their crash (day 0). Left axis: BTC price in 2020. Right axis: BTC price in this cycle. Log scale; updates live with every trade.',
      'chart.sub.norm': 'Both lines start at the low of their crash (day 0 = 0 %). The axis shows the rise from each low. Log scale; updates live with every trade.',
      'range.all': '−1 to +6 months', 'range.3m': '−1 to +3 months', 'range.short': '−15 to +30 days',
      'y.prices': 'Prices', 'y.norm': 'Normalized',
      'zoom.in': 'Zoom in', 'zoom.out': 'Zoom out', 'zoom.undo': 'Undo zoom', 'zoom.reset': 'Reset zoom',
      'zoom.hint': 'Drag across the chart, or use + and −, to zoom. Double-click undoes the zoom.',
      'full.on': 'Full screen', 'full.off': 'Exit full screen',
      'legend.covid': 'COVID crash', 'legend.now': 'current crash',
      'axis.price': '{label} (US$)', 'axis.norm': 'Rise from the low',
      'settings.summary': 'Comparison settings',
      'settings.a': 'Day 0 of the COVID crash', 'settings.b': 'Day 0 of the current crash', 'settings.auto': 'Automatic',
      'settings.hint': 'In automatic mode, day 0 is the day with the lowest daily close: between 15 Feb 2020 and 15 Apr 2020 for COVID, and within the last 90 days for the current crash (if the price makes a new low, the chart moves by itself).',
      'table.summary': 'Show the data as a table', 'table.day': 'Day', 'table.date': 'Date ({label})', 'table.price': 'Price',
      'msg.loading': 'Loading price data…', 'msg.noData': 'There is no data for one of the chosen dates.',
      'msg.noBase': 'There is no price data around the chosen day 0.', 'msg.failed': 'Prices could not be downloaded. Retrying in a minute.',
      'stat.fromLow': 'From the current low', 'stat.lowNote': 'low {price} · {date}',
      'stat.days': 'Days since the low', 'stat.timesLow': '{x} the low',
      'stat.sameDay': 'In 2020, day {d}', 'stat.half': 'In 2020, 6 months later',
      'stat.fromAth': 'From the all-time high', 'stat.athNote': 'all-time high {price}',
      'foot.text': 'Daily candles in UTC ({source}); the last point moves with the live price. Day 0 of each line is its lowest daily close, so both lines touch 0 % there; both lines share the scale relative to their low (same height = same % rise).',
      'foot.saved': 'saved copy', 'foot.last': 'Last price: {time} ({via}).',
      'tip.day': 'Day {d} from the low', 'day.suffix': 'd',
      'news.title': 'News', 'news.none': 'No news yet.', 'news.failed': 'The news could not be loaded.', 'news.more': 'Read more →',
      'head.title': 'Bitcoin headlines', 'head.info': "Collected automatically from English-language media; titles translated automatically. Links open the original article.",
      'head.updated': "Collected automatically from English-language media · updated {date}", 'head.none': 'No headlines yet (they load with the automatic update).',
      'ai.badge': "AI summary", 'ai.when': "updated {date}",
      'ai.note': "Written by AI from the headlines below (not from the full articles). It may contain mistakes.",
      'head.orig': "Original: “{title}”",
      loading: 'Loading…',
      footer: 'Price data: Binance and Coinbase (public APIs). Not financial advice.',
      lang: 'Language'
    },
    es: {
      tagline: 'Noticias y gráficos de bitcoin',
      'nav.chart': 'Gráfico', 'nav.news': 'Noticias', 'nav.headlines': 'Titulares',
      'status.connecting': 'conectando…', 'status.live': 'en directo · {via}', 'status.poll': 'cada 10 s', 'status.off': 'sin conexión',
      'chg.24h': '24 h',
      'chart.title': 'Caída del COVID vs caída actual',
      'chart.sub.prices': 'Las dos líneas empiezan en el mínimo de su caída (día 0). Eje izquierdo: precio de BTC en 2020. Eje derecho: precio de BTC en este ciclo. Escala logarítmica; se actualiza en directo con cada operación.',
      'chart.sub.norm': 'Las dos líneas empiezan en el mínimo de su caída (día 0 = 0 %). El eje muestra la subida desde cada mínimo. Escala logarítmica; se actualiza en directo con cada operación.',
      'range.all': '−1 a +6 meses', 'range.3m': '−1 a +3 meses', 'range.short': '−15 a +30 días',
      'y.prices': 'Precios', 'y.norm': 'Normalizado',
      'zoom.in': 'Acercar', 'zoom.out': 'Alejar', 'zoom.undo': 'Deshacer zoom', 'zoom.reset': 'Quitar zoom',
      'zoom.hint': 'Arrastra sobre el gráfico, o usa + y −, para hacer zoom. Doble clic deshace el zoom.',
      'full.on': 'Pantalla completa', 'full.off': 'Salir de pantalla completa',
      'legend.covid': 'caída COVID', 'legend.now': 'caída actual',
      'axis.price': '{label} (US$)', 'axis.norm': 'Subida desde el mínimo',
      'settings.summary': 'Ajustes de la comparación',
      'settings.a': 'Día 0 de la caída COVID', 'settings.b': 'Día 0 de la caída actual', 'settings.auto': 'Automático',
      'settings.hint': 'En automático, el día 0 es el día con el cierre diario más bajo: entre el 15/02/2020 y el 15/04/2020 para el COVID, y en los últimos 90 días para la caída actual (si el precio marca un mínimo nuevo, el gráfico se recoloca solo).',
      'table.summary': 'Ver los datos en tabla', 'table.day': 'Día', 'table.date': 'Fecha ({label})', 'table.price': 'Precio',
      'msg.loading': 'Cargando datos de precio…', 'msg.noData': 'Faltan datos para alguna de las dos fechas elegidas.',
      'msg.noBase': 'Faltan datos de precio alrededor del día 0 elegido.', 'msg.failed': 'No se pudieron descargar los precios. Se reintentará en un minuto.',
      'stat.fromLow': 'Desde el mínimo actual', 'stat.lowNote': 'mínimo {price} · {date}',
      'stat.days': 'Días desde el mínimo', 'stat.timesLow': '{x} el mínimo',
      'stat.sameDay': 'En 2020, día {d}', 'stat.half': 'En 2020, 6 meses después',
      'stat.fromAth': 'Desde el máximo histórico', 'stat.athNote': 'máximo {price}',
      'foot.text': 'Velas diarias en UTC ({source}); el último punto se mueve con el precio en directo. El día 0 de cada línea es su cierre diario más bajo, así que las dos tocan el 0 % ahí; las dos líneas comparten la escala relativa a su mínimo (misma altura = misma subida en %).',
      'foot.saved': 'copia guardada', 'foot.last': 'Último precio: {time} ({via}).',
      'tip.day': 'Día {d} desde el mínimo', 'day.suffix': 'd',
      'news.title': 'Noticias', 'news.none': 'Todavía no hay noticias.', 'news.failed': 'No se pudieron cargar las noticias.', 'news.more': 'Leer más →',
      'head.title': 'Titulares de bitcoin', 'head.info': "Recopilados automáticamente de medios en inglés; títulos traducidos automáticamente. Los enlaces abren la noticia original.",
      'head.updated': "Recopilados automáticamente de medios en inglés · actualizado {date}", 'head.none': 'Aún no hay titulares (se cargan con la actualización automática).',
      'ai.badge': "Resumen IA", 'ai.when': "actualizado {date}",
      'ai.note': "Escrito por IA a partir de los titulares de abajo (no de las noticias completas). Puede contener errores.",
      'head.orig': "Original: “{title}”",
      loading: 'Cargando…',
      footer: 'Datos de precio: Binance y Coinbase (API públicas). No es asesoramiento financiero.',
      lang: 'Idioma'
    },
    de: {
      tagline: 'Bitcoin-Nachrichten und -Charts',
      'nav.chart': 'Chart', 'nav.news': 'Nachrichten', 'nav.headlines': 'Schlagzeilen',
      'status.connecting': 'verbinde…', 'status.live': 'live · {via}', 'status.poll': 'alle 10 s', 'status.off': 'keine Verbindung',
      'chg.24h': '24 Std.',
      'chart.title': 'COVID-Crash vs. aktueller Crash',
      'chart.sub.prices': 'Beide Linien beginnen am Tief ihres Crashs (Tag 0). Linke Achse: BTC-Kurs 2020. Rechte Achse: BTC-Kurs in diesem Zyklus. Logarithmische Skala; wird mit jedem Trade live aktualisiert.',
      'chart.sub.norm': 'Beide Linien beginnen am Tief ihres Crashs (Tag 0 = 0 %). Die Achse zeigt den Anstieg vom jeweiligen Tief. Logarithmische Skala; wird mit jedem Trade live aktualisiert.',
      'range.all': '−1 bis +6 Monate', 'range.3m': '−1 bis +3 Monate', 'range.short': '−15 bis +30 Tage',
      'y.prices': 'Kurse', 'y.norm': 'Normalisiert',
      'zoom.in': 'Vergrößern', 'zoom.out': 'Verkleinern', 'zoom.undo': 'Zoom rückgängig', 'zoom.reset': 'Zoom zurücksetzen',
      'zoom.hint': 'Zum Zoomen über den Chart ziehen oder + und − verwenden. Doppelklick macht den Zoom rückgängig.',
      'full.on': 'Vollbild', 'full.off': 'Vollbild beenden',
      'legend.covid': 'COVID-Crash', 'legend.now': 'aktueller Crash',
      'axis.price': '{label} (US$)', 'axis.norm': 'Anstieg vom Tief',
      'settings.summary': 'Einstellungen des Vergleichs',
      'settings.a': 'Tag 0 des COVID-Crashs', 'settings.b': 'Tag 0 des aktuellen Crashs', 'settings.auto': 'Automatisch',
      'settings.hint': 'Automatisch ist Tag 0 der Tag mit dem tiefsten Tagesschlusskurs: zwischen dem 15.02.2020 und dem 15.04.2020 für COVID und in den letzten 90 Tagen für den aktuellen Crash (macht der Kurs ein neues Tief, verschiebt sich der Chart von selbst).',
      'table.summary': 'Daten als Tabelle anzeigen', 'table.day': 'Tag', 'table.date': 'Datum ({label})', 'table.price': 'Kurs',
      'msg.loading': 'Kursdaten werden geladen…', 'msg.noData': 'Für eines der gewählten Daten fehlen Kurse.',
      'msg.noBase': 'Um den gewählten Tag 0 fehlen Kursdaten.', 'msg.failed': 'Die Kurse konnten nicht geladen werden. Neuer Versuch in einer Minute.',
      'stat.fromLow': 'Seit dem aktuellen Tief', 'stat.lowNote': 'Tief {price} · {date}',
      'stat.days': 'Tage seit dem Tief', 'stat.timesLow': '{x} das Tief',
      'stat.sameDay': '2020, Tag {d}', 'stat.half': '2020, 6 Monate danach',
      'stat.fromAth': 'Seit dem Allzeithoch', 'stat.athNote': 'Allzeithoch {price}',
      'foot.text': 'Tageskerzen in UTC ({source}); der letzte Punkt folgt dem Live-Kurs. Tag 0 jeder Linie ist ihr tiefster Tagesschluss, dort berühren beide Linien 0 %; beide Linien teilen die Skala relativ zu ihrem Tief (gleiche Höhe = gleicher Anstieg in %).',
      'foot.saved': 'gespeicherte Kopie', 'foot.last': 'Letzter Kurs: {time} ({via}).',
      'tip.day': 'Tag {d} ab dem Tief', 'day.suffix': 'T',
      'news.title': 'Nachrichten', 'news.none': 'Noch keine Nachrichten.', 'news.failed': 'Die Nachrichten konnten nicht geladen werden.', 'news.more': 'Weiterlesen →',
      'head.title': 'Bitcoin-Schlagzeilen', 'head.info': "Automatisch aus englischsprachigen Medien gesammelt; Titel automatisch übersetzt. Links öffnen den Originalartikel.",
      'head.updated': "Automatisch aus englischsprachigen Medien gesammelt · aktualisiert {date}", 'head.none': 'Noch keine Schlagzeilen (sie kommen mit der automatischen Aktualisierung).',
      'ai.badge': "KI-Zusammenfassung", 'ai.when': "aktualisiert {date}",
      'ai.note': "Von KI aus den Schlagzeilen unten verfasst (nicht aus den vollständigen Artikeln). Sie kann Fehler enthalten.",
      'head.orig': "Original: „{title}“",
      loading: 'Wird geladen…',
      footer: 'Kursdaten: Binance und Coinbase (öffentliche APIs). Keine Finanzberatung.',
      lang: 'Sprache'
    },
    fr: {
      tagline: 'Actualités et graphiques bitcoin',
      'nav.chart': 'Graphique', 'nav.news': 'Actualités', 'nav.headlines': 'Titres',
      'status.connecting': 'connexion…', 'status.live': 'en direct · {via}', 'status.poll': 'toutes les 10 s', 'status.off': 'hors ligne',
      'chg.24h': '24 h',
      'chart.title': 'Krach du COVID vs krach actuel',
      'chart.sub.prices': 'Les deux courbes partent du plus bas de leur krach (jour 0). Axe de gauche : prix du BTC en 2020. Axe de droite : prix du BTC dans ce cycle. Échelle logarithmique ; mise à jour en direct à chaque transaction.',
      'chart.sub.norm': 'Les deux courbes partent du plus bas de leur krach (jour 0 = 0 %). L’axe montre la hausse depuis chaque plus bas. Échelle logarithmique ; mise à jour en direct à chaque transaction.',
      'range.all': '−1 à +6 mois', 'range.3m': '−1 à +3 mois', 'range.short': '−15 à +30 jours',
      'y.prices': 'Prix', 'y.norm': 'Normalisé',
      'zoom.in': 'Zoom avant', 'zoom.out': 'Zoom arrière', 'zoom.undo': 'Annuler le zoom', 'zoom.reset': 'Réinitialiser le zoom',
      'zoom.hint': 'Faites glisser sur le graphique, ou utilisez + et −, pour zoomer. Un double-clic annule le zoom.',
      'full.on': 'Plein écran', 'full.off': 'Quitter le plein écran',
      'legend.covid': 'krach du COVID', 'legend.now': 'krach actuel',
      'axis.price': '{label} (US$)', 'axis.norm': 'Hausse depuis le plus bas',
      'settings.summary': 'Réglages de la comparaison',
      'settings.a': 'Jour 0 du krach du COVID', 'settings.b': 'Jour 0 du krach actuel', 'settings.auto': 'Automatique',
      'settings.hint': 'En automatique, le jour 0 est le jour à la clôture journalière la plus basse : entre le 15/02/2020 et le 15/04/2020 pour le COVID, et sur les 90 derniers jours pour le krach actuel (si le prix fait un nouveau plus bas, le graphique se recale seul).',
      'table.summary': 'Afficher les données en tableau', 'table.day': 'Jour', 'table.date': 'Date ({label})', 'table.price': 'Prix',
      'msg.loading': 'Chargement des prix…', 'msg.noData': 'Il manque des données pour l’une des dates choisies.',
      'msg.noBase': 'Il manque des prix autour du jour 0 choisi.', 'msg.failed': 'Impossible de télécharger les prix. Nouvel essai dans une minute.',
      'stat.fromLow': 'Depuis le plus bas actuel', 'stat.lowNote': 'plus bas {price} · {date}',
      'stat.days': 'Jours depuis le plus bas', 'stat.timesLow': '{x} le plus bas',
      'stat.sameDay': 'En 2020, jour {d}', 'stat.half': 'En 2020, 6 mois après',
      'stat.fromAth': 'Depuis le plus haut historique', 'stat.athNote': 'plus haut {price}',
      'foot.text': 'Bougies journalières en UTC ({source}) ; le dernier point suit le prix en direct. Le jour 0 de chaque courbe est sa clôture journalière la plus basse, où les deux courbes touchent 0 % ; les deux courbes partagent l’échelle relative à leur plus bas (même hauteur = même hausse en %).',
      'foot.saved': 'copie enregistrée', 'foot.last': 'Dernier prix : {time} ({via}).',
      'tip.day': 'Jour {d} depuis le plus bas', 'day.suffix': 'j',
      'news.title': 'Actualités', 'news.none': 'Pas encore d’actualités.', 'news.failed': 'Impossible de charger les actualités.', 'news.more': 'Lire la suite →',
      'head.title': 'Titres sur le bitcoin', 'head.info': "Collectés automatiquement dans des médias anglophones ; titres traduits automatiquement. Les liens ouvrent l’article original.",
      'head.updated': "Collectés automatiquement dans des médias anglophones · mis à jour {date}", 'head.none': 'Pas encore de titres (ils arrivent avec la mise à jour automatique).',
      'ai.badge': "Résumé IA", 'ai.when': "mis à jour {date}",
      'ai.note': "Rédigé par une IA à partir des titres ci-dessous (pas des articles complets). Il peut contenir des erreurs.",
      'head.orig': "Original : « {title} »",
      loading: 'Chargement…',
      footer: 'Données de prix : Binance et Coinbase (API publiques). Ceci n’est pas un conseil financier.',
      lang: 'Langue'
    },
    pl: {
      tagline: 'Wiadomości i wykresy bitcoina',
      'nav.chart': 'Wykres', 'nav.news': 'Wiadomości', 'nav.headlines': 'Nagłówki',
      'status.connecting': 'łączenie…', 'status.live': 'na żywo · {via}', 'status.poll': 'co 10 s', 'status.off': 'brak połączenia',
      'chg.24h': '24 h',
      'chart.title': 'Krach COVID a obecny krach',
      'chart.sub.prices': 'Obie linie zaczynają się w dołku swojego krachu (dzień 0). Lewa oś: cena BTC w 2020 r. Prawa oś: cena BTC w tym cyklu. Skala logarytmiczna; aktualizacja na żywo przy każdej transakcji.',
      'chart.sub.norm': 'Obie linie zaczynają się w dołku swojego krachu (dzień 0 = 0 %). Oś pokazuje wzrost od każdego dołka. Skala logarytmiczna; aktualizacja na żywo przy każdej transakcji.',
      'range.all': '−1 do +6 miesięcy', 'range.3m': '−1 do +3 miesięcy', 'range.short': '−15 do +30 dni',
      'y.prices': 'Ceny', 'y.norm': 'Znormalizowany',
      'zoom.in': 'Przybliż', 'zoom.out': 'Oddal', 'zoom.undo': 'Cofnij przybliżenie', 'zoom.reset': 'Resetuj przybliżenie',
      'zoom.hint': 'Przeciągnij po wykresie lub użyj + i −, aby przybliżyć. Dwuklik cofa przybliżenie.',
      'full.on': 'Pełny ekran', 'full.off': 'Zamknij pełny ekran',
      'legend.covid': 'krach COVID', 'legend.now': 'obecny krach',
      'axis.price': '{label} (US$)', 'axis.norm': 'Wzrost od dołka',
      'settings.summary': 'Ustawienia porównania',
      'settings.a': 'Dzień 0 krachu COVID', 'settings.b': 'Dzień 0 obecnego krachu', 'settings.auto': 'Automatycznie',
      'settings.hint': 'W trybie automatycznym dzień 0 to dzień z najniższym dziennym zamknięciem: między 15.02.2020 a 15.04.2020 dla COVID oraz w ostatnich 90 dniach dla obecnego krachu (gdy cena zrobi nowy dołek, wykres sam się przesunie).',
      'table.summary': 'Pokaż dane w tabeli', 'table.day': 'Dzień', 'table.date': 'Data ({label})', 'table.price': 'Cena',
      'msg.loading': 'Wczytywanie cen…', 'msg.noData': 'Brak danych dla jednej z wybranych dat.',
      'msg.noBase': 'Brak cen wokół wybranego dnia 0.', 'msg.failed': 'Nie udało się pobrać cen. Ponowna próba za minutę.',
      'stat.fromLow': 'Od obecnego dołka', 'stat.lowNote': 'dołek {price} · {date}',
      'stat.days': 'Dni od dołka', 'stat.timesLow': '{x} dołka',
      'stat.sameDay': 'W 2020 r., dzień {d}', 'stat.half': 'W 2020 r., 6 miesięcy później',
      'stat.fromAth': 'Od historycznego szczytu', 'stat.athNote': 'szczyt {price}',
      'foot.text': 'Świece dzienne w UTC ({source}); ostatni punkt podąża za ceną na żywo. Dzień 0 każdej linii to jej najniższe dzienne zamknięcie, więc obie linie dotykają tam 0 %; obie linie mają wspólną skalę względem swojego dołka (ta sama wysokość = ten sam wzrost w %).',
      'foot.saved': 'zapisana kopia', 'foot.last': 'Ostatnia cena: {time} ({via}).',
      'tip.day': 'Dzień {d} od dołka', 'day.suffix': 'd',
      'news.title': 'Wiadomości', 'news.none': 'Na razie brak wiadomości.', 'news.failed': 'Nie udało się wczytać wiadomości.', 'news.more': 'Czytaj dalej →',
      'head.title': 'Nagłówki o bitcoinie', 'head.info': "Zbierane automatycznie z mediów anglojęzycznych; tytuły tłumaczone automatycznie. Linki otwierają oryginalny artykuł.",
      'head.updated': "Zbierane automatycznie z mediów anglojęzycznych · aktualizacja {date}", 'head.none': 'Na razie brak nagłówków (pojawią się przy automatycznej aktualizacji).',
      'ai.badge': "Podsumowanie AI", 'ai.when': "aktualizacja {date}",
      'ai.note': "Napisane przez AI na podstawie nagłówków poniżej (nie pełnych artykułów). Może zawierać błędy.",
      'head.orig': "Oryginał: „{title}”",
      loading: 'Wczytywanie…',
      footer: 'Dane cenowe: Binance i Coinbase (publiczne API). To nie jest porada finansowa.',
      lang: 'Język'
    }
  };

  const KEY = 'btcmeter.lang';
  function initial() {
    const q = new URLSearchParams(location.search).get('lang');
    if (q && T[q]) return q;
    try { const s = localStorage.getItem(KEY); if (s && T[s]) return s; } catch (_) {}
    return 'en';
  }
  let lang = initial();
  const listeners = [];

  function t(key, params) {
    let s = (T[lang] && T[lang][key]) ?? T.en[key] ?? key;
    if (params) s = s.replace(/\{(\w+)\}/g, (m, k) => (params[k] ?? m));
    return s;
  }

  function apply() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = t(el.dataset.i18nTitle); el.setAttribute('aria-label', el.title); });
  }

  function set(l) {
    if (!T[l] || l === lang) return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (_) {}
    apply();
    listeners.forEach(fn => fn(l));
  }

  window.I18N = {
    t, set, apply, LANGS,
    get lang() { return lang; },
    get locale() { return LANGS[lang].locale; },
    onChange(fn) { listeners.push(fn); },
    // Para textos de noticias: un texto o un objeto { en: '…', es: '…' }
    pick(v) {
      if (v == null || typeof v !== 'object') return v;
      return v[lang] ?? v.en ?? v.es ?? Object.values(v)[0];
    }
  };
})();
