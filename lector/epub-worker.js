"use strict";

importScripts("vendor/fflate.js");

// Una pestaña que aún usa el lector anterior pide el ZIP completo sin enviar «validar».
self.onmessage = async ({ data: { id, blob, validar = true } }) => {
  try {
    const datos = new Uint8Array(await blob.arrayBuffer());
    const tamanos = new Map();
    // Al importar un archivo externo se sigue comprobando el ZIP completo antes de reemplazar
    // una edición guardada. Al leer, basta el índice y los recursos comunes. Los capítulos muy
    // grandes se inflan aquí para no bloquear la pantalla cuando se pidan.
    const zip = fflate.unzipSync(datos, { filter: f => {
      tamanos.set(f.name, f.originalSize);
      return validar || /\.(xml|opf|ncx|css)$/i.test(f.name) ||
        (/\.x?html?$/i.test(f.name) && f.originalSize > 262144);
    } });
    const buffers = new Set(Object.values(zip).map(b => b.buffer));
    if (!validar) buffers.add(datos.buffer);
    self.postMessage({ id, zip, tamanos, datos: validar ? null : datos }, [...buffers]);
  } catch { self.postMessage({ id }); }
};
