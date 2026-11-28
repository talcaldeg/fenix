"""Comentarios de los lectores sobre los libros: llegan por correo y se publican solo los aprobados.

    python herramientas/comentarios.py pendientes [--dias 90]   los que llegaron y no se han revisado
    python herramientas/comentarios.py aprobar 1 3              aprueba por número (el de «pendientes»)
    python herramientas/comentarios.py aprobar --todos
    python herramientas/comentarios.py rechazar 2               no se publica y no vuelve a aparecer

Cómo funciona: la ficha del libro (index.html y la página estática libro/<id>/) tiene un formulario sin
inicio de sesión que manda el comentario por FormSubmit a talcaldeg@gmail.com con el asunto
«Fénix - comentario: <título>». Nada se publica solo: `aprobar` lo escribe en comentarios.json
(raíz del sitio) y `gen_estaticos.js` lo imprime en la página del libro y en comentarios/<id>.json, que la
ficha de index.html pide solo si el libro tiene comentarios (window.COMENTADOS). Después se publica con
`sesion.py publicar`. Lo doctrinal de un comentario no se corrige: se aprueba tal cual o se rechaza.
"""
import argparse
import json
import os
import re
import sys

sys.stdout.reconfigure(encoding="utf-8")
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLAUDE = os.path.dirname(os.path.dirname(os.path.dirname(RAIZ))) if ".sesiones" in RAIZ else os.path.dirname(RAIZ)
ARCHIVO = os.path.join(RAIZ, "comentarios.json")
ASUNTO = "Fénix - comentario"
CAMPOS = {"libro", "id_fenix", "idioma_pagina", "comentario", "nombre"}


def _leer():
    if not os.path.exists(ARCHIVO):
        return {"aprobados": {}, "rechazados": []}
    with open(ARCHIVO, encoding="utf-8") as f:
        d = json.load(f)
    d.setdefault("aprobados", {})
    d.setdefault("rechazados", [])
    return d


def _guardar(d):
    with open(ARCHIVO, "w", encoding="utf-8", newline="\n") as f:
        json.dump(d, f, ensure_ascii=False, indent=1)
        f.write("\n")


def _campos(cuerpo):
    """Plantilla table de FormSubmit: el nombre del campo solo en su línea, el valor en las siguientes."""
    datos, actual = {}, None
    for linea in cuerpo.splitlines():
        t = linea.strip()
        if t.startswith("Submitted at"):
            break
        if t in CAMPOS:
            actual = t
            datos[actual] = []
        elif actual is not None:
            datos[actual].append(linea.rstrip())
    # El comentario conserva sus saltos de párrafo; lo demás va en una línea.
    out = {}
    for k, v in datos.items():
        txt = "\n".join(v).strip()
        out[k] = re.sub(r"\n{3,}", "\n\n", txt) if k == "comentario" else re.sub(r"\s+", " ", txt)
    return out


def _pendientes(dias):
    sys.path.insert(0, os.path.join(CLAUDE, "Gmail"))
    from gmail_cuentas import abrir
    g = abrir("personal")
    df = g.buscar(f'subject:"{ASUNTO}" newer_than:{dias}d', maximo=200)
    d = _leer()
    vistos = set(d["rechazados"]) | {c.get("ref") for cs in d["aprobados"].values() for c in cs}
    lista = []
    for _, fila in (df.iloc[::-1] if not df.empty else df).iterrows():  # el más antiguo primero: números estables
        if fila["id"] in vistos:
            continue
        c = _campos(g.leer(fila["id"]))
        if not c.get("comentario") or not c.get("id_fenix"):
            continue
        lista.append({"ref": fila["id"], "fecha": f"{fila['fecha']:%Y-%m-%d}", **c})
    return lista


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("accion", choices=["pendientes", "aprobar", "rechazar"])
    ap.add_argument("numeros", nargs="*", type=int)
    ap.add_argument("--todos", action="store_true")
    ap.add_argument("--dias", type=int, default=90)
    a = ap.parse_args()

    lista = _pendientes(a.dias)
    if a.accion == "pendientes":
        if not lista:
            print(f"Sin comentarios pendientes en {a.dias} días.")
            return
        print(f"{len(lista)} comentarios pendientes, el más antiguo primero:\n")
        for i, c in enumerate(lista, 1):
            print(f"[{i}] {c['fecha']} · {c.get('libro', '?')} ({c['id_fenix']}, página {c.get('idioma_pagina', '?')}) · {c.get('nombre') or 'Anónimo'}")
            print("    " + c["comentario"].replace("\n", "\n    "))
            print()
        return

    elegidos = lista if a.todos else [lista[n - 1] for n in a.numeros if 1 <= n <= len(lista)]
    if not elegidos:
        sys.exit("Nada que hacer: indique números de «pendientes» o --todos.")
    d = _leer()
    for c in elegidos:
        if a.accion == "rechazar":
            d["rechazados"].append(c["ref"])
        else:
            d["aprobados"].setdefault(c["id_fenix"], []).append(
                {"fecha": c["fecha"], "nombre": (c.get("nombre") or "")[:60], "texto": c["comentario"][:2000], "ref": c["ref"]})
    _guardar(d)
    verbo = "aprobados" if a.accion == "aprobar" else "rechazados"
    print(f"{len(elegidos)} {verbo}. Siguen: node herramientas/gen_estaticos.js y sesion.py publicar.")


if __name__ == "__main__":
    main()
