// «Libros que buscamos» (vista Colaborar) siempre al día: qué obras de `buscados` (datos.js) faltan todavía.
//
// Una obra deja de buscarse en un idioma cuando Fénix ya la tiene en ese idioma. Comparar solo el título no
// basta: «Canción de Navidad» se siguió pidiendo con «El cántico de Navidad» publicado (él, 26-dic-2026).
// Se da por publicada si, en ese idioma, hay una ficha (o versión):
//   - de la obra con la misma ficha de Delibris, en cualquiera de sus idiomas; o
//   - del mismo autor y con el mismo título, sin artículo ni subtítulo.
// gen_estaticos.js saca esas de datos-lista.js en cada publicación. Lo que solo se parece (mismo autor y mitad
// de las palabras) no se decide solo: sesion.py publicar se detiene hasta que se saque de `buscados` o se
// anote el id en `otras` de esa línea (obra distinta).
//
// Uso (desde la carpeta fenix):  node herramientas/buscados.js     sale con 1 si hay parecidos por decidir
"use strict";
const { formas, mismoAutor, palabras } = require("./revisar_duplicados.js");

const plano = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const corto = s => plano(String(s || "").split(/[:.(\[]/)[0]).replace(/^(el|la|los|las|lo|un|una|unos|unas|the|a|an) /, "");
const sitio = d => d && d.url ? d.url.replace(/^https?:\/\/(www\.)?/, "") : null;

function revisarBuscados(D){
  const fichas = D.libros.map(l => ({ id: l.id, formas: formas(l),
    urls: [l, ...Object.values(l.versiones || {})].map(f => sitio(f.delibris)).filter(Boolean) }));
  const pendientes = [], publicados = [], dudas = [];
  for (const b of D.buscados || []){
    const titulo = {}, url = sitio(b.delibris);
    for (const [idioma, t] of Object.entries(b.titulo)){
      const pt = new Set(palabras(t)), parecidos = [];
      let ya = null;
      for (const l of fichas){
        const enIdioma = l.formas.filter(f => f.idioma === idioma);
        if (!enIdioma.length) continue;
        const suyas = enIdioma.filter(f => mismoAutor(f.autor, b.autor));
        if ((url && l.urls.includes(url)) || suyas.some(f => corto(f.titulo) === corto(t))){ ya = l.id; break; }
        if ((b.otras || []).includes(l.id)) continue;
        for (const f of suyas){
          const pf = new Set(palabras(f.titulo)), comunes = [...pt].filter(w => pf.has(w)).length;
          if (comunes && comunes / Math.min(pt.size, pf.size) >= 0.5) parecidos.push({ id: l.id, publicado: f.titulo });
        }
      }
      if (ya) publicados.push({ titulo: t, idioma, id: ya });
      else { titulo[idioma] = t; for (const p of parecidos) dudas.push({ titulo: t, idioma, ...p }); }
    }
    if (Object.keys(titulo).length){
      const { otras, ...resto } = b;  // `otras` es interna: no viaja al sitio
      pendientes.push({ ...resto, titulo });
    }
  }
  return { pendientes, publicados, dudas };
}
module.exports = { revisarBuscados };

if (require.main === module){
  const fs = require("fs"), path = require("path"), w = {};
  new Function("window", fs.readFileSync(path.join(__dirname, "..", "datos.js"), "utf8"))(w);
  const { pendientes, publicados, dudas } = revisarBuscados(w.FENIX);
  for (const p of publicados) console.log(`Ya publicado, no se muestra (${p.idioma}): ${p.titulo} → ${p.id}`);
  console.log(`Libros que buscamos: ${pendientes.length}.`);
  if (dudas.length){
    console.log("Libros buscados que se parecen a uno publicado del mismo autor:\n" +
      dudas.map(d => `- «${d.titulo}» (${d.idioma}) / ${d.id}, «${d.publicado}»`).join("\n") +
      "\nSi es la misma obra, sacar ese título de `buscados` en datos.js; si es otra, sumar el id a `otras` en su línea.");
    process.exit(1);
  }
}
