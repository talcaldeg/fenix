"""Guardia de diseño: abre el sitio en un navegador real y falla si un cambio rompió la maqueta.

Por qué: cada cosa que se suma al inicio (el buscador, una línea más) empujaba las cifras del
hero fuera de la primera pantalla sin que nadie lo notara. `sesion.py publicar` corre esto antes
de subir y no publica si falla.

Revisa, en ventanas de escritorio y de celular:
  - inicio: el hero completo (hasta las cifras) cabe en la primera pantalla;
  - todas las vistas y una página de libro: sin scroll horizontal y sin errores de JavaScript;
  - la barra de arriba cabe en una línea en escritorio;
  - cada enlace del menú lleva al principio de su vista, también si ya se está en ella más abajo;
  - una sola letra: todo texto en EB Garamond (var(--letra)), salvo el código; ni el CSS fuente la mezcla;
  - la barra del sistema del celular (theme-color) es del color de la cabecera (--cabecera, la madera), en claro y en oscuro;
  - el lector (lector/): sin errores ni scroll horizontal, y un libro agregado se abre sin conexión, también
    en frío (sin la caché del navegador, solo con lo que guardó el lector);
  - el lector por páginas, en 390x844 y 360x740 con pantalla táctil: sin scroll; tocar el borde derecho o
    izquierdo y deslizar pasan la página; el centro muestra y oculta los controles; con letra más grande y
    con el teléfono girado sigue a la vista la frase que se leía; la última página lleva al capítulo siguiente;
  - toda llamada tiene su nota al pie de su página, y una nota larga se corta ahí con «...» (Marmion,
    letra de 30 px); seleccionar no desplaza la página ni sale de ella al arrastrar hacia arriba.

Uso: python herramientas/revisar_diseno.py [carpeta]   (por defecto, la carpeta del repo)
     --capturas <carpeta>  guarda una captura del inicio por ventana y el RECORRIDO (inicio, Biblioteca,
                           Colaborar, Citas, una ficha, una página de libro y su muestra, más el pie)
                           en claro y oscuro, en computador y celular; mirarlas con lib/hoja_contacto.py
"""
import argparse
import ctypes
import datetime
import functools
import http.server
import io
import json
import os
import re
import subprocess
import sys
import tempfile
import threading
import time
import urllib.parse
from concurrent.futures import ThreadPoolExecutor

# Ventanas reales: notebook con barra de favoritos (1366x600, 1536x650), escritorio y celular.
VENTANAS = [(1366, 600), (1536, 650), (1280, 720), (1920, 950), (1024, 600), (390, 844), (360, 740)]
VISTAS = ["inicio", "biblioteca", "colaborar", "oraciones", "citas", "salvar", "contacto"]
LIBRO = "libro/one-with-jesus/"
DONA = "dona/"  # página aparte (gen_estaticos.js), para que al compartirla salga su propia imagen
APP = "descargar/"  # la app del lector (24-dic-2026): Android, iPhone y computador en una sola página
APP_EN = "descargar/en/"
CATEGORIA = "categoria/lectura/"  # sección (gen_estaticos.js): enlaces internos a cada ficha
LECTURAS = {
    "libro/becquer-rimas/": (76, "Volverán las oscuras golondrinas"),
    "libro/platon-criton/": (2, "Sócrates, nada tengo que decir."),
}
HADA = "libro/winter-un-hada-de-navidad-y-otros-cuentos/"
GALERIA_HADA = "leer/ilustraciones-del-impreso/"
ESTATICAS = (LIBRO, DONA, APP, APP_EN, CATEGORIA, *LECTURAS, HADA, HADA + GALERIA_HADA)
ALTO_BARRA = 80  # px: más que esto es que el menú se partió en dos líneas


# La guardia entera, en partes que no dependen entre sí: cada una corre en su proceso, con su servidor y
# su navegador (24-dic-2026: en serie tomó 684 s). Son las mismas revisiones; si una parte no
# entrega resultado, la guardia falla.
PARTES = ["lector", "paginas"] + [f"ventana{i}" for i in range(len(VENTANAS))]
SOLA = "velocidad"  # la prueba de velocidad de Citas, sin nada más de la guardia al lado (en_partes)
A_LA_VEZ = 4


def cuantas_a_la_vez():
    """Un navegador por cada 1,5 GB libres, entre 1 y A_LA_VEZ: con varias sesiones abiertas el PC se quedó
    sin memoria (24-dic-2026). Con menos navegadores se revisa lo mismo, solo que más lento."""
    class Memoria(ctypes.Structure):
        _fields_ = [("largo", ctypes.c_ulong), ("uso", ctypes.c_ulong)] + [
            (n, ctypes.c_ulonglong) for n in ("total", "libre", "pag_total", "pag_libre", "virt_total", "virt_libre", "ext")]
    m = Memoria()
    m.largo = ctypes.sizeof(m)
    if not ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m)):
        return 2
    return max(1, min(A_LA_VEZ, int(min(m.libre, m.pag_libre) / 1.5e9)))


def esperar_red(pg):
    """networkidle con un reintento. A veces Chromium no da por quieta la red aunque no quede nada pendiente
    (25-nov-2026: la primera carga de #inicio colgó 30 s en 6 de 8 publicaciones, sin peticiones de la página;
    la misma guardia pasaba entera al repetirla). Se recarga una vez y se espera de nuevo; si tampoco llega,
    falla igual, con mensaje claro en vez de un traceback. No afloja ninguna revisión de diseño."""
    from playwright.sync_api import TimeoutError as TiempoAgotado
    try:
        pg.wait_for_load_state("networkidle", timeout=30000)
        return
    except TiempoAgotado:
        pass
    try:
        pg.reload()
        pg.wait_for_load_state("networkidle", timeout=60000)
    except TiempoAgotado:
        sys.exit(f"La red no se aquietó en {pg.url} ni recargando (30 s + 60 s): revisar la conexión o lo que la página deja abierto.")


def no_publicado():
    """Lo que .github/workflows/publicar.yml deja fuera del sitio (sus líneas «!»), como expresión regular."""
    yml = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), ".github", "workflows", "publicar.yml")
    with open(yml, encoding="utf-8") as f:
        fuera = re.findall(r"^\s+!/(\S+)$", f.read(), re.M)
    if not fuera:
        sys.exit("publicar.yml no trae la lista de lo que no se publica (líneas «!/...»).")
    return re.compile("|".join(re.escape(x).replace(r"\*", "[^/]*") + ("" if x.endswith("/") else "$") for x in fuera))


# Los libros se entregan desde Cloudflare (nube.py). La revisión corre antes de subirlos: el lector que se prueba
# los pide a la copia, así un libro nuevo o rearmado se abre con su contenido nuevo. Lo mismo las portadas grandes
# de las páginas de libros. Van por otro puerto: como en internet, son de otro sitio.
NUBE = "https://fenix-libros.pages.dev/"
NUBE_IMG = "https://fenix-img.pages.dev/"
NO_PUBLICADAS = set()  # rutas que pidió alguna página y que el sitio publicado no trae


def servir_nube(raiz):
    """Hace de Cloudflare: entrega libros/ y las portadas de la copia."""
    class N(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def end_headers(self):
            self.send_header("Access-Control-Allow-Origin", "*")
            super().end_headers()
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(N, directory=raiz))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return f"http://127.0.0.1:{srv.server_port}/"


def servir(raiz):
    fuera = no_publicado()
    nube = servir_nube(raiz)

    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass

        def send_head(self):
            ruta = urllib.parse.unquote(self.path.split("?")[0].split("#")[0]).lstrip("/")
            if fuera.match(ruta):
                NO_PUBLICADAS.add(ruta)
                self.send_error(404)
                return None
            pagina = ruta + "index.html" if ruta.startswith("libro/") and ruta.endswith("/") else ruta
            if ruta == "lector/lector.js" or ruta == "sw.js" or (pagina.startswith("libro/") and pagina.endswith(".html")
                                                                 and os.path.isfile(os.path.join(raiz, pagina))):
                with open(os.path.join(raiz, pagina), encoding="utf-8") as f:
                    codigo = f.read()
                if ruta == "lector/lector.js":
                    if codigo.count(f'"{NUBE}"') != 1:
                        sys.exit("lector.js no pide los libros a Cloudflare (constante LIBROS; herramientas/nube.py).")
                    codigo = codigo.replace(NUBE, nube)
                # En sw.js el origen va sin la barra final.
                cuerpo = codigo.replace(NUBE_IMG.rstrip("/"), nube.rstrip("/")).encode("utf-8")
                self.send_response(200)
                self.send_header("Content-Type", ("text/javascript" if ruta.endswith(".js") else "text/html") + "; charset=utf-8")
                self.send_header("Content-Length", str(len(cuerpo)))
                self.end_headers()
                return io.BytesIO(cuerpo)
            return super().send_head()
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=raiz))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


# Recorrido para mirar a ojo (--capturas): cada página que se pide revisar tras un cambio de diseño, en claro y
# oscuro, en computador y celular (9-nov-2026). Se capturan las primeras pantallas (hasta ALTO_CAPTURA) para que
# las repisas y el pie entren sin llevar a la hoja de contacto la página entera.
RECORRIDO = [("inicio", "#inicio"), ("biblioteca", "#biblioteca"), ("colaborar", "#colaborar"),
             ("citas", "#citas"), ("ficha", "#biblioteca"), ("libro", LIBRO), ("muestra", LIBRO + "muestra/"),
             ("capitulo", "libro/sada-trabajar-para-la-eternidad/leer/1-dios-primer-obrero/"),
             ("seccion", CATEGORIA)]
ALTO_CAPTURA = 2400


def capturar(nav, base, carpeta):
    os.makedirs(carpeta, exist_ok=True)
    for esquema in ("light", "dark"):
        for w, h in ((1366, 768), (390, 844)):
            pg = nav.new_page(viewport={"width": w, "height": h}, color_scheme=esquema)
            for nombre, ruta in RECORRIDO:
                pg.goto(base + ruta)
                esperar_red(pg)
                # Las portadas cargan diferidas: se baja y se vuelve para que estén todas.
                # behavior 'instant': con scroll-behavior: smooth la captura salía a medio subir, con la cabecera
                # fija pintada en el medio de la página.
                pg.evaluate("window.scrollTo({top: %d, behavior: 'instant'})" % ALTO_CAPTURA)
                pg.wait_for_timeout(500)
                pg.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
                if nombre == "ficha":
                    pg.evaluate("document.querySelector('.libro, .fila[data-id]').click()")
                    pg.wait_for_timeout(700)
                pg.wait_for_timeout(400)
                alto = min(ALTO_CAPTURA, pg.evaluate("document.documentElement.scrollHeight"))
                completa = nombre != "ficha"
                pg.screenshot(path=os.path.join(carpeta, f"{nombre}_{'pc' if w > 760 else 'cel'}_{esquema}.png"),
                              full_page=completa, clip={"x": 0, "y": 0, "width": w, "height": alto if completa else h})
            # El pie (zócalo de madera) queda fuera del primer tramo: una captura aparte del final del inicio.
            pg.goto(base + "#inicio")
            esperar_red(pg)
            pg.evaluate("window.scrollTo(0, document.documentElement.scrollHeight)")
            pg.wait_for_timeout(500)
            pg.screenshot(path=os.path.join(carpeta, f"pie_{'pc' if w > 760 else 'cel'}_{esquema}.png"))
            pg.close()


# Una sola letra en el CSS fuente (20-nov-2026): toda declaración de letra usa var(--letra) (o inherit); solo el código
# va en monoespaciada. Atrapa también reglas que hoy no se ven (una vista sin abrir, un aviso que sale a veces).
LETRA_AJENA = re.compile(r'font(?:-family)?\s*:[^;}"`]*?(system-ui|sans-serif|Georgia|Arial|Helvetica|Roboto|"Segoe UI")')


def letras_fuente(raiz):
    fallas = []
    for rel in ("index.html", os.path.join("herramientas", "gen_estaticos.js")):
        with open(os.path.join(raiz, rel), encoding="utf-8") as f:
            for n, linea in enumerate(f, 1):
                if LETRA_AJENA.search(linea) and "monospace" not in linea and "--letra:" not in linea:
                    fallas.append(f"{rel}:{n}: letra fuera de var(--letra): {linea.strip()[:90]}")
    return fallas


def revisar_textos_aparte(nav, base, raiz):
    """Catálogo liviano (12-dic-2026): index.html carga datos-lista.js, nunca datos.js, y al abrir no pide ni trae
    los textos largos; la ficha pide los suyos (fichas/<id>.json) y los muestra con sus parecidos y créditos; y la
    ficha ya abierta se ve sin señal (lo guardado por el service worker)."""
    fallas = []
    lid = LIBRO.split("/")[1]
    with open(os.path.join(raiz, "fichas", lid + ".json"), encoding="utf-8") as f:
        resumen = json.load(f)["resumen"]["es"][:60]
    ctx = nav.new_context(viewport={"width": 390, "height": 844})
    pg = ctx.new_page()
    pedidas, errores = [], []
    pg.on("request", lambda r: pedidas.append(r.url))
    pg.on("pageerror", lambda e: errores.append(str(e)))
    ver_ficha = f"""() => {{ const t = document.querySelector('#fichaTextos'); return !!t && t.innerText.includes({json.dumps(resumen)})
        && !!document.querySelector('#fichaParecidos .parecido .de') && !!document.querySelector('#fichaCreditos a'); }}"""
    try:
        pg.goto(f"{base}#biblioteca")
        esperar_red(pg)
        pesadas = [u for u in pedidas if re.search(r"/datos\.js(\?|$)|/fichas/[^_/][^/]*\.json", u)]
        if pesadas:
            fallas.append(f"textos aparte: la biblioteca pide datos.js o textos de fichas al cargar: {pesadas[:3]}")
        con_largos = pg.evaluate("""() => (window.FENIX.libros.find(l => l.resumen || l.porque || l.fuente
            || (l.imagen || {}).credito || (l.editorial && typeof l.editorial === 'object')) || {}).id || ''""")
        if con_largos:
            fallas.append(f"textos aparte: datos-lista.js trae textos largos (p. ej. {con_largos}); van en fichas/")
        # Las portadas lejanas cargan al desplazarse. Revisar sus archivos también,
        # sin descargar miles de imágenes al medir la primera pantalla.
        portadas = pg.evaluate("""() => window.FENIX.libros.flatMap(l => [l, ...Object.values(l.versiones || {})])
            .map(l => l.imagen?.src).filter(src => src?.startsWith('img/portadas/'))""")
        nombres = {os.path.splitext(os.path.basename(src))[0] for src in portadas}
        for carpeta, ext in (("cuadros/mini", "webp"), ("cuadros/medio", "webp"),
                             ("portadas/medio", "webp"), ("portadas/og", "jpg")):
            archivos = set(os.listdir(os.path.join(raiz, "img", carpeta)))
            faltan = sorted(n for n in nombres if f"{n}.{ext}" not in archivos)
            if faltan:
                fallas.append(f"img/{carpeta}: faltan {len(faltan)} miniaturas ({', '.join(faltan[:3])}). Revisar herramientas/miniaturas.py.")
        pg.goto(f"{base}?abrir={lid}")
        try:
            pg.wait_for_function(ver_ficha, timeout=15000)
        except Exception:
            fallas.append(f"textos aparte: la ficha de {lid} no muestra su resumen, parecidos con su oración o el crédito de la portada")
        pg.wait_for_function(f"async () => {{ await navigator.serviceWorker.ready; return !!(await caches.match(new URL('fichas/{lid}.json', location.href).href)); }}",
                             timeout=60000, polling=500)
        ctx.new_cdp_session(pg).send("Network.clearBrowserCache")
        ctx.set_offline(True)
        pg.goto(f"{base}?abrir={lid}")
        try:
            pg.wait_for_function(ver_ficha, timeout=15000)
        except Exception:
            fallas.append(f"textos aparte: sin señal, la ficha de {lid} ya abierta no muestra sus textos")
    except Exception as e:
        fallas.append(f"textos aparte: no se pudo revisar ({str(e).splitlines()[0]})")
    fallas += [f"textos aparte: error de JavaScript: {e}" for e in errores]
    ctx.close()
    return fallas


LENTA = "citas: abrir #citas con CPU x4 deja una tarea larga"


def revisar_citas_rapidas(nav, base):
    """Abrir #citas no congela un celular lento (12-dic-2026): con CPU x4, la sección Citas no deja una tarea larga de
    más de ~1 s (desordenarCitas era cuadrático y la dejaba pegada 5,6 s) y termina pintando todas las citas que anuncia."""
    fallas = []
    ctx = nav.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, service_workers="block")
    pg = ctx.new_page()
    pedidas = []
    pg.on("request", lambda r: pedidas.append(r.url))
    pg.add_init_script("""window.__largas = []; new PerformanceObserver(l => { for (const e of l.getEntries())
        __largas.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true });""")
    ctx.new_cdp_session(pg).send("Emulation.setCPUThrottlingRate", {"rate": 4})
    try:
        pg.goto(f"{base}#inicio")
        esperar_red(pg)
        pg.wait_for_timeout(1500)
        if any("/fichas/_citas.json" in u for u in pedidas):
            fallas.append("inicio: carga todas las citas al mostrar solo la del día y la exclusiva")
        if not pg.locator("#citaDia[href]:not([hidden])").count():
            fallas.append("inicio: falta la cita del día en la portada")
        t0 = pg.evaluate("performance.now()")
        pg.evaluate("location.hash = '#citas'")
        pg.wait_for_function("() => document.querySelectorAll('#listaCitas .cita').length > 0", timeout=60000)
        pg.wait_for_timeout(4000)
        # Las citas se pintan por tandas: con CPU x4 y 6.483 citas (lote 21-dic-2026) 4 s no
        # alcanzaban y la cuenta salía corta. Se espera a que termine, sin pasar de 60 s.
        try:
            pg.wait_for_function("() => { const c = document.querySelector('#cCuenta'); return c && "
                                 "document.querySelectorAll('#listaCitas .cita').length === "
                                 "parseInt(c.textContent.replace(/\\./g, ''), 10); }", timeout=60000)
        except Exception:
            pass
        peor = pg.evaluate(f"Math.round(Math.max(0, ...__largas.filter(([t]) => t >= {t0}).map(([, d]) => d)))")
        if peor > 1000:
            fallas.append(f"{LENTA} de {peor} ms (máximo ~1.000)")
        n, cuenta = pg.evaluate("[document.querySelectorAll('#listaCitas .cita').length, document.querySelector('#cCuenta').textContent]")
        if not re.match(rf"{n}\D", cuenta.replace(".", "")):
            fallas.append(f"citas: se pintaron {n} citas y la cuenta dice «{cuenta}»")
    except Exception as e:
        fallas.append(f"citas: no se pudo medir ({str(e).splitlines()[0]})")
    ctx.close()
    return fallas


def revisar_app(nav, base):
    """La app se encuentra y se descarga fácil (él, 24-dic-2026): cada aparato ve primero lo suyo, con su botón
    principal entero en la primera pantalla. Android baja el APK; el iPhone, que no lo instala, ve sus pasos."""
    fallas = []
    casos = [("Android", 360, 740, "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/130.0 Mobile Safari/537.36", ".a"),
             ("iPhone", 375, 667, "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1", ".i"),
             ("computador", 1366, 600, "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36", ".c")]
    for nombre, w, h, ua, sel in casos:
        ctx = nav.new_context(viewport={"width": w, "height": h}, user_agent=ua, service_workers="block")
        pg = ctx.new_page()
        for ruta in (APP, APP_EN):
            pg.goto(base + ruta)
            esperar_red(pg)
            r = pg.evaluate("""() => { const v = [...document.querySelectorAll('.app .para')].filter(e => e.offsetParent);
                const b = v[0] && v[0].querySelector('.btn.prim');
                return {n: v.length, clase: v[0] ? v[0].className : '', href: b ? b.href : '', fondo: b ? b.getBoundingClientRect().bottom : 1e9,
                        rotas: [...document.querySelectorAll('.app img')].filter(i => i.offsetParent && !i.naturalWidth).length}; }""")
            if r["n"] != 1 or not r["clase"].endswith(sel[1:]):
                fallas.append(f"{ruta} en {nombre}: no muestra solo lo de ese aparato")
            if r["fondo"] > h:
                fallas.append(f"{ruta} en {nombre}: el botón principal queda bajo la primera pantalla ({round(r['fondo'])}px de {h})")
            if (nombre == "Android") != r["href"].endswith("/releases/latest/download/lector-fenix.apk"):
                fallas.append(f"{ruta} en {nombre}: el botón principal lleva a {r['href']}")
            if r["rotas"]:
                fallas.append(f"{ruta} en {nombre}: una imagen no carga")
        # Desde la portada: el enlace a la app se ve sin bajar y lleva a la página.
        pg.goto(base)
        esperar_red(pg)
        pg.wait_for_timeout(300)
        caja = pg.locator("#heroApp").bounding_box()
        if not caja or caja["y"] + caja["height"] > h:
            fallas.append(f"portada en {nombre}: «Descargar la app» no se ve en la primera pantalla")
        else:
            pg.click("#heroApp")
            pg.wait_for_url("**/" + APP, timeout=5000)
        ctx.close()
    return fallas


def en_partes(raiz):
    """Corre PARTES en procesos aparte, A_LA_VEZ como máximo según la memoria libre, y junta sus fallas en orden."""
    def una(parte):
        with tempfile.TemporaryDirectory() as d:
            sale, t = os.path.join(d, "fallas.json"), time.time()
            pr = subprocess.run([sys.executable, "-X", "utf8", os.path.abspath(__file__), raiz, "--parte", parte, "--salida", sale],
                                capture_output=True, text=True, encoding="utf-8", errors="replace")
            if pr.returncode or not os.path.exists(sale):
                return [f"{parte}: la revisión no terminó: {(pr.stdout + pr.stderr).strip()[-600:]}"], time.time() - t
            with open(sale, encoding="utf-8") as f:
                return json.load(f), time.time() - t
    def con_reintento(parte):
        # Solo se repite la parte que se cortó sin dar resultado (la red que no se aquieta con el equipo
        # cargado); una falla de diseño vale a la primera.
        fs, t = una(parte)
        if fs and fs[0].startswith(f"{parte}: la revisión no terminó"):
            fs, t2 = una(parte)
            t += t2
        return fs, t
    n = cuantas_a_la_vez()
    with ThreadPoolExecutor(n) as ex:
        res = list(ex.map(con_reintento, PARTES))
    print(f"Tiempos de la guardia ({n} a la vez): " + ", ".join(f"{p} {t:.0f} s" for p, (_, t) in zip(PARTES, res)))
    fallas = [f for fs, _ in res for f in fs]
    # La velocidad se mide con el equipo cargado por la propia guardia: el 25-dic-2026 rechazó «El bosque alto»
    # y repetida tres veces pasó las tres. Se repite sola, con el mismo límite; si vuelve a pasarse, falla.
    for _ in range(2):
        lentas = [f for f in fallas if f.startswith(LENTA)]
        if not lentas:
            break
        print(f"{lentas[0]}: se repite sola.")
        fallas = [f for f in fallas if f not in lentas] + con_reintento(SOLA)[0]
    return fallas


def revisar(raiz, capturas=None, parte=None):
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        sys.exit("Falta playwright (pip install playwright && playwright install chromium).")
    srv = servir(raiz)
    base = f"http://127.0.0.1:{srv.server_port}/"
    fallas = letras_fuente(raiz) if parte in (None, "paginas") else []
    ventanas = VENTANAS if parte is None else [VENTANAS[int(parte[7:])]] if parte.startswith("ventana") else []
    with sync_playwright() as p:
        nav = p.chromium.launch()
        if capturas:
            capturar(nav, base, capturas)
        if parte == SOLA:
            fallas += revisar_citas_rapidas(nav, base)
        if parte in (None, "paginas"):
            fallas += revisar_app(nav, base)
        for w, h in ventanas:
            pg = nav.new_page(viewport={"width": w, "height": h})
            errores = []
            pg.on("pageerror", lambda e: errores.append(str(e)))
            for vista in VISTAS + list(ESTATICAS):
                url = base + vista if vista in ESTATICAS else f"{base}#{vista}"
                errores.clear()
                pg.goto(url)
                esperar_red(pg)
                pg.wait_for_timeout(300)
                donde = f"{w}x{h} {vista}"
                ancho = pg.evaluate("document.documentElement.scrollWidth")
                if ancho > w + 1:
                    fallas.append(f"{donde}: scroll horizontal ({ancho}px en {w}px)")
                for e in errores:
                    fallas.append(f"{donde}: error de JavaScript: {e}")
                # Rendimiento (28-nov-2026): las listas largas usan content-visibility y lo de fuera de pantalla mide
                # una altura de reserva; los enlaces a una sección (#encuadernadores, que se comparte, y #otra-humanidad)
                # deben llegar igual a ella, con su título arriba de la pantalla y no cientos de px corrido.
                if vista == "colaborar":
                    for sec in ("encuadernadores", "otra-humanidad"):
                        ps = nav.new_page(viewport={"width": w, "height": h})  # como quien abre el enlace compartido
                        ps.goto(f"{base}#{sec}")
                        esperar_red(ps)
                        ps.wait_for_timeout(300)
                        # Con el equipo cargado la página aún se acomodaba al medir (Gulliver, 24-dic-2026: -1308px,
                        # sin haber tocado esa sección): se mide hasta 10 s, y vale si queda en su sitio dos veces
                        # seguidas. Un salto roto falla igual, solo que más tarde.
                        medir = f"document.getElementById('{sec}').getBoundingClientRect().top"
                        previa = None
                        for _ in range(20):
                            top = ps.evaluate(medir)
                            if previa is not None and abs(top - previa) < 1 and -5 <= top <= h * 0.4:
                                break
                            previa = top
                            ps.wait_for_timeout(500)
                        ps.close()
                        if not (-5 <= top <= h * 0.4):
                            fallas.append(f"{w}x{h} #{sec}: el salto deja la sección a {round(top)}px del borde de arriba")
                # Buscador del hero (él, 7-dic-2026): la lista de sugerencias se veía cortada por el borde del hero
                # (overflow:hidden) y tapada por la sección siguiente. Cada sugerencia debe verse entera y encima.
                if vista == "inicio":
                    pg.fill("#hBuscar", "im")
                    pg.wait_for_timeout(400)
                    tapadas = pg.evaluate("""() => {
                        const ul = document.getElementById('hLista');
                        if (!ul || ul.hidden || !ul.children.length) return ['la lista no se abrió'];
                        const r = ul.getBoundingClientRect(), malas = [];
                        for (const [x, y] of [[r.left + 20, r.bottom - 8], [r.right - 20, r.bottom - 8], [r.left + 20, r.top + 8]]) {
                            if (y > innerHeight) continue;
                            const e = document.elementFromPoint(x, y);
                            if (!e || !ul.contains(e)) malas.push(`(${Math.round(x)},${Math.round(y)}) ${e ? e.tagName.toLowerCase() + '.' + e.className : 'nada'}`);
                        }
                        return malas; }""")
                    # El foco virtual no se conserva al cambiar de consulta. Escape cierra las
                    # sugerencias; la siguiente flecha debe abrirlas con una opción ya seleccionada.
                    buscador = pg.locator("#hBuscar")
                    buscador.press("ArrowDown")
                    buscador.fill("cristo")
                    if buscador.get_attribute("aria-activedescendant") is not None:
                        fallas.append(f"{donde}: el buscador conserva una opción activa de la consulta anterior")
                    buscador.press("Escape")
                    if buscador.get_attribute("aria-expanded") != "false":
                        fallas.append(f"{donde}: Escape no cierra las sugerencias")
                    buscador.press("ArrowDown")
                    if (buscador.get_attribute("aria-activedescendant") != "hOp0"
                            or pg.locator("#hOp0").get_attribute("aria-selected") != "true"):
                        fallas.append(f"{donde}: la primera flecha no selecciona al reabrir las sugerencias")
                    pg.fill("#hBuscar", "")
                    if tapadas:
                        fallas.append(f"{donde}: la lista de sugerencias del buscador se ve cortada o tapada: {tapadas[:2]}")
                # Una sola letra (20-nov-2026): todo texto visible va en EB Garamond (var(--letra)); solo el código
                # (pre, code) va en monoespaciada. Antes convivían 49 reglas en system-ui con la Garamond.
                if w == VENTANAS[0][0] or w < 760:
                    ajenas = pg.evaluate("""() => [...document.querySelectorAll('body *')].filter(e => e.offsetParent
                            && !e.closest('pre, code, svg') && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())
                            && !getComputedStyle(e).fontFamily.startsWith('"EB Garamond"'))
                        .map(e => `${e.tagName.toLowerCase()}.${e.className} (${getComputedStyle(e).fontFamily.split(',')[0]})`)""")
                    for x in sorted(set(ajenas))[:5]:
                        fallas.append(f"{donde}: texto fuera de var(--letra): {x}")
                # El pie lleva el auspicio de Verum Data con su enlace, en todas las páginas (7-nov-2026).
                aus = pg.evaluate("""() => { const a = document.querySelector('footer a[href="https://verumdata.cl/"]');
                    const i = a && a.querySelector('img'); return {a: !!a, img: !!(i && i.complete && i.naturalWidth > 0)}; }""")
                if not aus["a"]:
                    fallas.append(f"{donde}: falta en el pie el auspicio de Verum Data con enlace a verumdata.cl")
                elif not aus["img"]:
                    fallas.append(f"{donde}: el auspicio de Verum Data no muestra su ícono (img/verum-data.svg)")
                # El pie enlaza la cuenta de Instagram de Fénix en todas las páginas, con su ícono (20-nov-2026).
                if not pg.evaluate("""() => [...document.querySelectorAll('footer a[href*="instagram.com/proyectofenixcl"]')]
                        .some(a => a.offsetParent && (s => s && s.getBoundingClientRect().width >= 12)(a.querySelector('svg')))"""):
                    fallas.append(f"{donde}: falta en el pie el enlace visible a Instagram (proyectofenixcl) con su ícono")
                # El pie va en columnas (marca, Biblioteca, Proyecto) con franja de base, igual en todas las páginas
                # (20-nov-2026, «muy básico»): no vuelve a ser una lista de líneas sueltas.
                if not pg.evaluate("""() => { const f = document.querySelector('footer');
                        return !!f && f.querySelectorAll('.pie-tit').length >= 2 && !!f.querySelector('.pie-logo img')
                            && !!f.querySelector('.pie-base') && f.querySelectorAll('.pie-col a').length >= 6; }"""):
                    fallas.append(f"{donde}: el pie no tiene sus columnas (marca, Biblioteca, Proyecto) ni la franja de base")
                # Ningún enlace ni botón del pie se ve subrayado en reposo (20-nov-2026: «Instalar como app» y Verum lo estaban).
                sub = pg.evaluate("""() => [...document.querySelectorAll('footer a, footer button')]
                        .filter(e => getComputedStyle(e).textDecorationLine.includes('underline')).map(e => e.textContent.trim())""")
                if sub:
                    fallas.append(f"{donde}: enlaces subrayados en el pie: {', '.join(sub)}")
                # Madera (9-nov-2026, «la madera está medio falsa»): la cabecera y el pie pintan la tabla de nogal de
                # herramientas/madera.py, y la imagen carga también desde las páginas de libro (su ruta lleva la base).
                mad = pg.evaluate("""() => { const cargo = performance.getEntriesByType('resource')
                        .some(e => e.name.includes('img/madera/nogal.webp') && (e.responseStatus || 200) < 400);
                    const usa = s => /nogal\\.webp/.test(getComputedStyle(document.querySelector(s)).backgroundImage);
                    return {cargo, cab: usa('header'), pie: usa('footer')}; }""")
                if not (mad["cab"] and mad["pie"]):
                    fallas.append(f"{donde}: la cabecera o el pie no usan la madera (img/madera/nogal.webp)")
                elif not mad["cargo"]:
                    fallas.append(f"{donde}: img/madera/nogal.webp no cargó (ruta rota)")
                # Los botones redondos de la cabecera (idioma, tema, lupa) son píldoras en todas las páginas; en las de
                # libro, «English» es un enlace del menú y heredaba el radio de 8 px (9-nov-2026).
                radios = pg.evaluate("""() => [...document.querySelectorAll('header .pildora')]
                    .map(e => (e.textContent.trim() || e.id) + ':' + parseFloat(getComputedStyle(e).borderTopLeftRadius))""")
                cuadrados = [r for r in radios if float(r.rsplit(":", 1)[1]) < 15]
                if cuadrados:
                    fallas.append(f"{donde}: botones de la cabecera que no son píldora: {cuadrados}")
                # Enlaces internos para Google (14-nov-2026: fichas rastreadas sin indexar, ninguna página las enlazaba
                # en HTML): la ficha enlaza su sección y «Más en <sección>», la sección lista sus libros y el pie de la
                # portada lleva las secciones visibles.
                if vista == LIBRO:
                    r = pg.evaluate("""() => ({cat: !!document.querySelector('.cabeza .meta a[href*="categoria/"]'),
                        mas: document.querySelectorAll('ul.mas-cat a[href*="libro/"]').length})""")
                    if not r["cat"] or r["mas"] < 3:
                        fallas.append(f"{donde}: la ficha no enlaza su sección o trae menos de 3 libros en «Más en» ({r})")
                    # Subrayados (28-nov-2026, «están muy feos»): las listas de títulos y «Ver toda la sección» van sin
                    # subrayado en reposo; el de la prosa, fino (1 px), separado de la letra y tenue.
                    s = pg.evaluate("""() => { const sub = e => getComputedStyle(e).textDecorationLine.includes('underline');
                        const lista = [...document.querySelectorAll('ul.parecidos a, p.ver-seccion a')].filter(sub).map(e => e.textContent.trim());
                        const p = document.querySelector('.cabeza .meta a'); const c = p ? getComputedStyle(p) : null;
                        const fino = !c || (parseFloat(c.textDecorationThickness) <= 1.5 && parseFloat(c.textUnderlineOffset) >= 2
                            && c.textDecorationColor !== c.color);
                        return {lista, fino}; }""")
                    if s["lista"]:
                        fallas.append(f"{donde}: títulos subrayados en reposo: {s['lista'][:3]}")
                    if not s["fino"]:
                        fallas.append(f"{donde}: el subrayado de los enlaces de la prosa es el grueso por defecto")
                if vista in LECTURAS:
                    secciones, cita = LECTURAS[vista]
                    texto = pg.locator("#texto-completo")
                    enlace = pg.locator('a[href="#texto-completo"]')
                    if texto.count() != 1 or not texto.is_visible() or enlace.count() != 1 or not enlace.is_visible():
                        fallas.append(f"{donde}: falta el texto completo o su enlace visible")
                    elif texto.locator("h3").count() != secciones or cita not in texto.inner_text():
                        fallas.append(f"{donde}: texto completo truncado")
                    if pg.locator('meta[name="robots"][content*="noindex"]').count():
                        fallas.append(f"{donde}: texto completo excluido del índice")
                if vista == HADA:
                    capitulos = pg.locator("#leer-en-linea + ul a[href^='leer/']")
                    if capitulos.count() < 4 or not pg.locator(f'a[href="{GALERIA_HADA}"]').is_visible():
                        fallas.append(f"{donde}: falta el acceso a los tres cuentos y la galería")
                if vista == HADA + GALERIA_HADA:
                    figuras = pg.locator(".texto figure")
                    if figuras.count() != 34 or figuras.locator("img[alt][loading=lazy]").count() != 34 or figuras.locator("figcaption").count() != 34:
                        fallas.append(f"{donde}: galería incompleta o sin textos alternativos/pies")
                    elif not figuras.first.locator("img").evaluate("(i) => i.complete && i.naturalWidth > 0"):
                        fallas.append(f"{donde}: no carga la primera ilustración")
                if vista == CATEGORIA:
                    n = pg.evaluate("document.querySelectorAll('main ul.lista a.tt[href*=\"libro/\"]').length")
                    if n < 3:
                        fallas.append(f"{donde}: la sección lista {n} libros")
                if vista == "inicio":
                    n = pg.evaluate("[...document.querySelectorAll('footer a[href^=\"categoria/\"]')].filter(a => a.offsetParent).length")
                    if n < 3:
                        fallas.append(f"{donde}: el pie de la portada muestra {n} enlaces a secciones")
                if vista != "inicio":
                    continue
                # Una tabla por fila: el tramo de repisa de cada libro sigue la veta del vecino (--rx distinto).
                rx = pg.evaluate("""() => [...document.querySelectorAll('.grilla > .libro')].filter(l => l.offsetParent)
                    .slice(0, 4).map(l => l.style.getPropertyValue('--rx') + ' ' + l.style.getPropertyValue('--ry'))""")
                if len(rx) > 1 and len(set(rx)) < len(rx):
                    fallas.append(f"{donde}: las repisas repiten el mismo recorte de madera bajo cada libro (--rx --ry {rx})")
                r = pg.evaluate("""() => {
                    const q = s => document.querySelector(s);
                    return {cifras: q('.hero .cifras').getBoundingClientRect().bottom,
                            barra: q('header').getBoundingClientRect().height,
                            numeros: [...document.querySelectorAll('.hero .cifras b')].map(b => b.textContent.trim()),
                            celdas: [...document.querySelectorAll('#accesos .acceso')].reduce((n, a) => n + (a.classList.contains('ancho') ? 2 : 1), 0),
                            columnas: getComputedStyle(q('#accesos')).gridTemplateColumns.split(' ').length,
                            citaDia: !q('#citaDia').hidden && q('#citaDia').textContent.trim().length > 0,
                            // Campaña de Catapultame: mientras no pase su data-hasta, se ve entera y su botón cabe.
                            campana: (() => { const c = q('#campana'); if (!c) return 'fuera';
                                const b = c.querySelector('a.btn'); return c.offsetHeight > 0 && b && b.href.includes('catapultame.com')
                                    && c.scrollWidth <= c.clientWidth + 1 ? 'ok' : 'mal'; })(),
                            // Línea de investigación: cada obra con su título visible y sin desbordar su tarjeta.
                            obras: [...document.querySelectorAll('#lineaInv .obra')].map(o =>
                                o.querySelector('h3').textContent.trim().length > 0 && o.scrollWidth <= o.clientWidth + 1)};
                }""")
                if r["celdas"] % r["columnas"]:
                    fallas.append(f"{donde}: la grilla de accesos queda con hueco ({r['celdas']} celdas en {r['columnas']} columnas)")
                if not r["citaDia"]:
                    fallas.append(f"{donde}: la cita del día no se ve")
                if r["campana"] == "mal":
                    fallas.append(f"{donde}: la banda de la campaña de Catapultame no se ve bien o su botón no enlaza a la campaña")
                if len(r["obras"]) < 3 or not all(r["obras"]):
                    fallas.append(f"{donde}: la línea de investigación no muestra bien sus obras {r['obras']}")
                if r["cifras"] > h:
                    fallas.append(f"{donde}: las cifras del hero quedan bajo la primera pantalla "
                                  f"(terminan en {round(r['cifras'])}px, la ventana mide {h}px)")
                if not all(r["numeros"]):
                    fallas.append(f"{donde}: cifras del hero vacías {r['numeros']}")
                if any(re.search(r"\d{4}", x) for x in r["numeros"]):
                    fallas.append(f"{donde}: cifras del hero sin separador de miles {r['numeros']}")
                if w > 760 and r["barra"] > ALTO_BARRA:
                    fallas.append(f"{donde}: la barra de arriba mide {round(r['barra'])}px (el menú no cabe en una línea)")
                if capturas:
                    pg.screenshot(path=os.path.join(capturas, f"inicio_{w}x{h}.png"))
            pg.close()
        if parte == "lector":
            fallas += revisar_lector(nav, base, raiz)
        if parte not in (None, "paginas"):
            nav.close()
            srv.shutdown()
            return fallas
        # La barra del sistema del celular (y de la app instalada) se pinta con el theme-color: si no es el
        # fondo de la cabecera, arriba se ve un corte de color. Se mira en claro, en oscuro y tras el botón ◐.
        for esquema in ("light", "dark"):
            pg = nav.new_page(viewport={"width": 390, "height": 844}, color_scheme=esquema)
            for vista in ("inicio", LIBRO):
                pg.goto(base + LIBRO if vista == LIBRO else f"{base}#{vista}")
                esperar_red(pg)
                pasos = [esquema] + (["◐"] if vista == "inicio" else [])
                for paso in pasos:
                    if paso == "◐":
                        pg.evaluate("document.querySelector('#btnTema').click()")  # en el celular va dentro del menú
                        pg.wait_for_timeout(100)
                    r = pg.evaluate("""() => {
                        const m = [...document.querySelectorAll('meta[name="theme-color"]')]
                            .find(x => !x.media || matchMedia(x.media).matches);
                        // Desde el 9-nov-2026 la cabecera es de madera (--cabecera), no del color del papel (--bg):
                        // se compara con esa variable y con el color que de verdad pinta el <header>.
                        const cab = getComputedStyle(document.documentElement).getPropertyValue('--cabecera').trim();
                        const h = document.querySelector('header'), c = document.createElement('i');
                        c.style.color = cab; document.body.appendChild(c);
                        const rgbCab = getComputedStyle(c).color; c.remove();
                        return {barra: (m || {}).content || '', bg: cab, pinta: h ? getComputedStyle(h).backgroundColor : '', rgbCab};
                    }""")
                    if not r["bg"] or r["barra"].lower() != r["bg"].lower():
                        fallas.append(f"barra del celular {esquema} {vista} {paso}: theme-color {r['barra'] or 'ausente'} "
                                      f"y la cabecera es {r['bg'] or '(sin --cabecera)'} (se ve un corte de color arriba)")
                    elif r["pinta"] != r["rgbCab"]:
                        fallas.append(f"cabecera {esquema} {vista} {paso}: el <header> pinta {r['pinta']} y no --cabecera ({r['bg']})")
            pg.close()
        # Un enlace del menú lleva al principio de su vista aunque ya se esté en ella, abajo (el hash no
        # cambia y no hay hashchange), o en una sección de la misma vista (#editores -> Colaborar).
        # Con el equipo cargado, el desplazamiento suave (scroll-behavior: smooth) tarda segundos y se
        # medía a medio camino (26-oct-2026: «#encuadernadores -> #editorial deja la página en 10056px»,
        # y la página sí llegaba arriba): antes del clic se espera a que la página quede quieta (posición
        # y alto, que crece con las imágenes diferidas), y después se le da hasta 15 s para llegar arriba.
        # Un salto roto igual falla, solo que más tarde. Sin networkidle: con carga a veces no llega nunca.
        def quieta():
            pg.evaluate("delete window.__quieta")
            try:
                pg.wait_for_function("""() => { const y = scrollY + ':' + document.documentElement.scrollHeight,
                                                      t = performance.now(), q = window.__quieta;
                                                if (!q || q.y !== y) { window.__quieta = {y, t}; return false; }
                                                return t - q.t > 500; }""", timeout=15000)
            except Exception:
                pass  # si nunca se aquieta, se mide igual: la falla, si la hay, la dice el salto
        pg = nav.new_page(viewport={"width": 1280, "height": 720})
        pg.goto(f"{base}#inicio")
        esperar_red(pg)
        for desde, destino in [(v, v) for v in VISTAS] + [("editores", "colaborar"), ("encuadernadores", "colaborar")]:
            pg.goto(f"{base}#{desde}")
            pg.wait_for_timeout(300)
            quieta()  # que termine la bajada a #editores o #encuadernadores
            pg.evaluate("window.scrollTo({top: document.documentElement.scrollHeight, behavior: 'instant'})")
            quieta()
            if pg.evaluate("scrollY") < 50:
                continue  # la vista cabe entera: no hay a dónde volver
            # La cabecera incluye la marca (#inicio); una vista sin enlace arriba (Oraciones) no se mide.
            if not pg.evaluate(f"""() => {{ const a = document.querySelector('header a[href="#{destino}"]');
                                          if (a) a.click(); return !!a; }}"""):
                continue
            try:
                pg.wait_for_function("scrollY <= 5", timeout=15000)
            except Exception:
                pass
            y = pg.evaluate("scrollY")
            if y > 5:
                fallas.append(f"menú: desde #{desde} abajo, el enlace a #{destino} deja la página en {round(y)}px y no arriba")
        pg.close()
        # Con la ficha abierta la URL ya es libro/<id>/: el enlace que se comparte y los de la ficha
        # (parecidos, página del libro) no pueden repetir libro/<id>/ (un enlace a WhatsApp salía así).
        pg = nav.new_page(viewport={"width": 390, "height": 844})
        pg.add_init_script("navigator.share = async d => { window.__compartido = d.url; };")
        pg.goto(f"{base}#biblioteca")
        esperar_red(pg)
        for paso in ("ficha", "parecido"):
            sel = "#dlgLibro a.parecido" if paso == "parecido" else ".libro, .fila[data-id]"
            if not pg.evaluate(f"() => {{ const a = document.querySelector('{sel}'); if (a) a.click(); return !!a; }}"):
                fallas.append(f"compartir: no hay {paso} que abrir")
                break
            pg.wait_for_timeout(500)
            pg.evaluate("document.querySelector('#btnCompartir').click()")
            pg.wait_for_timeout(200)
            urls = pg.evaluate("""() => [location.href, window.__compartido || '',
                ...[...document.querySelectorAll('#dlgLibro a[href*="libro/"]')].map(a => a.href)]""")
            if not urls[1]:
                fallas.append(f"compartir ({paso}): el botón no entregó enlace")
            for u in urls:
                if u.count("/libro/") > 1:
                    fallas.append(f"compartir ({paso}): enlace con la ruta repetida {u}")
        pg.close()
        # La vista Editorial se retiró (él, 26-dic-2026: 9 de cada 10 libros son edición propia y repetía la biblioteca).
        # No vuelve al menú, su enlace viejo lleva a la biblioteca, y Colaborar muestra sus formas de ayudar
        # y los libros buscados sin una lista de libros encima.
        for idioma in ("", "?l=en"):
            pg = nav.new_page(viewport={"width": 390, "height": 844})
            pg.goto(f"{base}{idioma}#editorial")
            esperar_red(pg)
            if not pg.evaluate("location.hash === '#biblioteca' && document.querySelector('#v-biblioteca').classList.contains('on')"):
                fallas.append(f"editorial{idioma}: el enlace viejo #editorial no lleva a la biblioteca")
            if pg.evaluate("!!document.querySelector('a[href$=\"#editorial\"]')"):
                fallas.append(f"editorial{idioma}: queda un enlace a la vista Editorial")
            pg.goto(f"{base}{idioma}#colaborar")
            esperar_red(pg)
            r = pg.evaluate("""() => ({ formas: [...document.querySelectorAll('#v-colaborar .formas a')].filter(a => a.offsetHeight > 0).length,
                buscados: document.querySelectorAll('#listaBuscados > .buscado').length,
                alto: document.querySelector('#editores').getBoundingClientRect().top + scrollY })""")
            if r["formas"] < 5 or not r["buscados"] or r["alto"] > 844:
                fallas.append(f"colaborar{idioma}: faltan formas de ayudar o libros buscados, o #editores no parte en la primera pantalla: {r}")
            pg.close()
        # Editorial primero (él, 20-nov-2026): en la biblioteca, y en toda la web, los libros de la
        # editorial Fénix (`editorial` en datos.js) van antes que cualquier otro.
        for sufijo in ("", "?l=en"):
            pg = nav.new_page(viewport={"width": 1280, "height": 900})
            pg.goto(f"{base}{sufijo}#biblioteca")
            esperar_red(pg)
            # La marca sale del catálogo (las filas no llevan etiqueta desde el 26-dic-2026): `editorial` puede venir de la versión del idioma.
            r = pg.evaluate("""() => { const lang = document.documentElement.lang.slice(0, 2), porId = new Map(window.FENIX.libros.map(l => [l.id, l]));
                const esEd = id => { const l = porId.get(id), v = (l.versiones || {})[lang]; return !!(v && l.idioma !== lang ? { ...l, ...v } : l).editorial; };
                const marca = [...document.querySelectorAll('#catalogo .fila[data-id]')].map(e => esEd(e.dataset.id));
                const n = marca.filter(Boolean).length;
                return { n, ok: marca.slice(0, n).every(Boolean) }; }""")
            if not r["n"]:
                fallas.append(f"biblioteca{sufijo}: no aparece ningún libro de la editorial Fénix")
            elif not r["ok"]:
                fallas.append(f"biblioteca{sufijo}: los libros de la editorial Fénix no van todos al principio")
            # Citas solo de la editorial (él, 28-nov-2026): la cita del día de la portada y toda la
            # sección Citas salen de libros con `editorial` (propio o de la versión del idioma).
            ed_js = """a => { const lang = document.documentElement.lang.slice(0, 2);
                const m = (a.getAttribute('href') || '').match(/libro\\/([^/]+)\\//); const o = m && window.FENIX.libros.find(x => x.id === m[1]);
                return !!(o && (((o.versiones || {})[lang] || {}).editorial || (o.idioma === lang && o.editorial))); }"""
            pg.evaluate("location.hash = '#inicio'")
            # La cita llega aparte en la ficha del día. Se espera salvo en idiomas sin citas.
            pg.wait_for_function("(() => { const d = document.querySelector('#citaDia'); return d && (document.querySelector('#navCitas').hidden ? true : !d.hidden && d.getAttribute('href')); })()", timeout=15000)
            dia = pg.evaluate(f"() => {{ const ed = {ed_js}; const d = document.querySelector('#citaDia'); return d.hidden || ed(d); }}")
            # Un idioma sin citas de la editorial esconde «Citas» del menú en vez de mostrarla vacía.
            sin_citas = pg.evaluate("document.querySelector('#navCitas').hidden")
            pg.evaluate("location.hash = '#citas'")
            if not sin_citas:
                pg.wait_for_function("document.querySelectorAll('#listaCitas a.cita').length > 0", timeout=5000)
            pg.wait_for_timeout(300)
            r = pg.evaluate(f"""() => {{ const ed = {ed_js}; const lista = [...document.querySelectorAll('#listaCitas a.cita')];
                return {{ n: lista.length, malas: lista.filter(a => !ed(a)).length }}; }}""")
            r["dia"] = dia
            if (not r["n"] and not sin_citas) or r["malas"] or not r["dia"]:
                fallas.append(f"citas{sufijo}: hay citas de libros que no son de la editorial Fénix ({r['malas']} de {r['n']}, cita del día {'bien' if r['dia'] else 'mal'})")
            pg.evaluate("location.hash = '#biblioteca'")
            pg.wait_for_selector("#catalogo .fila[data-id]", timeout=5000)
            # Lista o cuadros (él, 23-nov-2026): el botón «Cuadros» pasa las mismas filas, en el mismo
            # orden, a tarjetas con portada; «Lista» las devuelve.
            # La lista se pinta por tramos (12-dic-2026): se cuenta cuando #catalogo ya no lleva data-pintando, y la
            # primera pantalla tiene que estar al tiro (no se espera la lista entera para ver libros).
            r = pg.evaluate("""async () => { const ids = s => [...document.querySelectorAll('#catalogo ' + s)].map(e => e.dataset.id);
                const listo = async () => { for (let i = 0; i < 200 && document.querySelector('#catalogo[data-pintando]'); i++) await new Promise(ok => setTimeout(ok, 50)); };
                await listo();
                const filas = ids('.fila[data-id]');
                document.querySelector('#vistaBib [data-vista="cuadros"]').click();
                const alTiro = ids('.grilla > .libro[data-id]').length;
                await listo();
                const cuadros = ids('.grilla > .libro[data-id]');
                const portadas = document.querySelectorAll('#catalogo .grilla > .libro .portada').length;
                document.querySelector('#vistaBib [data-vista="lista"]').click();
                await listo();
                return { filas: filas.join(), cuadros: cuadros.join(), portadas, n: cuadros.length, alTiro,
                         vuelta: ids('.fila[data-id]').join() === filas.join() }; }""")
            if not r["n"] or r["cuadros"] != r["filas"] or r["portadas"] != r["n"] or not r["vuelta"]:
                fallas.append(f"biblioteca{sufijo}: la vista en cuadros no muestra los mismos libros con portada, o no vuelve a lista")
            if r["alTiro"] < min(r["n"], 12):
                fallas.append(f"biblioteca{sufijo}: la primera pantalla de libros no aparece al tiro ({r['alTiro']} de {r['n']})")
            if pg.evaluate("document.querySelector('#catalogo .sin-epub-grupo')?.nextElementSibling != null"):
                fallas.append(f"biblioteca{sufijo}: el grupo sin EPUB quedó antes de los últimos libros")
            pg.close()
        # Como Netflix (4-nov-2026): lo abierto para leer va a «Seguir leyendo» y lo marcado a «Tus favoritos»
        # en la portada; la ficha abierta desde otra no repite en Parecidos el libro del que se vino.
        pg = nav.new_page(viewport={"width": 390, "height": 844})
        pg.goto(f"{base}#biblioteca")
        esperar_red(pg)
        pg.evaluate("document.querySelector('.fila[data-id]').click()")
        pg.wait_for_timeout(500)
        origen = pg.evaluate("document.querySelector('#dlgLibro').dataset.id")
        # Sin filtros, cambiar las marcas solo afecta a ese libro. El comentario queda como borrador.
        error = pg.evaluate("""async () => {
            const fila = document.querySelector('#catalogo .fila[data-id]');
            const comentario = () => document.querySelector('#formComentario textarea');
            comentario().value = 'Borrador sin enviar';
            for (const [boton, favorito, leido] of [['btnFav', true, false], ['btnLeido', true, true],
                                                  ['btnFav', false, true], ['btnLeido', false, false]]) {
                document.getElementById(boton).click();
                await new Promise(requestAnimationFrame);
                if (comentario()?.value !== 'Borrador sin enviar') return boton + ' borró el comentario';
                if (fila !== document.querySelector('#catalogo .fila[data-id]')) return boton + ' reconstruyó la lista';
                if (!!fila.querySelector('.fav') !== favorito || !!fila.querySelector('.leido') !== leido)
                    return boton + ' dejó marcas incorrectas en la fila';
            }
        }""")
        if error:
            fallas.append(f"biblioteca: {error}")
        pg.evaluate("document.querySelector('#dlgLibro a.parecido').click()")
        pg.wait_for_timeout(500)
        if pg.evaluate(f"[...document.querySelectorAll('#dlgLibro a.parecido')].some(a => a.getAttribute('href').includes('/libro/{origen}/'))"):
            fallas.append("parecidos: la ficha repite el libro del que se vino")
        actual = pg.evaluate("document.querySelector('#dlgLibro').dataset.id")
        pg.evaluate("""() => { const a = document.querySelector('#dlgLibro .descargas a[data-archivo]');
            if (a){ a.addEventListener('click', e => e.preventDefault(), { once: true }); a.click(); }
            document.querySelector('#btnFav').click(); document.querySelector('#cerrarFicha').click(); }""")
        pg.wait_for_timeout(500)
        pg.evaluate("location.hash = 'inicio'")
        pg.wait_for_timeout(800)
        mios = pg.evaluate("""[[...document.querySelectorAll('#seguirLeyendo [data-id]')].map(e => e.dataset.id),
            [...document.querySelectorAll('#misFavoritos [data-id]')].map(e => e.dataset.id)]""")
        if actual not in mios[0]:
            fallas.append("portada: el libro abierto para leer no aparece en «Seguir leyendo»")
        if actual not in mios[1]:
            fallas.append("portada: el favorito no aparece en «Tus favoritos»")
        pg.close()
        # Parecidos como Netflix (4-nov-2026): la ficha abierta desde otra parte arriba y trae ← que vuelve a
        # la anterior donde se dejó; ← y × siguen a la vista al bajar (antes se iban con el scroll).
        pg = nav.new_page(viewport={"width": 390, "height": 844})
        pg.goto(f"{base}#biblioteca")
        esperar_red(pg)
        pg.evaluate("document.querySelector('.fila[data-id]').click()")
        pg.wait_for_timeout(500)
        titulo_a = pg.evaluate("document.querySelector('#fichaTitulo').textContent")
        pg.evaluate("const d = document.querySelector('#dlgLibro'); d.scrollTop = d.scrollHeight")
        pg.wait_for_timeout(200)
        y_a = pg.evaluate("document.querySelector('#dlgLibro').scrollTop")
        if pg.evaluate("document.querySelector('#cerrarFicha').getBoundingClientRect().top") < 0:
            fallas.append("parecidos: al bajar por la ficha la × se va con el scroll")
        pg.evaluate("document.querySelector('#dlgLibro a.parecido').click()")
        pg.wait_for_timeout(500)
        if pg.evaluate("document.querySelector('#dlgLibro').scrollTop") > 5:
            fallas.append("parecidos: la ficha abierta desde otra no parte arriba")
        if pg.evaluate("(document.querySelector('#volverFicha') || {hidden: true}).hidden"):
            fallas.append("parecidos: la ficha abierta desde otra no muestra ← para volver")
        else:
            pg.evaluate("document.querySelector('#volverFicha').click()")
            pg.wait_for_timeout(600)
            if pg.evaluate("document.querySelector('#fichaTitulo').textContent") != titulo_a:
                fallas.append("parecidos: ← no vuelve al libro anterior")
            elif abs(pg.evaluate("document.querySelector('#dlgLibro').scrollTop") - y_a) > 5:
                fallas.append("parecidos: ← vuelve al libro anterior pero no a donde se dejó")
        pg.close()
        # Ficha lo más simple (él, Kempis, 7-dic-2026): una obra con dos ediciones en el mismo idioma muestra
        # arriba un solo juego de descargas (la de Fénix); la otra edición va plegada en «Otra edición».
        otra_sel = """() => { const r = document.querySelector('#dlgLibro') ? '#dlgLibro ' : '';
            const fuera = [...document.querySelectorAll(r + 'a[data-archivo]')].filter(a => !a.closest('details.otra-edicion'));
            const d = document.querySelector(r + 'details.otra-edicion');
            return [fuera.length, fuera.some(a => /granada/.test(a.href)), !!d, d ? d.open : false]; }"""
        pg = nav.new_page(viewport={"width": 390, "height": 844})
        pg.goto(f"{base}#biblioteca")
        esperar_red(pg)
        pg.evaluate("""() => { const a = document.createElement('a'); a.className = 'fila'; a.dataset.id = 'imitacion-de-cristo';
            document.body.append(a); a.click(); }""")
        pg.wait_for_timeout(500)
        # Las descargas salen de Cloudflare y el EPUB lleva su nombre con huella en la ruta (nube.py, 25-dic-2026).
        nube_sel = """nube => [...document.querySelectorAll('a[data-archivo]')].map(a => a.href)
            .filter(h => !h.startsWith(nube) || !/\\/d\\/([^/]+)\\/\\1-[0-9a-f]{6}\\.epub$|\\/libros\\/[^/]+\\.pdf$/.test(h))"""
        if mal := pg.evaluate(nube_sel, NUBE):
            fallas.append(f"descargas (ficha): no salen de Cloudflare con su nombre: {mal[:3]}")
        for donde, (n, granada, hay, abierta) in (("ficha", pg.evaluate(otra_sel)),):
            if n != 2 or granada or not hay or abierta:
                fallas.append(f"otra edición ({donde}): Imitación de Cristo debe mostrar solo EPUB y PDF de Fénix arriba y la otra edición plegada (descargas fuera: {n}, Granada fuera: {granada}, plegada: {hay and not abierta})")
        pg.goto(f"{base}libro/imitacion-de-cristo/")
        esperar_red(pg)
        if not pg.evaluate("""async () => { const i = document.querySelector('.lado img'); if (!i) return false;
            await i.decode().catch(() => {}); return i.naturalWidth >= 400; }"""):
            fallas.append("página del libro: la portada grande no carga (Cloudflare, nube.py)")
        if mal := pg.evaluate(nube_sel, NUBE):
            fallas.append(f"descargas (página del libro): no salen de Cloudflare con su nombre: {mal[:3]}")
        n, granada, hay, abierta = pg.evaluate(otra_sel)
        if n != 2 or granada or not hay or abierta:
            fallas.append(f"otra edición (página del libro): solo EPUB y PDF de Fénix arriba y la otra edición plegada (descargas fuera: {n}, Granada fuera: {granada}, plegada: {hay and not abierta})")
        pg.close()
        # La página estática del libro (la que se abre desde WhatsApp) también lleva Compartir.
        pg = nav.new_page(viewport={"width": 390, "height": 844})
        pg.add_init_script("navigator.share = async d => { window.__compartido = d.url; };")
        pg.goto(f"{base}libro/ligorio-the-glories-of-mary/")
        esperar_red(pg)
        if not pg.evaluate("() => { const b = document.querySelector('#btnCompartir'); if (b) b.click(); return !!b; }"):
            fallas.append("compartir (página del libro): falta el botón Compartir")
        else:
            pg.wait_for_timeout(200)
            if not pg.evaluate("window.__compartido || ''").endswith("/libro/ligorio-the-glories-of-mary/"):
                fallas.append("compartir (página del libro): el botón no entregó el enlace de la página")
        pg.close()
        # Libro de audios (medita.cc): sin botones «Escuchar en línea», que desordenaban la fila (él,
        # 23-dic-2026); la ficha enumera las once meditaciones, cada una con su audio; en la página estática y en index.html.
        pg = nav.new_page(viewport={"width": 390, "height": 844})
        revisa_audio = """() => { const d = document.querySelector('#dlgLibro[open]') || document;
            const b = [...d.querySelectorAll('a.btn')].map(a => a.textContent);
            return !b.some(t => t.startsWith('Escuchar en línea')) && !b.some(t => t.startsWith('Leer en línea'))
                && d.querySelectorAll('ol.audios li a[href$=".mp3"]').length === 11; }"""
        for url, donde in [(r.format(i), f"{d}, {i}")
                           for i in ("sada-trabajar-para-la-eternidad", "sada-hacer-sitio-a-jesus", "sada-ir-con-jesus", "sada-en-casa-de-jose")
                           for r, d in (("libro/{}/", "página del libro"), ("?abrir={}", "ficha de index.html"))]:
            pg.goto(base + url)
            esperar_red(pg)
            pg.wait_for_timeout(300)
            if not pg.evaluate(revisa_audio):
                fallas.append(f"audios ({donde}): sobra un botón «Escuchar en línea» o falta la lista de las 11 meditaciones")
        # Comentarios (él, 28-nov-2026: se publican al tiro, revisión posterior). En la página del libro y en la ficha:
        # formulario sin inicio de sesión; la lista llega del Apps Script (interceptado acá, sin red) y en la página
        # estática solo al acercarse a #comentarios; el comentario enviado aparece arriba al tiro.
        api = "https://script.google.com/macros/s/**"
        pedidos = []

        def falso_apps_script(r):
            if r.request.method == "POST":
                d = json.loads(r.request.post_data or "{}")
                cuerpo = {"ok": True, "comentario": {"fecha": "2026-11-28T15:00:00.000Z", "nombre": d.get("nombre", ""), "texto": d.get("comentario", "")}}
            else:
                pedidos.append(r.request.url)
                cuerpo = {"comentarios": [{"fecha": "2026-11-20T15:00:00.000Z", "nombre": "", "texto": "Comentario ya publicado (guardia)."}]}
            r.fulfill(status=200, content_type="application/json", body=json.dumps(cuerpo))

        pg.route(api, falso_apps_script)
        for url, donde, sel in (("libro/chesterton-manalive/", "página del libro", "form.comentar"), ("?abrir=chesterton-manalive", "ficha de index.html", "#dlgLibro form.comentar")):
            pedidos.clear()
            pg.goto(base + url)
            esperar_red(pg)
            pg.wait_for_timeout(300)
            if not pg.evaluate(f"() => {{ const f = document.querySelector('{sel}'); return !!f && !!f.querySelector('textarea[name=comentario]') && !f.querySelector('input[type=password], input[type=email]'); }}"):
                fallas.append(f"comentarios ({donde}): falta el formulario de comentarios o pide datos de cuenta")
                continue
            lista = sel.replace("form.comentar", "ul.comentarios")
            if donde == "página del libro":
                if pedidos and pg.evaluate("() => document.querySelector('ul.comentarios').getBoundingClientRect().top > innerHeight + 700"):
                    fallas.append("comentarios (página del libro): la lista se pide al cargar, no al acercarse")
                pg.locator(lista).scroll_into_view_if_needed()
            try:
                pg.wait_for_function(f"() => (document.querySelector('{lista}') || {{}}).textContent.includes('Comentario ya publicado')", timeout=5000)
            except Exception:
                fallas.append(f"comentarios ({donde}): no muestra la lista que entrega el Apps Script")
            if not any("id=chesterton-manalive" in u for u in pedidos):
                fallas.append(f"comentarios ({donde}): la lista no se pide al Apps Script con ?id=")
            pg.fill(f"{sel} textarea[name=comentario]", "Prueba de la guardia de diseño.")
            pg.click(f"{sel} button[type=submit]")
            try:
                pg.wait_for_selector(f"{sel} .estado.ok", timeout=5000)
                if not pg.evaluate(f"() => (document.querySelector('{lista} li') || {{}}).textContent.includes('Prueba de la guardia')"):
                    fallas.append(f"comentarios ({donde}): el comentario enviado no aparece arriba al tiro")
            except Exception:
                fallas.append(f"comentarios ({donde}): enviar no muestra el aviso de publicado")
        pg.unroute(api)
        # Formularios (31-dic-2026, murió FormSubmit): salen al Apps Script sin preflight, el .zip va adentro y
        # «Recibimos tu mensaje» aparece solo si el servicio lo confirma.
        recibidos, confirma = [], {"v": True}

        def falso_formulario(r):
            recibidos.append((r.request.headers.get("content-type", ""), json.loads(r.request.post_data or "{}")))
            r.fulfill(status=200, content_type="application/json" if confirma["v"] else "text/html",
                      body='{"ok": true}' if confirma["v"] else "<html>Error</html>", headers={"Access-Control-Allow-Origin": "*"})

        pg.route(api, falso_formulario)
        pg.goto(base)
        esperar_red(pg)
        mandar = """([asunto, campos, zip]) => { const f = document.querySelector(`form.formulario[data-asunto="${asunto}"]`);
          Object.entries(campos).forEach(([k, v]) => { f.elements[k].value = v; });
          if (zip) { const d = new DataTransfer(); d.items.add(new File(['PKprueba'], 'a.zip')); f.elements.attachment.files = d.files; }
          f.dispatchEvent(new Event('submit', {cancelable: true})); }"""
        estado = "a => document.querySelector(`form.formulario[data-asunto=\"${a}\"] .estado`).className"
        for asunto, campos, con_zip in (("Fénix - contacto", {"nombre": "Ana", "email": "a@b.cl", "mensaje": "Hola"}, False),
                                        ("Fénix - error reportado", {"libro": "Manalive"}, False),
                                        ("Fénix - libro para salvar", {"titulo": "X"}, False),
                                        ("Fénix - nuevo editor", {"nombre": "Ana", "email": "a@b.cl"}, False),
                                        ("Fénix - encuadernador", {"email": "a@b.cl"}, True)):
            for ok in (False, True):
                confirma["v"] = ok
                recibidos.clear()
                pg.evaluate(mandar, [asunto, campos, con_zip])
                try:
                    pg.wait_for_function(f"a => /\\b(ok|err)\\b/.test(({estado})(a))", arg=asunto, timeout=5000)
                except Exception:
                    pass
                clase = pg.evaluate(estado, asunto)
                tipo, d = recibidos[0] if recibidos else ("", {})
                if clase != ("estado ok" if ok else "estado err") or not tipo.startswith("text/plain") or d.get("_subject") != asunto \
                        or any(d.get(k) != v for k, v in campos.items()) or con_zip != (d.get("_archivo") == {"nombre": "a.zip", "base64": "UEtwcnVlYmE="}):
                    fallas.append(f"formulario «{asunto}» (confirma={ok}): quedó «{clase}», tipo «{tipo}», envió {list(d)}")
        pg.unroute(api)
        # Exclusiva de Fénix (17-nov-2026): bajo el hero en español, con botón que abre la ficha; oculta en inglés.
        for esquema in ("light", "dark"):
            pg2 = nav.new_page(viewport={"width": 360, "height": 740}, color_scheme=esquema)
            pg2.goto(base)
            esperar_red(pg2)
            pg2.wait_for_timeout(300)
            if not pg2.evaluate("() => { const c = document.querySelector('#exclusivo'); return !!c && !c.hidden && c.offsetHeight > 0 && !!c.querySelector('a.btn.prim.destacado-abrir') && c.scrollWidth <= c.clientWidth + 1; }"):
                fallas.append(f"exclusiva ({esquema}): falta o se ve mal el bloque «Exclusiva de Fénix» en el inicio")
            # Él, 20-nov-2026: en la portada tiene que quedar claro que el libro es de medita.cc.
            if not pg2.evaluate("() => { const c = document.querySelector('#exclusivo'); return !!c && !!c.querySelector('a[href^=\"https://medita.cc\"]') && /medita\\.cc/.test(c.querySelector('.eyebrow')?.textContent || ''); }"):
                fallas.append(f"exclusiva ({esquema}): el bloque no dice que las meditaciones son de medita.cc (antetítulo y enlace)")
            # Él, 24-dic-2026: el bloque mostraba un solo tomo; van todos los de D.exclusivosFenix, con portada, título y botón.
            if not pg2.evaluate("() => { const ids = window.FENIX.exclusivosFenix.map(x => x.id), ts = [...document.querySelectorAll('#exclusivo .tomo')]; return ids.length >= 3 && ts.length === ids.length && ts.every((e, i) => { const a = e.querySelector('a.btn.prim'); return a && a.dataset.id === ids[i] && a.offsetHeight > 0 && e.querySelector('h3').textContent.trim() && e.querySelector('.portada').offsetHeight > 0 && e.scrollWidth <= e.clientWidth + 1; }); }"):
                fallas.append(f"exclusiva ({esquema}): el bloque del inicio no muestra todos los tomos de medita.cc")
            # Leer en línea (2-dic-2026): la ficha de la exclusiva lista sus capítulos, y cada uno es una página
            # indexable, con sus notas y sin scroll horizontal, para que Google lleve a Fénix desde una frase del libro.
            pg3 = nav.new_page(viewport={"width": 360, "height": 740}, color_scheme=esquema)
            pg3.goto(base + "libro/sada-trabajar-para-la-eternidad/")
            esperar_red(pg3)
            cap = pg3.evaluate("() => { const a = document.querySelector('#leer-en-linea + ul a'); return a ? a.href : ''; }")
            if not cap:
                fallas.append(f"leer en línea ({esquema}): la ficha de la exclusiva no lista sus capítulos")
            else:
                pg3.goto(cap.replace("para-cada-rato-de-oracion", "1-dios-primer-obrero"))
                esperar_red(pg3)
                if not pg3.evaluate("() => !!document.querySelector('h1') && !!document.querySelector('.texto .notas p') && !document.querySelector('meta[name=robots][content*=noindex]') && !!document.querySelector('.pasos a') && document.documentElement.scrollWidth <= innerWidth + 1"):
                    fallas.append(f"leer en línea ({esquema}): el capítulo no se ve entero, no trae sus notas o no es indexable")
            pg3.close()
            # Él, 20-nov-2026: fondo de papel verjurado (claro) o cuero (oscuro) y resplandor del fénix bajo el hero.
            if not pg2.evaluate("() => { const b = getComputedStyle(document.body).backgroundImage; const r = document.querySelector('#v-inicio > .resplandor'); return b.includes('svg') && b.includes('radial-gradient') && !!r && getComputedStyle(r, '::before').backgroundImage.includes('radial-gradient'); }"):
                fallas.append(f"fondo ({esquema}): falta la textura de papel o cuero, o el resplandor del fénix bajo el hero")
            # Él, 3-dic-2026: el inicio medía 11.000 px (17.600 en celular) porque «Para empezar» (antes «Editorial Fénix») pintaba las
            # 108 ediciones; el inicio muestra dos filas y el resto queda en la biblioteca.
            n_ed, alto_ed = pg2.evaluate("() => { const b = document.querySelector('#bloqueEmpezar'); return [document.querySelectorAll('#recomendados > *').length, Math.round(b.getBoundingClientRect().height)]; }")
            if n_ed > 8 or alto_ed > 3000:
                fallas.append(f"inicio ({esquema}): «Para empezar» muestra {n_ed} libros en {alto_ed} px; máximo 8 (el resto va en la biblioteca) y sin altura de reserva")
            # Él, 20-nov-2026: la etiqueta «Solo en Fénix» heredó el estilo del bloque .exclusivo y salió
            # como un botón enorme, separado del libro. Toda etiqueta de tarjeta es una píldora baja.
            grandes = pg2.evaluate("() => [...document.querySelectorAll('.libro .etq')].filter(e => e.offsetHeight > 30 || e.offsetWidth > 220).map(e => e.textContent.trim()).slice(0, 3)")
            if grandes:
                fallas.append(f"etiquetas ({esquema}): etiqueta de tarjeta desproporcionada: {grandes}")
            # Auditoría de color, 20-nov-2026: el hero era un negro frío (#0f0d10) en una paleta cálida,.
            # Hero cálido (rojo > azul).
            if not pg2.evaluate("() => { const m = getComputedStyle(document.querySelector('.hero')).backgroundColor.match(/\\d+/g).map(Number); return m[0] > m[2]; }"):
                fallas.append(f"hero ({esquema}): el fondo del hero es frío; va en negro cálido como el resto de la paleta")
            # Él, 2-dic-2026: «Novedades» como en Netflix. Fila de 4 en el inicio con las fechas de git
            # (window.AGREGADOS); la cinta «Nuevo» es baja, pegada a su portada y no se sale de la pantalla.
            nov = pg2.evaluate("""() => { const b = document.querySelector('#bloqueNovedades');
                if (!window.AGREGADOS || !Object.keys(window.AGREGADOS.es || {}).length) return 'sin window.AGREGADOS (gen_estaticos.js)';
                if (!b || b.hidden || b.offsetHeight === 0) return 'la fila Novedades no aparece en el inicio';
                if (b.querySelectorAll('#novedades > .libro').length !== 4) return 'la fila Novedades no trae 4 libros';
                const malas = [...document.querySelectorAll('.cinta-nuevo')].filter(c => { const r = c.getBoundingClientRect(), p = c.closest('.portada').getBoundingClientRect();
                  return r.height > 30 || r.left < 0 || r.left < p.left - 8 || r.top < p.top || r.bottom > p.bottom; });
                return malas.length ? 'cinta «Nuevo» desproporcionada o fuera de su portada' : ''; }""")
            if nov:
                fallas.append(f"novedades ({esquema}): {nov}")
            pg2.goto(base + "#biblioteca")  # las filas de la biblioteca traen sus etiquetas
            esperar_red(pg2)
            pg2.wait_for_timeout(300)
            # Él, 28-dic-2026: casi todos los libros tienen EPUB, así que la etiqueta «EPUB» sobraba.
            etqs = pg2.evaluate("() => [...document.querySelectorAll('.libro .etq, .fila .etq')].map(e => e.textContent.trim())")
            if any("EPUB" in e.upper() for e in etqs):
                fallas.append(f"etiquetas ({esquema}): volvió la etiqueta «EPUB» a los libros")
            if not any("Recomendado" in e for e in etqs):
                fallas.append(f"etiquetas ({esquema}): la biblioteca no muestra «Recomendado»")
            pg2.goto(base + "?l=en")
            esperar_red(pg2)
            pg2.wait_for_timeout(300)
            if not pg2.evaluate("document.querySelector('#exclusivo').hidden"):
                fallas.append("exclusiva: el bloque aparece en inglés y el libro es solo en español")
            pg2.close()
        pg.close()
        # Preventa impresa (9-nov-2026): mientras la campaña siga (data-hasta de la banda #campana), la ficha
        # estática de los cuatro libros de la Colección Fénix, en español y en inglés, y la ficha de index.html
        # avisan con enlace a Catapultame; otro libro no lleva el aviso. Se mira en claro y en oscuro.
        with open(os.path.join(raiz, "index.html"), encoding="utf-8") as f:
            m = re.search(r'id="campana" data-hasta="([^"]+)" data-libros="([^"]+)"', f.read())
        if not m:
            fallas.append("preventa: la banda #campana no trae data-hasta y data-libros (corre gen_estaticos.js)")
        elif datetime.datetime.now(datetime.timezone.utc) < datetime.datetime.fromisoformat(m.group(1).replace("Z", "+00:00")):
            revisa = """() => { const c = document.querySelector('#preventa, #dlgLibro .preventa'); if (!c) return 'falta';
                const a = c.querySelector('a.btn'); return c.offsetHeight > 0 && a && a.href.includes('catapultame.com')
                    && c.scrollWidth <= c.clientWidth + 1 ? 'ok' : 'mal'; }"""
            for esquema in ("light", "dark"):
                pg = nav.new_page(viewport={"width": 360, "height": 740}, color_scheme=esquema)
                for lid in m.group(2).split(","):
                    for sub in ("", "en/"):
                        if sub and not os.path.exists(os.path.join(raiz, "libro", lid, "en", "index.html")):
                            continue
                        pg.goto(f"{base}libro/{lid}/{sub}")
                        esperar_red(pg)
                        if (r := pg.evaluate(revisa)) != "ok":
                            fallas.append(f"preventa ({esquema}): libro/{lid}/{sub} {'no avisa' if r == 'falta' else 'avisa mal o sin enlace a Catapultame'}")
                        if capturas and lid == "confesiones":
                            pg.screenshot(path=os.path.join(capturas, f"preventa_{lid}_{sub.strip('/') or 'es'}_{esquema}.png"))
                    for idioma in ("", "l=en&"):
                        pg.goto(f"{base}?{idioma}abrir={lid}")
                        esperar_red(pg)
                        pg.wait_for_timeout(300)
                        if (r := pg.evaluate(revisa)) != "ok":
                            fallas.append(f"preventa ({esquema}): la ficha de {lid} en index.html{' (en)' if idioma else ''} {'no avisa' if r == 'falta' else 'avisa mal'}")
                        if capturas and lid == "historia-de-un-alma":
                            pg.screenshot(path=os.path.join(capturas, f"preventa_ficha_{lid}_{'en' if idioma else 'es'}_{esquema}.png"))
                pg.goto(base + LIBRO)
                esperar_red(pg)
                if pg.evaluate("!!document.querySelector('#preventa')"):
                    fallas.append(f"preventa: {LIBRO} avisa la preventa y no va en la Colección Fénix")
                pg.close()
        # Donar: #dona (menú del sitio, enlaces viejos) lleva a la página aparte del idioma, y esa página
        # se comparte con su propia imagen; con #dona como vista, WhatsApp mostraba la tarjeta de la portada.
        pg = nav.new_page(viewport={"width": 390, "height": 844})
        pg.add_init_script("navigator.share = async d => { window.__compartido = d.url; };")
        for desde, destino, img in (("#dona", "dona/", "compartir-dona.jpg"), ("?l=en#dona", "dona/en/", "compartir-dona-en.jpg")):
            pg.goto(base + desde)
            esperar_red(pg)
            if not pg.url.endswith("/" + destino):
                fallas.append(f"donar: {desde} lleva a {pg.url} y no a {destino}")
                continue
            r = pg.evaluate("""() => { const b = document.querySelector('#btnCompartir'); if (b) b.click();
                return {boton: !!b, og: (document.querySelector('meta[property="og:image"]') || {}).content || ''}; }""")
            pg.wait_for_timeout(200)
            if not r["og"].endswith("/img/" + img):
                fallas.append(f"donar ({destino}): og:image es {r['og'] or 'ausente'} y no img/{img}")
            if not r["boton"] or not pg.evaluate("window.__compartido || ''").endswith("/" + destino):
                fallas.append(f"donar ({destino}): Compartir no entregó el enlace de la página")
            # Los dos medios de pago, con el que corresponde al idioma primero y destacado.
            medios = pg.evaluate("[...document.querySelectorAll('#medios a')].map(a => a.hostname + (a.classList.contains('prim') ? '*' : ''))")
            espera = ["ko-fi.com*", "link.mercadopago.cl", "mpago.la"] if "en/" in destino else ["link.mercadopago.cl*", "mpago.la", "ko-fi.com"]
            if medios != espera:
                fallas.append(f"donar ({destino}): los medios de pago son {medios} y no {espera}")
        pg.close()
        # Aporte: al bajar un libro aparece una línea bajo los botones (en el flujo, sin tapar ni pedir cierre) que
        # lleva a Donar; en los libros con permiso de su titular no aparece.
        pg = nav.new_page(viewport={"width": 390, "height": 844})
        for ruta, sale in (("libro/confesiones/", "/dona/"), ("libro/confesiones/en/", "/dona/en/"), ("#libro/confesiones", "/dona/"),
                           ("libro/sada-hacer-sitio-a-jesus/", ""), ("libro/one-with-jesus/", ""), ("#libro/otro-cristo", "")):
            if "#" not in ruta and not os.path.isfile(os.path.join(raiz, ruta.replace("/", os.sep), "index.html")):
                continue
            pg.goto("about:blank")
            pg.goto(base + ruta)
            esperar_red(pg)
            r = pg.evaluate("""() => { const a = document.querySelector('a[data-archivo]'); if (!a) return null;
                a.addEventListener('click', e => e.preventDefault()); a.click(); a.click();
                const p = [...document.querySelectorAll('.aporte-descarga')];
                return p.map(x => new URL(x.querySelector('a').href).pathname + '|' + getComputedStyle(x).position + '|' + x.querySelectorAll('button').length); }""")
            bien = r == [] if not sale else bool(r) and len(r) == 1 and r[0].endswith(sale + "|static|0")
            if not bien:
                fallas.append(f"aporte ({ruta}): tras la descarga se obtuvo {r} y se esperaba {sale or 'nada'}")
        pg.close()
        # Y se ve sin bajar: en un computador quedaba bajo todos los botones, fuera de la pantalla (él, 30-dic-2026).
        for ancho, alto in ((390, 844), (1366, 768), (1366, 650)):
            pg = nav.new_page(viewport={"width": ancho, "height": alto})
            for ruta in ("libro/confesiones/", "libro/confesiones/en/"):
                for n in (0, 1):
                    pg.goto("about:blank")
                    pg.goto(base + ruta)
                    esperar_red(pg)
                    boton = pg.locator("a[data-archivo]").nth(n)
                    if not boton.count():
                        continue
                    boton.scroll_into_view_if_needed()
                    ve = boton.evaluate("""async a => { a.addEventListener('click', e => e.preventDefault()); a.click();
                        await new Promise(s => setTimeout(s, 600));
                        const r = document.querySelector('.aporte-descarga')?.getBoundingClientRect();
                        const b = document.querySelector('.aporte-descarga a');
                        return !!r && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight && getComputedStyle(b).backgroundColor !== 'rgba(0, 0, 0, 0)'; }""")
                    if not ve:
                        fallas.append(f"aporte ({ruta}, {ancho}x{alto}, botón {n + 1}): el recuadro para donar queda fuera de la pantalla o sin su botón")
            pg.close()
        # Encuadernar: Compartir entrega la puerta encuadernar/ (con su imagen), y la puerta lleva a la sección.
        pg = nav.new_page(viewport={"width": 390, "height": 844})
        pg.add_init_script("navigator.share = async d => { window.__compartido = d.url; };")
        for idioma, puerta, img in (("", "encuadernar/", "compartir-encuadernar.jpg"), ("?l=en", "encuadernar/en/", "compartir-encuadernar-en.jpg")):
            pg.goto(f"{base}{idioma}#encuadernadores")
            esperar_red(pg)
            if not pg.evaluate("() => { const b = document.querySelector('#compartirEnc'); if (b) b.click(); return !!b; }"):
                fallas.append("encuadernar: falta el botón Compartir")
                break
            pg.wait_for_timeout(200)
            if not pg.evaluate("window.__compartido || ''").endswith("/" + puerta):
                fallas.append(f"encuadernar{idioma}: Compartir no entregó {puerta}")
            pg.goto(base + puerta)
            esperar_red(pg)
            if "#encuadernadores" not in pg.url:
                fallas.append(f"encuadernar: {puerta} no lleva a la sección (queda en {pg.url})")
            with open(os.path.join(raiz, puerta.replace("/", os.sep), "index.html"), encoding="utf-8") as f:
                if f"/img/{img}\"" not in f.read():
                    fallas.append(f"encuadernar: {puerta} no declara og:image img/{img}")
        pg.close()
        if parte is None:
            fallas += revisar_lector(nav, base, raiz)
        nav.close()
    srv.shutdown()
    return fallas


PORTADA_Y_NOTAS = """async () => {
  const fallas = [], espera = ms => new Promise(r => setTimeout(r, ms)), cap = () => document.querySelector('#texto .lx-cap');
  for (let k = 0; k < 60 && !document.querySelector('#capAnterior').disabled; k++) { document.querySelector('#capAnterior').click(); await espera(500); }
  await espera(600);
  const c0 = cap();
  if (c0 && c0.querySelectorAll('img, image').length === 1 && !c0.textContent.trim() && !document.querySelector('#vistaLectura').dataset.portada)
    fallas.push('la portada no pinta la pantalla entera de su color');
  for (let k = 0; k < 15; k++) {
    if (document.querySelector('#texto .lx-pie-nota')) break;
    if (document.querySelector('#capSiguiente').disabled) return fallas;
    document.querySelector('#capSiguiente').click(); await espera(700);
  }
  // Las notas de más allá de las primeras páginas se ponen por detrás: se espera a que estén todas.
  for (let k = 0; k < 100 && lectorEstado().piesPendientes; k++) await espera(100);
  if (lectorEstado().piesPendientes) fallas.push('las notas al pie no terminan de ponerse en 10 s');
  // La página va solo en los controles del centro, no al pie de la lectura (él, 25-nov-2026).
  if (document.querySelector('#pieLectura')) fallas.push('volvió el pie «N de M · quedan» a la lectura');
  const tx = document.querySelector('#texto'), cajas = [...tx.querySelectorAll('.lx-pie')];
  if (!cajas.length) return fallas;
  const paso = parseFloat(getComputedStyle(tx).columnGap) + parseFloat(getComputedStyle(tx).width) / (parseInt(getComputedStyle(tx).columnCount) || 1);
  const col = el => Math.floor((el.getBoundingClientRect().left - tx.getBoundingClientRect().left + 2) / paso);
  for (const c of cajas) {
    if (Math.abs(c.getBoundingClientRect().bottom - tx.getBoundingClientRect().bottom) > 3) { fallas.push('una caja de notas no llega al pie de la página'); break; }
    // Nada de texto bajo la caja en su página (él, 25-nov-2026), ni palabra partida al cortar: la palabra pasa
    // entera a la página siguiente (él, 2-dic-2026: el guion a mano dejaba «contrar-»), con sus comillas y signos
    // pegados (él, 10-dic-2026: «insiste: «» con la comilla sola al pie).
    const s = c.nextElementSibling, rs = s && [...s.getClientRects()].find(x => x.height > 1);
    if (rs && Math.floor((rs.left - tx.getBoundingClientRect().left + 2) / paso) === col(c) && rs.top > c.getBoundingClientRect().top) fallas.push(`hay texto bajo la caja de notas (columna ${col(c)})`);
    if (c.previousElementSibling && c.previousElementSibling.classList.contains('lx-corta') && s && s.classList.contains('lx-sigue') && /\\S$/u.test(c.previousElementSibling.textContent) && /^\\S/u.test(s.textContent))
      fallas.push(`palabra partida al pie (columna ${col(c)})`);
    // Un título nunca queda último de su página, sobre las notas (él, Otro Cristo, 3-dic-2026).
    const pe = c.previousElementSibling;
    if (pe && /^H[1-6]$/.test(pe.tagName) && col(pe) === col(c)) fallas.push(`un título queda solo al final de la página, sobre las notas (columna ${col(c)})`);
    // Sin líneas en blanco sobre las notas (él, Historia de un alma, 9-dic-2026): el texto llega hasta la caja,
    // salvo fin de capítulo o un título o imagen que pasó entero a la página siguiente.
    const lh = parseFloat(getComputedStyle(tx).lineHeight) || 28, rp = pe && [...pe.getClientRects()].filter(x => x.height > 1 && Math.floor((x.left - tx.getBoundingClientRect().left + 2) / paso) === col(c)).pop();
    const notas = c.querySelector('.lx-pie-notas'), arriba = notas ? notas.getBoundingClientRect().top : c.getBoundingClientRect().bottom;
    if (rp && s && !s.classList.contains('lx-fin') && !s.classList.contains('lx-oculta') && !/^(H[1-6]|ASIDE)$/.test(s.tagName) && !s.querySelector('img, image, h1, h2, h3, h4, h5, h6') && arriba - rp.bottom > 2.5 * lh)
      fallas.push(`quedan líneas en blanco sobre las notas (columna ${col(c)}, ${Math.round(arriba - rp.bottom)} px)`);
    // Toda nota va en la página de su llamada; si no cabe, cortada con «...» (él, 2-dic-2026).
    if (c.querySelector('.lx-pie-sigue')) fallas.push('una nota sigue en la página siguiente en vez de cortarse con «...»');
    for (const n of c.querySelectorAll('.lx-pie-cortada')) if (!/\\.\\.\\.$/.test(n.textContent)) fallas.push('una nota cortada no termina en «...»');
    for (const n of c.querySelectorAll('.lx-pie-nota')) {
      const num = n.querySelector('.lx-pie-num').textContent;
      // Puede haber otro enlace con el mismo número (índice, otra numeración): basta una llamada en esa página.
      const ok = [...tx.querySelectorAll('.lx-cap a[data-ir]')].some(a => !a.closest('.lx-pie') && a.textContent.trim() === num && col(a) === col(c));
      if (!ok) fallas.push(`la nota ${num} no está en la página de su llamada (columna ${col(c)})`);
      if (/^\\s*\\d+\\s*[.:]/.test(n.textContent)) fallas.push(`la nota ${num} parte con un punto`);
    }
  }
  return fallas.concat(LLAMADAS_SIN_NOTA()).slice(0, 5);
}"""

# Nunca una llamada sin su nota al pie de su página (él, Marmion, 26-nov-2026: con letra grande las notas
# 25 y 28 pasaban del 55 % de la página y quedaban sin pie). Cuenta las llamadas numéricas a una nota que
# está más adelante en el mismo capítulo.
LLAMADAS_SIN_NOTA_JS = """() => {
  const tx = document.querySelector('#texto'), cap = tx.querySelector('.lx-cap'), fallas = [];
  const paso = parseFloat(getComputedStyle(tx).columnGap) + parseFloat(getComputedStyle(tx).width) / (parseInt(getComputedStyle(tx).columnCount) || 1);
  const col = r => Math.floor((r.left - tx.getBoundingClientRect().left + 2) / paso);
  for (const a of cap.querySelectorAll('a[data-ir]')) {
    if (a.closest('.lx-pie') || !/^\\s*\\d{1,3}\\s*$/.test(a.textContent)) continue;
    const id = (a.dataset.ir || '').split('#')[1], d = id && document.getElementById('e_' + id);
    if (!d || !cap.contains(d) || d.contains(a) || !(a.compareDocumentPosition(d) & Node.DOCUMENT_POSITION_FOLLOWING)) continue;
    const r = [...a.getClientRects()].find(x => x.width || x.height); if (!r) continue;
    const n = a.textContent.trim();
    if (![...tx.querySelectorAll('.lx-pie-nota')].some(p => p.querySelector('.lx-pie-num').textContent === n && col(p.getBoundingClientRect()) === col(r)))
      fallas.push(`la llamada ${n} no tiene su nota al pie de su página (columna ${col(r)})`);
  }
  return fallas;
}"""
PORTADA_Y_NOTAS = PORTADA_Y_NOTAS.replace("LLAMADAS_SIN_NOTA()", "(" + LLAMADAS_SIN_NOTA_JS + ")()")


def revisar_notas_largas(nav, base, w, h):
    """Una nota más alta que media página va cortada con «...» al pie de la página de su llamada, nunca en la
    siguiente (él, 2-dic-2026; antes seguía en la otra página y se llevaba las notas de después): con letra de
    30 px, las notas largas de la conferencia de los sacramentos de Marmion."""
    rot = f"lector {w}x{h} notas largas"
    ctx = nav.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True)
    pg, errores = ctx.new_page(), []
    pg.on("pageerror", lambda e: errores.append(str(e)))
    pg.add_init_script("if (!localStorage.getItem('lector.ajustes')) localStorage.setItem('lector.ajustes', JSON.stringify({pantalla: 'no'}))")
    fallas = []
    try:
        pg.goto(f"{base}lector/#fenix=marmion-vida-del-alma&l=es")
        pg.wait_for_selector("#vistaLectura:not([hidden]) #texto .lx-cap", timeout=30000)
        pg.wait_for_timeout(800)
        for _ in range(5):
            pg.evaluate("document.querySelector('#btnAjustes').click()")
            pg.click("#ajustes [data-paso='1']")
            pg.keyboard.press("Escape")
            pg.wait_for_timeout(300)
        r = pg.evaluate("""async () => {
          const espera = ms => new Promise(r => setTimeout(r, ms));
          for (let k = 0; k < 60; k++) {
            const t = document.querySelector('#texto .lx-cap').textContent;
            if (/producen realmente la gracia/.test(t) && /el Espíritu Santo y sus dones/.test(t)) break;
            if (document.querySelector('#capSiguiente').disabled) return ['no se halló la conferencia de los sacramentos'];
            document.querySelector('#capSiguiente').click(); await espera(500);
          }
          for (let k = 0; k < 150 && lectorEstado().piesPendientes; k++) await espera(100);
          const f = [];
          if (document.querySelector('#texto .lx-pie-sigue')) f.push('una nota larga sigue en la página siguiente');
          const cortadas = [...document.querySelectorAll('#texto .lx-pie-cortada')];
          if (!cortadas.length) f.push('ninguna nota larga se cortó con «...»');
          if (cortadas.some(n => !/\\.\\.\\.$/.test(n.textContent))) f.push('una nota cortada no termina en «...»');
          return f;
        }""")
        fallas += r + pg.evaluate(LLAMADAS_SIN_NOTA_JS)
    except Exception as ex:
        fallas.append(f"la prueba no terminó ({str(ex).splitlines()[0]})")
    fallas = [f"{rot}: {x}" for x in fallas[:5]] + [f"{rot}: error de JavaScript: {x}" for x in errores]
    ctx.close()
    return fallas


def revisar_bordes_tardios(nav, base, w, h):
    """Nada bajo la caja de notas cuando la hoja cambia de alto después de paginar (él, 2-dic-2026: en la app
    los bordes del teléfono llegan tarde, la página quedaba más alta que la caja y la primera línea de la
    página siguiente subía bajo el pie). Se cambian --sa-t y --sa-b como lo hace la app y se recorre cada
    caja de un capítulo con notas: llega al pie y no hay texto debajo en su página."""
    rot = f"lector {w}x{h} bordes tardíos"
    ctx = nav.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True)
    pg, errores = ctx.new_page(), []
    pg.on("pageerror", lambda e: errores.append(str(e)))
    pg.add_init_script("if (!localStorage.getItem('lector.ajustes')) localStorage.setItem('lector.ajustes', JSON.stringify({pantalla: 'no'}))")
    fallas = []
    try:
        pg.goto(f"{base}lector/#fenix=marmion-vida-del-alma&l=es")
        pg.wait_for_selector("#vistaLectura:not([hidden]) #texto .lx-cap", timeout=30000)
        fallas += pg.evaluate("""async () => {
          const espera = ms => new Promise(r => setTimeout(r, ms));
          for (let k = 0; k < 15 && !document.querySelector('#texto .lx-pie-nota'); k++) {
            if (document.querySelector('#capSiguiente').disabled) return ['ningún capítulo con notas'];
            document.querySelector('#capSiguiente').click(); await espera(700);
          }
          const s = document.documentElement.style;
          s.setProperty('--sa-t', '36px'); s.setProperty('--sa-b', '48px'); await espera(900);
          for (let k = 0; k < 150 && lectorEstado().piesPendientes; k++) await espera(100);
          const tx = document.querySelector('#texto'), T = tx.getBoundingClientRect(), f = [];
          const paso = parseFloat(getComputedStyle(tx).columnGap) + parseFloat(getComputedStyle(tx).width) / (parseInt(getComputedStyle(tx).columnCount) || 1);
          const col = r => Math.floor((r.left - T.left + 2) / paso);
          for (const c of tx.querySelectorAll('.lx-pie')) {
            const rc = c.getBoundingClientRect(), cc = col(rc);
            if (Math.abs(rc.bottom - T.bottom) > 3) f.push(`una caja de notas no llega al pie (columna ${cc})`);
            const w = document.createTreeWalker(tx, NodeFilter.SHOW_TEXT);
            for (let t; (t = w.nextNode());) {
              if (!t.data.trim() || t.parentElement.closest('.lx-pie, .lx-oculta')) continue;
              const rg = document.createRange(); rg.selectNodeContents(t);
              if ([...rg.getClientRects()].some(x => x.height > 1 && col(x) === cc && x.top >= rc.top - 1)) { f.push(`hay texto bajo la caja de notas (columna ${cc}): «${t.data.trim().slice(0, 30)}»`); break; }
            }
          }
          return f;
        }""")
    except Exception as ex:
        fallas.append(f"la prueba no terminó ({str(ex).splitlines()[0]})")
    fallas = [f"{rot}: {x}" for x in fallas[:5]] + [f"{rot}: error de JavaScript: {x}" for x in errores]
    ctx.close()
    return fallas


def revisar_seleccion(nav, base, w, h):
    """Seleccionar no mueve la página (él, 26-nov-2026): al arrastrar una selección hacia arriba Android corría
    el contenedor paginado (overflow:hidden se deja desplazar por código) y los tiradores quedaban fuera de lugar
    sobre la primera palabra de un párrafo con sangría. Nada se desplaza aunque se fuerce, y la selección
    arrastrada fuera del borde no sale de la página que se ve."""
    rot = f"lector {w}x{h} selección"
    ctx = nav.new_context(viewport={"width": w, "height": h})
    pg, errores, fallas = ctx.new_page(), [], []
    pg.on("pageerror", lambda e: errores.append(str(e)))
    pg.add_init_script("if (!localStorage.getItem('lector.ajustes')) localStorage.setItem('lector.ajustes', JSON.stringify({pantalla: 'no'}))")
    desplazados = """() => { const r = []; for (let e = document.querySelector('#texto'); e; e = e.parentElement) if (e.scrollTop || e.scrollLeft) r.push(e.id || e.localName);
        if (scrollX || scrollY) r.push('ventana'); return r; }"""
    try:
        pg.goto(f"{base}lector/#fenix=marmion-vida-del-alma&l=es")
        pg.wait_for_selector("#vistaLectura:not([hidden]) #texto .lx-cap", timeout=30000)
        pg.wait_for_timeout(800)
        forzado = pg.evaluate("""() => ['#vistaLectura', '#hoja', '#marco'].filter(s => { const e = document.querySelector(s);
            e.scrollTop = 400; e.scrollLeft = 400; const movio = e.scrollTop || e.scrollLeft; e.scrollTop = e.scrollLeft = 0; return movio; })""")
        if forzado:
            fallas.append(f"el contenedor paginado se deja desplazar ({', '.join(forzado)})")
        # Primera palabra de un párrafo con sangría, en una página que no sea la primera del capítulo.
        palabra = """() => { const tx = document.querySelector('#texto'), m = document.querySelector('#marco').getBoundingClientRect();
          for (const p of tx.querySelectorAll('.lx-cap p')) {
            if (parseFloat(getComputedStyle(p).textIndent) < 5) continue;
            const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), t = w.nextNode(); if (!t) continue;
            const k = t.data.search(/\\S/), f = t.data.slice(k).search(/\\s|$/); if (k < 0 || f < 2) continue;
            const rg = document.createRange(); rg.setStart(t, k); rg.setEnd(t, k + f); const r = rg.getBoundingClientRect();
            if (r.left >= m.left && r.right <= m.right && r.top >= m.top + 80 && r.bottom <= m.bottom - 200)
              return {x: r.left + r.width / 2, y: r.top + r.height / 2, pal: rg.toString()};
          } return null; }"""
        pal = None
        for _ in range(40):
            pal = pg.evaluate(palabra)
            if pal and pg.evaluate("lectorEstado().pag") > 0:
                break
            if pg.evaluate("lectorEstado().pag >= lectorEstado().paginas - 1"):
                pg.evaluate("document.querySelector('#capSiguiente').click()")
            else:
                pg.keyboard.press("ArrowRight")
            pg.wait_for_timeout(500)
        if not pal:
            raise RuntimeError("no hay un párrafo con sangría a la vista")
        pag = pg.evaluate("lectorEstado().pag")
        pg.mouse.move(pal["x"], pal["y"])
        pg.mouse.down()
        for y in range(int(pal["y"]), -40, -20):
            pg.mouse.move(pal["x"] + 30, y)
            pg.wait_for_timeout(30)
        pg.wait_for_timeout(600)
        if (d := pg.evaluate(desplazados)):
            fallas.append(f"arrastrar una selección desplaza la página ({', '.join(d)})")
        r = pg.evaluate("""() => { const s = getSelection(), m = document.querySelector('#marco').getBoundingClientRect();
            if (s.isCollapsed) return '';
            const rs = [...s.getRangeAt(0).getClientRects()].filter(r => r.width > 1);
            return rs.some(r => r.right < m.left - 1 || r.left > m.right + 1) ? String(s).slice(0, 40) : ''; }""")
        if r:
            fallas.append(f"la selección arrastrada sale de la página que se ve («{r}»)")
        pg.mouse.up()
        if pg.evaluate("lectorEstado().pag") != pag:
            fallas.append("arrastrar una selección cambió de página")
    except Exception as ex:
        fallas.append(f"la prueba no terminó ({str(ex).splitlines()[0]})")
    fallas = [f"{rot}: {x}" for x in fallas] + [f"{rot}: error de JavaScript: {x}" for x in errores]
    ctx.close()
    return fallas


def revisar_lector(nav, base, raiz):
    """El lector (lector/, 21-nov-2026): sin errores ni scroll horizontal en las 7 ventanas, y lo que él
    pidió como regla: que funcione sin conexión. Se agrega el primer libro del catálogo desde la ficha
    (#fenix=), se corta la red, se recarga y se abre de nuevo; ningún error de JavaScript en el camino."""
    fallas = []
    for w, h in VENTANAS:
        pg = nav.new_page(viewport={"width": w, "height": h})
        errores = []
        pg.on("pageerror", lambda e: errores.append(str(e)))
        pg.goto(base + "lector/")
        esperar_red(pg)
        ancho = pg.evaluate("document.documentElement.scrollWidth")
        if ancho > w + 1:
            fallas.append(f"{w}x{h} lector: scroll horizontal ({ancho}px en {w}px)")
        # El APK de Android se baja desde aquí (app/, 21-nov-2026): botón a la vista y diálogo con la descarga y los pasos.
        app = pg.evaluate("""() => { const b = document.querySelector('#btnApp');
            if (!b || !b.offsetParent) return 'no se ve';
            if (b.getBoundingClientRect().right > innerWidth + 1) return 'se sale de la pantalla';
            b.click(); const d = document.querySelector('#dlgApp');
            // El APK con la versión en el nombre (lector-fenix-1.N.apk, 23-nov-2026) o, sin red, el de nombre fijo.
            const a = d.querySelector('a.apk');
            const ok = d.open && !!a && /^https:\\/\\/github\\.com\\/talcaldeg\\/fenix\\/releases\\/(latest\\/download\\/lector-fenix|download\\/lector-v\\d+\\/lector-fenix(-1\\.\\d+)?)\\.apk$/.test(a.href) && d.querySelectorAll('ol li').length >= 3;
            d.close(); return ok ? '' : 'el diálogo no trae la descarga o los pasos'; }""")
        if app:
            fallas.append(f"{w}x{h} lector: botón «Descargar app para Android»: {app}")
        # Tocar un botón en Android no deja el recuadro celeste (él, 23-nov-2026).
        toque = pg.evaluate("""() => getComputedStyle(document.querySelector('#tabMios')).webkitTapHighlightColor""")
        if toque and toque not in ("transparent", "rgba(0, 0, 0, 0)"):
            fallas.append(f"{w}x{h} lector: los botones muestran el recuadro de toque de Android ({toque})")
        # El logo lleva al menú principal del lector, no al sitio de Fénix (él, 2-dic-2026).
        logo = pg.evaluate("""() => { const a = document.querySelector('.marca'); if (!a) return 'no está';
            document.querySelector('#tabFenix').click(); const antes = location.href; a.click();
            if (location.href !== antes) return 'lleva a otra página (' + location.href + ')';
            return document.querySelector('#tabMios').getAttribute('aria-selected') === 'true' ? '' : 'no vuelve a «Mis libros»'; }""")
        if logo:
            fallas.append(f"{w}x{h} lector: el logo {logo}")
        fallas += [f"{w}x{h} lector: error de JavaScript: {e}" for e in errores]
        pg.close()
    with open(os.path.join(raiz, "lector", "catalogo.json"), encoding="utf-8") as f:
        libros_cat = json.load(f)["libros"]
    # Libro fijo para la prueba (busca «dios»): el primero del catálogo cambia con cada libro nuevo, y uno
    # sin esa palabra (Belloc, 24-nov-2026) daba un falso «el buscador no encuentra».
    libro = next((x for x in libros_cat if x.get("id") == "marmion-vida-del-alma"), libros_cat[0])
    ctx = nav.new_context(viewport={"width": 390, "height": 844})
    pg = ctx.new_page()
    errores = []
    pg.on("pageerror", lambda e: errores.append(str(e)))
    try:
        pg.goto(f"{base}lector/#fenix={libro['id']}&l={libro['idioma']}")
        pg.wait_for_selector("#vistaLectura:not([hidden]) #texto .lx-cap", timeout=30000)
        # Que el service worker haya guardado el lector antes de cortar la red (ready solo no bastó:
        # en publicar falló una vez cortando la red antes de tiempo).
        pg.wait_for_function("async () => { await navigator.serviceWorker.ready; return !!(await caches.match(location.origin + location.pathname)); }",
                             timeout=60000, polling=500)
        # En frío: sin la caché HTTP del navegador (dura 10 minutos en GitHub Pages y escondía una falla),
        # queda solo lo que guardó el service worker y los libros de IndexedDB.
        ctx.new_cdp_session(pg).send("Network.clearBrowserCache")
        ctx.set_offline(True)
        pg.goto(base + "lector/")
        pg.wait_for_selector("#estante .tarjeta", timeout=15000)
        pg.click("#estante .tarjeta .abrir-tarjeta")
        pg.wait_for_selector("#vistaLectura:not([hidden]) #texto .lx-cap", timeout=15000)
        if len(pg.inner_text("#texto")) < 50:
            fallas.append("lector sin conexión: el libro abre vacío")
    except Exception as e:
        fallas.append(f"lector sin conexión: no abre ({str(e).splitlines()[0]})")
    fallas += [f"lector sin conexión: error de JavaScript: {e}" for e in errores]
    ctx.close()
    fallas += revisar_textos_aparte(nav, base, raiz)
    fallas += revisar_citas_rapidas(nav, base)
    for w, h in [(390, 844), (360, 740)]:
        fallas += revisar_paginas(nav, base, libro, w, h)
    fallas += revisar_notas_largas(nav, base, 390, 844)
    fallas += revisar_bordes_tardios(nav, base, 390, 844)
    fallas += revisar_seleccion(nav, base, 390, 844)
    from revisar_lector_regresiones import verificar, verificar_cola, verificar_llamadas_juntas
    try:
        verificar_cola(nav, base)
    except Exception as e:
        fallas.append(f"lector: correcciones por enviar ({str(e).splitlines()[0] if str(e) else type(e).__name__})")
    try:
        verificar_llamadas_juntas(nav, base)
    except Exception as e:
        fallas.append(f"lector: llamadas de nota seguidas ({str(e).splitlines()[0] if str(e) else type(e).__name__})")
    for w, h in [(360, 740), (768, 1024), (1366, 768)]:
        try:
            verificar(nav, base, w, h)
        except Exception as e:
            fallas.append(f"{w}x{h} lector: regresión ({str(e).splitlines()[0] if str(e) else type(e).__name__})")
    return fallas


# ¿Se ve en la página el comienzo del ancla (la frase que se leía)? Busca su texto y mide su primer carácter.
ANCLA_VISIBLE = """() => {
  const a = lectorEstado().ancla, cita = (a.cita || '').trim().slice(0, 30), cap = document.querySelector('#texto .lx-cap');
  const nodos = [], w = document.createTreeWalker(cap, NodeFilter.SHOW_TEXT); let t = '';
  while (w.nextNode()) { nodos.push([w.currentNode, t.length]); t += w.currentNode.data; }
  const k = t.indexOf(cita); if (k < 0) return 'no está en el capítulo: ' + cita;
  const [n, ini] = nodos.filter(x => x[1] <= k).pop(), rg = document.createRange();
  rg.setStart(n, k - ini); rg.setEnd(n, Math.min(n.data.length, k - ini + 1));
  const r = rg.getClientRects()[0], m = document.querySelector('#marco').getBoundingClientRect();
  return r && r.left >= m.left - 1 && r.right <= m.right + 1 && r.top >= m.top - 1 && r.bottom <= m.bottom + 1 ? '' : 'fuera de la página: ' + cita;
}"""


def revisar_paginas(nav, base, libro, w, h):
    """El lector por páginas (21-nov-2026, él: «leer en el celular como ReadEra, pasando páginas»)."""
    fallas, errores = [], []
    rot = f"lector {w}x{h}"
    ctx = nav.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True)
    pg = ctx.new_page()
    pg.on("pageerror", lambda e: errores.append(str(e)))
    # Sin pantalla completa: el navegador de prueba no deja cambiar el tamaño de una ventana en pantalla completa.
    pg.add_init_script("if (!localStorage.getItem('lector.ajustes')) localStorage.setItem('lector.ajustes', JSON.stringify({pantalla: 'no'}))")
    est = lambda: pg.evaluate("lectorEstado()")
    cdp = ctx.new_cdp_session(pg)

    def deslizar(x0, x1, desistir=False):
        pt = lambda x: [{"x": x, "y": h / 2}]
        avance = x1 < x0
        ancho = pg.locator("#marco").evaluate("(e) => e.clientWidth")
        pagina = est()
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": pt(x0)})
        for k in range(1, 9):
            dx = (x1 - x0) * k / 8
            cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": pt(x0 + dx)})
            if k in (4, 8):
                pg.wait_for_function("""({ avance, canto }) => {
                  const raiz = document.documentElement;
                  if (!raiz.hasAttribute('data-arrastre')) return false;
                  const hoja = tipo => getComputedStyle(raiz, '::view-transition-' + tipo + '(hoja-lectura)');
                  const arriba = hoja(avance ? 'old' : 'new'), abajo = hoja(avance ? 'new' : 'old');
                  return abajo.transform === 'none' && abajo.animationName === 'none'
                    && arriba.animationPlayState === 'paused' && arriba.transform !== 'none'
                    && Math.abs(parseFloat(arriba.width) * new DOMMatrix(arriba.transform).m11 - canto) < 3;
                }""", arg={"avance": avance, "canto": ancho - abs(dx) if avance else abs(dx)}, timeout=5000)
                if (est()["i"], est()["pag"]) != (pagina["i"], pagina["pag"]):
                    fallas.append(f"{rot}: el arrastre confirmó el cambio antes de soltar")
        if desistir:
            cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": pt(x0 + (-6 if avance else 6))})
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        pg.wait_for_function("!document.documentElement.hasAttribute('data-vuelta')", timeout=5000)
        if desistir and (est()["i"], est()["pag"], est()["ancla"]) != (pagina["i"], pagina["pag"], pagina["ancla"]):
            fallas.append(f"{rot}: volver con el dedo al origen cambió la página guardada")

    def tocar(fx):
        pg.touchscreen.tap(w * fx, h / 2)
        pg.wait_for_timeout(450)

    try:
        pg.goto(f"{base}lector/#fenix={libro['id']}&l={libro['idioma']}")
        pg.wait_for_selector("#vistaLectura:not([hidden]) #texto .lx-cap", timeout=30000)
        pg.wait_for_timeout(800)
        # Un capítulo con al menos tres páginas y sin enlaces donde se toca (un toque sobre un enlace, como
        # en el índice del libro, lo sigue y no pasa la página).
        sin_enlaces = f"[0.1, 0.5, 0.9].every(f => {{ const e = document.elementFromPoint({w} * f, {h} / 2); return !e || !e.closest('a, mark'); }})"
        for _ in range(12):
            if est()["paginas"] >= 3 and pg.evaluate(sin_enlaces):
                break
            pg.evaluate("document.querySelector('#capSiguiente').click()")
            pg.wait_for_timeout(600)
        if est()["paginas"] < 3 or not pg.evaluate(sin_enlaces):
            return [f"{rot}: ningún capítulo de los primeros sirve para probar (tres páginas sin enlaces al medio)"]
        alto, ancho = pg.evaluate("[document.documentElement.scrollHeight - innerHeight, document.documentElement.scrollWidth - innerWidth]")
        if alto > 1 or ancho > 1:
            fallas.append(f"{rot}: la lectura tiene scroll ({alto}px vertical, {ancho}px horizontal)")
        pg.evaluate("""() => {
          const iniciar = document.startViewTransition.bind(document);
          window.hojas = [];
          document.startViewTransition = actualizar => {
            const vuelta = iniciar(actualizar);
            vuelta.ready.then(() => {
              const anterior = getComputedStyle(document.documentElement, '::view-transition-old(hoja-lectura)');
              const nueva = getComputedStyle(document.documentElement, '::view-transition-new(hoja-lectura)');
              const frente = document.documentElement.dataset.vuelta === 'adelante' ? anterior : nueva;
              const fondo = frente === anterior ? nueva : anterior;
              hojas.push([frente.animationName, frente.animationDuration, frente.animationDirection,
                fondo.animationName, fondo.transform, parseFloat(frente.transformOrigin)]);
            }).catch(() => {});
            return vuelta;
          };
        }""")
        p0 = est()["pag"]
        tocar(0.9)
        if est()["pag"] != p0 + 1:
            fallas.append(f"{rot}: tocar el borde derecho no pasa la página")
        tocar(0.1)
        if est()["pag"] != p0:
            fallas.append(f"{rot}: tocar el borde izquierdo no vuelve la página")
        giros = pg.evaluate("window.hojas")
        if giros != [["voltear-hoja", "0.09s", d, "none", "none", 0] for d in ("normal", "reverse")]:
            fallas.append(f"{rot}: retroceder debe invertir el giro y mantener fija la página de abajo ({giros})")
        pg.evaluate("""() => {
          for (const key of ['ArrowRight', 'ArrowRight', 'ArrowLeft']) {
            document.body.dispatchEvent(new KeyboardEvent('keydown', {key, bubbles: true}));
          }
        }""")
        pg.wait_for_function(f"lectorEstado().pag === {p0 + 1} && !document.documentElement.hasAttribute('data-vuelta')")
        tocar(0.1)
        deslizar(w * 0.8, w * 0.2)
        if est()["pag"] != p0 + 1:
            fallas.append(f"{rot}: deslizar hacia la izquierda no pasa la página")
        deslizar(w * 0.2, w * 0.8)
        if est()["pag"] != p0:
            fallas.append(f"{rot}: deslizar hacia la derecha no vuelve la página")
        deslizar(w * 0.8, w * 0.2, desistir=True)
        pg.emulate_media(reduced_motion="reduce")
        pg.touchscreen.tap(w * 0.9, h / 2)
        if est()["pag"] != p0 + 1 or pg.locator("html").get_attribute("data-vuelta") is not None:
            fallas.append(f"{rot}: con movimiento reducido, el cambio debe ser inmediato")
        tocar(0.1)
        pg.emulate_media(reduced_motion="no-preference")
        tocar(0.5)
        if not pg.evaluate("document.querySelector('#vistaLectura').hasAttribute('data-controles')"):
            fallas.append(f"{rot}: tocar al centro no muestra los controles")
        tocar(0.5)
        if pg.evaluate("document.querySelector('#vistaLectura').hasAttribute('data-controles')"):
            fallas.append(f"{rot}: tocar al centro no oculta los controles")
        tocar(0.9)
        pg.wait_for_timeout(800)
        # Letra más grande y teléfono girado: la frase que se leía sigue en la página.
        pg.evaluate("document.querySelector('#btnAjustes').click()")
        for _ in range(3):
            pg.click("#ajustes [data-paso='1']")
        pg.keyboard.press("Escape")
        pg.wait_for_timeout(900)
        if (r := pg.evaluate(ANCLA_VISIBLE)):
            fallas.append(f"{rot}: con letra más grande se pierde la página ({r})")
        pg.set_viewport_size({"width": h, "height": w})
        pg.wait_for_timeout(900)
        if (r := pg.evaluate(ANCLA_VISIBLE)):
            fallas.append(f"{rot}: con el teléfono girado se pierde la página ({r})")
        pg.set_viewport_size({"width": w, "height": h})
        pg.wait_for_timeout(900)
        if (r := pg.evaluate(ANCLA_VISIBLE)):
            fallas.append(f"{rot}: al volver a enderezar el teléfono se pierde la página ({r})")
        # Última página → primera del capítulo siguiente, y de vuelta.
        for _ in range(80):
            if est()["pag"] >= est()["paginas"] - 1:
                break
            tocar(0.9)
        e = est()
        deslizar(w * 0.8, w * 0.2, desistir=True)
        deslizar(w * 0.8, w * 0.2)
        e2 = est()
        if (e2["i"], e2["pag"]) != (e["i"] + 1, 0):
            fallas.append(f"{rot}: la última página no lleva al comienzo del capítulo siguiente")
        deslizar(w * 0.2, w * 0.8)
        e3 = est()
        if (e3["i"], e3["pag"]) != (e["i"], e3["paginas"] - 1):
            fallas.append(f"{rot}: volver desde el comienzo de un capítulo no lleva a la última página del anterior")
        # La línea de abajo recorre el libro entero, no el capítulo (él, 23-nov-2026): soltarla en el 90 %
        # lleva a un capítulo posterior.
        antes = est()["i"]
        pg.evaluate("(() => { const d = document.querySelector('#deslizador'); d.value = 900; d.dispatchEvent(new Event('input')); d.dispatchEvent(new Event('change')); })()")
        pg.wait_for_timeout(900)
        if pg.evaluate("document.querySelector('#deslizador').max") != "1000" or est()["i"] <= antes:
            fallas.append(f"{rot}: la línea para moverse no recorre el libro entero")
        # Buscar en el libro (él, 23-nov-2026): una palabra del primer capítulo con texto aparece y su
        # resultado lleva a ese capítulo con la palabra marcada.
        pg.evaluate("document.querySelector('#btnBuscar').click()")
        pg.fill("#buscarTexto", "dios")
        pg.wait_for_timeout(1500)
        n = pg.evaluate("document.querySelectorAll('#buscarLista button').length")
        if not n:
            fallas.append(f"{rot}: el buscador no encuentra «dios» en el libro")
        else:
            # Lo hallado dentro de una palabra no se separa del resto («debilidad es», él, 25-nov-2026).
            pg.fill("#buscarTexto", "dio")
            pg.wait_for_timeout(1500)
            if pg.evaluate("[...document.querySelectorAll('#buscarLista button')].some(b => /dio s\\b/i.test(b.textContent))"):
                fallas.append(f"{rot}: el buscador parte la palabra hallada («dio s»)")
            pg.fill("#buscarTexto", "dios")
            pg.wait_for_timeout(1500)
            pg.evaluate("document.querySelector('#buscarLista button').click()")
            pg.wait_for_timeout(900)
            if not pg.evaluate("!!document.querySelector('#texto mark.lx-busca')"):
                fallas.append(f"{rot}: el resultado de la búsqueda no lleva a la palabra marcada")
        # Portada y notas al pie (él, 24-nov-2026): la portada pinta la pantalla entera de su color, y cada
        # nota va al pie de la página de su llamada, abajo, sin el «. » que dejaba el número quitado.
        r = pg.evaluate(PORTADA_Y_NOTAS)
        fallas += [f"{rot}: {x}" for x in r]
    except Exception as ex:
        fallas.append(f"{rot}: la prueba de páginas no terminó ({str(ex).splitlines()[0]})")
    fallas += [f"{rot}: error de JavaScript: {x}" for x in errores]
    ctx.close()
    return fallas


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("raiz", nargs="?", default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    a.add_argument("--capturas")
    a.add_argument("--parte", choices=[*PARTES, SOLA], help="solo una parte (la usa la propia guardia)")
    a.add_argument("--salida", help="con --parte: archivo JSON donde dejar sus fallas")
    args = a.parse_args()
    if args.parte:
        fallas = revisar(args.raiz, None, args.parte)
        fallas += [f"{args.parte}: una página pide {r}, que no se publica (.github/workflows/publicar.yml)"
                   for r in sorted(NO_PUBLICADAS)]
        if args.salida:
            with open(args.salida, "w", encoding="utf-8") as f:
                json.dump(fallas, f, ensure_ascii=False)
        else:
            print("\n".join(fallas) or f"{args.parte}: OK")
        return
    fallas = revisar(args.raiz, args.capturas) if args.capturas else en_partes(args.raiz)
    # Citas cortadas a media frase (él, 7-dic-2026: «...pasar una noche a la», Poe): se ven
    # solas en la portada, en Citas y en la ficha.
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from citas import cortadas
    fallas += [f"datos.js:{n} ({i}): cita cortada, {por}: «{c[:70]}»" for n, i, por, c in
               cortadas(os.path.join(args.raiz, "datos.js"))]
    if fallas:
        print("Diseño roto:\n  " + "\n  ".join(fallas))
        sys.exit(1)
    print(f"Diseño OK ({len(VENTANAS)} ventanas, {len(VISTAS) + len(ESTATICAS)} páginas).")


if __name__ == "__main__":
    main()
