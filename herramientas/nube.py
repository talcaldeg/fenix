"""Los EPUB, los PDF y las portadas grandes de Fénix se entregan desde Cloudflare Pages: proyectos
`fenix-libros` y `fenix-img`.

Por qué: GitHub Pages publica como máximo 1 GB por sitio y el 25-dic-2026 los EPUB pesaban 2,7 GB y los
PDF 4,4 GB. Cloudflare Pages es gratis, no publica un tope de peso total y admite 20.000 archivos por
sitio de hasta 25 MiB cada uno.

Cómo queda:
- En `datos.js` la ruta sigue siendo `libros/<archivo>`; el sitio y el lector la convierten en
  `https://fenix-libros.pages.dev/libros/<archivo>` (`urlArchivo` en index.html y gen_estaticos.js, y
  `LIBROS` en lector/lector.js).
- El botón del EPUB enlaza `/d/<archivo sin .epub>/<nombre con huella>.epub`: entre dos sitios el navegador
  ignora el atributo `download`, y así se conserva el nombre que evita «¿Descargar de nuevo?».
- Los que pasan de 25 MiB siguen en GitHub: `_redirects` manda los EPUB a raw.githubusercontent.com y los PDF
  al sitio de `fenix-pdf`, que publica solo esos (raw los bajaría en vez de abrirlos).
- Los EPUB siguen en git (`fenix`) y los PDF en `fenix-pdf` (pdfs.py): son el original y el respaldo. Desde el
  30-dic-2026 no se publican en GitHub Pages; el 404.html de cada sitio redirige sus direcciones antiguas.
- Las portadas de 600x900 (`img/portadas/*.jpg`) y las de compartir (`img/portadas/og/`) van a `fenix-img`, con la
  misma ruta; las miniaturas siguen en el sitio, porque el service worker las guarda para leer sin señal.

`sesion.py publicar` lo corre solo, después de pdfs.py y antes de subir el sitio que enlaza los libros.
Cada publicación en Cloudflare es el conjunto entero, pero wrangler sube solo lo que falta.

La conexión es de la cuenta de Fénix y vive en `~/.config/fenix-cloudflare`, aparte de la de Verum. Si
vence, `python herramientas/nube.py conectar` abre la página de permiso (la aprieta Tomás).

Uso a mano:
    python herramientas/nube.py subir <copia>      arma los dos conjuntos y publica lo que cambió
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
import en_linea  # noqa: E402
import pdfs  # noqa: E402

LIBROS, IMAGENES = "fenix-libros", "fenix-img"
CUENTA = "b8ea3bcc5fb80cb3125afbf7d1cd93e2"
ORIGEN_EPUB = "https://raw.githubusercontent.com/talcaldeg/fenix/main/"
WRANGLER = "wrangler@4.177.0"
TOPE_ARCHIVO = 25 * 1024 * 1024
TOPE_CANTIDAD = 20000
AVISO_CANTIDAD = 18000

CABECERAS = {
    LIBROS: """/libros/*
  Access-Control-Allow-Origin: *
/d/*
  Access-Control-Allow-Origin: *
  X-Robots-Tag: noindex
""",
    IMAGENES: """/img/*
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=86400
"""}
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


def fuentes(copia, proyecto=LIBROS) -> dict:
    """{ruta en el sitio: archivo} de todo lo publicado: EPUB de la copia y PDF de fenix-pdf, o las portadas."""
    if proyecto == IMAGENES:
        portadas = Path(copia) / "img" / "portadas"
        return {f"img/portadas/{sub}{p.name}": p for sub in ("", "og/") for p in (portadas / sub).glob("*.jpg")}
    todo = {"libros/" + p.name: p for p in (Path(copia) / "libros").glob("*.epub")}
    todo.update({"libros/" + p.name: p for p in (pdfs.carpeta_pdf() / "libros").glob("*.pdf")})
    return todo


def _nota(que, proyecto) -> Path:
    return _taller() / f"{que}_{proyecto}.json"


def _estado(todo, proyecto) -> dict:
    """{ruta: sha256}. La huella se recuerda por tamaño y fecha: no se releen 7 GB cada vez."""
    cache_f = _nota("huellas", proyecto)
    cache = json.loads(cache_f.read_text(encoding="utf-8")) if cache_f.exists() else {}
    nuevo, salida = {}, {}

    def una(par):
        ruta, archivo = par
        s = archivo.stat()
        clave = [s.st_size, s.st_mtime_ns]
        previo = cache.get(ruta)
        if previo and previo[0] == clave:
            return ruta, clave, previo[1]
        return ruta, clave, hashlib.sha256(archivo.read_bytes()).hexdigest()

    with ThreadPoolExecutor(4) as ex:
        for ruta, clave, sha in ex.map(una, todo.items()):
            nuevo[ruta], salida[ruta] = [clave, sha], sha
    cache_f.parent.mkdir(parents=True, exist_ok=True)
    cache_f.write_text(json.dumps(nuevo), encoding="utf-8")
    return salida


def _publicado(proyecto) -> dict:
    f = _nota("publicado", proyecto)
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}


def pendientes(copia) -> list:
    lista = []
    for proyecto in (LIBROS, IMAGENES):
        ahora, antes = _estado(fuentes(copia, proyecto), proyecto), _publicado(proyecto)
        antes.pop("_reglas", None)
        lista += sorted(n for n in set(ahora) | set(antes) if ahora.get(n) != antes.get(n))
    return lista


def desvios(grandes) -> list:
    """Reglas de `_redirects` de fenix-libros: los que pasan de 25 MiB y el nombre con huella del EPUB."""
    reglas = []
    for ruta in sorted(grandes):
        if ruta.endswith(".epub"):
            reglas += [f"/{ruta} {ORIGEN_EPUB}{ruta} 302", f"/d/{Path(ruta).stem}/* {ORIGEN_EPUB}{ruta} 302"]
        else:
            reglas.append(f"/{ruta} {pdfs.SITIO_PDF}{ruta} 302")
    if sum(r.startswith("/d/") for r in reglas) > 90:
        sys.exit("Más de 90 EPUB sobre 25 MiB: pasan las reglas que admite Cloudflare. Comprimir sus láminas.")
    return reglas + ["/d/:libro/:nombre /libros/:libro.epub 200"]


def armar(todo, proyecto=LIBROS) -> Path:
    """El conjunto a publicar, con enlaces duros: no ocupa disco ni toca los originales."""
    sitio = _taller() / f"sitio_{proyecto}"
    sitio.mkdir(parents=True, exist_ok=True)
    grandes = {n for n, p in todo.items() if p.stat().st_size > TOPE_ARCHIVO}
    van = {n: p for n, p in todo.items() if n not in grandes}
    if len(van) + 3 > TOPE_CANTIDAD:
        sys.exit(f"{proyecto}: {len(van)} archivos; Cloudflare Pages admite {TOPE_CANTIDAD} por sitio. Abrir otro proyecto.")
    if len(van) > AVISO_CANTIDAD:
        print(f"Aviso: {proyecto} lleva {len(van)} archivos en Cloudflare, de un máximo de {TOPE_CANTIDAD}.")
    for viejo in [p for p in sitio.rglob("*") if p.is_file()]:
        if viejo.relative_to(sitio).as_posix() not in van:
            viejo.unlink()
    for n, p in van.items():
        d = sitio / n
        d.parent.mkdir(parents=True, exist_ok=True)
        if d.exists():
            if os.path.samefile(d, p):
                continue
            d.unlink()
        try:
            os.link(p, d)
        except OSError:
            shutil.copy2(p, d)
    if proyecto == LIBROS:
        (sitio / "_redirects").write_text("\n".join(desvios(grandes)) + "\n", encoding="utf-8", newline="\n")
    elif grandes:
        sys.exit("Portadas de más de 25 MiB: " + ", ".join(sorted(grandes)))
    (sitio / "_headers").write_text(CABECERAS[proyecto], encoding="utf-8", newline="\n")
    (sitio / "404.html").write_text(NO_ESTA, encoding="utf-8", newline="\n")
    return sitio


def _bajar(proyecto, ruta) -> bytes:
    pedido = urllib.request.Request(f"https://{proyecto}.pages.dev/{ruta}",
                                    headers={"User-Agent": "Mozilla/5.0", "Cache-Control": "no-cache"})
    return urllib.request.urlopen(pedido, timeout=90, context=en_linea.certificados()).read()


def comprobar(rutas, estado, proyecto=LIBROS, maximo=24) -> list:
    """Baja lo recién subido y lo compara byte a byte. Devuelve los que no calzan."""
    def mal(n):
        for espera in (0, 5, 15, 30):
            time.sleep(espera)
            try:
                if hashlib.sha256(_bajar(proyecto, n)).hexdigest() == estado[n]:
                    return None
            except (urllib.error.URLError, TimeoutError, ConnectionError):
                pass
        return n
    paso = max(1, len(rutas) // maximo)
    with ThreadPoolExecutor(4) as ex:
        return [n for n in ex.map(mal, rutas[::paso][:maximo]) if n]


def _publicar(copia, proyecto) -> list:
    todo = fuentes(copia, proyecto)
    estado, antes = _estado(todo, proyecto), _publicado(proyecto)
    sitio = armar(todo, proyecto)
    # Un cambio en los desvíos o las cabeceras también se publica.
    reglas = "".join(p.read_text(encoding="utf-8") for p in (sitio / "_redirects", sitio / "_headers") if p.exists())
    estado["_reglas"] = hashlib.sha256(reglas.encode("utf-8")).hexdigest()
    cambios = sorted(n for n in set(estado) | set(antes) if estado.get(n) != antes.get(n))
    if not cambios:
        return []
    for intento in range(3):
        r = _wrangler("pages", "deploy", str(sitio), "--project-name", proyecto, "--branch", "main",
                      "--commit-dirty=true", cwd=_taller())
        if r.returncode == 0:
            break
        salida = (r.stdout + r.stderr)[-1500:]
        if "not authenticated" in salida or "wrangler login" in salida:
            sys.exit("Venció el permiso de Cloudflare: correr «python herramientas/nube.py conectar» y publicar de nuevo.")
        print(f"Cloudflare falló ({intento + 1}/3); lo ya subido no se repite.\n{salida}", flush=True)
        time.sleep(10)
    else:
        sys.exit(f"No se pudo subir {proyecto} a Cloudflare tras 3 intentos. El sitio no se publicó.")
    malos = comprobar([n for n in cambios if n in todo], estado, proyecto)
    if malos:
        sys.exit("Cloudflare no entrega bien estos archivos; el sitio no se publicó: " + ", ".join(malos))
    _nota("publicado", proyecto).write_text(json.dumps(estado), encoding="utf-8")
    return cambios


def subir(copia) -> list:
    """Publica en Cloudflare lo que cambió. Devuelve las rutas nuevas, cambiadas o quitadas."""
    return _publicar(copia, LIBROS) + _publicar(copia, IMAGENES)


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
