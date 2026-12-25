# -*- coding: utf-8 -*-
"""Saca el texto completo de un EPUB armado por md_a_epub.py, capítulo por capítulo, para leerlo en la web.

Deja leer/<archivo>.json con un capítulo por documento del libro (título, slug, descripción y HTML con
sus notas). gen_estaticos.js lo corre solo con los EPUB de las fichas que llevan `leerEnLinea: true` y
arma con esto libro/<id>/leer/<slug>/, una página liviana por capítulo que Google indexa: quien busca
una frase del libro llega a Fénix con el capítulo y el nombre del libro.

    python herramientas/lectura_html.py libros/<archivo>.epub ...

Las fichas con lectura ilustrada autorizada pasan además `--ilustrado EPUB RUTA`. El extractor
copia solo JPEG/PNG declarados en el manifiesto; nunca toma imágenes de red ni SVG.
Es idempotente: cada JSON guarda el hash de su EPUB y no se reescribe si no cambió. Los JSON de
EPUB que ya no se pasan se borran.
"""
import argparse
import html
import json
import posixpath
import re
import unicodedata
import zipfile
import xml.etree.ElementTree as ET
from pathlib import Path

from huellas import Huellas

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / "leer"
VERSION = 1  # subirla si cambia la extracción, para que se rehagan todas


def slug(t):
    t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")[:70].rstrip("-")


def solo_texto(h):
    return " ".join(html.unescape(re.sub(r"<[^>]+>", " ", h)).split())


# Solo imágenes locales declaradas, de un EPUB propio aprobado para lectura ilustrada.
# Cada capítulo conserva sus pies; no se publica SVG ni XHTML de otros elementos gráficos.
RASTER = {"image/jpeg": ((".jpg", ".jpeg"), b"\xff\xd8\xff"),
          "image/png": ((".png",), b"\x89PNG\r\n\x1a\n")}
RUTA_IMAGEN = re.compile(r"[A-Za-z0-9_-]+(?:/[A-Za-z0-9_-]+)*/[A-Za-z0-9_.-]+")
RUTA_LIBRO = re.compile(r"libro/[a-z0-9-]+/(?:es/|en/)?")


def pasar_imagenes(cuerpo, z, carpeta, declaradas):
    ilustraciones = {}

    def imagen(m):
        img = ET.fromstring(m.group())
        src, alt = img.get("src", ""), img.get("alt", "")
        if set(img.attrib) != {"src", "alt"} or not alt.strip() or not RUTA_IMAGEN.fullmatch(src):
            raise ValueError(f"img con ruta, texto alternativo o atributos no admitidos: {src}")
        archivo = posixpath.join(carpeta, src)
        if archivo not in declaradas:
            raise ValueError(f"imagen no declarada en el manifiesto: {src}")
        extensiones, _ = RASTER[declaradas[archivo]]
        if not src.lower().endswith(extensiones) or z.getinfo(archivo).file_size > 2_000_000:
            raise ValueError(f"extensión o tamaño no admitido: {src}")
        nombre = posixpath.basename(src)
        if nombre in ilustraciones and ilustraciones[nombre] != archivo:
            raise ValueError(f"dos imágenes con el mismo nombre: {nombre}")
        ilustraciones[nombre] = archivo
        return f'<img src="ilustraciones/{html.escape(nombre)}" alt="{html.escape(alt)}" loading="lazy" decoding="async">'

    patron = r"<img\b[^<>]*?/>"
    resto = re.sub(patron, "", cuerpo)
    if re.search(r"<(?:img|image|svg|picture|source|object|embed|iframe)\b", resto, re.I):
        raise ValueError("contiene una imagen o elemento incrustado no admitido")
    cuerpo = re.sub(patron, imagen, cuerpo)
    datos = {}
    for nombre, archivo in ilustraciones.items():
        binario = z.read(archivo)
        if not binario.startswith(RASTER[declaradas[archivo]][1]):
            raise ValueError(f"firma no admitida: {archivo}")
        datos[nombre] = binario
    if sum(map(len, datos.values())) > 4_000_000:
        raise ValueError("las imágenes del capítulo superan 4 MB")
    return cuerpo, datos


def capitulos(epub, imagenes=None):
    with zipfile.ZipFile(epub) as z:
        opf = next(n for n in z.namelist() if n.endswith(".opf"))
        t = z.read(opf).decode("utf-8")
        manifiesto = {}
        declaradas = {}
        for it in re.findall(r"<item\b[^>]*>", t):
            i, h = re.search(r'\bid="([^"]+)"', it), re.search(r'\bhref="([^"]+)"', it)
            props = re.search(r'properties="([^"]*)"', it)
            manifiesto[i.group(1)] = (h.group(1), "nav" in (props.group(1) if props else ""))
            mime = re.search(r'media-type="([^"]+)"', it)
            if mime and mime.group(1) in RASTER:
                declaradas[posixpath.join(posixpath.dirname(opf), h.group(1))] = mime.group(1)
        for idref in re.findall(r'<itemref\b[^>]*idref="([^"]+)"', t):
            href, es_nav = manifiesto[idref]
            if es_nav or posixpath.basename(href).startswith("fenix-"):
                continue
            documento = posixpath.normpath(posixpath.join(posixpath.dirname(opf), href))
            x = z.read(documento).decode("utf-8")
            # Solo el cuerpo del libro: portadilla, nota de la edición e índice son preliminares.
            if not re.search(r'<body[^>]*epub:type="bodymatter"', x):
                continue
            cuerpo = re.search(r"<body[^>]*>(.*)</body>", x, re.S).group(1)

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
            cap = {"titulo": titulo, "slug": slug(titulo), "descripcion": descripcion}
            if re.search(r"<(img|image|svg|picture|source|object|embed|iframe)\b", cuerpo, re.I):
                if imagenes is None:
                    raise SystemExit(f"{epub.name} {href}: lectura ilustrada no habilitada")
                try:
                    cuerpo, datos = pasar_imagenes(cuerpo, z, posixpath.dirname(documento), declaradas)
                except (ValueError, ET.ParseError, KeyError) as e:
                    raise SystemExit(f"{epub.name} {href}: {e}") from e
                cap["ilustraciones"] = list(datos)
                imagenes[cap["slug"]] = datos
            yield {**cap, "html": cuerpo.strip()}


def main():
    SALIDA.mkdir(exist_ok=True)
    cli = argparse.ArgumentParser()
    cli.add_argument("--ilustrado", action="append", nargs=2, default=[], metavar=("EPUB", "RUTA"))
    cli.add_argument("epubs", nargs="*")
    args = cli.parse_args()
    rutas = {}
    for archivo, ruta in args.ilustrado:
        if archivo not in args.epubs or not RUTA_LIBRO.fullmatch(ruta) or archivo in rutas:
            cli.error("opción --ilustrado inválida")
        rutas[archivo] = RAIZ / ruta / "leer"
    epubs = [RAIZ / a for a in args.epubs]
    huellas = Huellas()
    for arg, epub in zip(args.epubs, epubs):
        ruta = rutas.get(arg)
        imagenes = {}
        destino = SALIDA / (epub.stem + ".json")
        firma = f"{VERSION}{'i' if ruta else ''}:" + huellas.sha1(epub)
        if not ruta and destino.exists():
            try:
                if json.loads(destino.read_text(encoding="utf-8")).get("firma") == firma:
                    continue
            except ValueError:
                pass
        caps = list(capitulos(epub, imagenes if ruta else None))
        slugs = [c["slug"] for c in caps]
        if not caps or len(set(slugs)) != len(slugs) or not all(slugs):
            raise SystemExit(f"{epub.name}: capítulos sin título o con títulos repetidos")
        if ruta:
            # Escribir tras comprobar todos los capítulos. El generador borra los capítulos obsoletos.
            for cap in caps:
                carpeta = ruta / cap["slug"] / "ilustraciones"
                datos = imagenes.get(cap["slug"], {})
                if datos:
                    carpeta.mkdir(parents=True, exist_ok=True)
                if carpeta.exists():
                    for anterior in carpeta.iterdir():
                        if anterior.name not in datos:
                            anterior.unlink()
                for nombre, binario in datos.items():
                    archivo = carpeta / nombre
                    if not archivo.exists() or archivo.read_bytes() != binario:
                        archivo.write_bytes(binario)
        contenido = json.dumps({"firma": firma, "capitulos": caps}, ensure_ascii=False, indent=0) + "\n"
        if not destino.exists() or destino.read_text(encoding="utf-8") != contenido:
            destino.write_text(contenido, encoding="utf-8")
        print(f"leer/{destino.name}: {len(caps)} capítulos")
    huellas.guardar()
    vigentes = {e.stem for e in epubs}
    for j in SALIDA.glob("*.json"):
        if j.stem not in vigentes:
            j.unlink()
            print(f"borrada leer/{j.name}")


if __name__ == "__main__":
    main()
