# -*- coding: utf-8 -*-
"""Arma un EPUB 3 desde la traducción en Markdown de la Editorial (carpeta editorial/<id>/).

    python herramientas/md_a_epub.py editorial/<id> libros/<archivo>.epub --titulo "..." --autor "..."

- Lee, en orden de nombre, los .md de la carpeta (menos nota.md). Cada `## ` abre un capítulo; el
  texto de un archivo sin encabezado sigue el capítulo anterior (tramos de un mismo capítulo).
  `### ` es un subtítulo dentro del capítulo y `#### `, uno de tercer nivel.
- `## Infierno {parte}`: página de parte, con el título solo; los capítulos que siguen, hasta la próxima
  parte, quedan dentro de ella en el índice (La divina comedia).
- nota.md (si existe) va como «Nota de esta edición», después del índice. El índice lo arma
  indice.py, con diseño de libro.
- Notas `[^n]` (o `[^ed1]`, del editor) con su `[^n]: texto` al final del tramo: se renumeran por
  capítulo y van al pie
  del capítulo. Párrafo en cursiva justo después del título: sumario del capítulo.
- Líneas que empiezan con `> `: cita en bloque; una línea `>` sola separa sus párrafos. La fuente
  de la cita (autor, salmo) va como nota al pie al final de la cita, no como párrafo aparte.
- Marcadores `libro.capítulo.párrafo` en su propia línea (Confesiones): el cambio de capítulo
  pone su número romano como subtítulo; el marcador no se imprime.
- `![pie](dibujos/x.png)` en su propio párrafo: imagen centrada (ruta relativa a la carpeta), con
  el pie debajo si lo trae (los dibujos de El principito). `{width=N%}` pegado detrás fija su ancho
  como % de la caja de texto, para que guarde la proporción con el texto que tiene en el original.
- `{v12}` delante de una palabra: número de versículo (Nuevo Testamento de Straubinger, 31-dic-2026), en
  negrita chica, para que no se confunda con la llamada de una nota, que va en volado.
- dedicatoria.png (si existe): dedicatoria manuscrita en página propia, después de la portadilla y
  fuera del índice. Tinta sobre fondo transparente (De la Eucaristía a la Trinidad: la del abuelo).
- Después: herramientas/portadas.py <id> ... --epub para la portada, herramientas/exlibris.py y
  herramientas/epub_a_pdf.py.
"""
import argparse
import html
import re
import uuid
import sys
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import indice  # noqa: E402
import palabras_repetidas  # noqa: E402

CSS = """@charset "utf-8";
body { font-family: Georgia, serif; line-height: 1.5; margin: 0 4%; }
h1, h2, h3, h4 { font-weight: normal; text-align: center; break-after: avoid; page-break-after: avoid;
  break-inside: avoid; page-break-inside: avoid; }
/* Título huérfano al pie de la página: Play Books y otros lectores con columnas ignoran break-after.
   El ::after reserva unas cuatro líneas dentro del título (que no se parte) y el margen negativo
   las devuelve; si no caben en la página, el título pasa a la siguiente con su texto, con
   cualquier tamaño de letra. */
h2::after, h3::after, h4::after { content: ""; display: block; height: 6em; margin-bottom: -6em; }
h1 { font-size: 1.6em; margin: 2.5em 0 0.6em; }
h2 { font-size: 1.3em; margin: 2em 0 0.4em; letter-spacing: 0.04em; }
/* Subtítulos en negrita: en redonda se confundían con el texto (él, Ir con Jesús, 23-dic-2026). */
h3 { font-size: 1em; font-weight: bold; margin: 1.6em 0 0.6em; letter-spacing: 0.04em; }
h4 { font-size: 1em; font-weight: bold; font-style: italic; margin: 1.4em 0 0.5em; }
p { margin: 0; text-indent: 1.4em; text-align: justify; hyphens: auto; -webkit-hyphens: auto; }
h1 + p, h2 + p, h3 + p, h4 + p, p.subtitulo + p, p.separador + p, p.verso + p { text-indent: 0; }
p.subtitulo { text-align: center; text-indent: 0; font-style: italic; margin: 0 1em 2em; }
p.separador { text-align: center; text-indent: 0; margin: 1em 0; letter-spacing: 0.5em; }
/* Verso: nunca partido con guion (La Eneida, 25-dic-2026: quedaban sílabas sueltas, «lla-/ma»). */
p.verso { text-indent: 0; text-align: left; margin: 0.8em 0 0.8em 1em; hyphens: none; -webkit-hyphens: none; }
/* Verso largo (--verso-largo, Amores de viaje, 25-dic-2026): lo que dobla de línea va sangrado,
   para que no se confunda con el verso siguiente. */
p.verso-largo { text-indent: -1.4em; text-align: left; margin: 0 0 0 1.4em; hyphens: none; -webkit-hyphens: none; }
p.verso-fin { margin-bottom: 0.8em; }
h1 + p.verso-largo, h2 + p.verso-largo, h3 + p.verso-largo, p.separador + p.verso-largo { text-indent: -1.4em; }
/* Cita en bloque (`> ` en el Markdown): sangrada a ambos lados, sin comillas; la fuente va al pie. */
blockquote.cita { margin: 1em 1.6em; font-size: 0.95em; }
blockquote.cita p { text-indent: 0; margin: 0 0 0.4em; }
blockquote.cita + p { text-indent: 0; }
sup { font-size: 0.7em; line-height: 0; }
a.ref { text-decoration: none; }
b.vers { font-size: 0.72em; margin-right: 0.18em; }
aside.notas { margin-top: 2.5em; border-top: 1px solid #999; padding-top: 0.6em; font-size: 0.85em; }
aside.notas p { text-indent: 0; margin: 0 0 0.4em; }
.portadilla { text-align: center; margin-top: 18%; }
.portadilla p { text-align: center; text-indent: 0; hyphens: none; -webkit-hyphens: none; }
.portadilla .t1 { font-size: 1.7em; line-height: 1.3; margin-bottom: 0.4em; }
.portadilla .t2 { font-size: 1.1em; margin-bottom: 2.5em; }
.portadilla .t3 { font-style: italic; margin-bottom: 0.3em; }
.portadilla .t4 { margin-bottom: 2.5em; }
.nota p { text-indent: 0; margin: 0 0 0.9em; }
section.parte { padding-top: 30%; }
section.parte h2 { font-size: 1.8em; }
figure.dibujo { margin: 1.2em 0; text-align: center; break-inside: avoid; page-break-inside: avoid; }
figure.dibujo img { max-width: 80%; max-height: 60vh; }
/* Con {width=N%} el dibujo ocupa lo mismo que en la página del original, medido contra su caja de
   texto; object-fit evita que el tope de alto lo deforme. */
figure.dibujo img[style] { max-width: 100%; height: auto; max-height: 85vh; object-fit: contain; }
figure.dibujo figcaption { font-size: 0.85em; font-style: italic; margin-top: 0.3em; }
@media (prefers-color-scheme: dark) { figure.dibujo img { background: #fff; padding: 0.4em; } }
section.dedicatoria { padding-top: 25%; }
figure.dibujo + p { text-indent: 0; }
"""
ROMANOS = [(1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"), (50, "L"),
           (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]


def romano(n):
    s = ""
    for v, r in ROMANOS:
        while n >= v:
            s, n = s + r, n - v
    return s


def enlinea(t):
    t = html.escape(t, quote=False)
    t = t.replace(r"\*", "&#42;")
    # `[texto](url)` -> enlace (Sada, 2-dic-2026: la nota 11 salía con el markdown en bruto). La URL admite
    # un nivel de paréntesis; `*` va codificado para que la cursiva no la toque.
    t = re.sub(r"(?<!\\)\[([^\]]+)\]\((https?://(?:[^\s()]|\([^\s()]*\))+)\)",
               lambda m: '<a href="%s">%s</a>' % (m.group(2).replace("*", "%2A").replace('"', "&quot;"), m.group(1)), t)
    t = re.sub(r"\\([*_\[\]])", r"\1", t)
    # `***x***` junto: por separado salía `<strong><em>x</strong></em>`, XML mal formado (24-dic-2026).
    t = re.sub(r"\*\*\*(?!\s)(.+?)(?<!\s)\*\*\*", r"<strong><em>\1</em></strong>", t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<em>\1</em>", t)
    t = re.sub(r"\{v(\d+)\}\s*", r'<b class="vers">\1</b>', t)
    return t


def pagina(titulo, cuerpo, tipo="bodymatter"):
    return ('<?xml version="1.0" encoding="utf-8"?>\n<!DOCTYPE html>\n'
            '<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" '
            'xml:lang="es" lang="es">\n<head><meta charset="utf-8"/>'
            f'<title>{html.escape(titulo)}</title><link rel="stylesheet" type="text/css" href="estilo.css"/>'
            f'</head>\n<body epub:type="{tipo}">\n{cuerpo}\n</body></html>\n')


def bloques(texto):
    """Separa párrafos, quitando cercos de código (se tratan como verso)."""
    texto = texto.replace("\r\n", "\n")
    texto = re.sub(r"(?ms)^```[^\n]*\n(.*?)^```\s*$", lambda m: "\n\n" + m.group(1).strip() + "\n\n", texto)
    return [b.strip("\n") for b in re.split(r"\n\s*\n", texto) if b.strip()]


VERSO_LARGO = False  # --verso-largo: cada verso, su párrafo con sangría francesa
VERSO_MAX = 150  # una línea más larga que esto no es un verso


def es_prosa(lineas) -> bool:
    """Bloque de varias líneas que son párrafos pegados: alguna pasa de VERSO_MAX y todas cierran
    oración (sin la llamada ni la cursiva del final). Un poema mal cortado no cierra cada línea."""
    if max(len(l) for l in lineas) <= VERSO_MAX:
        return False
    fin = lambda l: re.sub(r"(\s*\[\^[\w-]+\]|[*_\s])+$", "", l)[-1:]
    return all(fin(l) in tuple(".?!:;»”…)]") for l in lineas if l.strip())


class Capitulo:
    def __init__(self, titulo):
        self.parte = titulo.endswith("{parte}")
        self.titulo = titulo.removesuffix("{parte}").strip()
        self.html = []
        self.notas = {}   # número original -> texto
        self.orden = []   # números originales en orden de llamada
        self.cap_actual = None


VERSO_NOTA = "\x02"  # salto de verso dentro de una nota; pasa a <br/> al escribirla


def texto_nota(t: str) -> str:
    """Texto de una nota en una línea, salvo los versos que trae: cuatro o más líneas seguidas,
    cortas (hasta 50 caracteres) y casi todas con mayúscula inicial, quedan con su salto. Antes se
    unían en prosa y cada verso salía como «mayúscula a media oración» (Horacio, *Arte poética*,
    lote 21-dic-2026: la décima de Iriarte en una nota)."""
    salida = []
    for parrafo in re.split(r"\n\s*\n", t):
        ls = [l.strip() for l in parrafo.split("\n") if l.strip()]
        verso = (len(ls) >= 4 and max(len(l) for l in ls[1:]) <= 50
                 and sum(bool(re.match(r"[«¡¿\"“(]?[A-ZÁÉÍÓÚÑ]", l)) for l in ls[1:]) >= 0.7 * (len(ls) - 1))
        if verso:
            salida.append(" ".join(ls[0].split()) + VERSO_NOTA + VERSO_NOTA.join(ls[1:])
                          if len(ls[0]) > 50 else VERSO_NOTA.join(ls))
        else:
            salida.append(" ".join(parrafo.split()))
    # Los versos van en líneas propias también respecto de la prosa que los rodea.
    t = ""
    for s in (s for s in salida if s):
        t += ("" if not t else VERSO_NOTA if VERSO_NOTA in s or VERSO_NOTA in t[-200:] else " ") + s
    return t


def leer(carpeta: Path, imagenes: dict = None):
    """imagenes: si viene, se llena con nombre en el EPUB -> ruta del archivo."""
    imagenes = {} if imagenes is None else imagenes
    caps = []
    for md in sorted(carpeta.glob("*.md")):
        if md.name == "nota.md":
            continue
        txt = md.read_text(encoding="utf-8")
        # Etiquetas por archivo: dos tramos de un mismo capítulo pueden repetir `[^edl1]` (Marmion,
        # 15-nov-2026) y la segunda pisaba a la primera. Solo se renombran las que se definen acá.
        for et in set(re.findall(r"(?m)^\[\^([\w-]+)\]:", txt)):
            txt = txt.replace(f"[^{et}]", f"[^{re.sub(r'\W', '_', md.stem)}_{et}]")
        defs = {}
        # Una definición sigue hasta la próxima o el fin del archivo (una nota puede tener varios
        # párrafos), salvo que antes venga un título o un párrafo con llamadas a notas: eso es texto
        # del libro, y la definición termina en el párrafo anterior sin sangría. Una definición a
        # media página se llevaba el resto del capítulo (Bergson, La risa) o el capítulo siguiente
        # (Guimerá, Tierra baja; lote 21-dic-2026).
        spans = []
        for m in re.finditer(r"(?ms)^\[\^([\w-]+)\]:[ \t]*(.*?)(?=^\[\^[\w-]+\]:|\Z)", txt):
            cuerpo, fin = m.group(2), m.end()
            cortes = list(re.finditer(r"\n[ \t]*\n(?=[^ \t\n])", cuerpo))
            if cortes and re.search(r"(?m)^#|\[\^[\w-]+\](?!:)", cuerpo[cortes[0].end():]):
                cuerpo, fin = cuerpo[:cortes[0].start()], m.start(2) + cortes[0].start()
            defs[m.group(1)] = texto_nota(cuerpo)
            spans.append((m.start(), fin))
        for a, b in reversed(spans):
            txt = txt[:a] + txt[b:]
        recien_titulo = False
        for b in bloques(txt):
            if b.startswith("## "):
                caps.append(Capitulo(b[3:].strip()))
                recien_titulo = True
                continue
            if not caps:
                caps.append(Capitulo(""))
            c = caps[-1]
            c.notas.update(defs)
            def llamada(m):
                n = m.group(1)
                # Una nota llamada dos veces lleva número nuevo y se repite entera: con el mismo, la llamada 3
                # salía después de la 4 y sin su nota al pie de esa página (él, Ir con Jesús, 30-dic-2026).
                c.orden.append(n)
                k = len(c.orden)
                return f'<a class="ref" epub:type="noteref" href="#n{k}" id="r{k}"><sup>{k}</sup></a>'
            if b.startswith("### "):  # subtítulo dentro del capítulo (Preparación para la muerte: «Punto I»)
                c.html.append(f"<h3>{re.sub(r'\s*\[\^([\w-]+)\]', llamada, enlinea(b[4:].strip()))}</h3>")
                recien_titulo = False
                continue
            if b.startswith("#### "):  # tercer nivel (De la Eucaristía a la Trinidad: «1. Nuestro modelo»)
                c.html.append(f"<h4>{re.sub(r'\s*\[\^([\w-]+)\]', llamada, enlinea(b[5:].strip()))}</h4>")
                recien_titulo = False
                continue
            img = re.fullmatch(r"!\[([^\]]*)\]\(([^)]+)\)(?:\{width=(\d+)%\})?", b.strip())
            if img:
                ruta = carpeta / img.group(2)
                if not ruta.exists():
                    raise SystemExit(f"falta la imagen {ruta}")
                imagenes[ruta.name] = ruta
                pie = f"<figcaption>{enlinea(img.group(1))}</figcaption>" if img.group(1) else ""
                ancho = f' style="width: {img.group(3)}%"' if img.group(3) else ""
                c.html.append(f'<figure class="dibujo"><img src="img/{ruta.name}"{ancho} '
                              f'alt="{html.escape(img.group(1) or "Dibujo")}"/>{pie}</figure>')
                recien_titulo = False
                continue
            if re.fullmatch(r"\d+\.\d+\.\d+", b.strip()):
                _, cap, _ = b.strip().split(".")
                if cap != c.cap_actual:
                    c.cap_actual = cap
                    c.html.append(f"<h3>{romano(int(cap))}</h3>")
                continue
            # El marcador del texto latino a veces corta una oración: ese trozo sigue el párrafo anterior.
            unir = (bool(c.html) and c.html[-1].startswith("<p>") and "\n" not in b
                    and re.match(r"[a-záéíóúñ]", b) is not None
                    and re.search(r"[.?!:;»”…)]\s*(<[^>]+>)*</p>$", c.html[-1]) is None)
            if re.fullmatch(r"[\\*\s]+", b) or re.fullmatch(r"[-_*]{3,}", b.strip()):
                c.html.append('<p class="separador">* * *</p>')
                continue
            lineas = b.split("\n")
            if all(l.startswith(">") for l in lineas):
                # Cita en bloque: una línea `>` sola separa párrafos; las demás seguidas son versos.
                partes = [[]]
                for l in lineas:
                    if l[1:].strip():
                        partes[-1].append(enlinea(l[1:].strip()))
                    elif partes[-1]:
                        partes.append([])
                ps = [re.sub(r"\s*\[\^([\w-]+)\]", llamada, "<br/>".join(p)) for p in partes if p]
                c.html.append('<blockquote class="cita">' + "".join(f"<p>{p}</p>" for p in ps) + "</blockquote>")
                recien_titulo = False
                continue
            cuerpo = "<br/>".join(enlinea(l.strip()) for l in lineas)
            # La llamada va pegada a la palabra: un espacio antes («criatura ¹») la deja suelta y
            # puede quedar sola al comienzo de la línea siguiente.
            cuerpo = re.sub(r"\s*\[\^([\w-]+)\]", llamada, cuerpo)
            if recien_titulo and re.fullmatch(r"\*[^*].*\*", b.strip()):
                # El sumario también puede traer llamadas (la traducción de un latín).
                sumario = re.sub(r"\s*\[\^([\w-]+)\]", llamada, enlinea(b.strip()[1:-1]))
                c.html.append(f'<p class="subtitulo">{sumario}</p>')
            elif VERSO_LARGO:
                vs = cuerpo.split("<br/>")
                for k, v in enumerate(vs):
                    fin = " verso-fin" if k == len(vs) - 1 else ""
                    c.html.append(f'<p class="verso-largo{fin}">{v}</p>')
            elif len(lineas) > 1 and es_prosa(lineas):
                # Dos párrafos de prosa sin línea en blanco entre ellos no son verso: salían
                # sangrados y en columna angosta (él, Trabajar para la eternidad, 3-dic-2026).
                for l in lineas:
                    c.html.append(f"<p>{re.sub(r'\s*\[\^([\w-]+)\]', llamada, enlinea(l.strip()))}</p>")
            elif len(lineas) > 1:
                c.html.append(f'<p class="verso">{cuerpo}</p>')
            elif unir:
                c.html[-1] = c.html[-1][:-4] + " " + cuerpo + "</p>"
            else:
                c.html.append(f"<p>{cuerpo}</p>")
            recien_titulo = False
    return caps


ETIQUETAS = {
    "es": {"nota": "Nota de esta edición", "indice": "Índice", "cuidado": "Edición al cuidado de {}", "tomo": "tomo",
           "traduccion": "traducción", "edicion": "edición"},
    "en": {"nota": "Note on this edition", "indice": "Contents", "cuidado": "Edited by {}", "tomo": "volume",
           "traduccion": "translation", "edicion": "editor"},
}


def opf_viejo(salida: Path) -> dict:
    """Metadatos del EPUB que se va a reemplazar: fuente, derechos y serie (colección y tomo).
    Rearmar un libro borraba la serie que se le había puesto (tomo 2 de medita.cc, 28-nov-2026)."""
    if not salida.exists():
        return {}
    try:
        with zipfile.ZipFile(salida) as z:
            t = z.read("OEBPS/content.opf").decode("utf-8")
    except (KeyError, zipfile.BadZipFile):
        return {}
    v = {}
    for clave, patron in (("original", r"<dc:source>(.*?)</dc:source>"),
                          ("derechos", r"<dc:rights>(.*?)</dc:rights>"),
                          ("serie", r'property="belongs-to-collection"[^>]*>(.*?)</meta>'),
                          ("tomo", r'property="group-position">(.*?)</meta>')):
        if (m := re.search(patron, t, re.S)) and m.group(1).strip():
            v[clave] = html.unescape(m.group(1).strip())
    return v


def armar(carpeta: Path, salida: Path, titulo: str, autor: str, subtitulo: str, original: str,
          idioma: str = "es", editor: str = "Tomás Alcalde", traduccion: bool = True,
          derechos: str = "Traducción de Proyecto Fénix, CC BY-NC-SA 4.0", serie: str = "", tomo: str = ""):
    """idioma: es o en (etiquetas y metadatos). editor: quien queda a cargo de la edición.
    traduccion: False si se editó una traducción ajena de dominio público (no la firma Fénix).
    serie y tomo: colección a la que pertenece el libro («Meditaciones de medita.cc», 2)."""
    et = ETIQUETAS[idioma]
    cuidado = et["cuidado"].format(editor)
    imagenes = {}
    caps = leer(carpeta, imagenes)
    archivos = {"mimetype": b"application/epub+zip",
                "META-INF/container.xml": ('<?xml version="1.0" encoding="utf-8"?>\n<container version="1.0" '
                                           'xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles>'
                                           '<rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>'
                                           '</rootfiles></container>\n').encode("utf-8"),
                "OEBPS/estilo.css": CSS.encode("utf-8")}
    spine, toc = [], []

    porta = (f'<section class="portadilla" epub:type="titlepage"><p class="t1">{html.escape(titulo)}</p>'
             f'<p class="t2">{html.escape(autor)}</p><p class="t3">{html.escape(subtitulo)}</p>'
             f'<p class="t4">{html.escape(cuidado)}</p>'
             f'<p>Proyecto Fénix{" · " + et["tomo"] + " " + html.escape(tomo) if tomo else ""}</p></section>')
    archivos["OEBPS/portadilla.xhtml"] = pagina(titulo, porta, "frontmatter").encode("utf-8")
    spine.append("portadilla")
    dedicatoria = carpeta / "dedicatoria.png"
    if dedicatoria.exists():
        imagenes[dedicatoria.name] = dedicatoria
        archivos["OEBPS/dedicatoria.xhtml"] = pagina(
            "Dedicatoria", '<section class="dedicatoria" epub:type="dedication"><figure class="dibujo">'
            '<img src="img/dedicatoria.png" style="width: 100%" alt="Dedicatoria manuscrita"/></figure>'
            "</section>", "frontmatter").encode("utf-8")
        spine.append("dedicatoria")
    spine.append("nav")

    nota = carpeta / "nota.md"
    if nota.exists():
        partes = [f"<p>{enlinea(b)}</p>" for b in bloques(nota.read_text(encoding="utf-8")) if not b.startswith("#")]
        archivos["OEBPS/nota.xhtml"] = pagina(et["nota"], '<section class="nota" epub:type="foreword">'
                                              f"<h1>{et['nota']}</h1>" + "".join(partes) + "</section>",
                                              "frontmatter").encode("utf-8")
        spine.append("nota")
        toc.append(("nota.xhtml", et["nota"]))

    antes, partes_toc = len(toc), []
    for i, c in enumerate(caps, 1):
        nombre = f"c{i:02d}"
        cuerpo = f"<section{' class=\"parte\"' if c.parte else ''}><h2>{enlinea(c.titulo)}</h2>\n" + "\n".join(c.html)
        if c.orden:
            # Nota sin cursivas: el lector de Android que muestra la nota al pie de cada página (por la
            # captura, ReadEra) borra el texto que
            # va dentro de <em> («San Agustín, .» en vez del título de la obra; Bernadot, 23-oct-2026).
            cuerpo += '\n<aside class="notas" epub:type="footnotes">' + "".join(
                f'<p id="n{k}" epub:type="footnote"><a href="#r{k}">{k}</a>. '
                f'{re.sub(r"</?em>", "", enlinea(c.notas.get(n, ""))).replace(VERSO_NOTA, "<br/>")}</p>'
                for k, n in enumerate(c.orden, 1)) + "</aside>"
            faltan = [n for n in c.orden if n not in c.notas]
            if faltan:
                print(f"AVISO {c.titulo}: notas sin texto {faltan}")
        cuerpo += "</section>"
        archivos[f"OEBPS/{nombre}.xhtml"] = pagina(re.sub(r"\*", "", c.titulo), cuerpo).encode("utf-8")
        spine.append(nombre)
        toc.append((f"{nombre}.xhtml", re.sub(r"\*", "", c.titulo)))
        partes_toc.append(c.parte)

    # Índice con diseño de libro (rótulo en versalitas, preliminares y finales aparte): indice.py
    entradas, dentro = [(h, t, []) for h, t in toc[:antes]], None
    for (h, t), parte in zip(toc[antes:], partes_toc):
        e = (h, t, [])
        (entradas if parte or dentro is None else dentro).append(e)
        dentro = e[2] if parte else dentro
    archivos["OEBPS/nav.xhtml"] = indice.nav_xhtml(entradas, idioma).encode("utf-8")
    archivos["OEBPS/indice.css"] = indice.CSS.encode("utf-8")
    uid = f"urn:uuid:{uuid.uuid5(uuid.NAMESPACE_URL, 'fenix/' + salida.stem)}"
    num = iter(range(1, len(toc) + 1))

    def punto(e):
        k = next(num)
        return (f'<navPoint id="p{k}" playOrder="{k}"><navLabel><text>{html.escape(e[1])}</text></navLabel>'
                f'<content src="{e[0]}"/>{"".join(map(punto, e[2]))}</navPoint>')
    puntos = "".join(map(punto, entradas))
    archivos["OEBPS/toc.ncx"] = ('<?xml version="1.0" encoding="utf-8"?>\n<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" '
                                 f'version="2005-1"><head><meta name="dtb:uid" content="{uid}"/></head>'
                                 f'<docTitle><text>{html.escape(titulo)}</text></docTitle><navMap>{puntos}</navMap></ncx>\n').encode("utf-8")
    items = ['<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
             '<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>',
             '<item id="css" href="estilo.css" media-type="text/css"/>',
             '<item id="indice-css" href="indice.css" media-type="text/css"/>']
    items += [f'<item id="{s}" href="{s}.xhtml" media-type="application/xhtml+xml"/>' for s in spine if s != "nav"]
    tipos = {".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".gif": "image/gif"}
    for i, (nombre, ruta) in enumerate(sorted(imagenes.items()), 1):
        archivos[f"OEBPS/img/{nombre}"] = ruta.read_bytes()
        items.append(f'<item id="img{i}" href="img/{nombre}" media-type="{tipos[ruta.suffix.lower()]}"/>')
    refs = "".join(f'<itemref idref="{s}"/>' for s in spine)
    opf = ('<?xml version="1.0" encoding="utf-8"?>\n<package xmlns="http://www.idpf.org/2007/opf" version="3.0" '
           f'unique-identifier="uid" xml:lang="{idioma}">\n  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">\n'
           f'    <dc:identifier id="uid">{uid}</dc:identifier>\n    <dc:title>{html.escape(titulo)}</dc:title>\n'
           f'    <dc:creator>{html.escape(autor)}</dc:creator>\n'
           + (f'    <dc:contributor>Proyecto Fénix ({et["traduccion"]})</dc:contributor>\n' if traduccion else '')
           + f'    <dc:contributor>{html.escape(editor)} ({et["edicion"]})</dc:contributor>\n    <dc:language>{idioma}</dc:language>\n'
           f'    <dc:publisher>Proyecto Fénix</dc:publisher>\n    <dc:source>{html.escape(original)}</dc:source>\n'
           f'    <dc:rights>{html.escape(derechos)}</dc:rights>\n'
           '    <meta property="dcterms:modified">2026-10-18T00:00:00Z</meta>\n'
           + (f'    <meta property="belongs-to-collection" id="serie">{html.escape(serie)}</meta>'
              '<meta refines="#serie" property="collection-type">series</meta>'
              + (f'<meta refines="#serie" property="group-position">{html.escape(tomo)}</meta>' if tomo else '')
              + '\n' if serie else '')
           + '  </metadata>\n'
           f'  <manifest>\n    {chr(10).join(items)}\n  </manifest>\n  <spine toc="ncx">{refs}</spine>\n</package>\n')
    archivos["OEBPS/content.opf"] = opf.encode("utf-8")

    # Una llamada o definición de nota que no se convirtió queda literal en el libro («Ti.[^ed-jaculatoria]»,
    # Sada, 26-nov-2026): se corta antes de escribir el EPUB.
    for n, d in archivos.items():
        if n.endswith((".xhtml", ".html")) and isinstance(d, (bytes, str)):
            t = d.decode("utf-8", "replace") if isinstance(d, bytes) else d
            if (i := t.find("[^")) >= 0:
                sys.exit(f"ERROR: nota sin convertir en {n}: «{t[max(0, i - 30):i + 40]}»")

    salida.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(salida, "w") as z:
        z.writestr(zipfile.ZipInfo("mimetype"), archivos.pop("mimetype"), compress_type=zipfile.ZIP_STORED)
        for n, d in archivos.items():
            z.writestr(n, d, compress_type=zipfile.ZIP_DEFLATED)
    palabras = sum(len(re.sub(r"<[^>]+>", " ", "".join(c.html)).split()) for c in caps)
    print(f"{salida}: {len(caps)} capítulos, {palabras} palabras")


if __name__ == "__main__":
    a = argparse.ArgumentParser()
    a.add_argument("carpeta", type=Path)
    a.add_argument("salida", type=Path)
    a.add_argument("--titulo", required=True)
    a.add_argument("--autor", required=True)
    a.add_argument("--subtitulo", default="Traducción de Proyecto Fénix")
    a.add_argument("--original", default=None, help="por defecto, el del EPUB que se reemplaza")
    a.add_argument("--idioma", choices=list(ETIQUETAS), default="es")
    a.add_argument("--editor", default="Tomás Alcalde")
    a.add_argument("--sin-traduccion", action="store_true", help="edición de una traducción ajena de dominio público")
    a.add_argument("--verso-largo", action="store_true", help="poema de versos largos: sangría francesa en el que dobla de línea")
    a.add_argument("--derechos", default=None, help="por defecto, los del EPUB que se reemplaza")
    a.add_argument("--serie", default=None, help="colección (p. ej. «Meditaciones de medita.cc»); "
                   "por defecto, la del EPUB que se reemplaza; «» la quita")
    a.add_argument("--tomo", default=None, help="número dentro de la serie; por defecto, el del EPUB que se reemplaza")
    o = a.parse_args()
    VERSO_LARGO = o.verso_largo
    viejo = opf_viejo(o.salida)
    o.original = o.original if o.original is not None else viejo.get("original", "")
    o.derechos = o.derechos if o.derechos is not None else viejo.get(
        "derechos", "Traducción de Proyecto Fénix, CC BY-NC-SA 4.0")
    o.serie = o.serie if o.serie is not None else viejo.get("serie", "")
    o.tomo = (o.tomo if o.tomo is not None else viejo.get("tomo", "")) if o.serie else ""
    # Una traduccion ajena nunca lleva la portadilla por defecto (Mujercitas, 9-nov-2026). Una obra
    # escrita en castellano si puede decir «Edición de Proyecto Fénix» (Barros Grez, 10-dic-2026).
    if o.sin_traduccion and "Traducción de Proyecto Fénix" in o.subtitulo:
        a.error("--sin-traduccion exige --subtitulo con el traductor real, p. ej. "
                "\"Traducción de <nombre>, <editorial>, <año>\" (el del content.opf viejo)")
    palabras_repetidas.exigir(o.carpeta)
    armar(o.carpeta, o.salida, o.titulo, o.autor, o.subtitulo, o.original, o.idioma, o.editor,
          not o.sin_traduccion, o.derechos, o.serie, o.tomo)
