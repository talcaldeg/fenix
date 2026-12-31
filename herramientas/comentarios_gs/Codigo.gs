/**
 * Comentarios de lectores de Fénix (28-nov-2026): se publican al tiro y la revisión de ofensivos es posterior
 * (python herramientas/comentarios.py revisar / borrar). Vive ligado a la Google Sheet «Fénix - comentarios» de
 * talcaldeg@gmail.com; lo crea y despliega herramientas/comentarios_gs/desplegar.py por la Apps Script API.
 * No se edita en el editor web: se cambia acá y se vuelve a correr desplegar.py (misma URL).
 *
 * POST /exec  cuerpo JSON (text/plain, para no gatillar preflight) o formulario normal:
 *             { id_fenix, nombre, comentario, idioma, _honey, volver }
 *             -> { ok: true, comentario: { fecha, nombre, texto } }  |  { ok: false, error }
 * GET  /exec?id=<id_fenix>  -> { comentarios: [{ fecha, nombre, texto }] }, el más nuevo primero.
 *
 * Columnas de la hoja: fecha (ISO UTC), id_fenix, nombre, texto, idioma.
 *
 * Correcciones del lector (31-dic-2026, cuando dejó de existir FormSubmit): el mismo POST con tipo «correccion» y
 * los CAMPOS_CORR agrega una fila a la pestaña «correcciones» -> { ok: true }. No se publican: GET nunca las
 * devuelve. Reenviar la misma (mismo nota_id y texto) no la duplica. Se leen con herramientas/lector.py.
 */
var SITIO = "https://talcaldeg.github.io/fenix/";
var MAX_TEXTO = 2000, MAX_NOMBRE = 60, MAX_POR_LIBRO = 200;
var TOPE_ENVIOS = 40, VENTANA_SEG = 600;   // freno contra inundaciones: 40 comentarios cada 10 minutos en todo el sitio
var HOJA_CORR = "correcciones", TOPE_CORR = 300;   // correcciones cada VENTANA_SEG, con su cuenta aparte
var CAMPOS_CORR = ["nota_id", "libro", "autor", "id_fenix", "identificador_epub", "version_sha", "capitulo",
                   "archivo_xhtml", "texto_marcado", "contexto", "correccion", "origen"];
var MAX_CORR = 5000;
var RE_ID = /^[a-z0-9][a-z0-9-]{0,119}$/;

function hoja_() { return SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]; }

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function limpiar_(s, max, multilinea) {
  s = String(s == null ? "" : s).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  s = multilinea ? s.replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n") : s.replace(/\s+/g, " ");
  return s.trim().slice(0, max);
}

// Una celda que empieza con = + - @ sería fórmula: el apóstrofo la deja como texto y no se devuelve al leer.
function celda_(s) { return /^[=+\-@]/.test(s) ? "'" + s : s; }

function datos_(e) {
  var p = (e && e.parameter) || {};
  var tipo = e && e.postData ? String(e.postData.type || "") : "";
  if (e && e.postData && !/form-urlencoded|multipart/.test(tipo)) {
    try { return { d: JSON.parse(e.postData.contents || "{}"), ajax: true }; } catch (x) { return { d: {}, ajax: true }; }
  }
  return { d: p, ajax: false };
}

function respuestaForm_(ok, volver, idioma) {
  var en = idioma === "en";
  var msg = ok ? (en ? "Thank you! Your comment is now published." : "¡Gracias! Tu comentario ya está publicado.")
               : (en ? "It could not be sent. Please try again in a moment." : "No se pudo enviar. Inténtalo de nuevo en un momento.");
  var link = volver ? '<p><a href="' + volver.replace(/"/g, "&quot;") + '">' + (en ? "Back to the book" : "Volver al libro") + "</a></p>" : "";
  return HtmlService.createHtmlOutput('<base target="_top"><meta name="viewport" content="width=device-width"><p style="font:18px/1.5 Georgia,serif">' + msg + "</p>" + link)
    .setTitle("Fénix");
}

// La pestaña va al final: hoja_() (comentarios) es siempre la primera.
function hojaCorr_() {
  var libro = SpreadsheetApp.getActiveSpreadsheet(), h = libro.getSheetByName(HOJA_CORR);
  if (h) return h;
  h = libro.insertSheet(HOJA_CORR, libro.getSheets().length);
  h.appendRow(["fecha"].concat(CAMPOS_CORR));
  h.setFrozenRows(1);
  return h;
}

function guardarCorreccion_(d) {
  var v = CAMPOS_CORR.map(function (c) { return limpiar_(d[c], MAX_CORR, c === "correccion"); });
  var id = v[0], texto = v[CAMPOS_CORR.indexOf("correccion")];
  if (!/^[a-z0-9-]{1,64}$/i.test(id) || !(texto || v[CAMPOS_CORR.indexOf("texto_marcado")])) return { ok: false, error: "datos" };
  var cache = CacheService.getScriptCache(), lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return { ok: false, error: "ocupado" };
  try {
    var h = hojaCorr_(), n = h.getLastRow() - 1, col = CAMPOS_CORR.indexOf("correccion") + 2;
    if (n > 0) {
      var ids = h.getRange(2, 2, n, 1).getDisplayValues();
      for (var i = n - 1; i >= 0; i--) {
        if (ids[i][0] !== id) continue;
        if (h.getRange(i + 2, col).getDisplayValue() === texto) return { ok: true };   // reintento: ya estaba
        break;
      }
    }
    var envios = Number(cache.get("envios_corr") || 0);
    if (envios >= TOPE_CORR) return { ok: false, error: "tope" };
    cache.put("envios_corr", String(envios + 1), VENTANA_SEG);
    // Todo como texto: ni una huella «12e4...» ni un «=» del libro se reinterpretan.
    h.appendRow([new Date().toISOString()].concat(v).map(function (x) { return x ? "'" + x : ""; }));
    SpreadsheetApp.flush();
    return { ok: true };
  } finally {
    lock.releaseLock();
  }
}

function doPost(e) {
  var r = datos_(e), d = r.d || {};
  var volver = String(d.volver || "");
  if (volver.indexOf(SITIO) !== 0) volver = "";
  var idioma = d.idioma === "en" ? "en" : "es";
  var fin = function (o) { return r.ajax ? json_(o) : respuestaForm_(o.ok, volver, idioma); };

  if (d._honey) return fin({ ok: true, comentario: null });   // robot: se le dice que sí y no se guarda
  if (d.tipo === "correccion") return json_(guardarCorreccion_(d));
  var id = String(d.id_fenix || "");
  var texto = limpiar_(d.comentario, MAX_TEXTO, true);
  var nombre = limpiar_(d.nombre, MAX_NOMBRE, false);
  if (!RE_ID.test(id) || texto.length < 2) return fin({ ok: false, error: "datos" });

  var cache = CacheService.getScriptCache();
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return fin({ ok: false, error: "ocupado" });
  try {
    var n = Number(cache.get("envios") || 0);
    if (n >= TOPE_ENVIOS) return fin({ ok: false, error: "tope" });
    cache.put("envios", String(n + 1), VENTANA_SEG);
    var fecha = new Date().toISOString();
    hoja_().appendRow(["'" + fecha, id, celda_(nombre), celda_(texto), idioma]);
    cache.remove("c:" + id);
    return fin({ ok: true, comentario: { fecha: fecha, nombre: nombre, texto: texto } });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  var id = String((e && e.parameter && e.parameter.id) || "");
  if (!RE_ID.test(id)) return json_({ comentarios: [] });
  var cache = CacheService.getScriptCache(), clave = "c:" + id;
  var guardado = cache.get(clave);
  if (guardado) return ContentService.createTextOutput(guardado).setMimeType(ContentService.MimeType.JSON);
  var filas = hoja_().getDataRange().getDisplayValues().slice(1);
  var cs = filas.filter(function (f) { return f[1] === id && f[3]; })
    .map(function (f) { return { fecha: f[0], nombre: f[2], texto: f[3] }; })
    .sort(function (a, b) { return a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : 0; })
    .slice(0, MAX_POR_LIBRO);
  var salida = JSON.stringify({ comentarios: cs });
  cache.put(clave, salida, 60);   // lo borrado con comentarios.py deja de verse en a lo más un minuto
  return ContentService.createTextOutput(salida).setMimeType(ContentService.MimeType.JSON);
}
