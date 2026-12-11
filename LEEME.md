# BTCmeter — web de noticias y gráficos de bitcoin

Web estática, gratis, alojada en **GitHub Pages**. Sin servidor y sin claves.

- **Precio en directo**: el navegador de cada visitante se conecta a Binance (y a Coinbase si Binance falla) y el gráfico se mueve con cada cambio de precio.
- **Velas diarias**: se descargan al abrir la página y cada 10 minutos.
- **Titulares**: una tarea automática de GitHub los recoge cada 15 minutos de varios medios (lista en `scripts/fetch-news.mjs`).
- **Tus noticias**: en `data/posts.json`.

## Publicarla (una sola vez, ~10 minutos)

1. Crea una cuenta gratuita en https://github.com (si no la tienes).
2. Arriba a la derecha, **+ → New repository**. Nombre: por ejemplo `btcmeter`. Marca **Public** (GitHub Pages es gratis para repositorios públicos). Pulsa **Create repository**.
3. En la página del repositorio, pulsa **uploading an existing file**. Descomprime el ZIP en tu ordenador y arrastra **todo el contenido** de la carpeta `btc-site` (no la carpeta en sí). Pulsa **Commit changes**.
4. Comprueba que se subió el archivo `.github/workflows/actualizar.yml` (en Windows se ve normal; en Mac la carpeta `.github` está oculta: si no aparece, pulsa **Add file → Create new file**, escribe como nombre `.github/workflows/actualizar.yml`, pega el contenido del archivo y guarda).
5. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
6. Pestaña **Actions** → "Actualizar y publicar la web" → **Run workflow**. En 1–2 minutos la web está en `https://TU-USUARIO.github.io/btcmeter/`.

## Publicar una noticia

En GitHub abre `data/posts.json`, pulsa el lápiz (Edit), copia un bloque, cámbialo y pulsa **Commit changes**. En 1–2 minutos aparece en la web.

```json
{
  "fecha": "2026-12-12",
  "titulo": "Título de la noticia",
  "texto": "Texto. Usa \n para saltar de línea.",
  "enlace": "https://enlace-opcional",
  "imagen": "https://imagen-opcional.jpg"
}
```
Separa los bloques con comas. `"publicar": false` oculta una noticia sin borrarla.

**Varios idiomas (opcional):** la web está en inglés por defecto y se puede cambiar a español, alemán, francés y polaco. Si una noticia tiene un solo texto, se ve igual en todos los idiomas. Para traducirla, pon un texto por idioma (`en`, `es`, `de`, `fr`, `pl`); si falta un idioma se muestra el inglés:

```json
"titulo": { "en": "English title", "es": "Título en español" },
"texto":  { "en": "English text",  "es": "Texto en español" }
```

Los textos fijos de la web están en `assets/i18n.js`.

## Notas

- GitHub puede retrasar la tarea de cada 15 min unos minutos, y la **pausa si el repositorio pasa 60 días sin cambios**: publicar una noticia de vez en cuando lo evita (o reactívala en Actions).
- El gráfico: el día 0 de cada línea es el día con el precio más bajo de la caída (COVID: entre el 15/02 y el 15/04/2020; actual: últimos 90 días). Cada línea es el cierre diario dividido por ese mínimo. Las fechas se pueden cambiar en "Ajustes de la comparación".
- Dominio propio (opcional, de pago aparte): Settings → Pages → Custom domain.

## Titulares y resumen IA

- Los titulares salen solo de medios en inglés (lista en `scripts/fetch-news.mjs`). Se muestran traducidos al idioma de la página y el enlace abre la noticia original en inglés.
- La traducción y el resumen los hace **Google Gemini** (nivel gratuito). La clave está guardada como secreto del repositorio `GEMINI_API_KEY` (Settings → Secrets and variables → Actions); nunca en los archivos. Solo se traducen los titulares nuevos y el resumen se renueva como mucho cada 2 horas, para quedar dentro del límite gratuito.
- Si la IA falla o se agota el límite del día, la web sigue funcionando: los titulares nuevos salen en inglés y se mantiene el último resumen.
