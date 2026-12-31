/**
 * Formularios de Fénix y de talcaldeg.github.io (31-dic-2026, cuando dejó de existir FormSubmit): cada envío llega
 * como correo a talcaldeg@gmail.com, con el .zip adjunto si trae uno. Lo crea y despliega
 * herramientas/formularios_gs/desplegar.py; no se edita en el editor web.
 * Va aparte de comentarios_gs porque pide otro permiso (mandar correo) y así no arriesga comentarios ni correcciones.
 *
 * POST /exec  cuerpo JSON (text/plain, para no gatillar preflight):
 *             { _subject, _honey, email, <campo>: <valor>..., _archivo: { nombre, base64 } }
 *             -> { ok: true }  |  { ok: false, error }
 * El correo lleva cada campo en su línea y el valor en la siguiente: así lo leen lector.py y recibir_entrega.py.
 */
var DESTINO = "talcaldeg@gmail.com";   // fijo: nadie puede usar esto para escribirle a otro
var REMITENTE = "Formulario del sitio";   // recibir_entrega.py lo reconoce por este nombre
var RE_ASUNTO = /^(Fénix - |Radiografía de Power BI)/;
var MAX_CAMPOS = 30, MAX_VALOR = 10000, MAX_ZIP = 7e6;
var TOPE_ENVIOS = 40, VENTANA_SEG = 600;

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function limpiar_(s, max) {
  return String(s == null ? "" : s).replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
}

function doPost(e) {
  var d;
  try { d = JSON.parse(e.postData.contents); } catch (x) { return json_({ ok: false, error: "datos" }); }
  if (!d || typeof d !== "object") return json_({ ok: false, error: "datos" });
  if (d._honey) return json_({ ok: true });   // robot: se le dice que sí y no se manda
  var asunto = limpiar_(d._subject, 200).replace(/\s+/g, " ");
  if (!RE_ASUNTO.test(asunto)) return json_({ ok: false, error: "asunto" });

  var lineas = [];
  Object.keys(d).filter(function (k) { return k.charAt(0) !== "_"; }).slice(0, MAX_CAMPOS).forEach(function (k) {
    lineas.push(limpiar_(k, 60).replace(/\s+/g, " ") + "\n" + limpiar_(d[k], MAX_VALOR));
  });
  var opciones = { name: REMITENTE };
  var correo = limpiar_(d.email, 200);
  if (/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(correo)) opciones.replyTo = correo;
  if (d._archivo) {
    var nombre = limpiar_(d._archivo.nombre, 120).replace(/[^\w.\- áéíóúüñÁÉÍÓÚÜÑ]/g, "_"), bytes;
    try { bytes = Utilities.base64Decode(String(d._archivo.base64 || "")); } catch (x) { return json_({ ok: false, error: "archivo" }); }
    // Un .zip empieza con «PK».
    if (!/\.zip$/i.test(nombre) || !bytes.length || bytes.length > MAX_ZIP || bytes[0] !== 80 || bytes[1] !== 75) return json_({ ok: false, error: "archivo" });
    opciones.attachments = [Utilities.newBlob(bytes, "application/zip", nombre)];
  }
  if (!lineas.length) return json_({ ok: false, error: "datos" });

  var cache = CacheService.getScriptCache(), lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return json_({ ok: false, error: "ocupado" });
  try {
    var n = Number(cache.get("envios") || 0);
    if (n >= TOPE_ENVIOS || MailApp.getRemainingDailyQuota() < 1) return json_({ ok: false, error: "tope" });
    MailApp.sendEmail(DESTINO, asunto, lineas.join("\n\n") + "\n\nSubmitted at " + new Date().toISOString(), opciones);
    cache.put("envios", String(n + 1), VENTANA_SEG);
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// Abrirla con la cuenta dueña pide el permiso la primera vez; después solo dice que está activo.
function doGet() { return json_({ activo: true }); }
