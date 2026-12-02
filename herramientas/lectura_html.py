# -*- coding: utf-8 -*-
"""Saca el texto completo de un EPUB armado por md_a_epub.py, capítulo por capítulo, para leerlo en la web.

Deja leer/<archivo>.json con un capítulo por documento del libro (título, slug, descripción y HTML con
sus notas). gen_estaticos.js lo corre solo con los EPUB de las fichas que llevan `leerEnLinea: true` y
arma con esto libro/<id>/leer/<slug>/, una página liviana por capítulo que Google indexa: quien busca
una frase del libro llega a Fénix con el capítulo y el nombre del libro.

    python herramientas/lectura_html.py libros/<archivo>.epub ...

Es idempotente: cada JSON guarda el hash de su EPUB y no se reescribe si no cambió. Los JSON de
EPUB que ya no se pasan se borran.
"""
import hashlib
import html
import json
import posixpath
import re
import sys
import unicodedata
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "leer"
VERSION = 1  # subirla si cambia la extracción, para que se rehagan todas


def slug(t):
    t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:70].rstrip("-")


def solo_texto(h):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", h)).split())


def capitulos(epub):
    with zipfile.ZipFile(epub) as z:
        opf = next(n for n in z.namelist() if n.endswith(".opf"))
        t = z.read(opf).decode("utf-8")
        manifiesto = {}
        for it in re.findall(r"<item\b[^>]*>", t):
            i, h = re.search(r'\bid="([^"]+)"', it), re.search(r'\bhref="([^"]+)"', it)
            props = re.search(r'properties="([^"]*)"', it)
            manifiesto[i.group(1)] = (h.group(1), "nav" in (props.group(1) if props else ""))
        for idref in re.findall(r'<itemref\b[^>]*idref="([^"]+)"', t):
            href, es_nav = manifiesto[idref]
            if es_nav or posixpath.basename(href).startswith("fenix-"):
                continue
            x = z.read(posixpath.normpath(posixpath.join(posixpath.dirname(opf), href))).decode("utf-8")
            # Solo el cuerpo del libro: portadilla, nota de la edición e índice son preliminares.
            if not re.search(r'<body[^>]*epub:type="bodymatter"', x):
                continue
            cuerpo = re.search(r"<body[^>]*>(.*)</body>", x, re.S).group(1)
            if re.search(r"<(img|image|svg)\b", cuerpo):
                raise SystemExit(f"{epub.name} {href}: tiene imágenes; lectura_html.py aún no las pasa a la web")
            titulo = re.search(r"<h2[^>]*>(.*?)</h2>", cuerpo, re.S)
            if not titulo:
                raise SystemExit(f"{epub.name} {href}: sin título <h2>")
            cuerpo = cuerpo.replace(titulo.group(0), "", 1)
            cuerpo = re.sub(r"</?section[^>]*>", "", cuerpo)
            cuerpo = re.sub(r'\s(epub:type|xmlns(:\w+)?)="[^"]*"', "", cuerpo)
            # El título del capítulo es el h1 de la página: los subtítulos suben un nivel.
            cuerpo = re.sub(r"<(/?)h([3-6])\b", lambda m: f"<{m.group(1)}h{int(m.group(2)) - 1}", cuerpo)
            # Notas: el aside del EPUB pasa a una sección «Notas» al final del capítulo.
            cuerpo = re.sub(r'<aside class="notas"[^>]*>(.*?)</aside>',
                            r'<section class="notas" aria-label="Notas">\1</section>', cuerpo, flags=re.S)
            titulo = solo_texto(titulo.group(1))
            primero = re.search(r"<p>(.*?)</p>", cuerpo, re.S)
            descripcion = solo_texto(re.sub(r'<a class="ref".*?</a>', "", primero.group(1))) if primero else ""
            yield {"titulo": titulo, "slug": slug(titulo), "descripcion": descripcion, "html": cuerpo.strip()}


def main():
    SALIDA.mkdir(exist_ok=True)
    epubs = [Path(a) if Path(a).is_absolute() else RAIZ / a for a in sys.argv[1:]]
    for epub in epubs:
        destino = SALIDA / (epub.stem + ".json")
        firma = f"{VERSION}:" + hashlib.sha1(epub.read_bytes()).hexdigest()
        if destino.exists():
            try:
                if json.loads(destino.read_text(encoding="utf-8")).get("firma") == firma:
                    continue
            except ValueError:
                pass
        caps = list(capitulos(epub))
        slugs = [c["slug"] for c in caps]
        if not caps or len(set(slugs)) != len(slugs) or not all(slugs):
            raise SystemExit(f"{epub.name}: capítulos sin título o con títulos repetidos")
        destino.write_text(json.dumps({"firma": firma, "capitulos": caps}, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
        print(f"leer/{destino.name}: {len(caps)} capítulos")
    vigentes = {e.stem for e in epubs}
    for j in SALIDA.glob("*.json"):
        if j.stem not in vigentes:
            j.unlink()
            print(f"borrada leer/{j.name}")


if __name__ == "__main__":
    main()
