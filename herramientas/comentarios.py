"""Comentarios de los lectores: se publican al tiro y la revisión de ofensivos es posterior (él, 28-nov-2026).

    python herramientas/comentarios.py revisar [--dias 30] [--libro <id>]   los recientes, el más nuevo primero
    python herramientas/comentarios.py borrar 14 9                          borra esas filas de la hoja (número de «revisar»)

Cómo funciona: la ficha (index.html) y la página del libro (libro/<id>/) envían el comentario, sin inicio de sesión,
al Apps Script de herramientas/comentarios_gs/ (URL en FENIX.contacto.comentarios de datos.js), que lo agrega a la
Google Sheet «Fénix - comentarios» de talcaldeg@gmail.com y lo devuelve publicado; la lista de cada libro se pide al
mismo Apps Script (?id=<id>). Nada pasa por gen_estaticos.js ni por `sesion.py publicar`: borrar una fila la quita
del sitio en a lo más un minuto (caché del Apps Script).

Se borra el spam, las ofensas, los datos personales de terceros y lo contrario a la fe según `auditar-teologia`; una
crítica al libro se queda. El texto nunca se corrige. Lo borrado sigue en el historial de versiones de la hoja.
"""
import argparse
import json
import os
import sys
from datetime import datetime, timedelta, timezone

sys.stdout.reconfigure(encoding="utf-8")
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLAUDE = os.path.dirname(os.path.dirname(os.path.dirname(RAIZ))) if ".sesiones" in RAIZ else os.path.dirname(RAIZ)
CONFIG = os.path.join(RAIZ, "herramientas", "comentarios_gs", "config.json")

sys.path.insert(0, os.path.join(CLAUDE, "Drive"))
from drive_cuentas import abrir  # noqa: E402


def _hoja():
    with open(CONFIG, encoding="utf-8") as f:
        hid = json.load(f)["hoja"]
    return abrir("personal").api("sheets", "v4").spreadsheets(), hid


def _filas(sheets, hid):
    """[(número de fila en la hoja, fecha, id_fenix, nombre, texto, idioma)], sin el encabezado."""
    vals = sheets.values().get(spreadsheetId=hid, range="A:E").execute().get("values", [])
    out = []
    for n, f in enumerate(vals[1:], start=2):
        f = (f + [""] * 5)[:5]
        if any(f):
            out.append((n, *f))
    return out


def _fecha(iso):
    try:
        return datetime.fromisoformat(iso.replace("Z", "+00:00"))
    except ValueError:
        return None


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("accion", choices=["revisar", "borrar"])
    ap.add_argument("filas", nargs="*", type=int)
    ap.add_argument("--dias", type=int, default=30)
    ap.add_argument("--libro")
    a = ap.parse_args()

    sheets, hid = _hoja()
    filas = _filas(sheets, hid)

    if a.accion == "revisar":
        desde = datetime.now(timezone.utc) - timedelta(days=a.dias)
        lista = [f for f in filas if (not a.libro or f[2] == a.libro) and (_fecha(f[1]) or desde) >= desde]
        if not lista:
            print(f"Sin comentarios en {a.dias} días.")
            return
        print(f"{len(lista)} comentarios en {a.dias} días (de {len(filas)} en total), el más nuevo primero:\n")
        for n, fecha, id_, nombre, texto, idioma in sorted(lista, key=lambda f: f[1], reverse=True):
            fe = _fecha(fecha)
            fe = fe.astimezone().strftime("%Y-%m-%d %H:%M") if fe else fecha
            print(f"[{n}] {fe} · {id_} ({idioma or '?'}) · {nombre or 'Anónimo'}")
            print("    " + texto.replace("\n", "\n    "))
            print()
        return

    por_n = {f[0]: f for f in filas}
    elegidas = sorted({n for n in a.filas if n in por_n}, reverse=True)  # de abajo hacia arriba: no se corren
    if not elegidas:
        sys.exit("Nada que borrar: indique números de fila de «revisar».")
    sid = sheets.get(spreadsheetId=hid, fields="sheets(properties(sheetId))").execute()["sheets"][0]["properties"]["sheetId"]
    sheets.batchUpdate(spreadsheetId=hid, body={"requests": [
        {"deleteDimension": {"range": {"sheetId": sid, "dimension": "ROWS", "startIndex": n - 1, "endIndex": n}}}
        for n in elegidas]}).execute()
    for n in elegidas:
        _, fecha, id_, nombre, texto, _ = por_n[n]
        print(f"Borrada [{n}] {id_} · {nombre or 'Anónimo'}: {texto[:70]}")
    print("Deja de verse en el sitio en a lo más un minuto.")


if __name__ == "__main__":
    main()
