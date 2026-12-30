# -*- coding: utf-8 -*-
"""Revisa los EPUB y PDF de libros/ antes de publicarlos: lo que antes se miraba a mano.

    python herramientas/revisar_libros.py libros/<archivo>.epub libros/<archivo>.pdf ...
    python herramientas/revisar_libros.py --desde origin/main   (los que cambiaron; lo usa sesion.py publicar)
    python herramientas/revisar_libros.py --todos               (informe de todo el catálogo)
    python herramientas/revisar_libros.py libros/<archivo>.epub --arreglar   (quita la cursiva de las notas)

De un libro que cambió se revisan sus dos formatos: si se rearmó el EPUB, el PDF tiene que
estar al día. Cada ERROR es un defecto que ya llegó publicado:

- PDF: portada, ex libris y cada imagen de página entera con la proporción de su imagen (2 %;
  MuPDF estiraba la envoltura SVG de la portada entre un 9 % y un 31 %, 24-oct-2026).
- PDF: el índice enlazado y los marcadores no apuntan todos a la página 1 (convert_to_pdf los
  dejaba en la portada, 23-oct-2026).
- PDF: el fondo de las páginas es parejo, salvo portada y ex libris (esquinas a baja resolución).
- EPUB: notas sin cursiva (ReadEra borra el texto en cursiva de la nota) y ex libris como
  segunda página.
- EPUB: el índice que se lee como página tiene diseño de libro (indice.py): enlaces en tinta
  heredada, sin subrayado ni numeración de lista ni color fijo (era una lista web, 24-oct-2026).
- PDF: con ese índice, cada entrada lleva el número de la página a la que lleva su enlace.
- EPUB y PDF: el crédito de la portada de su ficha, si la ficha lo trae (el archivo circula sin
  la ficha; credito_portada.py, 24-oct-2026).
- EPUB y PDF: sin el encabezado, la licencia ni los metadatos de Gutenberg (sin_gutenberg.py;
  Niebla abría con una página legal en inglés, 2-nov-2026).
- EPUB de una edición de Fénix: los pronombres de Dios con mayúscula solo en Él, Tú y Ti, no en
  «Su», «Le», «Tus» a media oración (regla de opusdei.org, 5-nov-2026).
- EPUB: cada página es XML bien formado y sin restos de formato a la vista («####», «Eacute;»,
  «[Ilustración]»; auditoría del catálogo, 24-dic-2026).

Termina con «Libros listos» o con la lista de errores (código 1).
"""
import argparse
import hashlib
import html
import json
import re
import subprocess
import sys
import unicodedata
import zipfile
from collections import Counter
from pathlib import Path
from xml.etree import ElementTree

import fitz  # PyMuPDF

sys.path.insert(0, str(Path(__file__).resolve().parent))
import credito_portada  # noqa: E402
import indice  # noqa: E402
import marco  # noqa: E402
import pdfs  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
LIBROS = RAIZ / "libros"
CACHE = Path.home() / ".cache" / "fenix" / "revisar_libros.json"  # fuera del repo: la comparten las copias
DEFORMACION = 0.02
PAGINA_ENTERA = 0.4  # una imagen que ocupa más de esta fracción de la página es «de página entera»
ESCALA_FONDO = 0.1
DIF_FONDO = 12  # por canal, 0-255
EXLIBRIS = "fenix-exlibris.xhtml"
NOTA = re.compile(r'<(\w+)\b[^>]*(?:epub:type="(?:footnote|endnote|rearnote)"|class="(?:[^"]* )?footnote(?: [^"]*)?")[^>]*>')
CURSIVA = re.compile(r"<(?:em|i|cite)\b|font-style:\s*italic")
from sin_gutenberg import RESTO as MARCA_PG  # noqa: E402  (lo que deja Gutenberg; citarlo como fuente no cae)
from sin_gutenberg import CORREO  # noqa: E402  (ningún libro lleva correos; él, 12-dic-2026)
# Pauta editorial de Fénix para alusiones a Dios. Se revisa el contexto
# a mano: el detector señala candidatos, nunca reescribe una obra.
# «Mi Padre» y «Su Hijo» no se excluyen por ir ante un nombre propio.
MAYUSCULA_VIEJA = re.compile(
    # Tras «)» no se marca: en teatro es el fin de una acotación («(busca en la capa) Me la dio»).
    r"(?<=[a-záéíóúüñ,;] )(?<!«, )(?<!Alike to )"
    r"(?!Tu es Petrus\b|Te[ \x03]+Deum\b)"
    # Títulos franceses citados en una nota, que va sin cursiva: «Les» es artículo (De Jaegher,
    # 23-dic-2026: Tanquerey y Schryvers). «dogmes» y «principes» no existen en castellano.
    r"(?!Les[ \x03]+(?:dogmes|principes)\b)"
    # Apellido francés partido entre dos páginas («Morgan, Le / Dantec»; lote 24-dic-2026).
    r"(?!Le[ \x03]*$)"
    # Lo mismo el tratamiento partido entre dos páginas («si Su Ma- / jestad»; Gulliver, 24-dic-2026): el
    # EPUB, que no tiene páginas, sigue revisando la frase entera.
    r"(?!Sus?[ \x01\x03]*(?:M(?:a(?:j(?:e(?:s(?:ta)?)?)?)?)?-)?\s*$)"
    # «Os» ante mayúscula es artículo gallego o portugués («en Os Portos»), no un pronombre.
    # En el PDF, «\x03» marca un comienzo de línea: los «[ \x03]+» de abajo calzan igual ahí.
    r"(?!Os[ \x03]+[A-ZÁÉÍÓÚÑ])"
    # Tratamientos de cortesía (Vuestra Merced, Sus Majestades, Tu Majestad): no aluden a Dios. Lote
    # 21-dic-2026: Gracián, Gogol, Sor Juana y Abbott se devolvían por ellos.
    # «Su Señoria» sin tilde (Orrego) y «Su Divina Majestad» (Fernán Caballero): lote 24-dic-2026.
    r"(?!(?:Su|Sus|Tu|Vuestr[oa]s?)[ \x01\x03]+(?i:(?:divina[ \x01\x03]+)?majestad|santidad|excelencia|alteza|eminencia|señor[ií]a|ilustrísima|reverendísima|"
    r"reverencia|merced|magnificencia|paternidad|beatitud|serenidad|celsitud|grandeza|mercedes)(?:e?s)?\b)"
    # «Mí» no se marca: es la forma correcta cuando Dios habla («por Mí»), y otro «Mí» a media
    # oración casi no existe.
    r"(?:(?:Le|Lo|Les)(?![ \x03]+[A-ZÁÉÍÓÚÑ])|Su|Sus|Suy[oa]s?|Tu|Tus|Tuy[oa]s?|Vuestr[oa]s?|"
    r"Mi|Mis|Mí[oa]s?|Yo|Me|Se|Nos|Te|Os|Contigo|Conmigo|Consigo)"
    r"\b(?!-)(?! (?:respetuo|afectísim|atent|bagatele|retour))"
    r"|(?<=[a-záéíóúñ])(?<!Alike to )(?:Le|Les|Lo|Te|Os|Se|Me|Nos)\b(?!-)"
)


RESTO_FORMATO = re.compile(r"(?<=>)\s*#{2,6} |(?<![&\w])[AEIOUaeiouNn](?:acute|grave|tilde|uml|circ);"
                           r"|\[(?:Ilustración|Illustration)\]")


def mal_formado(t: str) -> str:
    """El error de XML de una página, o vacío. Las entidades HTML con nombre no cuentan."""
    t = re.sub(r"&(?!(?:amp|lt|gt|quot|apos);)\w+;", " ", re.sub(r"(?is)<!DOCTYPE[^>]*>", "", t, count=1))
    try:
        ElementTree.fromstring(t.lstrip("\ufeff").encode("utf-8"))
    except ElementTree.ParseError as e:
        return str(e)
    except (LookupError, ValueError):
        return ""
    return ""


# Mayúsculas correctas, miradas una por una en la auditoría del 24-dic-2026: tratamientos ingleses,
# el «Yo» como concepto, latín en redonda, un apellido. Van literales y por libro para que la regla
# general no se afloje; lo que no está aquí se sigue rechazando.
MAYUSCULA_VISTA = {
    # Tanquerey, 30-dic-2026: títulos franceses en las notas, que van sin cursiva.
    "tanquerey-compendio-ascetica-mistica": (
        "Le disciple", "Le divin", "Le gouv", "Le gouvernement", "Le prix", "Le problème",
        "Le progrès", "Le prêtre à", "Le péché", "Le saint", "Le saint Prêtre", "Le saint abandon",
        "Le véritable disciple", "Les degrés", "Les divines paroles", "Les dons", "Les démoniaques",
        "Les maladies", "Les secrets", "Les vertus", "Les vertus religieuses", "Les voies",
        "Les Âmes généreuses", "Les âmes généreuses", "Les écrits", "Les éléments",
    ),
    # Raabe, 27-dic-2026: tratamientos del obispo y el duque, y su plural mayestático.
    "raabe-hoexter": ("Su Gracia", "Su Dilección", "Su Nobilísima Señoría", "cuanto Nos", "somos Nos"),
    # Lote del correo, 26-dic-2026: «Su Gracia» es tratamiento (duque), como «Su Majestad», y «How He
    # Undid Me» es un título en inglés.
    "chesterton-magia": ("Su Gracia",),
    # Carlos V habla de sí en plural mayestático, en una cita del XVI.
    "bello-resena-memoria-servicio-personal-salas": ("que Nos",),
    "shakespeare-enrique-v": ("Su Gracia",),
    "matthews-la-filosofia-del-cuento": ("How He Undid Me",),
    "dario-espana-contemporanea": ("Mío Cid",),  # el Cid: «Mío Cid» está bien escrito
    "mitchell-caso-george-dedlow": ("Yo unitario",),
    "stevenson-teatro-papel": ("Su Graciosa Majes",),
    "belloc-sobre-el-te": ("Su Pedestal",),
    "field-ratoncita-rayo-luna": ("Almita Mía",),
    "diaz-monja-alferez": ("Su Sacra Real Maj",),
    "vicuna-los-soles-de-la-noche": ("Les essais",),
    "vicuna-valparaiso-y-los-ingleses": ("Mi Señora del Car",),
    "moro-dialogo-sobre-la-conciencia": ("Su Gracia",),
    "chesterton-orthodoxy-es": ("lo que es Yo y",),
    "thompson-poemas-nuevos": ("del Yo cíclico",),
    "chesterton-st-thomas-aquinas-es": ("Yo Soy", "No fundidos dan Yo"),
    "vicuna-ciudad-encantada-cesares": ("Me. Gen",),
    "alarcon-el-final-de-norma": ("Carlos Yo",),
    "chautard-el-alma-de-todo-apostolado": ("in Me", "In Me", "Les degrés", "Tu Ipse", "y Mi resolución"),
    "shakespeare-la-comedia-de-las-equivocaciones": ("Su Gracia", "Vuestra Gracia"),
    "shakespeare-macbeth": ("Vuestra Gracia",),
    "quiroga-cuentos-de-amor-de-locura-y-de-muerte": ("Su Sombra",),
    "ercilla-la-araucana": ("por Nos", "e Nos", "cabe Nos"),
    "hugo-los-miserables": ("Nos et res nostras",),
    "sarmiento-recuerdos-de-provincia": ("Su Exelencia", "Su Exa"),
    "tolstoi-guerra-y-paz": ("Su Reverendísima",),
    "ribadeneyra-flos-sanctorum": ("in Mi. cap",),
    "marin-del-solar-elojio-historico-manuel-vicuna": ("Su Illma",),  # Su Ilustrísima, el arzobispo
}


def mayusculas_viejas(tallo: str, t: str) -> list:
    """Las mayúsculas indebidas de t, sin las ya vistas y correctas de ese libro."""
    vistas = MAYUSCULA_VISTA.get(tallo, ())
    def vista(m):
        for v in vistas:
            for o in re.finditer(r"[\s\x01\x03]+".join(map(re.escape, v.split())), t[max(0, m.start() - 40):m.end() + 40]):
                if o.start() <= min(m.start(), 40) < o.end():
                    return True
        return False
    return [m for m in MAYUSCULA_VIEJA.finditer(t) if not vista(m)]


def texto_para_mayusculas(marcado: str) -> str:
    """Unir líneas de un mismo párrafo sin mezclar frases de bloques distintos.
    Lote 21-dic-2026 (28 libros devueltos por falsas alarmas): el <title> del <head> se pegaba al
    título del cuerpo («Mi chimenea y yo Mi chimenea y yo»); el personaje en negrita al comienzo del
    párrafo de teatro («**Hovstad** Lo escribió») es un corte; y lo que abre una cursiva es casi
    siempre un título u otra lengua («de *Le paradis des chats*»), marcado con \\x01 para no calzar."""
    marcado = re.sub(r"(?is)<head\b.*?</head>", "", marcado)
    marcado = re.sub(r"(?i)(<p\b[^>]*>\s*<(strong|b)\b[^>]*>[^<]{1,60}</\2>)", "\\1\0", marcado)
    marcado = re.sub(r"(?i)<(?:i|em|cite)\b[^>]*>", "\x01", marcado)
    marcado = re.sub(r"<br\b[^>]*>|</(?:li|p|h[1-6]|div|section|ol|ul|blockquote|figcaption|figure|td|th|tr|dt|dd)>", "\0", marcado, flags=re.I)
    texto = html.unescape(re.sub(r"<[^>]+>", "", marcado))
    # El crédito de la portada cita el cuadro por su título, a veces en otra lengua («Portada: Página
    # de apertura de Le paradis des chats», Zola, lote 21-dic-2026): no es texto del libro.
    return "\n".join(" ".join(b.split()) for b in texto.split("\0") if not b.strip().startswith("Portada:"))


def elemento(t: str, m) -> str:
    """El elemento completo que abre en m, contando anidados del mismo nombre."""
    tag, prof, i = m.group(1), 1, m.end()
    for c in re.finditer(rf"<(/?){tag}\b[^>]*?(/?)>", t[i:]):
        if c.group(2):
            continue
        prof += -1 if c.group(1) else 1
        if not prof:
            return t[m.start():i + c.end()]
    return t[m.start():]


def sin_cursiva_en_notas(ruta: Path) -> int:
    """--arreglar: quita <em>, <i> y <cite> de las notas del EPUB (lo mismo que hace md_a_epub.py
    al armar). Devuelve cuántas notas cambió; después hay que rehacer el PDF."""
    with zipfile.ZipFile(ruta) as z:
        items = [(i, z.read(i.filename)) for i in z.infolist()]
    n, nuevos = 0, []
    for item, datos in items:
        if item.filename.endswith((".xhtml", ".html", ".htm")):
            t = datos.decode("utf-8")
            partes, pos = [], 0
            for m in NOTA.finditer(t):
                if m.start() < pos:
                    continue
                el = elemento(t, m)
                limpio = re.sub(r"</?(?:em|i|cite)\b[^>]*>", "", el)
                n += limpio != el
                partes += [t[pos:m.start()], limpio]
                pos = m.start() + len(el)
            datos = ("".join(partes) + t[pos:]).encode("utf-8")
        nuevos.append((item, datos))
    if n:
        with zipfile.ZipFile(ruta, "w") as z:
            for item, datos in nuevos:  # mimetype va primero y sin comprimir, como venía
                z.writestr(zipfile.ZipInfo(item.filename, item.date_time), datos,
                           compress_type=zipfile.ZIP_STORED if item.filename == "mimetype" else zipfile.ZIP_DEFLATED)
    return n


def plano(t: str) -> str:
    """Sin etiquetas, espacios ni guiones, y con las ligaduras abiertas: el PDF puede cortar una
    palabra al final de la línea y escribe «Scheﬀer» con la ligadura ff."""
    t = unicodedata.normalize("NFKC", html.unescape(re.sub(r"<[^>]+>", " ", t)))
    return re.sub(r"[\s\-‐­]+", "", t)


def falta_credito(ruta: Path, texto: str, creditos: dict, idioma: str = None):
    """El crédito de la ficha, si no está en el texto; None si está o la ficha no lo trae.
    Sin idioma (PDF) vale cualquiera de los dos."""
    textos = creditos.get(ruta.stem)
    if not textos:
        return None
    buscados = [textos[idioma][1]] if idioma else [t[1] for t in textos.values()]
    return None if any(plano(b) in plano(texto) for b in buscados) else buscados[0]


def nav_del_epub(z: zipfile.ZipFile, opf_ruta: str, opf: str):
    """(ruta del nav.xhtml, su texto) o (None, "")."""
    item = re.search(r'<item\b[^>]*properties="[^"]*\bnav\b[^"]*"[^>]*>', opf)
    if not item:
        return None, ""
    base = opf_ruta.rpartition("/")[0] + "/" if "/" in opf_ruta else ""
    ruta = base + re.search(r'href="([^"]+)"', item.group(0)).group(1)
    return ruta, z.read(ruta).decode("utf-8", "replace") if ruta in z.namelist() else ""


def revisar_nav(z: zipfile.ZipFile, opf_ruta: str, opf: str, hrefs: dict, spine: list) -> list:
    """El índice que se lee como página (nav en el spine) tiene diseño de libro: enlaces en tinta
    heredada y sin subrayado, sin la lista numerada y sin color fijo (modo oscuro). Lo arma
    indice.py; antes era una lista web azul, subrayada y numerada 1-9 (24-oct-2026)."""
    ruta, t = nav_del_epub(z, opf_ruta, opf)
    if ruta and ruta.rpartition("/")[2] not in [s.rpartition("/")[2] for s in spine]:
        # Índice propio del libro como página aparte: sale sin números de página en el PDF y con
        # el diseño que traiga (Marmion: lista web subrayada en azul, 9-nov-2026).
        base = opf_ruta.rpartition("/")[0] + "/" if "/" in opf_ruta else ""
        for s in spine:
            p = z.read(base + s).decode("utf-8", "replace") if base + s in z.namelist() else ""
            if indice.es_pagina_de_indice(p):
                return [f"el índice es una página suelta ({s}) y no el nav: correr indice.py"]
        return []
    if not ruta:
        return []
    carpeta = ruta.rpartition("/")[0] + "/" if "/" in ruta else ""
    css = " ".join(z.read(carpeta + h).decode("utf-8", "replace") for h in re.findall(r'<link\b[^>]*href="([^"]+\.css)"', t)
                   if carpeta + h in z.namelist())
    css += " ".join(re.findall(r"<style\b[^>]*>(.*?)</style>", t, re.S))
    reglas = re.findall(r"([^{}]+)\{([^}]*)\}", re.sub(r"/\*.*?\*/", "", css, flags=re.S))
    E = []
    if not re.search(r'<nav\b[^>]*class="[^"]*\bindice\b', t):
        return ["el índice es una lista web (enlaces azules, subrayados y numerados): correr indice.py"]
    def hay(selector, propiedad):
        return any(re.search(selector, s) and re.search(propiedad, c) for s, c in reglas)
    if not hay(r"nav\.indice\s+a\b", r"text-decoration:\s*none"):
        E.append("los enlaces del índice van subrayados")
    if not hay(r"nav\.indice\s+a\b", r"color:\s*(?:inherit|currentColor)"):
        E.append("los enlaces del índice no van en el color del texto (quedan azules)")
    if not hay(r"nav\.indice\s+ol\b", r"list-style:\s*none"):
        E.append("el índice lleva la numeración de la lista (1, 2, 3...)")
    if 'agrupa' in t and any(".agrupa" in s and re.search(r"font-size:\s*1\.[0-9]*[1-9]", c) for s, c in reglas):
        E.append("el índice mezcla tamaños de letra (el título de la parte es mayor que los capítulos): correr indice.py")
    fijos = [s.strip() for s, c in reglas if "indice" in s and re.search(r"(?<!-)color:(?!\s*(?:inherit|currentColor))", c)]
    if fijos:
        E.append(f"el índice fija un color (no sigue el modo oscuro del lector): {', '.join(fijos)[:80]}")
    return E


def revisar_ibid(ruta: Path, texto: str, lugar: str) -> list:
    """En Historia de un alma cada referencia debe entenderse por sí sola."""
    if ruta.stem != "teresa-historia-de-un-alma":
        return []
    if re.search(r"\bib[ií]d(?:[eé]m)?\b", texto, re.I):
        return [f"{lugar}: sustituir ibid. por la referencia explícita antes de imprimir"]
    return []


def revisar_epub(ruta: Path, creditos: dict) -> list:
    E = []
    with zipfile.ZipFile(ruta) as z:
        nombres = z.namelist()
        if ruta.stem == "teresa-historia-de-un-alma":
            for nombre in nombres:
                if nombre.endswith((".xhtml", ".html", ".htm")):
                    texto = texto_para_mayusculas(z.read(nombre).decode("utf-8"))
                    E += revisar_ibid(ruta, texto, nombre)
        opf_ruta = re.search(r'full-path="([^"]+)"', z.read("META-INF/container.xml").decode("utf-8")).group(1)
        opf = z.read(opf_ruta).decode("utf-8")
        paginas = " ".join(z.read(x).decode("utf-8", "replace") for x in nombres
                           if x.endswith((".xhtml", ".html", ".htm")) and b"fenix-credito" in z.read(x))
        if (c := falta_credito(ruta, paginas, creditos, credito_portada.idioma_de(opf))):
            E.append(f"sin el crédito de la portada «{c}» (correr credito_portada.py)")
        # Traducción propia (md_a_epub la firma como contribuidor): conserva su fuente y su
        # licencia. sin_gutenberg.py le ponía «Dominio público» a Fauntleroy (3-nov-2026).
        if re.search(r"<dc:contributor>Proyecto Fénix \(", opf):
            derechos = re.search(r"<dc:rights>([^<]*)</dc:rights>", opf)
            if not re.search(r"<dc:source>[^<]+</dc:source>", opf):
                E.append("traducción propia sin dc:source (rearmar con md_a_epub.py --original)")
            if not derechos or re.fullmatch(r"\s*(?:Dominio público|Public domain)\s*", derechos.group(1), re.I):
                E.append("traducción propia con licencia «Dominio público» (rearmar con md_a_epub.py --derechos)")
        hrefs = {}
        for item in re.findall(r"<item\b[^>]*>", opf):
            a = dict(re.findall(r'(\w[\w-]*)="([^"]*)"', item))
            hrefs[a.get("id")] = a.get("href")
        spine = [hrefs.get(i, "") for i in re.findall(r'<itemref\b[^>]*idref="([^"]+)"', opf)]
        if len(spine) < 2 or spine[1].rpartition("/")[2] != EXLIBRIS:
            E.append("el ex libris no es la segunda página (correr exlibris.py)")
        n, ej = 0, ""
        for nombre in nombres:
            if not nombre.endswith((".xhtml", ".html", ".htm")):
                continue
            t = z.read(nombre).decode("utf-8", "replace")
            # Llamadas y notas de pareja: un `[^edl1]` en el sumario salía literal y dos tramos con
            # la misma etiqueta repetían el id de la llamada (Marmion, 15-nov-2026).
            pag = nombre.rpartition("/")[2]
            if (c := CORREO.search(t)):
                E.append(f"{pag}: correo «{c.group(0)}» en el texto (correr sin_gutenberg.py y rehacer el PDF)")
            # Auditoría del catálogo, 24-dic-2026: una página mal formada no abre en varios lectores
            # (Guerra y paz), y quedaban a la vista almohadillas, «Eacute;» y «[Ilustración]».
            if nombre.endswith(".xhtml") and (roto := mal_formado(t)):
                E.append(f"{pag}: XHTML mal formado ({roto})")
            if (res := RESTO_FORMATO.search(t)):
                E.append(f"{pag}: resto de formato a la vista «{re.sub(r'\s+', ' ', re.sub(r'<[^>]*>?', '', t[max(0, res.start() - 20):res.end() + 30]))}»")
            if (lit := re.search(r"\[\^", t)):
                E.append(f"{pag}: nota sin convertir «{re.sub(r'\s+', ' ', t[max(0, lit.start() - 20):lit.start() + 40])}»")
            # Enlace Markdown crudo: «[La gitanilla](https://...)» se veía con la URL entera en las
            # notas; en el libro va solo la obra y el lugar (él, P. Sada, 2-dic-2026).
            # Mojibake: UTF-8 leído como ANSI. Un .ps1 sin BOM pasó «Fénix» a md_a_epub y la
            # portadilla dijo «FÃ©nix» (él, Otro Cristo, 3-dic-2026).
            if (moj := re.search(r"Ã[\u0080-¿]|Â[ -¿]|â€", t)):
                E.append(f"{pag}: tildes rotas (UTF-8 leído como ANSI) «{re.sub(r'\s+', ' ', t[max(0, moj.start() - 20):moj.start() + 20])}» (rearmar pasando los textos desde un .py, no desde un .ps1 sin BOM)")
            if (url := re.search(r"\]\s*\(\s*https?:", t)):
                E.append(f"{pag}: enlace Markdown con URL a la vista «{re.sub(r'\s+', ' ', t[max(0, url.start() - 30):url.start() + 30])}» (dejar solo el texto en el fuente)")
            # Prosa armada como verso: dos párrafos sin línea en blanco en el fuente salían sangrados
            # y en columna angosta (él, Trabajar para la eternidad, 3-dic-2026).
            for v in re.finditer(r'<p class="verso">(.*?)</p>', t, re.S):
                ls = [html.unescape(re.sub(r"<[^>]+>", "", x)).strip() for x in re.split(r"<br\s*/?>", v.group(1))]
                if max(map(len, ls)) > 150 and all(re.sub(r"[\d\s*]+$", "", x)[-1:] in tuple(".?!:;»”…)]") for x in ls if x):
                    E.append(f"{pag}: párrafos de prosa armados como verso «{ls[0][:50]}» (línea en blanco entre párrafos en el fuente y rearmar)")
                    break
            ids = re.findall(r'\bid="([^"]+)"', t)
            if (rep := sorted({i for i in ids if ids.count(i) > 1})):
                E.append(f"{pag}: ids repetidos {', '.join(rep[:5])}")
            refs = set(re.findall(r'epub:type="noteref"[^>]*href="#([^"]+)"', t)
                       + re.findall(r'href="#([^"]+)"[^>]*epub:type="noteref"', t))
            # Llamadas en orden: una nota llamada dos veces dejaba un 3 después del 4 y sin su nota al
            # pie (él, Ir con Jesús, 30-dic-2026).
            nums = [int(x) for x in re.findall(r'<a class="ref"[^>]*href="#n(\d+)"', t)]
            if (sal := next(((a, b) for a, b in zip(nums, nums[1:]) if b <= a), None)):
                E.append(f"{pag}: la llamada {sal[1]} aparece después de la {sal[0]} (rearmar con md_a_epub.py)")
            notas_id = set(re.findall(r'<[^>]*\bid="(n\d+)"', t))
            if refs and (sueltas := sorted(notas_id - refs, key=lambda x: int(x[1:]))):
                E.append(f"{pag}: notas sin llamada {', '.join(sueltas[:5])}")
            for m in NOTA.finditer(t):
                el = elemento(t, m)
                if CURSIVA.search(el):
                    n += 1
                    ej = ej or re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", el)).strip()[:70]
        css = " ".join(z.read(x).decode("utf-8", "replace") for x in nombres if x.endswith(".css"))
        reglas = [s.strip() for s, cuerpo in re.findall(r"([^{}]+)\{([^}]*)\}", css)
                  if re.search(r"footnote|\.notas\b", s) and re.search(r"font-style:\s*italic", cuerpo)]
        # Subtítulos en negrita (él, Ir con Jesús, 23-dic-2026): solo en lo que arma md_a_epub.py, que
        # firma la edición; un EPUB viejo se corrige al rearmarlo.
        if re.search(r"<dc:contributor>[^<]+ \((?:edición|edition)\)", opf):
            marcado = b" ".join(z.read(x) for x in nombres if x.endswith((".xhtml", ".html", ".htm")))
            limpio = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
            for h in ("h3", "h4"):
                pesos = [m.group(1) for s, cuerpo in re.findall(r"([^{}]+)\{([^}]*)\}", limpio)
                         if h in [x.strip() for x in s.split(",")]
                         and (m := re.search(r"font-weight:\s*(\w+)", cuerpo))]
                if f"<{h}".encode() in marcado and pesos and pesos[-1] not in ("bold", "bolder", "600", "700"):
                    E.append(f"subtítulos ({h}) sin negrita (rearmar con md_a_epub.py)")
        E += revisar_nav(z, opf_ruta, opf, hrefs, spine)
        pg = [x.rpartition("/")[2] for x in nombres if x.endswith((".xhtml", ".html", ".htm", ".opf", ".ncx"))
              and x.rpartition("/")[2] != "nota.xhtml"  # la nota de Fénix cita la fuente (sin_gutenberg.es_nota)
              and MARCA_PG.search(z.read(x).decode("utf-8", "replace"))]
        # Solo traducciones y ediciones propias en español. Registrar el capítulo
        # para localizar los casos sin tener que volver a armar el libro por cada uno.
        divinas, ej_d = 0, []
        nota = next((x for x in nombres if x.endswith("/nota.xhtml")), None)
        if (nota and "Proyecto Fénix" in z.read(nota).decode("utf-8", "replace")
                and not re.search(r"<dc:language[^>]*>\s*en\b", opf)):
            for nombre in nombres:
                if nombre.endswith((".xhtml", ".html", ".htm")):
                    marcado = z.read(nombre).decode("utf-8", "replace")
                    t = texto_para_mayusculas(marcado)
                    for m in mayusculas_viejas(ruta.stem, t):
                        divinas += 1
                        if len(ej_d) < 30:
                            ej_d.append(nombre + ": " + re.sub(r"\s+", " ", t[max(0, m.start() - 30):m.end() + 15]).replace("\x01", ""))
    if divinas:
        E.append(f"{divinas} posibles mayúsculas indebidas a media oración (revisar pronombres y posesivos): "
                 + "; ".join(f"«{x}»" for x in ej_d)
                 + ". Si es coma por punto en un paquete: recibir_entrega.py --corregir")
    if pg:
        E.append(f"encabezado, licencia o marca de Gutenberg en {', '.join(pg[:3])} (correr sin_gutenberg.py)")
    if n:
        E.append(f"{n} notas con cursiva (ReadEra borra ese texto), p. ej. «{ej}»")
    if reglas:
        E.append(f"el CSS pone en cursiva las notas: {', '.join(reglas)[:80]}")
    return E


def numeros_del_indice(ruta: Path, d) -> list:
    """Si el EPUB hermano trae el índice de indice.py, en el PDF cada entrada del índice lleva a
    la derecha el número de la página a la que lleva su enlace (epub_a_pdf.py los dibuja)."""
    epub = ruta.with_suffix(".epub")
    if not epub.exists():
        return []
    with zipfile.ZipFile(epub) as z:
        opf_ruta = re.search(r'full-path="([^"]+)"', z.read("META-INF/container.xml").decode("utf-8")).group(1)
        opf = z.read(opf_ruta).decode("utf-8")
        nav, t = nav_del_epub(z, opf_ruta, opf)
    id_nav = re.search(r'<item\b[^>]*properties="[^"]*\bnav\b[^>]*>', opf)
    id_nav = re.search(r'\bid="([^"]+)"', id_nav.group(0)).group(1) if id_nav else None
    en_spine = id_nav and re.search(rf'<itemref\b[^>]*idref="{re.escape(id_nav)}"', opf)
    if not nav or not en_spine or not re.search(r'<nav\b[^>]*class="[^"]*\bindice\b', t):
        return []
    titulo = re.search(r"<h1>([^<]+)</h1>", t)
    titulo = titulo.group(1).strip() if titulo else "Índice"
    paginas = [p for p in d.pages(0, min(20, d.page_count))
               if p.get_text().lstrip().startswith(titulo) and p.get_links()]
    if not paginas:
        return [f"no se encontró la página «{titulo}» del índice en el PDF"]
    def de_indice(p) -> bool:
        """Casi todas sus líneas son enlaces (una página de texto con notas tiene pocos)."""
        rects = [l["from"] for l in p.get_links() if l["kind"] == fitz.LINK_GOTO]
        lineas = [fitz.Rect(l["bbox"]) for b in p.get_text("dict")["blocks"] for l in b.get("lines", [])]
        en_enlace = [any(x.y0 < (r.y0 + r.y1) / 2 < x.y1 for x in rects) for r in lineas]  # números y puntos incluidos
        return len(rects) > 2 and sum(en_enlace) >= 0.7 * len(lineas)
    paginas = paginas[:1]
    k = paginas[0].number + 1
    while k < d.page_count and de_indice(d[k]):
        paginas.append(d[k])
        k += 1
    malos, total = [], 0
    # Misma entrada = misma página y mismo punto de destino (un capítulo y su primera sección
    # pueden caer en la misma página y son dos entradas). La que sigue en la página siguiente
    # lleva el número donde termina (epub_a_pdf.py, 9-nov-2026).
    por_pagina = []
    for p in paginas:
        enlaces = sorted((l for l in p.get_links() if l["kind"] == fitz.LINK_GOTO), key=lambda l: l["from"].y0)
        entradas = []
        for l in enlaces:
            clave = [l["page"], round(l["to"].y) if l.get("to") is not None else None]
            if entradas and entradas[-1][:2] == clave and l["from"].y0 - entradas[-1][2].y1 < 5:
                entradas[-1][2] = l["from"]
            else:
                entradas.append(clave + [l["from"]])
        por_pagina.append(entradas)
    for k in range(len(por_pagina) - 1):
        if por_pagina[k] and por_pagina[k + 1] and por_pagina[k][-1][:2] == por_pagina[k + 1][0][:2]:
            por_pagina[k].pop()
    for p, entradas in zip(paginas, por_pagina):
        palabras = p.get_text("words")
        for destino, _, r in entradas:
            total += 1
            medio = (r.y0 + r.y1) / 2
            nums = [w for w in palabras if w[0] > r.x1 and w[1] < medio < w[3] and w[4].isdigit()]
            num = int(max(nums, key=lambda w: w[2])[4]) if nums else None
            if num != destino + 1:
                linea = " ".join(w[4] for w in palabras if w[1] < medio < w[3] and w[2] <= r.x1 + 1)[:40]
                malos.append(f"«{linea}» {'sin número' if num is None else f'dice {num}'}, lleva a la {destino + 1}")
    if malos:
        return [f"{len(malos)} de {total} entradas del índice sin su número de página correcto (rehacer con "
                f"epub_a_pdf.py): " + "; ".join(malos[:4])]
    return []


def bloques_para_mayusculas(pagina) -> list:
    """Texto de cada bloque del PDF con los cortes que importan a MAYUSCULA_VIEJA, como en el EPUB:
    una línea que no llega al margen derecho termina ahí (verso, nombre del personaje, fin de
    párrafo), y el comienzo de una negrita al inicio de línea (personaje de teatro) o de una cursiva
    (título, otra lengua) no calza. Antes se unía el bloque entero y cada verso que empieza con
    mayúscula salía como error (lote 21-dic-2026: Claudel, Huidobro, Platón, Tirso, Horacio)."""
    datos = pagina.get_text("dict")
    lineas = [ln for b in datos["blocks"] if b.get("type") == 0 for ln in b["lines"]]
    if not lineas:
        return []
    derecha = max(ln["bbox"][2] for ln in lineas)
    izquierda = min(ln["bbox"][0] for ln in lineas)
    holgura = 0.08 * max(1.0, derecha - izquierda)
    salida = []
    for b in datos["blocks"]:
        if b.get("type") != 0:
            continue
        t = ""
        for k, ln in enumerate(b["lines"]):
            txt = ""
            for j, sp in enumerate(ln["spans"]):
                s = sp["text"]
                if sp["flags"] & 2 and s.strip():  # cursiva
                    s = "\x01" + s
                elif sp["flags"] & 16 and j == 0 and s.strip() and len(s) <= 60:  # negrita al comienzo
                    s = s + "\n"
                txt += s
            if k:
                previa = b["lines"][k - 1]
                # Solo une la palabra partida («pala-/bra»). Un guion suelto cierra un inciso («hoy -»)
                # y el verso siguiente empieza con mayúscula (Avellaneda, lote 24-dic-2026).
                if re.search(r"\w-$", t):
                    t = t[:-1]
                    # En cursiva, la segunda mitad trae su propia marca y partía la palabra («Se\x01ñor»).
                    txt = txt.lstrip("\x01")
                elif previa["bbox"][2] < derecha - holgura:
                    t += "\n"
                else:
                    # Comienzo de línea: no calza. Un verso largo llega al margen y se pegaba al
                    # siguiente (Huidobro, lote 21-dic-2026); la prosa partida ya la revisa el EPUB.
                    t += " \x03"
            t += txt
        # Solo las ligaduras («Magniﬁcencia»): NFKC entero pasaba «1º» a «1o» y «Art. 1º Se
        # establece» salía como error.
        t = t.replace("\xad", "")  # guion blando: «Se\xadñor» salía como «Se» (24-dic-2026)
        for lig, letras in (("ﬁ", "fi"), ("ﬂ", "fl"), ("ﬀ", "ff"), ("ﬃ", "ffi"), ("ﬄ", "ffl")):
            t = t.replace(lig, letras)
        salida += [" ".join(x.split()) for x in t.split("\n")
                   if not x.strip().startswith("Portada:")]
    return salida


def revisar_pdf(ruta: Path, creditos: dict) -> list:
    E = []
    d = fitz.open(str(ruta))
    if ruta.stem == "teresa-historia-de-un-alma":
        for n, pagina in enumerate(d, 1):
            E += revisar_ibid(ruta, pagina.get_text().replace("-\n", ""), f"página {n}")
    if d.page_count < 3:
        return [f"solo {d.page_count} páginas"]
    # El PDF puede haberse generado antes de corregir el EPUB.
    if any(re.match(r"\s*Nota de esta edición\b", t) and "Proyecto Fénix" in t
           for t in (d[i].get_text() for i in range(min(10, len(d))))):
        casos = []
        for n, pagina in enumerate(d, 1):
            for t in bloques_para_mayusculas(pagina):
                for m in mayusculas_viejas(ruta.stem, t):
                    casos.append(f"p. {n}: " + re.sub("[\x01\x03]", "", t[max(0, m.start()-22):m.end()+18]))
        if casos:
            E.append(f"{len(casos)} posibles mayúsculas indebidas en PDF: " + "; ".join(casos[:30]))
    if (c := falta_credito(ruta, " ".join(d[i].get_text() for i in range(min(6, d.page_count))), creditos)):
        E.append(f"sin el crédito de la portada «{c}» en las primeras páginas (rehacer con epub_a_pdf.py)")
    # La página de la nota de la edición cita la fuente y no cuenta (igual que nota.xhtml en el EPUB).
    paginas = [i + 1 for i in range(d.page_count) if MARCA_PG.search(d[i].get_text())
               and not re.match(r"\s*(?:Nota de esta edición|Note on this edition)", d[i].get_text())]
    if paginas:
        E.append(f"encabezado o licencia de Gutenberg en las páginas {paginas[:5]} (rehacer con epub_a_pdf.py)")
    sueltas = [(i + 1, re.sub(r"\s+", " ", p.get_text()[max(0, k - 20):k + 40]))
               for i, p in enumerate(d) if (k := p.get_text().find("[^")) >= 0]
    if sueltas:
        E.append(f"nota sin convertir («[^» literal) en las páginas {[n for n, _ in sueltas[:5]]}, p. ej. «{sueltas[0][1]}» (corregir el fuente y rearmar con md_a_epub.py)")
    # Un dato de ficha volcado crudo («{'es': ...}»): salió en la portadilla de Crátilo (15-dic-2026).
    if (crudos := [i + 1 for i, p in enumerate(d) if re.search(r"\{\s*['\"](?:es|en)['\"]\s*:", p.get_text())]):
        E.append(f"diccionario crudo «{{'es': ...}}» en las páginas {crudos[:5]} (dato de ficha mal volcado; rearmar)")
    if (correos := [i + 1 for i, p in enumerate(d) if CORREO.search(p.get_text())]):
        E.append(f"correo en las páginas {correos[:5]} (correr sin_gutenberg.py y rehacer con epub_a_pdf.py)")
    if (urls := [i + 1 for i, p in enumerate(d) if re.search(r"\]\s*\(\s*https?:", p.get_text())]):
        E.append(f"enlace Markdown con URL a la vista en las páginas {urls[:5]} (dejar solo el texto en el fuente y rearmar)")
    deformadas = []
    for i, p in enumerate(d):
        area = p.rect.width * p.rect.height
        infos = p.get_image_info()
        if i < 2 and not any(fitz.Rect(x["bbox"]).width * fitz.Rect(x["bbox"]).height > PAGINA_ENTERA * area
                             for x in infos):
            E.append(f"página {i + 1} sin imagen de página entera ({'portada' if i == 0 else 'ex libris'})")
        for x in infos:
            b = fitz.Rect(x["bbox"])
            if b.width * b.height <= PAGINA_ENTERA * area or not x["width"] or not b.height:
                continue
            r = (b.width / b.height) / (x["width"] / x["height"])
            if max(r, 1 / r) - 1 > DEFORMACION:
                deformadas.append((i + 1, r))
    if deformadas:
        quien = {1: "portada", 2: "ex libris"}
        E.append("imágenes deformadas: " + ", ".join(
            f"{quien.get(n, f'página {n}')} estirada {max(r, 1 / r) - 1:.0%} a lo {'ancho' if r > 1 else 'alto'}"
            for n, r in deformadas[:6])
            + (f" y {len(deformadas) - 6} más" if len(deformadas) > 6 else "")
            + " (rehacer con epub_a_pdf.py)")

    toc = d.get_toc()
    if not toc:
        E.append("sin marcadores (índice lateral)")
    elif len(toc) > 1 and all(t[2] == 1 for t in toc):
        E.append(f"los {len(toc)} marcadores apuntan a la página 1")
    destinos = [l.get("page") for p in d for l in p.get_links() if l["kind"] == fitz.LINK_GOTO]
    if len(destinos) > 1 and set(destinos) == {0}:
        E.append(f"los {len(destinos)} enlaces del índice apuntan a la página 1")
    E += numeros_del_indice(ruta, d)

    esquinas = {}
    for p in d.pages(2):
        pm = p.get_pixmap(matrix=fitz.Matrix(ESCALA_FONDO, ESCALA_FONDO))
        cajas = [fitz.Rect(x["bbox"]) * ESCALA_FONDO for x in p.get_image_info()]
        puntos = [(1, 1), (pm.width - 2, 1), (1, pm.height - 2), (pm.width - 2, pm.height - 2)]
        esquinas[p.number] = [pm.pixel(x, y) for x, y in puntos
                              if not any(c.contains(fitz.Point(x + 0.5, y + 0.5)) for c in cajas)]
    moda = Counter(c for cs in esquinas.values() for c in cs).most_common(1)
    if moda:
        fondo = moda[0][0]
        distintas = [n + 1 for n, cs in esquinas.items()
                     if any(max(abs(a - b) for a, b in zip(c, fondo)) > DIF_FONDO for c in cs)]
        if distintas:
            E.append(f"{len(distintas)} páginas con otro color de fondo que {fondo}: "
                     + ", ".join(map(str, distintas[:10])) + ("..." if len(distintas) > 10 else ""))
    return E


def cambiados(desde: str) -> list:
    r = subprocess.run(["git", "diff", "--name-only", "--diff-filter=AMR", f"{desde}...HEAD", "--", "libros"],
                       cwd=RAIZ, capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        sys.exit(f"git diff falló:\n{r.stderr}")
    tallos = {Path(f).stem for f in r.stdout.split() if f.endswith(".epub")}
    # Los PDF no van en git (viven en fenix-pdf, pdfs.py): cuentan los de la copia que difieren de
    # los publicados. Y si un EPUB cambió, su PDF tiene que estar rehecho en la copia: si no, el
    # sitio seguiría ofreciendo el PDF viejo (se pide como ruta inexistente y main() lo rechaza).
    tallos |= {p.stem for p in pdfs.pendientes(RAIZ)}
    return [p for s in sorted(tallos) for p in (LIBROS / f"{s}.epub", LIBROS / f"{s}.pdf")
            if p.exists() or p.suffix == ".pdf"]


def titulos_portada() -> dict:
    """{nombre del EPUB: (título, autor, categoría)} de datos.js: con eso se mide el título de la tapa
    (línea que termina en «of»/«de», o que se sale del marco; 5-dic-2026)."""
    import portadas
    return {Path(v["epub"]).stem: (v["titulo"], v["autor"], v["categoria"])
            for v in portadas.catalogo().values() if v["epub"]}


def guardia() -> str:
    """Huella de las herramientas que deciden el veredicto: si cambia una, se revisa todo de nuevo."""
    h = hashlib.sha1()
    for n in ("revisar_libros.py", "marco.py", "credito_portada.py", "indice.py", "sin_gutenberg.py"):
        h.update((RAIZ / "herramientas" / n).read_bytes())
    return h.hexdigest()


def huella(ruta: Path, extra) -> str:
    """Contenido del archivo + lo de datos.js que la revisión usa + la versión de la guardia."""
    h = hashlib.sha1(ruta.read_bytes())
    h.update(json.dumps(extra, ensure_ascii=False, sort_keys=True, default=str).encode("utf-8"))
    return h.hexdigest()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("archivos", nargs="*", type=Path)
    ap.add_argument("--desde", help="revisar los libros que cambiaron desde esta referencia de git")
    ap.add_argument("--todos", action="store_true", help="todo libros/ (informe; puede tardar)")
    ap.add_argument("--arreglar", action="store_true",
                    help="antes de revisar, quita la cursiva de las notas de los EPUB (después, epub_a_pdf.py)")
    a = ap.parse_args()
    if a.todos:
        # Los PDF publicados están en la copia local de fenix-pdf; uno rehecho en la copia manda.
        locales = {p.name: p for p in LIBROS.glob("*.pdf")}
        publicados = {p.name: p for p in pdfs.carpeta_pdf().joinpath("libros").glob("*.pdf")}
        archivos = sorted(LIBROS.glob("*.epub")) + sorted({**publicados, **locales}.values())
    elif a.desde:
        archivos = cambiados(a.desde)
    else:
        archivos = a.archivos
    if not archivos:
        if a.archivos or a.todos or a.desde:
            print("Ningún libro que revisar.")
            return
        ap.error("pasar archivos, --desde o --todos")
    if a.arreglar:
        for ruta in archivos:
            if ruta.suffix == ".epub" and (n := sin_cursiva_en_notas(ruta)):
                print(f"--arreglar {ruta.name}: {n} notas sin cursiva; rehacer su PDF con epub_a_pdf.py")
    errores = 0
    creditos = credito_portada.creditos()
    titulos = titulos_portada() if any(r.suffix == ".epub" for r in archivos) else {}
    # Lo ya aprobado no se vuelve a revisar (él, 10-dic-2026): caché por huella, compartida entre
    # copias; un archivo, su crédito o título en datos.js, o la guardia que cambie se revisa de nuevo.
    version, aprobados = guardia(), {}
    if CACHE.exists():
        try:
            aprobados = json.loads(CACHE.read_text(encoding="utf-8"))
        except ValueError:
            aprobados = {}
    if aprobados.get("guardia") != version:
        aprobados = {"guardia": version}
    ya = 0
    for ruta in sorted(archivos):
        clave = None
        if not ruta.exists() and ruta.suffix == ".pdf" and a.todos is False and not a.archivos:
            E = ["cambió el EPUB y falta su PDF en libros/ de la copia (rehacerlo con epub_a_pdf.py)"]
        elif not ruta.exists():
            E = ["no existe"]
        elif aprobados.get(clave := huella(ruta, [creditos.get(ruta.stem), titulos.get(ruta.stem)])) == ruta.name:
            ya += 1
            continue
        else:
            E = revisar_pdf(ruta, creditos) if ruta.suffix == ".pdf" else revisar_epub(ruta, creditos)
            if ruta.stem in titulos and ruta.suffix == ".epub":
                E += [f"portada: {p} (marco.py y rehacer con portadas.py --epub)"
                      for p in marco.problemas_titulo(*titulos[ruta.stem])]
            if not E and not a.arreglar:
                aprobados[clave] = ruta.name
        for e in E:
            print(f"ERROR {ruta.name}: {e}")
        errores += len(E)
    CACHE.parent.mkdir(parents=True, exist_ok=True)
    # La recepción en paralelo corre varias guardias a la vez (22-dic-2026): se suma a lo que
    # otra ya escribió y se escribe de una vez, para no perder sus aprobados ni dejar el JSON a medias.
    try:
        actual = json.loads(CACHE.read_text(encoding="utf-8")) if CACHE.exists() else {}
    except ValueError:
        actual = {}
    if actual.get("guardia") == version:
        aprobados = {**actual, **aprobados}
    from atomico import escribir
    escribir(CACHE, json.dumps(aprobados, ensure_ascii=False))
    if ya:
        print(f"{ya} archivos ya aprobados antes, sin cambios (caché {CACHE}).")
    if errores:
        sys.exit(f"{errores} errores en {len(archivos)} archivos.")
    print(f"Libros listos ({len(archivos)} archivos).")


if __name__ == "__main__":
    main()
