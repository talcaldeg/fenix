"""Cada sesión de Claude trabaja Fénix en su propia copia (worktree de git) y publica desde ahí.

Por qué: varias sesiones editando la misma carpeta se pisan (una regenera las páginas con el
generador a medio cambiar de otra, el respaldo automático mete todo en un mismo commit y los
commits terminan mezclando trabajo ajeno). Con una copia por sesión, cada una ve solo lo suyo
y se integra en `main` al publicar, encima de lo que ya publicaron las demás.

Uso (desde cualquier carpeta):
  python herramientas/sesion.py nueva <tema>       crea .sesiones/<tema> desde origin/main e imprime la ruta
  python herramientas/sesion.py publicar <tema> -m "mensaje"
                                                   commitea lo pendiente, revisa los libros que cambiaron
                                                   (revisar_libros.py), lo deja en la cola y espera hasta que se vea
                                                   en internet (en_linea.py)
  python herramientas/sesion.py estado             cómo va la cola; si quedó algo a medias, lo retoma
  python herramientas/sesion.py cerrar <tema>      borra la copia y su rama (solo si ya se publicó)
  python herramientas/sesion.py lista              copias abiertas y si tienen algo sin publicar

La cola (25-dic-2026): cada libro repetía unos 10 minutos de páginas y revisión, y Claude Code cortaba la
publicación, hasta la que solo esperaba, si faltaba memoria. Ahora hay un solo publicador: toma todo lo
que haya en la cola, lo junta en su propia copia (.sesiones/_publicador), genera las páginas, corre la
guardia de diseño (revisar_diseno.py), sube los PDF a fenix-pdf (pdfs.py) y los libros a Cloudflare
(nube.py) y sube a main una sola vez. Lo que choca o falla queda fuera con su motivo y lo demás sale: si la
revisión falla con varios, se parte el lote hasta dar con el culpable. Corre aparte de la sesión que lo
lanza y termina solo cuando la cola queda vacía; si se corta, la cola sigue en disco (.git/fenix_cola) y la
retoma el siguiente `publicar` o `estado`. Su registro: .git/fenix_cola/publicador.log.

Las copias viven en .sesiones/ dentro del repo (ignorada por git y fuera del alcance del
respaldo automático, que solo mira las carpetas de primer nivel de Desktop\\Personal\\Claude).
"""
import argparse
import contextlib
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import atomico  # noqa: E402
import en_linea  # noqa: E402
import nube  # noqa: E402
import pdfs  # noqa: E402

_AQUI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# La carpeta principal, aunque el script se corra desde una copia: el padre del .git común.
RAIZ = os.path.dirname(os.path.abspath(os.path.join(_AQUI, subprocess.run(
    ["git", "rev-parse", "--git-common-dir"], cwd=_AQUI, capture_output=True, text=True).stdout.strip())))
SESIONES = os.path.join(RAIZ, ".sesiones")
# Salidas de herramientas/gen_estaticos.js: si chocan al integrar, se toma la de main y se regeneran.
GENERADOS = re.compile(r"(libro|fichas|categoria|muestras|leer)/|(sitemap\.xml|llms\.txt|datos-lista\.js|lector/catalogo\.json)$"
                       r"|(dona|descargar|encuadernar)/(.+/)?index\.html$")
# Archivos fuente con tramos generados: al integrar, esos tramos se toman de main y el resto se mezcla.
MIXTOS = {
    "index.html": [r"<!-- CATALOGO:inicio[\s\S]*?<!-- CATALOGO:fin -->", r"<!-- SECCIONES:inicio[\s\S]*?<!-- SECCIONES:fin -->",
                   r"<!-- JSONLD:inicio[\s\S]*?<!-- JSONLD:fin -->", r'<b id="cLibros">\d*</b>', r'<b id="cCitas">\d*</b>',
                   r'<div class="caja banda campana" id="campana"[^>]*>'],
    "sw.js": [r'const VERSION = "fenix-[^"]*";'],
}
REGENERA = "Regenera las páginas estáticas"
TURNO = os.path.join(RAIZ, ".git", "fenix_publicar.turno")
COLA = os.path.join(RAIZ, ".git", "fenix_cola")
PUBLICADOR = os.path.join(SESIONES, "_publicador")


class FallaLibro(Exception):
    """El lote no pasa por algo de lo que trae (choque, libro o diseño), no por la red ni por Cloudflare."""


class Ocupado(Exception):
    pass


def git(*args, cwd, check=True):
    r = subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True, encoding="utf-8")
    if check and r.returncode != 0:
        sys.exit(f"git {' '.join(args)} falló:\n{r.stdout}{r.stderr}")
    return r


@contextlib.contextmanager
def turno(tema, archivo=None, pausa=3, maximo=None):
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
                if maximo is not None and time.time() - inicio >= maximo:
                    raise Ocupado from None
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


def revisar_buscados(ruta):
    """«Libros que buscamos» al día: si un libro publicado se parece a uno buscado, se decide antes de subir."""
    if not os.path.exists(os.path.join(ruta, "herramientas", "buscados.js")):
        return
    r = subprocess.run(["node", os.path.join("herramientas", "buscados.js")], cwd=ruta,
                       capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        sys.exit(f"{r.stdout}{r.stderr}\nNo se publicó: corregir `buscados` en {ruta} y volver a publicar.")
    print(r.stdout.strip())


def mezclar(ruta, archivo):
    """Mezcla de tres lados de un archivo fuente con tramos generados (MIXTOS). False si chocan sus fuentes."""
    lados = []
    for n in (2, 1, 3):  # main, base, sesión
        r = subprocess.run(["git", "show", f":{n}:{archivo}"], cwd=ruta, capture_output=True)
        if r.returncode != 0:
            return False
        lados.append(r.stdout.decode("utf-8").replace("\r\n", "\n"))
    for patron in MIXTOS[archivo]:
        de_main = re.search(patron, lados[0])
        if de_main:
            lados[1:] = [re.sub(patron, lambda _: de_main.group(0), x, count=1) for x in lados[1:]]
    with tempfile.TemporaryDirectory() as d:
        rutas = [os.path.join(d, n) for n in ("main", "base", "sesion")]
        for p, x in zip(rutas, lados):
            with open(p, "w", encoding="utf-8", newline="\n") as f:
                f.write(x)
        r = subprocess.run(["git", "merge-file", "-p", *rutas], cwd=ruta, capture_output=True)
    if r.returncode != 0:
        return False
    with open(os.path.join(ruta, archivo), "wb") as f:
        f.write(r.stdout)
    return True


def propios(ruta, sha, publicado=None):
    """Commits de la sesión que main todavía no trae, sin los de páginas regeneradas."""
    lineas = git("log", "--reverse", "--no-merges", "--cherry-pick", "--right-only", "--format=%H %s", f"origin/main...{sha}",
                 *([f"^{publicado}"] if publicado else []), cwd=ruta).stdout.splitlines()
    return [x.split(" ", 1)[0] for x in lineas if x.split(" ", 1)[1:] != [REGENERA]]


def incorporar(ruta, commits):
    """Pone los commits de una sesión sobre lo que ya hay en `ruta`. Si chocan sus fuentes, FallaLibro."""
    for c in commits:
        r = git("cherry-pick", c, cwd=ruta, check=False)
        if r.returncode == 0:
            continue
        choques = [x for x in git("diff", "-z", "--name-only", "--diff-filter=U", cwd=ruta).stdout.split("\0") if x]
        sin_resolver = []
        for f in choques:
            if f.startswith("libros/") and f.endswith(".pdf"):  # copia anterior al 4-dic-2026: los PDF ya no van en git
                git("rm", "-q", "-f", "--cached", "--", f, cwd=ruta)
            elif f in MIXTOS and mezclar(ruta, f):
                git("add", "--", f, cwd=ruta)
            elif GENERADOS.match(f):
                if git("checkout", "--ours", "--", f, cwd=ruta, check=False).returncode == 0:
                    git("add", "--", f, cwd=ruta)
                else:
                    git("rm", "-q", "-f", "--", f, cwd=ruta)
            else:
                sin_resolver.append(f)
        if sin_resolver:
            raise FallaLibro("Choque con lo que otra sesión ya publicó o tiene en la cola: " + ", ".join(sin_resolver))
        if git("diff", "--cached", "--quiet", cwd=ruta, check=False).returncode == 0:
            if git("rev-parse", "-q", "--verify", "CHERRY_PICK_HEAD", cwd=ruta, check=False).returncode != 0:
                raise FallaLibro(f"No se pudo integrar {c[:9]}:\n{r.stdout}{r.stderr}")
            git("cherry-pick", "--skip", cwd=ruta)  # lo que traía ya está en main
        else:
            git("-c", "core.editor=true", "cherry-pick", "--continue", cwd=ruta)


def sacar_pdfs_de_git(ruta):
    """Los PDF viven en fenix-pdf (pdfs.py). Si un commit de la copia los volvió a meter en git
    (copia abierta antes del cambio), salen del índice; el archivo queda en libros/ para subirlo."""
    if git("ls-files", "--", "libros/*.pdf", cwd=ruta).stdout.strip():
        git("rm", "-q", "-r", "--cached", "--", "libros/*.pdf", cwd=ruta)
        git("commit", "-q", "-m", "PDF fuera de git (viven en fenix-pdf)", cwd=ruta)


def leer_cola():
    """Todo lo registrado en la cola, del más antiguo al más nuevo."""
    salida = []
    if os.path.isdir(COLA):
        for n in os.listdir(COLA):
            if n.endswith(".json") and not n.startswith("."):
                with contextlib.suppress(OSError, ValueError), open(os.path.join(COLA, n), encoding="utf-8") as f:
                    salida.append(json.load(f))
    return sorted(salida, key=lambda x: x["hora"])


def guardar(item, **cambios):
    item.update(cambios)
    os.makedirs(COLA, exist_ok=True)
    atomico.escribir(os.path.join(COLA, item["id"] + ".json"), json.dumps(item, ensure_ascii=False, indent=1))


def por_id(clave):
    return next((x for x in leer_cola() if x["id"] == clave), None)


def en_espera():
    return [x for x in leer_cola() if x["estado"] in ("pendiente", "publicando")]


def quitar_pdfs(item):
    shutil.rmtree(os.path.join(COLA, item["id"]), ignore_errors=True)


def encolar(tema, ruta):
    """Deja en la cola el commit actual de la copia y sus PDF nuevos (van copiados: la sesión puede seguir
    trabajando). Devuelve None si no hay nada que publicar."""
    sha = git("rev-parse", "HEAD", cwd=ruta).stdout.strip()
    antes = [x for x in leer_cola() if x["tema"] == tema]
    publicado = next((x["sha"] for x in reversed(antes) if x["estado"] == "publicado"), None)
    libros = pdfs.pendientes(ruta)
    if not libros and (sha == publicado or not propios(ruta, sha, publicado)):
        return None
    marca = hashlib.sha1("".join(f"{p.name}{p.stat().st_size}{p.stat().st_mtime_ns}" for p in libros).encode()).hexdigest()
    clave = f"{tema}-{sha[:9]}-{marca[:6]}"
    item = next((x for x in antes if x["id"] == clave), None)
    if not item or item["estado"] not in ("pendiente", "publicando"):
        destino = os.path.join(COLA, clave)
        shutil.rmtree(destino, ignore_errors=True)
        os.makedirs(destino)
        for p in libros:
            shutil.copy2(p, destino)
        item = {"id": clave, "tema": tema, "sha": sha, "publicado": publicado, "hora": time.time(), "estado": "pendiente"}
    guardar(item, detenido=None, motivo=None)
    for viejo in antes:  # una versión anterior del mismo tema que no alcanzó a salir
        if viejo["id"] != clave and viejo["estado"] in ("pendiente", "fallido"):
            with contextlib.suppress(FileNotFoundError):
                os.remove(os.path.join(COLA, viejo["id"] + ".json"))
            quitar_pdfs(viejo)
    return item


def candado_publicador():
    return os.path.join(COLA, "publicador.turno")


def publicador_vivo():
    os.makedirs(COLA, exist_ok=True)
    try:
        with turno("consulta", candado_publicador(), maximo=0):
            return False
    except Ocupado:
        return True


def lanzar():
    """Abre el publicador fuera del árbol de procesos de la sesión, para que un corte por falta de memoria no
    se lo lleve: un proceso puente lo crea y termina. Corre el sesion.py de la carpeta principal (lo publicado)."""
    os.makedirs(COLA, exist_ok=True)
    aparte = subprocess.CREATE_NO_WINDOW | subprocess.CREATE_NEW_PROCESS_GROUP
    orden = [sys.executable, "-X", "utf8", os.environ.get("FENIX_SESION") or os.path.join(RAIZ, "herramientas", "sesion.py"), "publicador"]
    puente = ("import subprocess, sys\n"
              "log = open(sys.argv[1], 'a', encoding='utf-8')\n"
              "for extra in (subprocess.CREATE_BREAKAWAY_FROM_JOB, 0):\n"
              "    try:\n"
              "        subprocess.Popen(sys.argv[3:], creationflags=int(sys.argv[2]) | extra, stdin=subprocess.DEVNULL,\n"
              "                         stdout=log, stderr=log, close_fds=True)\n"
              "        break\n"
              "    except OSError:\n"
              "        if not extra: raise\n")
    subprocess.run([sys.executable, "-c", puente, os.path.join(COLA, "publicador.log"), str(aparte), *orden], cwd=RAIZ, check=True,
                   creationflags=aparte, stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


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
    git("fetch", "-q", "origin", cwd=ruta)
    sacar_pdfs_de_git(ruta)
    revisar_buscados(ruta)
    revisar_libros(ruta)  # cada sesión revisa lo suyo antes de entrar a la cola; lo aprobado queda en caché
    item = encolar(tema, ruta)
    if not item:
        print("Nada nuevo que publicar.")
        adelantar(tema)
        return
    otros = [x["tema"] for x in en_espera() if x["id"] != item["id"]]
    print("En la cola" + (f", junto con: {', '.join(otros)}" if otros else "") + ". Si este comando se corta, la publicación "
          f"sigue sola: `sesion.py estado` dice cómo va.", flush=True)
    sha = esperar(item["id"])
    adelantar(tema)
    en_linea.esperar(RAIZ, sha)


def esperar(clave, pausa=3):
    """Espera el resultado; si el publicador no está o se cayó, lo abre."""
    lanzados, ultimo = 0, 0
    while True:
        item = por_id(clave)
        if not item:
            sys.exit("Salió de la cola: otra llamada a `publicar` de este mismo tema la reemplazó.")
        if item["estado"] == "publicado":
            print(item["resultado"], flush=True)
            return item.get("commit") or git("rev-parse", "origin/main", cwd=RAIZ).stdout.strip()
        if item["estado"] == "fallido":
            sys.exit(f"No se publicó: {item['motivo']}")
        if item.get("detenido"):
            sys.exit(f"La cola se detuvo por algo ajeno al libro, que sigue en ella; `publicar` o `estado` la retoman.\n{item['motivo']}")
        if time.time() - ultimo > 40 and not publicador_vivo():
            if lanzados == 6:
                sys.exit(f"El publicador se cayó varias veces; ver {os.path.join(COLA, 'publicador.log')}. El libro sigue en la cola.")
            lanzar()
            lanzados, ultimo = lanzados + 1, time.time()
        time.sleep(pausa)


def adelantar(tema):
    """Publicado lo de la copia, la pone en lo que quedó en main (sus commits entraron ahí con otro número)."""
    ruta = ruta_de(tema)
    git("fetch", "-q", "origin", cwd=ruta)
    if al_dia(tema) and not git("status", "--porcelain", cwd=ruta).stdout.strip():
        git("reset", "-q", "--hard", "origin/main", cwd=ruta)


def al_dia(tema):
    """¿Todo lo commiteado en la copia ya está en main?"""
    sha = git("rev-parse", "HEAD", cwd=ruta_de(tema)).stdout.strip()
    publicado = next((x["sha"] for x in reversed(leer_cola()) if x["tema"] == tema and x["estado"] == "publicado"), None)
    return sha == publicado or git("rev-list", "--count", f"origin/main..{sha}", cwd=ruta_de(tema)).stdout.strip() == "0"


def copia_publicador():
    """La copia del publicador, limpia y en origin/main. Se conserva entre publicaciones: así las huellas de los
    archivos sirven y no se vuelve a bajar todo."""
    ruta = PUBLICADOR
    if not os.path.isdir(ruta) or not os.listdir(ruta):
        git("worktree", "prune", cwd=RAIZ)
        git("worktree", "add", "-q", "--detach", ruta, "origin/main", cwd=RAIZ)
    cima = git("rev-parse", "--show-toplevel", cwd=ruta).stdout.strip()
    if not os.path.samefile(cima, ruta):  # sin su .git, los comandos de abajo caerían en la carpeta principal
        sys.exit(f"{ruta} no es una copia de git; mirarla, sacarla y volver a publicar.")
    candado = os.path.join(git("rev-parse", "--absolute-git-dir", cwd=ruta).stdout.strip(), "index.lock")
    if os.path.exists(candado):  # de un publicador que se cayó: esta copia solo la usa quien tiene el turno
        os.remove(candado)
    git("fetch", "-q", "origin", cwd=ruta)
    git("cherry-pick", "--quit", cwd=ruta, check=False)
    git("reset", "-q", "--hard", "origin/main", cwd=ruta)
    git("clean", "-fdq", cwd=ruta)
    for f in os.listdir(os.path.join(ruta, "libros")):
        if f.endswith(".pdf"):
            os.remove(os.path.join(ruta, "libros", f))
    return ruta


def fallar(item, motivo):
    motivo = motivo.replace(PUBLICADOR, ruta_de(item["tema"]))  # se arregla en la copia de la sesión
    print(f"Fuera del lote: {item['tema']}: {motivo}", flush=True)
    guardar(item, estado="fallido", motivo=motivo)
    quitar_pdfs(item)


def armar(items):
    """Junta los items en la copia del publicador. El que choca queda fuera y los demás siguen."""
    ruta, dentro = copia_publicador(), []
    for item in items:
        antes = git("rev-parse", "HEAD", cwd=ruta).stdout.strip()
        try:
            incorporar(ruta, propios(ruta, item["sha"], item["publicado"]))
        except FallaLibro as e:
            git("cherry-pick", "--quit", cwd=ruta, check=False)
            git("reset", "-q", "--hard", antes, cwd=ruta)
            fallar(item, f"{e}\nResolverlo en {ruta_de(item['tema'])} (git rebase origin/main) y volver a publicar.")
            continue
        carpeta = os.path.join(COLA, item["id"])
        for p in os.listdir(carpeta) if os.path.isdir(carpeta) else []:
            shutil.copy2(os.path.join(carpeta, p), os.path.join(ruta, "libros", p))
        guardar(item, estado="publicando", detenido=None, motivo=None)
        dentro.append(item)
    return ruta, dentro


def preparar(ruta):
    """Genera y revisa el lote entero. Lo que falle acá es del contenido: FallaLibro."""
    try:
        inicio = time.time()
        sacar_pdfs_de_git(ruta)
        revisar_libros(ruta)
        generar(ruta)
        # El generador escribe LF y la copia tiene CRLF: puede "cambiar" sin cambiar el contenido en git.
        git("add", "-A", cwd=ruta)
        if git("diff", "--cached", "--quiet", cwd=ruta, check=False).returncode != 0:
            git("commit", "-q", "-m", REGENERA, cwd=ruta)
        t_generar = time.time()
        revisar_diseno(ruta)
        print(f"Tiempos: páginas {t_generar - inicio:.0f} s, diseño {time.time() - t_generar:.0f} s.", flush=True)
        # Un sw.js con marcas de choque subió el 3-nov-2026 y dejó la app sin renovarse: no se publica.
        marcas = git("grep", "-n", "-I", "-E", "^(<{7} |>{7} )", "HEAD", "--", ".", cwd=ruta, check=False).stdout.strip()
        if marcas:
            sys.exit("Quedaron marcas de choque de git:\n" + marcas)
    except SystemExit as e:
        raise FallaLibro(str(e)) from None


def publicar_lote(items):
    """Publica juntos los items. Si la revisión falla con varios, parte el lote en dos: así sale todo lo bueno y
    queda señalado el que falla. Un error de red, de Cloudflare o de git sube como SystemExit."""
    for intento in range(3):
        ruta, dentro = armar(items)
        if not dentro:
            return
        print(f"Lote de {len(dentro)}: {', '.join(x['tema'] for x in dentro)}", flush=True)
        try:
            preparar(ruta)
        except FallaLibro as e:
            if len(dentro) == 1:
                fallar(dentro[0], str(e))
                return
            print(f"El lote no pasa; se parte en dos.\n{e}", flush=True)
            medio = len(dentro) // 2
            publicar_lote(dentro[:medio])
            publicar_lote(dentro[medio:])
            return
        # Los PDF van a fenix-pdf y los libros a Cloudflare antes que el sitio que los enlaza (pdfs.py, nube.py).
        subidos = pdfs.subir(ruta)
        en_nube = nube.subir(ruta)
        if git("rev-list", "--count", "origin/main..HEAD", cwd=ruta).stdout.strip() != "0":
            r = git("push", "-q", "origin", "HEAD:main", cwd=ruta, check=False)
            if r.returncode != 0:
                git("fetch", "-q", "origin", cwd=ruta)
                if git("merge-base", "--is-ancestor", "origin/main", "HEAD", cwd=ruta, check=False).returncode == 0:
                    sys.exit(f"GitHub no recibió la publicación:\n{r.stderr}")
                print(f"main cambió mientras tanto; se reintenta ({intento + 1}/3)", flush=True)
                items = dentro
                continue
        texto = (f"Guardado en GitHub, falta que se vea en internet: {git('log', '--oneline', '-1', cwd=ruta).stdout.strip()}. Lote de {len(dentro)}: "
                 f"{', '.join(x['tema'] for x in dentro)}. PDF a fenix-pdf: {len(subidos)}; archivos a Cloudflare: {len(en_nube)}.")
        print(texto, flush=True)
        for x in dentro:
            guardar(x, estado="publicado", resultado=texto, commit=git("rev-parse", "HEAD", cwd=ruta).stdout.strip())
            quitar_pdfs(x)
        return
    sys.exit("No se pudo publicar tras 3 intentos: main cambió cada vez.")


def publicador():
    """Una vuelta: publica lo que haya en la cola. Si al terminar llegó más, abre otro publicador, que ya corre
    con las herramientas recién publicadas."""
    os.chdir(RAIZ)
    os.makedirs(COLA, exist_ok=True)
    print(f"\n=== publicador {os.getpid()}, {time.strftime('%Y-%m-%d %H:%M:%S')}", flush=True)
    try:
        with turno(f"publicador {os.getpid()}", candado_publicador(), maximo=30):
            with turno("cola"):
                lote = en_espera()
                if not lote:
                    return
                try:
                    publicar_lote(lote)
                    poner_al_dia_principal()
                except (SystemExit, Exception) as e:
                    print(f"Cola detenida: {e!r}", flush=True)
                    for x in en_espera():
                        guardar(x, estado="pendiente", detenido=time.time(), motivo=str(e))
                    return
    except Ocupado:
        return
    if en_espera():
        lanzar()


def estado():
    cola = leer_cola()
    for x in cola[-15:]:
        nota = {"publicado": x.get("resultado"), "fallido": x.get("motivo")}.get(x["estado"]) or x.get("motivo") or ""
        print(f"{x['tema']}: {'detenido' if x.get('detenido') else x['estado']}. {nota}".strip())
    commits = [x["commit"] for x in cola if x.get("commit")]
    if commits:
        print("Lo último publicado ya se ve en internet." if en_linea.en_linea(RAIZ, commits[-1])
              else f"Lo último publicado TODAVÍA NO se ve en internet: {en_linea.en_github()}.")
    espera = en_espera()
    if not espera:
        print("La cola está vacía.")
    elif publicador_vivo():
        with contextlib.suppress(OSError), open(os.path.join(COLA, "publicador.log"), encoding="utf-8", errors="replace") as f:
            print("Publicando. Última línea del registro:", f.read().strip().splitlines()[-1])
    else:
        for x in espera:
            guardar(x, detenido=None, motivo=None)
        lanzar()
        print("El publicador no estaba corriendo: se retomó.")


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
        if any(x["tema"] == tema for x in en_espera()):
            sys.exit("La copia está en la cola; cerrar cuando esté publicada.")
        if not al_dia(tema):
            sys.exit("La copia tiene commits sin publicar; publicar antes de cerrar.")
        git("worktree", "remove", ruta, cwd=RAIZ)
    git("branch", "-q", "-D", f"sesion/{tema}", cwd=RAIZ, check=False)
    git("worktree", "prune", cwd=RAIZ)
    for x in leer_cola():
        if x["tema"] == tema:
            os.remove(os.path.join(COLA, x["id"] + ".json"))
            quitar_pdfs(x)
    print("Cerrada", tema)


def lista():
    if not os.path.isdir(SESIONES):
        print("Sin copias abiertas.")
        return
    git("fetch", "-q", "origin", cwd=RAIZ)
    for tema in sorted(x for x in os.listdir(SESIONES) if not x.startswith("_")):
        ruta = ruta_de(tema)
        sucio = bool(git("status", "--porcelain", cwd=ruta, check=False).stdout.strip())
        sin = git("rev-list", "--count", "origin/main..HEAD", cwd=ruta, check=False).stdout.strip()
        print(f"{tema}: {sin} commit(s) sin publicar{', cambios sin commitear' if sucio else ''}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("accion", choices=["nueva", "publicar", "cerrar", "lista", "estado", "publicador"])
    p.add_argument("tema", nargs="?")
    p.add_argument("-m", "--mensaje")
    a = p.parse_args()
    if a.accion not in ("lista", "estado", "publicador") and not a.tema:
        p.error("falta el tema")
    if (a.tema or "").startswith("_"):
        p.error("el tema no puede empezar con «_»: esos nombres son del publicador")
    {"nueva": lambda: nueva(a.tema), "publicar": lambda: publicar(a.tema, a.mensaje),
     "cerrar": lambda: cerrar(a.tema), "lista": lista,
     "estado": estado, "publicador": publicador}[a.accion]()


if __name__ == "__main__":
    main()
