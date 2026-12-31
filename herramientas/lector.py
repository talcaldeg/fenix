"""Lo que deja el lector del sitio (lector/) para que Claude lo lea desde el PC.

    python herramientas/lector.py correcciones [--dias 30]   correcciones enviadas desde el lector
    python herramientas/lector.py nube                       libros, avance, marcadores y notas en Drive

correcciones: el lector manda cada corrección al Apps Script de herramientas/comentarios_gs/, que la guarda en
la pestaña «correcciones» de la Google Sheet «Fénix - comentarios». Hasta el 31-dic-2026 llegaban por correo
(FormSubmit, que dejó de existir): también se leen, y ninguna se repite. Cada una trae el id de la ficha, el XHTML del capítulo, el texto
marcado con su contexto y la corrección propuesta. Este comando las lista y ubica el texto marcado en
el EPUB publicado (libros/) y, si es edición propia, en el Markdown de editorial/<id>/, que es donde se
corrige (después se rearma el libro: skill fenix, sección 2.3). Cuando el lector baje la versión
corregida, la página, los marcadores y las notas del lector siguen en su lugar.

nube: el lector guarda en el Drive de quien lo conecte la carpeta «Fénix - Lector» con lector.json
(los EPUB propios van al lado). Se lee con Drive/drive_cuentas.py, cuenta personal.
"""
import argparse
import glob
import json
import os
import re
import subprocess
import sys
import zipfile
from datetime import datetime, timedelta, timezone

sys.stdout.reconfigure(encoding="utf-8")
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Desde una copia de sesión (fenix/.sesiones/<tema>) la carpeta Claude queda tres niveles arriba.
CLAUDE = os.path.dirname(os.path.dirname(os.path.dirname(RAIZ))) if ".sesiones" in RAIZ else os.path.dirname(RAIZ)
ASUNTO = "corrección desde el lector"


def _norm(s):
    return re.sub(r"\s+", " ", s or "").strip()


def _campos(cuerpo):
    """El correo de FormSubmit (plantilla table) trae el nombre del campo solo en su línea y el valor en
    las siguientes, hasta el próximo nombre; termina en «Submitted at». Se toman los campos conocidos."""
    nombres = {"libro", "autor", "id_fenix", "identificador_epub", "version_sha", "capitulo", "archivo_xhtml",
               "texto_marcado", "contexto", "correccion", "nota_id", "origen"}
    datos, actual = {}, None
    for linea in cuerpo.splitlines():
        t = linea.strip()
        if t.startswith("Submitted at"):
            break
        if t in nombres:
            actual = t
            datos[actual] = ""
        elif actual and t:
            datos[actual] += " " + t
    return {k: _norm(v) for k, v in datos.items()}


_FICHAS = None


def _epubs_de_fichas():
    """{(id, idioma): ruta del EPUB} de cada ficha y versión, leído de datos.js con node.

    El nombre del EPUB no suele contener el id de la ficha (one-with-jesus →
    de-jaegher-la-vida-de-identificacion.epub): buscarlo por nombre llevaba a otro libro."""
    global _FICHAS
    if _FICHAS is None:
        js = ("global.window={};require(process.argv[1]);"
              "console.log(JSON.stringify(window.FENIX.libros))")
        try:
            libros = json.loads(subprocess.run(["node", "-e", js, os.path.join(RAIZ, "datos.js")], check=True,
                                               capture_output=True, encoding="utf-8").stdout)
        except (OSError, subprocess.CalledProcessError, ValueError):
            libros = []
        _FICHAS = {}
        for l in libros:
            for idioma, v in [(l.get("idioma"), l)] + list((l.get("versiones") or {}).items()):
                epub = ((v.get("archivos") or {}).get("epub") or "")
                if epub:
                    _FICHAS[(l["id"], idioma)] = os.path.join(RAIZ, epub)
    return _FICHAS


def _patrones(datos):
    """Del más preciso al más laxo: el marcado con su contexto inmediato y, al final, el marcado solo
    (si es largo). Un marcado corto («ay», «mí») sin contexto aparece en cualquier libro."""
    texto = datos.get("texto_marcado", "")
    pats = []
    m = re.search(r"([^\[\]…]*)\[\[(.+?)\]\]([^\[\]…]*)", datos.get("contexto", ""))
    if m:
        izq, med, der = m.group(1), m.group(2), m.group(3)
        for n in (30, 15):
            pats.append(_norm(izq[-n:] + med + der[:n]))
    if len(texto) >= 15:
        pats.append(texto[:80])
    return [p for p in pats if p]


def _carpetas_editorial(fid, epub):
    """Carpetas de editorial/ del libro: la del id o aquella cuyo nombre lleva el EPUB."""
    base = os.path.splitext(os.path.basename(epub or ""))[0]
    out = []
    for d in glob.glob(os.path.join(RAIZ, "editorial", "*", "")):
        nombre = os.path.basename(os.path.dirname(d))
        if nombre == fid or (base and (base == nombre or base.endswith("-" + nombre))):
            out.append(d)
    return out


def _ubicar(datos):
    """Dónde está el texto marcado: EPUB publicado de esa ficha (archivo del XHTML) y fuente de editorial/."""
    pats = _patrones(datos)
    if not pats:
        return []
    m = re.match(r"(\S+)(?:\s*\((\w+)\))?", datos.get("id_fenix") or "")
    fid, idioma = (m.group(1), m.group(2)) if m else ("", None)
    fichas = _epubs_de_fichas()
    epub = fichas.get((fid, idioma)) or next((r for (i, _), r in fichas.items() if i == fid), None)
    lugares = []
    if epub and os.path.exists(epub):
        try:
            z = zipfile.ZipFile(epub)
        except zipfile.BadZipFile:
            z = None
        objetivo = datos.get("archivo_xhtml", "")
        for n in (z.namelist() if z else []):
            if (objetivo and n != objetivo) or not n.endswith((".xhtml", ".html")):
                continue
            plano = _norm(re.sub(r"<[^>]+>", "", z.read(n).decode("utf-8", "replace")))
            if any(p in plano for p in pats):
                lugares.append(f"EPUB: libros/{os.path.basename(epub)} > {n}")
    fuentes = {}
    for carpeta in _carpetas_editorial(fid, epub):
        for md in sorted(glob.glob(os.path.join(carpeta, "*.md"))):
            with open(md, encoding="utf-8") as f:
                fuentes[md] = [_norm(re.sub(r"\[\^[^\]]+\]|[*_]", "", l)) for l in f]
    for p in pats:  # el patrón más preciso que aparezca gana; los laxos solo si ninguno calzó
        hits = [f"Fuente: {os.path.relpath(md, RAIZ)}:{i}"
                for md, lineas in fuentes.items() for i, l in enumerate(lineas, 1) if p in l]
        if hits:
            lugares += hits
            break
    return lugares


def _de_la_hoja(dias):
    """[(fecha local, campos)] de la pestaña «correcciones»; de una editada y reenviada queda la última."""
    sys.path.insert(0, os.path.join(CLAUDE, "Drive"))
    from drive_cuentas import abrir
    with open(os.path.join(RAIZ, "herramientas", "comentarios_gs", "config.json"), encoding="utf-8") as f:
        hid = json.load(f)["hoja"]
    hojas = abrir("personal").api("sheets", "v4").spreadsheets()
    pestanas = hojas.get(spreadsheetId=hid, fields="sheets(properties(title))").execute()["sheets"]
    if not any(p["properties"]["title"] == "correcciones" for p in pestanas):
        return []
    vals = hojas.values().get(spreadsheetId=hid, range="correcciones!A:Z").execute().get("values", [])
    desde = datetime.now(timezone.utc) - timedelta(days=dias)
    porid = {}
    for fila in vals[1:]:
        d = dict(zip(vals[0], fila))
        if not d.get("fecha"):
            continue
        fecha = datetime.fromisoformat(d["fecha"].replace("Z", "+00:00"))
        if fecha >= desde:
            porid[d.get("nota_id")] = (fecha.astimezone().replace(tzinfo=None), {k: _norm(v) for k, v in d.items()})
    return list(porid.values())


def _del_correo(dias):
    sys.path.insert(0, os.path.join(CLAUDE, "Gmail"))
    from gmail_cuentas import abrir
    g = abrir("personal")
    df = g.buscar(f'subject:"{ASUNTO}" newer_than:{dias}d', maximo=100)
    return [(fila["fecha"].to_pydatetime().replace(tzinfo=None), {"libro": fila["asunto"], **_campos(g.leer(fila["id"]))})
            for _, fila in df.iterrows()]


def correcciones(dias):
    hoja = _de_la_hoja(dias)
    ids = {d.get("nota_id") for _, d in hoja}
    lista = hoja + [(f, d) for f, d in _del_correo(dias) if not d.get("nota_id") or d["nota_id"] not in ids]
    if not lista:
        print(f"Sin correcciones del lector en {dias} días (ni en la hoja ni en el correo).")
        return
    print(f"{len(lista)} correcciones del lector en {dias} días, la más nueva primero:\n")
    for fecha, d in sorted(lista, key=lambda x: x[0], reverse=True):
        print(f"- {fecha:%d-%m-%Y %H:%M} · {d.get('libro', '')} · {d.get('capitulo', '')}")
        print(f"  ficha: {d.get('id_fenix', '?')} · versión {d.get('version_sha', '?')} · {d.get('archivo_xhtml', '')}")
        print(f"  marcado: «{d.get('texto_marcado', '')}»")
        print(f"  contexto: {d.get('contexto', '')[:300]}")
        print(f"  corrección: {d.get('correccion', '')}")
        for lugar in _ubicar(d) or ["(no se ubicó el texto en libros/: ¿ya se corrigió?)"]:
            print(f"  {lugar}")
        print()


def nube():
    sys.path.insert(0, os.path.join(CLAUDE, "Drive"))
    from drive_cuentas import abrir
    d = abrir("personal")
    carpetas = d.buscar("name = 'Fénix - Lector' and mimeType = 'application/vnd.google-apps.folder' and trashed = false", 5)
    if carpetas.empty:
        print("No hay carpeta «Fénix - Lector» en el Drive personal: el lector todavía no se conectó a la nube.")
        return
    archivos = d.listar(carpetas.iloc[0]["id"])
    js = archivos[archivos["nombre"] == "lector.json"]
    if js.empty:
        print("La carpeta existe pero sin lector.json.")
        return
    datos = json.loads(d.leer(js.iloc[0]["id"], maximo_caracteres=5_000_000))
    print(f"lector.json del {datos.get('generado', '?')}: {len(datos.get('libros', {}))} libros\n")
    estados = datos.get("estado", {})
    for lid, l in sorted(datos.get("libros", {}).items(), key=lambda x: -(x[1].get("leido") or 0)):
        e = estados.get(lid, {})
        notas = [n for n in e.get("notas", []) if not n.get("borrado")]
        marc = [m for m in e.get("marcadores", []) if not m.get("borrado")]
        print(f"- {l.get('titulo')} ({l.get('autor')}) · {round((l.get('avance') or 0) * 100)} % · "
              f"{len(marc)} marcadores · {len(notas)} notas{' · bilingüe' if l.get('bilingue') else ''}")
        pos = e.get("pos") or {}
        if pos.get("cita"):
            print(f"  va en: «{pos['cita'][:90]}» ({pos.get('href', '')})")
        for n in notas:
            tipo = {"sub": "subrayado", "nota": "nota", "corr": "corrección"}.get(n.get("tipo"), n.get("tipo"))
            extra = f" -> {n['texto']}" if n.get("texto") else ""
            print(f"  [{tipo}] «{_norm(n.get('exacto'))[:100]}»{extra}")


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = a.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("correcciones")
    c.add_argument("--dias", type=int, default=30)
    sub.add_parser("nube")
    args = a.parse_args()
    if args.cmd == "correcciones":
        correcciones(args.dias)
    else:
        nube()


if __name__ == "__main__":
    main()
