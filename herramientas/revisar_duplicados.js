// Revisa que datos.js no tenga el mismo libro en dos fichas.
//
// Regla de Fénix: una obra es una sola ficha. Si hay varias versiones (otra traducción, otro
// idioma, otra edición), van dentro de la misma ficha, en `versiones` (ver la cabecera de
// datos.js), no como fichas aparte. Se corre antes de subir cualquier libro y lo corre también
// gen_estaticos.js, que se detiene si encuentra un posible duplicado.
//
// Señales de que dos fichas son la misma obra:
//   - mismo id, mismo archivo alojado en libros/ o la misma ficha de Delibris;
//   - mismo autor (Platón = Plato) y título parecido, aunque esté en otro idioma
//     («Confesiones» = «The Confessions of St. Augustine»), o la misma portada.
// Dos obras distintas que el revisor confunde (las dos «Apología de Sócrates», de Platón y de
// Jenofonte) se declaran en `FENIX.distintos` con el porqué.
//
// Uso (desde la carpeta fenix):  node herramientas/revisar_duplicados.js
"use strict";

const PALABRAS_VACIAS = new Set(("el la los las lo un una unos unas de del al y e o u en a con por para sin su sus " +
  "the of and or an in on to with for by his her its st san santa santo beato beata fray hermano sor mons " +
  "trad trans ed sj osb ocd op").split(" "));

const plegar = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const palabras = s => plegar(s).replace(/\([^)]*\)/g, " ").replace(/[^a-z0-9]+/g, " ").split(" ")
  .filter(w => w.length >= 3 && !PALABRAS_VACIAS.has(w));
// Raíz corta para comparar entre idiomas: imitación/imitation, confesiones/confessions, apología/apology.
const raices = s => new Set(palabras(s).map(w => w.slice(0, 4)));

function distancia(a, b){
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
// Mismo autor si comparten un nombre (con una letra de diferencia: Platón/Plato, Agustín/Augustine no).
// El nombre de pila suelto no basta: «Antonio X» y «Antonio Y» daban falsos duplicados (10-dic-2026).
// Se compara el apellido (última palabra) de cada persona del autor: un segundo nombre (Manuel/Manuela)
// o un nombre de pila que es apellido de otro (James J. Walsh / M. R. James) daban falsos duplicados
// (11-dic-2026). Quien firma con una sola palabra (Platón) se busca en todo el nombre del otro; las
// iniciales cuentan como palabra (M. R. James no es «James»). «Fernández y González» es un solo apellido.
// Se recuerda por texto: la revisión compara todos los pares de fichas (6 millones) y tomaba 46 s.
const personasDe = new Map();
const personas = s => personasDe.get(s) || personasDe.set(s, sacarPersonas(s)).get(s);
function sacarPersonas(s){
  const trozos = String(s || "").replace(/\([^)]*\)/g, " ").split(/,|;|&|\s+(?:y|and|e|et)\s+/i)
    .map(p => p.trim()).filter(Boolean);
  const unidas = [];
  for (const t of trozos){
    if (unidas.length && !/\s/.test(t)) unidas[unidas.length - 1] += " " + t; else unidas.push(t);
  }
  return unidas.map(t => ({ sola: !/\s/.test(t), ws: palabras(t).filter(w => w.length >= 4) })).filter(p => p.ws.length);
}
function mismoAutor(a, b){
  const igual = (x, y) => x === y || (Math.min(x.length, y.length) >= 5 && distancia(x, y) <= 1);
  const apellido = p => p.ws[p.ws.length - 1];
  return personas(a).some(pa => personas(b).some(pb =>
    (pa.sola || pb.sola)
      ? pa.ws.some(x => pb.ws.some(y => igual(x, y)))
      : igual(apellido(pa), apellido(pb))));
}
function parecidoTitulo(a, b){
  const ra = raices(a), rb = raices(b);
  if (!ra.size || !rb.size) return 0;
  let comunes = 0; for (const r of ra) if (rb.has(r)) comunes++;
  return comunes / Math.min(ra.size, rb.size);
}
// En el mismo idioma, el título de la misma obra no cambia de palabras: una forma contiene a la otra
// («Confesiones» / «Las confesiones de san Agustín»). Compartir una palabra no basta: el lote del
// 21-dic-2026 marcó 70 obras distintas del mismo autor («Carta a Heródoto» / «Carta a Meneceo»,
// «Edipo en Colono» / «Edipo rey», «La casa vieja» / «La vieja lápida»). Entre idiomas sigue la mitad
// de raíces comunes, porque la traducción cambia palabras («Imitación de Cristo» / «Imitation of Christ»).
function tituloCalza(a, b, mismoIdioma){
  if (!mismoIdioma) return parecidoTitulo(a, b) >= 0.5;
  // Palabra entera (sin plural), no la raíz de cuatro letras: «príncipes» / «princesita», «Cristo» /
  // «Cristiana», «entretenida» / «entremeses» compartían raíz.
  const enteras = s => new Set(palabras(s).map(w => w.replace(/(es|s)$/, "")));
  const ra = enteras(a), rb = enteras(b);
  if (!ra.size || !rb.size) return false;
  const [corto, largo] = ra.size <= rb.size ? [ra, rb] : [rb, ra];
  for (const r of corto) if (!largo.has(r)) return false;
  return true;
}

// Todas las formas de una ficha: la principal y cada versión (título, autor, archivos, portada).
function formas(l){
  const vs = [{ idioma: l.idioma, titulo: l.titulo, autor: l.autor, archivos: l.archivos, imagen: l.imagen }];
  for (const [idioma, v] of Object.entries(l.versiones || {}))
    vs.push({ idioma, titulo: v.titulo || l.titulo, autor: v.autor || l.autor, archivos: v.archivos || {}, imagen: v.imagen || l.imagen });
  return vs;
}

// El cuadro de la portada es una imagen (pintura, grabado, lámina, foto), nunca la tapa, la página de título
// ni un recorte impreso de la obra: portadas.py ya escribe título y autor, y el texto sale dos veces y cortado
// (él, 26-dic-2026, «Diario de Eva»; había 476 así). Se reconoce por el crédito. La misma regla está en
// revisar_entrega.py (TAPA): se cambian juntas.
const TAPA = /^\W*(?:detalle de la |detalle del |recortes? (?:de|del|de la) |facsímil de la |reproducción de la |falsa )?(?:portada|portadilla|anteportadilla|cubierta|sobrecubierta|contratapa|tapas?|encuadernación|forro|carátula|cabecera|encabezado|encabezamiento|apertura|comienzo|inicio|primer folio|primera (?:página|hoja|plana|cara)|página|facsímil|manuscrito|impreso|rótulo|fragmento de la página|tipografía|diseño tipográfico|recortes?|título|texto|incipit|montaje)(?![a-záéíóúñ])|cubierta (?:tipográfica|original)|portada (?:original|tipográfica|impresa)|página de título/i;

function revisarDuplicados(D){
  const problemas = [];
  const libros = D.libros;
  const distintos = new Set((D.distintos || []).map(d => [d.ids[0], d.ids[1]].sort().join("|")));
  const declaradoDistinto = (a, b) => distintos.has([a, b].sort().join("|"));

  // Ids y alias
  const ids = new Map();
  for (const l of libros){ if (ids.has(l.id)) problemas.push(`id repetido: ${l.id}`); ids.set(l.id, l); }
  for (const [viejo, destino] of Object.entries(D.alias || {})){
    if (ids.has(viejo)) problemas.push(`el alias ${viejo} es también el id de una ficha`);
    const l = ids.get(destino.id);
    if (!l) problemas.push(`el alias ${viejo} apunta a una ficha que no existe: ${destino.id}`);
    else if (destino.idioma && destino.idioma !== l.idioma && !(l.versiones || {})[destino.idioma]) problemas.push(`el alias ${viejo} apunta a una versión en «${destino.idioma}» que ${destino.id} no tiene`);
  }
  // Versiones: cada idioma una sola vez y nunca el de la ficha principal.
  for (const l of libros) for (const idioma of Object.keys(l.versiones || {}))
    if (idioma === l.idioma) problemas.push(`${l.id}: la versión «${idioma}» repite el idioma de la ficha; dos ediciones en el mismo idioma van como archivos o enlaces de la misma versión`);

  // Archivo alojado en dos fichas
  const archivos = new Map();
  for (const l of libros) for (const f of formas(l)) for (const ruta of Object.values(f.archivos || {})){
    if (archivos.has(ruta) && archivos.get(ruta) !== l.id) problemas.push(`el archivo ${ruta} está en ${archivos.get(ruta)} y en ${l.id}`);
    archivos.set(ruta, l.id);
  }

  // Un cuadro de Commons sí puede repetirse entre fichas (él, 10-dic-2026, lote de encuadernadores:
  // «no te preocupes por repetir portadas»); lo que no se comparte es el archivo de portada, que
  // pisaría la de otra ficha. Las versiones de una misma ficha sí lo comparten.
  const cuadros = new Map();
  for (const l of libros) for (const f of formas(l)){
    if (!f.imagen) continue;
    const cred = f.imagen.credito && (f.imagen.credito.es || f.imagen.credito);
    if (!/^https?:/.test(f.imagen.src) && typeof cred === "string" && TAPA.test(cred)) problemas.push(`${l.id}: el cuadro de la portada es una tapa o página impresa («${cred.slice(0, 80)}»); va una pintura, grabado, lámina o foto sin texto`);
    const claves = [["la portada", f.imagen.src]];
    for (const [que, k] of claves){
      if (!k || /^https?:/.test(k) && que !== "la portada") continue;
      const clave = que + "|" + k, otro = cuadros.get(clave);
      if (otro && otro.id !== l.id) problemas.push(`cuadro repetido: ${otro.id} [${otro.idioma}] y ${l.id} [${f.idioma}] tienen ${que} (${f.imagen.credito ? f.imagen.credito.es : k}). Cada obra lleva su propio archivo de portada`);
      else if (!otro) cuadros.set(clave, { id: l.id, idioma: f.idioma });
    }
  }

  // Pares de fichas que parecen la misma obra
  for (let i = 0; i < libros.length; i++) for (let j = i + 1; j < libros.length; j++){
    const a = libros[i], b = libros[j];
    if (declaradoDistinto(a.id, b.id)) continue;
    const motivos = [];
    if (a.delibris && b.delibris && a.delibris.url.replace(/^https?:\/\/(www\.)?/, "") === b.delibris.url.replace(/^https?:\/\/(www\.)?/, "")) motivos.push("la misma ficha de Delibris");
    for (const fa of formas(a)) for (const fb of formas(b)){
      if (!mismoAutor(fa.autor, fb.autor)) continue;
      if (tituloCalza(fa.titulo, fb.titulo, fa.idioma === fb.idioma)) motivos.push(`mismo autor y título parecido («${fa.titulo}» / «${fb.titulo}»)`);
      else if (fa.imagen && fb.imagen && fa.imagen.src === fb.imagen.src) motivos.push("mismo autor y la misma portada");
    }
    if (motivos.length) problemas.push(`posible duplicado: ${a.id} [${a.idioma}] y ${b.id} [${b.idioma}]: ${[...new Set(motivos)].join("; ")}. Si es la misma obra, fusionarlas en una ficha con «versiones»; si son obras distintas, declararlo en FENIX.distintos`);
  }
  return problemas;
}

// Una obra contiene a otra (Martín Fierro con «El gaucho» y «La vuelta»; unas «Poesías completas» y
// un libro suelto de ellas): mismo autor y el título corto de una aparece en el título de la otra, o
// en su resumen junto a una palabra que diga que la reúne.
const REUNE = /\b(reune|reunen|incluye|incluyen|contiene|contienen|recoge|recogen|comprende|integra|partes|tomos|completas|completos|includes|contains|collects|complete|parts|volumes)\b/;
const tituloCorto = t => plegar(String(t || "").split(/[:(\[]/)[0]).replace(/^(el|la|los|las|lo|un|una|the|a|an) /, "").replace(/[^a-z0-9]+/g, " ").trim();
// Título de recopilación («Poesías completas», «Obras escogidas», «Antología»): contiene a cualquier
// otra obra suelta del mismo autor aunque su resumen no la nombre.
const RECOPILACION = /\b(completas|completos|escogidas|selectas|antologia|obras|collected|complete|selected|works|anthology)\b/;
// La recopilación exige el mismo autor escrito igual: por apellido, «Juana Inés de la Cruz» calzaba
// con san Juan de la Cruz y Ramón de la Cruz (11-dic-2026).
function contiene(l, titulo, autor){
  if (plegar(l.autor).trim() === plegar(autor).trim() && RECOPILACION.test(tituloCorto(l.titulo))
      && !RECOPILACION.test(tituloCorto(titulo))) return true;
  const t = tituloCorto(titulo);
  if (palabras(t).length < 2 && t.length < 10) return false;  // «Rimas», «Poemas»: demasiado corto para decidir
  if (tituloCorto(l.titulo) !== t && (" " + tituloCorto(l.titulo) + " ").includes(" " + t + " ")) return true;
  // Solo el resumen: la fuente nombra ediciones de obras completas («... Viaje al Parnaso») y marcaba
  // obras que no se contienen (El trato de Argel, 11-dic-2026).
  const r = l.resumen || {}, txt = plegar([r.es, r.en].join(" ")).replace(/[^a-z0-9]+/g, " ");
  return (" " + txt + " ").includes(" " + t + " ") && REUNE.test(txt);
}

// Una ficha nueva (el ficha.json de un paquete) contra todo datos.js, antes de armar su EPUB y su PDF
// (lote 11-dic-2026: los duplicados se descubrían con el lote entero armado). Devuelve los problemas.
function revisarFicha(D, f){
  const problemas = [];
  const distintos = new Set((D.distintos || []).map(d => [d.ids[0], d.ids[1]].sort().join("|")));
  for (const l of D.libros){
    if (l.id === f.id || l.id === f.versionDe || distintos.has([l.id, f.id].sort().join("|"))) continue;
    const motivos = [];
    if (f.delibris && l.delibris && sinWww(f.delibris.url) === sinWww(l.delibris.url)) motivos.push("la misma ficha de Delibris");
    for (const fb of formas(l)){
      if (!mismoAutor(f.autor, fb.autor)) continue;
      if (tituloCalza(f.titulo, fb.titulo, (f.idioma || "es") === fb.idioma)) motivos.push(`mismo autor y título parecido («${f.titulo}» / «${fb.titulo}»)`);
      else if (contiene(l, f.titulo, f.autor) || contiene(f, fb.titulo, fb.autor)) motivos.push(`una obra contiene a la otra («${f.titulo}» / «${fb.titulo}»)`);
    }
    if (motivos.length) problemas.push(`posible duplicado de ${l.id}: ${[...new Set(motivos)].join("; ")}. Si es la misma obra, va como versión o no entra; si son distintas, declararlo en FENIX.distintos`);
  }
  return problemas;
}
const sinWww = u => String(u || "").replace(/^https?:\/\/(www\.)?/, "");

module.exports = { revisarDuplicados, revisarFicha, formas, mismoAutor, palabras };

if (require.main === module && process.argv.includes("--ficha")){
  // node herramientas/revisar_duplicados.js --ficha <ficha.json>  →  JSON con la lista de problemas
  const fs = require("fs"), path = require("path");
  global.window = {};
  eval(fs.readFileSync(path.join(__dirname, "..", "datos.js"), "utf8"));
  const f = JSON.parse(fs.readFileSync(process.argv[process.argv.indexOf("--ficha") + 1], "utf8"));
  console.log(JSON.stringify(revisarFicha(window.FENIX, f)));
} else if (require.main === module){
  const fs = require("fs"), path = require("path");
  global.window = {};
  eval(fs.readFileSync(path.join(__dirname, "..", "datos.js"), "utf8"));
  const problemas = revisarDuplicados(window.FENIX);
  if (problemas.length){ console.log(problemas.map(p => "- " + p).join("\n")); process.exit(1); }
  console.log(`${window.FENIX.libros.length} fichas, sin duplicados.`);
}
