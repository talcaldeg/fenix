// Copia lector/ a app/www, que Capacitor mete dentro del APK: así la app abre sin red desde la primera vez.
// El lector se da cuenta solo de que corre dentro de la app (window.Capacitor) y pide catálogo y libros a
// https://talcaldeg.github.io/fenix/ en vez de a «../». Lo corre .github/workflows/apk.yml (npm run preparar).
const fs = require("fs");
const path = require("path");
const { createHash } = require("crypto");

const origen = path.join(__dirname, "..", "lector");
const destino = path.join(__dirname, "www");
fs.rmSync(destino, { recursive: true, force: true });
fs.cpSync(origen, destino, { recursive: true });
// Cada APK identifica los recursos que puede abrir. Un cambio en Android, sus
// dependencias o su configuración exige otro APK. Editar lector/ no lo exige.
const hash = createHash("sha256");
function incluir(ruta) {
  if (ruta === "android/app/src/main/res/xml/config.xml") return; // generado por cap sync
  const archivo = path.join(__dirname, ruta);
  if (fs.statSync(archivo).isDirectory()) {
    for (const nombre of fs.readdirSync(archivo).sort()) incluir(ruta + "/" + nombre);
    return;
  }
  let datos = fs.readFileSync(archivo);
  if (/\.(java|kt|gradle|xml|json|properties|pro)$/.test(ruta)) {
    datos = Buffer.from(datos.toString("utf8").replace(/\r\n/g, "\n"));
  }
  hash.update(ruta).update("\0").update(createHash("sha256").update(datos).digest());
}
for (const ruta of [
  "package-lock.json", "capacitor.config.json", "android/app/src/main/java",
  "android/app/src/main/AndroidManifest.xml", "android/app/src/main/res",
  "android/app/build.gradle", "android/app/proguard-rules.pro", "android/variables.gradle",
  "android/build.gradle", "android/gradle.properties", "android/settings.gradle",
  "android/gradle/wrapper/gradle-wrapper.properties"
]) incluir(ruta);
fs.writeFileSync(path.join(destino, "interfaz.txt"), hash.digest("hex"));
console.log("lector/ copiado a", destino);
