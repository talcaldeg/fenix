# -*- coding: utf-8 -*-
"""Revisa el paquete de un encuadernador antes de entregarlo (y Fénix, al recibirlo).

    python herramientas/revisar_entrega.py entrega/<id> [--arreglar]

--arreglar corrige primero lo mecánico (tildes de la ortografía antigua) y después revisa.
Todo arreglo que Fénix tuvo que hacer al recibir un paquete se vuelve aquí un ERROR, y si es
mecánico, parte de --arreglar: así lo paga el agente del encuadernador y no Fénix.

Solo usa la biblioteca estándar de Python, para que corra en cualquier equipo. Las reglas del
paquete están en editorial/ENCUADERNAR.md. Termina con «Entrega lista» o con la lista de errores.
"""
import html
import json
import re
import sys
import urllib.request
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
CATEGORIAS = {"lectura", "novela", "teatro", "poesia", "ensayo"}
GENEROS = {"Literatura", "Pensamiento", "Espiritualidad"}
CAMPOS_EPUB = ("titulo", "autor", "subtitulo", "original", "editor", "traduccionFenix", "derechos")
# Tildes que la RAE ya no pone (fué, sólo, éste, acercóse). Son mecánicas: --arreglar las quita.
ANTIGUAS = re.compile(
    r"(?<!\w)(fué|fuí|dió|vió|sólo|éste|ésta|éstos|éstas|ése|ésa|ésos|ésas|aquél|aquélla|aquéllos|aquéllas"
    r"|\w+(?:ió|ó)(?:se|le|les|lo|la|los|las|me|te|nos))(?!\w)")
SIN_TILDE = str.maketrans("áéíóúÁÉÍÓÚ", "aeiouAEIOU")


def sin_ejemplos(t: str, f: dict) -> str:
    """El texto sin las cursivas cortas, si la obra trata de ortografía o gramática."""
    if not re.search(r"ortogr|gram[aá]tica|reforma", f.get("titulo") or "", re.I):
        return t
    return re.sub(r"\*[^*\n]{1,120}\*", "", t)


def arreglar(carpeta: Path):
    """Quita las tildes antiguas del texto (solo en español) y de las citas de la ficha; en inglés,
    pasa a «Saint» el autor que llegó como «San»/«Santa»."""
    fp = carpeta / "ficha.json"
    f = json.loads(fp.read_text(encoding="utf-8"))
    if f.get("idioma") != "es":
        autor = re.sub(r"^Sant[ao]? ", "Saint ", f.get("autor") or "")
        if autor != f.get("autor"):
            f["autor"] = autor
            fp.write_text(json.dumps(f, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            print("--arreglar: autor ->", autor)
        return
    quitar = lambda s: ANTIGUAS.sub(lambda m: m.group(0).translate(SIN_TILDE), s)  # noqa: E731
    n = 0
    # nota.md queda fuera: ahí se citan las formas antiguas como ejemplo («fué» por «fue»).
    for p in sorted(p for p in (carpeta / "texto").glob("*.md") if p.name != "nota.md"):
        t = p.read_text(encoding="utf-8")
        n += len(ANTIGUAS.findall(t))
        if ANTIGUAS.search(t):
            p.write_text(quitar(t), encoding="utf-8")
    citas = [quitar(c) for c in f.get("citas", [])]
    if citas != f.get("citas", []):
        f["citas"] = citas
        fp.write_text(json.dumps(f, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"--arreglar: {n} tildes antiguas quitadas")


def ids_fenix():
    """Ids de fichas y alias de datos.js (sin ejecutar JavaScript)."""
    datos = RAIZ / "datos.js"
    if not datos.exists():
        return None
    t = datos.read_text(encoding="utf-8")
    return set(re.findall(r'^\s*id:\s*"([^"]+)"', t, re.M)) | set(re.findall(r'^\s*"([a-z0-9-]+)":\s*\{\s*id:', t, re.M))


def porques_repetidos(f: dict, carpeta: Path):
    """(idioma, dónde) por cada «porque» de la ficha idéntico (sin contar espacios ni mayúsculas) al
    de otra ficha o versión de datos.js, o al de otro paquete del mismo lote."""
    mio = f.get("porque") if isinstance(f.get("porque"), dict) else {}
    norm = lambda s: re.sub(r"\s+", " ", s or "").strip().lower()  # noqa: E731
    otros = []
    datos = RAIZ / "datos.js"
    if datos.exists():
        id_ = None
        for ln in datos.read_text(encoding="utf-8").splitlines():
            m = re.match(r'\s*"?id"?: "([^"]+)"', ln)
            if m:
                id_ = m.group(1)
            m = re.match(r'\s*"?porque"?: (\{.*\}),?\s*$', ln)
            if m and id_ != f.get("id"):
                try:
                    otros.append((id_, json.loads(m.group(1))))
                except json.JSONDecodeError:
                    pass
    padre = carpeta.resolve().parent
    for d in (padre, *padre.parent.iterdir()):
        for p in (d.iterdir() if d.is_dir() else []):
            fj = p / "ficha.json"
            if p.resolve() != carpeta.resolve() and fj.exists():
                try:
                    o = json.loads(fj.read_text(encoding="utf-8"))
                except (json.JSONDecodeError, UnicodeDecodeError):
                    continue
                if o.get("id") != f.get("id") and isinstance(o.get("porque"), dict):
                    otros.append((f"{o.get('id')} (paquete del lote)", o["porque"]))
    for k in ("es", "en"):
        if not norm(mio.get(k)):
            continue
        otro = next((i for i, p in otros if isinstance(p, dict) and norm(p.get(k)) == norm(mio[k])), None)
        if otro:
            yield k, otro


def plano(s):
    """Texto comparable: sin marcas de Markdown, comillas unificadas, espacios simples, minúsculas."""
    s = re.sub(r"\[\^[^\]]+\]", "", s)
    s = re.sub(r"[*_#>]", "", s)
    s = re.sub(r"[«»“”\"]", '"', s).replace("’", "'").replace("‘", "'")
    s = re.sub(r"\s*(--|—|–)\s*", "—", s)  # Gutenberg escribe -- en el .txt y — en el EPUB
    s = re.sub(r"\s/\s", " ", s)  # un verso citado en una línea: «... in the height, / And in ...»
    # Llamadas de nota y números de verso que el EPUB intercala: «lowest deep[33] 860 there» (Geroncio).
    s = re.sub(r"\[\d+\]|(?<!\S)\d+(?!\S)", " ", s)
    return re.sub(r"\s+", " ", s).strip().lower()


def epub_gutenberg(numero: int) -> Path:
    """El EPUB de Gutenberg, bajado una vez por recepción (revisar y armar usan el mismo) y con
    reintentos: Fabiola (33 MB) se cortó a la mitad el 27-oct-2026."""
    ruta = Path(__file__).resolve().parent.parent / ".entregas" / "_gutenberg" / f"{numero}.epub"
    if ruta.exists() and zipfile.is_zipfile(ruta):
        return ruta
    ruta.parent.mkdir(parents=True, exist_ok=True)
    # Si gutenberg.org cae (503 el 20-nov-2026, la Ilíada de Juan), el mismo archivo está en su
    # espejo oficial aleph.pglaf.org.
    urls = [f"https://www.gutenberg.org/ebooks/{numero}.epub3.images",
            f"https://aleph.pglaf.org/cache/epub/{numero}/pg{numero}-images-3.epub"]
    for url in urls:
        for intento in range(3):
            try:
                req = urllib.request.Request(url, headers={"User-Agent": "book-fetcher/1.0"})
                ruta.write_bytes(urllib.request.urlopen(req, timeout=300).read())
                if zipfile.is_zipfile(ruta):
                    return ruta
            except OSError as e:
                if intento == 2 and url == urls[-1]:
                    raise
                print(f"Reintento {intento + 1} de {url} ({e})")
    raise OSError(f"{urls[-1]} no trajo un EPUB válido")


def texto_epub(ruta):
    with zipfile.ZipFile(ruta) as z:
        partes = [z.read(n).decode("utf-8", "replace") for n in z.namelist() if n.endswith((".xhtml", ".html", ".htm"))]
    # Las etiquetas de bloque separan palabras; las de línea (versalitas, cursiva) no: «I<span>t is</span>».
    t = re.sub(r"</?(p|div|h\d|li|br|tr|td|blockquote)\b[^>]*>", " ", " ".join(partes))
    return html.unescape(re.sub(r"<[^>]+>", "", t))


def medidas_jpeg(ruta):
    b = ruta.read_bytes()
    if b[:2] != b"\xff\xd8":
        return None
    i = 2
    while i < len(b) - 9:
        if b[i] != 0xFF:
            i += 1
            continue
        m = b[i + 1]
        if m in (0xC0, 0xC1, 0xC2):
            return int.from_bytes(b[i + 7:i + 9], "big"), int.from_bytes(b[i + 5:i + 7], "big")
        i += 2 + int.from_bytes(b[i + 2:i + 4], "big")
    return None


# Tapa, página de título o recorte impreso en vez de un cuadro. La misma regla está en
# revisar_duplicados.js (TAPA): se cambian juntas.
TAPA = re.compile(
    r"^\W*(?:detalle de la |detalle del |recortes? (?:de|del|de la) |facsímil de la |reproducción de "
    r"la |falsa )?(?:portada|portadilla|anteportadilla|cubierta|sobrecubierta|contratapa|tapas?|encua"
    r"dernación|forro|carátula|cabecera|encabezado|encabezamiento|apertura|comienzo|inicio|primer fol"
    r"io|primera (?:página|hoja|plana|cara)|página|facsímil|manuscrito|impreso|rótulo|fragmento de la"
    r" página|tipografía|diseño tipográfico|recortes?|título|texto|incipit|montaje)(?![a-záéíóúñ])|cubierta (?:tipogr"
    r"áfica|original)|portada (?:original|tipográfica|impresa)|página de título", re.I)


def dominio_publico(im: dict) -> list:
    """Lo que se le exige al cuadro según su crédito (es): que sea una pintura, grabado, ilustración o
    foto con fecha, de un autor muerto hace más de 70 años (Chile y EE.UU.). Con solo el crédito no se
    sabe la muerte, así que se mide el año de la obra: el primer año suelto del crédito (los números de
    inventario como «1943.3.2763» o «MC0001969» no cuentan). Obra de hace menos de 70 años = error;
    sin año queda como aviso, para mirarlo antes de publicar."""
    import datetime
    cr = im.get("credito")
    cr = cr.get("es", "") if isinstance(cr, dict) else (cr or "")
    if not cr:
        return []
    # Una «cubierta tipográfica» es una tapa con el título ya escrito, no un cuadro: portadas.py le
    # pone el título encima otra vez (lote 21-dic-2026, veinte paquetes de Clodoveo). Tampoco sirve la tapa
    # original, la página de título ni un recorte impreso (él, 26-dic-2026, «Diario de Eva»).
    if TAPA.search(cr):
        return ["ficha: el cuadro es una cubierta con el título escrito; la portada necesita una pintura, "
                "grabado o ilustración sin texto (escena de la obra o paisaje de su lugar)"]
    # Foto reciente que su autor liberó (CC0 o «cedida al dominio público»): se puede usar (Claudel y
    # La dama de Amboto, lote 24-dic-2026).
    if re.search(r"\bCC0\b|cedida al dominio público", cr):
        return []
    anios = [int(a) for a in re.findall(r"(?<![\d./])(1[0-9]{3}|20[0-9]{2})(?![\d.]*\d)", cr)]
    if anios and anios[0] > datetime.date.today().year - 70:
        return [f"ficha: el cuadro es de {anios[0]}; su autor tiene que haber muerto hace más de 70 años"]
    return []


def revisar(carpeta: Path):
    """Devuelve (errores, avisos, ficha)."""
    E, A = [], []
    fj = carpeta / "ficha.json"
    if not fj.exists():
        return [f"falta {fj.name}"], A, None
    try:
        f = json.loads(fj.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        return [f"ficha.json no es JSON válido: {e}"], A, None

    def texto(campo, v):
        if not isinstance(v, str) or not v.strip():
            E.append(f"ficha: «{campo}» vacío")

    def bilingue(campo):
        v = f.get(campo)
        if not isinstance(v, dict):
            E.append(f"ficha: «{campo}» debe ser {{\"es\": ..., \"en\": ...}}")
            return
        for k in ("es", "en"):
            texto(f"{campo}.{k}", v.get(k))
        if re.search(r"[—–]", v.get("es") or ""):
            E.append(f"ficha: «{campo}.es» tiene raya larga o semirraya")

    # El autor va en el idioma del libro: la lista de buscados lo trae en español y en inglés se
    # copió «San John Henry Newman» a la portada (27-oct-2026). --arreglar lo pasa a «Saint».
    if f.get("idioma") == "en" and re.match(r"Sant[ao]? ", f.get("autor") or ""):
        E.append(f"ficha: autor «{f['autor']}» en español en un libro en inglés (Saint ...); se arregla con --arreglar")

    version = f.get("versionDe")
    gutenberg = f.get("gutenberg")
    ids = ids_fenix()
    fid = f.get("id") or ""
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", fid):
        E.append("ficha: «id» debe ir en minúsculas, sin tildes y con guiones (apellido-titulo)")
    if f.get("idioma") not in ("es", "en"):
        E.append("ficha: «idioma» debe ser es o en")
    for c in ("titulo", "autor", "anio"):
        texto(c, f.get(c))
    # 3-dic-2026: «1534 (composición); 1557 (impresión de Rastell)...» desbordaba la línea del
    # autor en celular y frenó la publicación del lote. Un año o un siglo, nada más.
    if isinstance(f.get("anio"), str) and len(f["anio"]) > 20:
        E.append(f"ficha: «anio» debe ser un año o un siglo, sin notas («{f['anio'][:40]}»); las fechas de composición e impresión van en «fuente»")
    for c in ("resumen", "porque"):
        bilingue(c)
    if ids is not None:
        if version and version not in ids:
            E.append(f"ficha: «versionDe» {version} no existe en datos.js")
        if not version and fid in ids:
            E.append(f"ficha: el id {fid} ya existe en datos.js (¿es otra versión? use versionDe)")
    if not version:
        if f.get("categoria") not in CATEGORIAS:
            E.append(f"ficha: «categoria» debe ser una de {sorted(CATEGORIAS)}")
        d = f.get("delibris")
        if d is not None:
            if not isinstance(d, dict) or d.get("valor") not in range(1, 7) or d.get("genero") not in GENEROS or not d.get("url"):
                E.append("ficha: «delibris» debe ser null o {valor 1-6, genero Literatura/Pensamiento/Espiritualidad, url}")
            elif d["valor"] < 5:
                E.append(f"ficha: Delibris lo valora {d['valor']}/6; Fénix solo publica 5 o 6")
        par = f.get("parecidos") or []
        if len(par) < 3:
            A.append("ficha: «parecidos» debería traer tres ids de Fénix")
        if ids is not None:
            # Un lote de entregas puede citarse entre sí: valen los id de las carpetas hermanas.
            # recibir_entrega deja cada zip en .entregas/<zip>/<id>/: valen también los primos.
            padre = carpeta.resolve().parent
            lote = {p.name for d in (padre, *padre.parent.iterdir()) if d.is_dir()
                    for p in d.iterdir() if p.is_dir()}
            for p in par:
                if p not in ids and p not in lote:
                    E.append(f"ficha: el parecido {p} no existe en datos.js ni en el lote")

    # «porque» copiado de otra ficha: el lote del 11-dic-2026 trajo fichas con el «porque» de otra
    # obra del mismo autor, y salían publicadas así.
    for k, otro in porques_repetidos(f, carpeta):
        E.append(f"ficha: «porque.{k}» es idéntico al de {otro}; escribe uno propio de esta obra")

    # El cuadro depende de llegar a Wikimedia Commons, que algunos agentes tienen bloqueado: cuadro.jpg
    # y el crédito pueden quedar pendientes, pero la url no: con ella recibir_entrega.py baja el cuadro
    # solo (lote 11-dic-2026: paquetes sin url obligaron a buscar cada cuadro a mano).
    # «credito» (raíz) es el nombre de quien encuadernó, en texto. El lote del 15-dic-2026 trajo un
    # dict con el crédito del traductor y recibir_entrega.py se caía; ahora se ignora con este aviso.
    if f.get("credito") is not None and not isinstance(f.get("credito"), str):
        A.append("ficha: «credito» es tu nombre como encuadernador, en texto; el traductor va en «fuente». Se ignoró")

    im = f.get("imagen") or {}
    if not isinstance(im.get("credito"), dict) or not all(im["credito"].get(k) for k in ("es", "en")):
        A.append("pendiente para Fénix: «imagen.credito» (es y en)")
    # Commons no es requisito: sirve la página de origen de cualquier imagen de dominio público (museo
    # con acceso abierto como el Met o la NGA, Gutenberg, una biblioteca). Commons se exige solo si el
    # paquete no trae cuadro.jpg, porque es lo único de donde recibir_entrega.py sabe bajarlo (él,
    # 22-dic-2026: se iban a devolver 74 portadas por el enlace, y 73 traían la imagen).
    url = im.get("url") or ""
    de_commons = re.search(r"commons\.wikimedia\.org/wiki/(File|Archivo):", url)
    tiene_cuadro = (carpeta / "cuadro.jpg").exists()
    if not tiene_cuadro and not de_commons:
        E.append("ficha: falta cuadro.jpg; mándalo en el paquete o pon en «imagen.url» la página del cuadro "
                 "en Wikimedia Commons (https://commons.wikimedia.org/wiki/File:...) para que lo bajemos")
    elif not re.match(r"https?://", url):
        E.append("ficha: «imagen.url» debe ser la página de origen del cuadro (museo, biblioteca, Gutenberg o Commons)")
    E.extend(dominio_publico(im))
    if im.get("credito") and not re.search(r"(?<![\d./])1[0-9]{3}(?![\d.]*\d)", json.dumps(im.get("credito"), ensure_ascii=False)):
        A.append("el crédito del cuadro no trae año: confirma que el autor murió hace más de 70 años")
    for k in ("cx", "cy"):
        if not isinstance(im.get(k, 0.5), (int, float)) or not 0 <= im.get(k, 0.5) <= 1:
            E.append(f"ficha: «imagen.{k}» va de 0 a 1")
    cuadro = carpeta / "cuadro.jpg"
    if not cuadro.exists():
        A.append("pendiente para Fénix: cuadro.jpg")
    else:
        m = medidas_jpeg(cuadro)
        if not m:
            A.append("pendiente para Fénix: cuadro.jpg no es un JPEG")
        elif m[0] < 1200 and m[1] < 1800:
            A.append(f"cuadro.jpg mide {m[0]}x{m[1]}; mejor desde 1200 px de ancho")
    fu = f.get("fuente") or {}
    if not fu.get("texto") or not fu.get("url"):
        E.append("ficha: «fuente» necesita texto y url")

    citas = f.get("citas") or []
    if not 3 <= len(citas) <= 5:
        E.append(f"ficha: trae {len(citas)} citas; van de 3 a 5")
    # Cada cita se lee sola: frase completa, nunca cortada a un largo fijo (él, 7-dic-2026).
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from citas import cita_cortada
    for c in citas:
        if cita_cortada(c):
            E.append(f"cita cortada ({cita_cortada(c)}): «{c[:70]}»; va la frase entera")

    informe = carpeta / "INFORME.md"
    if not informe.exists():
        E.append("falta INFORME.md")
    elif len(informe.read_text(encoding="utf-8").splitlines()) > 60:
        A.append("INFORME.md pasa de 60 líneas; resúmelo")

    tdir = carpeta / "texto"
    if gutenberg:
        if not isinstance(gutenberg, int):
            E.append("ficha: «gutenberg» es el número del libro (entero)")
        if tdir.exists():
            A.append("vía A (Gutenberg): la carpeta texto/ sobra")
        # Las citas se cotejan con el EPUB que bajará Fénix, no con el HTML que leyó el agente
        # (Ligorio, 25-oct-2026: una comilla de cierre fuera de lugar frenó la recepción).
        if isinstance(gutenberg, int):
            try:
                base = plano(texto_epub(epub_gutenberg(gutenberg)))
                for c in citas:
                    # Una capital de adorno puede venir aparte de su palabra («P» + «ARÍS es teatro»
                    # en *Azul*, 20-nov-2026): se acepta la cita sin su primera letra.
                    if plano(c) not in base and plano(c)[1:] not in base:
                        E.append(f"cita que no está en el EPUB de Gutenberg: «{c[:70]}...»")
            except OSError as e:
                A.append(f"no se pudo bajar el EPUB de Gutenberg ({e}); las citas no se cotejaron:"
                         " cópialas del EPUB, no del HTML")
        return E, A, f

    ep = f.get("epub") or {}
    for k in CAMPOS_EPUB:
        if k not in ep:
            E.append(f"ficha: falta «epub.{k}»")
    bilingue("editorial")
    mds = sorted(p for p in tdir.glob("*.md") if p.name != "nota.md") if tdir.exists() else []
    if not mds:
        E.append("falta texto/ con el libro en Markdown (o «gutenberg» si es la vía A)")
        return E, A, f
    if not (tdir / "nota.md").exists():
        E.append("falta texto/nota.md («Nota de esta edición»)")
    todo = ""
    antiguas = []
    for p in mds:
        t = p.read_text(encoding="utf-8")
        todo += "\n" + t
        llamadas = set(re.findall(r"\[\^([^\]]+)\](?!:)", t))
        defs = set(re.findall(r"^\[\^([^\]]+)\]:", t, re.M))
        if llamadas - defs:
            E.append(f"{p.name}: notas sin texto {sorted(llamadas - defs)}")
        if f.get("idioma") == "es":
            # La raya larga (—) del libro sigue al original, en incisos y diálogos: no se rechaza
            # (él, *Al faro*, 13-dic-2026: «para los libros, lo más importante es la fidelidad al
            # original»; la regla «nunca raya» es de sus correos). La semirraya (–) sí, que en
            # español no abre incisos ni diálogos. Una línea con menos de la mitad de letras no es
            # prosa (criptograma de «El escarabajo de oro», 4-dic-2026): no cuenta.
            n = sum(len(re.findall(r"–", ln)) for ln in t.split("\n")
                    if sum(ch.isalpha() for ch in ln) * 2 >= len(ln.strip())
                    and not (re.search(r"\b(the|and|of|from|by|with|to|east|west|north|south)\b", ln) and not re.search(r"[áéíóúñ¿¡«]", ln)))
            if n:
                E.append(f"{p.name}: {n} semirrayas (en español, raya larga «—» o guion, según el caso)")
            n = t.count('"')
            if n:
                A.append(f"{p.name}: {n} comillas rectas (en español van «»)")
            n = len(re.findall(r"“[^”«»\n]*»|«[^»“”\n]*”", t))
            if n:
                A.append(f"{p.name}: {n} citas que abren con un tipo de comilla y cierran con otro (“...» o «...”)")
            # En un tratado de ortografía o gramática, la forma antigua en cursiva es el ejemplo mismo
            # («*dió, pié, fuí*»): no se toca (lote 24-dic-2026).
            antiguas += ANTIGUAS.findall(sin_ejemplos(t, f))
        for patron, que in ((r"Project Gutenberg|\*\*\* ?(START|END) OF", "restos de Gutenberg"),
                            (r"\[Illustration|\[Ilustraci", "marcas de ilustración"),
                            (r"^\s*\d{1,4}\s*$", "líneas que son solo un número (¿páginas?)"),
                            (r"\w-\n\w", "palabras cortadas con guion al final de línea")):
            n = len(re.findall(patron, t, re.M))
            if n:
                A.append(f"{p.name}: {n} {que}")
    if antiguas:
        E.append(f"texto: {len(antiguas)} tildes de la ortografía antigua ({', '.join(sorted(set(antiguas))[:5])}...);"
                 " hoy: fue, dio, solo, este, volviose. Se quitan solas con --arreglar")
    if not re.search(r"^## ", todo, re.M):
        E.append("texto/: ningún capítulo empieza con «## »")
    base = plano(todo)
    for c in citas:
        if plano(c) not in base:
            E.append(f"cita que no está en el texto: «{c[:70]}...»")
    palabras = len(re.sub(r"[#*>\[\]^]", " ", todo).split())
    A.append(f"texto: {len(mds)} archivos, {palabras} palabras")
    return E, A, f


def main():
    args = [a for a in sys.argv[1:] if a != "--arreglar"]
    if len(args) != 1:
        sys.exit(__doc__)
    carpeta = Path(args[0])
    if "--arreglar" in sys.argv and (carpeta / "ficha.json").exists():
        arreglar(carpeta)
    E, A, _ = revisar(carpeta)
    for a in A:
        print("AVISO:", a)
    for e in E:
        print("ERROR:", e)
    if E:
        sys.exit(f"{len(E)} errores: corrígelos y vuelve a revisar.")
    print("Entrega lista.")


if __name__ == "__main__":
    main()
