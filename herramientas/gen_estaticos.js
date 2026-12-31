// Páginas estáticas para buscadores e IA, a partir de datos.js.
//
// El sitio (index.html) arma todo con JavaScript y navega por #hash: Google no indexa un #hash
// como página aparte, y los rastreadores de IA (GPTBot, ClaudeBot, PerplexityBot) no ejecutan
// JavaScript, así que sin esto solo verían la portada vacía. Este script deja:
//   - libro/<id>/index.html: una página por libro, en el idioma del libro, con por qué leerlo, resumen, citas,
//     descargas, valoración moral, parecidos y datos estructurados (schema.org Book).
//   - libro/<id>/muestra/index.html: las primeras páginas de cada libro con EPUB propio, para «Hojear»
//     en el navegador (el texto sale de herramientas/muestras.py, que este script corre).
//   - dona/index.html y dona/en/index.html: la página de donaciones, con su propia vista previa al compartir.
//   - sitemap.xml: la portada, donar y cada libro; lastmod cambia solo si la página cambió.
//   - llms.txt: el catálogo en texto plano para los sistemas de IA (llmstxt.org).
//   - index.html: el bloque JSON-LD y el catálogo sin JavaScript, al final de la página.
//   - datos-lista.js: el catálogo liviano, los nombres de descarga y las fechas de alta.
//   - sw.js: su VERSION, para que la app instalada se renueve al publicar.
//
// Uso (desde la carpeta fenix):  node herramientas/gen_estaticos.js
// Se corre después de cambiar datos.js. Es idempotente: sin cambios en datos.js no cambia nada.
"use strict";
const fs = require("fs");
const path = require("path");
const huellas = require("./huellas.js");

const RAIZ = path.join(__dirname, "..");
const SITIO = "https://talcaldeg.github.io/fenix/";
// Sin \r: con CRLF de git en Windows, los bloques copiados de index.html hacían que toda página pareciera cambiada.
const leer = f => fs.readFileSync(path.join(RAIZ, f), "utf8").replace(/\r\n/g, "\n");
const escribirSiCambia = (f, txt) => {
  const ruta = path.join(RAIZ, f);
  // git en Windows puede dejar el archivo con CRLF: se compara sin \r para no marcar cambios falsos.
  const antes = fs.existsSync(ruta) ? fs.readFileSync(ruta, "utf8").replace(/\r\n/g, "\n") : null;
  if (antes === txt) return false;
  fs.mkdirSync(path.dirname(ruta), { recursive: true });
  fs.writeFileSync(ruta, txt, "utf8");
  return true;
};

global.window = {};
eval(leer("datos.js"));
const D = window.FENIX;

// Nombre con que se guarda el EPUB en el teléfono: lleva la huella del archivo. Si el libro se
// rearma, el nombre cambia y Chrome lo baja sin preguntar «¿Descargar de nuevo?»; si es el mismo
// archivo, el aviso sigue saliendo (ya lo tiene). La URL no cambia, así no se rompen los enlaces.
const nombresDescarga = {};
const nombreDescarga = u => nombresDescarga[u] || (nombresDescarga[u] = path.basename(u).replace(/(\.[^.]+)$/,
  "-" + huellas.sha1(u).slice(0, 6) + "$1"));
const attrArchivo = (f, u) => f === "pdf" ? `target="_blank" rel="noopener"` : `download="${esc(nombreDescarga(u))}"`;
// Los EPUB y PDF se entregan desde Cloudflare Pages (herramientas/nube.py). En datos.js la ruta sigue siendo
// libros/<archivo>; aquí y en urlArchivo de index.html se vuelve su URL. El botón del EPUB va por /d/, con el
// nombre con huella en la ruta (entre dos sitios se ignora «download»); los datos para buscadores, la dirección fija.
const NUBE = "https://fenix-libros.pages.dev/";
const urlFija = u => NUBE + u;
const urlArchivo = u => /\.epub$/i.test(u) ? `${NUBE}d/${path.basename(u, ".epub")}/${nombreDescarga(u)}` : NUBE + u;
const CARPETA_PDF = (() => {
  for (let d = RAIZ; d !== path.dirname(d); d = path.dirname(d))
    if (fs.existsSync(path.join(d, "fenix-pdf", ".git"))) return path.join(d, "fenix-pdf");
  return null;
})();
const existeArchivo = u => fs.existsSync(path.join(RAIZ, u)) ||
  (/\.pdf$/i.test(u) && (!CARPETA_PDF || fs.existsSync(path.join(CARPETA_PDF, u))));

// Regla dura: una obra, una ficha. Si hay un posible duplicado, no se genera nada.
const { revisarDuplicados } = require("./revisar_duplicados.js");
const duplicados = revisarDuplicados(D);
if (duplicados.length){ console.error("Posibles libros duplicados en datos.js:\n" + duplicados.map(p => "- " + p).join("\n")); process.exit(1); }

// La valoración moral de cada ficha debe calzar con el índice de Delibris (una ficha con null
// mostraría «Sin valoración» aunque Delibris lo reseñe).
const { revisarDelibris } = require("./revisar_delibris.js");
const moral = revisarDelibris(D).problemas;
if (moral.length){ console.error("Valoración de Delibris desalineada con el índice:\n" + moral.map(p => "- " + p).join("\n") + "\nCorregir con: node herramientas/revisar_delibris.js --arreglar"); process.exit(1); }

// Regla fija del menú: máximo 6 entradas de primer nivel en la barra (enlaces sueltos más el
// submenú Colaborar). Lo nuevo entra en una vista existente o en el submenú, nunca como entrada.
const MAX_MENU = 6;
{
  const nav = (leer("index.html").match(/<nav class="menu"[^>]*>([\s\S]*?)<\/nav>/) || [])[1];
  if (!nav){ console.error('index.html no tiene <nav class="menu">'); process.exit(1); }
  const entradas = (nav.replace(/<details[\s\S]*?<\/details>/g, "<details>").match(/<a\b|<details>/g) || []).length;
  if (entradas > MAX_MENU){ console.error(`El menú tiene ${entradas} entradas de primer nivel; el máximo es ${MAX_MENU}. Fusionar vistas o pasar alguna al submenú.`); process.exit(1); }
}

// Primeras páginas de cada EPUB de libros/ para «Hojear» (muestras/<archivo>.json). muestras.py solo
// rehace las de los EPUB nuevos o cambiados.
{
  const r = require("child_process").spawnSync("python", [path.join(__dirname, "muestras.py")], { encoding: "utf8", env: { ...process.env, PYTHONIOENCODING: "utf-8" } });
  if (r.status !== 0){ console.error("herramientas/muestras.py falló:\n" + (r.stderr || r.error)); process.exit(1); }
  if (r.stdout.trim()) process.stdout.write(r.stdout);
}
const muestraDe = l => {
  const e = (l.archivos || {}).epub;
  const f = e && path.join(RAIZ, "muestras", path.basename(e, ".epub") + ".json");
  return f && fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null;
};

// Mismo criterio que enIdioma() de index.html: la versión de otro idioma reemplaza los campos de la
// ficha y tiene su propia página en libro/<id>/<idioma>/.
const vista = (l, lang) => {
  const v = (l.versiones || {})[lang];
  if (!v || l.idioma === lang) return l;
  const externos = [...(v.externos || []).map(e => ({ idioma: lang, ...e })), ...(l.externos || []).map(e => ({ idioma: l.idioma, ...e }))];
  return { ...l, archivos: {}, comprar: [], lecturaCompleta: false, leerEnLinea: false, lecturaIlustrada: false, galeriaLectura: null, autoresLectura: null, licenciaLectura: null, ...v, idioma: lang, externos, _ruta: `libro/${l.id}/${lang}/`, _base: "../../../" };
};
// Todas las páginas de libro: la de cada ficha y la de cada versión.
const PAGINAS = D.libros.flatMap(l => [l, ...Object.keys(l.versiones || {}).map(k => vista(l, k))]);

// Leer en línea: el libro entero, una página por capítulo en libro/<id>/leer/<slug>/, para que quien busca
// en Google una frase del libro llegue a Fénix (2-dic-2026). Solo fichas con `leerEnLinea: true` y EPUB de
// md_a_epub.py; el texto sale de herramientas/lectura_html.py (leer/<archivo>.json), que este script corre.
const CON_LEER = PAGINAS.filter(l => l.leerEnLinea === true && (l.archivos || {}).epub);
{
  const ilustrados = CON_LEER.filter(l => l.lecturaIlustrada === true);
  for (const l of ilustrados)
    if (!l.licenciaLectura?.url || !l.licenciaLectura?.credito || !l.fuente)
      throw new Error("Lectura ilustrada sin fuente o licencia: " + l.id);
  const opciones = ilustrados.flatMap(l => ["--ilustrado", l.archivos.epub, l._ruta || `libro/${l.id}/`]);
  const r = require("child_process").spawnSync("python", [path.join(__dirname, "lectura_html.py"), ...opciones, ...CON_LEER.map(l => l.archivos.epub)], { encoding: "utf8", env: { ...process.env, PYTHONIOENCODING: "utf-8" } });
  if (r.status !== 0){ console.error("herramientas/lectura_html.py falló:\n" + (r.stderr || r.stdout || r.error)); process.exit(1); }
  if (r.stdout.trim()) process.stdout.write(r.stdout);
}
const lecturaDe = l => {
  if (l.leerEnLinea !== true || !(l.archivos || {}).epub) return null;
  return JSON.parse(leer(`leer/${path.basename(l.archivos.epub, ".epub")}.json`)).capitulos;
};
const INDEX = leer("index.html");

// Lo que ya vive en index.html se toma de ahí, para no tener dos copias: favicon y escala de Delibris.
const FAVICON = INDEX.match(/<link rel="icon"[^>]*>/)[0];
const ESCALA_DELIBRIS = eval("(" + INDEX.match(/const ESCALA_DELIBRIS = (\{[\s\S]*?\n  \});/)[1] + ")");
// La ficha lleva el mismo menú que la biblioteca, como en Gutenberg, Standard Ebooks, Goodreads o
// Wikisource: se toma el <nav> de index.html (sin idioma ni tema, que la ficha arma a su modo), sus
// enlaces #vista apuntan a index.html y en inglés los textos salen de las claves nav.* de index.html.
const NAV_INDEX = INDEX.match(/<nav class="menu" id="menu">([\s\S]*?)<div class="ajustes-nav">/)[1].replace(/<!--[\s\S]*?-->/g, "").trim();
// Las claves nav.* con texto solo están en el bloque inglés de index.html; el español es el texto del HTML.
const NAV_EN = Object.fromEntries([...INDEX.matchAll(/"(nav\.\w+)":"([^"]*)"/g)].map(m => [m[1], m[2]]));
const NAV_ES = Object.fromEntries([...NAV_INDEX.matchAll(/data-i18n="(nav\.\w+)"[^>]*>([^<]*)</g)].map(m => [m[1], m[2]]));
const textoNav = (k, lang) => {
  const s = lang === "en" ? NAV_EN[k] : NAV_ES[k];
  if (!s){ console.error(`Falta el texto de ${k} en ${lang} (index.html).`); process.exit(1); }
  return s;
};
// Donar es página aparte (dona/ y dona/en/, ver paginaDona): se enlaza directo, sin pasar por index.html.
const urlDona = (lang, B) => `${B}dona/${lang === "en" ? "en/" : ""}`;
// La app del lector, igual: descargar/ y descargar/en/ (ver paginaApp). No puede ser app/, que es el código del APK.
const urlApp = (lang, B) => `${B}descargar/${lang === "en" ? "en/" : ""}`;
const APARTE = { dona: urlDona, app: urlApp };
const navFicha = (lang, B) => NAV_INDEX
  .replace(/href="#([^"]*)"/g, (_, v) => `href="${APARTE[v] ? APARTE[v](lang, B) : `${B}${lang === "en" ? "?l=en" : ""}#${v}`}"`)
  .replace(/(data-i18n="(nav\.\w+)"[^>]*>)[^<]*</g, (_, a, k) => `${a}${esc(textoNav(k, lang))}<`);

const TX = {
  es: {
    cat: { lectura: "Lectura espiritual", oracion: "Oración", novela: "Novelas", teatro: "Teatro", poesia: "Poesía", ensayo: "Ensayo e historia" },
    biblioteca: "Biblioteca gratuita", verTodo: "Ver toda la biblioteca", abrir: "Abrir en la biblioteca",
    descargar: "Descargar", enLinea: "Leer en línea", escuchar: "Escuchar en línea", audios: "Las meditaciones, para escucharlas", comprar: "Comprar",
    ayuda: "¿Cuál elegir? El PDF se abre directo en el navegador, en cualquier celular o computador. El EPUB queda en Descargas y se lee con una aplicación de lectura (Google Play Libros en Android, Libros en iPhone, Kindle o Kobo), que deja agrandar la letra.",
    comentarios: "Comentarios", sinComentarios: "Todavía no hay comentarios. Sé el primero en contar qué te dejó este libro.", tuNombre: "Tu nombre (opcional)", tuNombrePh: "Si lo dejas en blanco, dice Anónimo", tuComentario: "Tu comentario", publicarCom: "Enviar comentario", comentarioOk: "¡Gracias! Tu comentario ya está publicado.", cargandoCom: "Cargando comentarios…", anonimo: "Anónimo", comentarioNota: "No necesitas iniciar sesión. Tu comentario se publica de inmediato; quitamos los que ofendan.", enviando: "Enviando…", fallo: "No se pudo enviar. Inténtalo de nuevo en un momento.",
    porque: "Por qué leerlo", resumen: "Resumen", citas: "Citas", masCitas: "Ver {n} citas más", moral: "Valoración moral", sinDelibris: "Sin valoración en Delibris",
    moralNota: "Tomada de delibris.org, un sitio de reseñas (no es un juicio oficial de la Iglesia): de 1 a 6 círculos; 6 es «Sin inconvenientes».",
    verEn: "Ver en delibris.org", parecidos: "Libros parecidos", fuente: "Fuente", portada: "Portada", dominio: "dominio público, Wikimedia Commons",
    auspicio: "Con el auspicio de",
    pie: "Solo publicamos obras de dominio público o con permiso de difusión; las demás se enlazan a donde se pueden leer en línea o comprar.",
    lema: "Biblioteca gratuita de grandes libros de todas las épocas, sin publicidad ni registro.", tBiblioteca: "Biblioteca", tProyecto: "Proyecto",
    de: "de", tema: "Cambiar a modo claro u oscuro", buscar: "Buscar un libro", buscarPh: "Busca un título o un autor", buscarBtn: "Buscar", edFenix: "Edición Fénix", preparado: "Preparado por", sello: "Recomendado por Fénix",
    y: "y", ebook: "ebook", menu: "Menú", otroIdioma: "English", tambien: "También en inglés",
    compartir: "Compartir", copiado: "Enlace copiado. Pégalo donde quieras.", copiaEnlace: "Copia este enlace:",
    masEn: c => `Más en ${c}`, verSeccion: n => `Ver toda la sección (${n} libros)`, secciones: "Secciones de la biblioteca",
    tCat: c => `${c} | Biblioteca gratuita Proyecto Fénix`, subCat: n => `${n} libros escogidos uno a uno`,
    dCat: (c, n) => `${n} libros de ${c.toLowerCase()} escogidos uno a uno, con por qué leer cada uno, resumen y descarga gratuita en EPUB y PDF cuando es legal.`,
    hojear: "Hojear las primeras páginas", primeras: "primeras páginas", volver: "Volver a la ficha del libro",
    finMuestra: "Hasta aquí las primeras páginas. Para seguir leyendo, descarga el libro completo, gratis:",
    dMuestra: (t, a) => `Lee gratis en línea las primeras páginas de «${t}» de ${a}, sin descargar nada.`,
    leerLinea: "Leer por capítulos", indice: "Índice", anterior: "Anterior", siguiente: "Siguiente",
    finLibro: "Fin del libro. Para leerlo sin conexión, descárgalo gratis:",
    tProp: F => `${F} gratis`, tExt: F => `${F} gratis, enlace legal`, tWeb: "Leer en línea gratis", tComprar: "Resumen y dónde comprarlo",
    sProp: F => `Gratis en ${F}`, sExt: F => `Gratis en ${F} (enlace legal)`, sWeb: "Gratis para leer en línea", sComprar: "Protegido por derechos de autor: dónde comprarlo",
    dProp: (t, a, F, ed) => `Descarga gratis «${t}» de ${a} en ${F}${ed ? ", edición Fénix" : ""}.`,
    dExt: (t, a, F, s) => `«${t}» de ${a}: gratis y legal en ${F} (${s}).`,
    dWeb: (t, a, s) => `Lee gratis «${t}» de ${a} en línea (${s}).`,
    dComprar: (t, a) => `«${t}» de ${a}: por qué leerlo, resumen y dónde comprarlo.`
  },
  en: {
    cat: { lectura: "Spiritual reading", oracion: "Prayer", novela: "Novels", teatro: "Drama", poesia: "Poetry", ensayo: "Essays and history" },
    biblioteca: "Free library", verTodo: "See the whole library", abrir: "Open in the library",
    descargar: "Download", enLinea: "Read online", escuchar: "Listen online", audios: "The meditations, to listen to", comprar: "Buy",
    ayuda: "Which one? The PDF opens straight away in the browser, on any phone or computer. The EPUB is saved in Downloads and is read with a reading app (Google Play Books on Android, Books on iPhone, Kindle or Kobo), which lets you enlarge the text.",
    comentarios: "Comments", sinComentarios: "No comments yet. Be the first to say what this book meant to you.", tuNombre: "Your name (optional)", tuNombrePh: "If you leave it blank, it says Anonymous", tuComentario: "Your comment", publicarCom: "Send comment", comentarioOk: "Thank you! Your comment is now published.", cargandoCom: "Loading comments…", anonimo: "Anonymous", comentarioNota: "No sign-in needed. Your comment is published right away; we remove any that are offensive.", enviando: "Sending…", fallo: "It could not be sent. Please try again in a moment.",
    porque: "Why read it", resumen: "Summary", citas: "Quotes", masCitas: "See {n} more quotes", moral: "Moral rating", sinDelibris: "Not rated by Delibris",
    moralNota: "Taken from delibris.org, a review site (not an official judgement of the Church): from 1 to 6 circles; 6 means «No drawbacks».",
    verEn: "See on delibris.org", parecidos: "Similar books", fuente: "Source", portada: "Cover", dominio: "public domain, Wikimedia Commons",
    auspicio: "Sponsored by",
    pie: "We only publish public-domain works or works with permission to share; others link to where they can be read online or bought.",
    lema: "A free library of great books from every age, with no ads and no sign-up.", tBiblioteca: "Library", tProyecto: "Project",
    de: "of", tema: "Switch between light and dark mode", buscar: "Search for a book", buscarPh: "Search for a title or an author", buscarBtn: "Search", edFenix: "Fénix edition", preparado: "Prepared by", sello: "Recommended by Fénix",
    y: "and", ebook: "ebook", menu: "Menu", otroIdioma: "Español", tambien: "Also in Spanish",
    compartir: "Share", copiado: "Link copied. Paste it wherever you like.", copiaEnlace: "Copy this link:",
    masEn: c => `More in ${c}`, verSeccion: n => `See the whole section (${n} books)`, secciones: "Library sections",
    tCat: c => `${c} | Proyecto Fénix free library`, subCat: n => `${n} books chosen one by one`,
    dCat: (c, n) => `${n} ${c.toLowerCase()} books chosen one by one, with why to read each, a summary and a free EPUB and PDF download when it is legal.`,
    hojear: "Look inside: the first pages", primeras: "first pages", volver: "Back to the book page",
    finMuestra: "That is the end of the first pages. To keep reading, download the whole book, free:",
    dMuestra: (t, a) => `Read the first pages of «${t}» by ${a} online, free and without downloading anything.`,
    leerLinea: "Read by chapter", indice: "Contents", anterior: "Previous", siguiente: "Next",
    finLibro: "The end. To read it offline, download it free:",
    tProp: F => `Free ${F}`, tExt: F => `Free ${F}, legal link`, tWeb: "Read online free", tComprar: "Summary and where to buy",
    sProp: F => `Free ${F}`, sExt: F => `Free ${F} (legal link)`, sWeb: "Free to read online", sComprar: "Under copyright: where to buy it",
    dProp: (t, a, F, ed) => `Download «${t}» by ${a} free in ${F}${ed ? ", Fénix edition" : ""}.`,
    dExt: (t, a, F, s) => `«${t}» by ${a}: free and legal in ${F} (${s}).`,
    dWeb: (t, a, s) => `Read «${t}» by ${a} free online (${s}).`,
    dComprar: (t, a) => `«${t}» by ${a}: why read it, summary and where to buy it.`
  }
};

const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Las portadas de 600x900 y las de compartir se entregan desde Cloudflare (herramientas/nube.py).
const NUBE_IMG = "https://fenix-img.pages.dev/";
const abs = src => /^https?:/.test(src) ? src : (/^img\/portadas\/(og\/)?[^/]+\.jpg$/.test(src) ? NUBE_IMG : SITIO) + src;
const porId = id => D.libros.find(l => l.id === id);
const primeraOracion = r => (String(r || "").match(/^.+?\.(?=\s|$)/) || [r || ""])[0];
const recortar = (s, n) => s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)) + "…";
const urlLibro = l => SITIO + (l._ruta || "libro/" + l.id + "/");
// Mismo criterio que index.html: cada idioma muestra solo lo suyo.
const externosEn = (l, lang) => (l.externos || []).filter(e => (e.idioma || l.idioma) === lang);
const visibleEn = (l, lang) => l.idioma === lang || externosEn(l, lang).length > 0;
// Qué ofrece la página de cada libro, para el título, la descripción y el H1: nunca se promete una
// descarga que no hay. Archivos propios > descarga en otro sitio > lectura en línea > compra.
const TIPO_MIME = { pdf: "application/pdf", epub: "application/epub+zip" };
const ORDEN_FORMATO = ["epub", "pdf", "ebook"];
const autorCorto = a => a.replace(/\s*\(.*?\)\s*/g, " ").trim();
// En el título, sin tratamiento ni siglas de orden: «Beato Columba Marmion, O.S.B.» pasa a «Columba Marmion».
const autorTitulo = a => autorCorto(a).replace(/^(San|Santa|Santo|Beato|Beata|Saint|St\.|Blessed|Brother|Fray)\s+/, "").replace(/,\s*[A-Z](\.[A-Z])*\.?$/, "").trim();
const sitioCorto = t => t.split(/[,(]/)[0].trim();
function oferta(l, lang){
  const x = TX[lang];
  const ext = externosEn(l, lang);
  const propios = l.idioma === lang ? Object.keys(l.archivos || {}) : [];
  const descargas = ext.filter(e => e.formato !== "web");
  const tipo = propios.length ? "prop" : descargas.length ? "ext" : ext.length ? "web" : "comprar";
  const fmts = [...new Set(propios.length ? propios : descargas.map(e => e.formato))].sort((a, b) => ORDEN_FORMATO.indexOf(a) - ORDEN_FORMATO.indexOf(b));
  const nombres = fmts.map(f => f === "ebook" ? x.ebook : f.toUpperCase());
  const F = nombres.length > 1 ? nombres.slice(0, -1).join(", ") + " " + x.y + " " + nombres[nombres.length - 1] : nombres[0];
  const sitio = sitioCorto(((tipo === "ext" ? descargas : ext)[0] || {}).texto || "");
  const t = l.titulo, a = autorCorto(l.autor), at = autorTitulo(l.autor);
  const cola = { prop: x.tProp(F), ext: x.tExt(F), web: x.tWeb, comprar: x.tComprar }[tipo];
  // Google corta el título cerca de los 60 caracteres: si no cabe, sale el autor y queda título + formato.
  const corto = t.split(":")[0];
  const titulo = [`${t} - ${at} | ${cola}`, `${corto} - ${at} | ${cola}`, `${t} | ${cola}`, `${corto} | ${cola}`].find(s => s.length <= 70) || `${corto} | ${cola}`;
  const sub = { prop: x.sProp(F), ext: x.sExt(F), web: x.sWeb, comprar: x.sComprar }[tipo];
  const frase = { prop: () => x.dProp(t, a, F, !!l.editorial), ext: () => x.dExt(t, a, F, sitio), web: () => x.dWeb(t, a, sitio), comprar: () => x.dComprar(t, a) }[tipo]();
  return { tipo, titulo, sub, frase, descargas, propios };
}
const textoDelibris = (d, lang) => { const e = ESCALA_DELIBRIS[d.genero] || ESCALA_DELIBRIS.Literatura; return (e[lang] || e.es)[d.valor - 1]; };

// Paleta, letra y texturas de biblioteca: el bloque PALETA:inicio/fin de index.html, tal cual (claro, oscuro y tema forzado).
// Estilos del pie, los mismos de la portada (bloque PIE de index.html).
const PIE_CSS = (leer("index.html").match(/\/\* PIE:inicio[^*]*\*\/([\s\S]*?)\/\* PIE:fin \*\//) || [])[1];
if (!PIE_CSS) throw new Error("index.html no tiene el bloque /* PIE:inicio */ ... /* PIE:fin */");
const PALETA =(leer("index.html").match(/\/\* PALETA:inicio \*\/([\s\S]*?)\/\* PALETA:fin \*\//) || [])[1];
if (!PALETA){ console.error("index.html no tiene el bloque /* PALETA:inicio */ ... /* PALETA:fin */"); process.exit(1); }
// Las páginas estáticas están a distintas profundidades. La portada usa las fuentes locales del lector.
const FUENTES = `<!-- FUENTES:inicio --><link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400..700;1,400..700&display=swap"><!-- FUENTES:fin -->`;
const ESTILO = `
  :root{color-scheme:light dark; --bg:#faf6ef; --card:#fffdf8; --line:#e4d8c4; --ink:#2a1f1a; --muted:#6e5d50; --vino:#6b1d24; --oro:#8a5d14; --acento:#6b1d24; --acento-ink:#fff8ec; --chip:#efe4d2}
  @media (prefers-color-scheme: dark){:root:not([data-theme="light"]){--bg:#16110f; --card:#231b17; --line:#3a2e27; --ink:#f2e9dc; --muted:#bfae9c; --vino:#d26a72; --oro:#e8b04a; --acento:#e8b04a; --acento-ink:#1d1206; --chip:#2e241e}}
  :root[data-theme="dark"]{--bg:#16110f; --card:#231b17; --line:#3a2e27; --ink:#f2e9dc; --muted:#bfae9c; --vino:#d26a72; --oro:#e8b04a; --acento:#e8b04a; --acento-ink:#1d1206; --chip:#2e241e}
  *{box-sizing:border-box}
  body{margin:0; background:var(--bg); color:var(--ink); font:17px/1.65 var(--letra)}
  a{color:var(--vino)}
  a,button{-webkit-tap-highlight-color:transparent}
  a:active,button:active{opacity:.7}
  .wrap{max-width:1040px; margin:0 auto; padding:0 16px}
  header{border-bottom:1px solid var(--line)}
  .barra{display:flex; align-items:center; justify-content:space-between; gap:12px; min-height:60px}
  .marca{display:flex; align-items:center; gap:10px; color:var(--ink); text-decoration:none; font-weight:700; font-size:19px}
  .pildora{border:1px solid var(--line); background:var(--card); color:var(--ink); border-radius:999px; min-height:40px; padding:6px 14px; font:600 15px/1.33 var(--letra); font-size-adjust:.46; cursor:pointer}
  /* Lupa: abre un buscador que lleva a la biblioteca filtrada (index.html lee ?q=). */
  .ajustes{display:flex; align-items:center; gap:6px}
  /* El buscador cuelga de la barra y no de la lupa: en el celular no se sale por la izquierda. */
  .barra{position:relative} details.buscar{position:static}
  details.buscar summary{list-style:none; display:inline-flex; align-items:center; justify-content:center; padding:6px 11px}
  details.buscar summary::-webkit-details-marker{display:none}
  details.buscar summary svg{width:18px; height:18px}
  details.buscar form{position:absolute; right:16px; top:calc(100% - 4px); z-index:20; display:flex; gap:8px; width:min(380px,calc(100vw - 32px)); padding:10px; background:var(--card); border:1px solid var(--line); border-radius:12px; box-shadow:0 8px 28px rgba(0,0,0,.18)}
  details.buscar input{flex:1 1 auto; min-width:0; padding:10px 12px; border:1px solid var(--line); border-radius:10px; background:var(--bg); color:var(--ink); font:16px/1.3 var(--letra); font-size-adjust:.46}
  details.buscar .btn{min-height:0; padding:10px 14px; font-size:15px; cursor:pointer}
  main.wrap{padding-top:28px; padding-bottom:48px}
  /* Escritorio: portada grande y descargas fijas a la izquierda, texto a la derecha. Celular: título, portada, descargas y texto. */
  .ficha{display:grid; grid-template-columns:320px minmax(0,1fr); grid-template-areas:"lado cabeza" "lado cuerpo"; column-gap:44px; align-items:start}
  .ficha .lado{grid-area:lado; position:sticky; top:20px} .ficha .cabeza{grid-area:cabeza} .ficha .cuerpo{grid-area:cuerpo; max-width:640px}
  .ficha .lado .botones{flex-direction:column} .ficha .lado .btn{justify-content:center; text-align:center}
  @media (max-width:760px){.ficha{grid-template-columns:1fr; grid-template-areas:"cabeza" "lado" "cuerpo"} .ficha .lado{position:static} .ficha img{max-width:150px} .ficha .lado .botones{flex-direction:row}}
  .ficha img{width:100%; height:auto; aspect-ratio:2/3; object-fit:cover; border-radius:10px; background:var(--chip)}
  h1{font-size:clamp(28px,5vw,38px); line-height:1.15; margin:0 0 8px}
  h1 .sub{display:block; margin-top:6px; font:600 16px/1.4 var(--letra); font-size-adjust:.46; color:var(--muted)}
  h2{font-size:20px; margin:28px 0 8px}
  .meta{font:15px/1.5 var(--letra); font-size-adjust:.46; color:var(--muted); margin:0 0 14px}
  .botones{display:flex; flex-wrap:wrap; gap:10px; margin:18px 0 8px}
  .btn{display:inline-flex; align-items:center; min-height:46px; padding:10px 18px; border-radius:10px; font:600 16px/1.33 var(--letra); font-size-adjust:.46; text-decoration:none; border:1px solid var(--line); background:var(--card); color:var(--ink)}
  .btn.prim{background:var(--acento); color:var(--acento-ink); border-color:transparent}
  .sello{display:inline-block; margin:0 0 10px; padding:1px 10px; border:1.5px solid var(--oro); border-radius:999px; color:var(--oro); font:700 13px/1.33 var(--letra); font-size-adjust:.46}
  .sello.exclusivo{background:var(--oro); color:var(--bg); border-color:var(--oro)}
  .aviso{font:15px/1.5 var(--letra); font-size-adjust:.46; color:var(--muted); margin:6px 0 0}
  .aviso:empty{display:none}
  .ayuda{font:15px/1.5 var(--letra); font-size-adjust:.46; color:var(--muted); background:var(--chip); border-radius:10px; padding:10px 14px; margin:8px 0 0}
  blockquote{margin:0 0 20px; padding:2px 0 2px 16px; border-left:3px solid var(--oro); font-style:italic; line-height:1.6}
  details.citas summary{cursor:pointer; font:600 15px/1.33 var(--letra); font-size-adjust:.46; color:var(--vino); margin-bottom:14px}
  .circ{display:inline-flex; gap:4px; vertical-align:middle; margin-right:8px}
  .circ i{width:12px; height:12px; border-radius:50%; border:1px solid var(--muted); opacity:.45}
  .circ i.on{background:var(--oro); border-color:var(--oro); opacity:1}
  /* Enlaces (28-nov-2026, él: «están muy feos los subrayados»): en la prosa, subrayado fino, separado de la letra y
     tenue, que toma el color entero al pasar el mouse; en listas de títulos, sin subrayado en reposo. */
  a{text-decoration-thickness:1px; text-underline-offset:.22em; text-decoration-color:color-mix(in srgb, currentColor 35%, transparent); transition:text-decoration-color .15s}
  a:hover{text-decoration-color:currentColor}
  ul.parecidos{list-style:none; padding:0; margin:0 0 8px; border-top:1px solid var(--line)}
  ul.parecidos li{margin:0; padding:9px 0; border-bottom:1px solid var(--line); color:var(--muted); font-size:16px; line-height:1.4}
  ul.parecidos a{font-weight:600; font-size:17px; text-decoration:none}
  ul.parecidos a:hover{text-decoration:underline}
  p.ver-seccion{margin:10px 0 0}
  p.ver-seccion a{font:600 16px/1.33 var(--letra); font-size-adjust:.46; text-decoration:none}
  p.ver-seccion a:hover{text-decoration:underline}
  .creditos{margin-top:28px; padding-top:14px; border-top:1px solid var(--line)}
  .creditos .meta{margin:0 0 6px; font-size:14px}
  .creditos a{color:inherit}
${PIE_CSS}
  /* Menú de la biblioteca (mismas reglas que index.html): en una fila sobre 1010 px y bajo «Menú» en el celular. */
  nav.menu{display:flex; align-items:center; gap:2px; white-space:nowrap; margin-left:auto}
  nav.menu a, nav.menu summary{font:15px/1.33 var(--letra); font-size-adjust:.46; text-decoration:none; color:var(--muted); padding:6px 10px; border-radius:8px}
  nav.menu a:hover, nav.menu summary:hover{color:var(--ink); background:var(--chip)}
  .mas{position:relative} .mas summary{list-style:none; cursor:pointer} .mas summary::-webkit-details-marker{display:none} .mas summary::after{content:" ▾"; font-size:12px}
  .mas .sub{position:absolute; right:0; top:calc(100% + 6px); z-index:30; min-width:190px; display:flex; flex-direction:column; gap:2px; padding:6px; background:var(--card); border:1px solid var(--line); border-radius:10px; box-shadow:0 8px 28px rgba(0,0,0,.18)}
  .ajustes-nav{display:flex; gap:6px; margin-left:10px}
  a.pildora{display:inline-flex; align-items:center; text-decoration:none}
  #btnMenu{display:none}
  @media (max-width:1010px){
    #btnMenu{display:inline-block; white-space:nowrap}
    nav.menu{display:none; position:absolute; left:0; right:0; top:100%; z-index:25; background:var(--bg); border-bottom:1px solid var(--line); padding:8px 16px 12px; flex-direction:column; align-items:stretch}
    nav.menu.abierto{display:flex}
    .mas .sub{position:static; box-shadow:none; border:0; padding:0 0 0 12px; background:transparent}
    .ajustes-nav{margin:8px 0 0; padding-top:12px; border-top:1px solid var(--line)}
  }
  /* Ambiente de biblioteca, igual que index.html (9-nov-2026): papel y tinta, cabecera y pie de nogal, EB Garamond.
     La paleta y las texturas se toman de index.html (PALETA), para no tener dos copias. */
  ${PALETA}
  body{font-family:var(--letra); font-size-adjust:.46; font-variant-numeric:oldstyle-nums proportional-nums; font-kerning:normal;
       background:var(--luz) no-repeat, var(--grano) 0 0/180px 180px repeat, var(--bg)}
  h1,h2{font-weight:600} h2{font-weight:500}
  header{background:var(--madera-cab);
         border-bottom:2px solid var(--filete); box-shadow:0 6px 14px -8px rgba(40,20,5,.55)}
  header .marca{color:var(--en-madera-2); font-weight:600; font-size:21px}
  nav.menu a, nav.menu summary{font:500 17px/1.25 var(--letra); font-size-adjust:.46; color:var(--en-madera)}
  nav.menu a:hover, nav.menu summary:hover{color:#fbf1d8; background:rgba(243,230,196,.10); box-shadow:inset 0 -2px 0 var(--laton)}
  .mas .sub a{color:var(--muted)} .mas .sub a:hover{color:var(--ink); background:var(--chip); box-shadow:none}
  header .pildora{font:600 16px/1 var(--letra); font-size-adjust:.46; background:rgba(243,230,196,.06); border-color:rgba(243,230,196,.28); color:var(--en-madera-2)}
  /* «English» es un enlace dentro de nav.menu: sin esto heredaba el radio de 8 px y la letra de los enlaces del menú
     y no se veía como la píldora de index.html (9-nov-2026). */
  header nav.menu a.pildora{border-radius:999px; padding:6px 14px; font:600 16px/1 var(--letra); font-size-adjust:.46; color:var(--en-madera-2)}
  header nav.menu a.pildora:hover{background:rgba(243,230,196,.06); box-shadow:none; border-color:var(--laton)}
  header details.buscar summary{color:var(--en-madera-2)}
  @media (max-width:1010px){
    nav.menu{background:linear-gradient(rgba(0,0,0,.18),rgba(0,0,0,.18)), var(--madera-cab); border-bottom:2px solid var(--filete)}
    .mas .sub a{color:var(--en-madera)} .mas .sub a:hover{color:#fbf1d8; background:rgba(243,230,196,.10)}
    .ajustes-nav{border-top-color:rgba(243,230,196,.2)}
  }
  .btn{font:600 17px/1.2 var(--letra); font-size-adjust:.46; border-radius:6px}
  .ficha img{border-radius:2px 5px 5px 2px; box-shadow:0 1px 1px rgba(30,15,5,.25), 0 12px 18px -10px rgba(30,15,5,.55)}
  footer{background:var(--madera-pie); color:var(--en-madera); border-top:3px solid var(--filete)}
  footer a, footer nav a{color:#e9c26a}`;
// Las texturas de PALETA (url("img/...")) son relativas a la carpeta del sitio: cada página les antepone su base.
const estilo = B => ESTILO.replace(/url\("img\//g, `url("${B}img/`);

const SCRIPT_TEMA = `<script>
(function(){var r=document.documentElement,k="fenix:tema";try{var g=JSON.parse(localStorage.getItem(k));if(g)r.dataset.theme=g}catch(e){}
var b=document.querySelector("details.buscar"),n=document.getElementById("menu"),m=document.getElementById("btnMenu"),s=document.getElementById("menuMas");
function cm(){if(n){n.classList.remove("abierto");m.setAttribute("aria-expanded","false")}}
if(m)m.addEventListener("click",function(){if(b)b.open=false;m.setAttribute("aria-expanded",n.classList.toggle("abierto"))});
if(b){b.addEventListener("toggle",function(){if(b.open){cm();setTimeout(function(){b.querySelector("input[name=q]").focus()},0)}})}
document.addEventListener("click",function(e){if(b&&b.open&&!b.contains(e.target))b.open=false;if(s&&s.open&&!s.contains(e.target))s.open=false;if(n&&n.classList.contains("abierto")&&!n.contains(e.target)&&!m.contains(e.target))cm()});
document.addEventListener("keydown",function(e){if(e.key==="Escape"){if(b)b.open=false;cm()}});
document.getElementById("btnTema").onclick=function(){var o=r.dataset.theme?r.dataset.theme==="dark":matchMedia("(prefers-color-scheme: dark)").matches;r.dataset.theme=o?"light":"dark";try{localStorage.setItem(k,JSON.stringify(r.dataset.theme))}catch(e){}};})();
</script>`;

// Compartir en la página estática del libro: igual que la ficha de index.html (menú del sistema en el
// celular; en el computador, copia el enlace de esta página).
const SCRIPT_COMPARTIR = `<script>
(function(){var b=document.getElementById("btnCompartir");if(!b)return;
b.onclick=async function(){var d=b.dataset,u=d.url;
if(navigator.share){try{await navigator.share({title:d.titulo,text:d.texto,url:u})}catch(e){}return}
try{await navigator.clipboard.writeText(u);document.getElementById("avisoCompartir").textContent=d.copiado}catch(e){prompt(d.copia,u)}};})();
</script>`;

// ---------- comentarios ----------
// Se publican al tiro (él, 28-nov-2026) en una Google Sheet por Apps Script (herramientas/comentarios_gs/, URL en
// FENIX.contacto.comentarios) y la revisión de ofensivos es posterior (herramientas/comentarios.py). La página no
// trae los comentarios impresos: los pide al acercarse a #comentarios (IntersectionObserver), sin frenar la carga.
// Sin JavaScript el formulario hace un POST normal y el Apps Script responde con un enlace de vuelta al libro.
const API_COMENTARIOS = (D.contacto || {}).comentarios || "";
const bloqueComentarios = (l, lang) => {
  const x = TX[lang];
  if (!API_COMENTARIOS) return "";
  return `<h2 id="comentarios">${esc(x.comentarios)}</h2>
      <ul class="comentarios" aria-live="polite" data-api="${esc(API_COMENTARIOS)}" data-id="${esc(l.id)}" data-lang="${lang}" data-anonimo="${esc(x.anonimo)}" data-vacio="${esc(x.sinComentarios)}"><li class="meta vacio">${esc(x.cargandoCom)}</li></ul>
      <form class="comentar" method="post" action="${esc(API_COMENTARIOS)}" data-ok="${esc(x.comentarioOk)}" data-enviando="${esc(x.enviando)}" data-fallo="${esc(x.fallo)}">
        <input type="hidden" name="id_fenix" value="${esc(l.id)}"><input type="hidden" name="idioma" value="${lang}"><input type="hidden" name="volver" value="${urlLibro(l)}#comentarios">
        <input type="text" name="_honey" class="oculto" tabindex="-1" autocomplete="off" aria-hidden="true">
        <label>${esc(x.tuComentario)}<textarea name="comentario" required maxlength="2000"></textarea></label>
        <label>${esc(x.tuNombre)}<input name="nombre" maxlength="60" autocomplete="nickname" placeholder="${esc(x.tuNombrePh)}"></label>
        <button class="btn prim" type="submit">${esc(x.publicarCom)}</button>
        <p class="meta">${esc(x.comentarioNota)}</p>
        <p class="estado" role="status"></p>
      </form>`;
};
const ESTILO_COMENTARIOS = `
  .comentarios{list-style:none; margin:0; padding:0; display:grid; gap:12px}
  .comentarios li{border-left:3px solid var(--line); padding:2px 0 2px 12px}
  .comentarios li.vacio{border:0; padding:0}
  .comentarios p{margin:0; white-space:pre-line}
  .comentarios .meta{margin:4px 0 0}
  form.comentar{display:grid; gap:10px; max-width:620px; margin-top:16px}
  form.comentar label{display:grid; gap:4px; font-weight:600; font-size:15px}
  form.comentar input, form.comentar textarea{font:inherit; font-weight:400; padding:10px 12px; border:1px solid var(--line); border-radius:10px; background:var(--card, transparent); color:inherit}
  form.comentar textarea{min-height:110px; resize:vertical}
  form.comentar .btn{justify-self:start}
  form.comentar .meta, form.comentar .estado{margin:0}
  .oculto{position:absolute; left:-9999px}
  .estado{font-size:15px; min-height:20px} .estado.ok{color:var(--oro); font-weight:600} .estado.err{color:var(--vino); font-weight:600}`;
// Con JavaScript: la lista se pide al acercarse (600 px antes) y el envío no sale de la página (cuerpo text/plain,
// sin preflight CORS, que Apps Script no atiende); el comentario propio aparece arriba al tiro.
const SCRIPT_COMENTAR = `<script>
(function(){var u=document.querySelector("ul.comentarios[data-api]"),f=document.querySelector("form.comentar");if(!u||!f)return;
var D=u.dataset,cargado=false;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function fecha(s){var d=new Date(s);return isNaN(d)?"":d.toLocaleDateString(D.lang==="en"?"en-GB":"es-CL",{day:"numeric",month:"long",year:"numeric"})}
function item(c,propio){var fe=fecha(c.fecha);return'<li'+(propio?' class="propio"':'')+'><p>'+esc(c.texto)+'</p><p class="meta">'+esc(c.nombre||D.anonimo)+(fe?" · "+esc(fe):"")+"</p></li>"}
function vacio(){return'<li class="meta vacio">'+esc(D.vacio)+"</li>"}
function cargar(){if(cargado)return;cargado=true;
fetch(D.api+"?id="+encodeURIComponent(D.id)).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(j){
var cs=(j&&j.comentarios)||[],pr=Array.prototype.map.call(u.querySelectorAll("li.propio"),function(li){return li.outerHTML}).join("");
u.innerHTML=pr+(cs.length?cs.map(function(c){return item(c)}).join(""):(pr?"":vacio()))}).catch(function(){if(!u.querySelector("li.propio"))u.innerHTML=vacio()})}
if("IntersectionObserver"in window){var o=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){o.disconnect();cargar()}},{rootMargin:"600px 0px"});o.observe(u)}else cargar();
f.addEventListener("submit",async function(e){e.preventDefault();if(f._honey.value)return;
var s=f.querySelector(".estado"),b=f.querySelector("button"),d=Object.fromEntries(new FormData(f));delete d._honey;delete d.volver;
s.className="estado";s.textContent=f.dataset.enviando;b.disabled=true;
try{var r=await fetch(f.action,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify(d)});var j=await r.json();
if(!j.ok||!j.comentario)throw 0;Array.prototype.forEach.call(u.querySelectorAll("li.vacio"),function(li){li.remove()});
u.insertAdjacentHTML("afterbegin",item(j.comentario,true));s.className="estado ok";s.textContent=f.dataset.ok;f.reset()}
catch(x){s.className="estado err";s.textContent=f.dataset.fallo}finally{b.disabled=false}});})();
</script>`;

// La medición (GoatCounter) se copia tal cual del bloque MEDICION de index.html, para que haya una sola versión.
const MEDICION = (leer("index.html").match(/<!-- MEDICION:inicio[\s\S]*?<!-- MEDICION:fin -->/) || [""])[0];
// Igual el aviso de qué aplicación abre el EPUB en el celular (bloque AVISO_EPUB de index.html).
// Y, tras él, la línea que invita a donar después de bajar un libro (bloque APORTE).
const AVISO_EPUB = (leer("index.html").match(/<!-- AVISO_EPUB:inicio[\s\S]*?<!-- APORTE:fin -->/) || [""])[0];
// Igual lo que deja instalar el sitio como app (bloque PWA de index.html), con sus rutas puestas sobre la base de la ficha.
const PWA = (leer("index.html").match(/<!-- PWA:inicio[\s\S]*?<!-- PWA:fin -->/) || [""])[0];
const pwaEn = B => PWA.replace(/href="(?![a-z]+:|\/)/g, `href="${B}`);

// Cabecera y pie comunes a la ficha y a las secciones. `otraUrl`: la misma página en el otro idioma.
const cabecera = (lang, B, otraUrl) => {
  const x = TX[lang], inicio = B + (lang === "en" ? "?l=en" : "");
  return `<header><div class="wrap barra"><a class="marca" href="${inicio}"><img src="${B}img/favicon.svg" alt="" width="28" height="28">Proyecto Fénix</a><nav class="menu" id="menu" aria-label="${lang === "en" ? "Main menu" : "Menú principal"}">${navFicha(lang, B)}<div class="ajustes-nav"><a class="pildora" href="${otraUrl || B + (lang === "en" ? "" : "?l=en")}" hreflang="${lang === "en" ? "es" : "en"}" lang="${lang === "en" ? "es" : "en"}">${esc(x.otroIdioma)}</a><button class="pildora" id="btnTema" type="button" aria-label="${esc(x.tema)}" title="${esc(x.tema)}">◐</button></div></nav><div class="ajustes"><details class="buscar"><summary class="pildora" aria-label="${esc(x.buscar)}" title="${esc(x.buscar)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></summary><form action="${B}" method="get" role="search">${lang === "en" ? `<input type="hidden" name="l" value="en">` : ""}<input type="search" name="q" required aria-label="${esc(x.buscar)}" placeholder="${esc(x.buscarPh)}"><button class="btn prim" type="submit">${esc(x.buscarBtn)}</button></form></details><button class="pildora" id="btnMenu" type="button" aria-expanded="false" aria-controls="menu">☰ ${esc(x.menu)}</button></div></div></header>`;
};
const pieDePagina = (lang, B) => {
  const x = TX[lang], inicio = B + (lang === "en" ? "?l=en" : "");
  // Mismo pie que la portada (index.html): marca con Instagram, Biblioteca, Proyecto y la franja de base.
  const secs = CATS.filter(c => c.lang === lang).map(c => `<li><a href="${B}${rutaCat(c.cat, lang)}">${esc(x.cat[c.cat])}</a></li>`).join("");
  const proy = `<li><a href="${urlApp(lang, B)}">${lang === "en" ? "Reading app" : "App para leer"}</a></li>` + ["contacto", "error", "dona"].map(v => `<li><a href="${v === "dona" ? urlDona(lang, B) : inicio + "#" + v}">${esc(textoNav("nav." + v, lang))}</a></li>`).join("");
  return `<footer>
  <div class="wrap pie-cols">
    <div class="pie-marca"><a class="pie-logo" href="${inicio}"><img src="${B}img/favicon.svg" alt="" width="34" height="34">Proyecto Fénix</a><p>${esc(x.lema)}</p>${IG_LINK}</div>
    <nav class="pie-col" aria-label="${esc(x.tBiblioteca)}"><p class="pie-tit">${esc(x.tBiblioteca)}</p><ul>${secs}</ul></nav>
    <nav class="pie-col" aria-label="${esc(x.tProyecto)}"><p class="pie-tit">${esc(x.tProyecto)}</p><ul>${proy}</ul></nav>
  </div>
  <div class="wrap pie-base"><p>${esc(x.pie)}</p><p>${esc(x.auspicio)} <a class="auspicio" href="https://verumdata.cl/" target="_blank" rel="noopener"><img src="${B}img/verum-data.svg" alt="" width="18" height="18">Verum Data</a></p></div>
</footer>`;
};

// Secciones (categoria/<cat>/ y categoria/<cat>/en/): una página por categoría e idioma con un enlace a
// cada libro. Google no indexaba las fichas (14-nov-2026: rastreadas sin indexar, sin páginas que las
// enlazaran en HTML plano): la sección y el bloque «Más en <sección>» de cada ficha les dan enlaces internos.
const ORDEN_CAT = ["lectura", "novela", "teatro", "poesia", "ensayo"];
const rutaCat = (cat, lang) => `categoria/${cat}/${lang === "en" ? "en/" : ""}`;
// Los libros de la editorial Fénix (`editorial` en datos.js) van siempre primero; el resto, en el orden de datos.js.
const editorialPrimero = xs => [...xs.filter(p => p.editorial), ...xs.filter(p => !p.editorial)];
const enCategoria = (cat, lang) => editorialPrimero(PAGINAS.filter(p => p.idioma === lang && p.categoria === cat));
const CATS = ORDEN_CAT.flatMap(cat => ["es", "en"].map(lang => ({ cat, lang }))).filter(c => enCategoria(c.cat, c.lang).length);
const hayCat = (cat, lang) => CATS.some(c => c.cat === cat && c.lang === lang);
// Los seis que siguen a este libro en su sección (en el orden de datos.js, dando la vuelta): así cada
// ficha recibe enlaces de otras seis, sin repetir los parecidos.
const masDeCategoria = (l, lang, excluir) => {
  const lista = enCategoria(l.categoria, lang);
  const i = lista.findIndex(p => urlLibro(p) === urlLibro(l));
  const orden = [...lista.slice(i + 1), ...lista.slice(0, Math.max(i, 0))];
  return orden.filter(p => !excluir.has(urlLibro(p))).slice(0, 6);
};

// Solo ediciones autorizadas, declaradas individualmente en datos.js. Se guardan como
// texto plano estructurado: nada de HTML externo ni transcripciones sin atribución.
function lecturaCompleta(l){
  if (l.lecturaCompleta !== true) return null;
  if (!/^[a-z0-9-]+$/.test(l.id) || !/^[a-z]{2}$/.test(l.idioma))
    throw new Error("Identificador de lectura inválido");
  const f = `lecturas/${l.id}.${l.idioma}.json`;
  const d = JSON.parse(leer(f));
  if (!l.fuente || !d.credito || !Array.isArray(d.secciones) || !d.secciones.length ||
      d.secciones.some(p => !p.titulo || !Array.isArray(p.parrafos) || !p.parrafos.length ||
        p.parrafos.some(t => typeof t !== "string" || !t.trim())))
    throw new Error("Lectura incompleta o sin atribución: " + f);
  return d;
}

function bloqueLectura(d, lang){
  const es = lang === "es";
  return `<section id="texto-completo" aria-labelledby="titulo-texto">
    <h2 id="titulo-texto">${es ? "Texto completo" : "Full text"}</h2>
    <p class="meta">${esc(d.credito)}</p>
    ${d.secciones.length > 1 ? `<details><summary>${es ? "Índice de la lectura" : "Contents"}</summary><ul class="parecidos">${d.secciones.map((p, i) => `<li><a href="#texto-${i + 1}">${esc(p.titulo)}</a></li>`).join("")}</ul></details>` : ""}
    ${d.secciones.map((p, i) => `<section id="texto-${i + 1}">
      <h3>${esc(p.titulo)}</h3>
      ${p.parrafos.map(t => `<p>${esc(t).replace(/\n/g, "<br>")}</p>`).join("\n      ")}
    </section>`).join("\n    ")}
  </section>`;
}

// Una segunda edición en el mismo idioma tiene archivos propios, no una segunda entrada en el feed del lector.
function edicionAdicional(l, lang){
  const e = l.edicionAdicional;
  if (!e || e.idioma !== lang) return null;
  const rutas = Object.entries(e.archivos || {});
  if (rutas.length !== 2 || !["epub", "pdf"].every(f => {
    const u = e.archivos[f];
    return typeof u === "string" && new RegExp(`^libros/[a-z0-9-]+[.]${f}$`).test(u) &&
      !Object.values(l.archivos || {}).includes(u) && existeArchivo(u);
  })) throw new Error(`Archivos no válidos para la edición adicional de ${l.id}`);
  return e;
}
function paginaLibro(l){
  const lang = l.idioma, x = TX[lang];
  const resumen = l.resumen[lang] || l.resumen.es;
  const lectura = lecturaCompleta(l);
  const of = oferta(l, lang);
  const frase = lectura ? (lang === "en" ? `Read ${l.titulo} by ${autorCorto(l.autor)} online for free. Full text.` : `Lee gratis el texto completo de ${l.titulo}, de ${autorCorto(l.autor)}, en Proyecto Fénix.`) : of.frase;
  const descripcion = recortar(frase + " " + resumen, 158);
  const titulo = of.titulo;
  const img = l.imagen ? abs(l.imagen.src) : SITIO + "img/compartir.jpg";
  // Al compartir, la versión 1200x630 de miniaturas.py: con la portada vertical la tarjeta de WhatsApp sale angosta.
  const og = l.imagen && l.imagen.src.replace(/^img\/portadas\//, "img/portadas/og/");
  const imgOg = !l.imagen ? img : og !== l.imagen.src && fs.existsSync(path.join(RAIZ, og)) ? abs(og) : null;
  const B = l._base || "../../";
  const inicio = B + (lang === "en" ? "?l=en" : "");
  // La misma obra en el otro idioma (versiones de datos.js): se enlaza en la ficha y desde el botón de idioma.
  const raizL = porId(l.id);
  const otra = raizL ? [raizL, ...Object.keys(raizL.versiones || {}).map(k => vista(raizL, k))].find(p => p.idioma !== lang) : null;
  const otraUrl = otra ? B + (otra._ruta || "libro/" + otra.id + "/") : null;
  const adicional = edicionAdicional(l, lang);
  const botones = [
    ...Object.entries(l.idioma === lang ? (l.archivos || {}) : {}).map(([f, u]) => `<a class="btn prim" href="${esc(urlArchivo(u))}" data-archivo ${attrArchivo(f, u)}>${esc(x.descargar)} ${f.toUpperCase()}</a>`),
    // Leer en el lector del sitio (lector/): guarda el libro en el teléfono y se lee sin conexión.
    ...(l.idioma === lang && (l.archivos || {}).epub ? [`<a class="btn" href="${B}lector/#fenix=${encodeURIComponent(l.id)}&amp;l=${l.idioma}">${lang === "en" ? "Read here" : "Leer aquí"}</a>`] : []),
    ...(lectura ? [`<a class="btn" href="#texto-completo">${lang === "en" ? "Read full text" : "Leer el texto completo"}</a>`] : []),
    ...(l.leerEnLinea !== true && muestraDe(l) ? [`<a class="btn" href="muestra/">${esc(x.hojear)}</a>`] : []),
    ...(lecturaDe(l) ? [`<a class="btn" href="#leer-en-linea">${esc(x.leerLinea)}</a>`] : []),
    // Libro de audios: los enlaces van en la lista de meditaciones, no como botones (él, 23-dic-2026).
    ...externosEn(l, lang).filter(e => !(e.escuchar && (l.audios || []).length)).sort((a, b) => (b.formato === "epub") - (a.formato === "epub")).map(e => `<a class="btn prim" href="${esc(e.url)}" rel="noopener">${e.formato === "web" ? esc(e.escuchar ? x.escuchar : x.enLinea) : esc(x.descargar) + " " + esc(e.formato.toUpperCase())} · ${esc(e.texto)}</a>`),
    ...(l.idioma === lang ? (l.comprar || []) : []).map(c => `<a class="btn" href="${esc(c.url)}" rel="noopener">${esc(x.comprar)} · ${esc(c.texto)}</a>`)
  ];
  const tieneArchivos = Object.keys(l.archivos || {}).length > 0;
  const parecidos = editorialPrimero((l.parecidos || []).map(porId).filter(p => p && visibleEn(vista(p, lang), lang)).map(p => vista(p, lang)));
  const d = l.delibris;
  const conCat = hayCat(l.categoria, lang);
  const urlCat = conCat ? B + rutaCat(l.categoria, lang) : null;
  const mas = conCat ? masDeCategoria(l, lang, new Set(parecidos.map(urlLibro))) : [];
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Book",
        "@id": urlLibro(l) + "#libro",
        name: l.titulo,
        author: { "@type": "Person", name: l.autor },
        inLanguage: lang,
        datePublished: String(l.anio),
        genre: x.cat[l.categoria],
        description: resumen,
        image: img,
        url: urlLibro(l),
        isAccessibleForFree: of.tipo !== "comprar",
        ...(of.tipo === "prop" || of.tipo === "ext" ? { bookFormat: "https://schema.org/EBook", workExample: [
          ...(adicional ? [{ "@type": "Book", name: adicional.titulo,
            author: { "@type": "Person", name: adicional.autor },
            translator: { "@type": adicional.traductor === "Proyecto Fénix" ? "Organization" : "Person", name: adicional.traductor }, inLanguage: lang,
            url: urlLibro(l) + "#otra-edicion", bookFormat: "https://schema.org/EBook",
            isAccessibleForFree: true,
            encoding: Object.entries(adicional.archivos).map(([f,u]) => ({ "@type": "MediaObject", encodingFormat: TIPO_MIME[f], contentUrl: urlFija(u) }))
          }] : []),
          ...of.propios.map(f => ({ "@type": "Book", bookFormat: "https://schema.org/EBook", inLanguage: lang, encodingFormat: TIPO_MIME[f], url: urlFija(l.archivos[f]), isAccessibleForFree: true })),
          ...(of.tipo === "ext" ? of.descargas : []).map(e => ({ "@type": "Book", bookFormat: "https://schema.org/EBook", inLanguage: lang, ...(TIPO_MIME[e.formato] ? { encodingFormat: TIPO_MIME[e.formato] } : {}), url: e.url, isAccessibleForFree: true, provider: { "@type": "Organization", name: sitioCorto(e.texto) } }))
        ] } : {}),
        isPartOf: { "@id": SITIO + "#sitio" }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Proyecto Fénix", item: SITIO },
          ...(conCat ? [{ "@type": "ListItem", position: 2, name: x.cat[l.categoria], item: SITIO + rutaCat(l.categoria, lang) }] : []),
          { "@type": "ListItem", position: conCat ? 3 : 2, name: l.titulo, item: urlLibro(l) }
        ]
      }
    ]
  };
  const pagina = `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
${FAVICON}
${pwaEn(B)}
<meta name="description" content="${esc(descripcion)}">
<meta name="color-scheme" content="light dark">
${FUENTES}
<link rel="canonical" href="${urlLibro(l)}">${Object.keys(porId(l.id).versiones || {}).length ? [porId(l.id), ...Object.keys(porId(l.id).versiones).map(k => vista(porId(l.id), k))].map(p => `
<link rel="alternate" hreflang="${p.idioma}" href="${urlLibro(p)}">`).join("") : ""}
<meta property="og:type" content="book">
<meta property="og:site_name" content="Proyecto Fénix">
<meta property="og:title" content="${esc(l.titulo + " - " + l.autor)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${urlLibro(l)}">
<meta property="og:image" content="${esc(imgOg || img)}">${imgOg ? `
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">` : ""}
<meta property="og:locale" content="${lang === "en" ? "en_US" : "es_CL"}">
<meta name="twitter:card" content="${imgOg ? "summary_large_image" : "summary"}">
<meta name="twitter:title" content="${esc(l.titulo + " - " + l.autor)}">
<meta name="twitter:description" content="${esc(descripcion)}">
<meta name="twitter:image" content="${esc(imgOg || img)}">
<!-- Generada por herramientas/gen_estaticos.js desde datos.js. No editar a mano. -->
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
<style>${estilo(B)}${ESTILO_COMENTARIOS}
</style>
</head>
<body>
${cabecera(lang, B, otraUrl)}
<main class="wrap">
  <div class="ficha">
    <div class="lado">${l.imagen ? `<img src="${esc(abs(l.imagen.src))}" crossorigin="anonymous" alt="${esc(l.imagen.credito[lang] || l.imagen.credito.es)}" width="400" height="600">` : ""}
      <div class="botones">${botones.join("\n        ")}<button class="btn" type="button" id="btnCompartir" data-titulo="${esc(l.titulo)}" data-texto="${esc(l.titulo + " - " + l.autor)}" data-url="${urlLibro(l)}" data-copiado="${esc(x.copiado)}" data-copia="${esc(x.copiaEnlace)}">↗ ${esc(x.compartir)}</button></div>
      <p class="aviso" id="avisoCompartir" role="status"></p>
      ${tieneArchivos && l.idioma === lang ? `<p class="ayuda">${esc(x.ayuda)}</p>` : ""}
    </div>
    <div class="cabeza">
      ${(D.exclusivosFenix || []).some(e => e.id === l.id) ? `<span class="sello exclusivo">${lang === "en" ? "Only at Fénix" : "Solo en Fénix"}</span> ` : ""}${(D.recomendadosFenix || []).includes(l.id) ? `<span class="sello">✦ ${esc(x.sello)}</span>` : ""}
      <h1>${esc(l.titulo)}<span class="sub">${esc(of.sub)}</span></h1>
      <p class="meta">${esc(l.autor)} · ${esc(l.anio).replace(/ /g, "\u00a0")} · ${urlCat ? `<a href="${urlCat}">${esc(x.cat[l.categoria])}</a>` : esc(x.cat[l.categoria])}</p>${otra ? `
      <p class="meta">${esc(x.tambien)}: <a href="${otraUrl}" hreflang="${otra.idioma}" lang="${otra.idioma}">${esc(otra.titulo)}</a></p>` : ""}${avisoPreventa(l, lang)}
    </div>
    <div class="cuerpo">
      ${l.porque ? `<h2>${esc(x.porque)}</h2>
      <p>${esc(l.porque[lang] || l.porque.es)}</p>` : ""}
      <h2>${esc(x.resumen)}</h2>
      <p>${esc(resumen)}</p>${lecturaDe(l) ? `
      <h2 id="leer-en-linea">${esc(x.leerLinea)}</h2>
      <ul class="parecidos">${lecturaDe(l).map(c => `<li><a href="leer/${c.slug}/">${esc(c.titulo)}</a></li>`).join("")}</ul>` : ""}${(l.audios || []).length && l.idioma === lang ? `
      <h2>${esc(x.audios)}</h2>
      <ol class="audios">${l.audios.map(a => `<li><a href="${esc(a.url)}" rel="noopener">${esc(a.titulo)}</a></li>`).join("")}</ol>` : ""}
      ${l.editorial ? `<h2>${esc(x.edFenix)}</h2>\n      <p>${esc(l.editorial[lang] || l.editorial.es)}</p>` : ""}${l.encuadernador && !l.editorial ? `\n      <h2>${esc(x.preparado)}</h2>\n      <p>${esc(l.encuadernador)}</p>` : ""}${adicional ? `
      <details class="citas otra-edicion" id="otra-edicion"><summary>${lang === "en" ? "Another edition" : "Otra edición"}: ${esc(adicional.titulo)}, ${lang === "en" ? "translated by" : "traducción de"} ${esc(adicional.traductor)}</summary>
        <p>${esc(adicional.descripcion)}</p>
        <div class="botones">${Object.entries(adicional.archivos).map(([f, u]) => `<a class="btn" href="${esc(urlArchivo(u))}" data-archivo ${attrArchivo(f,u)}>${esc(x.descargar)} ${f.toUpperCase()}</a>`).join("")}</div>${adicional.fuente ? `
        <p class="meta">${esc(x.fuente)}: <a href="${esc(adicional.fuente.url)}" rel="noopener">${esc(adicional.fuente.texto)}</a></p>` : ""}
      </details>` : ""}
      ${(l.citas || []).length ? `<h2>${esc(x.citas)}</h2>\n      ${l.citas.slice(0, 2).map(c => `<blockquote>${esc(c)}</blockquote>`).join("\n      ")}${l.citas.length > 2 ? `\n      <details class="citas"><summary>${esc(x.masCitas.replace("{n}", l.citas.length - 2))}</summary>${l.citas.slice(2).map(c => `<blockquote>${esc(c)}</blockquote>`).join("")}</details>` : ""}` : ""}
      <h2>${esc(x.moral)}</h2>
      ${d ? `<p><span class="circ" aria-hidden="true">${[1, 2, 3, 4, 5, 6].map(n => `<i class="${n <= d.valor ? "on" : ""}"></i>`).join("")}</span><strong>${d.valor} ${esc(x.de)} 6</strong>: ${esc(textoDelibris(d, lang))}. <a href="${esc(d.url)}" rel="noopener">${esc(x.verEn)}</a></p>` : `<p>${esc(x.sinDelibris)}</p>`}
      <p class="meta">${esc(x.moralNota)}</p>
      ${bloqueComentarios(l, lang)}
      ${parecidos.length ? `<h2>${esc(x.parecidos)}</h2>\n      <ul class="parecidos">${parecidos.map(p => `<li><a href="${l._ruta ? "../../" : "../"}${esc((vista(p, lang)._ruta || "libro/" + p.id + "/").slice(6))}">${esc(p.titulo)}</a> · ${esc(p.autor)}</li>`).join("")}</ul>` : ""}${mas.length ? `
      <h2>${esc(x.masEn(x.cat[l.categoria]))}</h2>
      <ul class="parecidos mas-cat">${mas.map(p => `<li><a href="${B}${esc(p._ruta || "libro/" + p.id + "/")}">${esc(p.titulo)}</a> · ${esc(p.autor)}</li>`).join("")}</ul>
      <p class="ver-seccion"><a href="${urlCat}">${esc(x.verSeccion(enCategoria(l.categoria, lang).length))} →</a></p>` : ""}
      <div class="botones"><a class="btn" href="${B}?${lang === "en" ? "l=en&amp;" : ""}abrir=${encodeURIComponent(l.id)}">${esc(x.abrir)}</a><a class="btn" href="${inicio}#biblioteca">${esc(x.verTodo)}</a></div>
      ${l.fuente || l.imagen ? `<div class="creditos">` : ""}${l.fuente ? `<p class="meta">${esc(x.fuente)}: ${l.fuente.url ? `<a href="${esc(l.fuente.url)}" rel="noopener">${esc(l.fuente.texto)}</a>` : esc(l.fuente.texto)}</p>` : ""}
      ${l.imagen ? `<p class="meta">${esc(x.portada)}: <a href="${esc(l.imagen.url)}" rel="noopener">${esc(l.imagen.credito[lang] || l.imagen.credito.es)}</a> (${esc(l.imagen.aviso ? (l.imagen.aviso[lang] || l.imagen.aviso.es) : x.dominio)})</p>` : ""}${l.fuente || l.imagen ? `</div>` : ""}${lectura ? "\n      " + bloqueLectura(lectura, lang) : ""}
    </div>
  </div>
</main>
${pieDePagina(lang, B)}
${SCRIPT_TEMA}
${SCRIPT_COMPARTIR}
${SCRIPT_COMENTAR}
${AVISO_EPUB}
${MEDICION}
</body>
</html>
`;
  return lectura ? pagina.replace(/^[ \t]+$/gm, "") : pagina;
}

// «Hojear»: las primeras páginas del libro (muestras/<archivo>.json), para leer en el navegador sin
// descargar nada. Es una página aparte y liviana: la biblioteca y la ficha no cargan nada extra.
function paginaMuestra(l, m){
  const lang = l.idioma, x = TX[lang];
  const B = (l._base || "../../") + "../";
  const inicio = B + (lang === "en" ? "?l=en" : "");
  const url = urlLibro(l) + "muestra/";
  const titulo = `${l.titulo} - ${x.primeras} | Proyecto Fénix`;
  const descripcion = x.dMuestra(l.titulo, autorCorto(l.autor));
  const og = l.imagen && l.imagen.src.replace(/^img\/portadas\//, "img/portadas/og/");
  const imagen = !l.imagen ? SITIO + "img/compartir.jpg" : og !== l.imagen.src && fs.existsSync(path.join(RAIZ, og)) ? abs(og) : abs(l.imagen.src);
  const descargas = Object.entries(l.archivos || {}).map(([f, u]) => `<a class="btn prim" href="${esc(urlArchivo(u))}" data-archivo ${attrArchivo(f, u)}>${esc(x.descargar)} ${f.toUpperCase()}</a>`);
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
${FAVICON}
${pwaEn(B)}
<meta name="description" content="${esc(descripcion)}">
<meta name="color-scheme" content="light dark">
${FUENTES}
<link rel="canonical" href="${url}">
<!-- Fuera del índice de Google (14-nov-2026): es el comienzo del libro, que en las ediciones ajenas ya está
     en Gutenberg o Wikisource; la página que debe salir en Google es la ficha. follow: sus enlaces sí cuentan. -->
<meta name="robots" content="noindex, follow">
<meta property="og:type" content="book">
<meta property="og:site_name" content="Proyecto Fénix">
<meta property="og:title" content="${esc(l.titulo + " - " + x.primeras)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${esc(imagen)}">
<!-- Generada por herramientas/gen_estaticos.js desde muestras/ (herramientas/muestras.py). No editar a mano. -->
<style>${estilo(B)}
  .lectura{max-width:680px; margin:0 auto}
  .lectura .volver{display:inline-block; margin:0 0 18px; font:600 15px/1.33 var(--letra); font-size-adjust:.46; text-decoration:none}
  .lectura .meta{margin-bottom:28px}
  .texto{font-size:19px; line-height:1.75; hyphens:auto; -webkit-hyphens:auto; overflow-wrap:break-word}
  .texto p{margin:0 0 1em}
  .texto h2,.texto h3,.texto h4,.texto h5,.texto h6{text-align:center; hyphens:manual; -webkit-hyphens:manual; line-height:1.35; margin:2em 0 1em; font-size:22px}
  .texto h3,.texto h4,.texto h5,.texto h6{font-size:19px}
  .texto blockquote{font-style:normal; border-left-color:var(--line)}
  .texto pre{white-space:pre-wrap; font:inherit}
  .texto hr{border:0; text-align:center; margin:2em 0} .texto hr::after{content:"⁂"; color:var(--muted)}
  .texto figure{margin:1.5em 0; text-align:center} .texto figure img{max-width:100%; height:auto; border-radius:6px}
  .texto figcaption{margin-top:6px; font:italic 15px/1.5 var(--letra); font-size-adjust:.46; color:var(--muted)}
  /* Los dibujos con fondo transparente (El principito) son negros: en modo oscuro van sobre papel claro. */
  @media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .texto figure img{background:#faf6ef; padding:8px}}
  :root[data-theme="dark"] .texto figure img{background:#faf6ef; padding:8px}
  .fin{margin-top:40px; padding:20px; border:1px solid var(--line); border-radius:12px; background:var(--card)}
  .fin p{margin:0; font:16px/1.5 var(--letra); font-size-adjust:.46}
</style>
</head>
<body>
<header><div class="wrap barra"><a class="marca" href="${inicio}"><img src="${B}img/favicon.svg" alt="" width="28" height="28">Proyecto Fénix</a><button class="pildora" id="btnTema" type="button" aria-label="${esc(x.tema)}" title="${esc(x.tema)}">◐</button></div></header>
<main class="wrap"><article class="lectura">
  <a class="volver" id="volver" href="../">← ${esc(x.volver)}</a>
  <h1>${esc(l.titulo)}<span class="sub">${esc(x.primeras[0].toUpperCase() + x.primeras.slice(1))}</span></h1>
  <p class="meta">${esc(l.autor)} · ${esc(l.anio).replace(/ /g, "\u00a0")}</p>
  <div class="texto">
${m.html.replace(/@@RAIZ@@/g, B)}
  </div>
  <div class="fin">
    <p>${esc(x.finMuestra)}</p>
    <div class="botones">${descargas.join("")}</div>
    <p class="ayuda">${esc(x.ayuda)}</p>
  </div>
</article></main>
${pieDePagina(lang, B)}
${SCRIPT_TEMA}
<script>
// Si se llegó desde la ficha del sitio, Volver regresa ahí (con la biblioteca detrás) en vez de abrir la página suelta.
document.getElementById("volver").onclick=function(e){try{if(document.referrer&&new URL(document.referrer).origin===location.origin&&history.length>1){e.preventDefault();history.back()}}catch(err){}};
</script>
${AVISO_EPUB}
${MEDICION}
</body>
</html>
`;
}

// Leer en línea: un capítulo por página, indexable y sin depender de JavaScript.
// Las ediciones ilustradas pueden llevar además láminas locales con texto alternativo y pie.
function paginaCapitulo(l, caps, i){
  const lang = l.idioma, x = TX[lang], c = caps[i];
  const B = (l._base || "../../") + "../../";
  const inicio = B + (lang === "en" ? "?l=en" : "");
  const url = urlLibro(l) + "leer/" + c.slug + "/";
  const titulo = `${c.titulo} - ${l.titulo}, ${autorCorto(l.autor)} | Proyecto Fénix`;
  const descripcion = recortar(c.descripcion, 158);
  const imagen = l.imagen ? abs(l.imagen.src) : SITIO + "img/compartir.jpg";
  const ant = caps[i - 1], sig = caps[i + 1];
  const licencia = l.licenciaLectura;
  const descargas = Object.entries(l.archivos || {}).map(([f, u]) => `<a class="btn prim" href="${esc(urlArchivo(u))}" data-archivo ${attrArchivo(f, u)}>${esc(x.descargar)} ${f.toUpperCase()}</a>`);
  const ilustrado = Boolean(c.ilustraciones?.length);
  const galeria = ilustrado && c.slug === l.galeriaLectura;
  const autorDelCuento = l.autoresLectura?.[c.slug];
  const autor = autorDelCuento || l.autor;
  const ld = { "@context": "https://schema.org", "@type": galeria ? "ImageGallery" : "Chapter", name: c.titulo, url, inLanguage: lang, position: i + 1,
    ...(!galeria ? { author: { "@type": "Person", name: autor } } : {}), isAccessibleForFree: true, isPartOf: { "@type": "Book", "@id": urlLibro(l) + "#libro", name: l.titulo, url: urlLibro(l) } };
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
${FAVICON}
${pwaEn(B)}
<meta name="description" content="${esc(descripcion)}">
<meta name="color-scheme" content="light dark">
${FUENTES}
<link rel="canonical" href="${url}">${ant ? `\n<link rel="prev" href="../${ant.slug}/">` : ""}${sig ? `\n<link rel="next" href="../${sig.slug}/">` : ""}
<meta property="og:type" content="book">
<meta property="og:site_name" content="Proyecto Fénix">
<meta property="og:title" content="${esc(c.titulo + " - " + l.titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${esc(imagen)}">
<!-- Generada por herramientas/gen_estaticos.js desde leer/ (herramientas/lectura_html.py). No editar a mano. -->
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<style>${l.lecturaIlustrada === true ? estilo(B).replace(/^[ \t]+$/gm, "") : estilo(B)}
  .lectura{max-width:680px; margin:0 auto}
  .lectura .volver{display:inline-block; margin:0 0 18px; font:600 15px/1.33 var(--letra); font-size-adjust:.46; text-decoration:none}
  .lectura .meta{margin-bottom:28px}
  .texto{font-size:19px; line-height:1.75; hyphens:auto; -webkit-hyphens:auto; overflow-wrap:break-word}
  .texto p{margin:0 0 1em}
  .texto h2,.texto h3{text-align:center; hyphens:manual; -webkit-hyphens:manual; line-height:1.35; margin:2em 0 1em; font-size:21px}
  .texto blockquote{font-style:normal; border-left-color:var(--line)}
  .texto .ref{text-decoration:none} .texto sup{line-height:0}
  .texto .notas{margin-top:2.5em; padding-top:1em; border-top:1px solid var(--line); font-size:16px; line-height:1.55; color:var(--muted)}
  .texto .notas p{margin:0 0 .6em}${ilustrado ? `
  .texto figure{margin:2em auto;text-align:center}
  .texto figure img{display:block;max-width:100%;height:auto;margin:0 auto}
  .texto figcaption{margin-top:.6em;color:var(--muted);font-size:16px;line-height:1.4}` : ""}
  .pasos{display:flex; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-top:36px}
  .pasos a{font:600 15px/1.4 var(--letra); font-size-adjust:.46; text-decoration:none; max-width:48%}
  .pasos .sig{margin-left:auto; text-align:right}
  .fin{margin-top:40px; padding:20px; border:1px solid var(--line); border-radius:12px; background:var(--card)}
  .fin p{margin:0; font:16px/1.5 var(--letra); font-size-adjust:.46}
</style>
</head>
<body>
<header><div class="wrap barra"><a class="marca" href="${inicio}"><img src="${B}img/favicon.svg" alt="" width="28" height="28">Proyecto Fénix</a><button class="pildora" id="btnTema" type="button" aria-label="${esc(x.tema)}" title="${esc(x.tema)}">◐</button></div></header>
<main class="wrap"><article class="lectura">
  <a class="volver" href="../../">← ${esc(l.titulo)}</a>
  <h1>${esc(c.titulo)}</h1>
  <p class="meta">${esc(l.titulo)}${galeria || autorDelCuento ? "" : ` · ${esc(autor)}`}${licencia ? `<br>${esc(licencia.credito)} · <a rel="license" href="${esc(licencia.url)}">${esc(licencia.nombre)}</a>` : ""}</p>
  <div class="texto">
${c.html}
  </div>
  <nav class="pasos" aria-label="${esc(x.indice)}">${ant ? `<a href="../${ant.slug}/">← ${esc(ant.titulo)}</a>` : `<a href="../../#leer-en-linea">← ${esc(x.indice)}</a>`}${sig ? `<a class="sig" href="../${sig.slug}/">${esc(sig.titulo)} →</a>` : ""}</nav>${sig ? "" : `
  <div class="fin">
    <p>${esc(x.finLibro)}</p>
    <div class="botones">${descargas.join("")}</div>
  </div>`}
</article></main>
${pieDePagina(lang, B)}
${SCRIPT_TEMA}
${AVISO_EPUB}
${MEDICION}
</body>
</html>
`;
}

// Donar: página aparte y no vista de index.html, para que el enlace compartido por WhatsApp traiga su
// propia imagen (img/compartir-dona*.jpg, de herramientas/imagen_compartir.py) y su texto; un #hash no
// cambia la vista previa, que siempre era la de la portada. index.html lleva #dona hasta acá.
// Campaña de Catapultame (preventa de la Colección Fénix impresa). Al pasar la fecha, el bloque se quita
// en el navegador y desaparece del HTML en la siguiente regeneración. La banda del inicio usa la misma fecha.
// Cuenta de Instagram de Fénix (abierta el 20-nov-2026); va en el pie de todas las páginas.
const INSTAGRAM = "https://www.instagram.com/proyectofenixcl/";
// Ícono de línea (el mismo de verumdata.cl), en currentColor para que tome el dorado del pie en claro y oscuro.
const IG_LINK = `<a class="pie-red" href="${INSTAGRAM}" target="_blank" rel="noopener" aria-label="Proyecto Fénix en Instagram"><svg width="18" height="18"viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none"/></svg>@proyectofenixcl</a>`;
const CAMPANA_URL ="https://catapultame.com/api/lanzamientos/coleccion-fenix/";
const CAMPANA_HASTA = "2026-12-15T02:59:00Z";
// Los cuatro libros de la Colección Fénix impresa: su ficha (la estática y la de index.html) avisa de la
// preventa con enlace a la campaña. index.html recibe URL, fecha e ids desde aquí (ver «Campaña» abajo).
const CAMPANA_LIBROS = ["confesiones", "historia-de-un-alma", "saint-exupery-el-principito", "apologia-de-socrates"];
const campanaVigente = () => Date.now() < Date.parse(CAMPANA_HASTA);
const campanaDia = lang => new Date(CAMPANA_HASTA).toLocaleDateString(lang === "en" ? "en-GB" : "es-CL", { day: "numeric", month: "long", timeZone: "America/Santiago" });
const PREVENTA_TX = {
  es: { titulo: "Este libro está en preventa impresa", texto: d => `Forma parte de la Colección Fénix en papel. Resérvalo en Catapultame hasta el ${d}; el despacho está incluido y es solo dentro de Chile.`, boton: "Reservar en Catapultame" },
  en: { titulo: "This book is on pre-order in print", texto: d => `Its Spanish edition is part of the printed Fénix Collection. Pre-order it on Catapultame until ${d}; shipping is included and available only within Chile.`, boton: "Pre-order on Catapultame" }
};
const avisoPreventa = (l, lang) => {
  if (!CAMPANA_LIBROS.includes(l.id) || !campanaVigente()) return "";
  const t = PREVENTA_TX[lang] || PREVENTA_TX.es;
  return `
      <style>.preventa{margin:16px 0 4px; padding:14px 16px; border:1px solid var(--line); border-left:4px solid var(--oro); border-radius:12px; background:var(--card); font:15px/1.5 var(--letra); font-size-adjust:.46} .preventa strong{display:block; color:var(--ink)} .preventa p{margin:4px 0 10px; color:var(--muted)}</style>
      <div class="preventa" id="preventa" data-hasta="${CAMPANA_HASTA}"><strong>${esc(t.titulo)}</strong><p>${esc(t.texto(campanaDia(lang)))}</p><a class="btn prim" href="${CAMPANA_URL}" target="_blank" rel="noopener">${esc(t.boton)}</a></div>
      <script>(function(){var c=document.getElementById("preventa");if(c&&Date.now()>Date.parse(c.dataset.hasta))c.remove();})();</script>`;
};
const DONA_TX = {
  es: {
    titulo: "Donar", og: "Dona a Proyecto Fénix", lede: "Fénix es gratuito y sin publicidad. Tu aporte ayuda a digitalizar, corregir y traducir libros que de otro modo se perderían.",
    meta: { titulo: "Nuestra primera meta: 20 años de dominio propio", texto: m => `Reunir ${m} para que Fénix tenga una dirección propia, fácil de recordar y de compartir, durante los próximos 20 años. Son $9.990 por año, la tarifa actual de los dominios .cl.`, van: (r, m) => `Llevamos ${r} de ${m}.` },
    usoTitulo: "En qué más usaremos tu aporte",
    usos: ["En conseguir libros originales. Algunas obras que queremos traducir no están digitalizadas en ninguna parte, y para trabajar sobre el texto del autor a veces hay que comprar un ejemplar impreso. Con «La vida de identificación con Cristo Jesús», al comienzo solo pudimos traducir desde la versión inglesa, porque el original francés no está en internet. Después, Loyola Paris nos envió fotografías de su ejemplar y pudimos hacer una traducción nueva desde el francés."],
    campana: { titulo: "Colección Fénix en papel", texto: "Hasta el 14 de diciembre, la mejor forma de apoyar a Fénix es reservar la Colección Fénix impresa en Catapultame: Confesiones, Historia de un alma, El principito y la Apología de Sócrates, con despacho incluido a todo Chile.", boton: "Reservar en Catapultame" },
    montos: "Tú eliges el monto. En Chile puedes aportar en pesos: $3.000, $5.000, $10.000 o lo que quieras, una sola vez o todos los meses. El aporte mensual se cobra solo y lo cancelas cuando quieras.",
    boton: "Donar desde otro país (Ko-fi)", botonChile: "Donar en pesos (Mercado Pago)", botonMensual: "Aportar todos los meses", pendiente: "Los medios de donación están en preparación. Mientras tanto, la mejor ayuda es compartirlo.",
    alt: "Un fénix que renace del fuego, junto a la invitación a donar a Proyecto Fénix"
  },
  en: {
    titulo: "Donate", og: "Donate to Proyecto Fénix", lede: "Fénix is free and ad-free. Your gift helps us digitise, proofread and translate books that would otherwise be lost.",
    meta: { titulo: "Our first goal: 20 years of our own domain", texto: m => `To raise ${m} (Chilean pesos) so that Fénix has its own address, easy to remember and share, for the next 20 years. That is 9,990 pesos a year, the current price of a .cl domain.`, van: (r, m) => `So far: ${r} of ${m}.` },
    usoTitulo: "What else we will use your gift for",
    usos: ["To obtain original books. Some works we want to translate are not digitised anywhere, and working from the author's own text sometimes means buying a printed copy. With De Jaegher's book, at first we could only translate from the English version, because the French original is not online. Later, Loyola Paris sent us photographs of its copy, and we were able to make a new translation from the French."],
    campana: { titulo: "The Fénix Collection in print", texto: "Until 14 December, the best way to support Fénix is to pre-order the printed Fénix Collection on Catapultame: Confessions, Story of a Soul, The Little Prince and Plato's Apology, with free shipping anywhere in Chile.", boton: "Pre-order on Catapultame" },
    montos: "You choose the amount. In Chile you can give in pesos through Mercado Pago, once or every month (cancel whenever you like); from anywhere else, use Ko-fi.",
    boton: "Donate with Ko-fi", botonChile: "Donate from Chile (Mercado Pago)", botonMensual: "Give monthly from Chile", pendiente: "Donation options are being set up. Meanwhile, the best help is to pray for this project and share it.",
    alt: "A phoenix rising from the fire, next to the invitation to donate to Proyecto Fénix"
  }
};
function paginaDona(lang){
  const x = TX[lang], t = DONA_TX[lang];
  const B = lang === "en" ? "../../" : "../";
  const inicio = B + (lang === "en" ? "?l=en" : "");
  const url = SITIO + urlDona(lang, "");
  const otraUrl = urlDona(lang === "en" ? "es" : "en", B);
  const imagen = SITIO + (lang === "en" ? "img/compartir-dona-en.jpg" : "img/compartir-dona.jpg");
  const { donar, donarChile, donarMensual } = D.contacto || {};
  // El primero va destacado: en español, el pago en pesos; en inglés, Ko-fi.
  const chile = [[donarChile, t.botonChile], [donarMensual, t.botonMensual]], kofi = [[donar, t.boton]];
  const medios = (lang === "en" ? [...kofi, ...chile] : [...chile, ...kofi]).filter(m => m[0]);
  const meta = (D.contacto || {}).metaDonacion;
  const pesos = n => "$" + String(n).replace(/\B(?=(\d{3})+$)/g, lang === "en" ? "," : ".");
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.titulo)} | Proyecto Fénix</title>
${FAVICON}
${pwaEn(B)}
<meta name="description" content="${esc(t.lede)}">
<meta name="color-scheme" content="light dark">
${FUENTES}
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="es" href="${SITIO}dona/">
<link rel="alternate" hreflang="en" href="${SITIO}dona/en/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Proyecto Fénix">
<meta property="og:title" content="${esc(t.og)}">
<meta property="og:description" content="${esc(t.lede)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${imagen}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.alt)}">
<meta property="og:locale" content="${lang === "en" ? "en_US" : "es_CL"}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(t.og)}">
<meta name="twitter:description" content="${esc(t.lede)}">
<meta name="twitter:image" content="${imagen}">
<!-- Generada por herramientas/gen_estaticos.js. No editar a mano. -->
<style>${estilo(B)}
  .dona{max-width:720px}
  .dona .lede{font-size:19px}
  .dona ul{padding-left:22px} .dona li{margin:8px 0}
  .dona .campana{margin:22px 0; padding:18px 20px; border:1px solid var(--line); border-left:4px solid var(--oro); border-radius:12px; background:var(--card)}
  .dona .campana h2{margin-top:0} .dona .campana p{margin:0 0 10px}
  .dona progress{width:100%; height:12px; accent-color:var(--oro)}
</style>
</head>
<body>
<header><div class="wrap barra"><a class="marca" href="${inicio}"><img src="${B}img/favicon.svg" alt="" width="28" height="28">Proyecto Fénix</a><nav class="menu" id="menu" aria-label="${lang === "en" ? "Main menu" : "Menú principal"}">${navFicha(lang, B)}<div class="ajustes-nav"><a class="pildora" href="${otraUrl}" hreflang="${lang === "en" ? "es" : "en"}" lang="${lang === "en" ? "es" : "en"}">${esc(x.otroIdioma)}</a><button class="pildora" id="btnTema" type="button" aria-label="${esc(x.tema)}" title="${esc(x.tema)}">◐</button></div></nav><div class="ajustes"><details class="buscar"><summary class="pildora" aria-label="${esc(x.buscar)}" title="${esc(x.buscar)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg></summary><form action="${B}" method="get" role="search">${lang === "en" ? `<input type="hidden" name="l" value="en">` : ""}<input type="search" name="q" required aria-label="${esc(x.buscar)}" placeholder="${esc(x.buscarPh)}"><button class="btn prim" type="submit">${esc(x.buscarBtn)}</button></form></details><button class="pildora" id="btnMenu" type="button" aria-expanded="false" aria-controls="menu">☰ ${esc(x.menu)}</button></div></div></header>
<main class="wrap"><div class="dona">
  <h1>${esc(t.titulo)}</h1>
  <p class="lede">${esc(t.lede)}</p>
  ${Date.now() < Date.parse(CAMPANA_HASTA) ? `<div class="campana" id="campana" data-hasta="${CAMPANA_HASTA}">
    <h2>${esc(t.campana.titulo)}</h2>
    <p>${esc(t.campana.texto)}</p>
    <div class="botones"><a class="btn prim" href="${CAMPANA_URL}" target="_blank" rel="noopener">${esc(t.campana.boton)}</a></div>
  </div>
  <script>(function(){var c=document.getElementById("campana");if(c&&Date.now()>Date.parse(c.dataset.hasta))c.remove();})();</script>` : ""}
  ${meta ? `<div class="campana" id="meta">
    <h2>${esc(t.meta.titulo)}</h2>
    <p>${esc(t.meta.texto(pesos(meta.monto)))}</p>${meta.reunido > 0 ? `
    <p><strong>${esc(t.meta.van(pesos(meta.reunido), pesos(meta.monto)))}</strong></p>
    <progress max="${meta.monto}" value="${Math.min(meta.reunido, meta.monto)}" aria-label="${esc(t.meta.titulo)}"></progress>` : ""}
  </div>` : ""}
  <h2>${esc(t.usoTitulo)}</h2>
  <ul>${t.usos.map(u => `\n    <li>${esc(u)}</li>`).join("")}
  </ul>
  ${medios.length ? `<p id="montos">${esc(t.montos)}</p>` : ""}
  <div class="botones" id="medios">${medios.map(([u, b], i) => `<a class="btn${i ? "" : " prim"}" href="${esc(u)}" target="_blank" rel="noopener">${esc(b)}</a>`).join("")}<button class="btn" type="button" id="btnCompartir" data-titulo="${esc(t.og)}" data-texto="${esc(t.og + ": " + t.lede)}" data-url="${url}" data-copiado="${esc(x.copiado)}" data-copia="${esc(x.copiaEnlace)}">↗ ${esc(x.compartir)}</button></div>
  <p class="aviso" id="avisoCompartir" role="status"></p>
  ${medios.length ? "" : `<p class="meta">${esc(t.pendiente)}</p>`}
  <div class="botones"><a class="btn" href="${inicio}#biblioteca">${esc(x.verTodo)}</a></div>
</div></main>
${pieDePagina(lang, B)}
${SCRIPT_TEMA}
${SCRIPT_COMPARTIR}
${MEDICION}
</body>
</html>
`;
}

// App del lector: descargar/ y descargar/en/. Una sola página para Android (APK del último Release), iPhone
// (agregar a inicio) y computador (código QR para pasar al teléfono). Muestra primero lo del aparato que la
// abre; sin JavaScript se ve todo. El QR y la captura: herramientas/imagen_compartir.py --app.
const APK_URL = "https://github.com/talcaldeg/fenix/releases/latest/download/lector-fenix.apk";
const APP_TX = {
  es: {
    titulo: "App para leer", og: "Descarga la app de Proyecto Fénix", eti: "Lector Fénix · gratis",
    h1: "Lee los libros de Fénix en tu teléfono",
    lede: "Elige un libro del catálogo, guárdalo y léelo por páginas, también sin conexión. Subraya, toma notas y sigue donde quedaste.",
    bajar: "Descargar para Android", bajarNota: "Gratis, unos 4 MB. No está en Google Play: se instala desde aquí.",
    verIphone: "Instalar en el iPhone", iphoneNota: "Son tres toques en Safari, sin pasar por la App Store.",
    sinInstalar: "Leer sin instalar", qr: "Escanea este código con la cámara del teléfono para instalarla ahí.", qrAlt: "Código QR que abre esta página en el teléfono", pc: "Leer en este computador",
    interno: "Estás dentro de otra app y desde aquí no se puede instalar. Abre el menú de esta ventana (⋯ o ⋮) y elige abrir en el navegador.",
    como: "Cómo se instala", android: "En Android", iphone: "En iPhone y iPad",
    pasosA: ["Toca «Descargar para Android» y abre el archivo <b>lector-fenix.apk</b> desde Descargas.",
      "Si Android pide permiso, entra en «Ajustes», activa «Permitir de esta fuente» y vuelve.",
      "Toca «Instalar» y permite el análisis de Play Protect si lo pide. Si lo marca como dañino, cancela la instalación y <a href=\"{contacto}\">avísanos</a>."],
    pasosI: ["Abre <a href=\"{lector}\">el lector</a> en Safari.", "Toca Compartir, el cuadrado con la flecha hacia arriba.", "Elige «Agregar a inicio». El ícono de Fénix queda junto a tus otras apps."],
    captura: "Una página de «Hombre vivo», de Chesterton, abierta en el Lector Fénix",
    altOg: "El Lector Fénix en un teléfono, junto a la invitación a descargarlo"
  },
  en: {
    titulo: "Reading app", og: "Get the Proyecto Fénix app", eti: "Lector Fénix · free",
    h1: "Read Fénix books on your phone",
    lede: "Pick a book from the catalogue, save it and read it page by page, even offline. Highlight, take notes and pick up where you left off. The app's menus are in Spanish.",
    bajar: "Download for Android", bajarNota: "Free, about 4 MB. It is not on Google Play: you install it from here.",
    verIphone: "Install on iPhone", iphoneNota: "Three taps in Safari, no App Store needed.",
    sinInstalar: "Read without installing", qr: "Scan this code with your phone's camera to install it there.", qrAlt: "QR code that opens this page on your phone", pc: "Read on this computer",
    interno: "You are inside another app, and it cannot be installed from here. Open this window's menu (⋯ or ⋮) and choose to open it in your browser.",
    como: "How to install it", android: "On Android", iphone: "On iPhone and iPad",
    pasosA: ["Tap “Download for Android” and open the file <b>lector-fenix.apk</b> from Downloads.",
      "If Android asks for permission, go to Settings, turn on “Allow from this source” and come back.",
      "Tap “Install” and allow the Play Protect scan if asked. If it is flagged as harmful, cancel the installation and <a href=\"{contacto}\">let us know</a>."],
    pasosI: ["Open <a href=\"{lector}\">the reader</a> in Safari.", "Tap Share, the square with the arrow pointing up.", "Choose “Add to Home Screen”. The Fénix icon will sit next to your other apps."],
    captura: "A page of Chesterton's “Hombre vivo” (Manalive) open in Lector Fénix",
    altOg: "Lector Fénix on a phone, next to the invitation to download it"
  }
};
function paginaApp(lang){
  const x = TX[lang], t = APP_TX[lang], B = lang === "en" ? "../../" : "../";
  const inicio = B + (lang === "en" ? "?l=en" : ""), url = SITIO + urlApp(lang, "");
  const imagen = SITIO + (lang === "en" ? "img/compartir-app-en.jpg" : "img/compartir-app.jpg");
  const pasos = xs => `<ol>${xs.map(s => `<li>${s.replace("{lector}", B + "lector/").replace("{contacto}", inicio + "#contacto")}</li>`).join("")}</ol>`;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.og)} | Lector Fénix</title>
${FAVICON}
${pwaEn(B)}
<meta name="description" content="${esc(t.lede)}">
<meta name="color-scheme" content="light dark">
${FUENTES}
<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="es" href="${SITIO}${urlApp("es", "")}">
<link rel="alternate" hreflang="en" href="${SITIO}${urlApp("en", "")}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Proyecto Fénix">
<meta property="og:title" content="${esc(t.og)}">
<meta property="og:description" content="${esc(t.lede)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${imagen}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(t.altOg)}">
<meta property="og:locale" content="${lang === "en" ? "en_US" : "es_CL"}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(t.og)}">
<meta name="twitter:description" content="${esc(t.lede)}">
<meta name="twitter:image" content="${imagen}">
<!-- Generada por herramientas/gen_estaticos.js. No editar a mano. -->
<script>(function(){var u=navigator.userAgent,d=document.documentElement;
d.classList.add("so",/iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)?"so-ios":/Android/.test(u)?"so-android":"so-pc");
if(/Instagram|FBAN|FBAV/.test(u))d.classList.add("so-interno");})();</script>
<style>${estilo(B)}
  .app{display:grid; grid-template-columns:minmax(0,1fr) 270px; gap:20px 64px; align-items:center}
  .app .eti{margin:0 0 8px; font:600 16px/1.2 var(--letra); font-size-adjust:.46; color:var(--oro)}
  .app .lede{font-size:19px; margin:0 0 6px; max-width:34em}
  .app .nota{margin:0; font-size:16px; color:var(--muted)}
  .app .interno{display:none; margin:14px 0 0; padding:12px 14px; border-left:3px solid var(--oro); background:var(--chip)}
  .so-interno .app .interno{display:block}
  .app .tel{display:block; width:100%; height:auto; border:7px solid color-mix(in srgb, var(--ink) 28%, #1d1510); border-radius:30px; box-shadow:0 18px 30px -16px rgba(30,15,5,.6)}
  .app .qr{display:flex; align-items:center; gap:18px; margin:20px 0 6px}
  .app .qr img{flex:none; width:132px; height:132px; border-radius:8px; background:#fff}
  .app .qr p{margin:0; max-width:16em}
  .so .para{display:none} .so-android .para.a, .so-ios .para.i, .so-pc .para.c{display:block}
  .como{display:grid; grid-template-columns:1fr 1fr; gap:8px 48px; margin-top:12px}
  .como h3{margin:8px 0 0; font-size:19px; font-weight:600} .como ol{margin:8px 0 0; padding-left:22px} .como li{margin:8px 0} .como b{white-space:nowrap}
  .so-ios .como .b-ios{order:-1}
  @media (max-width:760px){
    .app{grid-template-columns:minmax(0,1fr)} .app .tel{width:min(230px,64vw); margin:12px auto 0}
    .app .botones .btn{flex:1 1 100%; justify-content:center} .como{grid-template-columns:minmax(0,1fr)}
  }
</style>
</head>
<body>
${cabecera(lang, B, urlApp(lang === "en" ? "es" : "en", B))}
<main class="wrap">
  <div class="app">
    <div>
      <p class="eti">${esc(t.eti)}</p>
      <h1>${esc(t.h1)}</h1>
      <p class="lede">${esc(t.lede)}</p>
      <p class="interno">${esc(t.interno)}</p>
      <div class="para a"><div class="botones"><a class="btn prim" id="bajarApk" href="${APK_URL}" download>${esc(t.bajar)}</a><a class="btn" href="${B}lector/">${esc(t.sinInstalar)}</a></div><p class="nota">${esc(t.bajarNota)}</p></div>
      <div class="para i"><div class="botones"><a class="btn prim" href="#iphone">${esc(t.verIphone)}</a><a class="btn" href="${B}lector/">${esc(t.sinInstalar)}</a></div><p class="nota">${esc(t.iphoneNota)}</p></div>
      <div class="para c"><div class="qr"><img src="${B}img/qr-app${lang === "en" ? "-en" : ""}.svg" alt="${esc(t.qrAlt)}" width="132" height="132"><p>${esc(t.qr)}</p></div><div class="botones"><a class="btn prim" href="${B}lector/">${esc(t.pc)}</a><a class="btn" href="${APK_URL}" download>${esc(t.bajar)}</a></div></div>
    </div>
    <img class="tel" src="${B}img/app-lector.webp" alt="${esc(t.captura)}" width="540" height="1108">
  </div>
  <h2>${esc(t.como)}</h2>
  <div class="como">
    <section id="android"><h3>${esc(t.android)}</h3>${pasos(t.pasosA)}</section>
    <section class="b-ios" id="iphone"><h3>${esc(t.iphone)}</h3>${pasos(t.pasosI)}</section>
  </div>
</main>
${pieDePagina(lang, B)}
${SCRIPT_TEMA}
${MEDICION}
</body>
</html>
`;
}

// ---------- páginas de libro ----------
const cambiadas = new Set();
for (const lang of ["es", "en"]) if (escribirSiCambia(urlApp(lang, "") + "index.html", paginaApp(lang))) cambiadas.add(SITIO + urlApp(lang, ""));
for (const lang of ["es", "en"]) if (escribirSiCambia(urlDona(lang, "") + "index.html", paginaDona(lang))) cambiadas.add(SITIO + urlDona(lang, ""));

// Encuadernar: la sección #encuadernadores (prompts y formulario) vive en index.html, pero un #hash no
// cambia la vista previa de WhatsApp. encuadernar/ (y encuadernar/en/) es la puerta para compartirla: trae
// su imagen (img/compartir-encuadernar*.jpg, de imagen_compartir.py) y su texto, y lleva al visitante a
// la sección con JavaScript, que los rastreadores de vista previa no corren. Los textos son los de index.html.
const ENC_TX = {
  es: { og: "Encuaderna un libro con tu IA", lede: (INDEX.match(/data-i18n="enc\.lede">([^<]*)</) || [])[1], ir: "Ir a Encuadernar" },
  en: { og: "Bind a book with your AI", lede: (INDEX.match(/"enc\.lede":"([^"]*)"/) || [])[1], ir: "Go to Bind a book" }
};
const urlEnc = lang => `encuadernar/${lang === "en" ? "en/" : ""}`;
for (const lang of ["es", "en"]){
  const t = ENC_TX[lang];
  if (!t.lede){ console.error(`Falta enc.lede en ${lang} (index.html).`); process.exit(1); }
  const url = SITIO + urlEnc(lang), destino = (lang === "en" ? "../../?l=en" : "../") + "#encuadernadores";
  const imagen = SITIO + (lang === "en" ? "img/compartir-encuadernar-en.jpg" : "img/compartir-encuadernar.jpg");
  escribirSiCambia(urlEnc(lang) + "index.html", `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(t.og)} | Proyecto Fénix</title>
${FAVICON}
<meta name="description" content="${esc(t.lede)}">
<link rel="canonical" href="${SITIO}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Proyecto Fénix">
<meta property="og:title" content="${esc(t.og)}">
<meta property="og:description" content="${esc(t.lede)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${imagen}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${lang === "en" ? "en_US" : "es_CL"}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(t.og)}">
<meta name="twitter:description" content="${esc(t.lede)}">
<meta name="twitter:image" content="${imagen}">
<!-- Generada por herramientas/gen_estaticos.js. No editar a mano. -->
<script>location.replace("${destino}")</script>
</head>
<body><p><a href="${destino}">${esc(t.ir)}</a></p></body>
</html>
`);
}
for (const l of PAGINAS) if (escribirSiCambia((l._ruta || `libro/${l.id}/`) + "index.html", paginaLibro(l))) cambiadas.add(urlLibro(l));
// Hojear: una página de primeras páginas por cada libro con EPUB propio; la de un libro que ya no lo tiene se borra.
const conMuestra = new Set();
for (const l of PAGINAS){
  const m = muestraDe(l), dir = (l._ruta || `libro/${l.id}/`) + "muestra/";
  if (m){ conMuestra.add(urlLibro(l) + "muestra/"); if (escribirSiCambia(dir + "index.html", paginaMuestra(l, m))) cambiadas.add(urlLibro(l) + "muestra/"); }
  else if (fs.existsSync(path.join(RAIZ, dir))) { fs.rmSync(path.join(RAIZ, dir), { recursive: true }); console.log("borrada " + dir); }
}
// Leer en línea: una página por capítulo; los capítulos que ya no están (o el libro que dejó de tenerla) se borran.
const conLeer = [];
for (const l of PAGINAS){
  const caps = lecturaDe(l), dir = (l._ruta || `libro/${l.id}/`) + "leer/";
  const vigentes = new Set((caps || []).map(c => c.slug));
  if (fs.existsSync(path.join(RAIZ, dir)))
    for (const s of fs.readdirSync(path.join(RAIZ, dir)))
      if (!vigentes.has(s)) { fs.rmSync(path.join(RAIZ, dir, s), { recursive: true }); console.log("borrada " + dir + s); }
  (caps || []).forEach((c, i) => {
    const u = urlLibro(l) + "leer/" + c.slug + "/";
    conLeer.push(u);
    if (escribirSiCambia(dir + c.slug + "/index.html", paginaCapitulo(l, caps, i))) cambiadas.add(u);
  });
}
// Secciones: una página por categoría e idioma (ver rutaCat); la de una categoría que quedó vacía se borra.
function paginaCategoria(cat, lang){
  const x = TX[lang], B = lang === "en" ? "../../../" : "../../";
  const nombre = x.cat[cat], libros = enCategoria(cat, lang), url = SITIO + rutaCat(cat, lang);
  const otro = lang === "en" ? "es" : "en";
  const otraUrl = hayCat(cat, otro) ? B + rutaCat(cat, otro) : null;
  const descripcion = x.dCat(nombre, libros.length);
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CollectionPage", "@id": url + "#seccion", url, name: nombre, description: descripcion, inLanguage: lang, isPartOf: { "@id": SITIO + "#sitio" },
        mainEntity: { "@type": "ItemList", numberOfItems: libros.length, itemListElement: libros.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: urlLibro(p), name: p.titulo })) } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Proyecto Fénix", item: SITIO },
        { "@type": "ListItem", position: 2, name: nombre, item: url }] }
    ]
  };
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(x.tCat(nombre))}</title>
${FAVICON}
${pwaEn(B)}
<meta name="description" content="${esc(descripcion)}">
<meta name="color-scheme" content="light dark">
${FUENTES}
<link rel="canonical" href="${url}">${otraUrl ? `
<link rel="alternate" hreflang="${lang}" href="${url}">
<link rel="alternate" hreflang="${otro}" href="${SITIO + rutaCat(cat, otro)}">` : ""}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Proyecto Fénix">
<meta property="og:title" content="${esc(x.tCat(nombre))}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITIO}img/compartir.jpg">
<meta property="og:locale" content="${lang === "en" ? "en_US" : "es_CL"}">
<!-- Generada por herramientas/gen_estaticos.js desde datos.js. No editar a mano. -->
<script type="application/ld+json">
${JSON.stringify(ld, null, 2)}
</script>
<style>${estilo(B)}
  .seccion{max-width:760px}
  .seccion ul.lista{list-style:none; padding:0; margin:24px 0 0}
  .seccion ul.lista li{padding:14px 0; border-top:1px solid var(--line)}
  .seccion ul.lista a.tt{font-size:19px; font-weight:700; text-decoration:none}
  .seccion ul.lista .au{font:15px/1.5 var(--letra); font-size-adjust:.46; color:var(--muted)}
  .seccion ul.lista p{margin:4px 0 0}
  nav.secciones{display:flex; flex-wrap:wrap; gap:8px; margin:6px 0 0}
  nav.secciones a{font:600 15px/1.33 var(--letra); font-size-adjust:.46; text-decoration:none; padding:6px 12px; border:1px solid var(--line); border-radius:999px; background:var(--card)}
  nav.secciones a[aria-current]{background:var(--acento); color:var(--acento-ink); border-color:transparent}
</style>
</head>
<body>
${cabecera(lang, B, otraUrl)}
<main class="wrap seccion">
  <h1>${esc(nombre)}<span class="sub">${esc(x.subCat(libros.length))}</span></h1>
  <nav class="secciones" aria-label="${esc(x.secciones)}">${CATS.filter(c => c.lang === lang).map(c => `<a href="${B}${rutaCat(c.cat, lang)}"${c.cat === cat ? ' aria-current="page"' : ""}>${esc(x.cat[c.cat])}</a>`).join("")}</nav>
  <ul class="lista">
${libros.map(p => `    <li><a class="tt" href="${B}${esc(p._ruta || "libro/" + p.id + "/")}">${esc(p.titulo)}</a><div class="au">${esc(p.autor)} · ${esc(p.anio).replace(/ /g, " ")}</div><p>${esc(primeraOracion(p.resumen[lang] || p.resumen.es))}</p></li>`).join("\n")}
  </ul>
  <div class="botones"><a class="btn" href="${B}${lang === "en" ? "?l=en" : ""}#biblioteca">${esc(x.verTodo)}</a></div>
</main>
${pieDePagina(lang, B)}
${SCRIPT_TEMA}
${MEDICION}
</body>
</html>
`;
}
for (const c of CATS) if (escribirSiCambia(rutaCat(c.cat, c.lang) + "index.html", paginaCategoria(c.cat, c.lang))) cambiadas.add(SITIO + rutaCat(c.cat, c.lang));
{
  const dirCat = path.join(RAIZ, "categoria");
  if (fs.existsSync(dirCat)) for (const d of fs.readdirSync(dirCat)) {
    if (!CATS.some(c => c.cat === d)) { fs.rmSync(path.join(dirCat, d), { recursive: true }); console.log("borrada categoria/" + d); continue; }
    if (!hayCat(d, "en") && fs.existsSync(path.join(dirCat, d, "en"))) { fs.rmSync(path.join(dirCat, d, "en"), { recursive: true }); console.log("borrada categoria/" + d + "/en"); }
  }
}
// Fichas fusionadas en otra (alias): su dirección vieja redirige a la página nueva.
for (const [viejo, a] of Object.entries(D.alias || {})){
  const destino = vista(porId(a.id), a.idioma || porId(a.id).idioma);
  const url = urlLibro(destino);
  escribirSiCambia(`libro/${viejo}/index.html`, `<!doctype html>
<html lang="${destino.idioma}">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<title>${esc(destino.titulo)} | Proyecto Fénix</title>
<link rel="canonical" href="${url}">
<meta http-equiv="refresh" content="0; url=${url}">
</head>
<body><p><a href="${url}">${esc(destino.titulo)}</a></p></body>
</html>
`);
}
// Libros que salieron del catálogo: se borra su página.
const ids = new Set([...D.libros.map(l => l.id), ...Object.keys(D.alias || {})]);
const dirLibro = path.join(RAIZ, "libro");
for (const d of fs.readdirSync(dirLibro)) if (!ids.has(d)) { fs.rmSync(path.join(dirLibro, d), { recursive: true }); console.log("borrada libro/" + d); }

// ---------- JSON-LD de la portada ----------
const ldInicio = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": SITIO + "#sitio",
      url: SITIO,
      name: "Proyecto Fénix",
      description: "Novelas, teatro, poesía, ensayo y clásicos de todas las épocas, escogidos uno a uno y gratis en EPUB y PDF, con por qué leerlo, citas y valoración moral. Sin publicidad ni registro.",
      inLanguage: ["es", "en"],
      author: { "@type": "Person", name: "Tomás Alcalde", url: "https://talcaldeg.github.io/" }
    },
    {
      "@type": "CollectionPage",
      "@id": SITIO + "#catalogo",
      url: SITIO,
      name: "Proyecto Fénix · Buenos libros, gratis y escogidos",
      isPartOf: { "@id": SITIO + "#sitio" },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: D.libros.length,
        itemListElement: editorialPrimero(D.libros).map((l, i) => ({ "@type": "ListItem", position: i + 1, url: urlLibro(l), name: l.titulo }))
      }
    }
  ]
};
const bloque = `<!-- JSONLD:inicio - lo genera herramientas/gen_estaticos.js desde datos.js; no editar a mano -->
<script type="application/ld+json">
${JSON.stringify(ldInicio).replace(/</g, "\\u003c")}
</script>
<!-- JSONLD:fin -->`;
// Catálogo en HTML plano dentro de <noscript>: los rastreadores que no ejecutan JavaScript (los de IA)
// y Google en su primera pasada ven así un enlace a cada libro desde la portada. El visitante no lo ve.
const catalogo = `<!-- CATALOGO:inicio - lo genera herramientas/gen_estaticos.js desde datos.js; no editar a mano -->
  <noscript><nav aria-label="Catálogo"><h2>Catálogo</h2><ul>
${CATS.map(c => `    <li><a href="${rutaCat(c.cat, c.lang)}">${esc(TX[c.lang].cat[c.cat])}</a>${c.lang === "en" ? " (English)" : ""}</li>`).join("\n")}
${PAGINAS.map(l => `    <li><a href="${(l._ruta || "libro/" + l.id + "/")}">${esc(l.titulo)}</a> - ${esc(l.autor)}</li>`).join("\n")}
  </ul></nav></noscript>
  <!-- CATALOGO:fin -->`;
const conCatalogo = INDEX.includes("<!-- CATALOGO:inicio")
  ? INDEX.replace(/<!-- CATALOGO:inicio[\s\S]*?<!-- CATALOGO:fin -->/, catalogo)
  : INDEX.replace("<main>\n", `<main>\n  ${catalogo}\n`);
if (!conCatalogo.includes("<!-- CATALOGO:inicio")) throw new Error("index.html no tiene <main> para el catálogo");
// Pie de la portada: enlaces visibles a las secciones (el catálogo de arriba va en <noscript> y Google, que
// ejecuta JavaScript, puede no contarlo). Una línea por idioma; la portada muestra la del idioma activo.
const lineaSecciones = lang => `<ul class="sec-${lang}">${CATS.filter(c => c.lang === lang).map(c => `<li><a href="${rutaCat(c.cat, lang)}">${esc(TX[lang].cat[c.cat])}</a></li>`).join("")}</ul>`;
const secciones = `<!-- SECCIONES:inicio - lo genera herramientas/gen_estaticos.js desde datos.js; no editar a mano -->
  <style>html[lang="en"] .sec-es, html:not([lang="en"]) .sec-en{display:none}</style>
  ${lineaSecciones("es")}${lineaSecciones("en")}
  <!-- SECCIONES:fin -->`;
if (!/<!-- SECCIONES:inicio[\s\S]*?<!-- SECCIONES:fin -->/.test(conCatalogo)) throw new Error("index.html no tiene las marcas SECCIONES:inicio y SECCIONES:fin en el pie");
const conSecciones = conCatalogo.replace(/<!-- SECCIONES:inicio[\s\S]*?<!-- SECCIONES:fin -->/, secciones);
const conJsonld = conSecciones.replace(/<!-- JSONLD:inicio[\s\S]*?<!-- JSONLD:fin -->/, bloque);
if (conJsonld === conSecciones && !INDEX.includes("<!-- JSONLD:inicio")) throw new Error("index.html no tiene las marcas JSONLD:inicio y JSONLD:fin");
// Nombres con huella de cada EPUB (nombreDescarga), para el botón de descarga de la portada.
const epubs = [...new Set(JSON.stringify(D).match(/libros\/[^"]+\.epub/g) || [])].filter(u => fs.existsSync(path.join(RAIZ, u))).sort();
// Novedades (2-dic-2026, como «Recién agregado» de Netflix): fecha en que cada libro llegó a cada sitio, sacada de
// git para que nadie tenga que anotarla. ES y EN por separado: la versión en otro idioma de una ficha vieja es
// novedad en ese sitio desde el día en que se subió su EPUB. Lo que aún no está en git (el libro que se publica
// ahora) lleva la fecha de hoy. La portada pinta la fila «Novedades» y la cinta «Nuevo» con esto.
function fechasDeAlta(){
  const git = args => require("child_process").execFileSync("git", args, { cwd: RAIZ, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });
  const idFecha = {}, archFecha = {};
  let f = null;
  try {
    for (const ln of git(["log", "--reverse", "--format=@@@%cs", "-p", "-U0", "--", "datos.js"]).split("\n")) {
      if (ln.startsWith("@@@")) { f = ln.slice(3); continue; }
      const m = ln.match(/^\+\s*"?id"?\s*:\s*"([^"]+)"/);
      if (m && !idFecha[m[1]]) idFecha[m[1]] = f;
    }
    // Sigue los renombres: un EPUB rebautizado conserva la fecha del nombre viejo.
    for (const ln of git(["log", "--reverse", "-M", "--diff-filter=AR", "--format=@@@%cs", "--name-status", "--", "libros"]).split("\n")) {
      if (ln.startsWith("@@@")) { f = ln.slice(3); continue; }
      const p = ln.split("\t");
      if (p[0] === "A" && !archFecha[p[1]]) archFecha[p[1]] = f;
      if (p[0] && p[0][0] === "R" && !archFecha[p[2]]) archFecha[p[2]] = archFecha[p[1]] || f;
    }
  } catch (e) { console.warn("Novedades: sin historial de git, la portada no muestra la fila (" + e.message.split("\n")[0] + ")"); return {}; }
  const hoy = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Santiago" });
  const res = { es: {}, en: {} };
  for (const l of D.libros) for (const lang of ["es", "en"]) {
    const v = l.idioma === lang ? l : (l.versiones || {})[lang];
    if (!v) continue;
    let fecha = [l.id, ...(l.alias || [])].map(i => idFecha[i]).filter(Boolean).sort()[0] || hoy;
    const epub = Object.values(v.archivos || {}).find(u => /\.epub$/.test(u));
    if (l.idioma !== lang && epub) fecha = archFecha[epub] || hoy;
    res[lang][l.id] = fecha;
  }
  return res;
}
// Campaña: la banda del inicio (#campana) toma fecha, enlace e ids de las constantes de arriba; la ficha de
// index.html lee de esa banda si el libro va en la preventa, y deja de avisar cuando la banda se quita.
const reBanda = /(<div class="caja banda campana" id="campana")[^>]*>([\s\S]*?<a class="btn prim" href=")[^"]*(")/;
if (!reBanda.test(conJsonld)) throw new Error("index.html no tiene la banda #campana con su botón");
// La portada en español ya muestra sus cifras mientras llega el catálogo interactivo.
const inicioEs = D.libros.map(l => vista(l, "es")).filter(l => visibleEn(l, "es"));
const citasEs = inicioEs.reduce((n, l) => n + (l.idioma === "es" ? (l.citas || []).length : 0), 0);
const miles = n => String(n).replace(/\B(?=(\d{3})+$)/g, ".");  // igual que miles() de index.html
const indexNuevo = conJsonld.replace(reBanda, `$1 data-hasta="${CAMPANA_HASTA}" data-libros="${CAMPANA_LIBROS.join(",")}">$2${CAMPANA_URL}$3`)
  .replace(/<b id="cLibros">[\d.]*<\/b>/, `<b id="cLibros">${miles(inicioEs.length)}</b>`)
  .replace(/<b id="cCitas">[\d.]*<\/b>/, `<b id="cCitas">${miles(citasEs)}</b>`);
if (escribirSiCambia("index.html", indexNuevo)) cambiadas.add(SITIO);

// Los comentarios ya no se imprimen ni se copian a comentarios/<id>.json (viven en la Google Sheet): se borra lo viejo.
if (fs.existsSync(path.join(RAIZ, "comentarios"))) fs.rmSync(path.join(RAIZ, "comentarios"), { recursive: true, force: true });

// ---------- lector/catalogo.json ----------
// Lo que el lector (lector/) puede bajar de Fénix: cada EPUB propio, en su idioma, con la huella SHA-256
// del archivo. Cuando un libro se rearma cambia la huella y el lector baja la versión nueva solo,
// conservando la página, los marcadores y las notas del lector.
{
  const portadaMedio = src => {
    if (!src || src.startsWith("http")) return "";
    const medio = src.replace(/^img\/portadas\//, "img/portadas/medio/");
    return medio !== src && fs.existsSync(path.join(RAIZ, medio)) ? medio : src;
  };
  const libros = editorialPrimero(PAGINAS.filter(l => (l.archivos || {}).epub && fs.existsSync(path.join(RAIZ, l.archivos.epub))))
    .map(l => ({ id: l.id, idioma: l.idioma, titulo: l.titulo, autor: l.autor, epub: l.archivos.epub,
      bytes: fs.statSync(path.join(RAIZ, l.archivos.epub)).size, sha: huellas.sha256(l.archivos.epub), portada: portadaMedio(l.imagen && l.imagen.src) }));
  escribirSiCambia("lector/catalogo.json", JSON.stringify({ formato: 1, libros }, null, 1) + "\n");
}

// ---------- datos-lista.js y fichas/ ----------
// datos.js (3,3 MB) sigue siendo lo único que se edita a mano. index.html carga datos-lista.js, con lo que piden la
// lista, la búsqueda y la portada (~1/4 del peso); los textos largos van aparte y se piden al usarlos:
// fichas/<id>.json al abrir la ficha (con la primera oración del resumen de sus parecidos, en `de`), y
// fichas/_citas.json para la sección Citas.
{
  const fresco = (() => { const w = {}; new Function("window", leer("datos.js"))(w); return w.FENIX; })();
  const LARGOS = ["resumen", "porque", "fuente", "citas", "editorial"];
  const IMAGEN_LARGA = ["credito", "url", "aviso"];
  // Separa una ficha (o una versión) en lo liviano y lo largo.
  const partir = f => {
    const liviano = { ...f }, largo = {};
    for (const k of LARGOS) if (k in f) { largo[k] = f[k]; delete liviano[k]; }
    // Un campo vacío en una versión («editorial»: null en la inglesa de One with Jesus) tapa el de la ficha
    // (enIdioma): se deja vacío también acá, si no, la marca de la ficha en español pasaba a la versión.
    if ("citas" in f) liviano.nCitas = (f.citas || []).length;
    if ("editorial" in f) liviano.editorial = f.editorial ? 1 : f.editorial;
    if (f.imagen) {
      liviano.imagen = { src: f.imagen.src };
      const img = {}; for (const k of IMAGEN_LARGA) if (k in f.imagen) img[k] = f.imagen[k];
      if (Object.keys(img).length) largo.imagen = img;
    }
    return { liviano, largo };
  };
  const enLengua = (l, lg) => { const v = (l.versiones || {})[lg]; return v && l.idioma !== lg ? { ...l, ...v } : l; };
  const primeraOracion = r => (r.match(/^.+?\.(?=\s|$)/) || [r])[0];
  const porIdFresco = new Map(fresco.libros.map(l => [l.id, l]));
  const resolver = id => porIdFresco.get(((fresco.alias || {})[id] || {}).id || id);
  const fichas = {}, citasEd = {};
  const libros = fresco.libros.map(l => {
    const { liviano, largo } = partir(l);
    const versiones = {};
    for (const [lg, v] of Object.entries(l.versiones || {})) {
      const p = partir(v); versiones[lg] = p.liviano;
      if (Object.keys(p.largo).length) (largo.versiones = largo.versiones || {})[lg] = p.largo;
    }
    if (l.versiones) liviano.versiones = versiones;
    const de = {};
    for (const pid of new Set([...(l.parecidos || []), ...Object.values(l.versiones || {}).flatMap(v => v.parecidos || [])])) {
      const p = resolver(pid); if (!p) continue;
      const d = {};
      for (const lg of ["es", "en"]) { const r = enLengua(p, lg).resumen; const t = r && (r[lg] || r.es); if (t) d[lg] = primeraOracion(t); }
      de[p.id] = d;
    }
    if (Object.keys(de).length) largo.de = de;
    fichas[l.id] = largo;
    // Citas de la editorial: de la ficha y de cada versión.
    const conEd = [l, ...Object.values(l.versiones || {})].some(f => f.editorial);
    if (conEd) {
      const tomar = k => { const o = {}; if (l[k]) o[k] = l[k]; for (const [lg, v] of Object.entries(l.versiones || {})) if (v[k]) ((o.versiones = o.versiones || {})[lg] = {})[k] = v[k]; return o; };
      const c = tomar("citas");
      if (Object.keys(c).length) citasEd[l.id] = c;
    }
    return liviano;
  });
  // Una entrada por libro, en el mismo archivo y orden que la lista. Para el EPUB habitual
  // basta enviar la huella. Las rutas especiales y las demás versiones viajan completas.
  const altas = fechasDeAlta(), descargas = new Map(epubs.map(u => [u, nombreDescarga(u)]));
  const extras = libros.map(({ id }) => {
    const ruta = "libros/" + id + ".epub", nombre = descargas.get(ruta);
    const huella = nombre && nombre.slice(-11, -5);
    const normal = nombre && nombre === id + "-" + huella + ".epub";
    if (normal) descargas.delete(ruta);
    return [altas.es?.[id], altas.en?.[id], normal ? huella : null];
  });
  // «Libros que buscamos»: solo lo que falta; lo ya publicado sale acá, en cada publicación.
  const { pendientes: buscados } = require("./buscados.js").revisarBuscados(fresco);
  escribirSiCambia("datos-lista.js", `// Generado por herramientas/gen_estaticos.js desde datos.js. No editar a mano.
window.FENIX = ${JSON.stringify({ ...fresco, buscados, libros })};
window.DESCARGAS = ${JSON.stringify(Object.fromEntries(descargas))};
window.AGREGADOS = { es: {}, en: {} };
${JSON.stringify(extras)}.forEach(([es, en, huella], i) => {
  const { id } = window.FENIX.libros[i];
  if (es) window.AGREGADOS.es[id] = es;
  if (en) window.AGREGADOS.en[id] = en;
  if (huella) window.DESCARGAS["libros/" + id + ".epub"] = id + "-" + huella + ".epub";
});
`);
  for (const [id, f] of Object.entries(fichas)) escribirSiCambia(`fichas/${id}.json`, JSON.stringify(f) + "\n");
  escribirSiCambia("fichas/_citas.json", JSON.stringify(citasEd) + "\n");
  for (const f of fs.readdirSync(path.join(RAIZ, "fichas")))
    if (!f.startsWith("_") && !fichas[f.replace(/\.json$/, "")]) { fs.rmSync(path.join(RAIZ, "fichas", f)); console.log("borrada fichas/" + f); }
}

// ---------- sw.js ----------
// La VERSION sale de index.html, datos.js, img/ y lector/: si cambian, el navegador instala el service worker
// nuevo y este borra la caché vieja, así la app instalada no se queda con el catálogo anterior.
// img/ entra porque una imagen rehecha con el mismo nombre (la miniatura de El principito) seguía
// saliendo de la caché vieja: el service worker sirve las imágenes guardadas primero.
{
  const sha = require("crypto").createHash("sha1").update(indexNuevo).update(leer("datos.js")).update(leer("datos-lista.js"));
  const imagenes = dir => fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1)
    .flatMap(d => d.isDirectory() ? imagenes(path.join(dir, d.name)) : [path.join(dir, d.name)]);
  // lector/ entra porque el service worker lo guarda al instalarse (el lector abre sin señal).
  for (const f of [...imagenes(path.join(RAIZ, "img")), ...imagenes(path.join(RAIZ, "lector"))]) { const r = path.relative(RAIZ, f).replace(/\\/g, "/"); sha.update(r).update(huellas.sha1(r)); }
  huellas.guardar();
  const huella = sha.digest("hex").slice(0, 10);
  // Un choque de rebase en la VERSION (dos sesiones a la vez) quedó con sus marcas en main y cada
  // publicación lo arrastraba: como la línea se reescribe igual, se queda la primera y se botan las marcas.
  const sw = leer("sw.js").replace(/\r\n/g, "\n")
    .replace(/^<{7} [^\n]*\n(const VERSION = [^\n]*\n)={7}\n(?:const VERSION = [^\n]*\n)>{7} [^\n]*\n/m, "$1");
  if (/^(<{7} |>{7} )/m.test(sw)) throw new Error("sw.js tiene marcas de choque de git fuera de la VERSION: resolverlas a mano.");
  if (!/const VERSION = "fenix-[^"]*";/.test(sw)) throw new Error('sw.js no tiene const VERSION = "fenix-...";');
  escribirSiCambia("sw.js", sw.replace(/const VERSION = "fenix-[^"]*";/, `const VERSION = "fenix-${huella}";`));
}

// ---------- sitemap.xml ----------
const hoy = new Date().toISOString().slice(0, 10);
const previo = fs.existsSync(path.join(RAIZ, "sitemap.xml")) ? leer("sitemap.xml") : "";
const lastmodPrevio = {};
for (const m of previo.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)) lastmodPrevio[m[1]] = m[2];
// Las muestras no van: llevan noindex (ver paginaMuestra). Las secciones y los capítulos de Leer en línea sí.
const urls = [SITIO, SITIO + "dona/", SITIO + "dona/en/", SITIO + urlApp("es", ""), SITIO + urlApp("en", ""), ...CATS.map(c => SITIO + rutaCat(c.cat, c.lang)), ...PAGINAS.map(urlLibro), ...conLeer];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url>
    <loc>${u}</loc>
    <lastmod>${cambiadas.has(u) || !lastmodPrevio[u] ? hoy : lastmodPrevio[u]}</lastmod>
  </url>`).join("\n")}
</urlset>
`;
escribirSiCambia("sitemap.xml", sitemap);

// ---------- llms.txt ----------
const ORDEN = ["lectura", "novela", "teatro", "poesia", "ensayo"];
const linea = l => `- [${l.titulo} - ${l.autor} (${l.anio})](${urlLibro(l)}) - ${primeraOracion(l.resumen[l.idioma] || l.resumen.es)}${Object.keys(l.archivos || {}).length ? " Descarga gratuita en " + Object.keys(l.archivos).map(f => f.toUpperCase()).join(" y ") + "." : (l.externos || []).length ? " Se lee gratis en el sitio del titular." : " Protegido por derechos de autor: se enlaza a donde comprarlo."}`;
const llms = `# Proyecto Fénix

> Biblioteca digital gratuita, en español e inglés: novelas, teatro, poesía, ensayo y clásicos de todas las épocas, escogidos uno a uno, para descargar en EPUB y PDF o leer en línea, cada uno con por qué leerlo, resumen, citas, libros parecidos y la valoración moral de delibris.org. Sin publicidad ni registro.

Fénix existe para que los buenos libros no se pierdan: los busca, revisa sus derechos y, si se puede, los publica en ediciones que se leen bien en el celular.

Algunos libros son ediciones propias de Proyecto Fénix (traducción, revisión o edición digital); su página dice qué se hizo.

Solo se alojan obras de dominio público o con permiso de difusión; las protegidas se enlazan a donde se pueden leer en línea o comprar. Cada libro tiene su propia página, en el idioma del libro.

${ORDEN.map(c => { const xs = PAGINAS.filter(l => l.categoria === c); return xs.length ? `## ${TX.es.cat[c]}\n\n${xs.map(linea).join("\n")}\n` : ""; }).filter(Boolean).join("\n")}
## Sitio

- [Portada y buscador del catálogo](${SITIO}) - biblioteca completa con filtros por categoría y formato, ediciones propias de la Editorial Fénix, una cita del día, oraciones, formularios para proponer un libro o avisar un error, una invitación a ser editor de un libro (#editores) y la lista de libros que Fénix busca, para prepararlos con un agente de IA (#encuadernadores).
- [Instrucciones para el agente de IA que prepara un libro para Fénix](https://raw.githubusercontent.com/talcaldeg/fenix/main/editorial/ENCUADERNAR.md) - derechos, criterio moral, vía más barata (Gutenberg, texto limpio, escaneo o traducción) y formato del paquete de entrega.
- [Lector Fénix, la app gratuita para leer los libros en Android, iPhone o computador](${SITIO}${urlApp("es", "")}) - por páginas y sin conexión, con marcadores y notas.
- [Mapa del sitio](${SITIO}sitemap.xml)
`;
escribirSiCambia("llms.txt", llms);

console.log(`${D.libros.length} libros; páginas cambiadas: ${cambiadas.size}`);
