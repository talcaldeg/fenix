// Service worker de Fénix: deja el sitio instalable como app en el celular y legible sin señal.
//
// - Portada, catálogo y lector: de la última instalación completa, sin esperar a la red.
// - Otras páginas y demás texto: primero la red (así nadie se queda con una ficha vieja); si no
//   hay señal o tarda más de 4 s, lo guardado de la última visita.
// - Imágenes, índice de Delibris y fichas/: lo guardado al tiro y se refresca por detrás.
// - libros/ (EPUB y PDF) no se guarda: se descarga al teléfono, y duplicarlo llenaría la memoria.
// - Lo de otros sitios (GoatCounter, Delibris) pasa directo.
// VERSION la reescribe herramientas/gen_estaticos.js cuando cambian index.html, datos.js, img/ o lector/: el
// navegador ve un sw.js distinto, instala el nuevo y este borra las cachés viejas.
const VERSION = "fenix-3f37b9eb41";
// El lector (lector/) entra entero al instalarse: tiene que abrir sin señal aunque nunca se haya visitado.
const BASICO = ["./", "datos-lista.js?v=2", "fichas/_citas.json", "manifest.webmanifest", "img/favicon.svg", "img/icono-192.png",
  "lector/", "lector/lector.js", "lector/epub-worker.js", "lector/manifest.webmanifest", "lector/vendor/fflate.js", "lector/catalogo.json",
  "lector/fuentes/eb-garamond-latin-wght-normal.woff2", "lector/fuentes/eb-garamond-latin-wght-italic.woff2",
  "lector/fuentes/eb-garamond-latin-ext-wght-normal.woff2", "lector/fuentes/eb-garamond-latin-ext-wght-italic.woff2"];

self.addEventListener("install", e => {
  // Revalidar al instalar: una respuesta HTTP anterior todavía puede tener 10 min de vigencia.
  // Solo se activa la nueva versión cuando se han guardado juntos la portada y sus datos.
  const archivos = BASICO.map(ruta => new Request(new URL(ruta, self.registration.scope), { cache: "no-cache" }));
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(archivos)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith("fenix-") && k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

const SIN_SENAL = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark"><title>Proyecto Fénix · Sin conexión</title>
<style>:root{color-scheme:light dark}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:16px;background:#faf6ef;color:#2a1f1a;font:17px/1.6 Georgia,serif;text-align:center}
@media (prefers-color-scheme:dark){body{background:#16110f;color:#f2e9dc}}a{color:#e8b04a}</style>
<main><h1>Sin conexión</h1><p>Esta página todavía no está guardada en tu teléfono. Lo que ya abriste antes se puede leer sin señal.</p>
<p lang="en">You're offline. Pages you opened before can still be read.</p><p><a href="./">Volver a la biblioteca · Back to the library</a></p></main></html>`;

// Respuesta de la red con plazo; si falla o tarda, lo guardado. Lo bueno de la red se guarda.
async function redPrimero(req, cache){
  const guardado = cache.match(req, { ignoreSearch: req.mode === "navigate" && new URL(req.url).pathname.endsWith("/") });
  // GitHub Pages manda max-age=600: sin "no-cache", la red devolvía hasta 10 minutos la versión
  // anterior del navegador. "no-cache" revalida con el servidor (barato: responde 304 si no cambió).
  const red = fetch(req, { cache: "no-cache" }).then(r => { if (r.ok) cache.put(req, r.clone()); return r; });
  const plazo = new Promise(ok => setTimeout(ok, 4000)).then(() => guardado);
  try {
    const r = await Promise.race([red, plazo]);
    if (r) return r;
    return await red;
  } catch (err) {
    const g = await guardado;
    if (g) return g;
    if (req.mode === "navigate") return new Response(SIN_SENAL, { headers: { "Content-Type": "text/html; charset=utf-8" } });
    throw err;
  }
}

async function guardadoPrimero(req, cache){
  const g = await cache.match(req);
  // "no-cache", como en redPrimero: sin eso el refresco por detrás traía la misma imagen vieja
  // de la caché HTTP del navegador (max-age=600) y la nueva no llegaba nunca a guardarse.
  const red = fetch(req, { cache: "no-cache" }).then(r => { if (r.ok) cache.put(req, r.clone()); return r; }).catch(() => g);
  return g || red;
}

// Lo guardado al instalar esta VERSION, sin refresco por detrás: así el lector nunca mezcla un index.html
// nuevo con un lector.js viejo. Lo que falte (un archivo agregado después) se pide a la red y se guarda.
async function soloGuardado(req, cache, clave = req){
  const g = await cache.match(clave, { ignoreSearch: true });
  if (g) return g;
  return redPrimero(req, cache);
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET" || req.headers.has("range")) return;
  const url = new URL(req.url);
  const raiz = new URL("./", self.registration.scope);
  // Las portadas grandes vienen de Cloudflare (herramientas/nube.py): la de una ficha ya abierta se guarda.
  if (url.origin === "https://fenix-img.pages.dev" && req.mode === "cors") {
    e.respondWith(caches.open(VERSION).then(c => guardadoPrimero(req, c)));
    return;
  }
  if (url.origin !== raiz.origin || !url.pathname.startsWith(raiz.pathname)) return;
  const ruta = url.pathname.slice(raiz.pathname.length);
  if (ruta.startsWith("libros/") || ruta === "sw.js") return;
  // El índice de Delibris cambia pocas veces: como las imágenes, lo guardado al tiro (en el catálogo
  // mundial cada trozo esperaba la revalidación con GitHub, ~0,4 s).
  const primeroGuardado = ruta.startsWith("img/") || ruta.startsWith("delibris/") || ruta.startsWith("fichas/");
  // La raíz y /index.html entregan el mismo HTML. El sitio sigue leyendo ?q, ?abrir y ?l
  // de la barra. La comprobación de sw.js al navegar trae la próxima versión en segundo plano.
  const inicio = ruta === "" || ruta === "index.html";
  const lector = ruta.startsWith("lector/") && ruta !== "lector/catalogo.json";
  e.respondWith(caches.open(VERSION).then(c => {
    if (inicio) return soloGuardado(req, c, raiz.href);
    if (lector || ruta === "datos-lista.js" || ruta === "fichas/_citas.json") return soloGuardado(req, c);
    return primeroGuardado ? guardadoPrimero(req, c) : redPrimero(req, c);
  }));
});
