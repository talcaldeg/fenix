# -*- coding: utf-8 -*-
"""Huellas (SHA-1 y SHA-256) de los archivos de la copia, recordadas por tamaño y fecha.

Por qué: cada publicación releía los EPUB tres veces (muestras.py, el nombre de descarga y el catálogo
del lector) y además todo `img/`: unos 9 GB para enterarse de que casi nada había cambiado (25-dic-2026,
mediana de 5,5 minutos). Si el tamaño y la fecha no cambiaron, vale la huella guardada; git pone fecha
nueva a todo archivo que reescribe.

La memoria es de cada copia y vive en su carpeta de git (`fenix_huellas.json`): no se versiona y se va con
la copia. La lee y la escribe también herramientas/huellas.js, con el mismo formato:
    {"libros/x.epub": [tamaño, "fecha en ns", sha1, sha256]}
"""
import hashlib
import json
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


def archivo_memoria(raiz: Path = RAIZ):
    g = raiz / ".git"
    if g.is_dir():
        return g / "fenix_huellas.json"
    if g.is_file():
        d = Path(g.read_text(encoding="utf-8").split("gitdir:", 1)[1].strip())
        return (d if d.is_absolute() else raiz / d) / "fenix_huellas.json"
    return None


class Huellas:
    def __init__(self, raiz: Path = RAIZ):
        self.raiz = Path(raiz)
        self.f = archivo_memoria(self.raiz)
        self.cambio = False
        try:
            self.memoria = json.loads(self.f.read_text(encoding="utf-8"))
        except (AttributeError, OSError, ValueError):
            self.memoria = {}

    def _de(self, ruta: Path) -> list:
        ruta = Path(ruta)
        clave = ruta.relative_to(self.raiz).as_posix()
        s = ruta.stat()
        firma = [s.st_size, str(s.st_mtime_ns)]
        previo = self.memoria.get(clave)
        if previo and previo[:2] == firma:
            return previo
        datos = ruta.read_bytes()
        self.memoria[clave] = [*firma, hashlib.sha1(datos).hexdigest(), hashlib.sha256(datos).hexdigest()]
        self.cambio = True
        return self.memoria[clave]

    def sha1(self, ruta) -> str:
        return self._de(ruta)[2]

    def guardar(self) -> None:
        if self.cambio and self.f:
            from atomico import escribir
            escribir(self.f, json.dumps(self.memoria))
            self.cambio = False
