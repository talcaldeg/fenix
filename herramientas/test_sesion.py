"""Ejecutar con python herramientas/test_sesion.py. Turno para publicar y commits regenerados."""
import os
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
        self.assertEqual(self.lanzar("sigue", 0).wait(timeout=30), 0)
        self.assertLess(time.time() - t, 20)


class Regenerado(unittest.TestCase):
    def test_dos_sesiones_regeneran_lo_mismo(self):
        with tempfile.TemporaryDirectory() as d:
            def g(*a, c):
                return sesion.git("-c", "user.name=x", "-c", "user.email=x@x", *a, cwd=c)

            def escribir(c, nombre, texto, mensaje):
                with open(os.path.join(c, nombre), "w", encoding="utf-8") as f:
                    f.write(texto)
                g("add", "-A", c=c)
                g("commit", "-q", "-m", mensaje, c=c)
            r, a, b = (os.path.join(d, n) for n in ("r.git", "a", "b"))
            g("init", "-q", "--bare", "-b", "main", r, c=d)
            g("clone", "-q", r, a, c=d)
            g("checkout", "-q", "-B", "main", c=a)
            escribir(a, "index.html", "0", "base")
            g("push", "-q", "origin", "main", c=a)
            g("clone", "-q", r, b, c=d)
            for c in (a, b):
                g("config", "user.name", "x", c=c)
                g("config", "user.email", "x@x", c=c)
                escribir(c, os.path.basename(c) + ".md", "libro", "libro " + os.path.basename(c))
                escribir(c, "index.html", c, sesion.REGENERA)
            g("push", "-q", "origin", "HEAD:main", c=a)
            sesion.integrar(b)  # antes: «Choque con lo que otra sesión ya publicó en: index.html»
            self.assertTrue(all(os.path.exists(os.path.join(b, n)) for n in ("a.md", "b.md")))
            self.assertEqual(g("log", "-1", "--format=%s", c=b).stdout.strip(), "libro b")

    def test_diseno_roto_no_deja_paginas_sueltas(self):
        from unittest import mock
        with tempfile.TemporaryDirectory() as d:
            r, a = os.path.join(d, "r.git"), os.path.join(d, "a")
            sesion.git("init", "-q", "--bare", "-b", "main", r, cwd=d)
            sesion.git("clone", "-q", r, a, cwd=d)
            for k, v in (("user.name", "x"), ("user.email", "x@x")):
                sesion.git("config", k, v, cwd=a)
            sesion.git("checkout", "-q", "-B", "main", cwd=a)
            sesion.git("commit", "-q", "--allow-empty", "-m", "base", cwd=a)
            sesion.git("push", "-q", "origin", "main", cwd=a)
            sesion.git("commit", "-q", "--allow-empty", "-m", "libro", cwd=a)

            def generar(ruta):
                with open(os.path.join(ruta, "index.html"), "w", encoding="utf-8") as f:
                    f.write("generado")
            with mock.patch.multiple(sesion, generar=generar, revisar_libros=lambda r: None,
                                     revisar_diseno=mock.Mock(side_effect=SystemExit("roto"))):
                with self.assertRaises(SystemExit):
                    sesion.subir(a)
            self.assertEqual(sesion.git("log", "-1", "--format=%s", cwd=a).stdout.strip(), "libro")
            self.assertEqual(sesion.git("status", "--porcelain", cwd=a).stdout.strip(), "")


if __name__ == "__main__":
    unittest.main()
