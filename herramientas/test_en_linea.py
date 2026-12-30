"""Ejecutar con python herramientas/test_en_linea.py."""
import contextlib
import io
import os
import subprocess
import sys
import tempfile
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import en_linea  # noqa: E402


class EnLinea(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.d = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
        cls.addClassCleanup(cls.d.cleanup)

        def git(*a):
            return subprocess.run(["git", "-c", "user.name=x", "-c", "user.email=x@x", *a], cwd=cls.d.name, check=True,
                                  capture_output=True, text=True).stdout.strip()
        git("init", "-q")
        cls.shas = []
        for n in "abc":
            git("commit", "-q", "--allow-empty", "-m", n)
            cls.shas.append(git("rev-parse", "HEAD"))

    def con(self, version):
        return mock.patch.object(en_linea, "version_en_linea", side_effect=version if isinstance(version, list) else lambda: version)

    def test_commit_igual_o_anterior_esta_en_linea(self):
        a, b, c = self.shas
        with self.con(b):
            self.assertEqual([en_linea.en_linea(self.d.name, x) for x in (a, b, c)], [True, True, False])
        with self.con(None):
            self.assertFalse(en_linea.en_linea(self.d.name, a))

    def test_espera_hasta_que_se_ve(self):
        a, b, _ = self.shas
        with self.con([None, a, b]), contextlib.redirect_stdout(io.StringIO()) as s:
            self.assertTrue(en_linea.esperar(self.d.name, b, pausa=0))
        self.assertIn("EN LÍNEA", s.getvalue())

    def test_si_github_se_atasca_lo_dice(self):
        a, b, _ = self.shas
        with self.con(a), mock.patch.object(en_linea, "en_github", return_value="sigue en la cola"), \
                contextlib.redirect_stdout(io.StringIO()) as s:
            self.assertFalse(en_linea.esperar(self.d.name, b, maximo=0, pausa=0))
        self.assertIn("TODAVÍA NO SE VE EN INTERNET", s.getvalue())
        self.assertIn("sigue en la cola", s.getvalue())


if __name__ == "__main__":
    unittest.main()
