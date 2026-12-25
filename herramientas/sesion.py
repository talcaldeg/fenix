"""Cada sesión de Claude trabaja Fénix en su propia copia (worktree de git) y publica desde ahí.

Por qué: varias sesiones editando la misma carpeta se pisan (una regenera las páginas con el
generador a medio cambiar de otra, el respaldo automático mete todo en un mismo commit y los
commits terminan mezclando trabajo ajeno). Con una copia por sesión, cada una ve solo lo suyo
y se integra en `main` al publicar, encima de lo que ya publicaron las demás.

Uso (desde cualquier carpeta):
  python herramientas/sesion.py nueva <tema>       crea .sesiones/<tema> desde origin/main e imprime la ruta
  python herramientas/sesion.py publicar <tema> -m "mensaje"
                                                   commitea lo pendiente, se pone al día con main,
                                                   revisa los libros que cambiaron (revisar_libros.py),
                                                   regenera las páginas, corre la guardia de diseño
                                                   (revisar_diseno.py), sube los PDF nuevos o cambiados
                                                   a fenix-pdf (pdfs.py), entrega EPUB y PDF a Cloudflare
                                                   (nube.py) y sube a main (GitHub Pages).
                                                   Una sesión a la vez: si otra publica, espera su turno
  python herramientas/sesion.py cerrar <tema>      borra la copia y su rama (solo si ya se publicó)
  python herramientas/sesion.py lista              copias abiertas y si tienen algo sin publicar

Las copias viven en .sesiones/ dentro del repo (ignorada por git y fuera del alcance del
respaldo automático, que solo mira las carpetas de primer nivel de Desktop\\Personal\\Claude).
"""
import argparse
import contextlib
import os
import subprocess
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import nube  # noqa: E402
import pdfs  # noqa: E402

_AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# La carpeta principal, aunque el script se corra desde una copia: el padre del .git común.
RAIZ = os.path.dirname(os.path.abspath(os.path.join(_AQUI, subprocess.run(
    ["git", "rev-parse", "--git-common-dir"], cwd=_AQUI, capture_output=True, text=True).stdout.strip())))
SESIONES = os.path.join(RAIZ, ".sesiones")
# Salidas de herramientas/gen_estaticos.js: si chocan al integrar, se toma la de main y se regeneran.
GENERADOS = ("libro/", "sitemap.xml", "llms.txt", "sw.js", "datos-lista.js", "fichas/")
REGENERA = "Regenera las páginas estáticas"
TURNO = os.path.join(RAIZ, ".git", "fenix_publicar.turno")


def git(*args, cwd, check=True):
    r = subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True, encoding="utf-8")
    if check and r.returncode != 0:
        sys.exit(f"git {' '.join(args)} falló:\n{r.stdout}{r.stderr}")
    return r


@contextlib.contextmanager
def turno(tema, archivo=None, pausa=3):
    """Publica una sesión a la vez; las demás esperan aquí. El candado es del sistema operativo: si la
    sesión se cae, se suelta solo. El 24-dic-2026 Gulliver e Hipólito publicaron a la vez, chocaron en
    index.html (generado) y hubo que repetir varios minutos de revisión."""
    import msvcrt
    f = os.open(archivo or TURNO, os.O_RDWR | os.O_CREAT | os.O_BINARY)
    try:
        inicio, avisado = time.time(), False
        while True:
            os.lseek(f, 1000, os.SEEK_SET)  # se bloquea un byte lejano: el nombre del dueño se puede leer
            try:
                msvcrt.locking(f, msvcrt.LK_NBLCK, 1)
                break
            except OSError:
                if not avisado:
                    os.lseek(f, 0, os.SEEK_SET)
                    dueno = os.read(f, 200).decode("utf-8", "replace").strip()
                    print(f"Está publicando otra sesión ({dueno or 'sin nombre'}); espero mi turno.", flush=True)
                    avisado = True
                time.sleep(pausa)
        if avisado:
            print(f"Mi turno, tras {time.time() - inicio:.0f} s de espera.", flush=True)
        os.lseek(f, 0, os.SEEK_SET)
        os.write(f, tema.encode("utf-8")[:200].ljust(200))
        try:
            yield
        finally:
            os.lseek(f, 1000, os.SEEK_SET)
            msvcrt.locking(f, msvcrt.LK_UNLCK, 1)
    finally:
        os.close(f)


def soltar_regenerado(ruta):
    """Quita de la copia los commits propios de páginas regeneradas que no llegaron a subir: chocaban
    con los de otra sesión (index.html, categoria/) y se vuelven a generar enseguida."""
    while (git("rev-list", "--count", "origin/main..HEAD", cwd=ruta).stdout.strip() != "0"
           and git("log", "-1", "--format=%s", cwd=ruta).stdout.strip() == REGENERA
           and not git("status", "--porcelain", cwd=ruta).stdout.strip()):
        git("reset", "-q", "--hard", "HEAD~1", cwd=ruta)


def ruta_de(tema):
    return os.path.join(SESIONES, tema)


def nueva(tema):
    ruta = ruta_de(tema)
    if os.path.exists(ruta):
        print(ruta)
        return
    git("fetch", "-q", "origin", cwd=RAIZ)
    git("worktree", "add", "-q", "-b", f"sesion/{tema}", ruta, "origin/main", cwd=RAIZ)
    print(ruta)


def generar(ruta):
    r = subprocess.run(["node", os.path.join("herramientas", "gen_estaticos.js")], cwd=ruta,
                       capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        sys.exit(f"gen_estaticos.js falló:\n{r.stdout}{r.stderr}")
    print(r.stdout.strip())


def revisar_diseno(ruta):
    """Si el sitio quedó con la maqueta rota (hero que no cabe, scroll horizontal, error de JS), no se sube."""
    r = subprocess.run([sys.executable, os.path.join("herramientas", "revisar_diseno.py"), ruta], cwd=ruta,
                       capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        sys.exit(f"{r.stdout}{r.stderr}\nNo se publicó: arreglar el diseño en {ruta} y volver a publicar.")
    print(r.stdout.strip())


def revisar_libros(ruta):
    """Solo los libros que esta sesión cambió respecto de main: si alguno quedó con la portada
    deformada, el índice en la página 1 o notas en cursiva, no se sube."""
    r = subprocess.run([sys.executable, os.path.join("herramientas", "revisar_libros.py"), "--desde", "origin/main"],
                       cwd=ruta, capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        sys.exit(f"{r.stdout}{r.stderr}\nNo se publicó: rehacer esos libros en {ruta} y volver a publicar.")
    print(r.stdout.strip())


def integrar(ruta):
    """Rebase sobre origin/main. Choques en archivos generados: se toma main y se regenera después."""
    git("fetch", "-q", "origin", cwd=ruta)
    soltar_regenerado(ruta)
    r = git("rebase", "origin/main", cwd=ruta, check=False)
    while r.returncode != 0:
        choques = git("diff", "--name-only", "--diff-filter=U", cwd=ruta).stdout.split()
        if not choques:
            git("rebase", "--abort", cwd=ruta, check=False)
            sys.exit(f"El rebase falló sin choques de archivo:\n{r.stdout}{r.stderr}")
        # Un PDF rehecho en una copia abierta antes del 4-dic-2026 choca con su borrado en main (ahora
        # viven en fenix-pdf): se saca de git y se deja el archivo, que pdfs.subir publica.
        for f in [f for f in choques if f.startswith("libros/") and f.endswith(".pdf")]:
            git("rm", "-q", "--cached", "--", f, cwd=ruta)
            choques.remove(f)
        propios = [f for f in choques if not f.startswith(GENERADOS)]
        if propios:
            git("rebase", "--abort", cwd=ruta, check=False)
            sys.exit("Choque con lo que otra sesión ya publicó en: " + ", ".join(propios)
                     + f"\nResolverlo a mano en {ruta} (git rebase origin/main) y volver a publicar.")
        for f in choques:  # en un rebase, --ours es main
            # sw.js es código de la sesión con una sola línea generada (VERSION, que generar() reescribe): se
            # queda el de la sesión. Tomando main se perdió el cambio de caché de datos-livianos (12-dic-2026).
            git("checkout", "--theirs" if f == "sw.js" else "--ours", "--", f, cwd=ruta)
            git("add", "--", f, cwd=ruta)
        env = dict(os.environ, GIT_EDITOR="true")
        r = subprocess.run(["git", "rebase", "--continue"], cwd=ruta, capture_output=True, text=True,
                           encoding="utf-8", env=env)


def sacar_pdfs_de_git(ruta):
    """Los PDF viven en fenix-pdf (pdfs.py). Si un commit de la copia los volvió a meter en git
    (copia abierta antes del cambio), salen del índice; el archivo queda en libros/ para subirlo."""
    if git("ls-files", "--", "libros/*.pdf", cwd=ruta).stdout.strip():
        git("rm", "-q", "-r", "--cached", "--", "libros/*.pdf", cwd=ruta)
        git("commit", "-q", "-m", "PDF fuera de git (viven en fenix-pdf)", cwd=ruta)


def publicar(tema, mensaje):
    ruta = ruta_de(tema)
    if not os.path.isdir(ruta):
        sys.exit(f"No existe la copia {ruta}")
    if git("status", "--porcelain", cwd=ruta).stdout.strip():
        if not mensaje:
            sys.exit("Hay cambios sin commitear: pasar -m \"mensaje\".")
        git("add", "-A", cwd=ruta)
        if git("diff", "--cached", "--quiet", cwd=ruta, check=False).returncode != 0:
            git("commit", "-q", "-m", mensaje + "\n\nCo-Authored-By: Claude <noreply@anthropic.com>", cwd=ruta)
    # Los libros se revisan antes de pedir el turno: lo aprobado queda en caché y no alarga la espera ajena.
    git("fetch", "-q", "origin", cwd=ruta)
    revisar_libros(ruta)
    with turno(tema):
        subir(ruta)
        poner_al_dia_principal()


def subir(ruta):
    for intento in range(3):
        inicio = time.time()
        integrar(ruta)
        sacar_pdfs_de_git(ruta)
        revisar_libros(ruta)
        generar(ruta)
        # El generador escribe LF y la copia tiene CRLF: puede "cambiar" sin cambiar el contenido en git.
        git("add", "-A", cwd=ruta)
        if git("diff", "--cached", "--quiet", cwd=ruta, check=False).returncode != 0:
            git("commit", "-q", "-m", REGENERA, cwd=ruta)
        t_generar = time.time()
        try:
            revisar_diseno(ruta)
        except SystemExit:
            # Lo regenerado no queda suelto en la copia: el siguiente «publicar» lo metía en el commit del libro
            # y chocaba con lo de otra sesión (Gulliver, 24-dic-2026).
            soltar_regenerado(ruta)
            raise
        print(f"Tiempos: páginas {t_generar - inicio:.0f} s, diseño {time.time() - t_generar:.0f} s.")
        # Un sw.js con marcas de choque subió el 3-nov-2026 y dejó la app sin renovarse: no se publica.
        marcas = git("grep", "-n", "-I", "-E", "^(<{7} |>{7} )", "HEAD", "--", ".", cwd=ruta, check=False).stdout.strip()
        if marcas:
            sys.exit("Quedaron marcas de choque de git; resolverlas y volver a publicar:\n" + marcas)
        # Los PDF van a fenix-pdf (otro sitio de Pages) antes que el sitio que los enlaza (pdfs.py).
        subidos = pdfs.subir(ruta)
        if subidos:
            print(f"PDF subidos a fenix-pdf: {len(subidos)}")
        # El sitio y el lector piden los libros a Cloudflare: tienen que estar allá antes de enlazarlos (nube.py).
        en_nube = nube.subir(ruta)
        if en_nube:
            print(f"Libros subidos a Cloudflare: {len(en_nube)}")
        if git("rev-list", "--count", "origin/main..HEAD", cwd=ruta).stdout.strip() == "0":
            print("Nada nuevo que publicar." if not subidos else "Sitio sin cambios; solo PDF.")
            break
        r = git("push", "-q", "origin", "HEAD:main", cwd=ruta, check=False)
        if r.returncode == 0:
            print("Publicado en main:", git("log", "--oneline", "-1", cwd=ruta).stdout.strip())
            break
        print(f"main cambió mientras tanto; se reintenta ({intento + 1}/3)")
    else:
        sys.exit("No se pudo publicar tras 3 intentos.")


def poner_al_dia_principal():
    """La carpeta principal (la que usa el respaldo y la vista previa) se adelanta si está limpia."""
    git("fetch", "-q", "origin", cwd=RAIZ)
    if git("status", "--porcelain", "--untracked-files=no", cwd=RAIZ).stdout.strip():
        print("Aviso: la carpeta principal tiene cambios sin commitear de alguien; no se tocó.")
        return
    if git("merge", "-q", "--ff-only", "origin/main", cwd=RAIZ, check=False).returncode != 0:
        if git("rebase", "-q", "origin/main", cwd=RAIZ, check=False).returncode != 0:
            git("rebase", "--abort", cwd=RAIZ, check=False)
            print("Aviso: la carpeta principal no se pudo adelantar a origin/main; revisarla.")


def cerrar(tema):
    ruta = ruta_de(tema)
    git("fetch", "-q", "origin", cwd=RAIZ)
    if os.path.isdir(ruta):
        if git("status", "--porcelain", cwd=ruta).stdout.strip():
            sys.exit("La copia tiene cambios sin commitear; publicar o descartar antes de cerrar.")
        if git("rev-list", "--count", "origin/main..HEAD", cwd=ruta).stdout.strip() != "0":
            sys.exit("La copia tiene commits sin publicar; publicar antes de cerrar.")
        git("worktree", "remove", ruta, cwd=RAIZ)
    git("branch", "-q", "-D", f"sesion/{tema}", cwd=RAIZ, check=False)
    git("worktree", "prune", cwd=RAIZ)
    print("Cerrada", tema)


def lista():
    if not os.path.isdir(SESIONES):
        print("Sin copias abiertas.")
        return
    git("fetch", "-q", "origin", cwd=RAIZ)
    for tema in sorted(os.listdir(SESIONES)):
        ruta = ruta_de(tema)
        sucio = bool(git("status", "--porcelain", cwd=ruta, check=False).stdout.strip())
        sin = git("rev-list", "--count", "origin/main..HEAD", cwd=ruta, check=False).stdout.strip()
        print(f"{tema}: {sin} commit(s) sin publicar{', cambios sin commitear' if sucio else ''}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("accion", choices=["nueva", "publicar", "cerrar", "lista"])
    p.add_argument("tema", nargs="?")
    p.add_argument("-m", "--mensaje")
    a = p.parse_args()
    if a.accion != "lista" and not a.tema:
        p.error("falta el tema")
    {"nueva": lambda: nueva(a.tema), "publicar": lambda: publicar(a.tema, a.mensaje),
     "cerrar": lambda: cerrar(a.tema), "lista": lista}[a.accion]()


if __name__ == "__main__":
    main()
