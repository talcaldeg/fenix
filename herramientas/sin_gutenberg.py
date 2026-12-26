# -*- coding: utf-8 -*-
"""Saca de un EPUB de Project Gutenberg su encabezado, su licencia y toda mención a la marca.

    python herramientas/sin_gutenberg.py libros/<archivo>.epub ...

La licencia de Gutenberg permite quitar todas sus referencias: lo que queda es un texto de
dominio público (decisión de Tomás del 2-nov-2026; un libro en español abría con una página
legal en inglés). Qué hace:

- Borra el <header id="pg-header"> y el <footer id="pg-footer">; el archivo que queda vacío sale
  del EPUB, del spine y de los índices (toc.xhtml y toc.ncx).
- En los metadatos cambia el identificador por urn:fenix:<archivo>, saca dc:source y el
  generador, y deja dc:rights en «Dominio público» / «Public domain».
- Agrega al final fenix-colofon.xhtml con los voluntarios que transcribieron el texto (los
  «Credits» del encabezado, sin el nombre de Gutenberg).
- Quita los correos de los transcriptores («by David Price, email ccx074@pglaf.org», «R. W. Jones
  <rwj@...>», «(my e-mail address is ...)»): ningún libro lleva correos (él, 12-dic-2026, 21
  libros). Esto corre aunque el EPUB ya no tenga restos de Gutenberg.
- Quita el fondo gris de la nota del transcriptor y los corchetes del texto alternativo «[Illustration]» de las láminas y la nota al pie que
  solo remite a otro libro de Project Gutenberg.
- Idempotente: un EPUB sin restos de Gutenberg (RESTO) no se reescribe, solo se revisa. Así una
  traducción o edición propia que cita Gutenberg como fuente (dc:source, nota.xhtml) conserva su
  fuente, su licencia y su identificador: correrlo sobre Fauntleroy le ponía «Dominio público» a
  una traducción CC BY-NC-SA (3-nov-2026). Falla si queda algún resto.

Va antes de portadas.py, exlibris.py y credito_portada.py en un libro nuevo; en uno ya armado
basta rehacer el PDF con epub_a_pdf.py. recibir_entrega.py lo corre solo en la vía A.
"""
import html
import re
import sys
import zipfile
from pathlib import Path

COLOFON = "fenix-colofon.xhtml"
MARCA = re.compile(r"gutenberg", re.I)
# Lo que deja Gutenberg en sus EPUB. Citarlo como fuente en la nota de una traducción propia
# («Se tradujo desde el texto de Project Gutenberg») no cae acá. revisar_libros.py y
# agregar_libro.py usan esta misma definición.
RESTO = re.compile(r"Project Gutenberg(?:™|-tm)? (?:e-?Book|E-?text|License|Literary Archive)|GUTENBERG™"
                   r"|<(?:header|footer)\b[^>]*id=\"pg-(?:header|footer)\"|by Project Gutenberg|www\.gutenberg\.org/\d|gutenberg\.org/ebooks", re.I)
CABEZA = re.compile(r'<header\b[^>]*id="pg-header".*?</header>', re.S)
PIE = re.compile(r'<footer\b[^>]*id="pg-footer".*?</footer>', re.S)
# Los EPUB hechos desde RST (Docutils) no traen <footer>: cierran con un <p id="pg-end-line"> o un
# <div id="pg-end-separator"> «*** END OF THIS PROJECT GUTENBERG EBOOK ***» (The Tory Lover, 11-dic-2026).
FIN = re.compile(r'<(p|div)\b[^>]*id="pg-end-(?:line|separator)"(?:(?!</\1>).)*?</\1>', re.S)
# Avisos sueltos en el texto (5-dic-2026): el cuadro «improved edition... ebook #N» (Lorna Doone)
# y la línea «The Project Gutenberg eBook of X, by Y» en un div o p (Chesterton); también con coma,
# «The Project Gutenberg eBook, X, by Y» (Darío, Concha Espina, 10-dic-2026).
AVISO = re.compile(r'<table\b(?:(?!</table>).)*?gutenberg\.org/ebooks(?:(?!</table>).)*?</table>'
                   r'|<(div|p)\b[^>]*>\s*The Project Gutenberg eBook(?: of|,)(?:(?!</\1>).)*?</\1>', re.S | re.I)
CORREO = re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")
_C = CORREO.pattern
SIN_CORREO = [
    re.compile(r"\s*\((?:my )?e-?mail(?: address)?(?: is)?:?\s*" + _C + r"\)", re.I),  # (my e-mail address is x)
    re.compile(r",?\s*e-?mail(?: address)?:?\s*" + _C, re.I),                         # David Price, email x
    re.compile(r"\s*(?:&lt;|<|\()\s*(?:mailto:)?" + _C + r"\s*(?:&gt;|>|\))"),         # Jones <x>, Bookworm (x)
]


# El texto alternativo de las láminas de Gutenberg, «[Illustration]», salía como «resto de formato a la
# vista» y los lectores de pantalla leían los corchetes (lote del correo, 26-dic-2026). Se conserva la
# palabra y la imagen; solo se van los corchetes.
# La nota del transcriptor con caja gris (class="tn background") daba dos páginas del PDF con otro
# color de fondo (Emily of New Moon, 26-dic-2026): se le quita el fondo, el texto queda igual.
CAJA_NOTA = re.compile(r'(\bclass="tn) background(")')
ALT = re.compile(r'(\balt=")\[(Illustration|Ilustración)\](")')
# Nota al pie que solo nombra a Project Gutenberg («Reprinted Pieces was released as a separate eText
# by Project Gutenberg...», Hard Times): sale la nota, su llamada y, si era la única, el encabezado.
NOTA_PG = re.compile(r'<p>\s*<a id="(footnote\w+)"/>(?:(?!</p>).)*?separate e-?Text by Project\s+Gutenberg(?:(?!</p>).)*?</p>\s*', re.S)
ENCABEZADO_NOTAS = re.compile(r'<h2 id="([^"]+)">\s*FOOTNOTES\s*</h2>(?!\s*<p>\s*<a id="footnote)\s*')


def quitar_nota_gutenberg(archivos: dict) -> bool:
    cambio = False
    for n in list(archivos):
        if not n.endswith((".xhtml", ".html", ".htm")):
            continue
        t = archivos[n].decode("utf-8")
        ids = NOTA_PG.findall(t)
        if not ids:
            continue
        cambio = True
        t = NOTA_PG.sub("", t)
        anclas = ENCABEZADO_NOTAS.findall(t)
        archivos[n] = ENCABEZADO_NOTAS.sub("", t).encode("utf-8")
        hoja = n.rsplit("/", 1)[-1]
        for otro in list(archivos):
            if not otro.endswith((".xhtml", ".html", ".htm", ".ncx")):
                continue
            x = archivos[otro].decode("utf-8")
            for i in ids:
                x = re.sub(rf'\s*<a\b[^>]*href="[^"]*#{i}"[^>]*>\[[^<\]]*\]</a>', "", x)
            for a in anclas:
                h = re.escape(f"{hoja}#{a}")
                x = re.sub(rf'\s*<li>\s*<a href="{h}"[^>]*>[^<]*</a>\s*</li>', "", x)
                x = re.sub(rf'\s*<navPoint\b[^>]*>\s*<navLabel>\s*<text>[^<]*</text>\s*</navLabel>\s*'
                           rf'<content src="{h}"/>\s*</navPoint>', "", x)
            archivos[otro] = x.encode("utf-8")
    return cambio


def sin_correos(t: str) -> str:
    for rx in SIN_CORREO:
        t = rx.sub("", t)
    return t


TEXTO = {"es":("Colofón", "Transcripción digital hecha por voluntarios: {}.", "Texto de dominio público."),
         "en": ("Colophon", "Digital transcription by volunteers: {}.", "Public domain text.")}
ANONIMOS = {"es": "voluntarios anónimos", "en": "anonymous volunteers"}


def creditos(cabeza: str, idioma: str) -> str:
    """Los «Credits» del encabezado, sin Gutenberg ni la nota de los escaneos."""
    m = re.search(r"<strong>Credits</strong>:(.*?)</p>", cabeza, re.S)
    if not m:
        return ANONIMOS[idioma]
    c = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", m.group(1)))).strip()
    c = re.sub(r"\s*\((?:This|These) (?:file|book|e?text)[^)]*\)\.?", "", c, flags=re.I)
    c = re.sub(r"^(?:Produced by|This etext was proofread by)\s+", "", c, flags=re.I)
    c = re.sub(r"\s+and compared against a separate copy scanned by\s+", " and ", c, flags=re.I)
    c = re.sub(r"(?:the )?Online Distributed Proofreading Team(?: at)?(?: https?://www\.pgdp\.net)?",
               "Distributed Proofreaders (pgdp.net)", c, flags=re.I)
    c = re.sub(r"\s*an anonymous Project Gutenberg volunteer", " an anonymous volunteer", c, flags=re.I)
    c = re.sub(r"(?<=[^.])\s+(Revised by|HTML version by)", r". \1", c).strip(" .")
    if idioma == "es":
        c = re.sub(r",? and an anonymous volunteer|^an anonymous volunteer", "un voluntario anónimo", c)
        c = re.sub(r"^An Anonymous Volunteer,? and ", "un voluntario anónimo y ", c)
        c = re.sub(r",? and ", " y ", c)
        c = re.sub(r"\.? Revised by ", "; revisión de ", c)
        c = re.sub(r"\.? HTML version by ", "; versión HTML de ", c)
    if not c or c == "-" or MARCA.search(c):
        return ANONIMOS[idioma]
    return c


def pagina_colofon(texto: str, idioma: str) -> str:
    titulo, _, dominio = TEXTO[idioma]
    return ('<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n'
            f'<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" '
            f'xml:lang="{idioma}" lang="{idioma}"><head><meta charset="utf-8"/><title>{titulo}</title></head>'
            '<body epub:type="backmatter"><section epub:type="colophon" style="margin-top:60%;text-align:center">'
            f'<p style="font-size:0.8em;text-indent:0;text-align:center">{html.escape(texto)}</p>'
            f'<p style="font-size:0.8em;text-indent:0;text-align:center">{dominio}</p>'
            '</section></body></html>\n')


def vacio(t: str) -> bool:
    cuerpo = t[t.find("<body"):]
    return not re.sub(r"<[^>]+>|\s", "", cuerpo) and "<img" not in cuerpo and "<svg" not in cuerpo


# EPUB hecho desde un .txt de Gutenberg: los capítulos vienen como párrafos («Libro Primero: Capítulo I:
# En que cuenta quién es el Buscón.») y, quitada la licencia, el índice queda vacío y el PDF sin
# marcadores (Buscón, 11-dic-2026). Esos párrafos pasan a <h2> y llenan el índice.
CAPITULO = re.compile(r'<p\b([^>]*)>\s*((?:(?:Libro|Parte|Tratado)\s+\w+\s*[:.]\s*)?'
                      r'(?:Cap[ií]tulo|CAP[IÍ]TULO|Chapter|CHAPTER)\s+[IVXLC\d]+\b(?:(?!</p>).){0,300}?)</p>', re.S)
# Desde RST: el número romano solo en un párrafo centrado y el título en el siguiente
# (<p class="center pfirst"><span class="bold large">II</span></p><p class="center pnext">...THE PARTING
# FEAST...</p>; The Tory Lover, 11-dic-2026). Van juntos a un <h2> con salto de línea.
ROMANO = re.compile(r'<p\b[^>]*class="center[^"]*"[^>]*>\s*(?:<span[^>]*>)?\s*([IVXLC]+)\.?\s*(?:</span>)?\s*</p>'
                    r'(?:\s*<p\b[^>]*class="center[^"]*"[^>]*>\s*(?:<span[^>]*>)?([^<]{2,120}?)(?:</span>)?\s*</p>)?', re.S)


def titular_capitulos(archivos: dict, opf: str, base: str) -> None:
    navs = [n for n in archivos if n.endswith(("toc.xhtml", "nav.xhtml"))]
    ncxs = [n for n in archivos if n.endswith(".ncx")]
    if any(re.search(r"<li\b", archivos[n].decode("utf-8")) for n in navs):
        return
    entradas = []
    for iid in re.findall(r'<itemref\b[^>]*idref="([^"]+)"', opf):
        item = re.search(rf'<item\b[^>]*id="{re.escape(iid)}"[^>]*/>', opf)
        href = item and re.search(r'href="([^"]+)"', item.group(0)).group(1)
        n = base + href if href else None
        if n not in archivos or not n.endswith((".xhtml", ".html", ".htm")):
            continue
        t = archivos[n].decode("utf-8")

        def a_titulo(m):
            k = len(entradas) + 1
            texto = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", m.group(2))).strip()
            entradas.append((f"{href}#fenix-cap-{k}", html.unescape(texto)))
            return f'<h2 id="fenix-cap-{k}">{m.group(2).strip()}</h2>'
        def a_titulo_romano(m):
            k = len(entradas) + 1
            num, tit = m.group(1), (m.group(2) or "").strip()
            entradas.append((f"{href}#fenix-cap-{k}", html.unescape(f"{num}. {tit}" if tit else num)))
            return f'<h2 id="fenix-cap-{k}">{num}' + (f"<br/>{tit}" if tit else "") + "</h2>"
        t2 = CAPITULO.sub(a_titulo, t)
        if t2 == t:
            t2 = ROMANO.sub(a_titulo_romano, t)
        if t2 != t:
            archivos[n] = t2.encode("utf-8")
    if len(entradas) < 2:
        return
    for n in navs:
        li = "".join(f'\n        <li><a href="{h}">{html.escape(x)}</a></li>' for h, x in entradas)
        t = re.sub(r"(<nav\b[^>]*epub:type=\"toc\"[^>]*>\s*<ol>).*?(\s*</ol>)", lambda m: m.group(1) + li + m.group(2),
                   archivos[n].decode("utf-8"), count=1, flags=re.S)
        archivos[n] = t.encode("utf-8")
    for n in ncxs:
        np = "".join(f'\n    <navPoint id="np-{k}" playOrder="{k}"><navLabel><text>{html.escape(x)}</text></navLabel>'
                     f'<content src="{h}"/></navPoint>' for k, (h, x) in enumerate(entradas, 1))
        t = re.sub(r"(<navMap>).*?(\s*</navMap>)", lambda m: m.group(1) + np + m.group(2),
                   archivos[n].decode("utf-8"), count=1, flags=re.S)
        archivos[n] = t.encode("utf-8")


def limpiar(epub: Path) -> list:
    """Limpia el EPUB en su lugar. Devuelve las menciones que quedan (vacío = limpio)."""
    with zipfile.ZipFile(epub) as z:
        archivos = {i.filename: z.read(i.filename) for i in z.infolist()}
    correos = False
    for n in list(archivos):
        if n.endswith((".xhtml", ".html", ".htm", ".opf", ".ncx")):
            t = archivos[n].decode("utf-8")
            if CORREO.search(t):
                t = sin_correos(t)
                archivos[n] = t.encode("utf-8")
                correos = True
            if ALT.search(t):
                archivos[n] = ALT.sub(r"\1\2\3", t).encode("utf-8")
                correos = True
            if CAJA_NOTA.search(t := archivos[n].decode("utf-8")):
                archivos[n] = CAJA_NOTA.sub(r"\1\2", t).encode("utf-8")
                correos = True
    correos = quitar_nota_gutenberg(archivos) or correos
    if not tiene_restos(archivos):
        if correos:
            escribir(epub, archivos)
        return menciones(epub)
    opf_ruta = re.search(r'full-path="([^"]+)"', archivos["META-INF/container.xml"].decode("utf-8")).group(1)
    base = opf_ruta.rsplit("/", 1)[0] + "/" if "/" in opf_ruta else ""
    opf = archivos[opf_ruta].decode("utf-8")
    lang = re.search(r"<dc:language[^>]*>\s*([a-z]{2})", opf)
    idioma = "en" if lang and lang.group(1) == "en" else "es"
    dc_titulo = re.search(r"<dc:title[^>]*>([^<]*)</dc:title>", opf)
    titulo = dc_titulo.group(1) if dc_titulo else epub.stem

    cabeza, borrados = "", []
    for n in list(archivos):
        if not n.endswith((".xhtml", ".html", ".htm")):
            continue
        t = archivos[n].decode("utf-8")
        if not MARCA.search(t):
            continue
        m = CABEZA.search(t)
        if m:
            cabeza = m.group(0)
        t = FIN.sub("", AVISO.sub("", PIE.sub("", CABEZA.sub("", t))))
        t = re.sub(r'\s*<meta name="generator"[^>]*/>', "", t)
        t = re.sub(r'\s*<meta name="PG\.[^"]*"[^>]*/>', "", t)
        t = re.sub(r'\s*<link [^>]*type="image/x-cover"[^>]*/>', "", t)
        # Ebookmaker titula cada archivo «The Project Gutenberg eBook of...» o con la licencia.
        t = re.sub(r"<title>[^<]*gutenberg[^<]*</title>", f"<title>{titulo}</title>", t, flags=re.I)
        if vacio(t):
            borrados.append(n[len(base):])
            del archivos[n]
        else:
            archivos[n] = t.encode("utf-8")

    for href in borrados:
        item = re.search(rf'<item\b[^>]*href="{re.escape(href)}"[^>]*/>', opf)
        if item:
            iid = re.search(r'id="([^"]+)"', item.group(0)).group(1)
            opf = opf.replace(item.group(0), "")
            opf = re.sub(rf'\s*<itemref\b[^>]*idref="{re.escape(iid)}"[^>]*/>', "", opf)
    uid = f"urn:fenix:{epub.stem}"
    opf = re.sub(r'(<dc:identifier[^>]*>)[^<]*gutenberg[^<]*(</dc:identifier>)', rf"\g<1>{uid}\g<2>", opf, flags=re.I)
    opf = re.sub(r'\s*<dc:source>[^<]*gutenberg[^<]*</dc:source>', "", opf, flags=re.I)
    opf = re.sub(r'\s*<dc:publisher>[^<]*gutenberg[^<]*</dc:publisher>', "", opf, flags=re.I)
    opf = re.sub(r'(<dc:rights>)[^<]*(</dc:rights>)',
                 rf"\g<1>{'Public domain' if idioma == 'en' else 'Dominio público'}\g<2>", opf)
    opf = re.sub(r'\s*<meta[^>]*name="generator"[^>]*/>', "", opf)
    opf = re.sub(r'\s*<!--[^>]*-->', "", opf)

    # Índices: entradas que llevan a lo borrado o al encabezado y pie de Gutenberg.
    for n in list(archivos):
        if not n.endswith(("toc.xhtml", ".ncx", "nav.xhtml")):
            continue
        t = archivos[n].decode("utf-8")
        malos = "|".join([re.escape(h) for h in borrados] + [r'[^"]*#pg-(?:header|footer)[^"]*'])
        t = re.sub(rf'\s*<li>\s*<a href="(?:{malos})"[^>]*>.*?</a>\s*</li>', "", t, flags=re.S)
        t = re.sub(rf'\s*<navPoint\b[^>]*>\s*<navLabel>\s*<text>[^<]*</text>\s*</navLabel>\s*'
                   rf'<content src="(?:{malos})"/>\s*</navPoint>', "", t, flags=re.S)
        t = re.sub(r'\s*<pageTarget\b(?:(?!</pageTarget>).)*?src="(?:' + malos + r')".*?</pageTarget>', "", t, flags=re.S)
        t = re.sub(r'(<meta name="dtb:uid" content=")[^"]*(")', rf"\g<1>{uid}\g<2>", t)
        t = re.sub(r'\s*<meta name="dtb:generator"[^>]*/>', "", t)
        archivos[n] = t.encode("utf-8")

    titular_capitulos(archivos, opf, base)

    if cabeza and COLOFON not in opf:
        titulo, frase, _ = TEXTO[idioma]
        archivos[base + COLOFON] = pagina_colofon(frase.format(creditos(cabeza, idioma)), idioma).encode("utf-8")
        opf = opf.replace("</manifest>", f'<item href="{COLOFON}" id="fenix-colofon" '
                          'media-type="application/xhtml+xml"/>\n  </manifest>', 1)
        opf = opf.replace("</spine>", '  <itemref idref="fenix-colofon"/>\n  </spine>', 1)
    archivos[opf_ruta] = opf.encode("utf-8")
    escribir(epub, archivos)
    return menciones(epub)


def escribir(epub: Path, archivos: dict) -> None:
    with zipfile.ZipFile(epub, "w") as z:
        z.writestr(zipfile.ZipInfo("mimetype"), archivos.pop("mimetype"), compress_type=zipfile.ZIP_STORED)
        for n, d in archivos.items():
            z.writestr(n, d, compress_type=zipfile.ZIP_DEFLATED)


def es_nota(n: str) -> bool:
    """La nota de la edición (nota.xhtml) es de Fénix y cita la fuente («Project Gutenberg eBook 9845»,
    «transcribed by Project Gutenberg»): citarla como fuente no es un resto (5-dic-2026, 10 libros)."""
    return n.rsplit("/", 1)[-1] == "nota.xhtml"


def tiene_restos(archivos: dict) -> bool:
    return any(n.endswith((".xhtml", ".html", ".htm", ".opf", ".ncx")) and not es_nota(n)
               and RESTO.search(d.decode("utf-8", "ignore")) for n, d in archivos.items())


def menciones(epub: Path) -> list:
    """[(archivo, contexto)] de cada resto de Gutenberg que queda en el texto o los metadatos."""
    out = []
    with zipfile.ZipFile(epub) as z:
        for n in z.namelist():
            if n.endswith((".xhtml", ".html", ".htm", ".opf", ".ncx")) and not es_nota(n):
                t = z.read(n).decode("utf-8", "ignore")
                for m in RESTO.finditer(t):
                    out.append((n, re.sub(r"\s+", " ", t[max(0, m.start() - 60):m.end() + 40])))
            if n.endswith((".xhtml", ".html", ".htm", ".opf", ".ncx")):
                t = z.read(n).decode("utf-8", "ignore")
                for m in CORREO.finditer(t):
                    out.append((n, "correo " + re.sub(r"\s+", " ", t[max(0, m.start() - 60):m.end() + 20])))
    return out


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    malos = 0
    for a in sys.argv[1:]:
        ruta = Path(a).resolve()
        quedan = limpiar(ruta)
        print(f"{ruta.name}: " + ("limpio" if not quedan else f"quedan {len(quedan)} menciones"))
        for n, c in quedan[:5]:
            print(f"    {n}: ...{c}...")
        malos += bool(quedan)
    sys.exit(1 if malos else 0)


if __name__ == "__main__":
    main()
