// Huellas de los archivos de la copia, recordadas por tamaño y fecha. El porqué y el formato, en huellas.py
// (las dos comparten la misma memoria: fenix_huellas.json, en la carpeta de git de cada copia).
"use strict";
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const RAIZ = path.join(__dirname, "..");

const archivoMemoria = () => {
  const g = path.join(RAIZ, ".git");
  if (!fs.existsSync(g)) return null;
  if (fs.statSync(g).isDirectory()) return path.join(g, "fenix_huellas.json");
  return path.join(path.resolve(RAIZ, fs.readFileSync(g, "utf8").split("gitdir:")[1].trim()), "fenix_huellas.json");
};

let memoria = null, cambio = false;
const cargar = () => {
  try { memoria = JSON.parse(fs.readFileSync(archivoMemoria(), "utf8")); } catch { memoria = {}; }
};

const de = rel => {
  if (!memoria) cargar();
  const clave = rel.replace(/\\/g, "/"), ruta = path.join(RAIZ, rel);
  const s = fs.statSync(ruta, { bigint: true }), tam = Number(s.size), fecha = String(s.mtimeNs);
  const previo = memoria[clave];
  if (previo && previo[0] === tam && previo[1] === fecha) return previo;
  const datos = fs.readFileSync(ruta), h = a => crypto.createHash(a).update(datos).digest("hex");
  cambio = true;
  return memoria[clave] = [tam, fecha, h("sha1"), h("sha256")];
};

const guardar = () => {
  const f = archivoMemoria();
  if (!cambio || !f) return;
  const tmp = `${f}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(memoria));
  fs.renameSync(tmp, f);
  cambio = false;
};

module.exports = { sha1: rel => de(rel)[2], sha256: rel => de(rel)[3], guardar };
