"""Crea o actualiza el Apps Script de los formularios (Codigo.gs), desplegado como aplicación web anónima.
Idempotente: el proyecto y la URL de config.json se conservan.

    python herramientas/formularios_gs/desplegar.py            sube el código, versión nueva
    python herramientas/formularios_gs/desplegar.py --probar   solo pregunta si está activo (no manda correo)

La primera vez, o si cambian los permisos de appsscript.json, Tomás abre la URL con talcaldeg@gmail.com y acepta.
La URL va en datos.js (FENIX.contacto.formularios) y en talcaldeg.github.io/radiografia-power-bi/.
"""
import json
import os
import sys
import urllib.error
import urllib.request

sys.stdout.reconfigure(encoding="utf-8")
AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))
CLAUDE = os.path.dirname(os.path.dirname(os.path.dirname(RAIZ))) if ".sesiones" in RAIZ else os.path.dirname(RAIZ)
CONFIG = os.path.join(AQUI, "config.json")


def leer(nombre):
    with open(os.path.join(AQUI, nombre), encoding="utf-8") as f:
        return f.read()


def guardar(c):
    with open(CONFIG, "w", encoding="utf-8", newline="\n") as f:
        json.dump(c, f, ensure_ascii=False, indent=1)
        f.write("\n")


def probar(c):
    try:
        with urllib.request.urlopen(c["url"], timeout=30) as r:
            activo = json.loads(r.read().decode("utf-8")).get("activo") is True
    except (urllib.error.URLError, ValueError):
        activo = False
    print("Activo." if activo else f"Falta el permiso: abrir {c['url']} con talcaldeg@gmail.com y aceptar.")
    return activo


def main():
    c = json.loads(leer("config.json")) if os.path.exists(CONFIG) else {}
    if "--probar" in sys.argv:
        sys.exit(0 if probar(c) else 1)
    sys.path.insert(0, os.path.join(CLAUDE, "Drive"))
    from drive_cuentas import abrir
    cta = abrir("personal")
    cta.verificar_identidad()
    p = cta.api("script", "v1").projects()
    if not c.get("script"):
        c["script"] = p.create(body={"title": "Fénix - formularios"}).execute()["scriptId"]
        guardar(c)
    p.updateContent(scriptId=c["script"], body={"files": [
        {"name": "Codigo", "type": "SERVER_JS", "source": leer("Codigo.gs")},
        {"name": "appsscript", "type": "JSON", "source": leer("appsscript.json")}]}).execute()
    num = p.versions().create(scriptId=c["script"], body={"description": "desplegar.py"}).execute()["versionNumber"]
    conf = {"versionNumber": num, "manifestFileName": "appsscript", "description": "Formularios"}
    if c.get("despliegue"):
        d = p.deployments().update(scriptId=c["script"], deploymentId=c["despliegue"], body={"deploymentConfig": conf}).execute()
    else:
        d = p.deployments().create(scriptId=c["script"], body=conf).execute()
        c["despliegue"] = d["deploymentId"]
    c["url"] = next((e["webApp"]["url"] for e in d.get("entryPoints", []) if e.get("entryPointType") == "WEB_APP"), c.get("url"))
    guardar(c)
    print(f"Versión {num} desplegada: {c['url']}")
    probar(c)


if __name__ == "__main__":
    main()
