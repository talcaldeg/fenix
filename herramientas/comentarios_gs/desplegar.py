"""Crea o actualiza el backend de comentarios de Fénix: Google Sheet + Apps Script ligado a ella, desplegado como
aplicación web anónima. Idempotente: lo que ya existe (config.json) se reusa y el despliegue conserva su URL.

    python herramientas/comentarios_gs/desplegar.py            sube Codigo.gs y appsscript.json, versión nueva
    python herramientas/comentarios_gs/desplegar.py --probar   además manda un GET de prueba a la URL pública

Usa el token de Drive personal (Drive\\drive_cuentas.py, scopes drive, spreadsheets, script.projects y
script.deployments). La URL pública queda en config.json y en datos.js (FENIX.contacto.comentarios).
"""
import argparse
import json
import os
import sys
import urllib.request

sys.stdout.reconfigure(encoding="utf-8")
AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
CLAUDE = os.path.dirname(os.path.dirname(os.path.dirname(RAIZ))) if ".sesiones" in RAIZ else os.path.dirname(RAIZ)
CONFIG = os.path.join(AQUI, "config.json")
TITULO_HOJA = "Fénix - comentarios"
COLUMNAS = ["fecha", "id_fenix", "nombre", "texto", "idioma"]

sys.path.insert(0, os.path.join(CLAUDE, "Drive"))
from drive_cuentas import abrir  # noqa: E402


def leer_config():
    if os.path.exists(CONFIG):
        with open(CONFIG, encoding="utf-8") as f:
            return json.load(f)
    return {}


def guardar_config(c):
    with open(CONFIG, "w", encoding="utf-8", newline="\n") as f:
        json.dump(c, f, ensure_ascii=False, indent=1)
        f.write("\n")


def crear_hoja(cta):
    sheets = cta.api("sheets", "v4")
    h = sheets.spreadsheets().create(body={
        "properties": {"title": TITULO_HOJA, "locale": "es_CL", "timeZone": "America/Santiago"},
        "sheets": [{"properties": {"title": "comentarios", "gridProperties": {"frozenRowCount": 1}}}],
    }).execute()
    hid, sid = h["spreadsheetId"], h["sheets"][0]["properties"]["sheetId"]
    sheets.spreadsheets().values().update(spreadsheetId=hid, range="A1:E1", valueInputOption="RAW",
                                          body={"values": [COLUMNAS]}).execute()
    # Todo como texto plano: ni la fecha ISO ni un comentario que empiece con «=» se reinterpretan.
    sheets.spreadsheets().batchUpdate(spreadsheetId=hid, body={"requests": [
        {"repeatCell": {"range": {"sheetId": sid}, "cell": {"userEnteredFormat": {"numberFormat": {"type": "TEXT"}}},
                        "fields": "userEnteredFormat.numberFormat"}},
        {"repeatCell": {"range": {"sheetId": sid, "endRowIndex": 1}, "cell": {"userEnteredFormat": {"textFormat": {"bold": True}}},
                        "fields": "userEnteredFormat.textFormat.bold"}},
    ]}).execute()
    return hid


def archivos():
    with open(os.path.join(AQUI, "Codigo.gs"), encoding="utf-8") as f:
        gs = f.read()
    with open(os.path.join(AQUI, "appsscript.json"), encoding="utf-8") as f:
        manifiesto = f.read()
    return [{"name": "Codigo", "type": "SERVER_JS", "source": gs},
            {"name": "appsscript", "type": "JSON", "source": manifiesto}]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--probar", action="store_true")
    a = ap.parse_args()

    cta = abrir("personal")
    cta.verificar_identidad()
    c = leer_config()
    if not c.get("hoja"):
        c["hoja"] = crear_hoja(cta)
        guardar_config(c)
        print(f"Hoja creada: https://docs.google.com/spreadsheets/d/{c['hoja']}/edit")

    script = cta.api("script", "v1")
    if not c.get("script"):
        p = script.projects().create(body={"title": "Fénix - comentarios", "parentId": c["hoja"]}).execute()
        c["script"] = p["scriptId"]
        guardar_config(c)
        print(f"Proyecto Apps Script creado: {c['script']}")
    script.projects().updateContent(scriptId=c["script"], body={"files": archivos()}).execute()
    v = script.projects().versions().create(scriptId=c["script"], body={"description": "desplegar.py"}).execute()
    num = v["versionNumber"]
    conf = {"versionNumber": num, "manifestFileName": "appsscript", "description": "Comentarios de Fénix"}
    if c.get("despliegue"):
        d = script.projects().deployments().update(scriptId=c["script"], deploymentId=c["despliegue"],
                                                   body={"deploymentConfig": conf}).execute()
    else:
        d = script.projects().deployments().create(scriptId=c["script"], body=conf).execute()
        c["despliegue"] = d["deploymentId"]
    url = next((e["webApp"]["url"] for e in d.get("entryPoints", []) if e.get("entryPointType") == "WEB_APP"), None)
    if url:
        c["url"] = url
    guardar_config(c)
    print(f"Versión {num} desplegada: {c.get('url')}")

    if a.probar:
        with urllib.request.urlopen(c["url"] + "?id=chesterton-manalive", timeout=30) as r:
            cuerpo = r.read().decode("utf-8", "replace")
        print("GET de prueba:", cuerpo[:300])


if __name__ == "__main__":
    main()
