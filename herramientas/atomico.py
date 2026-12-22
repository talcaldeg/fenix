# -*- coding: utf-8 -*-
"""Escritura atómica para archivos que leen varios procesos a la vez (la recepción en paralelo,
22-dic-2026): se escribe a un temporal al lado y se cambia de nombre de una vez, así quien lee ve
el archivo viejo o el nuevo, nunca uno a medio escribir. En Windows el cambio de nombre falla si
otro proceso tiene el archivo abierto en ese instante: se reintenta."""
import os
import time
from pathlib import Path


def escribir(ruta: Path, datos: bytes | str, encoding: str = "utf-8") -> None:
    ruta = Path(ruta)
    if isinstance(datos, str):
        datos = datos.encode(encoding)
    tmp = ruta.with_name(f".{ruta.name}.{os.getpid()}.tmp")
    tmp.write_bytes(datos)
    for intento in range(100):
        try:
            os.replace(tmp, ruta)
            return
        except PermissionError:
            if intento == 99:
                tmp.unlink(missing_ok=True)
                raise
            time.sleep(0.05)
