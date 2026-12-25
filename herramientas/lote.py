"""
Lote de encuadernadores en dos comandos, para que recibirlo cueste ~6 llamadas y no 30.

    python herramientas/lote.py recibir      copia lote-AAAAMMDD + recibir_entrega.py --gmail --drive en ella
    python herramientas/lote.py recibir --corregir "un mar, Lo menos=>un mar. Lo menos"   (repetible)
    python herramientas/lote.py recibir --excluir "Clodoveo"   deja fuera esos .zip de la carpeta de Drive
    python herramientas/lote.py recibir --trabajadores 4   libros armados a la vez (por defecto, núcleos - 1)

Toma los .zip de los correos (14 días) y los de la carpeta «Proyecto Fénix · Entregas por Drive»
(14 días): el 7-dic-2026 había ~40 paquetes ahí que el lote no vio por no llegar como adjunto.
Si un id llega por los dos lados, vale el envío más reciente. Cada paquete pasa duplicados (también
la obra que contiene a otra) y Delibris antes de armar EPUB y PDF, y el cuadro se baja solo de
imagen.url: el lote del 11-dic-2026 costó ~70 llamadas por arreglar eso a mano.
    python herramientas/lote.py publicar     publica, IndexNow, pide la indexación en Google y cierra
    python herramientas/lote.py publicar --sin-indexar   lote grande: solo IndexNow y sitemap (él, 10-dic-2026:
    Google limita las solicitudes y no deja indexar tantas)
    (--tema <nombre> para otra copia que la del día)

Entre uno y otro queda solo lo que no se mide: mirar la hoja de contacto y auditar-teologia sobre
el resumen y porque que imprime `recibir`. Los dos tardan más de 2 minutos (gen_estaticos,
PDF, guardia de diseño): Claude los lanza con run_in_background y espera el aviso, sin sondear.

Por qué existe: el 5-nov-2026 un lote de un libro gastó 28 llamadas; 14 fueron el lote mismo
(comandos que pasaron el límite de 2 y 10 minutos y hubo que ir a leer su salida, un publicar sin
-m, la ruta de Search Console armada a mano) y el resto la bienvenida, buscando el hilo y el
correo anterior. `recibir_entrega.py` ya dice quién mandó cada paquete y si es su primera entrega.
"""
import argparse
import datetime
import os
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sesion import RAIZ, cerrar, git, nueva, publicar, ruta_de  # noqa: E402

PY = sys.executable


def nuevos(ruta):
    """Fichas y páginas que este lote agrega: los EPUB y las index.html de libro/ que main no tiene, estén o no
    en un commit (si `publicar` se cortó y se repite, ya lo están)."""
    st = git("status", "--porcelain", "-uall", "--", "libros", "libro", cwd=ruta).stdout.splitlines()
    git("fetch", "-q", "origin", cwd=ruta)
    sin = sorted({l[3:].strip() for l in st if l.startswith("??")} | set(git(
        "diff", "--name-only", "--diff-filter=A", "origin/main...HEAD", "--", "libros", "libro", cwd=ruta).stdout.splitlines()))
    ids = [os.path.basename(p)[:-5] for p in sin if p.startswith("libros/") and p.endswith(".epub")]
    # Las muestras llevan noindex: Google rechaza su indexación (16-nov-2026).
    paginas = ["fenix/" + p[: -len("index.html")] for p in sin
               if p.startswith("libro/") and p.endswith("/index.html") and "/muestra/" not in p]
    return ids, paginas


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("accion", choices=["recibir", "publicar"])
    ap.add_argument("--tema", default="lote-" + datetime.date.today().strftime("%Y%m%d"))
    ap.add_argument("--corregir", action="append", default=[], metavar='"viejo=>nuevo"',
                    help="pasa a recibir_entrega.py: corrige el texto de los paquetes antes de instalarlos")
    ap.add_argument("--excluir", default="", metavar="REGEX",
                    help="pasa a recibir_entrega.py: deja fuera los .zip de Drive cuyo nombre calce")
    ap.add_argument("--trabajadores", type=int, metavar="N",
                    help="pasa a recibir_entrega.py: libros que se arman a la vez (por defecto, núcleos - 1)")
    ap.add_argument("--sin-indexar", action="store_true",
                    help="publicar sin pedir la indexación en Google (lote grande): IndexNow y sitemap bastan")
    a = ap.parse_args()
    os.chdir(RAIZ)  # nunca parado dentro de la copia: Windows no dejaría borrarla al cerrar
    ruta = ruta_de(a.tema)
    if a.accion == "recibir":
        nueva(a.tema)
        sys.exit(subprocess.run([PY, os.path.join("herramientas", "recibir_entrega.py"), "--gmail", "--drive",
                                 *(["--excluir", a.excluir] if a.excluir else []),
                                 *(["--trabajadores", str(a.trabajadores)] if a.trabajadores else []),
                                 *[x for p in a.corregir for x in ("--corregir", p)]], cwd=ruta).returncode)
    if not os.path.isdir(ruta):
        sys.exit(f"No existe la copia {ruta}: correr antes `lote.py recibir`.")
    ids, paginas = nuevos(ruta)
    publicar(a.tema, "Entrega de encuadernadores: " + (", ".join(ids) or "ajustes"))
    subprocess.run(["node", os.path.join("herramientas", "indexnow.js")], cwd=ruta)
    if paginas and a.sin_indexar:
        print(f"\nSin solicitar indexación en Google ({len(paginas)} páginas nuevas): IndexNow y sitemap.")
    elif paginas:
        ingresos = next(p / "ingresos" for p in __import__("pathlib").Path(RAIZ).parents if (p / "ingresos").is_dir())
        # Aprieta «Solicitar indexación» con Chrome invisible (sesión guardada); sin clics de nadie.
        print("\nSearch Console (solicitar indexación):")
        subprocess.run([PY, str(ingresos / "solicitar_indexacion.py"), *paginas])
    cerrar(a.tema)


if __name__ == "__main__":
    main()
