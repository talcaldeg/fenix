"""Los EPUB y PDF de Fénix se entregan desde Cloudflare Pages: proyecto `fenix-libros`.

Por qué: GitHub Pages publica como máximo 1 GB por sitio y el 25-dic-2026 los EPUB pesaban 2,7 GB y los
PDF 4,4 GB. Cloudflare Pages es gratis, no publica un tope de peso total y admite 20.000 archivos por
sitio de hasta 25 MiB cada uno.

Cómo queda:
- En `datos.js` la ruta sigue siendo `libros/<archivo>`; el sitio y el lector la convierten en
  `https://fenix-libros.pages.dev/libros/<archivo>` (`urlArchivo` en index.html y gen_estaticos.js, y
  `LIBROS` en lector/lector.js).
- El botón del EPUB enlaza `/d/<archivo sin .epub>/<nombre con huella>.epub`: entre dos sitios el navegador
  ignora el atributo `download`, y así se conserva el nombre que evita «¿Descargar de nuevo?».
- Los que pasan de 25 MiB siguen en GitHub Pages: `_redirects` manda su dirección para allá.
- Los EPUB siguen en git (`fenix`) y los PDF en `fenix-pdf` (pdfs.py): son el original y el respaldo.

`sesion.py publicar` lo corre solo, después de pdfs.py y antes de subir el sitio que enlaza los libros.
Cada publicación en Cloudflare es el conjunto entero, pero wrangler sube solo lo que falta.

La conexión es de la cuenta de Fénix y vive en `~/.config/fenix-cloudflare`, aparte de la de Verum. Si
vence, `python herramientas/nube.py conectar` abre la página de permiso (la aprieta Tomás).

Uso a mano:
    python herramientas/nube.py subir <copia>      arma el conjunto y publica si algo cambió
    python herramientas/nube.py pendientes <copia> qué falta o cambió desde la última subida
    python herramientas/nube.py conectar           vuelve a pedir el permiso de Cloudflare
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import pdfs  # noqa: E402

PROYECTO = "fenix-libros"
CUENTA = "b8ea3bcc5fb80cb3125afbf7d1cd93e2"
SITIO = "https://fenix-libros.pages.dev/"
SITIO_EPUB = "https://talcaldeg.github.io/fenix/"
WRANGLER = "wrangler@4.177.0"
TOPE_ARCHIVO = 25 * 1024 * 1024
TOPE_CANTIDAD = 20000
AVISO_CANTIDAD = 18000

CABECERAS = """/libros/*
  Access-Control-Allow-Origin: *
/d/*
  Access-Control-Allow-Origin: *
  X-Robots-Tag: noindex
"""
NO_ESTA = """<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Archivo no encontrado - Proyecto Fénix</title>
<style>:root{color-scheme:light dark}body{font:1.1rem/1.6 Georgia,serif;max-width:34rem;margin:15vh auto;padding:0 1.2rem}</style>
</head><body><p>Este archivo no existe o cambió de nombre.</p>
<p><a href="https://talcaldeg.github.io/fenix/">Ir a la biblioteca de Proyecto Fénix</a></p></body></html>
"""


def _taller() -> Path:
    """Carpeta de trabajo dentro del .git común: no se versiona ni la ve el respaldo."""
    aqui = Path(__file__).resolve().parent.parent
    comun = subprocess.run(["git", "rev-parse", "--git-common-dir"], cwd=aqui, capture_output=True, text=True,
                           check=True).stdout.strip()
    return (aqui / comun).resolve() / "fenix_nube"


def _entorno() -> dict:
    return dict(os.environ, XDG_CONFIG_HOME=str(Path.home() / ".config" / "fenix-cloudflare"),
                CLOUDFLARE_ACCOUNT_ID=CUENTA, WRANGLER_SEND_METRICS="false", WRANGLER_HIDE_BANNER="true")


def _wrangler(*args, cwd, capturar=True):
    npx = shutil.which("npx.cmd") or shutil.which("npx")
    if not npx:
        sys.exit("No está npx (Node.js): hace falta para subir los libros a Cloudflare.")
    return subprocess.run([npx, "--yes", WRANGLER, *args], cwd=cwd, env=_entorno(), capture_output=capturar,
                          text=True, encoding="utf-8", errors="replace")


def fuentes(copia) -> dict:
    """{nombre: ruta} de todo lo publicado: EPUB de la copia y PDF de fenix-pdf."""
    todo = {p.name: p for p in (Path(copia) / "libros").glob("*.epub")}
    todo.update({p.name: p for p in (pdfs.carpeta_pdf() / "libros").glob("*.pdf")})
    return todo


def _estado(todo) -> dict:
    """{nombre: sha256}. La huella se recuerda por tamaño y fecha: no se releen 7 GB cada vez."""
    cache_f = _taller() / "huellas.json"
    cache = json.loads(cache_f.read_text(encoding="utf-8")) if cache_f.exists() else {}
    nuevo, salida = {}, {}

    def una(par):
        nombre, ruta = par
        s = ruta.stat()
        clave = [s.st_size, s.st_mtime_ns]
        previo = cache.get(nombre)
        if previo and previo[0] == clave:
            return nombre, clave, previo[1]
        return nombre, clave, hashlib.sha256(ruta.read_bytes()).hexdigest()

    with ThreadPoolExecutor(4) as ex:
        for nombre, clave, sha in ex.map(una, todo.items()):
            nuevo[nombre], salida[nombre] = [clave, sha], sha
    cache_f.parent.mkdir(parents=True, exist_ok=True)
    cache_f.write_text(json.dumps(nuevo), encoding="utf-8")
    return salida


def _publicado() -> dict:
    f = _taller() / "publicado.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}


def pendientes(copia) -> list:
    ahora, antes = _estado(fuentes(copia)), _publicado()
    return sorted(n for n in set(ahora) | set(antes) if ahora.get(n) != antes.get(n))


def armar(todo) -> Path:
    """El conjunto a publicar, con enlaces duros: no ocupa disco ni toca los originales."""
    sitio = _taller() / "sitio"
    libros = sitio / "libros"
    libros.mkdir(parents=True, exist_ok=True)
    grandes = {n for n, p in todo.items() if p.stat().st_size > TOPE_ARCHIVO}
    van = {n: p for n, p in todo.items() if n not in grandes}
    if len(van) + 3 > TOPE_CANTIDAD:
        sys.exit(f"{len(van)} libros: Cloudflare Pages admite {TOPE_CANTIDAD} archivos por sitio. Abrir un segundo proyecto.")
    if len(van) > AVISO_CANTIDAD:
        print(f"Aviso: {len(van)} archivos en Cloudflare, de un máximo de {TOPE_CANTIDAD}.")
    for viejo in libros.iterdir():
        if viejo.name not in van:
            viejo.unlink()
    for n, p in van.items():
        d = libros / n
        if d.exists():
            if os.path.samefile(d, p):
                continue
            d.unlink()
        try:
            os.link(p, d)
        except OSError:
            shutil.copy2(p, d)
    reglas = []
    for n in sorted(grandes):
        if n.endswith(".epub"):
            reglas += [f"/libros/{n} {SITIO_EPUB}libros/{n} 302", f"/d/{n[:-5]}/* {SITIO_EPUB}libros/{n} 302"]
        else:
            reglas.append(f"/libros/{n} {pdfs.SITIO_PDF}libros/{n} 302")
    if sum(r.startswith("/d/") for r in reglas) > 90:
        sys.exit("Más de 90 EPUB sobre 25 MiB: pasan las reglas que admite Cloudflare. Comprimir sus láminas.")
    reglas.append("/d/:libro/:nombre /libros/:libro.epub 200")
    (sitio / "_redirects").write_text("\n".join(reglas) + "\n", encoding="utf-8", newline="\n")
    (sitio / "_headers").write_text(CABECERAS, encoding="utf-8", newline="\n")
    (sitio / "404.html").write_text(NO_ESTA, encoding="utf-8", newline="\n")
    return sitio


def _bajar(ruta) -> bytes:
    pedido = urllib.request.Request(SITIO + ruta, headers={"User-Agent": "Mozilla/5.0", "Cache-Control": "no-cache"})
    return urllib.request.urlopen(pedido, timeout=90).read()


def comprobar(nombres, estado, maximo=24) -> list:
    """Baja lo recién subido y lo compara byte a byte. Devuelve los que no calzan."""
    def mal(n):
        for espera in (0, 5, 15, 30):
            time.sleep(espera)
            try:
                if hashlib.sha256(_bajar("libros/" + n)).hexdigest() == estado[n]:
                    return None
            except (urllib.error.URLError, TimeoutError, ConnectionError):
                pass
        return n
    paso = max(1, len(nombres) // maximo)
    with ThreadPoolExecutor(4) as ex:
        return [n for n in ex.map(mal, nombres[::paso][:maximo]) if n]


def subir(copia) -> list:
    """Publica en Cloudflare si algo cambió. Devuelve los nombres nuevos, cambiados o quitados."""
    todo = fuentes(copia)
    estado, antes = _estado(todo), _publicado()
    cambios = sorted(n for n in set(estado) | set(antes) if estado.get(n) != antes.get(n))
    if not cambios:
        return []
    sitio = armar(todo)
    for intento in range(3):
        r = _wrangler("pages", "deploy", str(sitio), "--project-name", PROYECTO, "--branch", "main",
                      "--commit-dirty=true", cwd=_taller())
        if r.returncode == 0:
            break
        salida = (r.stdout + r.stderr)[-1500:]
        if "not authenticated" in salida or "wrangler login" in salida:
            sys.exit("Venció el permiso de Cloudflare: correr «python herramientas/nube.py conectar» y publicar de nuevo.")
        print(f"Cloudflare falló ({intento + 1}/3); lo ya subido no se repite.\n{salida}", flush=True)
        time.sleep(10)
    else:
        sys.exit("No se pudieron subir los libros a Cloudflare tras 3 intentos. El sitio no se publicó.")
    malos = comprobar([n for n in cambios if n in estado], estado)
    if malos:
        sys.exit("Cloudflare no entrega bien estos libros; el sitio no se publicó: " + ", ".join(malos))
    (_taller() / "publicado.json").write_text(json.dumps(estado), encoding="utf-8")
    return cambios


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    if sys.argv[1:] == ["conectar"]:
        _taller().mkdir(parents=True, exist_ok=True)
        sys.exit(_wrangler("login", "--scopes", "account:read", "user:read", "pages:write", cwd=_taller(),
                           capturar=False).returncode)
    if len(sys.argv) != 3 or sys.argv[1] not in ("subir", "pendientes"):
        sys.exit(__doc__)
    lista = (subir if sys.argv[1] == "subir" else pendientes)(sys.argv[2])
    print(("Subidos: " if sys.argv[1] == "subir" else "Pendientes: ") + str(len(lista)), ", ".join(lista[:20]))
