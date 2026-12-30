"""¿Ya se ve en internet lo publicado? GitHub Actions arma y sube el sitio después de que el cambio llega a main,
y puede quedarse en cola (30-dic-2026: más de 25 minutos sin computador asignado, y se había avisado «publicado»).

.github/workflows/publicar.yml deja en el sitio version.txt con el commit que subió. Un commit está en línea si es
ese o uno anterior a ese. Lo usa sesion.py al terminar `publicar` y en `estado`.
"""
import json
import ssl
import subprocess
import time
import urllib.request

SITIO = "https://talcaldeg.github.io/fenix/"
REPO = "talcaldeg/fenix"
MAXIMO = 20 * 60  # segundos; lo normal son unos 9 minutos


def certificados():
    """Verificación con las raíces de certifi: el almacén de Windows no completa la cadena nueva de Let's Encrypt
    de github.io y daba «todavía no se ve» con el sitio ya al día (30-dic-2026). Nunca se desactiva."""
    try:
        import certifi
    except ImportError:
        return ssl.create_default_context()
    return ssl.create_default_context(cafile=certifi.where())


def version_en_linea():
    """El commit que muestra el sitio, o None si no se pudo leer."""
    try:
        pedido = urllib.request.Request(f"{SITIO}version.txt?t={int(time.time())}", headers={"Cache-Control": "no-cache"})
        with urllib.request.urlopen(pedido, timeout=20, context=certificados()) as r:
            texto = r.read(200).decode("ascii", "replace").strip()
    except OSError:
        return None
    return texto if len(texto) == 40 and all(c in "0123456789abcdef" for c in texto) else None


def contiene(raiz, sha, version):
    """True si el commit `version` incluye a `sha`."""
    def corre(*a):
        return subprocess.run(["git", *a], cwd=raiz, capture_output=True).returncode
    if corre("cat-file", "-e", version + "^{commit}"):
        corre("fetch", "-q", "origin")
    return corre("merge-base", "--is-ancestor", sha, version) == 0


def en_linea(raiz, sha):
    v = version_en_linea()
    return bool(v) and contiene(raiz, sha, v)


def en_github():
    """Cómo va la última publicación en GitHub, en palabras."""
    try:
        r = subprocess.run(["gh", "run", "list", "-R", REPO, "-w", "publicar.yml", "-L", "1", "--json", "status,conclusion,url"],
                           capture_output=True, text=True, encoding="utf-8", timeout=30)
        x = json.loads(r.stdout)[0]
    except (OSError, ValueError, IndexError, subprocess.TimeoutExpired):
        return "no se pudo consultar a GitHub"
    como = {"queued": "sigue en la cola de GitHub, sin computador asignado", "pending": "espera a que termine la publicación anterior",
            "in_progress": "GitHub la está subiendo"}.get(x["status"])
    if x["status"] == "completed":
        como = "GitHub dice que terminó, pero el sitio aún no la muestra" if x["conclusion"] == "success" else f"FALLÓ en GitHub ({x['conclusion']})"
    return f"{como or x['status']}: {x['url']}"


def esperar(raiz, sha, maximo=MAXIMO, pausa=20):
    """Espera a que el sitio muestre `sha`. Avisa y devuelve False si no llega a tiempo."""
    inicio = time.time()
    while True:
        if en_linea(raiz, sha):
            print("EN LÍNEA: el sitio ya muestra este cambio.", flush=True)
            return True
        como = en_github() if time.time() - inicio >= maximo else ""
        if como:
            print(f"TODAVÍA NO SE VE EN INTERNET tras {round((time.time() - inicio) / 60)} minutos; el cambio está guardado en GitHub "
                  f"y no hay que publicarlo de nuevo. Estado: {como}. `sesion.py estado` dice cuándo sale.", flush=True)
            return False
        time.sleep(pausa)
