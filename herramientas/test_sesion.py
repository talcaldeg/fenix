"""Ejecutar con python herramientas/test_sesion.py. Turno para publicar y cola con un solo publicador."""
import json
import os
import shutil
import stat
import subprocess
import sys
import tempfile
import time
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sesion  # noqa: E402

HIJO = """import sys, time
sys.path.insert(0, sys.argv[1])
import sesion
with sesion.turno(sys.argv[3], sys.argv[2], 0.1):
    print("dentro", time.time(), flush=True)
    time.sleep(float(sys.argv[4]))
    print("fuera", time.time(), flush=True)
"""


class Turno(unittest.TestCase):
    def setUp(self):
        self.d = tempfile.TemporaryDirectory()
        self.addCleanup(self.d.cleanup)
        self.hijo = os.path.join(self.d.name, "hijo.py")
        with open(self.hijo, "w", encoding="utf-8") as f:
            f.write(HIJO)

    def lanzar(self, nombre, dura):
        return subprocess.Popen([sys.executable, "-X", "utf8", self.hijo, os.path.dirname(os.path.abspath(sesion.__file__)),
                                 os.path.join(self.d.name, "turno"), nombre, str(dura)],
                                stdout=subprocess.PIPE, text=True, encoding="utf-8")

    def test_una_a_la_vez(self):
        a = self.lanzar("gulliver", 1.5)
        a.stdout.readline()
        b = self.lanzar("hipolito", 0)
        sa, sb = a.communicate(timeout=30)[0], b.communicate(timeout=30)[0]
        self.assertIn("(gulliver)", sb)
        fuera = float(sa.split("fuera ")[1].split()[0])
        self.assertGreaterEqual(float(sb.split("dentro ")[1].split()[0]), fuera)

    def test_se_suelta_si_la_sesion_se_cae(self):
        a = self.lanzar("caida", 60)
        a.stdout.readline()
        a.kill()
        a.communicate()
        t = time.time()
        b = self.lanzar("sigue", 0)
        b.communicate(timeout=30)
        self.assertEqual(b.returncode, 0)
        self.assertLess(time.time() - t, 20)


# Repo de mentira con el sesion.py real y las demás herramientas de juguete: se prueba la cola entera, con su
# publicador de verdad en un proceso aparte.
JUGUETES = {
    "nube.py": """import os, sys, pathlib
def subir(copia):
    if os.path.exists(pathlib.Path(__file__).parents[1] / ".git" / "sin_red"):
        sys.exit("Cloudflare no responde")
    return []
""",
    "pdfs.py": """import pathlib, shutil
NUBE = pathlib.Path(__file__).resolve()
while not (NUBE / "pdf").is_dir(): NUBE = NUBE.parent
def pendientes(copia):
    return [p for p in sorted((pathlib.Path(copia) / "libros").glob("*.pdf")) if not (NUBE / "pdf" / p.name).exists()]
def subir(copia):
    lista = pendientes(copia)
    for p in lista: shutil.copy2(p, NUBE / "pdf" / p.name)
    return lista
""",
    "en_linea.py": "def en_linea(raiz, sha): return True\ndef esperar(raiz, sha): print('EN LÍNEA', len(sha))\n",
    "revisar_libros.py": "print('Libros listos')\n",
    "gen_estaticos.js": """const fs = require("fs");
fs.appendFileSync(__dirname + "/../../../vueltas.txt", "x");
const n = fs.readdirSync("libros").filter(f => f.endsWith(".epub")).length;
fs.writeFileSync("index.html", fs.readFileSync("index.html", "utf8").replace(/<b id="cLibros">\\d*<\\/b>/, `<b id="cLibros">${n}</b>`));
fs.writeFileSync("llms.txt", fs.readdirSync("libros").join("\\n"));
""",
    "revisar_diseno.py": """import os, sys, time
time.sleep(float(os.environ.get("FENIX_DEMORA", "0")))
if os.path.exists("libros/malo.epub"): sys.exit("Diseño roto: malo")
print("Diseño OK")
""",
}
AQUI = os.path.dirname(os.path.abspath(sesion.__file__))


class Cola(unittest.TestCase):
    def setUp(self):
        self.d = tempfile.mkdtemp()
        self.addCleanup(self.limpiar)
        self.raiz = os.path.join(self.d, "fenix")
        os.mkdir(os.path.join(self.d, "pdf"))
        r = os.path.join(self.d, "r.git")
        sesion.git("init", "-q", "--bare", "-b", "main", r, cwd=self.d)
        sesion.git("clone", "-q", r, self.raiz, cwd=self.d)
        for k, v in (("user.name", "x"), ("user.email", "x@x"), ("core.autocrlf", "false")):
            sesion.git("config", k, v, cwd=self.raiz)
        sesion.git("checkout", "-q", "-B", "main", cwd=self.raiz)
        for n in ("sesion.py", "atomico.py"):
            self.poner(self.raiz, "herramientas/" + n, self.leer(AQUI, n))
        for n, texto in JUGUETES.items():
            self.poner(self.raiz, "herramientas/" + n, texto)
        self.poner(self.raiz, "index.html", 'uno\ndos\n<b id="cLibros">0</b>\ntres\ncuatro\n')
        self.poner(self.raiz, "datos.js", "base\n")
        self.poner(self.raiz, "llms.txt", "")
        self.poner(self.raiz, "libros/cero.epub", "0")
        self.poner(self.raiz, ".gitignore", "__pycache__/\n.sesiones/\nlibros/*.pdf\n")
        sesion.git("add", "-A", cwd=self.raiz)
        sesion.git("commit", "-q", "-m", "base", cwd=self.raiz)
        sesion.git("push", "-q", "origin", "main", cwd=self.raiz)

    def limpiar(self):
        def soltar(f, p, e):  # .git trae archivos de solo lectura y el publicador puede estar terminando
            for _ in range(60):
                try:
                    os.chmod(p, stat.S_IWRITE)
                    return f(p)
                except PermissionError:
                    time.sleep(0.5)
            raise e
        candado = os.path.join(self.raiz, ".git", "fenix_cola", "publicador.turno")
        if os.path.exists(candado):
            with sesion.turno("fin", candado, maximo=40):
                pass
            time.sleep(1)
        shutil.rmtree(self.d, onexc=soltar)

    def leer(self, *ruta):
        with open(os.path.join(*ruta), encoding="utf-8") as h:
            return h.read()

    def poner(self, base, nombre, texto):
        f = os.path.join(base, nombre)
        os.makedirs(os.path.dirname(f), exist_ok=True)
        with open(f, "w", encoding="utf-8", newline="\n") as h:
            h.write(texto)

    def copia(self, tema):
        return os.path.join(self.raiz, ".sesiones", tema)

    def orden(self, *args, **env):
        return subprocess.Popen([sys.executable, "-X", "utf8", os.path.join(self.raiz, "herramientas", "sesion.py"), *args],
                                cwd=self.raiz, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, encoding="utf-8",
                                env=dict(os.environ, **env))

    def libro(self, tema, **archivos):
        codigo, salida = self.fin(self.orden("nueva", tema))
        self.assertEqual(codigo, 0, salida)
        self.poner(self.copia(tema), f"libros/{tema}.epub", tema)
        for n, texto in archivos.items():
            self.poner(self.copia(tema), n.replace("__", "."), texto)

    def fin(self, p):
        salida = p.communicate(timeout=120)[0]
        return p.returncode, salida

    def en_main(self, archivo):
        sesion.git("fetch", "-q", "origin", cwd=self.raiz)
        return sesion.git("show", f"origin/main:{archivo}", cwd=self.raiz, check=False).stdout

    def item(self, tema):
        d = os.path.join(self.raiz, ".git", "fenix_cola")
        return [json.loads(self.leer(d, n)) for n in os.listdir(d)
                if n.startswith(tema + "-") and n.endswith(".json")]

    def hasta(self, condicion, segundos=60):
        t = time.time()
        while not condicion():
            self.assertLess(time.time() - t, segundos, "no ocurrió a tiempo")
            time.sleep(0.3)

    def test_varios_salen_juntos_y_se_pueden_cerrar(self):
        # «uno» ocupa al publicador; mientras tanto llegan tres, que tienen que salir en un solo lote.
        self.libro("uno")
        for t in ("dos", "tres", "cuatro"):
            self.libro(t)
        self.poner(self.copia("tres"), "libros/tres.pdf", "pdf")
        a = self.orden("publicar", "uno", "-m", "uno", FENIX_DEMORA="6")
        self.hasta(lambda: os.path.isdir(os.path.join(self.raiz, ".git", "fenix_cola")) and self.item("uno")
                   and self.item("uno")[0]["estado"] == "publicando")
        otros = [self.orden("publicar", t, "-m", t) for t in ("dos", "tres", "cuatro")]
        for p in (a, *otros):
            codigo, salida = self.fin(p)
            self.assertEqual(codigo, 0, salida)
        self.assertIn("Lote de 3", salida)
        self.assertEqual(len(self.en_main("llms.txt").split()), 6)  # cinco EPUB y el PDF de la copia
        self.assertIn('<b id="cLibros">5</b>', self.en_main("index.html"))
        self.assertTrue(os.path.exists(os.path.join(self.d, "pdf", "tres.pdf")))
        self.assertEqual(self.leer(self.raiz, "vueltas.txt"), "xx")
        codigo, salida = self.fin(self.orden("cerrar", "tres"))
        self.assertEqual(codigo, 0, salida)
        codigo, salida = self.fin(self.orden("publicar", "dos"))
        self.assertEqual((codigo, "Nada nuevo" in salida), (0, True), salida)

    def test_choque_y_libro_malo_no_frenan_a_los_demas(self):
        self.libro("bueno", datos__js="base\nbueno\n")
        self.libro("choca", datos__js="base\nchoca\n")
        self.libro("malo")
        self.libro("otro", index__html='UNO\ndos\n<b id="cLibros">77</b>\ntres\ncuatro\n')
        self.libro("mas", index__html='uno\ndos\n<b id="cLibros">88</b>\ntres\nCUATRO\n')
        ocupa = subprocess.Popen([sys.executable, "-X", "utf8", self.sostener(), AQUI,
                                  os.path.join(self.raiz, ".git", "fenix_publicar.turno")], stdout=subprocess.PIPE, text=True)
        ocupa.stdout.readline()  # otra sesión con la versión anterior tiene el turno
        ps = {}
        for t in ("bueno", "choca", "malo", "otro", "mas"):
            ps[t] = self.orden("publicar", t, "-m", t)
            self.hasta(lambda t=t: os.path.isdir(os.path.join(self.raiz, ".git", "fenix_cola")) and self.item(t))
        ocupa.kill()
        ocupa.communicate()
        r = {t: self.fin(p) for t, p in ps.items()}
        self.assertEqual({t: c for t, (c, _) in r.items()}, {"bueno": 0, "choca": 1, "malo": 1, "otro": 0, "mas": 0}, r)
        self.assertIn("datos.js", r["choca"][1])
        self.assertIn("Diseño roto", r["malo"][1])
        self.assertEqual(self.en_main("datos.js"), "base\nbueno\n")
        self.assertEqual(self.en_main("index.html"), 'UNO\ndos\n<b id="cLibros">4</b>\ntres\nCUATRO\n')
        codigo, salida = self.fin(self.orden("cerrar", "choca"))
        self.assertIn("sin publicar", salida)

    def sostener(self):
        f = os.path.join(self.d, "sostener.py")
        with open(f, "w", encoding="utf-8") as h:
            h.write("import sys, time\nsys.path.insert(0, sys.argv[1])\nimport sesion\n"
                    "with sesion.turno('vieja', sys.argv[2]):\n    print('dentro', flush=True)\n    time.sleep(90)\n")
        return f

    def test_si_cortan_la_sesion_se_publica_igual(self):
        self.libro("solo")
        p = self.orden("publicar", "solo", "-m", "solo", FENIX_DEMORA="4")
        self.hasta(lambda: os.path.isdir(os.path.join(self.raiz, ".git", "fenix_cola")) and self.item("solo")
                   and self.item("solo")[0]["estado"] == "publicando")
        subprocess.run(["taskkill", "/F", "/T", "/PID", str(p.pid)], capture_output=True)  # se lleva todo su árbol
        p.communicate()
        self.hasta(lambda: self.item("solo")[0]["estado"] == "publicado")
        self.assertEqual(self.en_main("libros/solo.epub"), "solo")

    def test_se_cae_el_publicador_y_se_retoma(self):
        self.libro("solo")
        p = self.orden("publicar", "solo", "-m", "solo", FENIX_DEMORA="30")
        log = os.path.join(self.raiz, ".git", "fenix_cola", "publicador.log")
        self.hasta(lambda: os.path.isdir(os.path.dirname(log)) and self.item("solo") and self.item("solo")[0]["estado"] == "publicando")
        p.kill()
        p.communicate()
        pid = self.leer(log).split("=== publicador ")[1].split(",")[0]
        subprocess.run(["taskkill", "/F", "/T", "/PID", pid], capture_output=True)
        codigo, salida = self.fin(self.orden("estado"))
        self.assertIn("se retomó", salida)
        self.hasta(lambda: self.item("solo")[0]["estado"] == "publicado")

    def test_sin_red_no_culpa_al_libro(self):
        self.libro("solo")
        marca = os.path.join(self.raiz, ".git", "sin_red")
        self.poner(self.raiz, ".git/sin_red", "")
        codigo, salida = self.fin(self.orden("publicar", "solo", "-m", "solo"))
        self.assertEqual((codigo, "ajeno al libro" in salida), (1, True), salida)
        self.assertNotIn("EN LÍNEA", salida)
        self.assertEqual(self.item("solo")[0]["estado"], "pendiente")
        os.remove(marca)
        codigo, salida = self.fin(self.orden("publicar", "solo"))
        self.assertEqual(codigo, 0, salida)
        self.assertIn("EN LÍNEA 40", salida)
        self.assertIn("ya se ve en internet", self.fin(self.orden("estado"))[1])


if __name__ == "__main__":
    unittest.main()
