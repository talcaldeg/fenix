"""Pruebas aisladas del lector, usando el mismo servidor de la guardia de diseño.

No abre servicios externos ni envía notas o correcciones; el EPUB se arma en memoria.
Ejecutar con: python herramientas/revisar_lector_regresiones.py
"""
from io import BytesIO
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import json
import sys

from revisar_diseno import ANCLA_VISIBLE, LLAMADAS_SIN_NOTA_JS, servir


def epub(capitulo=None):
    mem = BytesIO()
    with ZipFile(mem, "w", ZIP_DEFLATED) as z:
        z.writestr("mimetype", "application/epub+zip")
        z.writestr("META-INF/container.xml",
                   '<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles>'
                   '<rootfile full-path="OPS/book.opf"/></rootfiles></container>')
        z.writestr("OPS/book.opf", """<package xmlns="http://www.idpf.org/2007/opf" unique-identifier="test">
          <metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="test">lector-regresion</dc:identifier>
          <dc:title>Prueba de lectura</dc:title><dc:creator>Proyecto Fénix</dc:creator><dc:language>es</dc:language></metadata>
          <manifest><item id="n" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
          <item id="a" href="cap.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="a"/></spine>
          </package>""")
        z.writestr("OPS/nav.xhtml", """<html xmlns="http://www.w3.org/1999/xhtml"><body>
          <nav role="doc-toc"><ol><li><a href="cap.xhtml#seccion%fin">Capítulo de prueba</a></li></ol></nav></body></html>""")
        z.writestr("OPS/cap.xhtml", capitulo or """<html xmlns="http://www.w3.org/1999/xhtml"><body><h1 id="seccion%fin">Capítulo de prueba</h1>
          <nav class="indice"><ol><li><a id="indice-epub" href="#seccion%25fin">Índice propio del libro</a></li></ol></nav>
          <p>Una   frase <em>singular</em> con acento: corazón.</p><p>Otra línea.</p>""" +
          "<p>Corazo\u0301n y ΟΣ.</p>" +
          "<p>Un párrafo largo para probar que una nota y el progreso sigan disponibles.</p>" * 14 +
          "</body></html>")
    return {"name": "prueba-lector.epub", "mimeType": "application/epub+zip", "buffer": mem.getvalue()}


def verificar(nav, base, w, h):
    ctx = nav.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce")
    pg = ctx.new_page()
    errores, llamadas = [], []
    pg.on("pageerror", lambda err: errores.append(str(err)))
    pg.on("request", lambda req: llamadas.append(req.url) if req.url.split("?")[0].endswith("/lector/catalogo.json") else None)
    ctx.route("**/*", lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
    try:
        pg.goto(base + "lector/")
        pg.locator("#tituloBiblioteca").wait_for()
        pg.locator("#tabMios").focus()
        pg.keyboard.press("ArrowRight")
        assert pg.locator("#tabFenix").get_attribute("aria-selected") == "true"
        assert pg.evaluate("document.activeElement.id") == "tabFenix"
        assert pg.locator("#secFenix").is_visible()
        pg.wait_for_function("document.querySelectorAll('#catalogo .fila').length > 10")
        total = len(llamadas)
        inp = pg.locator("#buscarCat")
        for q in ("apo", "conf", "marmion", "NOCOINCIDE000", "mar"):
            inp.fill(q)
        pg.wait_for_function(r"""() => {
          const x = document.querySelector('#catalogoCuenta').textContent;
          return /^\d+ libros?$/.test(x) && Number.parseInt(x,10) > 0 &&
            Number.parseInt(x,10) === document.querySelectorAll('#catalogo .fila').length;
        }""")
        inp.fill("NOCOINCIDE000")
        pg.wait_for_function("document.querySelector('#catalogoCuenta').textContent.startsWith('0 ')")
        assert pg.locator("#catalogo .fila").count() == 0
        assert len(llamadas) <= total + 1, "El catálogo volvió a descargarse al escribir."
        assert pg.evaluate("document.documentElement.scrollWidth") <= w + 1
        pg.locator("#tabFenix").focus()
        pg.keyboard.press("Home")
        pg.locator("#archivoEpub").set_input_files(epub())
        pg.locator(".abrir-tarjeta").wait_for()
        pg.locator(".mas").focus()
        pg.keyboard.press("Enter")
        pg.locator("#dlgLibro[open]").wait_for()
        assert pg.locator("#vistaLectura").is_hidden(), "Enter en opciones también abrió el libro."
        pg.keyboard.press("Escape")
        pg.locator("#dlgLibro").wait_for(state="hidden")
        pg.locator(".abrir-tarjeta").press("Space")
        pg.locator("#vistaLectura:not([hidden]) #texto .lx-cap").wait_for()
        enlace_epub = pg.locator("#texto nav.indice a")
        assert enlace_epub.count() == 1, "No se cargó el índice interno del EPUB de prueba."
        assert enlace_epub.evaluate("(e) => getComputedStyle(e).minHeight") != "44px", (
            "El índice interno del EPUB heredó la altura de los enlaces del panel."
        )
        assert pg.locator("#barraLectura").evaluate("(e) => e.inert")
        pg.locator("#btnComandos").focus()
        pg.keyboard.press("Enter")
        assert pg.evaluate("document.activeElement.id") == "btnVolver"
        assert not pg.locator("#barraLectura").evaluate("(e) => e.inert")
        pg.locator("#btnBuscar").click()
        field = pg.locator("#buscarTexto")
        field.fill("corazon")
        pg.wait_for_function("document.querySelectorAll('#buscarLista button').length === 2")
        assert pg.locator("#buscarLista b").all_text_contents() == ["corazón", "Corazo\u0301n"]
        field.fill("οσ")
        pg.wait_for_function("document.querySelector('#buscarLista b')?.textContent === 'ΟΣ'")
        field.fill("frase singular con")
        pg.locator("#buscarLista button").first.wait_for()
        pg.locator("#buscarLista button").first.click()
        pg.wait_for_function("document.querySelectorAll('#texto mark.lx-busca').length === 3")
        pg.locator("#btnComandos").focus()
        pg.keyboard.press("Enter")
        pg.locator("#btnIndice").click()
        actual = pg.locator('#indice a[aria-current="location"]')
        assert actual.count() == 1, "No se identificó la sección actual de un índice con ancla."
        assert actual.locator(".indice-actual").inner_text() == "Aquí"
        assert actual.bounding_box()["height"] >= 44
        assert "1 entrada" in pg.locator("#indiceCuenta").inner_text()
        actual.click()
        pg.wait_for_function("!document.querySelector('#dlgIndice').open")
        pg.goto(base + "lector/#leer=ausente")
        pg.locator("#vistaBiblio:not([hidden])").wait_for()
        assert not errores, errores
    finally:
        ctx.close()


def verificar_descarga(nav, base):
    archivo = epub()["buffer"]
    ficha = {"id": "prueba", "titulo": "Prueba de lectura", "autor": "Proyecto Fénix",
             "idioma": "es", "epub": "libros/prueba.epub", "sha": sha256(archivo).hexdigest()}
    with nav.new_context(viewport={"width": 360, "height": 740}, reduced_motion="reduce",
                         service_workers="block") as ctx:
        ctx.route("**/lector/catalogo.json", lambda r: r.fulfill(json={"libros": [ficha]}))
        fallos = iter([True, False])
        ctx.route("**/libros/prueba.epub?*", lambda r: r.fulfill(status=503)
                  if next(fallos) else r.fulfill(content_type="application/epub+zip", body=archivo))
        pg = ctx.new_page()
        pg.add_init_script("""(() => {
            const fetchOriginal = fetch;
            let soltar;
            const espera = new Promise(resolve => { soltar = resolve; });
            window.soltarDescarga = soltar;
            window.fetch = async (...args) => {
                const r = await fetchOriginal(...args);
                if (r.ok && String(args[0]).includes('/libros/prueba.epub')) await espera;
                return r;
            };
        })()""")
        pg.goto(base + "lector/")
        pg.locator("#tabFenix").click()
        pg.get_by_role("button", name="Agregar Prueba de lectura").click()
        pg.get_by_text("No se pudo descargar", exact=True).wait_for()
        pg.get_by_role("button", name="Reintentar").click()
        pg.get_by_text("Descargando «Prueba de lectura»…", exact=True).first.wait_for()
        pg.locator("#tabMios").click()
        assert pg.locator("#secMios").is_visible(), "No se pudo navegar durante la descarga."
        pg.evaluate("soltarDescarga()")
        pg.get_by_text("Descarga lista", exact=True).wait_for()
        assert pg.locator("#carga").is_hidden()
        assert "sin conexión" in pg.locator("#avisoDetalle").inner_text()
        assert pg.locator("#toast").bounding_box()["width"] <= 328
        pg.get_by_role("button", name="Leer ahora").click()
        pg.locator("#vistaLectura:not([hidden]) #texto .lx-cap").wait_for()


def verificar_catalogo_local(nav, base):
    with nav.new_context(service_workers="block") as ctx:
        pg = ctx.new_page()
        pg.add_init_script("""(() => {
            window.Capacitor = {
                isNativePlatform: () => true,
                nativePromise: async (_, metodo) => metodo === 'info' ? { versionCode: 1 } : null,
            };
            let soltar;
            const espera = new Promise(resolve => { soltar = resolve; });
            window.soltarCatalogo = soltar;
            const fetchOriginal = fetch;
            window.fetch = async (...args) => {
                if (String(args[0]).startsWith('https://talcaldeg.github.io/')) {
                    const titulo = await espera;
                    return Response.json({ libros: [{ id: 'remoto', titulo,
                        autor: 'Proyecto Fénix', idioma: 'es' }] });
                }
                return fetchOriginal(...args);
            };
        })()""")
        ctx.route("https://api.github.com/**", lambda r: r.abort())
        pg.goto(base + "lector/")
        pg.locator("#tabFenix").click()
        pg.locator("#catalogo .fila").first.wait_for()
        assert pg.locator("#catalogo .fila").count() > 10
        pg.evaluate("soltarCatalogo('Edición de la red')")
        pg.get_by_text("Edición de la red", exact=True).wait_for()
        pg.wait_for_function("""() => new Promise(resolve => {
            const abrir = indexedDB.open('fenix-lector');
            abrir.onsuccess = () => {
                const db = abrir.result;
                const t = db.transaction('config');
                const leer = t.objectStore('config').get('ultimaRevision');
                t.oncomplete = () => { db.close(); resolve(Boolean(leer.result?.valor)); };
            };
        })""")
        pg.reload()
        pg.locator("#tabFenix").click()
        pg.get_by_text("Edición de la red", exact=True).wait_for()
        pg.evaluate("soltarCatalogo('Edición más reciente')")
        pg.get_by_text("Edición más reciente", exact=True).wait_for()


def verificar_epub_grande(nav, base, raiz):
    # Las figuras flotantes de esta edición llegaban a bloquear la paginación en móvil.
    with nav.new_context(viewport={"width": 360, "height": 740}, reduced_motion="reduce") as ctx:
        ctx.route("https://**", lambda r: r.abort())
        pg = ctx.new_page()
        pg.goto(base + "lector/")
        pg.wait_for_function("navigator.serviceWorker.controller")
        pg.locator("#archivoEpub").set_input_files(raiz / "libros" / "wiseman-fabiola.epub")
        pg.locator(".abrir-tarjeta").wait_for()
        ctx.set_offline(True)
        pg.reload()
        with pg.expect_worker() as worker:
            pg.locator(".abrir-tarjeta").click()
        assert worker.value.url.endswith("/lector/epub-worker.js")
        pg.wait_for_function("window.lectorEstado()?.paginas > 0 && document.querySelector('#carga').hidden",
                             timeout=15000)
        pg.locator("#hoja").click(position={"x": 340, "y": 300})
        pg.wait_for_function("window.lectorEstado()?.pag === 1")


def verificar_android(nav, base, raiz):
    """Con el puente de Android simulado, los toques y el volumen no esperan una animación."""
    with nav.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True,
                         service_workers="block", reduced_motion="no-preference") as ctx:
        ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
        pg = ctx.new_page()
        errores = []
        pg.on("pageerror", lambda e: errores.append(str(e)))
        pg.add_init_script("""window.Capacitor = {
            isNativePlatform: () => true,
            nativePromise: async (_, m) => m === 'info' ? {versionCode: 1} : null
        };
        Object.defineProperty(navigator, 'onLine', {get: () => false});
        localStorage.setItem('lector.ayudaPaginas', '1');""")
        pg.goto(base + "lector/")
        pg.locator("#archivoEpub").set_input_files(raiz / "libros" / "tolstoi-guerra-y-paz.epub")
        pg.locator(".abrir-tarjeta").wait_for()
        pg.reload()
        pg.locator(".abrir-tarjeta").tap()
        pg.wait_for_function("lectorEstado()?.ancla && document.querySelector('#carga').hidden")
        pg.evaluate("""() => {
          document.querySelector('#btnIndice').click();
          document.querySelector('#indice a[data-ruta="OEBPS/c01.xhtml"]').click();
        }""")
        pg.wait_for_function("lectorEstado()?.ancla?.href === 'OEBPS/c01.xhtml'")
        pg.evaluate("""() => {
          window.pasos = [];
          const registrar = () => pasos.push([lectorEstado().pag, document.documentElement.hasAttribute('data-vuelta')]);
          document.addEventListener('pointerup', registrar);
          window.addEventListener('lectorVolumen', registrar);
        }""")
        for x in [383, 7]:
            pg.touchscreen.tap(x, 366)
        pg.evaluate("""() => {
          for (const paso of [1,1,-1]) dispatchEvent(Object.assign(new Event('lectorVolumen'), {paso}));
        }""")
        assert pg.evaluate("pasos") == [[p, False] for p in [1, 0, 1, 2, 1]]
        assert not pg.evaluate(ANCLA_VISIBLE)
        # Simular un cierre antes de que confirme la escritura de progreso en IndexedDB.
        antes = pg.evaluate("lectorEstado()")
        pg.evaluate("""() => {
          const tx = IDBDatabase.prototype.transaction;
          IDBDatabase.prototype.transaction = function(stores, modo, ...args) {
            if (modo === 'readwrite' && stores.includes('estado')) throw Error('Cierre de prueba');
            return tx.call(this, stores, modo, ...args);
          };
        }""")
        # Retener la carga de letras durante la reanudación. Ningún cuadro debe
        # mostrar la biblioteca ni el comienzo del capítulo en lugar de la cita.
        pg.add_init_script("""(() => {
          const fuentes = new Promise(ok => { window.liberar = () => {
            delete document.fonts.ready;
            ok();
          }; });
          Object.defineProperty(document.fonts, 'ready', {configurable: true, get() {
            window.esperando = true;
            return fuentes;
          }});
          window.destellos = [];
          function observar() {
            if (window.lectorEstado?.()?.ancla) return;
            for (const el of document.querySelectorAll('#vistaBiblio, #vistaLectura, #carga, #toast')) {
              if (el.checkVisibility({visibilityProperty:true, opacityProperty:true})) destellos.push(el.id);
            }
            requestAnimationFrame(observar);
          }
          requestAnimationFrame(observar);
        })()""")
        pg.reload()
        pg.wait_for_function("window.esperando && document.querySelector('#texto .lx-cap')")
        assert pg.locator("#texto .lx-cap").evaluate("e => e.getClientRects().length > 0")
        assert not pg.locator("#vistaLectura").is_visible()
        assert not pg.locator("#carga").is_visible()
        assert pg.locator("#anuncioCarga").text_content() == "Abriendo libro…"
        pg.evaluate("""() => {
          dispatchEvent(new Event('resize'));
          dispatchEvent(Object.assign(new Event('lectorVolumen'), {paso:1}));
        }""")
        pg.keyboard.press("ArrowRight")
        pg.touchscreen.tap(383, 366)
        pg.wait_for_timeout(220)
        assert not pg.evaluate("destellos"), "Se vio una pantalla intermedia al retomar el libro."
        pg.evaluate("liberar()")
        pg.wait_for_function("lectorEstado()?.ancla && document.querySelector('#carga').hidden")
        assert pg.locator("#vistaLectura").is_visible()
        assert not pg.evaluate("destellos")
        despues = pg.evaluate("lectorEstado()")
        assert (despues["i"], despues["pag"]) == (antes["i"], antes["pag"])
        assert despues["ancla"]["cita"] == antes["ancla"]["cita"] and not pg.evaluate(ANCLA_VISIBLE)
        pg.wait_for_function("!localStorage.getItem('lector.posicionPendiente')")
        # El primer lote se puede usar mientras sigue la búsqueda. Una entrada nueva
        # debe cancelar el recorrido anterior, incluso si ya había botones visibles.
        pg.touchscreen.tap(195, 355)
        pg.locator("#btnBuscar").tap()
        pg.evaluate("""() => {
          const lista = document.querySelector('#buscarLista');
          const campo = document.querySelector('#buscarTexto');
          const obs = new MutationObserver(() => {
            if (!lista.firstChild || document.querySelector('#buscarEstado').textContent !== 'Buscando…') return;
            obs.disconnect();
            window.parcial = lista.children.length;
            campo.value = 'zzsinresultadozz';
            campo.dispatchEvent(new Event('input'));
          });
          obs.observe(lista, {childList:true});
        }""")
        pg.locator("#buscarTexto").fill("napoleon")
        pg.wait_for_function("document.querySelector('#buscarEstado').textContent === 'No aparece en este libro.'")
        assert 0 < pg.evaluate("parcial") < 300
        assert pg.locator("#buscarLista button").count() == 0
        pg.locator("#buscarTexto").fill("napoleon")
        pg.wait_for_function("document.querySelectorAll('#buscarLista button').length === 300")
        pg.locator("#buscarLista button").first.tap()
        pg.wait_for_function("document.querySelector('#texto mark.lx-busca')")
        assert not pg.evaluate(ANCLA_VISIBLE)
        assert not errores, errores


def verificar_reanudacion(nav, base):
    """Una cita al principio de un capítulo largo no debe esperar los pies de las últimas páginas."""
    with nav.new_context(viewport={"width": 390, "height": 844}, reduced_motion="reduce",
                         service_workers="block") as ctx:
        ctx.route("https://**", lambda r: r.abort())
        pg = ctx.new_page()
        pg.goto(base + "lector/#fenix=marmion-vida-del-alma&l=es")
        pg.wait_for_function("lectorEstado()?.ancla && document.querySelector('#carga').hidden")
        pg.evaluate("""() => {
          document.querySelector('#btnIndice').click();
          document.querySelector('#indice a[data-ruta="OEBPS/c20.xhtml"]').click();
        }""")
        pg.wait_for_function("lectorEstado()?.ancla?.href === 'OEBPS/c20.xhtml'")
        # El marcador lejano tampoco debería forzar el cálculo del capítulo entero.
        pg.evaluate("""async () => {
          const mover = key => document.body.dispatchEvent(new KeyboardEvent('keydown', {key, bubbles:true}));
          for (let i = 0; i < 12; i++) mover('ArrowRight');
          await document.querySelector('#btnMarcador').onclick();
          for (let i = 0; i < 10; i++) mover('ArrowLeft');
          await document.querySelector('#btnMarcador').onclick();
        }""")
        antes = pg.evaluate("lectorEstado()")
        assert antes["pag"] == 2 and antes["ancla"]["cita"]
        pg.evaluate("document.querySelector('#btnVolver').click()")
        pg.wait_for_function("() => parseFloat(document.querySelector('#estante .avance i')?.style.width) > 0")
        # Salir antes de que se pueda medir el texto tampoco debe reemplazar la cita guardada.
        pg.evaluate("""() => {
          Object.defineProperty(document.fonts, 'ready', {configurable:true, value:new Promise(() => {})});
          const obs = new MutationObserver(() => {
            if (!document.querySelector('#texto .lx-cap')) return;
            obs.disconnect();
            document.querySelector('#btnVolver').click();
            delete document.fonts.ready;
            window.interrumpido = true;
          });
          obs.observe(document.querySelector('#texto'), {childList:true});
          document.querySelector('.abrir-tarjeta').click();
        }""")
        pg.wait_for_function("window.interrumpido")
        assert pg.locator("#vistaBiblio").is_visible() and pg.locator("#carga").is_hidden()
        pg.evaluate("""() => {
          const obs = new MutationObserver(() => {
            if (!document.querySelector('#carga').hidden || !lectorEstado()?.ancla) return;
            obs.disconnect();
            window.reanudado = lectorEstado();
          });
          obs.observe(document.querySelector('#carga'), {attributes:true});
          document.querySelector('.abrir-tarjeta').click();
        }""")
        pg.wait_for_function("window.reanudado")
        despues = pg.evaluate("window.reanudado")
        assert despues["piesPendientes"], "Se esperaron todas las notas para mostrar la página 3."
        assert despues["pag"] == 2 and despues["ancla"]["cita"] == antes["ancla"]["cita"]
        assert pg.get_attribute("#btnMarcador", "aria-pressed") == "true"
        assert not pg.evaluate(ANCLA_VISIBLE)
        pg.wait_for_function("!lectorEstado().piesPendientes", timeout=20000)
        assert not pg.evaluate(ANCLA_VISIBLE)
        assert not pg.evaluate(LLAMADAS_SIN_NOTA_JS)


def verificar_hoja(nav, base):
    """Pedidos del 24-dic-2026: la página se llena, el pie no hereda la sangría y la barra no tapa la selección."""
    frase = "Las alumnas cantaban himnos entre las llamas y fueron cayendo una tras otra en el suelo del colegio. "
    cuerpo = notas = ""
    for n in range(1, 25):
        cuerpo += f"<p>{frase * (1 + n % 4)}{'Fin de la clase. ' * (n % 3)}</p>"
        cuerpo += (f'<blockquote><p>Cantando en medio de las llamas<a href="#n{n}" class="noteref">{n}</a> del holocausto,<br/>'
                   f"¡ay, las muchachas, blancos lirios, ardieron!<br/>{frase}</p></blockquote>")
        notas += f'<p id="n{n}">{n}. Cf. Lv 1, 9-10 (el holocausto de corderos sin defecto, «de suave aroma»).</p>'
    # Tres notas que juntas pasan de una página: la caja salía del ancho de dos y tapaba el texto (Marmion, 26-dic-2026).
    cuerpo += "<p>" + "".join(f'{frase}<a href="#n{n}" class="noteref">{n}</a> ' for n in (25, 26, 27)) + frase * 6 + "</p>"
    notas += "".join(f'<p id="n{n}">{n}. {frase * 9}</p>' for n in (25, 26, 27))
    cap =('<html xmlns="http://www.w3.org/1999/xhtml"><head><style>p{text-align:justify;margin:0 0 1em} '
           'blockquote{margin:1em 2em;font-size:.95em;font-style:italic}</style></head><body><h1>Prueba</h1>'
           + cuerpo + "<div id='corrido'>" + "".join(f"<p style='margin:0'>{frase * (1 + n % 3)}{'Fin. ' * (n % 7)}</p>" for n in range(60)) + "</div>" + f"<section>{notas}</section></body></html>")
    ctx = nav.new_context(viewport={"width": 393, "height": 851}, has_touch=True, reduced_motion="reduce")
    pg = ctx.new_page()
    ctx.route("**/*", lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
    try:
        pg.goto(base + "lector/")
        pg.locator("#archivoEpub").set_input_files(epub(cap))
        pg.locator(".abrir-tarjeta").press("Space")
        pg.wait_for_function("lectorEstado()?.ancla && document.querySelector('#carga').hidden")
        pg.wait_for_timeout(1500)
        r = pg.evaluate("""() => {
          const t = document.querySelector('#texto'), T = t.getBoundingClientRect(), cap = t.querySelector('.lx-cap');
          const paso = t.clientWidth + parseFloat(getComputedStyle(t).columnGap), col = x => Math.floor((x.left - T.left + 2) / paso);
          const pies = [...t.querySelectorAll('.lx-pie')].map(e => { const r = e.getBoundingClientRect(), n = e.firstElementChild;
            return { c: col(r), x: r.left - T.left - col(r) * paso, w: r.width - t.clientWidth, baja: n ? n.getBoundingClientRect().bottom - T.bottom : 0,
              estilo: getComputedStyle(e).fontStyle, tam: getComputedStyle(e).fontSize === getComputedStyle(cap).fontSize }; });
          // Último renglón de cada página de los párrafos corridos del final, sin notas, títulos ni espacios.
          const p = cap.querySelector('#e_corrido');
          const rg = document.createRange(); rg.selectNodeContents(p);
          const linea = parseFloat(getComputedStyle(p.querySelector('p')).lineHeight), aire = (linea - [...rg.getClientRects()].at(-1).height) / 2; // del borde de las letras al del renglón
          const fondo = new Map(); for (const x of rg.getClientRects()) fondo.set(col(x), Math.max(fondo.get(col(x)) || 0, x.bottom + aire));
          const cs = [...fondo.keys()].sort((a, b) => a - b).slice(1, -1);
          return { pies, linea, libres: cs.map(c => T.bottom - fondo.get(c)) };
        }""")
        assert len(r["pies"]) >= 8 and len(r["libres"]) >= 2, r
        malos = [x for x in r["pies"] if abs(x["x"]) > 1 or abs(x["w"]) > 1 or x["baja"] > 1 or x["estilo"] != "normal" or not x["tam"]]
        assert not malos, f"Notas al pie corridas, con otra letra o fuera de la página: {malos}"
        assert all(x < r["linea"] + 0.5 for x in r["libres"]), f"Cabía otra línea abajo: {r['libres']} (línea {r['linea']})"
        assert not pg.evaluate(LLAMADAS_SIN_NOTA_JS), "Quedó una llamada sin su nota."

        # La barra de acciones se corre de donde está la selección, también mientras se arrastra.
        def elegir(y0, y1):
            pg.evaluate("getSelection().removeAllRanges()")
            pg.locator("#seleccion").wait_for(state="hidden")
            pg.evaluate("""([a, b]) => { const p = y => document.caretRangeFromPoint(innerWidth / 2, y), i = p(a), f = p(b);
              getSelection().setBaseAndExtent(i.startContainer, i.startOffset, f.startContainer, f.startOffset); }""", [y0, y1])
            pg.wait_for_timeout(350)
            caja = pg.locator("#seleccion").bounding_box()
            return caja["y"], caja["y"] + caja["height"]
        pg.evaluate("getSelection().removeAllRanges()")
        for _ in range(80):
            if not pg.evaluate("[...document.querySelectorAll('.lx-pie')].some(e => { const r = e.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth; })") \
                    and pg.evaluate("lectorEstado().pag") > 1:
                break
            pg.keyboard.press("ArrowRight")
            pg.wait_for_timeout(120)
        assert elegir(150, 230)[0] > 700, "Con la selección arriba, la barra va abajo."
        assert elegir(740, 800)[1] < 150, "La barra tapa las últimas líneas."
        assert elegir(150, 790)[1] < 150, "Al bajar la selección, la barra debe subir."
        assert elegir(790, 60)[0] > 700, "Al subir la selección, la barra debe bajar."
    finally:
        ctx.close()


def verificar_llamada_y_nota(nav, base):
    """Toda llamada lleva su nota en su página, caiga donde caiga el corte (Marmion, 26-dic-2026)."""
    frase = "Las alumnas cantaban himnos entre las llamas y fueron cayendo una tras otra en el suelo del colegio"
    cuerpo = notas = ""
    for n in range(1, 91):
        ref = f'<a href="#n{n}"><sup>{n}</sup></a>'
        palabras = frase.split()[:3 + n * 7 % 15]
        if n % 9 == 0:  # párrafo con margen grande y la llamada en su última línea
            cuerpo += f'<p class="sub">{frase}, {" ".join(palabras)}{ref}</p>'
        else:
            cuerpo += f'<p>{" ".join(palabras)}{ref}, {frase}. {frase if n % 2 else "Fin."}</p>'
        notas += f'<p id="n{n}">{n}. {" ".join(frase.split()[:4 + n * 5 % 14])}.</p>'
    cap = ('<html xmlns="http://www.w3.org/1999/xhtml"><head><style>p{text-align:justify;margin:0} .sub{margin:1em 1em 3em} '
           'sup{font-size:.7em;line-height:0}</style></head><body><h1>Prueba</h1>' + cuerpo + f"<section>{notas}</section></body></html>")
    for w, h in [(360, 740), (360, 780), (393, 851), (412, 915)]:
        ctx = nav.new_context(viewport={"width": w, "height": h}, reduced_motion="reduce")
        pg = ctx.new_page()
        ctx.route("**/*", lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
        try:
            pg.goto(base + "lector/")
            pg.locator("#archivoEpub").set_input_files(epub(cap))
            pg.locator(".abrir-tarjeta").press("Space")
            pg.wait_for_function("lectorEstado()?.ancla && document.querySelector('#carga').hidden")
            pg.wait_for_function("document.querySelectorAll('#texto .lx-pie-nota').length === 90")
            fallas = pg.evaluate(LLAMADAS_SIN_NOTA_JS)
            assert not fallas, f"{w}x{h}: {fallas}"
        finally:
            ctx.close()


def verificar_llamadas_juntas(nav, base, captura=None):
    """Dos llamadas de nota seguidas se leen «1, 2» y no «12» (24-dic-2026); una sola no lleva coma."""
    ref = lambda n: f'<a class="ref" href="#n{n}"><sup>{n}</sup></a>'
    otra = lambda n: f'<sup><a href="#n{n}">{n}</a></sup>'
    cap = ('<html xmlns="http://www.w3.org/1999/xhtml"><head><style>sup{font-size:.7em;line-height:0}</style></head><body>'
           f"<h1>Prueba</h1><p>Cristo vive en mí».{ref(1)}{ref(2)} Sigue el texto.</p>"
           f"<p>Otra forma{otra(3)}{otra(4)} y una suelta{ref(5)} y otra{ref(6)}.</p><section>"
           + "".join(f'<p id="n{n}"><a href="#r{n}">{n}</a>. Nota {n}.</p>' for n in range(1, 7)) + "</section></body></html>")
    ctx = nav.new_context(viewport={"width": 393, "height": 851}, reduced_motion="reduce")
    pg = ctx.new_page()
    ctx.route("**/*", lambda route: route.continue_() if route.request.url.startswith(base) else route.abort())
    try:
        pg.goto(base + "lector/")
        pg.locator("#archivoEpub").set_input_files(epub(cap))
        pg.locator(".abrir-tarjeta").press("Space")
        pg.wait_for_function("lectorEstado()?.ancla && document.querySelector('#carga').hidden")
        pg.wait_for_function("document.querySelectorAll('#texto .lx-pie-nota').length === 6")
        comas = pg.evaluate("""() => [...document.querySelectorAll('#texto .lx-cap *')]
          .filter(e => getComputedStyle(e, '::before').content === '", "').map(e => e.textContent)""")
        assert comas == ["2", "4"], f"Llamadas de nota seguidas sin su coma, o coma de más: {comas}"
        assert "».12 Sigue" in pg.evaluate("document.querySelector('#texto .lx-cap').textContent"), "La coma no debe entrar al texto."
        # La última palabra del capítulo queda en su página, con su nota, aunque el EPUB no traiga blancos entre bloques.
        assert not pg.evaluate(LLAMADAS_SIN_NOTA_JS), "Quedó una llamada sin su nota."
        assert not pg.evaluate("document.querySelector('#texto .lx-sigue')"), "La última palabra pasó a la página siguiente."
        if captura:
            pg.screenshot(path=captura)
    finally:
        ctx.close()


def verificar_cola(nav, base, captura=None):
    """Correcciones que no salen: el lector dice cuántas quedan y por qué, y las manda al insistir (29-dic-2026)."""
    with nav.new_context(viewport={"width": 360, "height": 740}, reduced_motion="reduce", service_workers="block") as ctx:
        modo, enviadas, errores = {"v": "caido"}, [], []
        raiz = Path(__file__).resolve().parents[1]
        destino = json.loads((raiz / "herramientas/comentarios_gs/config.json").read_text(encoding="utf-8"))["url"]
        assert f'"{destino}"' in (raiz / "lector/lector.js").read_text(encoding="utf-8"), "lector.js no apunta al Apps Script desplegado."

        def formulario(route):
            if modo["v"] == "caido":
                route.abort()
            elif modo["v"] == "mudo":
                pass  # nunca contesta: lo corta el plazo del lector
            elif modo["v"] == "rechaza" and "uno" in route.request.post_data:
                route.fulfill(json={"ok": False, "error": "tope"}, headers={"Access-Control-Allow-Origin": "*"})
            elif modo["v"] == "pagina":  # Google contesta 200 con una página de error: no es un envío
                route.fulfill(body="<html>Error</html>", content_type="text/html", headers={"Access-Control-Allow-Origin": "*"})
            else:
                # text/plain o el navegador hace un preflight que Apps Script no atiende.
                assert route.request.headers.get("content-type", "").startswith("text/plain"), route.request.headers
                cuerpo = json.loads(route.request.post_data)
                assert cuerpo["tipo"] == "correccion", cuerpo
                enviadas.append(cuerpo["correccion"])
                route.fulfill(json={"ok": True}, headers={"Access-Control-Allow-Origin": "*"})

        ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
        ctx.route(destino, formulario)
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: errores.append(str(e)))
        pg.add_init_script("const p = AbortSignal.timeout.bind(AbortSignal); AbortSignal.timeout = ms => p(ms === 30000 ? 300 : ms);")
        pg.goto(base + "lector/")
        pg.locator("#archivoEpub").set_input_files(epub())
        pg.locator(".abrir-tarjeta").wait_for()
        assert pg.locator("main .cola-envio").is_hidden(), "Sin correcciones no debe haber aviso."
        encolar = """textos => new Promise((ok, mal) => {
          const r = indexedDB.open('fenix-lector', 1);
          r.onsuccess = () => {
            const t = r.result.transaction(['cola', 'estado', 'libros'], 'readwrite');
            t.objectStore('libros').getAll().onsuccess = e => {
              const id = e.target.result[0].id;
              const notas = textos.map((x, i) => ({id: 'n' + i, tipo: 'corr', texto: x, exacto: 'Otra línea', prefijo: '', sufijo: '', href: 'OPS/cap.xhtml', creado: i + 1, modificado: 1}));
              t.objectStore('estado').put({id, pos: null, marcadores: [], notas, modificado: 1});
              notas.forEach((n, i) => t.objectStore('cola').put({id: n.id, libro: id, creado: i + 1, datos: {correccion: n.texto}}));
            };
            t.oncomplete = () => { r.result.close(); ok(); }; t.onerror = () => mal(t.error);
          };
        })"""
        volver = "document.dispatchEvent(new Event('visibilitychange'))"
        pg.evaluate(encolar, ["uno", "dos", "tres"])
        aviso, boton = pg.locator("main .cola-envio"), pg.locator("main .cola-envio button")
        listo = lambda: pg.wait_for_function("document.querySelector('main .cola-envio button').textContent === 'Enviar ahora'")
        pg.evaluate(volver)
        aviso.wait_for(); listo()
        assert "3 correcciones por enviar" in aviso.inner_text() and "No se pudo conectar" in aviso.inner_text(), aviso.inner_text()
        modo["v"] = "mudo"
        boton.click(); pg.wait_for_function("document.querySelector('main .cola-envio span').textContent.includes('a tiempo')"); listo()
        assert "no respondió a tiempo" in aviso.inner_text(), aviso.inner_text()
        assert pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), "El aviso se sale del ancho."
        if captura:
            pg.screenshot(path=captura)
        modo["v"] = "pagina"
        boton.click(); pg.wait_for_function("document.querySelector('main .cola-envio span').textContent.includes('rechazó')"); listo()
        assert "3 correcciones por enviar" in aviso.inner_text(), "Dio por enviada una que el servicio no confirmó."
        # Una rechazada no detiene a las demás, y el panel de notas muestra lo mismo.
        modo["v"] = "rechaza"
        pg.locator(".abrir-tarjeta").press("Space")
        pg.wait_for_function("lectorEstado()?.ancla && document.querySelector('#carga').hidden")
        pg.evaluate("document.querySelector('#btnNotas').click()")
        panel = pg.locator("#dlgNotas .cola-envio")
        panel.locator("button").click()
        pg.wait_for_function("document.querySelector('#dlgNotas .cola-envio b').textContent === '1 corrección por enviar'"); listo()
        assert enviadas == ["dos", "tres"] and "rechazó el envío (tope)" in panel.inner_text(), (enviadas, panel.inner_text())
        assert pg.locator("#listaNotas").inner_text().lower().count("enviada a fénix el") == 2
        if captura:
            pg.screenshot(path=captura.replace(".png", "_notas.png"))
        modo["v"] = "bien"
        pg.evaluate(volver)  # volver a la app basta
        panel.wait_for(state="hidden")
        assert enviadas == ["dos", "tres", "uno"], enviadas
        # Crear una corrección no dice «enviada» si no salió.
        pg.evaluate("document.querySelector('#dlgNotas').close()")
        modo["v"] = "caido"
        pg.evaluate("""() => {
          const n = document.createTreeWalker([...document.querySelectorAll('#texto p')].find(p => p.textContent === 'Otra línea.'), 4).nextNode();
          getSelection().setBaseAndExtent(n, 0, n, 4);
        }""")
        pg.locator('#seleccion [data-accion="corr"]').click()
        pg.fill("#escribirTexto", "cuatro")
        pg.locator('#dlgEscribir button[value="si"]').click()
        pg.wait_for_function("document.querySelector('#avisoTitulo').textContent === 'Corrección guardada, pero aún no enviada'")
        assert not errores, errores


def main():
    from playwright.sync_api import sync_playwright
    raiz = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]
    srv = servir(str(raiz))
    base = f"http://127.0.0.1:{srv.server_port}/"
    try:
        with sync_playwright() as p:
            nav = p.chromium.launch()
            for w, h in [(360, 740), (768, 1024), (1366, 768)]:
                verificar(nav, base, w, h)
                print(f"Lector: regresiones OK en {w}x{h}", flush=True)
            verificar_hoja(nav, base)
            print("Lector: página llena, notas al pie a todo el ancho y barra fuera de la selección OK", flush=True)
            verificar_llamada_y_nota(nav, base)
            print("Lector: cada llamada con su nota en su página OK", flush=True)
            verificar_llamadas_juntas(nav, base)
            print("Lector: llamadas de nota seguidas separadas por coma OK", flush=True)
            verificar_cola(nav, base)
            print("Lector: correcciones por enviar, motivo y reintento OK", flush=True)
            verificar_descarga(nav, base)
            verificar_catalogo_local(nav, base)
            print("Lector: descarga, reintento y catálogo local OK", flush=True)
            verificar_epub_grande(nav, base, raiz)
            print("Lector: EPUB de 33 MB abre y pasa página sin conexión", flush=True)
            verificar_android(nav, base, raiz)
            print("Lector: toque y volumen inmediatos en Android simulado, búsqueda y cancelación OK", flush=True)
            verificar_reanudacion(nav, base)
            print("Lector: apertura interrumpida, posición, marcadores y notas progresivas OK", flush=True)
            nav.close()
    finally:
        srv.shutdown()


if __name__ == "__main__":
    main()
