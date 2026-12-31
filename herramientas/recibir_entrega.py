# -*- coding: utf-8 -*-
"""Recibe el paquete de un encuadernador y deja el libro listo para publicar.

    python herramientas/recibir_entrega.py <paquete.zip | carpeta> [...]
    python herramientas/recibir_entrega.py --gmail
    python herramientas/recibir_entrega.py --gmail "from:jialcalde newer_than:3d"
    python herramientas/recibir_entrega.py --gmail --drive [--excluir "Clodoveo"]

Recibe varios paquetes de una vez. Con --gmail baja a .entregas/ los .zip de los correos de
la casilla personal que calcen con la búsqueda (sola: todo .zip de los últimos 14 días, con
cualquier asunto; los que no traen ficha.json se saltan). Salta
los que ya están publicados, no se detiene si uno falla, calla la salida de los pasos que salen
bien y cierra con una línea por libro, gen_estaticos.js, el resumen y porque de cada libro listo
y una hoja de contacto de sus primeras páginas: lo que queda es mirarla, auditar-teologia y
sesion.py publicar.

1. Descomprime en .entregas/<nombre>/ y corre herramientas/revisar_entrega.py (se detiene si hay
   errores). Si un id llega por correo y por Drive, vale el envío más reciente.
1b. Antes de armar nada: revisar_duplicados.js --ficha (también la obra que contiene a otra) y
   revisar_delibris.js --ficha (valor bajo 5 = DEVOLVER; si el índice lo valora, lo completa), y el
   cuadro se baja de imagen.url (Commons, ?width=1600) si falta, es chico o no calza.
2. Arma el EPUB en libros/<id>.epub: vía A, baja el de Project Gutenberg y le quita encabezado,
   licencia y marca (sin_gutenberg.py); vías B, C y D, copia
   texto/ a editorial/<id>/ y lo arma con md_a_epub.py.
3. Agrega la ficha al final de `libros` en datos.js, saca el libro de `buscados` y pone la fecha.
4. Portada con el cuadro (portadas.py --epub), exlibris, crédito de la portada, PDF y revisión
   de duplicados.

Arma varios libros a la vez (--trabajadores N; por defecto, núcleos - 1): la bajada, las
comprobaciones y lo que se escribe en datos.js van en serie en el proceso principal; EPUB, portada,
ex libris, crédito, PDF y guardia, en paralelo (recibir_todos). Si se corta, la próxima corrida saca
las fichas de los libros que quedaron a medio armar (.entregas/_en_curso.json) y los rehace.

Una versión en otro idioma (`versionDe`) va igual, pero entra a `versiones` de esa ficha. Lo que
queda a mano: auditar-teologia sobre resumen y «por qué leerlo» si el libro es de fe, y
sesion.py publicar.
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request
import zipfile
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from revisar_entrega import epub_gutenberg, plano, revisar, texto_epub  # noqa: E402
import sin_gutenberg  # noqa: E402

RAIZ = Path(__file__).resolve().parent.parent
PY = sys.executable
# Resguardo de la búsqueda de Gmail y del listado de Drive: se pagina todo hasta acá y, si se
# llega, se avisa fuerte (el 21-dic-2026 el tope de 500 se topó justo).
TOPE_BUSQUEDA = 5000
MESES = "ene feb mar abr may jun jul ago sep oct nov dic".split()


def correr(*args):
    """Calla lo que sale bien (cada línea leída cuesta tokens); si falla, muestra el final."""
    r = subprocess.run([str(a) for a in args], cwd=RAIZ, capture_output=True, text=True,
                       encoding="utf-8", errors="replace")
    if r.returncode:
        cola = "\n".join((r.stdout + r.stderr).strip().splitlines()[-25:])
        raise RuntimeError(f"{' '.join(str(a) for a in args[1:3])} falló:\n{cola}")


def arreglar_notas(epub: Path) -> None:
    """Quita la cursiva de las notas sin revisar el libro: `revisar_libros.py --arreglar` también
    revisa y sale con error ante cualquier hallazgo (mayúscula de Dios), antes de rehacer el PDF.
    La revisión completa va después, sobre el EPUB y el PDF ya hechos."""
    sys.path.insert(0, str(RAIZ / "herramientas"))
    from revisar_libros import sin_cursiva_en_notas
    sin_cursiva_en_notas(epub)


def desde_integracion(c: Path):
    """Paquete con `ficha-integracion.json` e `instalar.py` (edición para una ficha con `archivos: {}`,
    con libros/, editorial/<id>/, img/cuadros/ y lecturas/ como en el repo). El instalar.py no se
    corre: se deja la carpeta como la espera preparar_edicion. 38 ediciones del 4-dic-2026 salían
    «.zip ajenos a Fénix»."""
    fi = c / "ficha-integracion.json"
    if not fi.exists() or (c / "ficha.json").exists():
        return
    f = json.loads(fi.read_text(encoding="utf-8"))
    i = f["id"]
    for ext in ("epub", "pdf"):
        shutil.copyfile(c / f["archivos"][ext], c / f"{i}.{ext}")
    if (c / "editorial" / i).is_dir() and not (c / "texto").exists():
        shutil.copytree(c / "editorial" / i, c / "texto")
    cuadro = next((p for p in (c / "img" / "cuadros").glob("*.jpg")), None) if (c / "img" / "cuadros").is_dir() else None
    if cuadro and not (c / "cuadro.jpg").exists():
        shutil.copyfile(cuadro, c / "cuadro.jpg")
    ficha = {k: f[k] for k in ("id", "anio", "fuente", "citas", "imagen", "editorial", "autor", "resumen", "porque") if k in f}
    if f.get("lecturaCompleta") and (c / "lecturas").is_dir():
        ficha["lectura"] = [p.name for p in (c / "lecturas").glob(f"{i}.*.json")]
    (c / "ficha.json").write_text(json.dumps(ficha, ensure_ascii=False, indent=2), encoding="utf-8")


def libros_en(c: Path) -> list[Path]:
    """Un paquete puede traer varios libros, cada uno en su carpeta con ficha.json
    («Clasicos-Fenix»: 21 paquetes devueltos por «falta ficha.json», 4-dic-2026)."""
    for p in [c, *(p for p in c.iterdir() if p.is_dir())]:
        desde_integracion(p)
    if (c / "ficha.json").exists():
        return [c]
    varios = sorted(p for p in c.iterdir() if p.is_dir() and (p / "ficha.json").exists())
    return varios or [c]


def es_entrega(z: Path) -> bool:
    """Un .zip es entrega si trae ficha.json, directo o dentro de un zip interno (zip de zips)."""
    if not zipfile.is_zipfile(z):
        return False
    import io
    with zipfile.ZipFile(z) as zf:
        nombres = zf.namelist()
        if any(n.endswith(("ficha.json", "ficha-integracion.json")) for n in nombres):
            return True
        return any(zipfile.is_zipfile(io.BytesIO(zf.read(n))) and es_entrega(io.BytesIO(zf.read(n)))
                   for n in nombres if n.lower().endswith(".zip"))


def desempacar(origen: Path) -> Path:
    if origen.is_dir():
        return origen
    # Solo el hash del adjunto: con el nombre del libro dos veces más, la ruta pasaba los
    # 260 caracteres de Windows y extractall fallaba (Cocotología, 3-dic-2026).
    # Un correo con varios zip comparte el hash: sin el sufijo, cada zip borraba al anterior
    # (Poe: «falta ficha.json» en dos de tres, 4-dic-2026).
    sufijo = hashlib.sha256(origen.name.encode("utf-8")).hexdigest()[:6]
    # Fuera de la copia, en el temporal corto: ids de 156 caracteres («villarino-diario-del-piloto-...»)
    # dejan <id>/ficha.json en 167 y bajo .sesiones\<tema>\.entregas pasaban los 260 (9-dic-2026).
    destino = Path(tempfile.gettempdir()) / "fx" / RAIZ.name / f"{origen.stem.split('__')[0][:16]}-{sufijo}"
    if destino.exists():
        shutil.rmtree(destino)
    with zipfile.ZipFile(origen) as z:
        z.extractall(destino)
    # Un zip de zips (tandas de Drive: «Undécima A», «5 pendientes de Jaime», 7-dic-2026): cada
    # zip de adentro se abre en su carpeta, que libros_en recorre como un libro más. Pueden venir
    # en una subcarpeta («ZIP individuales/», tandas de Clodoveo, 9-dic-2026).
    for n, interno in enumerate(sorted(destino.rglob("*.zip"))):
        tmp = destino / f"_z{n}"
        with zipfile.ZipFile(interno) as z:
            z.extractall(tmp)
        interno.unlink()
        hijos = [p for p in tmp.iterdir() if p.is_dir() and p.name != "texto"]
        if not (tmp / "ficha.json").exists() and len(hijos) == 1:
            hijos[0].rename(destino / hijos[0].name)
            shutil.rmtree(tmp)
        else:
            tmp.rename(destino / interno.stem[:40])
    for d in [p for p in destino.iterdir() if p.is_dir() and not any(p.iterdir())]:
        d.rmdir()
    # El zip puede traer la carpeta <id>/ adentro o los archivos sueltos.
    hijos = [p for p in destino.iterdir() if p.is_dir() and p.name != "texto"]
    return hijos[0] if not (destino / "ficha.json").exists() and len(hijos) == 1 else destino


def armar_epub(c: Path, f: dict, nombre: str) -> Path:
    epub = RAIZ / "libros" / f"{nombre}.epub"
    if f.get("gutenberg"):
        shutil.copyfile(epub_gutenberg(f["gutenberg"]), epub)
        if (quedan := sin_gutenberg.limpiar(epub)):
            sys.exit(f"Quedan menciones a Gutenberg en el EPUB: {quedan[:3]}")
        import indice
        if indice.indice_suelto(epub):  # la guardia pide el nav y no la lista suelta de Gutenberg
            indice.rehacer(epub)
        base = plano(texto_epub(epub))
        # Sin su primera letra vale también: capital de adorno aparte (revisar_entrega.py).
        faltan = [x for x in f["citas"] if plano(x) not in base and plano(x)[1:] not in base]
        if faltan:
            sys.exit(f"Citas que no están en el EPUB de Gutenberg: {faltan}")
        return epub
    ed = RAIZ / "editorial" / nombre
    if ed.exists():
        shutil.rmtree(ed)
    shutil.copytree(c / "texto", ed)
    e = f["epub"]
    # En la portadilla va el encuadernador si pidió crédito; si no, Proyecto Fénix.
    editor = encuadernador(f) or e.get("editor") or "Proyecto Fénix"
    args = [PY, "herramientas/md_a_epub.py", ed, epub, "--titulo", e["titulo"], "--autor", e["autor"],
            "--subtitulo", e["subtitulo"], "--original", e["original"], "--idioma", f["idioma"],
            "--editor", editor, "--derechos", e["derechos"]]
    if not e.get("traduccionFenix"):
        args.append("--sin-traduccion")
    correr(*args)
    return epub


def encuadernador(f: dict) -> str:
    """«credito» es el nombre del encuadernador, en texto. Un dict {es, en} es otra cosa (crédito
    del traductor, que ya va en «fuente»): se ignora. Crátilo, 15-dic-2026: salía el dict crudo
    en la portadilla."""
    q = f.get("credito")
    return q.strip() if isinstance(q, str) else ""


def con_credito(f: dict):
    """El nombre del encuadernador, si lo pidió, va al final de lo que hizo Fénix."""
    ed, quien = f.get("editorial"), encuadernador(f)
    if ed and quien:
        ed = {"es": ed["es"].rstrip(".") + f". Edición al cuidado de {quien.rstrip('.')}.",
              "en": ed["en"].rstrip(".") + f". Edited by {quien.rstrip('.')}."}
    return ed


def js(v):
    return json.dumps(v, ensure_ascii=False)


def ficha_js(f: dict, epub: Path) -> str:
    i = f["id"]
    im = f["imagen"]
    citas = ",\n".join(f"        {js(x)}" for x in f["citas"])
    campos = [
        ("id", js(i)), ("titulo", js(f["titulo"])), ("autor", js(f["autor"])), ("anio", js(f["anio"])),
        ("idioma", js(f["idioma"])), ("categoria", js(f["categoria"])), ("recomendado", "false"),
        ("resumen", js(f["resumen"])), ("porque", js(f["porque"])),
        ("imagen", js({"src": f"img/portadas/{i}.jpg", "credito": im["credito"], "url": im["url"]})),
        ("citas", f"[\n{citas}\n      ]"),
        ("archivos", js({"epub": f"libros/{epub.name}", "pdf": f"libros/{epub.stem}.pdf"})),
        ("fuente", js(f["fuente"])), ("delibris", js(f.get("delibris"))),
    ]
    ed = con_credito(f)
    if ed:
        campos.append(("editorial", js(ed)))
    elif encuadernador(f):
        campos.append(("encuadernador", js(encuadernador(f))))
    campos.append(("parecidos", js(f.get("parecidos") or [])))
    return "    {\n" + ",\n".join(f"      {k}: {v}" for k, v in campos) + "\n    }"


def tramo_ficha(t: str, id_: str):
    """Inicio y fin (el "\\n    }" que la cierra) de la ficha `id_` en datos.js, o None."""
    # Hay fichas con las claves entre comillas ("id": ...): 5 de 339 (Rimas de Bécquer, 4-dic-2026).
    i = max(t.find(f'\n      id: "{id_}",'), t.find(f'\n      "id": "{id_}",'))
    if i < 0:
        return None
    return i, t.index("\n    }", i)


def ya_publicado(f: dict) -> bool:
    t = (RAIZ / "datos.js").read_text(encoding="utf-8")
    if not f.get("versionDe"):
        return tramo_ficha(t, f["id"]) is not None
    tr = tramo_ficha(t, f["versionDe"])
    # Solo dentro de `versiones`: el resumen también trae «en:» con la misma sangría y daba por publicada
    # una versión que no existía (Introduction to the Devout Life, 26-dic-2026).
    vs = tr and re.search(r'\n      "?versiones"?: \{(.*)', t[tr[0]:tr[1]], re.S)
    return bool(vs) and re.search(rf'(?:\n        |^ ?)"?{f["idioma"]}"?: ', vs.group(1)) is not None


def agregar_version(t: str, f: dict, v: dict, deshacer: list | None = None) -> str:
    tr = tramo_ficha(t, f["versionDe"])
    if not tr:
        raise RuntimeError(f"versionDe {f['versionDe']} no está en datos.js")
    ini, fin = tr
    linea = f"{f['idioma']}: {js(v)}"
    m = re.search(r"\n      versiones: \{", t[ini:fin])
    if m:
        p, nuevo = ini + m.end(), f"\n        {linea},"
    else:
        p, nuevo = fin, f",\n      versiones: {{\n        {linea}\n      }}"
    if deshacer is not None:
        deshacer.append([nuevo, ""])
    return t[:p] + nuevo + t[p:]


def leer_datos() -> str:
    return (RAIZ / "datos.js").read_text(encoding="utf-8")


def escribir_datos(t: str) -> None:
    """datos.js de una vez: en la recepción en paralelo los trabajadores lo leen (portadas, crédito,
    guardia) mientras el proceso principal suma fichas. Con los finales de línea de write_text."""
    from atomico import escribir
    escribir(RAIZ / "datos.js", t.replace("\n", os.linesep))


def deshacer_en(t: str, pares: list) -> tuple[str, int]:
    """Aplica al revés los cambios anotados (texto nuevo -> texto viejo), cada uno una vez si está."""
    n = 0
    for nuevo, viejo in reversed(pares):
        if nuevo and t.count(nuevo) == 1:
            t, n = t.replace(nuevo, viejo, 1), n + 1
    return t, n


def agregar_a_datos(f: dict, epub: Path, v: dict | None = None, deshacer: list | None = None):
    """datos.js con la ficha (o la versión) sumada; no lo escribe. En `deshacer` anota (texto nuevo,
    texto viejo) de cada cambio, para sacarla si el libro falla después o la recepción se corta."""
    t = leer_datos()
    if v is None:
        fin = t.rfind("\n  ],", 0, t.index("\n  buscados:"))
        nuevo = ",\n" + ficha_js(f, epub)
        if deshacer is not None:
            deshacer.append([nuevo, ""])
        t = t[:fin] + nuevo + t[fin:]
    else:
        t = agregar_version(t, f, v, deshacer)
    hoy = date.today()
    t = re.sub(r'actualizado: "[^"]*"', f'actualizado: "{hoy.day}-{MESES[hoy.month - 1]}-{hoy.year}"', t, count=1)
    # En buscados se saca solo el título de ese idioma (la obra se sigue buscando en el otro); sin
    # títulos, la línea entera. Se compara sin subtítulo, como el sitio («...Thursday: A Nightmare»).
    tit, idioma = plano(f["titulo"].split(":")[0]), f["idioma"]
    lineas = t.split("\n")
    salida = []
    for k, ln in enumerate(lineas):
        m = re.match(r'(\s*\{ titulo: )(\{[^}]*\})(.*)', ln)
        if m:
            ts = json.loads(m.group(2))
            if plano(ts.get(idioma, "").split(":")[0]) == tit:
                del ts[idioma]
                print(f"Sacado de buscados ({idioma}):", f["titulo"])
                if not ts:
                    # Para deshacer una línea borrada se ancla en la anterior y la siguiente.
                    if deshacer is not None and 0 < k < len(lineas) - 1:
                        deshacer.append([f"{salida[-1]}\n{lineas[k + 1]}", f"{salida[-1]}\n{ln}\n{lineas[k + 1]}"])
                    continue
                nueva = m.group(1) + js(ts) + m.group(3)
                if deshacer is not None:
                    deshacer.append([nueva, ln])
                ln = nueva
        salida.append(ln)
    return "\n".join(salida)  # lo escribe recibir_todos, después de anotarlo en el diario


def bajar_cuadro(cuadro: Path, archivo: str) -> None:
    """Deja en `cuadro` el de Commons (miniatura de 1600 px) si falta, no es imagen, es chico o su
    proporción no calza con la del archivo de Commons (otro cuadro u otro recorte). Lote 11-dic-2026:
    paquetes sin cuadro.jpg o con uno ajeno a su url se arreglaban a mano, uno por uno."""
    import io
    import urllib.parse
    from PIL import Image
    archivo = urllib.parse.quote(urllib.parse.unquote(archivo).replace(" ", "_"))
    baja = f"https://commons.wikimedia.org/wiki/Special:FilePath/{archivo}?width=1600"
    req = urllib.request.Request(baja, headers={"User-Agent": "book-fetcher/1.0"})
    # Con varios trabajadores a la vez, Commons responde 429 (demasiadas solicitudes): se reintenta
    # con espera creciente, respetando Retry-After (lote 21-dic-2026: dos Alcott fallaron por eso).
    import time
    import urllib.error
    for intento in range(6):
        try:
            nuevo = Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=120).read()))
            break
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and intento < 5:
                espera = e.headers.get("Retry-After") if e.headers else None
                time.sleep(int(espera) if espera and espera.isdigit() else 10 * 2 ** intento)
                continue
            if cuadro.exists():
                return
            raise RuntimeError(f"no se pudo bajar el cuadro de {baja} ({e})")
        except OSError as e:
            if cuadro.exists():
                return  # sin red o Commons caído: queda el del paquete
            raise RuntimeError(f"no se pudo bajar el cuadro de {baja} ({e})")
    motivo = None
    # Un PDF, DjVu o TIFF de Commons es un libro escaneado: su miniatura es la primera página (en
    # blanco o la tapa), no la lámina que el encuadernador recortó. Si el paquete trae una imagen,
    # vale esa (Stevenson y Bello, lote 11-dic-2026: portadas en blanco y de papel jaspeado).
    varias_paginas = urllib.parse.unquote(archivo).lower().endswith((".pdf", ".djvu", ".tif", ".tiff"))
    try:
        with Image.open(cuadro) as viejo:
            w, h = viejo.size
        if varias_paginas:
            pass
        elif w < 1200 and h < 1800 and nuevo.width > w:
            motivo = f"el del paquete mide {w}x{h}"
        elif abs(w / h - nuevo.width / nuevo.height) > 0.03 * nuevo.width / nuevo.height:
            motivo = f"el del paquete ({w}x{h}) no calza con la proporción del de Commons"
    except FileNotFoundError:
        motivo = "el paquete no trae cuadro.jpg"
    except OSError:
        motivo = "cuadro.jpg no es una imagen"
    if motivo:
        print(f"Cuadro bajado de Commons ({motivo}): {urllib.parse.unquote(archivo)}")
        nuevo.convert("RGB").save(cuadro, "JPEG", quality=90)


def cuadro_de_fenix(cuadro: Path) -> bool:
    """El cuadro es copia exacta de uno de img/cuadros: ya se bajó y revisó con otra ficha, y no se
    pide de nuevo a Commons (702 paquetes con pinturas del catálogo, 24-dic-2026)."""
    if not cuadro.exists():
        return False
    n = cuadro.stat().st_size
    return any(p.stat().st_size == n and p.read_bytes() == cuadro.read_bytes()
               for p in (RAIZ / "img" / "cuadros").glob("*.jpg"))


def asegurar_cuadro(c: Path, f: dict) -> dict:
    """El cuadro es lo único que el encuadernador puede dejar pendiente: se baja de imagen.url o,
    sin cuadro elegido, se detiene antes de tocar datos.js para completarlo en la carpeta."""
    im = f.get("imagen") or {}
    cuadro = c / "cuadro.jpg"
    m = re.search(r"commons\.wikimedia\.org/wiki/(?:File|Archivo):([^#?]+)", im.get("url") or "")
    # «cuadro.recortado» en el paquete: el recorte se hizo a propósito en Fénix (márgenes, letras).
    if m and not cuadro_de_fenix(cuadro) and not (c / "cuadro.recortado").exists():
        bajar_cuadro(cuadro, m.group(1))
    falta = [k for k in ("credito", "url") if not im.get(k)]
    if not cuadro.exists() or falta:
        sys.exit(f"Falta el cuadro de la portada ({', '.join(falta) or 'cuadro.jpg'}): elígelo, "
                 f"completa «imagen» en {c / 'ficha.json'} (y cuadro.jpg) y vuelve a correr con {c}")
    return im


def poner_campo(bloque: str, campo: str, valor: str) -> str:
    """Reemplaza (o agrega antes de `parecidos`, o al final) un campo de primer nivel de una ficha."""
    patron = rf'(?ms)^      "?{campo}"?: .+?(?=,\n      "?[A-Za-z_]\w*"?:|\Z)'
    q = '"' if re.search(r'(?m)^      "id": ', bloque) else ""
    if re.search(patron, bloque):
        return re.sub(patron, lambda _: f"      {q}{campo}{q}: {valor}", bloque, count=1)
    m = re.search(r'(?m),\n      "?parecidos"?: ', bloque)
    p = m.start() if m else len(bloque)
    return bloque[:p] + f",\n      {q}{campo}{q}: {valor}" + bloque[p:]


def rearmar_si_prosa_como_verso(c: Path, i: str):
    """El EPUB del paquete puede venir de un md_a_epub viejo: nombre del personaje y su parlamento en
    prosa quedan como un solo bloque «verso» y la guardia lo rechaza. Si es el caso, se rearma desde
    texto/ con el md_a_epub de hoy, con los metadatos del propio EPUB (titulo, autor, subtitulo,
    editor, idioma, derechos, fuente). Arreglo general, 4-dic-2026 (Olmedo y Don Álvaro, que
    quedaron fuera del lote por «párrafos de prosa armados como verso»)."""
    epub = c / f"{i}.epub"
    r = subprocess.run([PY, str(RAIZ / "herramientas" / "revisar_libros.py"), str(epub)], cwd=RAIZ,
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
    if "prosa armados como verso" not in r.stdout + r.stderr:
        return
    with zipfile.ZipFile(epub) as z:
        opf = z.read("OEBPS/content.opf").decode("utf-8")
        porta = z.read("OEBPS/portadilla.xhtml").decode("utf-8")
    import html as _h
    def dc(k):
        m = re.search(rf"<dc:{k}>(.*?)</dc:{k}>", opf, re.S)
        return _h.unescape(m.group(1).strip()) if m else ""
    def t(n):
        m = re.search(rf'<p class="t{n}">(.*?)</p>', porta, re.S)
        return _h.unescape(m.group(1).strip()) if m else ""
    editor = re.sub(r"^Edición al cuidado de\s*", "", t(4)) or "Proyecto Fénix"
    nuevo = c / "nuevo" / f"{i}.epub"
    args = [PY, "herramientas/md_a_epub.py", c / "texto", nuevo, "--titulo", dc("title"),
            "--autor", dc("creator"), "--subtitulo", t(3), "--original", dc("source"),
            "--idioma", dc("language") or "es", "--editor", editor, "--derechos", dc("rights")]
    if "Proyecto Fénix (traducción)" not in opf:
        args.append("--sin-traduccion")
    if args[-1] == "--sin-traduccion" and "Proyecto Fénix" in t(3):
        args[args.index("--subtitulo") + 1] = "Edición íntegra"
    correr(*args)
    nuevo.replace(epub)
    nuevo.parent.rmdir()
    sj = json.loads((c / "sumas.json").read_text(encoding="utf-8"))
    if epub.name in sj:
        sj[epub.name] = hashlib.sha256(epub.read_bytes()).hexdigest()
        (c / "sumas.json").write_text(json.dumps(sj, ensure_ascii=False, indent=2), encoding="utf-8")


def preparar_edicion(c: Path, f: dict) -> str | dict:
    """Edición propia, ya armada (EPUB y PDF), para una ficha que hasta hoy solo enlazaba afuera
    (`archivos: {}`). Llegan en paquetes de varios libros con `instalar-lote.py`, que no se corre:
    se hace aquí, con las mismas comprobaciones y la regla de la ficha con edición propia (sin
    `externos`, con `editorial`). 32 ediciones del 4-dic-2026 salían «ya estaba publicado».
    Esta es la parte en serie (comprobaciones y ficha en datos.js); devuelve la línea DEVOLVER o
    el trabajo para armar_edicion."""
    i = f["id"]
    sumas = json.loads((c / "sumas.json").read_text(encoding="utf-8"))
    mal = [n for n, h in sumas.items() if hashlib.sha256((c / n).read_bytes()).hexdigest() != h]
    if mal:
        return "DEVOLVER: sumas que no calzan: " + ", ".join(mal[:5])
    rearmar_si_prosa_como_verso(c, i)
    # Con «actualiza_portada: false» el paquete no trae cuadro: va el de la ficha (Poe, Ion,
    # 4-dic-2026, «FALLÓ: ... cuadro.jpg»).
    previo = RAIZ / "img" / "cuadros" / f"{i}.jpg"
    if not (c / "cuadro.jpg").exists() and previo.exists():
        shutil.copyfile(previo, c / "cuadro.jpg")
    # Sin «imagen» en el paquete se queda la portada de la ficha (Lope, El remedio en su desdicha,
    # 4-dic-2026): sin esto, «Falta el cuadro de la portada».
    if not f.get("imagen") and previo.exists():
        t0 = (RAIZ / "datos.js").read_text(encoding="utf-8")
        a, b = tramo_ficha(t0, i)
        m = re.search(r'(?m)^      "?imagen"?: (\{.*\}),?$', t0[a:b])
        if m:
            f["imagen"] = json.loads(m.group(1))
            shutil.copyfile(previo, c / "cuadro.jpg")
    asegurar_cuadro(c, f)
    t = leer_datos()
    ini, fin = tramo_ficha(t, i)
    bloque = viejo_bloque = t[ini + 1:fin]
    epub = RAIZ / "libros" / f"{i}.epub"
    pdf = epub.with_suffix(".pdf")
    fuente = f["fuente"]["texto"].rstrip(".")
    if f.get("editorial"):
        editorial = f["editorial"]
    # El del paquete: es el que se copia a libros/ al armar (en el trabajador).
    elif re.search(r"traducci[oó]n de proyecto f[eé]nix", texto_epub(c / f"{i}.epub"), re.I):
        editorial = {"es": f"Traducción de Proyecto Fénix, directa del original ({fuente}).",
                     "en": f"A Proyecto Fénix translation made directly from the original ({fuente})."}
    else:
        editorial = {"es": f"Edición de Proyecto Fénix, sobre {fuente}.",
                     "en": f"Proyecto Fénix edition, based on {fuente}."}
    im = f["imagen"]
    campos = {"archivos": js({"epub": f"libros/{epub.name}", "pdf": f"libros/{pdf.name}"}),
              "fuente": js(f["fuente"]),
              "imagen": js({"src": f"img/portadas/{i}.jpg", "credito": im["credito"], "url": im["url"]}),
              "editorial": js(editorial)}
    for k in ("autor", "anio", "resumen", "porque"):
        if k in f:
            campos[k] = js(f[k])
    if f.get("lectura"):
        campos["lecturaCompleta"] = "true"
    if f.get("citas"):
        campos["citas"] = "[\n" + ",\n".join(f"        {js(x)}" for x in f["citas"]) + "\n      ]"
    for k, v in campos.items():
        bloque = poner_campo(bloque, k, v)
    # Ficha con edición propia: solo los archivos de Fénix (él, Flos sanctorum, 2-dic-2026).
    bloque = re.sub(r'(?ms),\n      "?externos"?: .+?(?=,\n      "?[A-Za-z_]\w*"?:|\Z)', "", bloque, count=1)
    datos = t[:ini + 1] + bloque + t[fin:]  # lo escribe recibir_todos
    # Lo que la ficha vieja decía de la edición que se dejó (traductor, sitio): se lee a ojo.
    viejo = []
    for k in ("resumen", "porque", "autor"):
        m = re.search(rf'(?ms)^      "?{k}"?: .+?(?=,\n      "?[A-Za-z_]\w*"?:|\Z)', bloque)
        if k not in f and m and re.search(r"trad\.|traducci|wikisource|gutenberg|cervantes virtual", m.group(0), re.I):
            viejo.append(k)
    return {"tipo": "edicion", "c": c, "i": i, "im": im, "lectura": f.get("lectura", []),
            "deshacer": [[bloque, viejo_bloque]], "borrar": [str(epub), str(pdf)], "datos": datos,
            "listo": {"id": i, "categoria": "edición nueva", **{k: f[k] for k in ("resumen", "porque") if k in f}},
            "linea": "listo (edición nueva en ficha existente)" + (f"; revisar en la ficha: {', '.join(viejo)}" if viejo else "")}


def armar_edicion(c: Path, i: str, im: dict, lectura: list) -> str | None:
    """La parte lenta de preparar_edicion, en un trabajador: archivos, portada, ex libris, crédito,
    PDF y guardia. Devuelve None si quedó listo o la línea DEVOLVER."""
    epub = RAIZ / "libros" / f"{i}.epub"
    pdf = epub.with_suffix(".pdf")
    shutil.copyfile(c / f"{i}.epub", epub)
    shutil.copyfile(c / f"{i}.pdf", pdf)
    (RAIZ / "img" / "cuadros").mkdir(exist_ok=True)
    shutil.copyfile(c / "cuadro.jpg", RAIZ / "img" / "cuadros" / f"{i}.jpg")
    ed = RAIZ / "editorial" / i
    if ed.exists():
        shutil.rmtree(ed)
    shutil.copytree(c / "texto", ed)
    if (c / "INFORME.md").exists():
        shutil.copyfile(c / "INFORME.md", ed / "INFORME.md")
    for n in lectura:
        (RAIZ / "lecturas").mkdir(exist_ok=True)
        shutil.copyfile(c / "lecturas" / n, RAIZ / "lecturas" / n)
    try:
        # Llegan con portada de otro diseño (sin el marco de su categoría), sin ex libris ni
        # crédito: se rehacen como las de un libro nuevo y se rehace el PDF. Va después de
        # escribir la ficha: con `archivos: {}`, portadas.py no sabe a qué EPUB ponérsela.
        correr(PY, "herramientas/portadas.py", i, "--cuadro", c / "cuadro.jpg",
               "--cx", im.get("cx", 0.5), "--cy", im.get("cy", 0.5), "--epub")
        correr(PY, "herramientas/exlibris.py", epub.relative_to(RAIZ))
        correr(PY, "herramientas/credito_portada.py", epub.relative_to(RAIZ))
        arreglar_notas(epub)
        correr(PY, "herramientas/epub_a_pdf.py", epub.relative_to(RAIZ))
        correr(PY, "herramientas/revisar_libros.py", epub.relative_to(RAIZ), pdf.relative_to(RAIZ))
    except RuntimeError as e:
        epub.unlink()
        pdf.unlink(missing_ok=True)
        return f"DEVOLVER: {e}"
    import miniaturas
    miniaturas.generar([i])
    return None


def corregir_paquete(c: Path, pares: list[tuple[str, str]], usados: set) -> None:
    """Corrige el texto de un paquete antes de instalarlo: los .md (texto/ y editorial/), los
    XHTML de su EPUB ya armado y sumas.json, para que la comprobación de sumas no lo devuelva.
    El PDF lo rehace la instalación. Pedro Sánchez, 4-dic-2026: 17 comas por punto («un mar, Lo
    menos») y tres scripts a mano porque el paquete trae el EPUB armado y sumas que no calzan."""
    def aplicar(t: str, donde: str) -> str:
        for a, b in pares:
            if a in t:
                print(f"  corregido en {donde}: {a} -> {b}")
                usados.add(a)
                t = t.replace(a, b)
        return t
    for md in c.rglob("*.md"):
        t = md.read_text(encoding="utf-8")
        n = aplicar(t, md.relative_to(c).as_posix())
        if n != t:
            md.write_text(n, encoding="utf-8", newline="")
    for epub in c.glob("*.epub"):
        tmp = epub.with_suffix(".tmp")
        cambio = False
        with zipfile.ZipFile(epub) as zi, zipfile.ZipFile(tmp, "w") as zo:
            for it in zi.infolist():
                d = zi.read(it.filename)
                if it.filename.endswith((".xhtml", ".html")):
                    t = d.decode("utf-8")
                    n = aplicar(t, f"{epub.name}/{it.filename}")
                    cambio |= n != t
                    d = n.encode("utf-8")
                zo.writestr(it, d, compress_type=zipfile.ZIP_STORED if it.filename == "mimetype" else zipfile.ZIP_DEFLATED)
        tmp.replace(epub) if cambio else tmp.unlink()
    if (c / "sumas.json").exists():
        sj = json.loads((c / "sumas.json").read_text(encoding="utf-8"))
        for k in sj:
            if (c / k).exists():
                sj[k] = hashlib.sha256((c / k).read_bytes()).hexdigest()
        (c / "sumas.json").write_text(json.dumps(sj, ensure_ascii=False, indent=2), encoding="utf-8")


def corregir_instalado(i: str, pares: list[tuple[str, str]], usados: set) -> None:
    """Un libro que ya está instalado (ficha en datos.js) no se reinstala: `recibir` lo salta como
    «ya estaba publicado», y la corrección solo habría tocado el paquete. Se aplica también al
    libros/<id>.epub y se rehace su PDF (lote 5-dic-2026: «Sus ángeles», «Tus siervos» en 3 libros)."""
    epub = RAIZ / "libros" / f"{i}.epub"
    if not epub.exists():
        return
    tmp, cambio = epub.with_suffix(".tmp"), False
    with zipfile.ZipFile(epub) as zi, zipfile.ZipFile(tmp, "w") as zo:
        for it in zi.infolist():
            d = zi.read(it.filename)
            if it.filename.endswith((".xhtml", ".html")):
                t = d.decode("utf-8")
                n = t
                for a_, b_ in pares:
                    if a_ in n:
                        print(f"  corregido en libros/{epub.name}/{it.filename}: {a_} -> {b_}")
                        usados.add(a_)
                        n = n.replace(a_, b_)
                cambio |= n != t
                d = n.encode("utf-8")
            zo.writestr(it, d, compress_type=zipfile.ZIP_STORED if it.filename == "mimetype" else zipfile.ZIP_DEFLATED)
    if cambio:
        tmp.replace(epub)
        correr(PY, "herramientas/epub_a_pdf.py", epub.relative_to(RAIZ))
    else:
        tmp.unlink()


def antes_de_armar(c: Path, f: dict) -> str | None:
    """Duplicados (también la obra que contiene a otra) y Delibris contra datos.js, antes de gastar
    EPUB, portada y PDF: el lote del 11-dic-2026 los descubrió con todo armado. Si el índice de
    Delibris trae la valoración que la ficha no tenía, se completa en `f`."""
    def node(script):
        r = subprocess.run(["node", f"herramientas/{script}", "--ficha", str(c / "ficha.json")], cwd=RAIZ,
                           capture_output=True, text=True, encoding="utf-8", errors="replace")
        if r.returncode:
            raise RuntimeError(f"{script} --ficha falló: {r.stderr.strip()[-400:]}")
        return json.loads(r.stdout)
    dup = node("revisar_duplicados.js")
    if dup:
        return "; ".join(dup)
    d = node("revisar_delibris.js")
    if d["devolver"]:
        return d["devolver"]
    if d["delibris"]:
        print(f"Delibris (del índice): {d['delibris']['valor']}/6 {d['delibris']['url']}")
        f["delibris"] = d["delibris"]
    return None


def preparar(c: Path) -> str | dict:
    """La parte en serie de un paquete ya desempacado: comprobaciones contra datos.js (que ya
    tiene las fichas de los paquetes anteriores del lote: duplicados, versionDe, parecidos), cuadro
    y la ficha en datos.js. Devuelve la línea del resumen si termina acá, o el trabajo para un
    trabajador (armar_nuevo o armar_edicion), con lo que hay que deshacer si falla."""
    previa = json.loads((c / "ficha.json").read_text(encoding="utf-8")) if (c / "ficha.json").exists() else {}
    if previa.get("id") and not previa.get("titulo") and (c / f"{previa['id']}.epub").exists():
        t = leer_datos()
        tr = tramo_ficha(t, previa["id"])
        # Sin archivos propios: «archivos: {}» o ficha sin la clave (Rimas de Bécquer, 4-dic-2026).
        # Con `editorial` ya es una edición de Fénix: no se reemplaza, se reporta.
        if tr and not re.search(r'(?m)^      "?archivos"?: \{\s*"?\w', t[tr[0]:tr[1]]):
            if re.search(r'(?m)^      "?editorial"?: ', t[tr[0]:tr[1]]):
                return "NO instalada: la ficha ya tiene `editorial` (edición de Fénix); no se reemplaza"
            return preparar_edicion(c, previa)
    if previa.get("id") and ya_publicado(previa):
        return f"ya estaba publicado ({previa.get('versionDe') or previa['id']}, {previa.get('idioma')})"
    E, A, f = revisar(c)
    for a in A:
        print("AVISO:", a)
    if E:
        return "DEVOLVER: " + "; ".join(E)
    if (motivo := antes_de_armar(c, f)):
        return "DEVOLVER: " + motivo
    im = asegurar_cuadro(c, f)
    nombre = f["id"]
    # El EPUB lo arma el trabajador; la ficha solo necesita su nombre.
    epub = RAIZ / "libros" / f"{nombre}.epub"
    v = None
    if f.get("versionDe"):
        v = {k: f[k] for k in ("titulo", "autor", "anio", "resumen", "porque", "citas", "fuente") if k in f}
        v["imagen"] = {"src": f"img/portadas/{nombre}.jpg", "credito": im["credito"], "url": im["url"]}
        v["archivos"] = {"epub": f"libros/{epub.name}", "pdf": f"libros/{epub.stem}.pdf"}
        if con_credito(f):
            v["editorial"] = con_credito(f)
        else:
            # Una versión que no es edición de Fénix no hereda la marca de la ficha que sí lo es.
            t0 = leer_datos()
            tr = tramo_ficha(t0, f["versionDe"])
            if tr and re.search(r'(?m)^      "?editorial"?: (?!null)', t0[tr[0]:tr[1]]):
                v["editorial"] = None
    deshacer = []
    datos = agregar_a_datos(f, epub, v, deshacer)
    donde = f"versión {f['idioma']} de {f['versionDe']}" if v else "ficha nueva"
    return {"tipo": "nuevo", "c": c, "f": f, "nombre": nombre, "im": im, "deshacer": deshacer, "datos": datos,
            "borrar": [str(epub), str(epub.with_suffix(".pdf"))], "listo": f,
            "linea": f"listo ({donde}): libros/{epub.name}; categoría {f.get('categoria', '-')}"}


def armar_nuevo(c: Path, f: dict, nombre: str, im: dict) -> str | None:
    """La parte lenta de un libro nuevo, en un trabajador: EPUB, portada, ex libris, crédito, PDF y
    guardia. No escribe datos.js (eso es del proceso principal). None si quedó listo; si no, la
    línea FALLÓ o DEVOLVER."""
    try:
        epub = armar_epub(c, f, nombre)
    except (Exception, SystemExit) as e:
        return f"FALLÓ: {e}"
    pdf = epub.with_suffix(".pdf")
    try:
        correr(PY, "herramientas/portadas.py", nombre, "--cuadro", c / "cuadro.jpg",
               "--cx", im.get("cx", 0.5), "--cy", im.get("cy", 0.5), "--epub")
        correr(PY, "herramientas/exlibris.py", epub.relative_to(RAIZ))
        correr(PY, "herramientas/credito_portada.py", epub.relative_to(RAIZ))
        # El EPUB de Gutenberg puede traer notas en cursiva (Ligorio, 25-oct-2026).
        arreglar_notas(epub)
        correr(PY, "herramientas/epub_a_pdf.py", epub.relative_to(RAIZ))
        correr(PY, "herramientas/revisar_libros.py", epub.relative_to(RAIZ), pdf.relative_to(RAIZ))
    except RuntimeError as e:
        # Lote 7-dic-2026: un «Su voluntad» hacía fallar el paso --arreglar (que también revisa)
        # y el libro quedaba con ficha, EPUB a medias y el PDF de portadas.py, sin ex libris ni
        # crédito. Ahora se deshace todo y vuelve como DEVOLVER, para repetir con --corregir.
        # (La ficha la saca de datos.js el proceso principal.)
        epub.unlink(missing_ok=True)
        pdf.unlink(missing_ok=True)
        return f"DEVOLVER: {e}"
    return None


def trabajar(t: dict) -> tuple[str, str | None]:
    """Lo que corre en cada trabajador: (lo que imprimió, None o la línea del fallo). La salida se
    junta acá y la imprime el proceso principal de una vez, para que no se mezclen libros."""
    import io
    from contextlib import redirect_stdout
    buf = io.StringIO()
    with redirect_stdout(buf):
        try:
            if t["tipo"] == "nuevo":
                r = armar_nuevo(t["c"], t["f"], t["nombre"], t["im"])
            else:
                r = armar_edicion(t["c"], t["i"], t["im"], t["lectura"])
        except (Exception, SystemExit) as e:  # uno que falla no frena a los demás
            r = f"FALLÓ: {e}"
    return buf.getvalue(), r


DIARIO = RAIZ / ".entregas" / "_en_curso.json"


def anotar_diario(en_curso: dict) -> None:
    """Fichas ya escritas en datos.js cuyo libro aún no termina de armarse: si la recepción se corta
    (o se mata el proceso), la próxima corrida las saca antes de empezar, y no quedan publicadas
    fichas sin libro (idempotente aunque se corte)."""
    from atomico import escribir
    DIARIO.parent.mkdir(parents=True, exist_ok=True)
    escribir(DIARIO, json.dumps(list(en_curso.values()), ensure_ascii=False))


def deshacer_trabajos(trabajos: list) -> int:
    """Saca de datos.js las fichas de esos trabajos y borra su EPUB y PDF a medio hacer."""
    t = leer_datos()
    n = 0
    for tr in trabajos:
        t, k = deshacer_en(t, tr["deshacer"])
        n += bool(k)
        for p in tr.get("borrar", []):
            Path(p).unlink(missing_ok=True)
    escribir_datos(t)
    return n


def recuperar_corte() -> None:
    if not DIARIO.exists():
        return
    try:
        pendientes = json.loads(DIARIO.read_text(encoding="utf-8"))
    except ValueError:
        pendientes = []
    if pendientes:
        deshacer_trabajos(pendientes)
        print(f"Recepción anterior cortada: {len(pendientes)} libros a medio armar se sacaron de datos.js "
              f"y se rehacen ahora ({', '.join(p['id'] for p in pendientes[:10])}"
              + (", ..." if len(pendientes) > 10 else "") + ").")
    DIARIO.unlink()


def bajar_de_gmail(query: str) -> list[tuple]:
    """(fecha, .zip, "correo") de cada adjunto que es entrega."""
    # Claude\Gmail, al lado de fenix\ (vale desde la carpeta principal y desde una copia de sesión).
    sys.path.insert(0, str(next(p / "Gmail" for p in RAIZ.parents if (p / "Gmail").is_dir())))
    from gmail_cuentas import abrir  # noqa: E402
    g = abrir("personal")
    # Todos los correos de la ventana: buscar() pagina de a 100 hasta el tope. Con 50, un correo nuevo
    # sacaba de la ventana a uno sin publicar (15-dic-2026); con 500, el lote del 21-dic-2026 topó
    # justo 500 correos y pudo dejar fuera los más viejos. El tope queda solo como resguardo.
    df = g.buscar(query + " has:attachment filename:zip", maximo=TOPE_BUSQUEDA)
    if len(df) >= TOPE_BUSQUEDA:
        print(f"\n!!! AVISO: la búsqueda de Gmail llegó al tope de {TOPE_BUSQUEDA} correos: puede haber más"
              " entregas fuera. Acortar la ventana (--gmail \"newer_than:7d\") y correr de nuevo. !!!\n")
    destino = RAIZ / ".entregas"
    rutas, ajenos = [], []
    # Gmail entrega lo más nuevo primero; se recorre en orden de llegada para que, si un libro
    # llega dos veces, gane el último envío (El vellocino de oro con la portada corregida, 4-dic-2026).
    for _, fila in df.sort_values("fecha").iterrows():
        bajados = [Path(r) for r in g.descargar_adjuntos(fila["id"], str(destino), r"\.zip$")]
        # La búsqueda ya no exige el asunto del formulario (Juan mandó la Ilíada como «La Iliada» y
        # el lote no la vio, 20-nov-2026): un .zip es entrega solo si trae ficha.json.
        if any(es_entrega(z) for z in bajados):
            rutas += [(fila["fecha"], z, "correo") for z in bajados]
        else:
            ajenos.append(fila)
    df = df.drop([f.name for f in ajenos])
    print(f"{len(rutas)} paquetes de {len(df)} correos" + (f" ({len(ajenos)} .zip ajenos a Fénix, saltados)." if ajenos else "."))
    # Quién mandó y si ya se le respondió alguna entrega: así la bienvenida a uno nuevo no parte
    # buscando el hilo y el correo anterior (5-nov-2026, diez llamadas solo para eso).
    # Lo que llega por el formulario viene del servicio (formularios_gs, con el nombre REMITENTE; hasta el
    # 31-dic-2026, FormSubmit): el remitente real es su campo «email» (vacío si no lo dio). Sin esto, el
    # servicio salía como PRIMERA ENTREGA (20-nov-2026).
    remitentes = []
    for _, fila in df.iterrows():
        de = fila["de"]
        if "formsubmit.co" in de or "Formulario del sitio" in de:
            campo = re.search(r"\bemail\s+([\w.+-]+@[\w.-]+)", g.leer(fila["id"]))
            de = f"{campo.group(1)} (formulario)" if campo else "formulario sin correo: no hay a quién responder"
        if de not in remitentes:
            remitentes.append(de)
    for de in remitentes:
        correo = re.search(r"[\w.+-]+@[\w.-]+", de)
        if not correo:
            print(f"De: {de}")
            continue
        # Cualquier correo enviado cuenta: a Juan se le respondió *Niebla* con «Re: Niebla» y salía
        # como PRIMERA ENTREGA (20-nov-2026).
        previas = len(g.buscar(f"in:sent to:{correo.group(0)}", maximo=5))
        print(f"De: {de} - {'PRIMERA ENTREGA: lleva bienvenida' if not previas else f'{previas} entrega(s) ya respondidas'}")
    return rutas


# Carpeta «Proyecto Fénix · Entregas por Drive» (compartida con la cuenta personal). Los paquetes
# grandes o en tandas llegan ahí y no como adjunto: el 7-dic-2026 había ~40 .zip que `--gmail` no
# veía (Jaime, Marcelo, Clodoveo).
CARPETA_DRIVE = "1n6OQRYxMWaGiZPB1ILuQPz-Tkao5fT03"


def bajar_de_drive(carpeta: str, dias: int, excluir: str = "") -> list[tuple]:
    """Baja a .entregas/ los .zip de la carpeta de Drive modificados en los últimos `dias` que
    traigan ficha.json; devuelve (fecha, .zip, "Drive") de cada uno.
    `excluir`: regex sobre el nombre del archivo, para dejar tandas fuera de este lote."""
    sys.path.insert(0, str(next(p / "Drive" for p in RAIZ.parents if (p / "Drive" / "drive_cuentas.py").exists())))
    from drive_cuentas import abrir  # noqa: E402
    from datetime import datetime, timedelta, timezone
    d = abrir("personal")
    df = d.listar(carpeta, TOPE_BUSQUEDA)
    if len(df) >= TOPE_BUSQUEDA:
        print(f"\n!!! AVISO: la carpeta de Drive llegó al tope de {TOPE_BUSQUEDA} archivos: puede haber"
              " entregas fuera. !!!\n")
    desde = datetime.now(timezone.utc) - timedelta(days=dias)
    df = df[df["nombre"].str.lower().str.endswith(".zip") & (df["modificado"] >= desde)]
    if excluir:
        fuera = df["nombre"].str.contains(excluir, case=False, regex=True)
        if fuera.any():
            print(f"Drive: {int(fuera.sum())} .zip excluidos por «{excluir}».")
        df = df[~fuera]
    destino = RAIZ / ".entregas"
    rutas, ajenos = [], 0
    for _, fila in df.sort_values("modificado").iterrows():
        z = Path(d.descargar(fila["id"], str(destino)))
        if es_entrega(z):
            rutas.append((fila["modificado"], z, "Drive"))
        else:
            ajenos += 1
    duenos = ", ".join(sorted(set(df["dueño"]))) or "-"
    print(f"Drive: {len(rutas)} paquetes de la carpeta de entregas (sube {duenos})"
          + (f" ({ajenos} .zip sin ficha.json, saltados)." if ajenos else ".")
          + " Quién es cada uno: el nombre del .zip y el doc «Registro de entregas por Drive».")
    return rutas


def para_revisar(listos: list):
    """Lo único que queda a ojo, sin abrir fichas ni PDF: resumen y porque de cada libro (para
    auditar-teologia) y una sola hoja de contacto con las 3 primeras páginas de cada PDF."""
    for f in listos:
        print(f"\n[{f['id']}] {f.get('categoria', '-')}")
        for k in ("resumen", "porque"):
            if k in f:
                print(f"  {k}: {f[k]['es']}")
    lab = next((p / "Laboral" / "lib" for p in RAIZ.parents if (p / "Laboral" / "lib" / "hoja_contacto.py").exists()), None)
    if not lab:
        return
    import fitz
    sys.path.insert(0, str(lab))
    from hoja_contacto import armar  # noqa: E402
    carpeta = RAIZ / ".entregas" / "_primeras"
    shutil.rmtree(carpeta, ignore_errors=True)
    carpeta.mkdir(parents=True)
    for f in listos:
        with fitz.open(RAIZ / "libros" / f"{f['id']}.pdf") as d:
            for n in range(min(3, len(d))):
                d[n].get_pixmap(dpi=60).save(carpeta / f"{f['id']}_{n + 1}.png")
    print("\nHoja de contacto (3 primeras páginas de cada PDF):", ", ".join(map(str, armar(carpeta)["hojas"])))


def recibir_todos(carpetas: list, pares: list, trabajadores: int):
    """Recepción en paralelo (él, 22-dic-2026: 895 paquetes de a uno tardaron ~22 horas).

    En serie, en este proceso y en el orden del lote: --corregir, comprobaciones contra datos.js y
    la ficha escrita en datos.js (así un paquete ve las fichas de los anteriores, como antes). Lo
    lento (EPUB, portada, ex libris, crédito, PDF y guardia) va a `trabajadores` procesos, que
    leen datos.js pero nunca lo escriben. Si un libro falla, el proceso principal saca su ficha.
    La salida de cada libro sale junta al terminar ese libro, y el resumen en el orden del lote.
    Ningún trabajador consulta Gmail ni Drive: la bajada ya ocurrió, en este proceso."""
    import io
    from concurrent.futures import FIRST_COMPLETED, ProcessPoolExecutor, wait
    from contextlib import redirect_stdout
    n = len(carpetas)
    resumen, salida, trabajos, usados = [None] * n, [""] * n, {}, set()
    en_curso, futuros, hechos = {}, {}, [0]
    pool = None
    if trabajadores > 1 and n > 1:
        import exlibris
        exlibris.imagenes()  # hechas antes: los trabajadores solo las leen
        pool = ProcessPoolExecutor(max_workers=min(trabajadores, 61))
        print(f"Armando de a {min(trabajadores, 61)} libros a la vez ({n} paquetes).", flush=True)

    def terminar(k, extra, r):
        tr = trabajos.get(k)
        if tr is not None:
            if r is None:
                r = tr["linea"]
            else:
                deshacer_trabajos([tr])
            en_curso.pop(k, None)
            anotar_diario(en_curso)
        resumen[k] = r
        hechos[0] += 1
        print(f"{salida[k]}{extra}-> {r}  [{hechos[0]}/{n}]", flush=True)

    def recoger(bloquear):
        listos_ya = [fu for fu in futuros if fu.done()]
        if bloquear and not listos_ya:
            listos_ya = list(wait(futuros, return_when=FIRST_COMPLETED).done)
        for fu in listos_ya:
            k = futuros.pop(fu)
            try:
                extra, r = fu.result()
            except Exception as e:  # el trabajador murió (memoria, etc.)
                extra, r = "", f"FALLÓ: {e}"
            terminar(k, extra, r)

    try:
        for k, c in enumerate(carpetas):
            buf = io.StringIO()
            with redirect_stdout(buf):
                print(f"\n== {c.name}")
                try:
                    if pares:
                        corregir_paquete(c, pares, usados)
                        fj = c / "ficha.json"
                        pj = json.loads(fj.read_text(encoding="utf-8")) if fj.exists() else {}
                        if pj.get("id") and not pj.get("versionDe") and ya_publicado(pj):
                            corregir_instalado(pj["id"], pares, usados)
                    r = preparar(c)
                except (Exception, SystemExit) as e:  # uno que falla no frena a los demás
                    r = f"FALLÓ: {e}"
            salida[k] = buf.getvalue()
            if isinstance(r, str):
                terminar(k, "", r)
            else:
                # Primero el diario y después datos.js: si se corta entre los dos, la próxima
                # corrida igual saca la ficha.
                datos = r.pop("datos")
                trabajos[k] = r
                en_curso[k] = {"id": r.get("nombre") or r.get("i"), "deshacer": r["deshacer"], "borrar": r["borrar"]}
                anotar_diario(en_curso)
                escribir_datos(datos)
                if pool is None:
                    terminar(k, *trabajar(r))
                else:
                    futuros[pool.submit(trabajar, r)] = k
                    # Poco adelantado: si se corta, quedan pocas fichas que deshacer.
                    while len(futuros) >= 2 * trabajadores:
                        recoger(True)
            if futuros:
                recoger(False)
        while futuros:
            recoger(True)
    finally:
        if pool is not None:
            pool.shutdown(wait=True, cancel_futures=True)
    if not en_curso and DIARIO.exists():
        DIARIO.unlink()
    listos = [trabajos[k]["listo"] for k in range(n) if k in trabajos and resumen[k] == trabajos[k]["linea"]]
    return [(c.name, r) for c, r in zip(carpetas, resumen)], listos, usados


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("paquetes", nargs="*", help=".zip o carpeta de cada entrega")
    # Sin búsqueda, toma todas las entregas recientes: las ya publicadas se saltan solas, así que
    # no hace falta buscar antes quién mandó qué.
    ap.add_argument("--gmail", nargs="?", const="newer_than:14d",
                    help="búsqueda de Gmail (casilla personal) cuyos .zip se reciben; sola, las de los últimos 14 días")
    ap.add_argument("--corregir", action="append", default=[], metavar='"viejo=>nuevo"',
                    help="reemplazo en el texto de los paquetes (md, EPUB armado y sumas) antes de instalarlos; "
                         "repetible. Con el contexto justo para no tocar otro pasaje: \"un mar, Lo menos=>un mar. Lo menos\"")
    ap.add_argument("--drive", nargs="?", const=CARPETA_DRIVE, metavar="ID_CARPETA",
                    help="también los .zip de la carpeta de Drive de entregas (sola, «Proyecto Fénix · Entregas por Drive»)")
    ap.add_argument("--drive-dias", type=int, default=14, help="antigüedad máxima de los .zip de Drive (14)")
    ap.add_argument("--excluir", default="", metavar="REGEX",
                    help="deja fuera los .zip de Drive cuyo nombre calce (p. ej. \"Clodoveo\")")
    ap.add_argument("--trabajadores", type=int, default=max(1, (os.cpu_count() or 2) - 1), metavar="N",
                    help="libros que se arman a la vez (por defecto, núcleos - 1; 1 = de a uno, como antes)")
    a = ap.parse_args()
    recuperar_corte()
    pares = [tuple(x.split("=>", 1)) for x in a.corregir]
    if any(len(p) != 2 for p in pares):
        ap.error('--corregir va como "viejo=>nuevo"')
    # Correo y Drive juntos, en orden de llegada por fecha: si un libro llega por los dos, vale el
    # envío más reciente, venga de donde venga (antes ganaba siempre Drive, aunque fuera el viejo,
    # y los dos se instalaban uno sobre otro: lote 11-dic-2026).
    bajados = ((bajar_de_gmail(a.gmail) if a.gmail else [])
               + (bajar_de_drive(a.drive, a.drive_dias, a.excluir) if a.drive else []))
    import pandas as pd
    bajados = [(x[0] if pd.notna(x[0]) else None, *x[1:]) for x in bajados]
    bajados.sort(key=lambda x: x[0].timestamp() if x[0] is not None else 0)
    origenes = [(None, Path(p).resolve(), "carpeta") for p in a.paquetes] + bajados
    if not origenes:
        ap.error("falta un paquete, --gmail o --drive")
    # Se desempacan todos antes de revisar: un paquete puede citar a otro del lote en «parecidos».
    carpetas, llegada = [], {}
    for fecha, o, de in origenes:
        for libro in libros_en(desempacar(o)):
            if libro in llegada:  # el mismo .zip por correo y por Drive cae en la misma carpeta
                carpetas.remove(libro)
            carpetas.append(libro)
            llegada[libro] = f"{de} {fecha:%d-%m %H:%M}" if fecha else de
    # El mismo libro reenviado: vale el último paquete. Con el primero ganaba la versión vieja
    # (Flaubert: la de Luis Bello sobre la traducción nueva, 4-dic-2026).
    ultimo = {}
    for c in carpetas:
        if (c / "ficha.json").exists():
            i = json.loads((c / "ficha.json").read_text(encoding="utf-8")).get("id")
            if i in ultimo:
                print(f"Repetido {i}: vale el de {llegada[c]}, se descarta el de {llegada[ultimo[i]]}")
            ultimo[i] = c
    carpetas = [c for c in carpetas if not (c / "ficha.json").exists() or c in ultimo.values()]
    resumen, listos, usados = recibir_todos(carpetas, pares, a.trabajadores)
    if any(r.startswith("listo") for _, r in resumen):
        # Un duplicado no se lleva el resumen ni la hoja de contacto: con todo el lote instalado, el
        # error cortaba antes de decir qué quedó listo (cuadros repetidos de La Mujer, 9-dic-2026).
        try:
            correr("node", "herramientas/revisar_duplicados.js")
            correr("node", "herramientas/gen_estaticos.js")
        except RuntimeError as e:
            print(f"\nDUPLICADOS (arreglar antes de publicar; gen_estaticos no corrió):\n{e}")
    for a_, _ in pares:
        if a_ not in usados:
            print(f"AVISO: --corregir no halló «{a_}» en ningún paquete")
    print("\nResumen:")
    for n, r in resumen:
        print(f"- {n}: {r}")
    if listos:
        para_revisar(listos)
        print("Falta: mirar esa hoja, auditar-teologia sobre lo de arriba (los de fe) y sesion.py publicar.")


if __name__ == "__main__":
    main()
