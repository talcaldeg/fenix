// Lector Fénix: lee EPUB en el navegador, sin conexión.
//
// - Los libros y todo lo del lector viven en IndexedDB del dispositivo; la red solo se usa para traer
//   libros del catálogo, buscar versiones nuevas, mandar correcciones y sincronizar con la nube. Toda
//   llamada a la red va en try/catch y sin conexión simplemente espera: nada de lo de leer depende de ella.
// - El EPUB se desarma con fflate (lector/vendor/) y se muestra capítulo a capítulo, con el CSS del libro
//   acotado a #texto. Sin epub.js: así la posición, los subrayados y la edición bilingüe son nuestros.
// - Posición, marcadores y notas se anclan por texto (la cita y lo que la rodea), no por CFI: cuando
//   llega una versión nueva del libro (corregida, rearmada) siguen cayendo en su lugar.
// - Las correcciones viajan al Apps Script de Fénix (herramientas/comentarios_gs/), que las guarda en una
//   Google Sheet; sin conexión quedan en cola. herramientas/lector.py las lee para corregir el libro.
// - Nube opcional en Google Drive (carpeta «Fénix - Lector», permiso drive.file): se activa con
//   GOOGLE_CLIENTE. herramientas/lector.py nube lee lo mismo desde el PC.
"use strict";
(() => {
  // ID de cliente OAuth web de Google Cloud (origen https://talcaldeg.github.io). Vacío = sin nube.
  const GOOGLE_CLIENTE = "";
  // La misma URL de FENIX.contacto.comentarios (datos.js); lo exige revisar_lector_regresiones.py.
  const CORRECCIONES = "https://script.google.com/macros/s/AKfycbzsthnO_lR1DHjpt__Ri3wVb61zcMVIfG5sKV75ND81nYWrf2H7-_TKC4sSIGYB4wi9Ag/exec";
  // Dentro del APK de Android (app/, Capacitor) el lector viene en la propia app: catálogo y libros se
  // piden al sitio, y lo que la web no tiene (abrir con, volumen, pantalla completa) lo hace LectorFenix.java.
  const APP = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const SITIO = APP ? "https://talcaldeg.github.io/fenix/" : "../";
  // Los EPUB se entregan desde Cloudflare Pages, no desde el sitio (herramientas/nube.py).
  const LIBROS = "https://fenix-libros.pages.dev/";
  const PORTADAS = "https://fenix-img.pages.dev/";
  const CATALOGO = APP ? SITIO + "lector/catalogo.json" : "catalogo.json";
  const APK = "https://github.com/talcaldeg/fenix/releases/latest/download/lector-fenix.apk";
  const nativo = (metodo, datos = {}) => APP ? window.Capacitor.nativePromise("LectorFenix", metodo, datos) : Promise.resolve(null);
  // Hitos para la prueba del emulador (app/probar_emulador.sh los busca en el logcat): solo en la app.
  const hito = t => { nativo("hito", { t }).catch(() => {}); };
  const CARPETA_NUBE = "Fénix - Lector";
  const ARCHIVO_NUBE = "lector.json";
  const CADA_ACTUALIZAR = 6 * 3600e3;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = s => String(s || "").replace(/\s+/g, " ").trim();
  const clave = s => norm(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, "");
  const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const enLinea = () => navigator.onLine !== false;
  const espera = ms => new Promise(r => setTimeout(r, ms));
  const plazo = ms => {
    if (typeof AbortSignal.timeout === "function") return AbortSignal.timeout(ms);
    const c = new AbortController();
    setTimeout(() => c.abort(), ms);
    return c.signal;
  };

  // Ningún error suelto debe romper la lectura: se anota y se sigue.
  window.addEventListener("unhandledrejection", e => { console.warn("Lector:", e.reason); e.preventDefault(); });

  // ---------- avisos ----------
  const toast = $("#toast"), accionAviso = $("#avisoAccion");
  let toastT, duracionAviso, focoAntesDelAviso;
  function cerrarAviso(){
    clearTimeout(toastT);
    const devolverFoco = toast.contains(document.activeElement);
    toast.hidden = true;
    accionAviso.onclick = null;
    if (devolverFoco && focoAntesDelAviso?.isConnected) focoAntesDelAviso.focus({ preventScroll: true });
    focoAntesDelAviso = null;
  }
  function programarCierre(){
    clearTimeout(toastT);
    if (!toast.hidden && !toast.matches(":hover, :focus-within")) toastT = setTimeout(cerrarAviso, duracionAviso);
  }
  toast.addEventListener("pointerenter", programarCierre);
  toast.addEventListener("pointerleave", programarCierre);
  toast.addEventListener("focusin", e => {
    if (!toast.contains(e.relatedTarget)) focoAntesDelAviso = e.relatedTarget;
    programarCierre();
  });
  toast.addEventListener("focusout", () => setTimeout(programarCierre, 0));
  $("#avisoCerrar").onclick = cerrarAviso;
  function aviso(titulo, ms = 4200, { detalle = "", tipo = "info", accion } = {}){
    toast.dataset.tipo = tipo;
    $("#avisoIcono").textContent = tipo === "exito" ? "✓" : tipo === "error" ? "!" : "i";
    $("#avisoTitulo").textContent = titulo;
    $("#avisoDetalle").textContent = detalle;
    $("#avisoDetalle").hidden = !detalle;
    accionAviso.hidden = !accion;
    accionAviso.textContent = accion?.texto || "";
    accionAviso.onclick = accion ? () => { cerrarAviso(); accion.hacer(); } : null;
    $("#anuncioLector").textContent = [titulo, detalle, accion?.texto].filter(Boolean).join(" ");
    toast.hidden = false;
    duracionAviso = ms;
    programarCierre();
  }
  const tareasEnCurso = new Map();
  function pintarCarga(){
    const tareas = [...tareasEnCurso.values()];
    const texto = tareas.length > 1 ? `${tareas.length} tareas en curso…` : tareas[0] || "";
    $("#cargaTexto").textContent = texto;
    $("#anuncioCarga").textContent = texto;
    $("#carga").hidden = !texto;
  }
  function cargando(texto){
    const tarea = Symbol();
    tareasEnCurso.set(tarea, texto);
    pintarCarga();
    return () => { if (tareasEnCurso.delete(tarea)) pintarCarga(); };
  }
  function confirmar(titulo, texto, si = "Eliminar"){
    const d = $("#dlgConfirmar");
    $("#confTitulo").textContent = titulo; $("#confTexto").textContent = texto; $("#confSi").textContent = si;
    d.returnValue = "";
    d.showModal();
    return new Promise(ok => d.addEventListener("close", () => ok(d.returnValue === "si"), { once: true }));
  }
  $$("dialog [data-cerrar]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close()));
  $$("dialog.panel, #dlgLibro").forEach(d => d.addEventListener("click", e => { if (e.target === d) d.close(); }));

  // ---------- IndexedDB ----------
  // libros: ficha sin el archivo · archivos: {id, blob} · estado: posición, marcadores y notas por libro
  // cola: correcciones por enviar · config: ajustes, catálogo guardado, borrados (para la nube).
  const DB = (() => {
    let p;
    const abrir = () => p || (p = new Promise((ok, mal) => {
      const r = indexedDB.open("fenix-lector", 1);
      r.onupgradeneeded = () => {
        const d = r.result;
        for (const s of ["libros", "archivos", "estado", "cola", "config"])
          if (!d.objectStoreNames.contains(s)) d.createObjectStore(s, { keyPath: s === "config" ? "clave" : "id" });
      };
      r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); ok(r.result); };
      r.onerror = () => { p = null; mal(r.error); };
    }));
    function tx(stores, modo, fn){
      return abrir().then(d => new Promise((ok, mal) => {
        const t = d.transaction(stores, modo);
        const res = fn(...[].concat(stores).map(s => t.objectStore(s)));
        t.oncomplete = () => ok(res && "result" in res ? res.result : res);
        t.onerror = t.onabort = () => mal(t.error);
      }));
    }
    return {
      get: (s, k) => tx(s, "readonly", st => st.get(k)),
      todos: s => tx(s, "readonly", st => st.getAll()),
      poner: (s, v) => tx(s, "readwrite", st => st.put(v)),
      borrar: (s, k) => tx(s, "readwrite", st => st.delete(k)),
      leerLibro: id => tx(["libros", "archivos"], "readonly", (l, a) => [l.get(id), a.get(id)])
        .then(([libro, archivo]) => [libro.result, archivo.result]),
      // El estante que se lee al cerrar ya recibe el avance. Si llegó una edición nueva
      // durante la lectura, se actualizan solo estos dos campos de la ficha vigente.
      guardarAvance: (estado, avance) => tx(["estado", "libros"], "readwrite", (e, l) => {
        e.put(estado);
        const r = l.get(estado.id);
        r.onsuccess = () => {
          if (r.result) l.put({ ...r.result, leido: estado.modificado, avance });
        };
      }),
      // Libro y archivo juntos: o quedan los dos o ninguno (una versión nueva a medias no reemplaza a la vieja).
      ponerLibro: (libro, blob) => tx(["libros", "archivos"], "readwrite", (l, a) => { l.put(libro); if (blob) a.put({ id: libro.id, blob }); }),
      borrarLibro: id => tx(["libros", "archivos"], "readwrite", (l, a) => { l.delete(id); a.delete(id); }),
    };
  })();
  const conf = {
    async leer(k, def){ try { const r = await DB.get("config", k); return r ? r.valor : def; } catch { return def; } },
    poner(k, valor){ return DB.poner("config", { clave: k, valor }).catch(e => console.warn(e)); },
  };
  async function estadoDe(id){
    const e = await DB.get("estado", id).catch(() => null);
    return e || { id, pos: null, marcadores: [], notas: [], modificado: 0 };
  }
  async function guardarEstado(e){ e.modificado = Date.now(); await DB.poner("estado", e); Nube.pendiente(); }

  // ---------- EPUB ----------
  const dirDe = ruta => ruta.includes("/") ? ruta.slice(0, ruta.lastIndexOf("/") + 1) : "";
  function resolver(base, href){
    const [p, ...fragmentos] = String(href ?? "").split("#");
    const decodificar = v => { try { return decodeURIComponent(v); } catch { return v; } };
    let ruta = p;
    if (p) { try { ruta = decodificar(new URL(p, "https://e.pub/" + base).pathname.slice(1)); } catch { ruta = base + p; } }
    return { ruta, frag: decodificar(fragmentos.join("#")) };
  }
  const xml = s => new DOMParser().parseFromString(s, "application/xml");
  const porTag = (doc, tag) => [...doc.getElementsByTagNameNS("*", tag)];

  let workerEpub, abrirZipN = 0;
  const zipsPendientes = new Map();
  function iniciarWorkerEpub(){
    if (!workerEpub) {
      workerEpub = new Worker("epub-worker.js");
      workerEpub.onmessage = ({ data }) => {
        const { id } = data;
        const pendiente = zipsPendientes.get(id);
        if (pendiente) { zipsPendientes.delete(id); pendiente.resolve(data); }
      };
      workerEpub.onerror = workerEpub.onmessageerror = () => {
        workerEpub.terminate();
        workerEpub = null;
        for (const pendiente of zipsPendientes.values()) pendiente.reject();
        zipsPendientes.clear();
      };
    }
  }
  function descomprimirEnSegundoPlano(blob, validar){
    iniciarWorkerEpub();
    const id = ++abrirZipN;
    return new Promise((resolve, reject) => {
      zipsPendientes.set(id, { resolve, reject });
      try { workerEpub.postMessage({ id, blob, validar }); }
      catch (e) { zipsPendientes.delete(id); reject(e); }
    });
  }
  async function leerEpub(blob, validar = false){
    let zip, tamanos, datos;
    try {
      // Los archivos chicos se abren sin el costo de iniciar un worker en el primer uso.
      if (blob.size < 256 * 1024) zip = fflate.unzipSync(new Uint8Array(await blob.arrayBuffer()));
      else if (!validar && !workerEpub && blob.size < 1024 * 1024) {
        datos = new Uint8Array(await blob.arrayBuffer());
        tamanos = new Map();
        zip = fflate.unzipSync(datos, { filter: f => {
          tamanos.set(f.name, f.originalSize);
          return /\.(xml|opf|ncx|css)$/i.test(f.name);
        } });
      } else {
        try { ({ zip, tamanos, datos } = await descomprimirEnSegundoPlano(blob, validar)); }
        catch { zip = fflate.unzipSync(new Uint8Array(await blob.arrayBuffer())); }
      }
    } catch {}
    if (!zip) throw new Error("El archivo no es un EPUB válido (no se pudo abrir el zip).");
    tamanos ||= new Map(Object.keys(zip).map(k => [k, zip[k].length]));
    const dec = new TextDecoder("utf-8");
    const rutas = new Map([...tamanos.keys()].map(k => [k.toLowerCase(), k]));
    const nombre = ruta => {
      if (typeof ruta !== "string" || !ruta) return;
      if (tamanos.has(ruta)) return ruta;
      try { const k = decodeURI(ruta); if (tamanos.has(k)) return k; } catch {}
      return rutas.get(ruta.toLowerCase());
    };
    // El directorio del ZIP ya da el tamaño de cada capítulo para el progreso. Extraer solo
    // lo que se muestra evita inflar cientos de imágenes y capítulos antes de la primera página.
    const extraer = lista => {
      if (!datos) return;
      const faltan = new Set(lista.map(nombre).filter(k => k && !Object.hasOwn(zip, k)));
      if (!faltan.size) return;
      let partes;
      try { partes = fflate.unzipSync(datos, { filter: f => faltan.has(f.name) }); }
      catch (e) {
        // Un recurso dañado en una precarga no impide extraer el resto uno a uno.
        if (faltan.size > 1) return;
        throw e;
      }
      for (const k of faltan) if (Object.hasOwn(partes, k)) zip[k] = partes[k];
    };
    const bytes = ruta => {
      const k = nombre(ruta);
      if (!k) return;
      if (!Object.hasOwn(zip, k)) extraer([k]);
      return Object.hasOwn(zip, k) ? zip[k] : undefined;
    };
    const txt = ruta => { const b = bytes(ruta); if (!b) throw new Error("Falta " + ruta + " dentro del EPUB."); return dec.decode(b); };
    const cont = xml(txt("META-INF/container.xml"));
    const rf = porTag(cont, "rootfile")[0];
    if (!rf) throw new Error("El EPUB no declara su contenido (container.xml).");
    const opfRuta = rf.getAttribute("full-path");
    const opf = xml(txt(opfRuta));
    const base = dirDe(opfRuta);
    const md = tag => porTag(opf, tag).map(e => norm(e.textContent)).filter(Boolean);
    const uidId = opf.documentElement.getAttribute("unique-identifier");
    const ids = porTag(opf, "identifier");
    const ident = norm((ids.find(e => e.getAttribute("id") === uidId) || ids[0] || {}).textContent || "");
    const manifiesto = {};
    for (const it of porTag(opf, "item")) {
      manifiesto[it.getAttribute("id")] = { href: resolver(base, it.getAttribute("href")).ruta, tipo: it.getAttribute("media-type") || "", props: it.getAttribute("properties") || "" };
    }
    const spineEl = porTag(opf, "spine")[0];
    const spine = porTag(opf, "itemref").map(r => manifiesto[r.getAttribute("idref")])
      .filter(it => it && /x?html|xml/.test(it.tipo) && nombre(it.href))
      .map(it => ({ href: it.href, tipo: it.tipo, tam: tamanos.get(nombre(it.href)) }));
    if (!spine.length) throw new Error("El EPUB no trae capítulos legibles.");
    // La posición de cada capítulo en la barra es fija, aun cuando cambie el tamaño de letra.
    let total = 0;
    for (const s of spine) { s.inicio = total; total += s.tam || 1; }
    // Portada: properties="cover-image" (EPUB 3) o <meta name="cover"> (EPUB 2).
    let portada = Object.values(manifiesto).find(it => /cover-image/.test(it.props));
    if (!portada) { const m = porTag(opf, "meta").find(m => m.getAttribute("name") === "cover"); if (m) portada = manifiesto[m.getAttribute("content")]; }
    if (portada && !/^image\//.test(portada.tipo)) portada = null;
    // Índice: nav de EPUB 3; si no, el NCX.
    let toc = [];
    const nav = Object.values(manifiesto).find(it => /\bnav\b/.test(it.props));
    if (nav && bytes(nav.href)) {
      const d = new DOMParser().parseFromString(txt(nav.href), "text/html");
      const navEl = $$("nav", d).find(n => /toc/.test(n.getAttribute("epub:type") || n.getAttribute("role") || "")) || $("nav", d);
      const lista = ol => [...(ol ? ol.children : [])].filter(li => li.tagName === "LI").map(li => {
        const a = $(":scope > a, :scope > span", li);
        const href = a && a.getAttribute("href");
        return { titulo: norm(a ? a.textContent : ""), ...(href ? resolver(dirDe(nav.href), href) : { ruta: "", frag: "" }), hijos: lista($(":scope > ol", li)) };
      }).filter(x => x.titulo);
      if (navEl) toc = lista($("ol", navEl));
    }
    if (!toc.length) {
      const ncxId = spineEl && spineEl.getAttribute("toc");
      const ncx = (ncxId && manifiesto[ncxId]) || Object.values(manifiesto).find(it => it.tipo === "application/x-dtbncx+xml");
      if (ncx && bytes(ncx.href)) {
        const d = xml(txt(ncx.href));
        const puntos = padre => [...padre.children].filter(e => e.localName === "navPoint").map(np => {
          const label = [...np.children].find(e => e.localName === "navLabel");
          const content = [...np.children].find(e => e.localName === "content");
          return { titulo: norm(label ? label.textContent : ""), ...resolver(dirDe(ncx.href), content ? content.getAttribute("src") : ""), hijos: puntos(np) };
        }).filter(x => x.titulo);
        const navMap = porTag(d, "navMap")[0];
        if (navMap) toc = puntos(navMap);
      }
    }
    return {
      titulo: md("title")[0] || "Sin título", autor: md("creator").join(", "), idioma: (md("language")[0] || "").slice(0, 5),
      ident, modificado: (porTag(opf, "meta").find(m => m.getAttribute("property") === "dcterms:modified") || {}).textContent || "",
      spine, total, toc, portada: portada ? portada.href : "", bytes, txt, extraer,
      pesoMaximo: (datos?.byteLength || 0) + [...tamanos.values()].reduce((a, b) => a + b, 0),
    };
  }

  async function sha256(buf){
    try { const h = await crypto.subtle.digest("SHA-256", buf); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, "0")).join(""); }
    catch { return ""; } // sin crypto.subtle (http sin TLS): no hay huella, se usa el tamaño
  }
  function tipoImagen(ruta){
    const ext = (ruta.split(".").pop() || "").toLowerCase();
    return { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", gif: "image/gif", svg: "image/svg+xml", webp: "image/webp" }[ext] || "application/octet-stream";
  }
  // Una vista previa de la portada, chica, para la biblioteca.
  async function portadaChica(ep){
    const bytes = ep.bytes(ep.portada);
    if (!bytes) return null;
    const blob = new Blob([bytes], { type: tipoImagen(ep.portada) });
    try {
      const img = await createImageBitmap(blob);
      const escala = Math.min(1, 360 / img.width, 540 / img.height);
      const ancho = Math.max(1, Math.round(img.width * escala)), alto = Math.max(1, Math.round(img.height * escala));
      const c = document.createElement("canvas"); c.width = ancho; c.height = alto;
      try { c.getContext("2d").drawImage(img, 0, 0, ancho, alto); }
      finally { img.close(); }
      return await new Promise(ok => c.toBlob(b => ok(b || blob), "image/jpeg", .82));
    } catch { return blob; }
  }

  // ---------- catálogo Fénix ----------
  let catalogo = null;
  let catalogoLocal, catalogoEnCurso;
  async function leerCatalogo(url){
    const r = await fetch(url, { cache: url === CATALOGO ? "no-cache" : "default", signal: plazo(10000) });
    if (!r.ok) return null;
    const j = await r.json();
    return Array.isArray(j.libros) ? j : null;
  }
  async function traerCatalogo(actualizar = false){
    if (catalogo && !actualizar) return catalogo;
    if (!catalogoLocal) catalogoLocal = (async () => {
      const guardado = await conf.leer("catalogo", null);
      return guardado || (APP ? await leerCatalogo("catalogo.json").catch(() => null) : null);
    })();
    if (!actualizar || !enLinea()) {
      const local = await catalogoLocal;
      catalogo ||= local;
      if (catalogo) return catalogo;
    }
    if (catalogoEnCurso) return catalogoEnCurso;
    const trabajo = (async () => {
      const nuevo = await leerCatalogo(CATALOGO).catch(() => null);
      if (nuevo) {
        catalogo = nuevo;
        if (APP) hito(`catálogo de la red: ${nuevo.libros.length}`);
        conf.poner("catalogo", nuevo);
        return nuevo;
      }
      // En la web el service worker puede servir su catálogo inicial aun sin red.
      const local = await catalogoLocal;
      return catalogo ||= local;
    })();
    catalogoEnCurso = trabajo;
    try { return await trabajo; }
    finally { if (catalogoEnCurso === trabajo) catalogoEnCurso = null; }
  }
  const idFenix = c => `fenix-${c.id}-${c.idioma}`;
  const esLibroFenix = (l, c) => l.id === idFenix(c) || (l.fenix?.id === c.id && l.fenix?.idioma === c.idioma);

  // ---------- agregar y actualizar libros ----------
  // Un libro se identifica por su dc:identifier; si no trae, por título y autor. Al agregar uno que ya
  // está, se reemplaza el archivo y se conservan posición, marcadores y notas (que viven aparte, en estado).
  let registroEpub = Promise.resolve();
  async function guardarEpub(archivo, origen){
    const epub = archivo.slice(0, archivo.size, "application/epub+zip");
    const [ep, sha] = await Promise.all([leerEpub(epub, !origen.sha), origen.sha || epub.arrayBuffer().then(sha256)]);
    // Dos importaciones pueden terminar de leer a la vez. La detección de duplicados y el
    // guardado se hacen en orden para que la segunda vea lo que guardó la primera.
    const registro = registroEpub.then(() => registrarEpub(epub, origen, ep, sha));
    registroEpub = registro.catch(() => {});
    return registro;
  }
  async function registrarEpub(archivo, origen, ep, sha){
    const libros = await DB.todos("libros");
    let previo = origen.fenix ? libros.find(l => esLibroFenix(l, origen.fenix)) : null;
    const comparable = l => (!origen.fenix || !l.fenix) && (!l.idioma || !ep.idioma || l.idioma === ep.idioma);
    if (!previo && ep.ident) previo = libros.find(l => comparable(l) && l.ident === ep.ident);
    if (!previo) previo = libros.find(l => comparable(l) && clave(l.titulo) === clave(ep.titulo) && clave(l.autor) === clave(ep.autor) && !!l.bilingue === !!origen.bilingue);
    // Un EPUB de Fénix agregado a mano queda unido al catálogo, para que se actualice solo.
    let fenix = origen.fenix || (previo && previo.fenix) || null;
    if (!fenix && sha && catalogo) { const c = catalogo.libros.find(x => x.sha === sha); if (c) fenix = { id: c.id, idioma: c.idioma }; }
    // El id sale del identificador (o título y autor): el mismo libro tiene el mismo id en todos los dispositivos.
    const huellaId = previo || fenix ? "" : await sha256(new TextEncoder().encode((origen.bilingue ? "bil|" : "") + (ep.ident || clave(ep.titulo + "|" + ep.autor))));
    const id = previo ? previo.id : fenix ? idFenix(fenix) : "ep-" + (huellaId ? huellaId.slice(0, 16) : nuevoId());
    const muestra = ep.spine.slice(0, 12);
    ep.extraer([...muestra.map(s => s.href), ep.portada]);
    const libro = {
      id, titulo: ep.titulo, autor: ep.autor, idioma: ep.idioma, ident: ep.ident, sha, bytes: archivo.size,
      fenix, shaFenix: origen.shaFenix || (previo?.sha === sha ? previo.shaFenix : ""), origen: fenix ? "fenix" : "archivo",
      bilingue: muestra.some(s => /class="[^"]*\borig\b/.test(ep.txt(s.href))),
      portada: await portadaChica(ep), agregado: previo ? previo.agregado : Date.now(), actualizado: Date.now(),
      version: (previo ? (previo.version || 1) + (previo.sha !== sha ? 1 : 0) : 1), driveId: previo && previo.sha === sha ? previo.driveId : "",
      leido: previo ? previo.leido : 0, avance: previo ? previo.avance : 0, nuevaVersion: !!previo && previo.sha !== sha,
    };
    await DB.ponerLibro(libro, archivo);
    recordarEpub(libro, ep);
    const borrados = await conf.leer("borrados", {});
    if (borrados[id]) { delete borrados[id]; await conf.poner("borrados", borrados); }
    Nube.pendiente();
    return { libro, ep, reemplazo: !!previo && previo.sha !== sha, igual: !!previo && previo.sha === sha };
  }

  // Cloudflare a veces deja sin respuesta el primer pedido de un libro poco leído y el segundo sale al
  // instante (30-dic-2026): si en 15 s no empieza a llegar, se pide otra vez solo.
  async function pedirLibro(u){
    for (let intento = 0; ; intento++) {
      const corte = new AbortController();
      let reloj = setTimeout(() => corte.abort(), intento ? 45000 : 15000), llega = false;
      try {
        const r = await fetch(u, { cache: "no-cache", signal: corte.signal });
        clearTimeout(reloj);
        llega = true;
        if (!r.ok) throw new Error(`Fénix respondió ${r.status}; prueba de nuevo más tarde.`);
        reloj = setTimeout(() => corte.abort(), 120000);
        return await r.blob();
      } catch (e) {
        if (llega || intento || !enLinea()) throw e.name === "AbortError" ? new Error("El libro tardó demasiado en llegar; prueba de nuevo.") : e;
      } finally { clearTimeout(reloj); }
    }
  }

  const bajadas = new Map();
  function bajarDeFenix(c){
    const key = idFenix(c);
    if (bajadas.has(key)) return bajadas.get(key);
    const trabajo = (async () => {
      const u = new URL(LIBROS + c.epub);
      u.searchParams.set("v", c.sha || "");
      const archivo = await pedirLibro(u);
      const sha = await sha256(await archivo.arrayBuffer());
      if (sha && c.sha && sha !== c.sha) throw new Error("El catálogo y el archivo aún no coinciden. Tu copia no cambió; prueba de nuevo más tarde.");
      return guardarEpub(archivo, { fenix: { id: c.id, idioma: c.idioma }, sha, shaFenix: c.sha });
    })();
    bajadas.set(key, trabajo);
    trabajo.finally(() => { if (bajadas.get(key) === trabajo) bajadas.delete(key); }).catch(() => {});
    return trabajo;
  }

  async function agregarDeFenix(c, abrirAlTerminar, boton){
    if (!enLinea()) {
      aviso("Sin conexión", 6000, { detalle: "Podrás agregar el libro cuando vuelva la conexión." });
      return;
    }
    if (bajadas.has(idFenix(c))) return;
    boton?.setAttribute("aria-disabled", "true");
    const terminar = cargando(`Descargando «${c.titulo}»…`);
    const apertura = abrirN;
    try {
      const { libro, ep } = await bajarDeFenix(c);
      terminar();
      const abrir = () => abrirLibro(libro.id);
      const abrirAhora = abrirAlTerminar && apertura === abrirN;
      aviso("Descarga lista", 9000, {
        tipo: "exito", detalle: `«${libro.titulo}» ya se puede leer sin conexión.`,
        accion: abrirAhora ? undefined : { texto: "Leer ahora", hacer: abrir },
      });
      if (abrirAhora) abrirLibro(libro.id, null, { libro, ep });
      await pintarBiblioteca();
    } catch (e) {
      aviso("No se pudo descargar", 10000, {
        tipo: "error", detalle: e.message || "Revisa tu conexión y vuelve a intentarlo.",
        accion: { texto: "Reintentar", hacer: () => agregarDeFenix(c, abrirAlTerminar, boton) },
      });
    } finally {
      terminar();
      boton?.removeAttribute("aria-disabled");
    }
  }

  let actualizando = false;
  async function buscarActualizaciones(catExistente, bibliotecaInicial){
    if (actualizando || !enLinea()) return;
    actualizando = true;
    try {
      const [cat, locales] = await Promise.all([catExistente || traerCatalogo(true), bibliotecaInicial || DB.todos("libros")]);
      if (!cat) return;
      pintarCatalogo();
      const libros = locales.filter(l => l.fenix);
      const ediciones = new Map(cat.libros.map(c => [idFenix(c), c]));
      let cambios = false;
      for (const l of libros) {
        const c = ediciones.get(idFenix(l.fenix));
        if (!c || !c.sha || c.sha === l.sha || c.sha === l.shaFenix) continue;
        try {
          await bajarDeFenix(c);
          cambios = true;
          const abierto = lectura && lectura.libro.id === l.id;
          aviso(`«${l.titulo}» se actualizó a la versión nueva de Fénix. Tu página, marcadores y notas siguen igual${abierto ? "; verás los cambios al volver a abrirlo" : ""}.`, 7000);
        } catch (e) { console.warn("Actualización pendiente:", l.titulo, e); }
      }
      await conf.poner("ultimaRevision", Date.now());
      if (cambios) pintarBiblioteca();
    } finally { actualizando = false; }
  }

  async function agregarArchivos(archivos){
    for (const f of archivos) {
      const terminar = cargando(`Agregando «${f.name}»…`);
      try {
        avisoImportacion(await guardarEpub(f, { bilingue: /bilingue/i.test(f.name) }));
      } catch (e) {
        aviso("No se pudo agregar el EPUB", 8000, { tipo: "error", detalle: `«${f.name}». ${e.message || "No se pudo leer el archivo."}` });
      } finally { terminar(); }
    }
    pintarBiblioteca();
  }
  function avisoImportacion({ libro, reemplazo, igual }){
    const titulo = igual ? "Ya está en tu biblioteca" : reemplazo ? "Libro actualizado" : "Libro agregado";
    const detalle = reemplazo ? `«${libro.titulo}». Tu página, marcadores y notas se mantienen.` : `«${libro.titulo}»`;
    aviso(titulo, 6500, { tipo: igual ? "info" : "exito", detalle });
  }
  $("#btnAgregarEpub").onclick = () => $("#archivoEpub").click();
  $("#archivoEpub").addEventListener("change", e => { const fs = [...e.target.files]; e.target.value = ""; if (fs.length) agregarArchivos(fs); });
  // Soltar un EPUB sobre la biblioteca, en el computador.
  document.addEventListener("dragover", e => { if (!lectura) e.preventDefault(); });
  document.addEventListener("drop", e => {
    if (lectura) return;
    e.preventDefault();
    const fs = [...(e.dataTransfer?.files || [])].filter(f => /\.epub$/i.test(f.name));
    if (fs.length) agregarArchivos(fs);
  });
  // App de Android: EPUB abiertos con «Abrir con Lector Fénix» (WhatsApp, Archivos). Android los deja en la
  // caché de la app y avisa con «lectorArchivo»; al arrancar se piden los que llegaron antes que el lector.
  async function recibirDeAndroid(){
    const r = await nativo("pendientes").catch(() => null);
    for (const a of (r && r.archivos) || []) {
      if (a.error || !a.ruta) {
        aviso("No se pudo abrir el EPUB", 8000, { tipo: "error", detalle: a.nombre });
        continue;
      }
      const n = ++abrirN;
      const terminar = iniciarApertura(`Agregando «${a.nombre}»…`);
      try {
        const r = await fetch(window.Capacitor.convertFileSrc(a.ruta));
        if (!r.ok) throw new Error("El archivo ya no está disponible.");
        const guardado = await guardarEpub(await r.blob(), { bilingue: /bilingue/i.test(a.nombre) });
        if (!guardado.igual) avisoImportacion(guardado);
        if (n === abrirN) abrirLibro(guardado.libro.id, null, guardado);
        pintarBiblioteca();
      } catch (e) {
        aviso("No se pudo abrir el EPUB", 8000, { tipo: "error", detalle: `«${a.nombre}». ${e.message || "No se pudo leer el archivo."}` });
      } finally {
        terminar();
        nativo("descartar", { ruta: a.ruta }).catch(() => {});
      }
    }
  }
  if (APP) addEventListener("lectorArchivo", recibirDeAndroid);

  async function eliminarLibro(l){
    if (!await confirmar("Eliminar libro", `¿Eliminar «${l.titulo}» de este dispositivo${Nube.activa() ? " y de tu nube" : ""}? Tus marcadores y notas se guardan por si lo vuelves a agregar.`)) return;
    await DB.borrarLibro(l.id);
    if (reciente?.id === l.id) reciente = null;
    const borrados = await conf.leer("borrados", {});
    borrados[l.id] = Date.now();
    await conf.poner("borrados", borrados);
    Nube.pendiente();
    aviso(`«${l.titulo}» se eliminó.`);
    pintarBiblioteca();
  }

  // ---------- biblioteca ----------
  // Mostrar primero las filas que caben en pantalla. Al filtrar o cambiar de vista,
  // el siguiente tramo comprueba si su lista sigue vigente antes de tocar el DOM.
  function porTramos(items, vigente, pintar, terminar){
    let i = 0;
    function tramo(){
      if (!vigente()) return;
      const hasta = Math.min(i + 24, items.length), plazo = performance.now() + 6;
      while (i < hasta) {
        pintar(items[i++]);
        if (i >= 12 && i % 6 === 0 && performance.now() >= plazo) break;
      }
      if (i < items.length) requestAnimationFrame(tramo);
      else terminar?.();
    }
    tramo();
  }

  const tarjetas = new Map();
  let librosLocales = new Map(), fichasLocales = [], bibliotecaN = 0;
  function tarjeta(l){
    const anterior = tarjetas.get(l.id);
    const pct = Math.round((l.avance || 0) * 100);
    if (anterior && anterior.actualizado === l.actualizado && anterior.pct === pct &&
        anterior.nuevaVersion === l.nuevaVersion) return anterior.b;
    if (anterior) quitarTarjeta(l.id, anterior);
    const b = document.createElement("div");
    b.className = "tarjeta"; b.dataset.id = l.id;
    let img = `<span class="sin">${esc(l.titulo)}</span>`;
    const url = l.portada && URL.createObjectURL(l.portada);
    if (url) img = `<img alt="" loading="lazy" decoding="async" src="${url}">`;
    b.innerHTML = `<button class="abrir-tarjeta" type="button" aria-label="Leer ${esc(l.titulo)}">
      <span class="tapa">${img}</span><span class="t">${esc(l.titulo)}</span><span class="a">${esc(l.autor)}</span>
      <span class="avance" title="${pct} % leído"><i style="width:${pct}%"></i></span>
      <span class="chips">${pct ? `<span class="chip">${pct} %</span>` : ""}${l.bilingue ? `<span class="chip">Bilingüe</span>` : ""}${l.fenix ? `<span class="chip">Fénix</span>` : ""}${l.nuevaVersion ? `<span class="chip nuevo">Versión nueva</span>` : ""}</span></button>
      <button class="mas" type="button" aria-label="Opciones de ${esc(l.titulo)}">⋯</button>`;
    const id = l.id;
    b.querySelector(".abrir-tarjeta").onclick = () => abrirLibro(id);
    b.querySelector(".mas").onclick = () => fichaLocal(librosLocales.get(id));
    tarjetas.set(id, { b, url, actualizado: l.actualizado, pct, nuevaVersion: l.nuevaVersion });
    return b;
  }
  function quitarTarjeta(id, t){
    if (t.url) URL.revokeObjectURL(t.url);
    t.b.remove();
    tarjetas.delete(id);
  }
  async function pintarBiblioteca(){
    const n = ++bibliotecaN;
    let libros = [];
    try { libros = await DB.todos("libros"); }
    catch {
      if (n !== bibliotecaN) return fichasLocales;
      $("#estanteVacio").textContent = "Este navegador no deja guardar libros (¿ventana privada?). Ábrelo en una ventana normal.";
    }
    if (n !== bibliotecaN) return fichasLocales;
    fichasLocales = libros;
    librosLocales = new Map();
    for (const l of libros) {
      librosLocales.set(l.id, l);
      if (l.fenix) librosLocales.set(idFenix(l.fenix), l);
    }
    libros.sort((a, b) => (b.leido || b.agregado) - (a.leido || a.agregado));
    // Volver de leer normalmente solo cambia un libro. Conservar el resto, incluidas sus portadas.
    for (const [id, t] of tarjetas) if (librosLocales.get(id)?.id !== id) quitarTarjeta(id, t);
    const est = $("#estante");
    let posicion = 0;
    porTramos(libros, () => n === bibliotecaN && !$("#vistaBiblio").hidden, l => {
      const b = tarjeta(l);
      const siguiente = est.children[posicion++] || null;
      if (b !== siguiente) est.insertBefore(b, siguiente);
    });
    $("#estanteVacio").hidden = libros.length > 0;
    if (APP) hito(`biblioteca ${libros.length}`);
    pintarCatalogo();
    return libros;
  }
  function fichaLocal(l){
    const d = $("#dlgLibro");
    $("#libroTitulo").textContent = l.titulo;
    const fecha = t => t ? new Date(t).toLocaleDateString("es-CL", { day: "numeric", month: "long", year: "numeric" }) : "-";
    $("#libroInfo").innerHTML = `<p style="margin:0 0 6px">${esc(l.autor)}</p>
      <p class="etq" style="margin:0 0 4px">${l.fenix ? "De Proyecto Fénix: se actualiza solo cuando sale una versión corregida" : "Agregado desde un archivo"}</p>
      <p class="etq" style="margin:0">Versión ${l.version || 1} · actualizada el ${esc(fecha(l.actualizado))} · ${(l.bytes / 1048576).toFixed(1)} MB</p>`;
    const acc = $("#libroAcciones"); acc.innerHTML = "";
    const boton = (txt, clase, fn) => { const b = document.createElement("button"); b.type = "button"; b.className = "btn " + clase; b.textContent = txt; b.onclick = fn; acc.append(b); };
    boton("Eliminar", "peligro", () => { d.close(); eliminarLibro(l); });
    if (l.fenix) boton("Buscar versión nueva", "", async () => {
      d.close();
      if (!enLinea()) return aviso("Sin conexión: se buscará sola cuando vuelva la señal.");
      const terminar = cargando("Buscando versión nueva…");
      const cat = await traerCatalogo(true).finally(terminar);
      const c = cat && cat.libros.find(x => x.id === l.fenix.id && x.idioma === l.fenix.idioma);
      if (!c) return aviso("Este libro ya no está en el catálogo de Fénix; tu copia sigue aquí.");
      if (c.sha === l.sha || c.sha === l.shaFenix) return aviso("Ya tienes la última versión.");
      await buscarActualizaciones(cat);
    });
    boton("Leer", "prim", () => { d.close(); abrirLibro(l.id); });
    d.showModal();
  }

  let filtroCat = "", vistaCatalogo = 0, filtroT, catalogoIndexado, indiceCatalogo, catalogoPintado;
  async function pintarCatalogo(){
    if ($("#secFenix").hidden || $("#vistaBiblio").hidden) return;
    const revision = ++vistaCatalogo;
    const lista = $("#catalogo"), vacio = $("#catalogoVacio");
    lista.setAttribute("aria-busy", "true");
    const cat = await traerCatalogo();
    if (revision !== vistaCatalogo || $("#secFenix").hidden) return;
    if (!cat) {
      lista.removeAttribute("aria-busy");
      catalogoPintado = null;
      lista.replaceChildren(); vacio.hidden = false;
      vacio.textContent = enLinea() ? "No se pudo cargar el catálogo. Vuelve a abrir esta pestaña para reintentar." : "Sin conexión: tus libros guardados siguen disponibles.";
      $("#catalogoCuenta").textContent = "";
      return;
    }
    const q = clave(filtroCat);
    if (catalogoPintado?.cat === cat && catalogoPintado.q === q) {
      // Una descarga o el progreso de lectura no cambian el orden ni las imágenes.
      if (catalogoPintado.locales !== librosLocales) {
        for (const { boton, c } of catalogoPintado.filas) actualizarBoton(boton, c);
        catalogoPintado.locales = librosLocales;
      }
      lista.removeAttribute("aria-busy");
      return;
    }
    catalogoPintado = null;
    if (catalogoIndexado !== cat) {
      catalogoIndexado = cat;
      indiceCatalogo = cat.libros.map(c => ({ c, texto: clave(c.titulo + " " + c.autor) }));
    }
    const items = q ? indiceCatalogo.filter(e => e.texto.includes(q)) : indiceCatalogo;
    vacio.hidden = items.length > 0; vacio.textContent = "Ningún libro coincide.";
    $("#catalogoCuenta").textContent = `${items.length} ${items.length === 1 ? "libro" : "libros"}`;
    lista.replaceChildren();
    const filas = [];
    const vigente = () => revision === vistaCatalogo && !$("#vistaBiblio").hidden;
    porTramos(items.slice(0, 400), vigente, ({ c }) => {
      const f = document.createElement("div"); f.className = "fila";
      // También los catálogos antiguos traen el JPG grande. Probar primero el WebP
      // del sitio y conservar la portada original si aún no existe esa miniatura.
      const mini = c.portada?.replace(/^img\/portadas\/([^/]+)\.jpg$/, "img/portadas/medio/$1.webp");
      f.innerHTML = `${mini ? `<img alt="" loading="lazy" decoding="async" src="${SITIO}${esc(mini)}">` : `<div class="mini"></div>`}
        <div class="txt"><div class="t">${esc(c.titulo)}</div><div class="a">${esc(c.autor)}${c.idioma !== "es" ? " · " + esc(c.idioma.toUpperCase()) : ""}</div></div>
        <button class="btn" type="button"></button>`;
      const img = f.querySelector("img");
      if (img) img.onerror = () => {
        const original = PORTADAS + c.portada;
        if (img.getAttribute("src") !== original) img.src = original;
        else img.replaceWith(Object.assign(document.createElement("div"), { className: "mini" }));
      };
      const boton = f.querySelector("button");
      actualizarBoton(boton, c);
      boton.onclick = () => {
        const ya = librosLocales.get(idFenix(c));
        return ya ? abrirLibro(ya.id) : agregarDeFenix(c, false, boton);
      };
      filas.push({ boton, c });
      lista.append(f);
    }, () => {
      catalogoPintado = { cat, locales: librosLocales, q, filas };
      lista.removeAttribute("aria-busy");
    });
  }
  function actualizarBoton(boton, c){
    const ya = librosLocales.has(idFenix(c));
    const texto = ya ? "Leer" : "Agregar";
    if (boton.textContent !== texto) {
      boton.classList.toggle("prim", !ya);
      boton.textContent = texto;
      boton.setAttribute("aria-label", `${texto} ${c.titulo}`);
    }
  }
  function pestana(cual, enfocar = false){
    const mios = cual === "mios";
    for (const [b, activa] of [[$("#tabMios"), mios], [$("#tabFenix"), !mios]]) {
      b.setAttribute("aria-selected", activa);
      b.tabIndex = activa ? 0 : -1;
      if (activa && enfocar) b.focus();
    }
    $("#secMios").hidden = !mios; $("#secFenix").hidden = mios;
    if (!mios) pintarCatalogo();
    else { vistaCatalogo++; $("#catalogo").removeAttribute("aria-busy"); }
  }
  // El logo lleva al menú principal del lector (pestaña «Mis libros», arriba), no al sitio (él, 2-dic-2026).
  $(".marca").onclick = e => {
    e.preventDefault();
    if (lectura || aperturaEnCurso) volverBiblioteca();
    pestana("mios");
    window.scrollTo(0, 0);
  };
  $("#tabMios").onclick = () => pestana("mios");
  $("#tabFenix").onclick = () => pestana("fenix");
  $("#irCatalogo").onclick = $("#btnExplorar").onclick = () => pestana("fenix", true);
  $(".pestanas").addEventListener("keydown", e => {
    if (!e.target.matches('[role="tab"]')) return;
    const dir = { Home: "mios", End: "fenix", ArrowLeft: e.target.id === "tabMios" ? "fenix" : "mios", ArrowRight: e.target.id === "tabMios" ? "fenix" : "mios" }[e.key];
    if (dir) { e.preventDefault(); pestana(dir, true); }
  });
  $("#buscarCat").addEventListener("input", e => {
    filtroCat = e.target.value; vistaCatalogo++; cancelAnimationFrame(filtroT);
    filtroT = requestAnimationFrame(pintarCatalogo);
  });

  function pintarRed(){
    const a = $("#avisoRed");
    a.hidden = enLinea();
    a.innerHTML = "<b>Sin conexión.</b> Tus libros, marcadores y notas funcionan igual; las correcciones y la nube esperan a que vuelva la señal.";
  }
  window.addEventListener("online", () => { pintarRed(); enviarCola(); buscarActualizaciones(); Nube.sincronizar(false); });
  window.addEventListener("offline", () => { pintarRed(); pintarCola(); });

  // ---------- ajustes de lectura ----------
  const AJ_DEF = { tam: 20, interlineado: 1.6, ancho: 36, letra: "garamond", tema: "auto", bilingue: "auto", pantalla: "si" };
  let aj = { ...AJ_DEF };
  const LETRAS = { garamond: 'var(--letra)', georgia: 'Georgia,"Times New Roman",serif', sans: 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif', libro: 'var(--letra)' };
  function aplicarAjustes(){
    const v = $("#vistaLectura");
    v.style.setProperty("--tam", aj.tam + "px");
    v.style.setProperty("--interlineado", aj.interlineado);
    v.style.setProperty("--ancho", aj.ancho + "em");
    v.style.setProperty("--letra-lectura", LETRAS[aj.letra] || LETRAS.garamond);
    v.dataset.letra = aj.letra;
    v.dataset.bilingue = lectura && lectura.bilingue ? (aj.bilingue === "auto" ? (innerWidth > 760 ? "lado" : "inter") : aj.bilingue) : "";
    if (aj.tema === "auto") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.dataset.theme = aj.tema;
    const oscuro = aj.tema === "dark" || (aj.tema === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
    $('meta[name="theme-color"]').content = oscuro ? "#16110f" : aj.tema === "sepia" ? "#f1e5cc" : "#faf6ef";
  }
  function pintarAjustes(){
    const grupo = (titulo, k, opciones) => `<div class="ajuste"><span>${titulo}</span><div class="segmentos">${opciones.map(([v, t]) =>
      `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${String(aj[k]) === String(v)}">${t}</button>`).join("")}</div></div>`;
    $("#ajustes").innerHTML =
      `<div class="ajuste"><span>Tamaño de letra</span><div class="segmentos"><button type="button" data-paso="-1" aria-label="Letra más chica">A−</button><button type="button" disabled>${aj.tam} px</button><button type="button" data-paso="1" aria-label="Letra más grande">A+</button></div></div>` +
      grupo("Letra", "letra", [["garamond", "Garamond"], ["georgia", "Georgia"], ["sans", "Sin serifa"], ["libro", "La del libro"]]) +
      grupo("Colores", "tema", [["auto", "Como el sistema"], ["light", "Claro"], ["sepia", "Sepia"], ["dark", "Oscuro"]]) +
      grupo("Interlineado", "interlineado", [[1.35, "Junto"], [1.6, "Normal"], [1.9, "Amplio"]]) +
      grupo("Ancho del texto", "ancho", [[30, "Angosto"], [36, "Normal"], [46, "Ancho"]]) +
      (APP || (tactil && document.fullscreenEnabled) ? grupo("Pantalla completa al leer", "pantalla", [["si", "Sí"], ["no", "No"]]) : "") +
      (lectura && lectura.bilingue ? grupo("Edición bilingüe", "bilingue", [["auto", "Automático"], ["lado", "Lado a lado"], ["inter", "Intercalado"], ["trad", "Solo traducción"], ["orig", "Solo original"]]) +
        `<p class="etq">Lado a lado necesita una pantalla ancha; en el celular se muestra intercalado.</p>` : "");
  }
  $("#ajustes").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.paso) aj.tam = Math.min(34, Math.max(13, aj.tam + 2 * b.dataset.paso));
    else if (b.dataset.k) aj[b.dataset.k] = isNaN(+b.dataset.v) ? b.dataset.v : +b.dataset.v;
    else return;
    try { localStorage.setItem("lector.ajustes", JSON.stringify(aj)); } catch {}
    conf.poner("ajustes", aj);
    aplicarAjustes(); pintarAjustes();
    if (aj.pantalla === "no") salirPantallaCompleta();
    else if (APP && lectura) pantallaCompleta();
    if (lectura) reajustar();
  });

  // ---------- lectura ----------
  let lectura = null; // { libro, ep, estado, i, recursos: Map, bloques: [], bilingue }
  const barraAlto = () => $("#vistaLectura header").offsetHeight || 56;

  let abrirN = 0, aperturaEnCurso;
  // Solo la apertura vigente puede descubrir la pantalla. La anterior puede terminar
  // más tarde si el lector vuelve atrás o pide otro libro mientras se arma la página.
  function iniciarApertura(texto){
    aperturaEnCurso?.();
    document.documentElement.setAttribute("data-abriendo", "");
    const listo = cargando(texto);
    const terminar = () => {
      listo();
      if (aperturaEnCurso !== terminar) return;
      aperturaEnCurso = null;
      document.documentElement.removeAttribute("data-abriendo");
    };
    aperturaEnCurso = terminar;
    return terminar;
  }
  // Una sola edición reciente, sin DOM, direcciones blob ni datos del lector. La huella
  // y la existencia del archivo se comprueban contra IndexedDB incluso al reabrir enseguida.
  let reciente, soltarReciente;
  function recordarEpub(libro, ep){
    clearTimeout(soltarReciente);
    reciente = null;
    if (!libro.sha || ep.pesoMaximo > 72 * 1024 * 1024) return;
    reciente = { id: libro.id, sha: libro.sha, ep };
    soltarReciente = setTimeout(() => { reciente = null; }, 90000);
  }
  async function prepararLibro(id){
    const [libro, arch] = await DB.leerLibro(id);
    if (!libro || !arch) throw new Error("Este libro ya no está en el dispositivo.");
    if (reciente?.id === id && reciente.sha === libro.sha) return { libro, ep: reciente.ep };
    reciente = null;
    return { libro, ep: await leerEpub(arch.blob) };
  }
  async function abrirLibro(id, ancla, preparado){
    const n = ++abrirN;
    pantallaCompleta(); // antes de cualquier await: el navegador la permite solo en respuesta a un toque
    const terminar = iniciarApertura("Abriendo libro…");
    try {
      const [{ libro, ep }, estado] = await Promise.all([preparado || prepararLibro(id), estadoDe(id)]);
      if (n !== abrirN) return;
      cerrarBusqueda(); cerrarLectura(false);
      lectura = { libro, ep, estado, i: 0, recursos: new Map(), bloques: [], bilingue: !!libro.bilingue };
      const L = lectura;
      if (libro.nuevaVersion) { libro.nuevaVersion = false; DB.poner("libros", libro); }
      $("#vistaBiblio").hidden = true; $("#vistaLectura").hidden = false;
      nativo("volumen", { activo: true }).catch(() => {});
      $("#tituloLectura").textContent = libro.titulo;
      document.title = libro.titulo + " · Lector Fénix";
      const destino = ancla || posicionGuardada(L);
      if (location.hash !== "#leer=" + encodeURIComponent(id)) history.pushState({ leer: id }, "", "#leer=" + encodeURIComponent(id));
      if (destino) await irAPosicion(destino, true);
      else await mostrarCapitulo(primerCapituloConTexto(), 0);
      if (n !== abrirN || lectura !== L) return;
      mostrarControles(false);
      hito(`abierto: ${libro.titulo}`);
      try {
        if (toast.hidden && !localStorage.getItem("lector.ayudaPaginas")) {
          aviso(`Toca los bordes o desliza para pasar de página${APP ? " (también con los botones de volumen)" : ""}; toca al centro para ver el menú.`, 7000);
          localStorage.setItem("lector.ayudaPaginas", "1");
        }
      } catch {}
      Nube.sincronizar(false);
    } catch (e) {
      if (n !== abrirN) return;
      console.warn(e);
      aviso("No se pudo abrir el libro", 7000, { tipo: "error", detalle: e.message });
      volverBiblioteca();
    } finally {
      terminar();
    }
  }
  // Se salta la portada y lo que no trae texto (la imagen de tapa no es un buen comienzo).
  function primerCapituloConTexto(){
    const sp = lectura.ep.spine;
    lectura.ep.extraer(sp.slice(0, 4).map(s => s.href));
    for (let i = 0; i < Math.min(sp.length, 4); i++) {
      try { const t = lectura.ep.txt(sp[i].href).replace(/<[^>]+>/g, " "); if (norm(t).length > 200) return i; } catch {}
    }
    return 0;
  }
  function cerrarLectura(pintar = true){
    if (!lectura) return;
    terminarVuelta();
    clearTimeout(reajT);
    clearTimeout(lectura.piesT);
    gesto = null;
    guardarPosicion(true);
    if (pintar) recordarEpub(lectura.libro, lectura.ep);
    for (const u of lectura.recursos.values()) URL.revokeObjectURL(u);
    lectura = null;
    $("#texto").innerHTML = "";
    if (pintar) pintarBiblioteca();
  }
  function volverBiblioteca(){
    abrirN++;
    aperturaEnCurso?.();
    cerrarBusqueda();
    cerrarSeleccion();
    cerrarLectura();
    mostrarControles(false); salirPantallaCompleta(); pantallaEncendida(false);
    nativo("volumen", { activo: false }).catch(() => {});
    $("#vistaLectura").hidden = true; $("#vistaBiblio").hidden = false;
    document.title = "Lector Fénix";
    if (location.hash.startsWith("#leer=")) history.replaceState(null, "", location.pathname);
    aplicarAjustes();
    Nube.sincronizar(false);
  }
  $("#btnVolver").onclick = volverBiblioteca;
  window.addEventListener("popstate", () => {
    const m = location.hash.match(/^#leer=(.+)$/);
    if (!m) { if (lectura || aperturaEnCurso) volverBiblioteca(); return; }
    let id;
    try { id = decodeURIComponent(m[1]); }
    catch { volverBiblioteca(); aviso("Este enlace no abre un libro válido."); return; }
    if (!lectura || lectura.libro.id !== id) abrirLibro(id);
  });

  function urlRecurso(ruta){
    const L = lectura;
    if (L.recursos.has(ruta)) return L.recursos.get(ruta);
    const b = L.ep.bytes(ruta);
    const u = b ? URL.createObjectURL(new Blob([b], { type: tipoImagen(ruta) })) : "data:,";
    L.recursos.set(ruta, u);
    return u;
  }

  // CSS del libro acotado a #texto: cada selector pasa a «#texto <selector>» y html/body a #texto.
  function cssAcotado(texto, rutaCss){
    texto = texto.replace(/@import[^;]*;/g, "").replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) =>
      /^data:/.test(u) ? m : /^(https?:)?\/\//.test(u) ? 'url("data:,")' : `url("${urlRecurso(resolver(dirDe(rutaCss), u).ruta)}")`);
    let hoja;
    try { hoja = new CSSStyleSheet(); hoja.replaceSync(texto); } catch { return ""; }
    const sel = s => s.split(",").map(x => {
      x = x.trim().replace(/(^|[\s>+~])(html|body)(?=$|[\s>+~.#:[])/gi, "$1").replace(/^[\s>+~]+/, "").trim();
      // html y body del libro van al capítulo, no a #texto: un margen o relleno en #texto corre las
      // columnas y la página se ve cortada a la derecha.
      return x ? `#texto ${x}` : "#texto .lx-cap";
    }).join(", ");
    const regla = r => {
      if (r instanceof CSSStyleRule) {
        // Nada de fijar posiciones ni tapar la barra: el libro no manda en el marco del lector.
        const css = r.style.cssText.replace(/(^|;)\s*position\s*:\s*(fixed|sticky)[^;]*/gi, "$1");
        return `${sel(r.selectorText)}{${css}}`;
      }
      if (r instanceof CSSMediaRule) return `@media ${r.media.mediaText}{${[...r.cssRules].map(regla).join("")}}`;
      if (r instanceof CSSFontFaceRule) return r.cssText;
      if (typeof CSSSupportsRule !== "undefined" && r instanceof CSSSupportsRule) return `@supports ${r.conditionText}{${[...r.cssRules].map(regla).join("")}}`;
      return "";
    };
    return [...hoja.cssRules].map(regla).join("\n");
  }

  const PROHIBIDOS = "script,style,link,meta,iframe,frame,frameset,object,embed,form,input,button,textarea,select,base,noscript,audio,video,source,track,title,head";
  // Desarma el capítulo y lo deja seguro: sin scripts ni eventos, imágenes desde el propio EPUB,
  // enlaces internos como data-ir y los id con prefijo para que no choquen con los del lector.
  function prepararCapitulo(i){
    const L = lectura, it = L.ep.spine[i];
    const fuente = L.ep.txt(it.href);
    let doc = new DOMParser().parseFromString(fuente, /html\+xml|xml/.test(it.tipo) ? "application/xhtml+xml" : "text/html");
    if (!doc.body || doc.querySelector("parsererror")) doc = new DOMParser().parseFromString(fuente, "text/html");
    const base = dirDe(it.href);
    let css = "";
    for (const l of $$("link", doc)) {
      if (!/stylesheet/i.test(l.getAttribute("rel") || "")) continue;
      const r = resolver(base, l.getAttribute("href") || "").ruta;
      try { css += cssAcotado(L.ep.txt(r), r) + "\n"; } catch {}
    }
    for (const s of $$("style", doc)) css += cssAcotado(s.textContent, it.href) + "\n";
    const cuerpo = doc.body;
    $$(PROHIBIDOS, cuerpo).forEach(e => e.remove());
    // Un solo recorrido del ZIP para las ilustraciones del capítulo, incluidas las de SVG.
    const imagenes = $$("img, image", cuerpo).map(e => e.getAttribute("src") || e.getAttribute("href") || e.getAttribute("xlink:href"));
    L.ep.extraer(imagenes.filter(s => s && !/^(data:|https?:)/i.test(s)).map(s => resolver(base, s).ruta));
    for (const e of [cuerpo, ...cuerpo.querySelectorAll("*")]) {
      for (const at of [...e.attributes]) {
        const n = at.name.toLowerCase();
        if (n.startsWith("on") || n === "srcset" || n === "autofocus" || n === "contenteditable" || n === "tabindex") e.removeAttribute(at.name);
        else if (n === "style" && /url\(|position\s*:\s*(fixed|sticky)|expression/i.test(at.value)) e.removeAttribute(at.name);
        else if (n === "id") e.setAttribute("id", "e_" + at.value);
      }
      const tag = e.localName;
      if (tag === "img") { const s = e.getAttribute("src"); e.setAttribute("src", s && !/^data:/.test(s) ? (/^https?:/.test(s) ? "data:," : urlRecurso(resolver(base, s).ruta)) : (s || "data:,")); e.setAttribute("loading", "lazy"); }
      if (tag === "image") {
        for (const k of ["href", "xlink:href"]) { const s = e.getAttribute(k); if (s) e.setAttribute(k, /^https?:/.test(s) ? "data:," : urlRecurso(resolver(base, s).ruta)); }
      }
      if (tag === "a") {
        const h = e.getAttribute("href");
        if (!h) continue;
        if (/^(https?:|mailto:)/i.test(h)) { e.setAttribute("target", "_blank"); e.setAttribute("rel", "noopener noreferrer"); }
        else if (/^javascript:/i.test(h)) e.removeAttribute("href");
        else { const r = resolver(base, h); e.dataset.ir = (r.ruta || it.href) + "#" + r.frag; e.setAttribute("href", "#"); }
      }
    }
    const div = document.createElement("div");
    div.className = "lx-cap";
    if (doc.documentElement.getAttribute("lang") || doc.documentElement.getAttribute("xml:lang")) div.lang = doc.documentElement.getAttribute("lang") || doc.documentElement.getAttribute("xml:lang");
    div.append(...[...cuerpo.childNodes].map(n => document.importNode(n, true)));
    separarLlamadas(div);
    return { div, css };
  }
  // Dos llamadas seguidas (15 y 16) se leían «1516»: la segunda lleva una coma delante (él, 24-dic-2026). Va
  // por CSS (.lx-coma) y no como texto: no mueve subrayados, marcadores ni búsquedas.
  function separarLlamadas(raiz){
    const entera = a => a.parentElement.localName === "sup" && norm(a.parentElement.textContent) === norm(a.textContent) ? a.parentElement : a;
    for (const a of $$("a[data-ir]", raiz)) {
      if (!/^\s*\d+\s*$/.test(a.textContent) || !esLlamada(a)) continue;
      let ant = entera(a).previousSibling;
      while (ant && !norm(ant.textContent)) ant = ant.previousSibling;
      if (!ant || ant.nodeType !== 1 || !/^\s*\d+\s*$/.test(ant.textContent)) continue;
      const previa = ant.matches("a[data-ir]") ? ant : $("a[data-ir]", ant);
      if (previa && esLlamada(previa)) ($("sup", a) || a).classList.add("lx-coma");
    }
  }

  // Edición bilingüe de Fénix: cada <p class="orig" lang="xx"> sigue a su párrafo traducido. Se arma
  // un par por cada uno para poder mostrarlos lado a lado, intercalados o uno solo.
  function emparejar(raiz){
    const origs = $$(".orig", raiz);
    if (!origs.length) return null;
    const idiomas = new Set();
    for (const o of origs) {
      if (o.lang) idiomas.add(o.lang);
      const prev = o.previousElementSibling;
      if (!prev || prev.classList.contains("orig") || prev.classList.contains("lx-par")) continue;
      const par = document.createElement("div"); par.className = "lx-par";
      prev.before(par); prev.classList.add("lx-trad"); par.append(prev, o);
    }
    return [...idiomas][0] || "";
  }
  const NOMBRE_IDIOMA = { fr: "Original francés", en: "Original inglés", la: "Original latino", it: "Original italiano", de: "Original alemán", pt: "Original portugués", es: "Original" };

  async function mostrarCapitulo(i, pagina, provisional = false, destino = null){
    if (!provisional) terminarVuelta();
    const L = lectura; if (!L) return false;
    const cambio = L.cambioCapitulo = (L.cambioCapitulo || 0) + 1;
    i = Math.max(0, Math.min(L.ep.spine.length - 1, i));
    cerrarSeleccion(); cerrarFlotante();
    // El capítulo siguiente queda preparado de antemano (abajo): el cambio de capítulo no espera desarmarlo.
    let prep = L.previo && L.previo.i === i ? L.previo.prep : null;
    L.previo = null;
    try { prep = prep || prepararCapitulo(i); }
    catch (e) { console.warn(e); prep = { div: Object.assign(document.createElement("p"), { textContent: "Este capítulo no se pudo mostrar." }), css: "" }; }
    L.i = i;
    const texto = $("#texto");
    texto.innerHTML = "";
    texto.lang = (L.libro.idioma || "es").slice(0, 2);
    const estilo = document.createElement("style"); estilo.textContent = prep.css;
    texto.append(estilo);
    const idioma = emparejar(prep.div);
    if (idioma !== null) {
      L.bilingue = true;
      const cab = document.createElement("div"); cab.className = "lx-idiomas"; cab.setAttribute("aria-hidden", "true");
      cab.innerHTML = `<span>Traducción</span><span>${esc(NOMBRE_IDIOMA[idioma.slice(0, 2)] || "Original")}</span>`;
      texto.append(cab);
    }
    // Marca el final del texto: su columna dice cuántas páginas tiene el capítulo.
    const fin = document.createElement("span"); fin.className = "lx-fin"; fin.setAttribute("aria-hidden", "true");
    prep.div.append(fin);
    // Con el marco vacío fijamos las columnas antes de insertar el capítulo. Así la primera
    // medición de fuentes no tiene que distribuir todo el texto a un ancho provisional.
    aplicarAjustes();
    ajustarColumnas(L);
    texto.append(prep.div);
    fondoPortada(prep.div, i);
    // Sin carga diferida: en columnas las imágenes quedan fuera de la pantalla y no cargarían nunca. La que
    // llega tarde cambia el alto del texto y se vuelve a paginar.
    const pendientes = [];
    for (const im of $$("img", prep.div)) {
      im.removeAttribute("loading");
      if (!im.complete) pendientes.push(new Promise(ok => {
        im.addEventListener("load", () => {
          ok();
          if (lectura === L && L.cambioCapitulo === cambio) reajustar();
        }, { once: true });
        im.addEventListener("error", ok, { once: true });
      }));
    }
    // Dar tiempo a obtener el tamaño de las imágenes locales antes de situar la cita. Una
    // imagen tardía se sigue atendiendo, sin demorar indefinidamente el resto del capítulo.
    L.imagenesListas = pendientes.length ? Promise.race([Promise.all(pendientes), espera(aperturaEnCurso ? 3000 : 80)]) : null;
    // Bloques de texto sin otro bloque adentro (un li con párrafos cuenta por sus párrafos): en orden y
    // sin anidar; las posiciones guardadas antes de las páginas (21-nov-2026) apuntan a uno de ellos.
    const BLOQUE = "p, h1, h2, h3, h4, h5, h6, li, blockquote, pre, dt, dd, td, figcaption";
    L.bloques = $$(BLOQUE, prep.div).filter(e => !e.querySelector(BLOQUE) && norm(e.textContent));
    pintarMarcas();
    if (!provisional) actualizarCapitulo();
    await maquetar(pagina === "fin" ? Infinity : pagina || 0, provisional);
    if (lectura !== L || L.cambioCapitulo !== cambio) return false;
    const p = pagina === "fin" ? L.paginas - 1 : (pagina || 0);
    if (provisional) {
      L.pag = p;
      mostrarPagina(p);
    } else {
      if (destino) situarPosicion(destino);
      else irPagina(p);
      prepararCapituloSiguiente();
    }
    return true;
  }
  function actualizarCapitulo(){
    const L = lectura;
    $("#capAnterior").disabled = L.i === 0;
    $("#capSiguiente").disabled = L.i === L.ep.spine.length - 1;
    $("#capActual").textContent = tituloCapitulo();
  }
  function prepararCapituloSiguiente(){
    const L = lectura, i = L.i, cambio = L.cambioCapitulo;
    // Con el capítulo ya a la vista, se prepara el siguiente (él, 25-nov-2026: «se queda pegado al cambiar de capítulo»).
    setTimeout(() => {
      if (lectura !== L || L.cambioCapitulo !== cambio || L.previo || i + 1 >= L.ep.spine.length) return;
      try { L.previo = { i: i + 1, prep: prepararCapitulo(i + 1) }; } catch {}
    }, 400);
  }
  $("#capAnterior").onclick = async () => { if (!lectura) return; await mostrarCapitulo(lectura.i - 1, 0); guardarPosicion(); };
  $("#capSiguiente").onclick = async () => { if (!lectura) return; await mostrarCapitulo(lectura.i + 1, 0); guardarPosicion(); };

  // Portada (un capítulo que es solo una imagen): toda la pantalla toma el color del borde de la imagen, sin
  // franjas del fondo del lector alrededor (él, 24-nov-2026).
  async function fondoPortada(div, i){
    const v = $("#vistaLectura"), L = lectura;
    delete v.dataset.portada; v.style.removeProperty("--bg-portada");
    const imgs = $$("img, image", div);
    if (imgs.length !== 1 || norm(div.textContent)) return;
    const im = imgs[0], src = im.getAttribute("src") || im.getAttribute("href") || im.getAttribute("xlink:href");
    if (!src || src === "data:,") return;
    const pintar = (r, gr, b) => {
      if (lectura !== L || L.i !== i) return;
      v.style.setProperty("--bg-portada", `rgb(${r},${gr},${b})`);
      v.dataset.portada = 0.299 * r + 0.587 * gr + 0.114 * b > 140 ? "claro" : "oscuro";
    };
    // Las portadas de Fénix (portadas.py) traen su fondo como un rect del SVG: ese es el color.
    const fondo = $("svg rect[fill]", div);
    if (fondo && /^#[0-9a-f]{6}$/i.test(fondo.getAttribute("fill"))) {
      const h = fondo.getAttribute("fill");
      return pintar(...[1, 3, 5].map(k => parseInt(h.slice(k, k + 2), 16)));
    }
    try {
      const img = new Image(); img.src = src; await img.decode();
      // Puntos a 1 px del borde, a lo largo de los cuatro lados; la mediana descarta un marco o un detalle.
      const W = 200, H = Math.max(1, Math.round(W * img.naturalHeight / img.naturalWidth));
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const g = c.getContext("2d"); g.drawImage(img, 0, 0, W, H);
      const pts = [];
      for (let f = 0.05; f < 1; f += 0.1) pts.push([f * W, 1], [f * W, H - 2], [1, f * H], [W - 2, f * H]);
      const px = pts.map(([x, y]) => g.getImageData(Math.floor(x), Math.floor(y), 1, 1).data);
      const med = k => { const v = px.map(p => p[k]).sort((a, b) => a - b); return v[v.length >> 1]; };
      pintar(med(0), med(1), med(2));
    } catch {}
  }

  // ---------- páginas ----------
  // Mide la hoja y arma las columnas: una página por pantalla, o dos (libro abierto) en pantalla ancha y
  // apaisada. Corre al abrir un capítulo, al girar el teléfono, al cambiar la letra y al cargar una imagen.
  var bordesListos = Promise.resolve();
  function ajustarColumnas(L){
    const v = $("#vistaLectura"), hoja = $("#hoja"), marco = $("#marco"), texto = $("#texto");
    const lado = innerWidth < 500 ? 18 : 28, gap = 2 * lado;
    L.anchoHoja = hoja.clientWidth;
    L.altoHoja = hoja.clientHeight;
    const disp = Math.max(160, L.anchoHoja - 2 * lado);
    const ladoAlado = v.dataset.bilingue === "lado";
    const anchoCol = aj.ancho * aj.tam * (ladoAlado ? 1.9 : 1);
    const dos = !ladoAlado && innerWidth >= 900 && innerWidth > innerHeight && disp >= 1.6 * anchoCol + gap;
    const col = dos ? Math.min(anchoCol, (disp - gap) / 2) : Math.min(anchoCol, disp);
    const ancho = Math.floor(dos ? 2 * col + gap : col);
    marco.style.width = texto.style.width = ancho + "px";
    texto.style.columnCount = dos ? 2 : 1;
    texto.style.columnGap = gap + "px";
    v.style.setProperty("--alto-pag", Math.floor(L.altoHoja * 0.96) + "px");
    L.paso = ancho + gap;
    return { texto, col, gap, dos };
  }
  async function maquetar(hasta = Infinity, provisional = false){
    const L = lectura; if (!L) return;
    const cambio = L.cambioCapitulo;
    L.pies = null;
    // Se fuerza el armado antes de esperar las letras: sin eso la cursiva de un capítulo nuevo aún no se pedía,
    // fonts.ready salía al tiro, se medía con otra letra y las notas quedaban corridas (él, 25-nov-2026).
    void $("#texto").offsetHeight;
    // En la app, se pagina con los bordes del teléfono ya puestos: si no, la primera página se armaba con otro
    // alto y una línea aparecía bajo el pie hasta que se volvía a paginar (él, 3-dic-2026).
    await Promise.all([
      Promise.race([bordesListos, espera(1500)]).catch(() => {}),
      Promise.race([document.fonts.ready, espera(aperturaEnCurso ? 3000 : 800)]).catch(() => {}),
      L.imagenesListas,
    ]);
    if (lectura !== L || L.cambioCapitulo !== cambio) return;
    // Las fuentes, imágenes y bordes llegados durante la espera ya entran en esta medición.
    clearTimeout(reajT);
    L.imagenesListas = null;
    quitarPies();
    const { texto, col, gap, dos } = ajustarColumnas(L);
    try { const p = ponerPies(texto.clientHeight, col + gap); L.pies = p ? { seguir: p, cols: dos ? 2 : 1, hasta: -1 } : null; }
    catch (e) { console.warn("Notas al pie:", e); quitarPies(); }
    // Solo la hoja de destino (una o dos columnas) necesita sus notas antes de mostrarse.
    // El resto avanza en segundo plano. Al retroceder desde otro capítulo sí hace falta el final.
    if (L.pies) asegurarPies(hasta);
    else contarPaginas();
    if (!provisional) piesDeFondo();
  }
  function contarPaginas(){
    const L = lectura, f = $("#texto .lx-fin");
    L.paginas = f ? Math.max(1, Math.floor((f.getBoundingClientRect().left - $("#texto").getBoundingClientRect().left + 2) / L.paso) + 1) : 1;
    L.cachePag = new Map();
  }
  // Pone las notas al pie que faltan hasta la página p (sin p, todas). Devuelve si ya están todas.
  function asegurarPies(p = Infinity, plazo = Infinity){
    const L = lectura; if (!L?.pies) return true;
    if (p <= L.pies.hasta) return false;
    L.paginas = 1e6; // paginaDeRect no recorta mientras se ponen las notas
    let listo;
    try { listo = L.pies.seguir(p === Infinity ? Infinity : (p + 1) * L.pies.cols - 1, plazo); }
    catch (e) { console.warn("Notas al pie:", e); listo = true; }
    if (listo) L.pies = null;
    else if (plazo === Infinity) L.pies.hasta = p;
    contarPaginas();
    return !L.pies;
  }
  function piesDeFondo(){
    const L = lectura, p = L && L.pies; if (!p) return;
    clearTimeout(L.piesT);
    L.piesT = setTimeout(() => {
      if (lectura !== L || L.pies !== p) return;
      if (vuelta || (gesto && Date.now() - gesto.t < 600)) { piesDeFondo(); return; }
      asegurarPies(Infinity, 10);
      actualizarProgreso();
      piesDeFondo();
    }, 40);
  }
  let vuelta;
  const reducirMovimiento = matchMedia("(prefers-reduced-motion: reduce)");
  function terminarVuelta(reintentarCapitulo = false){
    if (!vuelta) return;
    const actual = vuelta;
    vuelta = undefined;
    delete document.documentElement.dataset.vuelta;
    delete document.documentElement.dataset.arrastre;
    actual.transicion.skipTransition();
    if (actual.capitulo !== undefined) {
      if (actual.confirmada && actual.vistaPrevia) {
        actualizarCapitulo();
        aplicarPagina(lectura.pag);
        piesDeFondo();
        prepararCapituloSiguiente();
      } else {
        actual.restaurar?.();
        if (actual.confirmada && reintentarCapitulo) cambiarCapitulo(actual.paso);
      }
    } else if (actual.confirmada && !actual.aplicada) aplicarPagina(actual.p);
    else if (actual.vistaPrevia) mostrarPagina(lectura.pag);
    if (actual.reajustar) reajustar();
  }
  function irPagina(p, ancla = null){
    terminarVuelta();
    aplicarPagina(p, ancla);
  }
  function aplicarPagina(p, ancla = null){
    const L = lectura; if (!L) return;
    if (L.pies) asegurarPies(Math.round(p) || 0);
    L.pag = Math.max(0, Math.min(L.paginas - 1, Math.round(p) || 0));
    mostrarPagina(L.pag);
    cerrarFlotante();
    // El ancla se toma acá y no al girar o cambiar la letra: para entonces el texto ya se movió. Al
    // repaginar se conserva la de antes (va en algún lugar de la página nueva); si se tomara de nuevo, cada
    // cambio de letra la correría hacia atrás.
    L.ancla = ancla || posicionActual();
    actualizarProgreso();
    guardarPosicion();
    pantallaEncendida(true);
  }
  function mostrarPagina(p){
    $("#texto").style.transform = `translateX(${-p * lectura.paso}px)`;
  }
  function previsualizarCapitulo(actual){
    const origen = actual.origen = lectura;
    const texto = $("#texto"), marco = $("#marco"), vista = $("#vistaLectura");
    const contenido = [...texto.childNodes], estiloTexto = texto.style.cssText, estiloMarco = marco.style.cssText;
    const portada = vista.dataset.portada, fondo = vista.style.getPropertyValue("--bg-portada");
    const alto = vista.style.getPropertyValue("--alto-pag");
    // Se conserva el DOM paginado para deshacer el gesto sin volver a medir ni perder las notas al pie.
    actual.restaurar = () => {
      lectura = origen;
      texto.replaceChildren(...contenido);
      texto.style.cssText = estiloTexto;
      marco.style.cssText = estiloMarco;
      if (portada === undefined) delete vista.dataset.portada;
      else vista.dataset.portada = portada;
      vista.style.setProperty("--bg-portada", fondo);
      vista.style.setProperty("--alto-pag", alto);
      aplicarAjustes();
      piesDeFondo();
    };
    lectura = { ...origen, piesT: null };
    // El capítulo preparado se consume una vez: su DOM se modifica al paginarlo.
    if (origen.previo?.i === actual.capitulo) origen.previo = null;
    return mostrarCapitulo(actual.capitulo, actual.p, true);
  }
  const puedeGirar = () => !reducirMovimiento.matches && typeof document.startViewTransition === "function";
  const preparandoVuelta = () => vuelta?.capitulo !== undefined && vuelta.confirmada && !vuelta.vistaPrevia;
  function voltearPagina(p, paso, arrastre = false, capitulo){
    document.documentElement.dataset.vuelta = paso > 0 ? "adelante" : "atras";
    document.documentElement.toggleAttribute("data-arrastre", arrastre);
    const actual = { p, paso, capitulo, arrastre, avance: 0,
      ancho: arrastre ? $("#marco").clientWidth : 0, confirmada: arrastre ? null : true };
    actual.transicion = document.startViewTransition(async () => {
      if (vuelta !== actual) return;
      if (capitulo !== undefined) {
        actual.vistaPrevia = await previsualizarCapitulo(actual);
      } else if (arrastre) {
        if (lectura.pies) asegurarPies(p);
        mostrarPagina(p);
        actual.vistaPrevia = true;
      } else {
        aplicarPagina(p);
        actual.aplicada = true;
      }
    });
    vuelta = actual;
    const limpiar = () => { if (vuelta === actual) terminarVuelta(true); };
    actual.transicion.ready.then(() => {
      if (!arrastre || vuelta !== actual) return;
      actual.animacion = document.getAnimations().find(a => a.animationName === "voltear-hoja");
      if (!actual.animacion) { limpiar(); return; }
      actual.duracion = actual.animacion.effect.getComputedTiming().duration;
      moverVuelta(actual, actual.avance);
      if (actual.confirmada !== null) soltarVuelta(actual, actual.confirmada);
    }, () => {});
    actual.transicion.finished.then(limpiar, limpiar);
    return actual;
  }
  function moverVuelta(actual, avance){
    actual.avance = avance;
    if (!actual.animacion) return;
    // La anchura visible es proporcional al coseno del giro. Su inversa hace que el canto siga al dedo.
    const giro = actual.paso > 0 ? Math.acos(1 - avance) : Math.asin(avance);
    actual.animacion.currentTime = Math.min(.9999, giro / (Math.PI / 2)) * actual.duracion;
  }
  function soltarVuelta(actual, confirmar){
    actual.confirmada = confirmar;
    if (!actual.animacion) {
      if (!confirmar) terminarVuelta();
      return;
    }
    if (!confirmar && !actual.avance) { terminarVuelta(); return; }
    const a = actual.animacion;
    a.playbackRate = confirmar ? 1 : -1;
    a.play();
    a.finished.then(() => { if (vuelta === actual) terminarVuelta(); }, () => {});
  }
  let ocupado = false;
  const siguiente = () => pasarPagina(1);
  const anterior = () => pasarPagina(-1);
  function pasarPagina(paso){
    if (!lectura || aperturaEnCurso || ocupado || preparandoVuelta()) return;
    gesto = null;
    const enCurso = !!vuelta;
    terminarVuelta();
    const L = lectura;
    const p = L.pag + paso;
    if (p >= 0 && p < L.paginas) {
      // En Android el toque y el volumen cambian de hoja en el mismo evento. El arrastre
      // conserva el giro que sigue al dedo y se puede cancelar antes de soltar.
      if (APP || enCurso || !puedeGirar()) aplicarPagina(p);
      else voltearPagina(p, paso);
      return;
    }
    return cambiarCapitulo(paso);
  }
  async function cambiarCapitulo(paso){
    const L = lectura; if (!L || ocupado) return;
    const i = L.i + paso;
    if (i < 0) return;
    if (i >= L.ep.spine.length) { aviso("Fin del libro."); return; }
    ocupado = true;
    try { await mostrarCapitulo(i, paso > 0 ? 0 : "fin"); } finally { ocupado = false; }
  }
  let reajT;
  function reajustar(){
    clearTimeout(reajT);
    // La primera maquetación ya medirá estos cambios. No iniciar otra sin la cita
    // mientras se esperan las fuentes, las imágenes o los bordes del teléfono.
    if (aperturaEnCurso && !lectura?.ancla) return;
    reajT = setTimeout(async () => {
      const L = lectura; if (!L) return;
      if (vuelta?.arrastre) { vuelta.reajustar = true; return; }
      const ancla = L.ancla, cambio = L.cambioCapitulo;
      await maquetar(L.pag || 0);
      if (lectura === L && L.cambioCapitulo === cambio) irPagina(ancla ? paginaDePos(ancla) : L.pag, ancla);
    }, 150);
  }
  // La línea recorre el libro entero (0 a 1000, por tamaño de cada capítulo): al arrastrar muestra a qué
  // capítulo llega y, al soltar, va ahí (él, 23-nov-2026: antes era solo el capítulo actual).
  function puntoDelLibro(f){
    const { spine, total } = lectura.ep, punto = Math.max(0, Math.min(1, f)) * total;
    let i = 0, fin = spine.length - 1;
    while (i < fin) {
      const m = (i + fin + 1) >> 1;
      if (spine[m].inicio <= punto) i = m; else fin = m - 1;
    }
    return { i, frac: Math.min(1, (punto - spine[i].inicio) / (spine[i].tam || 1)) };
  }
  $("#deslizador").addEventListener("input", e => {
    if (!lectura) return;
    const f = +e.target.value / 1000, { i } = puntoDelLibro(f);
    $("#capActual").textContent = tituloDe(i);
    $("#paginaTxt").textContent = `${Math.round(f * 100)} % del libro`;
  });
  $("#deslizador").addEventListener("change", async e => {
    const L = lectura; if (!L) return;
    const { i, frac } = puntoDelLibro(+e.target.value / 1000);
    if (i !== L.i && !await mostrarCapitulo(i, 0)) return;
    if (lectura !== L) return;
    asegurarPies();
    irPagina(Math.floor(frac * L.paginas));
    $("#capActual").textContent = tituloCapitulo();
    guardarPosicion();
  });
  function mostrarControles(si, teclado = false){
    const barra = $("#barraLectura"), pie = $("#controlesPie"), boton = $("#btnComandos");
    const focoDentro = barra.contains(document.activeElement) || pie.contains(document.activeElement);
    $("#vistaLectura").toggleAttribute("data-controles", !!si);
    if (!si && focoDentro) boton.focus({ preventScroll: true });
    barra.inert = pie.inert = !si;
    boton.tabIndex = si ? -1 : 0;
    boton.setAttribute("aria-expanded", !!si);
    if (si && teclado) $("#btnVolver").focus({ preventScroll: true });
  }
  $("#btnComandos").onclick = () => mostrarControles(true, true);

  // ---------- toques y deslizar ----------
  // Tercio izquierdo: página anterior; tercio derecho: siguiente; centro: muestra u oculta los controles.
  // El gesto horizontal mueve el canto de la hoja; solo se guarda el cambio si se confirma al soltar.
  let gesto = null;
  const hoja = $("#hoja");
  // La página nunca se desplaza: al arrastrar una selección hacia arriba, Android corría #vistaLectura o #marco
  // (overflow:hidden se deja desplazar por código) y la página quedaba a medias, con los tiradores fuera de
  // lugar (él, 26-nov-2026). El CSS usa overflow:clip; esto cubre un WebView que no lo conozca.
  for (const e of [$("#vistaLectura"), hoja, $("#marco")]) e.addEventListener("scroll", () => { if (e.scrollTop || e.scrollLeft) e.scrollTop = e.scrollLeft = 0; });
  hoja.addEventListener("pointerdown", e => {
    if (!lectura || aperturaEnCurso || preparandoVuelta() || !e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
    gesto = { id: e.pointerId, libro: lectura.libro, x: e.clientX, y: e.clientY, t: Date.now(), tipo: e.pointerType, arrastre: false,
      flotante: !$("#nota-flotante").hidden, sel: !getSelection().isCollapsed, sobre: !!e.target.closest("a[data-ir], a[href^='http'], mark[data-n]") };
  });
  hoja.addEventListener("pointermove", e => {
    const g = gesto; if (!g || e.pointerId !== g.id || g.tipo === "mouse" || lectura?.libro !== g.libro || ocupado) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    if (!g.arrastre) {
      if (Math.abs(dx) < 12 || Math.abs(dx) < 1.2 * Math.abs(dy) || !getSelection().isCollapsed) return;
      g.arrastre = true;
      hoja.setPointerCapture(e.pointerId);
    }
    if (!puedeGirar()) return;
    const paso = dx <= 0 ? 1 : -1;
    if (!g.vuelta || g.vuelta.paso !== paso) {
      if (Math.abs(dx) < 12) {
        if (g.vuelta && vuelta === g.vuelta) moverVuelta(g.vuelta, 0);
        return;
      }
      terminarVuelta();
      const L = lectura, p = L.pag + paso, i = L.i + paso;
      if (p >= 0 && p < L.paginas) g.vuelta = voltearPagina(p, paso, true);
      else g.vuelta = i >= 0 && i < L.ep.spine.length ? voltearPagina(paso > 0 ? 0 : "fin", paso, true, i) : null;
    }
    if (g.vuelta && vuelta === g.vuelta) {
      moverVuelta(g.vuelta, Math.min(1, Math.abs(dx) / Math.max(1, g.vuelta.ancho)));
    }
  });
  hoja.addEventListener("pointerup", e => {
    const g = gesto;
    if (!g || e.pointerId !== g.id) return;
    gesto = null;
    if (lectura?.libro !== g.libro) return;
    if (g.arrastre) {
      const dx = e.clientX - g.x, distancia = Math.abs(dx);
      const rapido = distancia / Math.max(1, Date.now() - g.t) > 0.35;
      const confirmar = distancia > 50 || (distancia > 20 && rapido);
      const paso = dx <= 0 ? 1 : -1;
      if (g.vuelta && vuelta === g.vuelta) {
        soltarVuelta(g.vuelta, confirmar && g.vuelta.paso === paso);
        if (!confirmar || g.vuelta.paso === paso) return;
      }
      if (confirmar) pasarPagina(paso);
      return;
    }
    if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 10 || Date.now() - g.t > 600 || g.sobre || g.flotante) return;
    if (g.sel || !getSelection().isCollapsed) { getSelection().removeAllRanges(); return; }
    tocar(e.clientX);
  });
  function cancelarGesto(e){
    const g = gesto;
    if (!g || e.pointerId !== g.id) return;
    gesto = null;
    if (g.vuelta && vuelta === g.vuelta) soltarVuelta(g.vuelta, false);
  }
  hoja.addEventListener("pointercancel", cancelarGesto);
  hoja.addEventListener("lostpointercapture", e => { if (e.target === hoja) cancelarGesto(e); });
  function tocar(x){
    if ($("#vistaLectura").hasAttribute("data-controles")) { mostrarControles(false); return; }
    const r = $("#hoja").getBoundingClientRect(), f = (x - r.left) / r.width;
    if (f < 0.3) anterior(); else if (f > 0.7) siguiente(); else mostrarControles(true);
    // Android ya la mantiene al entrar en lectura y al recuperar el foco.
    if (!APP) pantallaCompleta();
  }
  let ruedaT = 0;
  hoja.addEventListener("wheel", e => {
    if (!lectura) return;
    e.preventDefault();
    const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (Math.abs(d) < 8 || Date.now() - ruedaT < 300) return;
    ruedaT = Date.now();
    if (d > 0) siguiente(); else anterior();
  }, { passive: false });
  document.addEventListener("keydown", e => {
    if (!lectura || e.target.closest("input, textarea, select, button, a, [contenteditable], dialog") || e.altKey || e.ctrlKey || e.metaKey) return;
    if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); siguiente(); }
    else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); anterior(); }
  });
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape" || $("dialog[open]")) return;
    if (aperturaEnCurso) volverBiblioteca();
    else if (lectura) mostrarControles(false, true);
  });
  // App de Android: volumen abajo, página siguiente; volumen arriba, anterior (MainActivity.dispatchKeyEvent).
  if (APP) addEventListener("lectorVolumen", e => {
    if (!lectura || aperturaEnCurso || $("dialog[open]")) return;
    if (e.paso > 0) siguiente(); else anterior();
    setTimeout(() => hito(`volumen ${e.paso}: capítulo ${lectura && lectura.i} página ${lectura && lectura.pag}`), 400);
  });

  // ---------- pantalla completa y pantalla encendida ----------
  const tactil = matchMedia("(pointer: coarse)").matches;
  const instalado = () => matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches || navigator.standalone === true;
  function pantallaCompleta(){
    // En la app, la de Android: sin barra de estado ni botones de navegación (vuelven deslizando del borde).
    if (APP) {
      if (aj.pantalla !== "no") {
        // Medir el área de lectura ya sin barras, en paralelo con la apertura del EPUB.
        bordesListos = nativo("pantallaCompleta", { activa: true }).then(ajustarBordes).catch(() => {});
      }
      return;
    }
    if (aj.pantalla === "no" || !tactil || !document.fullscreenEnabled || document.fullscreenElement || matchMedia("(display-mode: fullscreen)").matches) return;
    try { document.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(() => {}); } catch {}
  }
  function salirPantallaCompleta(){ if (APP) nativo("pantallaCompleta", { activa: false }).then(() => setTimeout(ajustarBordes, 400)).catch(() => {}); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }
  // La pantalla no se apaga mientras se lee; si pasan diez minutos sin cambiar de página, vuelve a apagarse sola.
  let despierta = null, despiertaT;
  async function pantallaEncendida(si){
    clearTimeout(despiertaT);
    try {
      if (si) {
        despiertaT = setTimeout(() => pantallaEncendida(false), 10 * 60e3);
        if (!despierta && "wakeLock" in navigator && document.visibilityState === "visible") {
          despierta = await navigator.wakeLock.request("screen");
          despierta.addEventListener("release", () => { despierta = null; });
        }
      } else if (despierta) { const d = despierta; despierta = null; await d.release(); }
    } catch {}
  }

  // ---------- posición ----------
  // La posición es el primer carácter de la página: su texto (cita y lo que la antecede), no un número de
  // página. Al cambiar la letra, girar el teléfono o llegar una versión nueva del libro, se busca ese texto
  // y se abre la página donde quedó.
  function paginaDeRect(r){
    const L = lectura;
    return Math.max(0, Math.min(L.paginas - 1, Math.floor((r.left - $("#texto").getBoundingClientRect().left + 2) / L.paso)));
  }
  const rectVisible = rg => [...rg.getClientRects()].find(r => r.width || r.height) || null;
  function nodoEn(plano, off){
    let lo = 0, hi = plano.nodos.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (plano.nodos[m].ini <= off) lo = m; else hi = m - 1; }
    return [lo, off - (plano.nodos[lo] ? plano.nodos[lo].ini : 0)];
  }
  // Desde off en adelante, el primer carácter que se ve: { k, pag }. Salta espacios y texto oculto (el
  // original de una edición bilingüe en «Solo traducción»).
  function primeroVisible(plano, off){
    let [idx, o] = nodoEn(plano, off);
    const rg = document.createRange();
    for (let c = 0; idx < plano.nodos.length && c < 400; idx++, o = 0, c++) {
      const { n, ini } = plano.nodos[idx], d = n.data;
      let j = Math.max(0, o);
      while (j < d.length && /\s/.test(d[j])) j++;
      if (j >= d.length) continue;
      rg.setStart(n, j); rg.setEnd(n, j + 1);
      const r = rectVisible(rg);
      if (r) return { k: ini + j, pag: paginaDeRect(r), r };
    }
    return { k: plano.texto.length, pag: Infinity };
  }
  // Primer carácter de la página p: bisección sobre el texto, que corre en orden por las columnas.
  function primerCaracter(plano, p){
    let lo = 0, hi = plano.texto.length - 1, res = plano.texto.length;
    while (lo <= hi) { const m = (lo + hi) >> 1, v = primeroVisible(plano, m); if (v.pag >= p) { res = v.k; hi = m - 1; } else lo = m + 1; }
    return res;
  }
  function posicionActual(){
    const L = lectura, cap = $("#texto .lx-cap");
    const pos = { href: L.ep.spine[L.i].href, i: L.i, frac: L.paginas > 1 ? L.pag / (L.paginas - 1) : 0, t: Date.now() };
    if (!cap) return pos;
    const plano = textoPlano(cap), k = primerCaracter(plano, L.pag || 0);
    if (k < plano.texto.length) { pos.off = k; pos.cita = plano.texto.slice(k, k + 120); pos.prefijo = plano.texto.slice(Math.max(0, k - 48), k); }
    return pos;
  }
  // Página de una posición guardada: primero su texto (también el de las posiciones de antes de las
  // páginas, que guardaban el comienzo de un párrafo), después el número de párrafo y al final la fracción.
  // El pie de una columna solo mueve el texto posterior. Si empuja el destino más allá de
  // las páginas ya listas, se amplía el tramo y se mide de nuevo, sin esperar el capítulo entero.
  function paginaConPies(medir){
    const L = lectura;
    let p = medir();
    while (Number.isFinite(p) && L.pies && p > L.pies.hasta) {
      asegurarPies(p);
      p = medir();
    }
    return p;
  }
  function paginaDePos(pos, completar = true){
    const L = lectura, cap = $("#texto .lx-cap");
    if (cap && pos.cita) {
      // Se mide el primer carácter que se ve desde el comienzo de la cita, no el rectángulo del rango: ese
      // puede empezar en el final de la línea anterior, en la página de antes.
      const plano = textoPlano(cap);
      const r = rangoDeCita(plano, { exacto: pos.cita.slice(0, 80), prefijo: pos.prefijo || "", sufijo: "" });
      const k = r ? offsetEn(plano, r.startContainer, r.startOffset) : -1;
      if (k >= 0) {
        // Los pies se excluyen de textoPlano. Al partir párrafos cambia el nodo, pero el
        // carácter de la cita conserva su desplazamiento en el texto.
        let primera = true;
        const medir = () => {
          const p = primeroVisible(primera ? plano : textoPlano(cap), k).pag;
          primera = false;
          return p;
        };
        const p = completar ? paginaConPies(medir) : medir();
        if (p !== Infinity) return p;
      }
    }
    if (pos.b != null && L.bloques[pos.b]) {
      const medir = () => {
        const rc = L.bloques[pos.b].getClientRects()[0];
        return rc ? paginaDeRect(rc) : Infinity;
      };
      const p = completar ? paginaConPies(medir) : medir();
      if (p !== Infinity) return p;
    }
    if (completar && pos.frac) asegurarPies(); // la fracción sí necesita el total definitivo
    return Math.round((pos.frac || 0) * (L.paginas - 1));
  }
  function paginaDeElemento(el){
    const rc = [...el.getClientRects()].find(r => r.width || r.height) || el.getBoundingClientRect();
    return paginaDeRect(rc);
  }
  async function irAPosicion(pos, pintar){
    const L = lectura;
    let i = L.ep.spine.findIndex(s => s.href === pos.href);
    if (i < 0) i = Math.min(pos.i || 0, L.ep.spine.length - 1);
    if (pintar || i !== L.i) return mostrarCapitulo(i, 0, false, pos);
    situarPosicion(pos);
  }
  function situarPosicion(pos){
    const L = lectura, i = L.i;
    const ancla = pos.cita ? { href: L.ep.spine[i].href, i, cita: pos.cita, prefijo: pos.prefijo, frac: pos.frac, t: Date.now() } : null;
    irPagina(paginaDePos(pos), ancla);
  }
  // Al recargar o salir, el WebView puede cerrarse antes de confirmar IndexedDB.
  // Conservar solo la última posición pendiente, nunca las notas ni el archivo.
  const POS_PENDIENTE = "lector.posicionPendiente";
  function posicionGuardada(L){
    const pos = L.estado.pos;
    try {
      const copia = JSON.parse(localStorage.getItem(POS_PENDIENTE));
      if (copia?.id === L.libro.id && copia.sha === L.libro.sha && copia.pos?.t > (pos?.t || 0)) return copia.pos;
    } catch {}
    return pos;
  }
  let guardarT;
  function guardarPosicion(ahora){
    if (!lectura) return;
    clearTimeout(guardarT);
    const hacer = async () => {
      if (!lectura) return;
      // Todo lo que mira la pantalla se calcula antes del primer await: al cerrar el libro, lectura
      // queda en null y el texto se borra mientras esto sigue guardando.
      const L = vuelta?.origen || lectura;
      // Salir mientras se cargan las fuentes no debe sustituir la posición guardada por la página 1.
      if (L.pag == null || !L.paginas) return;
      const avance = avanceTotal(L);
      const pos = L.estado.pos = L.ancla || posicionActual();
      L.estado.modificado = Date.now();
      if (ahora) {
        try { localStorage.setItem(POS_PENDIENTE, JSON.stringify({ id: L.libro.id, sha: L.libro.sha, pos })); } catch {}
      }
      try { await DB.guardarAvance(L.estado, avance); Nube.pendiente(); }
      catch (e) { console.warn(e); return; }
      // Otra pestaña o un toque posterior pueden haber guardado una posición más nueva.
      try {
        const copia = JSON.parse(localStorage.getItem(POS_PENDIENTE));
        if (copia?.id === L.libro.id && copia.sha === L.libro.sha && copia.pos?.t <= pos.t) localStorage.removeItem(POS_PENDIENTE);
      } catch {}
    };
    if (ahora) hacer(); else guardarT = setTimeout(hacer, 700);
  }
  function avanceTotal(L = lectura, incluirPagina = true){
    if (!L) return 0;
    const s = L.ep.spine[L.i], pagina = (L.pag || 0) + (incluirPagina ? 1 : 0);
    return Math.min(1, (s.inicio + (s.tam || 1) * pagina / (L.paginas || 1)) / L.ep.total);
  }
  function paginaMarcador(m){
    const c = lectura.cachePag;
    // Indicar si hay marcador en esta página no requiere paginar hasta los más lejanos.
    // contarPaginas invalida estas mediciones cuando las notas mueven el texto.
    if (!c.has(m.id)) c.set(m.id, paginaDePos(m, false));
    return c.get(m.id);
  }
  function marcadorAqui(){
    const L = lectura, href = L.ep.spine[L.i].href;
    return L.estado.marcadores.find(m => !m.borrado && m.href === href && paginaMarcador(m) === L.pag);
  }
  function actualizarProgreso(){
    const L = lectura; if (!L) return;
    const a = avanceTotal(), quedan = L.paginas - L.pag - 1;
    // La página va solo en los controles del centro, no al pie de la lectura (él, 25-nov-2026).
    $("#paginaTxt").textContent = `Pág. ${L.pag + 1} de ${L.paginas}` + (quedan ? ` · quedan ${quedan}` : " · fin del capítulo") + ` · ${Math.round(a * 100)} % del libro`;
    const inicio = avanceTotal(L, false);
    const d = $("#deslizador"); d.min = 0; d.max = 1000; d.value = Math.round(inicio * 1000); d.disabled = false;
    $("#btnMarcador").setAttribute("aria-pressed", !!marcadorAqui());
  }
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") { guardarPosicion(true); Nube.sincronizar(false); }
    else if (lectura) pantallaEncendida(true);
  });
  addEventListener("pagehide", () => guardarPosicion(true));
  addEventListener("resize", () => { if (lectura) { aplicarAjustes(); reajustar(); } });
  // Una letra que llega después de paginar cambia el largo de las líneas: se vuelve a paginar.
  try { document.fonts.addEventListener("loadingdone", () => { if (lectura) reajustar(); }); } catch {}
  // La hoja cambia de tamaño sin que la ventana cambie: en la app, los bordes del teléfono (--sa-t, --sa-b)
  // llegan después de paginar. Sin volver a paginar, la página quedaba más alta que la caja de notas y la
  // primera línea de la página siguiente subía bajo el pie (él, 2-dic-2026).
  try {
    new ResizeObserver(([e]) => {
      // Al volver de la biblioteca la hoja también pasa de 0x0 a visible. Si maquetar ya
      // midió esas dimensiones no hay que rehacer todas las columnas una segunda vez.
      if (lectura?.anchoHoja != null && (e.target.clientWidth !== lectura.anchoHoja || e.target.clientHeight !== lectura.altoHoja)) reajustar();
    }).observe($("#hoja"));
  } catch {}

  // ---------- índice ----------
  function pintarIndice(){
    const L = lectura;
    let entradas = 0;
    const lista = items => `<ol role="list">${items.map(x => {
      entradas++;
      return `<li><a href="#" data-ruta="${esc(x.ruta)}" data-frag="${esc(x.frag)}"><span>${esc(x.titulo)}</span></a>${x.hijos && x.hijos.length ? lista(x.hijos) : ""}</li>`;
    }).join("")}</ol>`;
    const items = L.ep.toc.length ? L.ep.toc : L.ep.spine.map((s, k) => ({ titulo: `Sección ${k + 1}`, ruta: s.href, frag: "", hijos: [] }));
    $("#indice").innerHTML = lista(items);
    $("#indiceCuenta").textContent = `${entradas} ${entradas === 1 ? "entrada" : "entradas"} · Toca para ir`;
    const ruta = L.ep.spine[L.i].href;
    let actual = null, mejor = -1;
    // Un EPUB puede incluir todo el libro en un archivo: se distingue por fragmento, no solo por ruta.
    for (const a of $$("#indice a")) {
      if (a.dataset.ruta !== ruta) continue;
      const el = a.dataset.frag ? document.getElementById("e_" + a.dataset.frag) : null;
      if (a.dataset.frag && (!el || !el.getClientRects().length)) continue;
      const pagina = el ? paginaDeElemento(el) : 0;
      if (pagina <= L.pag && (pagina > mejor || (pagina === mejor && !actual?.dataset.frag && a.dataset.frag))) {
        actual = a; mejor = pagina;
      }
    }
    if (actual) {
      actual.setAttribute("aria-current", "location");
      const etiqueta = document.createElement("span");
      etiqueta.className = "indice-actual";
      etiqueta.setAttribute("aria-hidden", "true");
      etiqueta.textContent = "Aquí";
      actual.append(etiqueta);
    }
    return actual;
  }
  $("#btnIndice").onclick = () => {
    const a = pintarIndice(), dlg = $("#dlgIndice");
    dlg.scrollTop = 0;
    dlg.showModal();
    if (a) a.scrollIntoView({ block: "center", inline: "nearest" });
  };
  $("#indice").addEventListener("click", async e => {
    const a = e.target.closest("a"); if (!a) return;
    e.preventDefault();
    $("#dlgIndice").close();
    await irADestino(a.dataset.ruta, a.dataset.frag);
  });
  async function irADestino(ruta, frag){
    const L = lectura;
    const i = L.ep.spine.findIndex(s => s.href === ruta);
    if (i < 0) return;
    if (i !== L.i && !await mostrarCapitulo(i, 0)) return;
    if (lectura !== L) return;
    const el = frag ? document.getElementById("e_" + frag) : null;
    if (el) { irPagina(paginaConPies(() => paginaDeElemento(el))); el.classList.add("lx-destello"); setTimeout(() => el.classList.remove("lx-destello"), 1700); }
    else irPagina(0);
    mostrarControles(false);
  }

  // Enlaces del libro: una llamada a nota se muestra flotando, sin perder la página; lo demás navega.
  $("#texto").addEventListener("click", e => {
    const m = e.target.closest("mark[data-n]");
    if (m && !String(getSelection()).trim()) { e.preventDefault(); mostrarNotaFlotante(m.dataset.n, m); return; }
    const a = e.target.closest("a[data-ir]");
    if (!a) return;
    e.preventDefault();
    const [ruta, frag] = a.dataset.ir.split("#");
    if (esLlamada(a) && frag) {
      const destino = destinoNota(a);
      if (destino) {
        // La nota que ya está al pie de la página se oculta al final del capítulo: no hay adónde ir.
        const ir = !destino.closest(".lx-oculta");
        flotante(`<div>${cuerpoNota(destino).innerHTML}</div>` + (ir ? `<div class="acciones"><button type="button" data-ir-nota>Ir a la nota</button></div>` : ""), a);
        if (ir) $("#nota-flotante [data-ir-nota]").onclick = () => { cerrarFlotante(); irADestino(ruta, frag); };
        return;
      }
    }
    irADestino(ruta, frag);
  });

  // ---------- notas al pie de la página ----------
  function esLlamada(a){
    const tipo = (a.getAttribute("epub:type") || "") + " " + a.className;
    return /noteref|\bref\b|footnote|nota|\bfnanchor\d*\b/i.test(tipo) || !!a.closest("sup")
      || (/^\s*\[?\*?\d{1,3}\]?\s*$/.test(a.textContent) && !a.closest("table, nav"));
  }
  // El elemento de la nota a la que lleva la llamada, en este capítulo o en otro (las notas finales de un
  // libro suelen ir en su propio archivo).
  function destinoNota(a){
    const L = lectura, [ruta, frag] = a.dataset.ir.split("#");
    if (!frag) return null;
    if (ruta === L.ep.spine[L.i].href) return document.getElementById("e_" + frag);
    const i = L.ep.spine.findIndex(s => s.href === ruta);
    if (i < 0) return null;
    L.capsNotas = L.capsNotas || new Map();
    if (!L.capsNotas.has(i)) { let d = null; try { d = prepararCapitulo(i).div; } catch {} L.capsNotas.set(i, d); }
    const d = L.capsNotas.get(i);
    return d ? d.querySelector(`[id="e_${CSS.escape(frag)}"]`) : null;
  }
  // Copia de la nota sin el número que vuelve al texto ni lo que lo seguía: md_a_epub escribe
  // «<a>75</a>. Texto» y, sin el número, la nota partía con «. Texto» (él, 24-nov-2026).
  function cuerpoNota(destino){
    const c = destino.cloneNode(true);
    $$("a[data-ir]", c).filter(x => /^\s*(↩|↑|\^|\d+\.?)\s*$/.test(x.textContent) || /backlink|volver/i.test(x.className + (x.getAttribute("epub:type") || ""))).forEach(x => x.remove());
    const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
    for (let t; (t = w.nextNode());) { if (!t.data.trim()) continue; t.data = t.data.replace(/^\s*[.:)\]]?\s*/, ""); break; }
    c.removeAttribute("id"); $$("[id]", c).forEach(x => x.removeAttribute("id"));
    return c;
  }
  // Cada nota va al pie de la página donde está su llamada, como en un libro impreso (él, 24-nov-2026; antes
  // quedaban al final del capítulo, páginas después). En columnas no hay pie de página: el párrafo se parte
  // donde la página tiene que terminar, y ahí va una caja con las notas que llena hasta el final de la columna.
  // La copia del final del capítulo se oculta. quitarPies() lo deshace antes de volver a paginar.
  // De la última caja a la primera: un trozo que sigue pudo partirse otra vez, y se junta antes con el suyo.
  function quitarPies(){
    $$("#texto .lx-pie").reverse().forEach(deshacerPie);
    $$("#texto .lx-oculta").forEach(e => e.classList.remove("lx-oculta"));
  }
  // Saca una caja y, si partió un párrafo, le devuelve el trozo que siguió (el que ella misma creó, no un
  // vecino que solo parezca serlo).
  function deshacerPie(caja){
    const corta = caja.lxCorta, sigue = caja.lxSigue;
    caja.lxSinMargen?.forEach(e => e.classList.remove("lx-sinmargen"));
    if (corta && sigue) { corta.append(...sigue.childNodes); corta.classList.remove("lx-corta", "lx-justo"); sigue.remove(); }
    caja.remove();
  }
  // El texto de una nota del pie (textoPlano salta lo que está dentro de .lx-pie) y su corte en dos copias en
  // el carácter k: lo de antes y lo de después, sin el blanco del corte.
  function textoNota(el){
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodos = []; let total = 0;
    while (w.nextNode()) { nodos.push({ n: w.currentNode, ini: total }); total += w.currentNode.data.length; }
    return { nodos, texto: nodos.map(x => x.n.data).join("") };
  }
  function partirNota(el, plano, k){
    const [idx, o] = nodoEn(plano, k), n = plano.nodos[idx].n;
    const a = document.createRange(), b = document.createRange();
    a.setStart(el, 0); a.setEnd(n, o); b.setStart(n, o); b.setEnd(el, el.childNodes.length);
    const despues = b.cloneContents(), w = document.createTreeWalker(despues, NodeFilter.SHOW_TEXT);
    for (let t; (t = w.nextNode());) { t.data = t.data.replace(/^\s+/, ""); if (t.data) break; }
    return [a.cloneContents(), despues];
  }
  function ponerPies(alto, pasoCol){
    const L = lectura, cap = $("#texto .lx-cap"), texto = $("#texto"), fin = $("#texto .lx-fin");
    if (!cap || !fin) return;
    const vistos = new Set(), pend = [];
    for (const a of $$("a[data-ir]", cap)) {
      if (!esLlamada(a)) continue;
      const d = destinoNota(a);
      if (!d || vistos.has(d) || d.contains(a)) continue;
      // Solo llamadas hacia adelante: el número de la nota que vuelve al texto no es una llamada.
      const aca = cap.contains(d);
      if (aca ? !(a.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING) : L.ep.spine.findIndex(s => s.href === a.dataset.ir.split("#")[0]) < L.i) continue;
      vistos.add(d); pend.push({ a, d, aca });
    }
    if (!pend.length) return null;
    // Las notas de este capítulo se ocultan antes de medir: van después de sus llamadas y no mueven nada.
    pend.forEach(x => { if (x.aca) x.d.classList.add("lx-oculta"); });
    $$("aside, section, div", cap).filter(s => s.querySelector(".lx-oculta") && ![...s.children].some(h => !h.classList.contains("lx-oculta") && norm(h.textContent) && !/^h\d$/.test(h.localName))).forEach(s => s.classList.add("lx-oculta"));
    const mostrar = d => { for (let e = d; e && e !== cap; e = e.parentElement) e.classList.remove("lx-oculta"); };
    const tl = () => texto.getBoundingClientRect();
    const col = r => Math.floor((r.left - tl().left + 2) / pasoCol);
    const ubicar = (plano, m) => { const v = primeroVisible(plano, m); if (!v.r) return { k: v.k, c: Infinity, y: 0, y2: 0 }; const t = tl().top; return { k: v.k, c: col(v.r), y: v.r.top - t, y2: v.r.bottom - t }; };
    // Primer carácter que cumple f (en orden de lectura f pasa de falso a verdadero una sola vez).
    const primero = (plano, f) => { let lo = 0, hi = plano.texto.length - 1, res = plano.texto.length; while (lo <= hi) { const m = (lo + hi) >> 1; if (f(ubicar(plano, m))) { res = m; hi = m - 1; } else lo = m + 1; } return res; };
    // Toda nota va entera o cortada en la página de su llamada, nunca en la siguiente (él, 2-dic-2026: la 30
    // de Marmion seguía en otra página y la 31 y la 32 se iban con ella). Si no caben bajo lim, armar(grupo,
    // lim) acorta las más largas en un blanco entre palabras y les pone «...».
    const nota = x => {
      const p = document.createElement("div"); p.className = "lx-pie-nota";
      const num = document.createElement("span"); num.className = "lx-pie-num"; num.textContent = x.a.textContent.trim();
      p.append(num, " ", ...cuerpoNota(x.d).childNodes);
      return p;
    };
    // Al medirla, una caja con notas largas puede quedar repartida entre dos páginas, y ahí getBoundingClientRect
    // abarca las dos: salía con el doble de ancho y tapaba el texto de la página siguiente (él, Marmion,
    // 26-dic-2026). Se mide el primer trozo, y el alto es la suma de los trozos.
    const trozo = e => e.getClientRects()[0] || e.getBoundingClientRect();
    const armar = (grupo, lim = Infinity) => {
      const caja = document.createElement("div"); caja.className = "lx-pie";
      if (!grupo.length) return { caja, h: 0 };
      const n = document.createElement("div"); n.className = "lx-pie-notas";
      n.append(...grupo.map(nota)); caja.append(n);
      fin.before(caja);
      // La caja va siempre a todo el ancho de la columna y con la letra del capítulo, aunque el corte caiga dentro
      // de una cita o un poema: heredaba su sangría y su letra (él, 24-dic-2026).
      const r0 = trozo(caja), cs = getComputedStyle(fin.parentElement);
      caja.lxX = r0.left - tl().left - col(r0) * pasoCol;
      for (const [p, v] of [["width", r0.width + "px"], ["max-width", "none"], ["font-size", cs.fontSize], ["font-style", cs.fontStyle], ["font-weight", cs.fontWeight]]) caja.style.setProperty(p, v, "important");
      const alto = () => [...caja.getClientRects()].reduce((s, x) => s + x.height, 0);
      let h = alto();
      if (h > lim) {
        // Un tope común de caracteres por nota, el mayor que cabe: las cortas quedan enteras y las largas se
        // cortan en el último blanco antes del tope (como mínimo, número y primera palabra).
        const ps = [...n.children], origs = ps.map(p => p.cloneNode(true)), planos = origs.map(textoNota);
        const blancos = origs.map((o, j) => [...planos[j].texto.matchAll(/\s+/g)].map(m => m.index).filter(i => i > (o.querySelector(".lx-pie-num")?.textContent.length || 0) + 1));
        const cortar = tope => ps.forEach((p, j) => {
          const pl = planos[j], bs = blancos[j];
          if (pl.texto.length <= tope || !bs.length) { p.replaceChildren(...origs[j].cloneNode(true).childNodes); p.classList.remove("lx-pie-cortada"); return; }
          let k = bs.filter(i => i <= tope).pop() ?? bs[0];
          while (k > 0 && /[\s,;:.\-–—(«"]/.test(pl.texto[k - 1])) k--;
          p.replaceChildren(...partirNota(origs[j], pl, k)[0].childNodes, "...");
          p.classList.add("lx-pie-cortada");
        });
        let lo = 0, hi = Math.max(...planos.map(pl => pl.texto.length)), mejor = 0;
        while (lo <= hi) { const m = (lo + hi) >> 1; cortar(m); if (alto() <= lim) { mejor = m; lo = m + 1; } else hi = m - 1; }
        cortar(mejor);
        h = alto();
      }
      caja.remove();
      return { caja, h };
    };
    // Se devuelve seguir(hastaCol, plazo): pone las notas de columna en columna hasta hastaCol o hasta gastar el
    // plazo en ms; true cuando ya no queda ninguna. Cada caja solo mueve lo que viene después de ella.
    let vuelta = 0;
    return (hastaCol = Infinity, plazo = Infinity) => {
    const t0 = performance.now();
    for (; pend.length && vuelta < 500; vuelta++) {
      if (performance.now() - t0 > plazo) return false;
      const cols = pend.map(x => { const rc = [...x.a.getClientRects()].find(r => r.width || r.height); return rc ? col(rc) : Infinity; });
      const c = Math.min(...cols);
      if (c === Infinity) break;
      if (c > hastaCol) return false;
      let plano = textoPlano(cap);
      const off = x => offsetEn(plano, x.a, 0);
      let grupo = pend.filter((x, j) => cols[j] === c);
      // Las notas ocupan como máximo el 55 % de la página y no bajan de la línea de su última llamada; lo que no
      // cabe se corta con «...» (armar). Nunca queda una llamada sin su nota en su página.
      // La llamada va en voladita y su borde queda sobre el de la línea: se mide también la letra anterior.
      const base = x => { const u = ubicar(plano, off(x)), v = off(x) > 0 ? ubicar(plano, off(x) - 1) : u; return Math.max(u.y2, v.c === u.c ? v.y2 : 0); };
      const limite = g => { const ys = g.map(base); return Math.min(alto * 0.55, Math.max(alto * 0.2, alto - Math.max(0, ...ys) - 6)); };
      let { caja, h } = armar(grupo, limite(grupo));
      if (!h) { grupo.forEach(x => pend.splice(pend.indexOf(x), 1)); continue; }
      // Dónde se corta de verdad: sin partir una palabra ni dejar un título al pie. Se ajusta antes de decidir qué
      // notas van en la página: después, la última palabra se iba a la siguiente y su nota no (él, 26-dic-2026).
      const ajustarCorte = k => {
        // Corte dentro de una palabra: la palabra entera pasa a la página siguiente. Con un guion a mano el
        // corte caía donde no hay sílaba («contrar-», él, 2-dic-2026). La palabra va con sus comillas y signos
        // pegados: el «» de apertura quedaba solo al pie («insiste: «», Marmion, 10-dic-2026).
        const pega = ch => ch === " " || /\S/.test(ch);
        // Solo dentro del mismo bloque: sin un blanco entre dos párrafos del EPUB, la última palabra del primero
        // se iba a la página siguiente, y su llamada quedaba sin nota (24-dic-2026).
        const bloque = i => { let e = plano.nodos[nodoEn(plano, i)[0]].n.parentElement; while (e && e !== cap && /^(inline|contents|ruby)/.test(getComputedStyle(e).display)) e = e.parentElement; return e; };
        while (k > 0 && k < plano.texto.length && pega(plano.texto[k - 1]) && pega(plano.texto[k]) && bloque(k - 1) === bloque(k)) k--;
        // Un título nunca queda último de su página, sobre las notas: pasa a la siguiente con el texto que
        // encabeza (él, Otro Cristo, 3-dic-2026). Corte justo después de un título o dentro de él: sube a su comienzo.
        for (let vez = 0; vez < 4 && k > 0 && k < plano.texto.length; vez++) {
          let j = k - 1; while (j > 0 && /\s/.test(plano.texto[j])) j--;
          const tit = i => { const nd = plano.nodos[nodoEn(plano, i)[0]]; const h = nd && nd.n.parentElement && nd.n.parentElement.closest("h1,h2,h3,h4,h5,h6"); return h && cap.contains(h) ? h : null; };
          const h = tit(k) || tit(j);
          if (!h) break;
          const nk = offsetEn(plano, h, 0);
          if (nk < 0 || nk >= k) break;
          const u = ubicar(plano, nk);
          if (u.c !== c || u.y < alto * 0.15) break;
          k = nk;
        }
        return k;
      };
      // El corte se mide con el borde de las letras, pero la línea termina más abajo (el interlineado): con
      // letra grande esos px faltaban, la caja no cabía y saltaba a la página siguiente, lejos de su llamada
      // (24-nov-2026). Si no cupo, se deshace y el corte sube lo que faltó.
      for (let extra = 0, intento = 0; ; intento++) {
        let k = ajustarCorte(primero(plano, u => u.c > c || (u.c === c && u.y2 > alto - h - 2 - extra)));
        // Una llamada que cae bajo el corte pasa a la página siguiente con su nota: el corte sube hasta su línea.
        let fuera = grupo.filter(x => off(x) >= k);
        // Antes de mandarla afuera, se prueba dejarla con las notas más cortas, hasta la línea de la última
        // llamada: subir el corte dejaba líneas en blanco sobre las notas (él, Historia de un alma, 9-dic-2026).
        if (fuera.length) {
          const lim = alto - Math.max(0, ...grupo.map(base)) - 6 - extra;
          const { caja: cj, h: hj } = armar(grupo, lim);
          const kj = ajustarCorte(primero(plano, u => u.c > c || (u.c === c && u.y2 > alto - hj - 2 - extra)));
          if (hj && hj <= lim + 0.5 && grupo.every(x => off(x) < kj)) { caja = cj; h = hj; k = kj; fuera = []; }
        }
        // Al subir el corte hasta esa línea puede quedar afuera otra llamada de la misma línea: se repite.
        while (fuera.length) {
          grupo = grupo.filter(x => off(x) < k);
          const o = off(fuera[0]), u = ubicar(plano, o), v = o > 0 ? ubicar(plano, o - 1) : u, y = v.c === u.c && v.y2 > u.y ? Math.min(u.y, v.y) : u.y;
          ({ caja, h } = armar(grupo, limite(grupo)));
          k = ajustarCorte(Math.min(primero(plano, u => u.c > c || (u.c === c && u.y2 > alto - h - 2 - extra)), primero(plano, u => u.c > c || (u.c === c && u.y >= y - 2))));
          fuera = grupo.filter(x => off(x) >= k);
        }
        // Se parte el bloque donde cae el carácter k, o se pone la caja antes de él si empieza ahí.
        if (k >= plano.texto.length) fin.before(caja);
        else {
          const [idx, o] = nodoEn(plano, k), nodo = plano.nodos[idx].n;
          let blk = nodo.parentElement, oculta = null;
          for (let e = blk; e && e !== cap; e = e.parentElement) if (e.classList.contains("lx-oculta")) oculta = e;
          // El corte cae en las notas ocultas del final del capítulo: la caja va antes de ellas, no dentro.
          if (oculta) blk = null;
          while (blk && blk !== cap && !/^(block|list-item|flow-root)$/.test(getComputedStyle(blk).display)) blk = blk.parentElement;
          if (oculta) oculta.before(caja);
          else if (!blk || blk === cap) { nodo.splitText(o).before(caja); }
          // Corte en el blanco entre dos párrafos: la caja va ahí, sin partir el contenedor (partir un section
          // le pasaba sus clases a todo el capítulo y corría las páginas ya armadas: nota lejos de su llamada,
          // línea en blanco a media página; él, 25-nov-2026).
          else if (!norm(nodo.data.slice(o))) nodo.after(caja);
          else {
            const rg = document.createRange(); rg.setStart(blk, 0); rg.setEnd(nodo, o);
            if (!norm(rg.toString())) blk.before(caja);
            else {
              const resto = document.createRange(); resto.setStart(nodo, o); resto.setEnd(blk, blk.childNodes.length);
              const sigue = blk.cloneNode(false); sigue.removeAttribute("id"); sigue.classList.add("lx-sigue");
              sigue.append(resto.extractContents());
              // Un verso que termina en su propio salto de línea no se estira hasta el margen.
              const ult = [...blk.childNodes].filter(x => x.nodeType === 1 || norm(x.data || "")).pop();
              if (getComputedStyle(blk).textAlign === "justify" && ult?.localName !== "br") blk.classList.add("lx-justo");
              blk.classList.add("lx-corta"); blk.after(caja, sigue);
              caja.lxCorta = blk; caja.lxSigue = sigue;
            }
          }
        }
        // El margen del párrafo que queda sobre la caja la mandaba a la página siguiente (subtítulos de Marmion).
        for (let e = caja.previousElementSibling; e; e = e.lastElementChild) if (!e.classList.contains("lx-sinmargen")) { e.classList.add("lx-sinmargen"); (caja.lxSinMargen ||= []).push(e); }
        let r = trozo(caja);
        const corrida = caja.lxX === undefined ? 0 : r.left - tl().left - col(r) * pasoCol - caja.lxX;
        if (Math.abs(corrida) > 0.5) { caja.style.setProperty("margin-left", -corrida + "px", "important"); r = trozo(caja); }
        if (!grupo.length || intento >= 8 || (col(r) === c && r.top - tl().top + h <= alto + 0.5)) break;
        const ant = caja.previousElementSibling, ra = ant ? [...ant.getClientRects()].filter(x => col(x) === c).pop() : null;
        const falta = ra ? ra.bottom - tl().top + h - alto : 0;
        deshacerPie(caja); plano = textoPlano(cap);
        extra += Math.max(2, Math.ceil(falta) + 1);
      }
      // La caja llena hasta el final de la columna: las notas quedan abajo, como en el papel.
      const arriba = trozo(caja).top - tl().top;
      caja.style.height = Math.max(h, alto - arriba - 1) + "px";      grupo.forEach(x => pend.splice(pend.indexOf(x), 1));
    }
    pend.forEach(x => x.d && mostrar(x.d)); pend.length = 0;
    return true;
    };
  }

  // ---------- anclas de texto (subrayados, notas, correcciones) ----------
  function textoPlano(raiz){
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement && n.parentElement.closest("style, .lx-idiomas, .lx-pie, .lx-guion") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodos = []; let total = 0;
    while (w.nextNode()) { nodos.push({ n: w.currentNode, ini: total }); total += w.currentNode.data.length; }
    return { nodos, texto: nodos.map(x => x.n.data).join("") };
  }
  function offsetEn(plano, nodo, off){
    if (nodo.nodeType !== 3) {
      // Un borde entre elementos: se busca el primer texto desde ahí.
      const hijo = nodo.childNodes[off];
      const w = document.createTreeWalker(hijo || nodo, NodeFilter.SHOW_TEXT);
      const t = hijo ? (hijo.nodeType === 3 ? hijo : w.nextNode()) : null;
      if (!t) { const ult = plano.nodos.filter(x => nodo.contains(x.n)).pop(); return ult ? ult.ini + ult.n.data.length : 0; }
      nodo = t; off = 0;
    }
    const x = plano.nodos.find(x => x.n === nodo);
    return x ? x.ini + off : -1;
  }
  function citaDeRango(rango){
    const raiz = $("#texto .lx-cap");
    const plano = textoPlano(raiz);
    const ini = offsetEn(plano, rango.startContainer, rango.startOffset), fin = offsetEn(plano, rango.endContainer, rango.endOffset);
    if (ini < 0 || fin <= ini) return null;
    return { exacto: plano.texto.slice(ini, fin), prefijo: plano.texto.slice(Math.max(0, ini - 48), ini), sufijo: plano.texto.slice(fin, fin + 48) };
  }
  function rangoDeCita(plano, c){
    const ex = c.exacto;
    if (!ex) return null;
    let mejor = null, puntaje = -1, k = plano.texto.indexOf(ex);
    // Si el texto cambió de espacios (versión nueva), se busca con los espacios normalizados.
    if (k < 0) return rangoNormalizado(plano, c);
    while (k >= 0) {
      const antes = plano.texto.slice(Math.max(0, k - 48), k), despues = plano.texto.slice(k + ex.length, k + ex.length + 48);
      let p = 0;
      for (let j = 1; j <= Math.min(antes.length, (c.prefijo || "").length) && antes.at(-j) === c.prefijo.at(-j); j++) p++;
      for (let j = 0; j < Math.min(despues.length, (c.sufijo || "").length) && despues[j] === c.sufijo[j]; j++) p++;
      if (p > puntaje) { puntaje = p; mejor = k; }
      k = plano.texto.indexOf(ex, k + 1);
    }
    return rangoEntre(plano, mejor, mejor + ex.length);
  }
  function rangoNormalizado(plano, c){
    // Mapa de la versión sin espacios repetidos al texto real.
    const mapa = []; let s = "", previoEsp = false;
    for (let j = 0; j < plano.texto.length; j++) {
      const ch = plano.texto[j], esp = /\s/.test(ch);
      if (esp && previoEsp) continue;
      s += esp ? " " : ch; mapa.push(j); previoEsp = esp;
    }
    const ex = norm(c.exacto);
    const k = s.indexOf(ex);
    if (k < 0 || !ex) return null;
    return rangoEntre(plano, mapa[k], mapa[k + ex.length - 1] + 1);
  }
  function rangoEntre(plano, ini, fin){
    const punto = off => {
      for (const x of plano.nodos) if (off <= x.ini + x.n.data.length) return [x.n, off - x.ini];
      const u = plano.nodos.at(-1); return [u.n, u.n.data.length];
    };
    const r = document.createRange();
    const [a, ao] = punto(ini), [b, bo] = punto(fin);
    r.setStart(a, ao); r.setEnd(b, bo);
    return r;
  }
  function envolver(rango, id, clase){
    const raiz = rango.commonAncestorContainer.nodeType === 1 ? rango.commonAncestorContainer : rango.commonAncestorContainer.parentNode;
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    const tramos = [];
    while (w.nextNode()) {
      const n = w.currentNode;
      if (!rango.intersectsNode(n)) continue;
      const ini = n === rango.startContainer ? rango.startOffset : 0, fin = n === rango.endContainer ? rango.endOffset : n.data.length;
      if (fin > ini && n.data.slice(ini, fin).trim()) tramos.push([n, ini, fin]);
    }
    for (let [n, ini, fin] of tramos) {
      if (fin < n.data.length) n.splitText(fin);
      if (ini > 0) n = n.splitText(ini);
      const m = document.createElement("mark"); m.className = clase; m.dataset.n = id;
      n.before(m); m.append(n);
    }
  }
  const claseDe = n => n.tipo === "corr" ? "lx-corr" : n.tipo === "nota" ? "lx-nota" : "lx-sub";
  function pintarMarcas(){
    const L = lectura, raiz = $("#texto .lx-cap");
    if (!L || !raiz) return;
    const href = L.ep.spine[L.i].href;
    for (const n of L.estado.notas.filter(n => !n.borrado && n.href === href)) {
      const plano = textoPlano(raiz); // se recalcula: cada marca parte nodos de texto
      const r = rangoDeCita(plano, n);
      n.perdida = !r;
      if (r) envolver(r, n.id, claseDe(n));
    }
  }
  function quitarMarca(id){
    $$(`#texto mark[data-n="${CSS.escape(id)}"]`).forEach(m => { const p = m.parentNode; m.replaceWith(...m.childNodes); p.normalize(); });
  }

  // ---------- selección ----------
  let seleccion = null; // { cita, href }
  function revisarSeleccion(){
    const s = getSelection();
    if (!lectura || !s || s.isCollapsed || !s.rangeCount) { cerrarSeleccion(); return; }
    const r = s.getRangeAt(0);
    const cap = $("#texto .lx-cap");
    if (!cap || !cap.contains(r.commonAncestorContainer)) { cerrarSeleccion(); return; }
    const cita = citaDeRango(r);
    if (!cita || !cita.exacto.trim()) { cerrarSeleccion(); return; }
    seleccion = { cita, href: lectura.ep.spine[lectura.i].href };
    $("#seleccion").hidden = false;
    ubicarSeleccion();
  }
  // La barra va abajo, pero sube si la selección llega a la mitad de abajo: tapaba las últimas líneas y no dejaba
  // seleccionarlas (él, 24-dic-2026). Si la selección ocupa los dos lados, se aleja del extremo que se arrastra.
  function ubicarSeleccion(){
    const b = $("#seleccion"), s = getSelection();
    if (b.hidden || !s.rangeCount || s.isCollapsed) return;
    const m = $("#marco").getBoundingClientRect();
    const rs = [...s.getRangeAt(0).getClientRects()].filter(r => r.width && r.right > m.left && r.left < m.right);
    if (!rs.length) return;
    const medio = innerHeight / 2, abajo = Math.max(...rs.map(r => r.bottom)) > medio;
    const arriba = Math.min(...rs.map(r => r.top)) < b.offsetHeight + 90;
    let subir = abajo;
    if (abajo && arriba) {
      const rg = document.createRange(); rg.setStart(s.focusNode, s.focusOffset);
      const f = rg.getClientRects()[0];
      subir = f ? f.bottom > medio : true;
    }
    b.classList.toggle("arriba", subir);
  }
  function cerrarSeleccion(){ seleccion = null; $("#seleccion").hidden = true; }
  // La selección no sale de la página que se ve: arrastrada hacia arriba pasaba a la anterior, que no está a la
  // vista (él, 26-nov-2026). Solo se mide si un extremo cae fuera de #marco.
  function selEnPagina(){
    const s = getSelection(), cap = $("#texto .lx-cap");
    if (!lectura || !cap || s.isCollapsed || !s.rangeCount || !cap.contains(s.anchorNode) || !cap.contains(s.focusNode)) return;
    const m = $("#marco").getBoundingClientRect();
    const fuera = (n, o) => { const rg = document.createRange(); rg.setStart(n, o); const r = rg.getClientRects()[0] || (n.nodeType === 1 ? n : n.parentElement).getBoundingClientRect(); return r.right < m.left - 1 || r.left > m.right + 1; };
    if (!fuera(s.anchorNode, s.anchorOffset) && !fuera(s.focusNode, s.focusOffset)) return;
    const plano = textoPlano(cap), ini = primerCaracter(plano, lectura.pag || 0), fin = primerCaracter(plano, (lectura.pag || 0) + 1);
    const pos = (n, o) => { const k = offsetEn(plano, n, o); return Math.min(Math.max(k, ini), fin); };
    const a = pos(s.anchorNode, s.anchorOffset), f = pos(s.focusNode, s.focusOffset);
    const en = k => { const [i, o] = nodoEn(plano, k); return [plano.nodos[i].n, o]; };
    if (a === f) s.collapse(...en(a)); else s.setBaseAndExtent(...en(a), ...en(f));
  }
  let selT;
  document.addEventListener("selectionchange", () => { selEnPagina(); ubicarSeleccion(); clearTimeout(selT); selT = setTimeout(revisarSeleccion, 250); });
  // En el celular el menú nativo tapa arriba; la barra va abajo y no le roba la selección.
  $("#seleccion").addEventListener("pointerdown", e => e.preventDefault());
  $("#seleccion").addEventListener("click", async e => {
    const b = e.target.closest("button[data-accion]");
    if (!b || !seleccion) return;
    const { cita, href } = seleccion, acc = b.dataset.accion;
    if (acc === "copiar") {
      try { await navigator.clipboard.writeText(cita.exacto); aviso("Copiado."); } catch { aviso("No se pudo copiar."); }
      return;
    }
    getSelection().removeAllRanges(); cerrarSeleccion();
    if (acc === "sub") return crearNota({ tipo: "sub", href, ...cita, texto: "" });
    const texto = await escribir(acc === "corr" ? "corr" : "nota", cita.exacto, "");
    if (texto == null) return;
    await crearNota({ tipo: acc, href, ...cita, texto });
  });
  function escribir(tipo, citado, valor){
    const d = $("#dlgEscribir");
    $("#escribirTitulo").textContent = tipo === "corr" ? "Corrección para Fénix" : "Nota";
    $("#escribirEtq").textContent = tipo === "corr" ? "¿Qué está mal y cómo debería decir?" : "Tu nota";
    $("#escribirAyuda").hidden = tipo !== "corr";
    $("#escribirCita").textContent = citado;
    $("#escribirTexto").value = valor || "";
    d.returnValue = "";
    d.showModal();
    setTimeout(() => $("#escribirTexto").focus(), 50);
    return new Promise(ok => d.addEventListener("close", () => ok(d.returnValue === "si" && $("#escribirTexto").value.trim() ? $("#escribirTexto").value.trim() : null), { once: true }));
  }
  async function crearNota(n){
    const L = lectura;
    const nota = { id: nuevoId(), creado: Date.now(), modificado: Date.now(), capitulo: tituloCapitulo(), ...n };
    L.estado.notas.push(nota);
    const r = rangoDeCita(textoPlano($("#texto .lx-cap")), nota);
    if (r) envolver(r, nota.id, claseDe(nota));
    await guardarEstado(L.estado);
    if (nota.tipo === "corr") {
      await encolarCorreccion(nota);
      if (!enLinea()) return aviso("Corrección guardada: se enviará a Fénix cuando vuelva la conexión.");
      aviso("Corrección guardada. Enviándola a Fénix…");
      enviarCola().then(() => {
        if (nota.enviada) aviso("Corrección enviada a Fénix. ¡Gracias!", 4200, { tipo: "exito" });
        else if (!nota.borrado) aviso("Corrección guardada, pero aún no enviada", 6500, { detalle: motivoCola + " Se reintenta solo." });
      });
    }
  }
  // Título del capítulo i según el índice del libro, sin abrirlo.
  function tituloDe(i){
    // Un archivo sin entrada propia en el índice (un capítulo partido en varios) toma la del anterior.
    const L = lectura;
    if (!L.titulos) {
      const porRuta = new Map();
      const recorrer = items => items.forEach(x => {
        if (!porRuta.has(x.ruta)) porRuta.set(x.ruta, x.titulo);
        if (x.hijos) recorrer(x.hijos);
      });
      recorrer(L.ep.toc);
      let anterior = "";
      L.titulos = L.ep.spine.map(s => anterior = porRuta.get(s.href) || anterior);
    }
    return L.titulos[i] || `Sección ${i + 1}`;
  }

  // ---------- buscar en el libro ----------
  // Recorre todos los capítulos sin tildes ni mayúsculas («dios» encuentra «Dios»); cada resultado lleva
  // al capítulo y a la página donde está, con la palabra marcada.
  const sinTilde = c => c.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const letrasBusqueda = new Map();
  // Conservar los límites de párrafo y los saltos sin separar texto inline (cursivas, enlaces, etc.).
  const EN_BLOQUE = /^(P|H[1-6]|LI|DIV|SECTION|ARTICLE|ASIDE|BLOCKQUOTE|DT|DD|PRE|TD|TH|FIGCAPTION|BR|HR)$/;
  function fuenteDeBusqueda(raiz, ubicar = true){
    let texto = "";
    const nodos = [];
    function rec(n){
      if (n.nodeType === Node.TEXT_NODE) {
        if (n.data) {
          if (ubicar) nodos.push({ nodo: n, desde: texto.length });
          texto += n.data;
        }
        return;
      }
      if (n.nodeType !== Node.ELEMENT_NODE || n.matches(".lx-pie, .lx-fin, script, style, link, head, noscript")) return;
      const bloque = EN_BLOQUE.test((n.localName || "").toUpperCase());
      if (bloque) texto += "\n";
      n.childNodes.forEach(rec);
      if (bloque) texto += "\n";
    }
    rec(raiz);
    return { texto, nodos };
  }
  function consultaPlana(s){
    const mapa = [];
    let t = "", espacio = false;
    for (let i = 0; i < s.length; i++) {
      let c = letrasBusqueda.get(s[i]);
      if (c === undefined) { c = sinTilde(s[i]); letrasBusqueda.set(s[i], c); }
      for (let j = 0; j < c.length; j++) {
        if (/\s/u.test(c[j])) {
          if (t && !espacio) { t += " "; mapa.push(i); }
          espacio = true;
        } else { t += c[j]; mapa.push(i); espacio = false; }
      }
    }
    return { t, mapa };
  }
  function textoCapitulo(L, i){
    L.textos = L.textos || [];
    if (L.textos[i] == null) {
      try {
        const it = L.ep.spine[i], fuente = L.ep.txt(it.href);
        let doc = new DOMParser().parseFromString(fuente, /html\+xml|xml/.test(it.tipo) ? "application/xhtml+xml" : "text/html");
        if (!doc.body || doc.querySelector("parsererror")) doc = new DOMParser().parseFromString(fuente, "text/html");
        $$(PROHIBIDOS, doc.body).forEach(e => e.remove());
        // No conservar nodos ni un mapa por carácter de todo el libro. En el alfabeto
        // latino básico y sus acentos los índices coinciden tras reducir los espacios.
        const txt = fuenteDeBusqueda(doc.body, false).texto.replace(/\s+/g, " ");
        const directo = !/[^\u0000-\u00ff\u2000-\u206f]/.test(txt);
        // Σ al final de palabra se convierte en ς al normalizar el texto completo.
        // El resaltado usa la conversión letra a letra, también para escrituras mixtas.
        const t = txt.includes("Σ") ? consultaPlana(txt).t : sinTilde(txt);
        L.textos[i] = { txt, t, directo };
      } catch { L.textos[i] = { txt: "", t: "", directo: true }; }
    }
    return L.textos[i];
  }
  let busquedaN = 0, buscarT = 0, consultaResultados = "", libroResultados = null;
  function limpiarResultados(){
    busquedaN++; clearTimeout(buscarT);
    consultaResultados = ""; libroResultados = null;
    $("#buscarLista").replaceChildren();
  }
  function cerrarBusqueda(){
    limpiarResultados();
    if ($("#dlgBuscar").open) $("#dlgBuscar").close();
    $("#buscarTexto").value = "";
    $("#buscarEstado").textContent = "";
  }
  async function buscarEnLibro(q){
    const L = lectura; if (!L) return;
    limpiarResultados();
    const n = busquedaN, lista = $("#buscarLista"), estado = $("#buscarEstado");
    const aguja = sinTilde(norm(q));
    if (aguja.length < 2) { estado.textContent = "Escribe al menos dos letras."; return; }
    estado.textContent = "Buscando…";
    const MAX = 300; let total = 0, resultados = "", pausa = performance.now();
    consultaResultados = aguja;
    libroResultados = L;
    // Añadir cada lote sin reemplazar los botones que ya se pueden tocar.
    const mostrar = () => {
      if (!resultados) return;
      lista.insertAdjacentHTML("beforeend", resultados);
      resultados = "";
    };
    for (let i = 0; i < L.ep.spine.length && total < MAX; i++) {
      if (performance.now() - pausa >= 10) {
        mostrar();
        // Dejar que la pantalla pinte el lote y responda al toque antes de seguir buscando.
        if (globalThis.scheduler?.postTask) await scheduler.postTask(() => {}, { priority: "background" });
        else await espera(0);
        if (n !== busquedaN || lectura !== L || !$("#dlgBuscar").open) return;
        pausa = performance.now();
      }
      if (i % 8 === 0) {
        try { L.ep.extraer(L.ep.spine.slice(i, i + 8).map(s => s.href)); }
        catch {} // textoCapitulo reintenta los legibles por separado
      }
      const { txt, t, directo } = textoCapitulo(L, i);
      if (!t.includes(aguja)) continue;
      const p = directo ? null : consultaPlana(txt);
      let desde = 0, k = 0, pos;
      while ((pos = (p ? p.t : t).indexOf(aguja, desde)) >= 0 && total < MAX) {
        const a = p ? p.mapa[pos] : pos, b = p ? p.mapa[pos + aguja.length - 1] + 1 : pos + aguja.length;
        // Sin espacios agregados junto a lo hallado: «debilidades» se mostraba «debilidad es» (él, 25-nov-2026).
        const antes = txt.slice(Math.max(0, a - 60), a).trimStart(), despues = txt.slice(b, b + 80).trimEnd();
        resultados += `<li><button type="button" data-i="${i}" data-k="${k}"><span class="etq">${esc(tituloDe(i))}</span>…${esc(antes)}<b>${esc(txt.slice(a, b))}</b>${esc(despues)}…</button></li>`;
        total++; k++; desde = pos + aguja.length;
      }
    }
    if (n !== busquedaN || lectura !== L || !$("#dlgBuscar").open) return;
    mostrar();
    estado.textContent = total ? (total >= MAX ? `Primeros ${MAX} resultados. Escribe algo más preciso.` : `${total} resultado${total === 1 ? "" : "s"}.`) : "No aparece en este libro.";
  }
  function rangosDeBusqueda(cap, aguja, k){
    const { texto, nodos } = fuenteDeBusqueda(cap), p = consultaPlana(texto);
    let pos = -1, desde = 0;
    for (let n = 0; n <= k; n++) { pos = p.t.indexOf(aguja, desde); if (pos < 0) break; desde = pos + aguja.length; }
    if (pos < 0) return [];
    const a = p.mapa[pos], b = p.mapa[pos + aguja.length - 1] + 1;
    return nodos.filter(x => x.desde < b && x.desde + x.nodo.length > a).map(({nodo, desde}) => {
      const r = document.createRange(); r.setStart(nodo, Math.max(0, a - desde)); r.setEnd(nodo, Math.min(nodo.length, b - desde));
      return r;
    });
  }
  // Marca todas las partes de una coincidencia aunque una cursiva o un enlace separe los nodos.
  function marcarBusqueda(aguja, k){
    const cap = $("#texto .lx-cap"); if (!cap) return false;
    // Los pies pueden partir un párrafo y mover el resultado. Reubicar sus rangos
    // hasta que esté lista la última línea de la frase, sin paginar el resto del capítulo.
    let rangos, rects;
    paginaConPies(() => {
      rangos = rangosDeBusqueda(cap, aguja, k);
      rects = rangos.flatMap(r => [...r.getClientRects()]).filter(x => x.width && x.height);
      return rects.length ? paginaDeRect(rects[rects.length - 1]) : Infinity;
    });
    if (!rects.length) return false;
    irPagina(paginaDeRect(rects[0]));
    for (const r of rangos.reverse()) {
      const m = document.createElement("mark"); m.className = "lx-busca";
      r.surroundContents(m);
      setTimeout(() => { if (m.parentNode) m.replaceWith(...m.childNodes); }, 4000);
    }
    return true;
  }
  $("#btnBuscar").onclick = () => {
    $("#dlgBuscar").showModal();
    const inp = $("#buscarTexto"); inp.focus(); inp.select();
    if (inp.value) buscarEnLibro(inp.value);
  };
  $("#dlgBuscar").addEventListener("close", limpiarResultados);
  $("#buscarTexto").addEventListener("input", e => {
    limpiarResultados(); $("#buscarEstado").textContent = "";
    const q = e.target.value; buscarT = setTimeout(() => buscarEnLibro(q), 120);
  });
  $("#formBuscar").addEventListener("submit", e => { e.preventDefault(); buscarEnLibro($("#buscarTexto").value); });
  $("#buscarLista").addEventListener("click", async e => {
    const b = e.target.closest("button[data-i]"), L = lectura, q = consultaResultados;
    if (!b || !L || L !== libroResultados || !q) return;
    $("#dlgBuscar").close();
    const i = +b.dataset.i;
    if (i !== L.i && !await mostrarCapitulo(i, 0)) return;
    if (lectura !== L) return;
    if (!marcarBusqueda(q, +b.dataset.k)) aviso("Se abrió el capítulo, pero la coincidencia no está visible en el modo de lectura actual.");
    mostrarControles(false);
    guardarPosicion();
  });

  function tituloCapitulo(){
    const L = lectura, href = L.ep.spine[L.i].href;
    let t = "";
    const buscar = items => items.forEach(x => { if (!t && x.ruta === href) t = x.titulo; if (x.hijos) buscar(x.hijos); });
    buscar(L.ep.toc);
    if (!t) { const h = $("#texto .lx-cap :is(h1,h2,h3)"); t = h ? norm(h.textContent) : `Sección ${L.i + 1}`; }
    return t;
  }

  // ---------- nota flotante ----------
  function flotante(html, cerca){
    const f = $("#nota-flotante");
    f.innerHTML = html; f.hidden = false;
    const r = cerca.getBoundingClientRect();
    const ancho = Math.min(420, innerWidth - 20);
    f.style.left = Math.max(10, Math.min(innerWidth - ancho - 10, r.left)) + "px";
    const abajo = r.bottom + 8, alto = f.offsetHeight;
    f.style.top = (abajo + alto < innerHeight - 10 ? abajo : Math.max(barraAlto() + 6, r.top - alto - 8)) + "px";
  }
  function cerrarFlotante(){ $("#nota-flotante").hidden = true; }
  document.addEventListener("pointerdown", e => { if (!e.target.closest("#nota-flotante, mark[data-n], a[data-ir]")) cerrarFlotante(); });
  addEventListener("scroll", cerrarFlotante, { passive: true });
  function mostrarNotaFlotante(id, el){
    const n = lectura.estado.notas.find(x => x.id === id);
    if (!n) return;
    const tipo = { sub: "Subrayado", nota: "Nota", corr: "Corrección para Fénix" }[n.tipo];
    flotante(`<div class="etq">${tipo}${n.tipo === "corr" ? " · " + esc(estadoCorr(n)) : ""}</div>${n.texto ? `<p style="margin:6px 0 0">${esc(n.texto)}</p>` : ""}
      <div class="acciones">${n.tipo !== "sub" && !n.enviada ? `<button type="button" data-edit>Editar</button>` : ""}<button type="button" data-del>Quitar</button></div>`, el);
    const f = $("#nota-flotante");
    const e = $("[data-edit]", f);
    if (e) e.onclick = async () => { cerrarFlotante(); const t = await escribir(n.tipo, n.exacto, n.texto); if (t != null) { n.texto = t; n.modificado = Date.now(); await guardarEstado(lectura.estado); if (n.tipo === "corr") await encolarCorreccion(n); } };
    $("[data-del]", f).onclick = async () => { cerrarFlotante(); await borrarNota(n); };
  }
  async function borrarNota(n){
    n.borrado = true; n.modificado = Date.now();
    if (lectura) quitarMarca(n.id);
    if (n.tipo === "corr" && !n.enviada) { await DB.borrar("cola", n.id).catch(() => {}); pintarCola(); }
    await guardarEstado(lectura.estado);
    if ($("#dlgNotas").open) pintarNotas();
  }

  // ---------- marcadores ----------
  $("#btnMarcador").onclick = async () => {
    const L = lectura; if (!L) return;
    const ya = marcadorAqui();
    if (ya) { ya.borrado = true; ya.modificado = Date.now(); aviso("Marcador quitado."); }
    else { L.estado.marcadores.push({ id: nuevoId(), ...posicionActual(), capitulo: tituloCapitulo(), avance: avanceTotal(), creado: Date.now(), modificado: Date.now() }); aviso("Marcador puesto."); }
    await guardarEstado(L.estado);
    actualizarProgreso();
  };

  function estadoCorr(n){ return n.enviada ? "enviada a Fénix el " + new Date(n.enviada).toLocaleDateString("es-CL") : "por enviar (se manda sola con conexión)"; }
  function pintarNotas(){
    const L = lectura, cont = $("#listaNotas");
    const marc = L.estado.marcadores.filter(m => !m.borrado).sort((a, b) => (a.avance || 0) - (b.avance || 0));
    const notas = L.estado.notas.filter(n => !n.borrado);
    const orden = n => L.ep.spine.findIndex(s => s.href === n.href);
    notas.sort((a, b) => orden(a) - orden(b) || a.creado - b.creado);
    if (!marc.length && !notas.length) { cont.innerHTML = `<p class="vacio">Sin marcadores ni notas todavía.<br>Toca el marcador arriba, o selecciona texto para subrayar, anotar o mandar una corrección.</p>`; return; }
    const fecha = t => new Date(t).toLocaleDateString("es-CL", { day: "numeric", month: "short" });
    cont.innerHTML =
      (marc.length ? `<p class="etq">Marcadores</p>` + marc.map(m => `<div class="nota-item"><p>${esc(m.capitulo || "")} · ${Math.round((m.avance || 0) * 100)} %</p><blockquote>${esc((m.cita || "").slice(0, 140))}</blockquote>
        <div class="acciones">${fecha(m.creado)}<button type="button" data-ir-m="${m.id}">Ir</button><button type="button" data-del-m="${m.id}">Quitar</button></div></div>`).join("") : "") +
      (notas.length ? `<p class="etq">Subrayados, notas y correcciones</p>` + notas.map(n => `<div class="nota-item">
        <div class="etq">${{ sub: "Subrayado", nota: "Nota", corr: "Corrección" }[n.tipo]} · ${esc(n.capitulo || "")}${n.tipo === "corr" ? " · " + esc(estadoCorr(n)) : ""}${n.perdida ? " · no se ubicó en esta versión" : ""}</div>
        <blockquote>${esc(n.exacto.slice(0, 220))}</blockquote>${n.texto ? `<p>${esc(n.texto)}</p>` : ""}
        <div class="acciones">${fecha(n.creado)}<button type="button" data-ir-n="${n.id}">Ir</button><button type="button" data-del-n="${n.id}">Quitar</button></div></div>`).join("") : "");
  }
  $("#btnNotas").onclick = () => { pintarNotas(); $("#dlgNotas").showModal(); };
  $("#listaNotas").addEventListener("click", async e => {
    const L = lectura, b = e.target.closest("button"); if (!b || !L) return;
    if (b.dataset.irM) { const m = L.estado.marcadores.find(x => x.id === b.dataset.irM); $("#dlgNotas").close(); await irAPosicion(m, false); mostrarControles(false); }
    if (b.dataset.delM) { const m = L.estado.marcadores.find(x => x.id === b.dataset.delM); m.borrado = true; m.modificado = Date.now(); await guardarEstado(L.estado); pintarNotas(); actualizarProgreso(); }
    if (b.dataset.irN) {
      const n = L.estado.notas.find(x => x.id === b.dataset.irN); $("#dlgNotas").close();
      const i = L.ep.spine.findIndex(s => s.href === n.href);
      if (i >= 0 && i !== L.i) await mostrarCapitulo(i, 0);
      const m = $(`#texto mark[data-n="${CSS.escape(n.id)}"]`);
      if (m) { irPagina(paginaConPies(() => paginaDeElemento(m))); m.classList.add("lx-destello"); setTimeout(() => m.classList.remove("lx-destello"), 1700); }
      mostrarControles(false);
    }
    if (b.dataset.delN) await borrarNota(L.estado.notas.find(x => x.id === b.dataset.delN));
  });
  $("#btnAjustes").onclick = () => { pintarAjustes(); $("#dlgAjustes").showModal(); };

  // ---------- correcciones a Fénix ----------
  async function encolarCorreccion(n){
    const L = lectura, l = L.libro;
    const datos = {
      libro: l.titulo, autor: l.autor, id_fenix: l.fenix ? `${l.fenix.id} (${l.fenix.idioma})` : "(EPUB agregado a mano)",
      identificador_epub: l.ident || "", version_sha: (l.sha || "").slice(0, 16),
      capitulo: n.capitulo || "", archivo_xhtml: n.href,
      texto_marcado: n.exacto, contexto: `…${n.prefijo}[[${n.exacto}]]${n.sufijo}…`,
      correccion: n.texto, nota_id: n.id, origen: "lector",
    };
    await DB.poner("cola", { id: n.id, libro: l.id, datos, creado: Date.now() });
    enviarCola();
  }
  // Antes iban por FormSubmit, que dejó de existir (31-dic-2026): por eso el destino es propio.
  // Cada envío tiene plazo, se prueba dos veces y, si no sale, el lector dice cuántas quedan y por qué.
  const PLAZO_ENVIO = 30e3;
  let envio = null, motivoCola = "";
  const enviarCola = () => envio || (envio = vaciarCola().catch(e => { console.warn(e); motivoCola = "No se pudo leer la lista de este dispositivo."; })
    .finally(() => { envio = null; return pintarCola(); }));
  async function mandar(datos){
    try {
      // Sin cabeceras: va como text/plain y no gatilla el preflight CORS, que Apps Script no atiende.
      const r = await fetch(CORRECCIONES, { method: "POST", body: JSON.stringify({ ...datos, tipo: "correccion" }), signal: plazo(PLAZO_ENVIO) });
      const j = await r.json().catch(() => ({}));
      // Solo cuenta como enviada si el servicio lo confirma: Google responde 200 también con una página de error.
      if (r.ok && j.ok === true) return null;
      return { motivo: `El servicio que las recibe rechazó el envío (${j.error || r.status}).` };
    } catch (e) {
      return { red: true, motivo: !enLinea() ? "Sin conexión a internet." : /Timeout|Abort/.test(e.name) ? "El servicio que las recibe no respondió a tiempo." : "No se pudo conectar con el servicio que las recibe." };
    }
  }
  async function vaciarCola(){
    motivoCola = "";
    const rechazadas = new Set();
    let seguidas = 0;
    for (;;) {
      const c = (await DB.todos("cola")).filter(x => !rechazadas.has(x.id)).sort((a, b) => a.creado - b.creado)[0];
      if (!c) return;
      if (!enLinea()) { motivoCola = "Sin conexión a internet."; return; }
      await pintarCola();
      const falla = await mandar(c.datos);
      if (falla) {
        motivoCola = falla.motivo;
        if (!falla.red) rechazadas.add(c.id); // una rechazada no detiene a las demás
        else if (++seguidas >= 2) return;     // sin servicio: se reintenta después, en orden
        continue;
      }
      seguidas = 0;
      if (!rechazadas.size) motivoCola = "";
      const ahora = await DB.get("cola", c.id);
      if (ahora && ahora.creado !== c.creado) continue; // se editó mientras viajaba: va de nuevo
      await DB.borrar("cola", c.id);
      const e = lectura && lectura.libro.id === c.libro ? lectura.estado : await estadoDe(c.libro);
      const n = e.notas.find(x => x.id === c.id);
      if (n) { n.enviada = Date.now(); n.modificado = Date.now(); await guardarEstado(e); }
      if (lectura && lectura.libro.id === c.libro && $("#dlgNotas").open) pintarNotas();
    }
  }
  async function pintarCola(){
    const n = (await DB.todos("cola").catch(() => [])).length;
    $$(".cola-envio").forEach(a => {
      a.hidden = !n;
      $("b", a).textContent = n === 1 ? "1 corrección por enviar" : `${n} correcciones por enviar`;
      $("span", a).textContent = envio ? "Enviando a Fénix…" : (motivoCola ? motivoCola + " " : "") + "Están guardadas aquí y se reintenta solo.";
      const b = $("button", a);
      b.textContent = envio ? "Enviando…" : "Enviar ahora";
      b.setAttribute("aria-disabled", String(!!envio));
    });
    return n;
  }
  $$(".cola-envio button").forEach(b => b.onclick = async () => {
    if (envio) return;
    const quedan = await enviarCola().then(pintarCola);
    // Si falla, el motivo ya queda escrito junto al botón: un aviso flotante lo taparía.
    if (!quedan) aviso("Correcciones enviadas a Fénix. ¡Gracias!", 4200, { tipo: "exito" });
  });
  // Al volver a la app se reintenta enseguida: en segundo plano Android detiene los relojes.
  document.addEventListener("visibilitychange", () => { if (!document.hidden) enviarCola(); });

  // ---------- nube (Google Drive) ----------
  const Nube = (() => {
    let token = null, vence = 0, cliente = null, sucio = false, sincronizando = false, carpetaId = "", archivoId = "";
    const activa = () => { try { return !!GOOGLE_CLIENTE && localStorage.getItem("lector.nube") === "1"; } catch { return false; } };
    try { const t = JSON.parse(sessionStorage.getItem("lector.token") || "null"); if (t && t.vence > Date.now() + 60e3) { token = t.token; vence = t.vence; } } catch {}
    const valido = () => token && vence > Date.now() + 60e3;
    function pintar(estado){
      const b = $("#btnNube");
      b.hidden = !GOOGLE_CLIENTE;
      $("#nubeTxt").textContent = estado || (activa() ? (sucio ? "Sincronizar" : "En la nube") : "Guardar en la nube");
      b.title = activa() ? "Sincronizar ahora con tu Google Drive" : "Guardar libros, avances y notas en tu Google Drive";
    }
    function cargarGis(){
      if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
      return new Promise((ok, mal) => {
        const s = document.createElement("script");
        s.src = "https://accounts.google.com/gsi/client"; s.async = true;
        s.onload = ok; s.onerror = () => mal(new Error("No se pudo cargar Google (¿sin conexión?)."));
        document.head.append(s);
      });
    }
    // Pedir el permiso necesita un toque del lector (Google abre una ventana): solo desde el botón.
    async function pedirToken(primeraVez){
      await cargarGis();
      return new Promise((ok, mal) => {
        cliente = google.accounts.oauth2.initTokenClient({
          client_id: GOOGLE_CLIENTE, scope: "https://www.googleapis.com/auth/drive.file",
          callback: r => {
            if (r.error) return mal(new Error("Google no dio el permiso."));
            token = r.access_token; vence = Date.now() + (r.expires_in || 3600) * 1000;
            try { sessionStorage.setItem("lector.token", JSON.stringify({ token, vence })); } catch {}
            ok();
          },
          error_callback: () => mal(new Error("Se cerró la ventana de Google.")),
        });
        cliente.requestAccessToken({ prompt: primeraVez ? "consent" : "" });
      });
    }
    async function api(metodo, url, cuerpo, tipo){
      const r = await fetch(url, { method: metodo, headers: { Authorization: "Bearer " + token, ...(tipo ? { "Content-Type": tipo } : {}) }, body: cuerpo });
      if (r.status === 401) { token = null; throw new Error("La sesión de Google venció."); }
      if (!r.ok) throw new Error(`Drive respondió ${r.status}.`);
      return r;
    }
    const DRIVE = "https://www.googleapis.com/drive/v3/files";
    const SUBIR = "https://www.googleapis.com/upload/drive/v3/files";
    async function buscar(q){
      const r = await api("GET", `${DRIVE}?q=${encodeURIComponent(q)}&fields=files(id,name,modifiedTime)&spaces=drive`);
      return (await r.json()).files || [];
    }
    async function carpeta(){
      if (carpetaId) return carpetaId;
      const f = await buscar(`name='${CARPETA_NUBE}' and mimeType='application/vnd.google-apps.folder' and trashed=false`);
      if (f.length) return (carpetaId = f[0].id);
      const r = await api("POST", DRIVE, JSON.stringify({ name: CARPETA_NUBE, mimeType: "application/vnd.google-apps.folder" }), "application/json");
      return (carpetaId = (await r.json()).id);
    }
    async function subir(nombre, blob, tipo, id){
      const meta = id ? {} : { name: nombre, parents: [await carpeta()] };
      const fd = new FormData();
      fd.append("metadata", new Blob([JSON.stringify(meta)], { type: "application/json" }));
      fd.append("file", new Blob([blob], { type: tipo }));
      const r = await api(id ? "PATCH" : "POST", `${SUBIR}${id ? "/" + id : ""}?uploadType=multipart&fields=id`, fd);
      return (await r.json()).id;
    }
    // Une lo local con lo de la nube: posición más reciente; notas y marcadores por id, gana el
    // modificado más nuevo (un borrado también es una modificación); un libro borrado se borra en todos.
    function unirEstado(a, b){
      if (!a) return b; if (!b) return a;
      const lista = (x, y) => { const m = new Map(); [...(x || []), ...(y || [])].forEach(n => { const p = m.get(n.id); if (!p || (n.modificado || 0) > (p.modificado || 0)) m.set(n.id, n); }); return [...m.values()]; };
      return { id: a.id, pos: (a.pos && b.pos ? (a.pos.t >= b.pos.t ? a.pos : b.pos) : a.pos || b.pos), marcadores: lista(a.marcadores, b.marcadores), notas: lista(a.notas, b.notas), modificado: Math.max(a.modificado || 0, b.modificado || 0) };
    }
    async function sincronizar(conToque){
      pintar();
      if (!activa() || sincronizando || !enLinea()) return;
      if (!valido()) { if (!conToque) return; try { await pedirToken(false); } catch (e) { aviso(e.message); return; } }
      sincronizando = true; pintar("Sincronizando…");
      try {
        const dir = await carpeta();
        if (!archivoId) { const f = await buscar(`name='${ARCHIVO_NUBE}' and '${dir}' in parents and trashed=false`); archivoId = f[0] ? f[0].id : ""; }
        const remoto = archivoId ? await (await api("GET", `${DRIVE}/${archivoId}?alt=media`)).json().catch(() => ({})) : {};
        const libros = await DB.todos("libros"), borrados = { ...(remoto.borrados || {}), ...(await conf.leer("borrados", {})) };
        for (const [id, t] of Object.entries(remoto.borrados || {})) if ((borrados[id] || 0) < t) borrados[id] = t;
        // Libros borrados en otro dispositivo después de agregarse aquí.
        for (const l of libros) if (borrados[l.id] && borrados[l.id] > (l.actualizado || l.agregado)) await DB.borrarLibro(l.id);
        await conf.poner("borrados", borrados);
        // Estado: local + remoto.
        const estados = {};
        for (const e of await DB.todos("estado")) estados[e.id] = e;
        for (const [id, e] of Object.entries(remoto.estado || {})) estados[id] = unirEstado(estados[id], e);
        for (const e of Object.values(estados)) await DB.poner("estado", e);
        if (lectura && estados[lectura.libro.id]) { const n = estados[lectura.libro.id]; lectura.estado.notas = n.notas; lectura.estado.marcadores = n.marcadores; }
        // Libros que están en la nube y no aquí: los de Fénix se bajan de Fénix; los propios, de Drive.
        const aqui = new Set((await DB.todos("libros")).map(l => l.id));
        const cat = await traerCatalogo();
        for (const [id, m] of Object.entries(remoto.libros || {})) {
          if (aqui.has(id) || (borrados[id] && borrados[id] >= (m.actualizado || 0))) continue;
          try {
            if (m.fenix && cat) { const c = cat.libros.find(x => x.id === m.fenix.id && x.idioma === m.fenix.idioma); if (c) await bajarDeFenix(c); }
            else if (m.driveId) { const archivo = await (await api("GET", `${DRIVE}/${m.driveId}?alt=media`)).blob(); const { libro } = await guardarEpub(archivo, { bilingue: m.bilingue }); libro.driveId = m.driveId; await DB.poner("libros", libro); }
          } catch (e) { console.warn("Nube: no se bajó", m.titulo, e); }
        }
        // Libros propios que la nube aún no tiene.
        const fichas = {};
        for (const l of await DB.todos("libros")) {
          if (l.origen === "archivo" && !l.driveId) {
            const a = await DB.get("archivos", l.id);
            if (a) { l.driveId = await subir(`${l.titulo} - ${l.id}.epub`, a.blob, "application/epub+zip"); await DB.poner("libros", l); }
          }
          fichas[l.id] = { titulo: l.titulo, autor: l.autor, idioma: l.idioma, fenix: l.fenix, origen: l.origen, driveId: l.driveId || "", bilingue: l.bilingue, sha: l.sha, version: l.version, avance: l.avance || 0, leido: l.leido || 0, actualizado: l.actualizado || l.agregado };
        }
        const todo = { formato: 1, generado: new Date().toISOString(), libros: fichas, estado: Object.fromEntries((await DB.todos("estado")).map(e => [e.id, e])), borrados };
        archivoId = await subir(ARCHIVO_NUBE, JSON.stringify(todo), "application/json", archivoId || "");
        sucio = false;
        await conf.poner("nubeUltima", Date.now());
        if (!lectura) pintarBiblioteca();
      } catch (e) { console.warn("Nube:", e); sucio = true; if (conToque) aviso(e.message || "No se pudo sincronizar; se intentará de nuevo."); }
      finally { sincronizando = false; pintar(); }
    }
    let empuje;
    return {
      activa,
      pintar,
      sincronizar,
      pendiente(){ if (!activa()) return; sucio = true; pintar(); clearTimeout(empuje); empuje = setTimeout(() => sincronizar(false), 20e3); },
      async boton(){
        if (!enLinea()) return aviso("Sin conexión: la nube se sincroniza cuando vuelva la señal.");
        if (!activa()) {
          try { await pedirToken(true); } catch (e) { return aviso(e.message); }
          localStorage.setItem("lector.nube", "1");
          aviso("Listo: tus libros, avances y notas se guardan en tu Google Drive, carpeta «Fénix - Lector».", 6000);
        }
        sincronizar(true);
      },
    };
  })();
  $("#btnNube").onclick = () => Nube.boton();

  // Para las pruebas de herramientas/revisar_diseno.py: dónde va la lectura, sin tocar nada.
  window.lectorEstado = () => {
    const L = vuelta?.origen || lectura;
    return L && { i: L.i, pag: L.pag, paginas: L.paginas, ancla: L.ancla, piesPendientes: !!L.pies };
  };

  // ---------- instalar ----------
  let pedirInstalar = null;
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); pedirInstalar = e; $("#btnInstalar").hidden = false; });
  addEventListener("appinstalled", () => { $("#avisoGuardar").hidden = true; });
  $("#btnInstalar").onclick = async () => {
    if (!pedirInstalar) return;
    pedirInstalar.prompt();
    const r = await pedirInstalar.userChoice.catch(() => null);
    pedirInstalar = null; $("#btnInstalar").hidden = true;
    if (r && r.outcome === "accepted") $("#avisoGuardar").hidden = true;
  };
  $("#btnEntendido").onclick = () => { $("#avisoGuardar").hidden = true; try { localStorage.setItem("lector.avisoGuardar", "1"); } catch {} };

  // ---------- app de Android ----------
  // En la web: el botón para bajar el APK (no en iPhone, donde no se instala). En la app: el aviso cuando
  // hay un APK más nuevo; cada Release de GitHub se llama lector-v<versionCode> (.github/workflows/apk.yml)
  // y trae el APK dos veces: lector-fenix-1.<n>.apk (el que se baja, para saber qué versión es) y
  // lector-fenix.apk (nombre fijo de releases/latest/download, respaldo si no se alcanza a leer el Release).
  $$("a.apk").forEach(a => { a.href = APK; });
  if (!APP && !/iPhone|iPad|iPod/.test(navigator.userAgent) && !(navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) $("#btnApp").hidden = false;
  $("#btnApp").onclick = () => {
    $("#dlgApp").showModal();
    if (!consultaApk) consultaApk = ultimoApk().then(u => {
      $$("a.apk").forEach(a => { a.href = u.url; });
      $$(".apk-nombre").forEach(b => { b.textContent = u.nombre; });
    }).catch(() => { consultaApk = null; });
  };
  async function ultimoApk(){
    const r = await fetch("https://api.github.com/repos/talcaldeg/fenix/releases/latest", { cache: "no-cache", signal: plazo(10000) });
    if (!r.ok) throw new Error("GitHub respondió " + r.status);
    const j = await r.json(), tag = /^lector-v([1-9]\d{0,9})$/.exec(j.tag_name);
    const n = tag && Number(tag[1]);
    if (!n || n > 2147483647 || j.draft || j.prerelease) throw new Error("Versión inválida");
    const existe = nombre => j.assets.some(a => a.name === nombre && (!a.state || a.state === "uploaded"));
    const nombre = "lector-fenix-1." + n + ".apk";
    if (!existe(nombre)) throw new Error("Falta el APK de esta versión");
    // No seguir enlaces de la respuesta. Android también construye su propia dirección.
    const url = "https://github.com/talcaldeg/fenix/releases/download/lector-v" + n + "/" + nombre;
    const web = !!instalada?.interfaz && existe("lector-web-" + instalada.interfaz + ".fenix");
    return { n, nombre, url, web };
  }
  let consultaApk, instalada, ultimo, lista = 0, revisando = false, abriendo = false;
  let estadoApp = "", descargaAbierta = 0, horaRevision = 0;
  const versionLector = () => instalada.lector || instalada.versionCode;
  const requiereApk = () => ultimo && ultimo.n > Math.max(versionLector(), lista) && !ultimo.web;

  function pintarVersion(){
    if (!instalada) return;
    const apk = requiereApk(), boton = $("#btnBuscarApp");
    const revisar = revisando || abriendo;
    const estado = estadoApp || (lista ? "La versión 1." + lista + " se aplicará al iniciar la app." :
      apk ? "Hay una actualización para Android." : ultimo ? "Al día" : "");
    $("#versionTxt").textContent = "Lector Fénix 1." + versionLector() + (estado ? " · " + estado : "");
    boton.disabled = revisar;
    boton.textContent = revisar ? (abriendo ? "Abriendo…" : "Revisando…") :
      apk ? "Descargar actualización" : lista ? "Aplicar ahora" : "Buscar actualización";
    boton.classList.toggle("prim", !!(apk || lista));
    if (apk) {
      const abierta = descargaAbierta === ultimo.n;
      $("#avisoAppVer").textContent = "Lector Fénix 1." + ultimo.n + " para Android";
      $("#avisoAppPasos").textContent = abierta ?
        "Abre " + ultimo.nombre + " desde Descargas y toca «Actualizar». No desinstales la app." :
        "Abre el archivo descargado y toca «Actualizar». Conservas tus libros, tu página y tus notas.";
      const descargar = $("#avisoApp [data-actualizar]");
      descargar.disabled = revisar;
      descargar.textContent = abierta ? "Volver a descargar" : "Descargar actualización";
    }
    $("#avisoApp").hidden = !apk;
    $("#pieVersion").hidden = false;
  }

  // Solo se cambia de lector al arrancar, o a petición del usuario desde la biblioteca.
  // Aquí ya terminó pintarBiblioteca: confirma el primer arranque incluso sin conexión.
  async function buscarVersionApp(avisar = false){
    if (!APP || revisando || abriendo) return;
    revisando = true;
    horaRevision = Date.now();
    estadoApp = "";
    try {
      if (!instalada) instalada = await nativo("info", { bibliotecaLista: true });
      pintarVersion();
      if (lista) return;
      if (!enLinea()) {
        estadoApp = "Sin conexión";
        if (avisar) aviso("Buscaremos actualizaciones cuando vuelva la conexión.");
        return;
      }
      ultimo = await ultimoApk();
      if (ultimo.n <= versionLector()) {
        if (avisar) aviso("Ya tienes la última versión del lector.");
      } else if (ultimo.n === instalada.fallida) {
        estadoApp = "Se mantuvo la versión anterior porque la nueva no se abrió bien.";
      } else if (ultimo.web) {
        estadoApp = "Preparando la versión 1." + ultimo.n + "…";
        pintarVersion();
        await nativo("prepararLector", { version: ultimo.n });
        lista = ultimo.n;
        estadoApp = "";
      }
    } catch (e) {
      console.warn("Actualización de la app:", e);
      estadoApp = "No se pudo actualizar. Se volverá a intentar.";
      if (avisar) aviso("No se pudo actualizar el lector. Tu versión sigue disponible.");
    } finally {
      revisando = false;
      pintarVersion();
    }
  }
  async function actualizarApp(){
    if (!instalada || revisando || abriendo || lectura || aperturaEnCurso) return;
    const apk = requiereApk();
    if (!apk && !lista) return buscarVersionApp(true);
    abriendo = true;
    pintarVersion();
    try {
      if (apk) {
        if (!enLinea()) { aviso("Necesitas conexión para descargar la actualización."); return; }
        await nativo("actualizar", { version: ultimo.n });
        descargaAbierta = ultimo.n;
        await espera(1500); // No iniciar dos descargas por un doble toque.
      } else {
        await nativo("aplicarLector");
      }
    } catch (e) {
      aviso("No se pudo abrir la actualización", 8000, {
        tipo: "error", detalle: "Vuelve a intentarlo. Puedes seguir leyendo.",
        accion: { texto: "Reintentar", hacer: actualizarApp },
      });
    } finally {
      abriendo = false;
      pintarVersion();
    }
  }
  $("#btnBuscarApp").onclick = actualizarApp;
  $$("[data-actualizar]").forEach(b => { b.onclick = actualizarApp; });
  // Bordes de la hora y de los botones de Android (la app se dibuja debajo de ellos).
  let pedidoBordes = 0;
  async function ajustarBordes(){
    if (!APP) return;
    const pedido = ++pedidoBordes;
    try {
      const i = await nativo("insets");
      if (!i || pedido !== pedidoBordes) return;
      hito(`bordes ${i.arriba} ${i.abajo}`);
      const s = document.documentElement.style;
      s.setProperty("--sa-t", i.arriba + "px"); s.setProperty("--sa-b", i.abajo + "px");
      s.setProperty("--sa-l", i.izquierda + "px"); s.setProperty("--sa-r", i.derecha + "px");
    } catch {}
  }
  if (APP) { bordesListos = ajustarBordes(); addEventListener("resize", () => setTimeout(ajustarBordes, 300)); }

  // ---------- arranque ----------
  async function iniciar(){
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    try { const g = JSON.parse(localStorage.getItem("lector.ajustes") || "null"); if (g) aj = { ...AJ_DEF, ...g }; } catch {}
    aplicarAjustes();
    pintarRed();
    Nube.pintar();
    // Que el navegador no borre los libros cuando falte espacio. Si no lo promete y el lector no está
    // instalado, se sugiere instalarlo (instalado, el teléfono no los borra).
    try {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().then(ok => {
        let visto = false; try { visto = localStorage.getItem("lector.avisoGuardar") === "1"; } catch {}
        if (!ok && !instalado() && !visto && !APP) $("#avisoGuardar").hidden = false;
      }).catch(() => {});
    } catch {}
    // En la app el lector ya viene adentro: sin service worker.
    if (!APP && "serviceWorker" in navigator) navigator.serviceWorker.register("../sw.js").catch(() => {});
    const locales = await pintarBiblioteca();
    const revisionInicial = bibliotecaN;
    if (APP && locales.length) {
      // El APK trae las fuentes y el descompresor. Prepararlos al mostrar el estante
      // permite abrir el primer libro sin esperar su arranque ni leer ningún EPUB.
      if (document.fonts?.load && (aj.letra === "garamond" || aj.letra === "libro")) {
        for (const estilo of ["normal", "italic"]) document.fonts.load(estilo + ' 20px "EB Garamond"', "Aač").catch(() => {});
      }
      if (locales.some(l => l.bytes >= 1024 * 1024)) {
        try { iniciarWorkerEpub(); } catch {} // leerEpub también funciona sin Worker
      }
    }
    if (APP) {
      recibirDeAndroid();
      buscarVersionApp();
      setInterval(buscarVersionApp, CADA_ACTUALIZAR);
      addEventListener("online", () => buscarVersionApp());
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden && Date.now() - horaRevision >= CADA_ACTUALIZAR) buscarVersionApp();
      });
    }
    // Enlace desde la ficha de Fénix: lector/#fenix=<id>&l=<idioma> agrega el libro (si falta) y lo abre.
    const h = new URLSearchParams(location.hash.slice(1));
    if (h.get("fenix")) {
      const id = h.get("fenix"), idioma = h.get("l") || "es";
      history.replaceState(null, "", location.pathname);
      const ya = locales.find(l => esLibroFenix(l, { id, idioma }));
      if (ya) abrirLibro(ya.id);
      else {
        const encontrar = cat => cat?.libros.find(x => x.id === id && x.idioma === idioma);
        const c = encontrar(await traerCatalogo()) || (enLinea() && encontrar(await traerCatalogo(true)));
        if (c) await agregarDeFenix(c, true);
        else aviso(enLinea() ? "Ese libro no está en el catálogo del lector." : "Sin conexión: el libro se podrá agregar cuando vuelva la señal.");
      }
    } else if (h.get("leer")) abrirLibro(h.get("leer"));
    if (!aperturaEnCurso) document.documentElement.removeAttribute("data-abriendo");
    enviarCola();
    const ultima = await conf.leer("ultimaRevision", 0);
    if (Date.now() - ultima > 60e3) buscarActualizaciones(null, revisionInicial === bibliotecaN ? locales : null);
    else if (APP && enLinea()) traerCatalogo(true).then(pintarCatalogo);
    setInterval(() => { buscarActualizaciones(); enviarCola(); }, CADA_ACTUALIZAR);
    setInterval(enviarCola, 60e3);
    Nube.sincronizar(false);
  }
  iniciar().catch(e => {
    if (!aperturaEnCurso) document.documentElement.removeAttribute("data-abriendo");
    console.warn(e);
    aviso("No se pudo iniciar el lector", 9000, { tipo: "error", detalle: "Recarga la página para intentarlo de nuevo." });
  });
})();
