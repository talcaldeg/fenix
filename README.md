# Proyecto Fénix

Biblioteca gratuita: lectura espiritual, oración y novelas en EPUB y PDF, en español e
inglés, con por qué leerlo, reseña, citas y libros parecidos. Objetivo: dar a conocer la teología de ser para
Cristo «como otra humanidad» (santa Isabel de la Trinidad; Paul de Jaegher, *One with Jesus*).

Página: https://talcaldeg.github.io/fenix/ (GitHub Pages desde `main`, por `.github/workflows/publicar.yml`).

- `index.html`: el sitio entero (vistas por `#hash`, modo claro y oscuro, ES/EN). Cada idioma
  muestra solo lo suyo: en español no aparece ningún libro, enlace ni oración en inglés, y al
  revés. Un enlace en otro idioma que el libro lleva `idioma` en `externos`. Un externo de
  audio lleva `escuchar: true` («Escuchar en línea» en vez de «Leer en línea»), y un libro hecho
  de audios (medita.cc) enumera cada uno en `audios: [{titulo, url}]`, sección propia de la ficha
  (con esa lista, los externos de audio no salen como botones).
- La ficha de un libro se abre encima de la vista y pone en la barra la página estática del libro
  (`libro/<id>/` o `libro/<id>/<idioma>/`, con `history.pushState`): lo que se copia de ahí trae
  la vista previa en WhatsApp. Atrás cierra la ficha. Todo enlace a un libro dentro del sitio va a
  esa ruta (no a `#libro/<id>`); un `#libro/<id>` viejo se reemplaza por la página estática.
  `?abrir=<id>` abre la ficha sobre la biblioteca (botón de las páginas estáticas) y `?q=<texto>`
  abre la biblioteca con esa búsqueda (lo usa el 404 de `talcaldeg.github.io`).
- Peso: cada vista se arma recién cuando se abre, y las imágenes son `<img loading="lazy">` en
  WebP liviano (`herramientas/miniaturas.py`: `img/cuadros/mini/`, `img/cuadros/medio/`,
  `img/portadas/medio/` y el fondo del inicio). `portadas.py` las rehace solo; si se cambia una
  imagen a mano, correr `python herramientas/miniaturas.py`. El mismo script arma
  `img/portadas/og/` (1200x630), la imagen que declara cada ficha al compartirse por WhatsApp o
  redes; una portada oficial externa se comparte vertical, porque no se copia.
- Hojear: todo libro con EPUB propio trae «Hojear las primeras páginas», una página aparte
  (`libro/<id>/muestra/`) con el primer capítulo (corta en el primer cambio de capítulo pasadas
  2.000 palabras, o al pasar 4.000), que se lee en el navegador sin descargar nada. Como es una
  página suelta, la biblioteca y la ficha no cargan nada extra. El texto lo saca
  `herramientas/muestras.py` a `muestras/<archivo>.json` (sin portada, exlibris, índice, nota de
  la edición ni encabezado de Gutenberg), y `gen_estaticos.js` lo corre solo: rehace solo lo de
  los EPUB que cambiaron. Si un libro empieza con un prefacio largo de otro (editor, traductor),
  se pone en `INICIO` de `muestras.py` el título donde parte la muestra. Las imágenes que caen
  en la muestra (los dibujos de El principito, los grabados de Gutenberg) van como WebP de hasta
  700 px en `muestras/img/<archivo>/`, con `loading="lazy"`: solo se bajan al llegar a ellas.
- **Regla fija del menú: máximo 6 entradas de primer nivel, contando Colaborar.** Una sección
  nueva entra en una vista que ya existe o en el submenú, nunca como entrada suelta. Inicio no
  va en el menú (lo lleva la marca) y Oraciones es una vista sin entrada en el menú (la abre el
  botón «Rezar la oración», `#oraciones`). `gen_estaticos.js` no genera nada si el menú pasa de 6.
  Plan de vida se retiró el 24-oct-2026; el enlace viejo `#plan` lleva a la portada.
- Cita del día (portada): nueve de cada diez días sale de un libro con `editorial` (Editorial
  Fénix) y el décimo, del resto; si el sitio no tiene ediciones propias, de todas.
- Todo libro lleva `imagen`. escriva.org no publica portadas, así que las obras de san Josemaría
  llevan un cuadro de dominio público como las demás.
- `datos.js`: catálogo y oraciones. Un libro nuevo es una ficha más; sus campos están
  comentados arriba del archivo.
- **Regla dura: una obra, una ficha.** Antes de subir un libro, buscarlo por título y autor en
  `datos.js` y correr `node herramientas/revisar_duplicados.js`. Otra traducción o idioma de una
  obra que ya está va en `versiones` de su ficha (cada sitio muestra la versión de su idioma y
  tiene su página en `libro/<id>/<idioma>/`); una ficha fusionada deja su id en `alias`, que
  redirige el enlace viejo. Dos obras que el revisor confunde se declaran en `distintos`. En el
  mismo idioma, «título parecido» es que las palabras de un título estén todas en el otro
  («Confesiones» / «Las confesiones de san Agustín»); compartir una palabra no basta (lote
  21-dic-2026: «Carta a Heródoto» / «Carta a Meneceo» y 70 más). Entre idiomas sigue la mitad de
  raíces comunes, porque la traducción cambia palabras.
  `gen_estaticos.js` corre la revisión y no genera nada si hay un duplicado.
- **Regla dura: ningún cuadro repetido.** Dos fichas distintas no comparten cuadro (misma página
  de Commons, misma portada o mismo archivo en `img/cuadros/`), aunque sean del mismo autor o en
  otro idioma; las versiones de una misma ficha sí pueden. Lo mide `revisar_duplicados.js`, así
  que tampoco se genera nada con un cuadro repetido. Antes de elegir uno, buscar su archivo en
  `datos.js`.
- Antes de enlazar un libro solo para leer en línea, buscar si se descarga en EPUB o PDF en un
  sitio legal y preferir esa descarga (las Cartas de san Josemaría van a opusdei.org).
- **Después de cambiar `datos.js`, correr `node herramientas/gen_estaticos.js`.** El sitio navega
  por `#hash` y arma todo con JavaScript, así que Google no ve cada libro y los rastreadores de
  IA (que no ejecutan JavaScript) no ven nada. El script deja una página estática por libro en
  `libro/<id>/` (en el idioma del libro, con datos estructurados `Book`), `sitemap.xml`,
  `llms.txt`, el JSON-LD de la portada y, dentro de `<noscript>`, un enlace a cada libro desde la
  portada. También arma lo que carga `index.html`: `datos-lista.js` (el catálogo sin los textos
  largos, ~1/4 del peso) y `fichas/<id>.json` (resumen, porque, citas, fuente, «qué hicimos» y
  crédito de la portada, que la ficha pide al abrirse), más `fichas/_citas.json`
  para Citas. La portada selecciona la cita del día con
  los recuentos del catálogo y pide solo la ficha correspondiente y la de la exclusiva.
  Las fechas de alta y los nombres de descarga se generan junto al catálogo. `datos.js` sigue siendo lo
  único que se edita a mano; los demás scripts lo leen a él. Después de publicar, `node herramientas/indexnow.js` avisa a Bing (y por él a ChatGPT
  y Copilot) de las páginas con fecha de hoy; `--todas` manda el sitemap entero. El `robots.txt` y la señal de contenido para IA
  (`Content-Signal: search=yes,ai-input=yes,ai-train=yes`, igual que verumdata.cl) viven en la
  raíz del repo `talcaldeg.github.io`, que también apunta a este sitemap.
- **Leer en línea** (2-dic-2026): una ficha con `leerEnLinea: true` (y EPUB de `md_a_epub.py`) publica el
  libro entero, una página liviana por capítulo en `libro/<id>/leer/<slug>/`, con sus notas, indexable y en el
  sitemap, para que quien busca en Google una frase del libro llegue a Fénix. `gen_estaticos.js` corre
  `herramientas/lectura_html.py` (deja `leer/<archivo>.json`) y quita «Hojear» de esa ficha. Empezó con los
  tomos de medita.cc; se suma un libro poniéndole la marca.
- **Diseño de biblioteca** (9-nov-2026): papel y tinta donde se lee; madera solo en la cabecera, las
  repisas bajo las portadas y el pie. La madera es `img/madera/nogal.webp`, dibujada por
  `herramientas/madera.py` (anillos, poros y tono; empalma por los cuatro lados) y teñida con
  `--tinte-*`; la veta en SVG de ruido se leía falsa. Cada repisa es una tabla por fila: tiene
  cubierta, canto y frente, las portadas se apoyan 3 px sobre ella y `alinearRepisas()` pone a cada
  libro su `--rx`/`--ry` para que la veta siga de un libro al vecino (`revisar_diseno.py` lo exige); EB Garamond con `font-size-adjust`
  igual al de Georgia. Paleta y texturas viven en el bloque `PALETA` de `index.html` y la letra en
  `FUENTES`; `gen_estaticos.js` los copia a las páginas de cada libro (no se duplican a mano). La
  barra del celular (`theme-color`) es `--cabecera`, no `--bg`, y `revisar_diseno.py` lo exige.
- Editorial: un libro cuya edición hizo Fénix (traducción, revisión, edición digital) lleva
  `editorial: { es, en }` con qué se hizo; sale primero en las listas y su ficha lo dice bajo
  «Edición Fénix». Las categorías Teatro, Poesía y Ensayo e historia son para lo que no es
  lectura espiritual ni oración (la Apología de Sócrates va en Ensayo e historia).
- `libros/`: solo obras que se pueden difundir libremente (dominio público o con permiso). Un
  libro en español basta con que sea libre en Chile, aunque siga protegido en EE.UU. (decisión
  de Tomás del 22-oct-2026, con el riesgo de un aviso DMCA asumido; si llega, se baja y queda
  como enlace); en inglés, libre en Chile y en EE.UU. Lo demás va como `externos` (descarga
  legal en otro sitio) o `comprar`.
- **No todo el repo se publica** (desde el 25-dic-2026): `.github/workflows/publicar.yml` sube el sitio
  sin el material de trabajo (`editorial/`, los cuadros originales `img/cuadros/*.jpg` y los datos de
  «Hojear» `muestras/*.json`), que ninguna página pide y pesaba 1,4 GB. Sigue en el repo y se usa igual;
  las guías para encuadernadores se enlazan por raw.githubusercontent.com. Para dejar fuera otra cosa, una
  línea «!» en ese archivo: `revisar_diseno.py` responde 404 a esas rutas y falla si una página las pide.
  Desde el 30-dic-2026 tampoco se publican `libros/` ni las portadas grandes: van por Cloudflare (punto
  siguiente). La publicación avisa al pasar de 900 MiB (Pages admite 1 GB).
- **Los libros se entregan desde Cloudflare Pages** (desde el 25-dic-2026): `fenix-libros.pages.dev`, gratis,
  hasta 20.000 archivos de 25 MiB cada uno. En `datos.js` la ruta sigue siendo `libros/<archivo>`; la vuelven
  URL `urlArchivo` (`index.html` y `gen_estaticos.js`) y `LIBROS` (`lector/lector.js`). El botón del EPUB pasa
  por `/d/<libro>/<nombre con huella>.epub`, porque entre dos sitios se ignora el atributo `download`. Los que
  pasan de 25 MiB se quedan en GitHub y Cloudflare desvía su dirección. Las portadas de 600x900 y las de
  compartir van igual a `fenix-img.pages.dev`. Las direcciones antiguas las redirige el `404.html`. `sesion.py publicar` los sube solo
  (`herramientas/nube.py`, con los porqués) antes que el sitio; si vence el permiso, `nube.py conectar`.
- **Los PDF no van en este repo** (desde el 4-dic-2026): viven en el repo `talcaldeg/fenix-pdf`, que es su
  original y respaldo; su sitio de Pages publica solo los de más de 25 MiB y redirige los demás. Las Releases se descartaron:
  fuerzan la descarga y el PDF dejaba de abrirse en el navegador. Las
  herramientas siguen escribiendo el PDF en `libros/` de la copia, ignorado por git: `sesion.py
  publicar` sube los nuevos o cambiados a la carpeta hermana `fenix-pdf` (`herramientas/pdfs.py`)
  antes que el sitio. Si cambia un EPUB, su PDF tiene que estar rehecho en la copia o
  `revisar_libros.py` no deja publicar.
- `herramientas/epub_a_pdf.py`: saca el PDF de un EPUB de `libros/`, con el índice y sus enlaces
  al capítulo (PyMuPDF los deja todos en la portada si no se reponen) y el índice lateral del
  lector de PDF. Antes corre `herramientas/anclas.py`, que corrige en el EPUB los enlaces a un
  ancla colgada al final del capítulo anterior (defecto de algunos EPUB de Gutenberg). La hoja
  es A5, salvo los libros de `HOJAS` (la página de su original) o con `--hoja ANCHOxALTO` en mm.
  Un dibujo con `{width=N%}` que no cabe en lo que queda de la página pasa a la siguiente (MuPDF
  lo achicaría y no respeta `break-before`); solo en el PDF. Si el índice es el de `indice.py`,
  le dibuja a cada entrada su número de página con puntos guía, sobre el PDF ya diagramado (no
  cambia la paginación).
- `herramientas/indice.py`: el índice (`nav.xhtml`) con diseño de libro y no de página web:
  tinta heredada sin azul ni subrayado (sirve en modo oscuro), sin la numeración de la lista,
  «Capítulo I» en versalitas con el título debajo, «I. Título» con sangría francesa, y
  preliminares y finales separados del cuerpo. `md_a_epub.py` ya lo arma así; `## Infierno {parte}` da una página de parte con sus cantos dentro del índice y de los marcadores del PDF (*La divina comedia*); `indice.py
  libros/<archivo>.epub` rehace el de un EPUB armado (conserva enlaces y anidado), antes de
  `epub_a_pdf.py`.
- `herramientas/huellas.py` y `huellas.js`: recuerdan la huella de cada EPUB e imagen por tamaño y fecha
  (en la carpeta de git de cada copia), para que `gen_estaticos.js` no relea varios GB en cada
  publicación. Una herramienta nueva que necesite la huella de un archivo la pide ahí.
- `herramientas/revisar_libros.py`: guardia de los EPUB y PDF de `libros/`. `sesion.py publicar`
  la corre sobre los libros que cambiaron respecto de `main` (los dos formatos de cada uno) y no
  sube si hay un ERROR; `--todos` da el informe del catálogo y `<archivos> --arreglar` quita la
  cursiva de las notas del EPUB. Revisa en el PDF que portada, ex libris y cada imagen de página
  entera tengan la proporción de su imagen (2 %; MuPDF las estiraba un 9 % en A5), que el índice
  enlazado y los marcadores no apunten todos a la página 1 y que el fondo sea parejo desde la
  página 3 (esquinas a baja resolución); en el EPUB, notas sin cursiva (ReadEra borra ese texto)
  y el ex libris como segunda página; si el índice se lee como página, que sea el de `indice.py`
  (sin enlaces azules ni subrayados, sin color fijo), y en su PDF, que cada entrada lleve el
  número de la página a la que lleva su enlace. Lo que se le corrija a un libro y se pueda medir se suma
  aquí.
- `editorial/<id>/`: traducciones propias de Fénix en Markdown, un archivo por tramo, con su
  `nota.md` («Nota de esta edición»). Se corrigen ahí y se rearma el libro con
  `herramientas/md_a_epub.py editorial/<id> libros/<archivo>.epub --titulo ... --autor ...`,
  luego `portadas.py ... --epub`, `exlibris.py`, `credito_portada.py` y `epub_a_pdf.py`. Licencia de estas traducciones: CC BY-NC-SA 4.0.
- `herramientas/bilingue.py <id> --original <txt> --idioma en --tramo <archivo.md>:<desde>-<hasta>
  ... --fuente "<edición del original>"`: edición bilingüe de cotejo de una traducción propia, de
  uso personal. Limpia el OCR del original (cabezas de página con `--cabecera`, notas al pie por
  ancho de línea, `--ancho-pie`, 72 por defecto), alinea sus párrafos con los de `editorial/<id>/`
  por largo (tipo Gale-Church) y pone cada uno, en letra menor y con línea al margen, después de
  su párrafo en español, dentro del EPUB publicado (portadilla con «Edición bilingüe
  español-<idioma>» y una línea en la nota). Un `--tramo` por archivo .md, con las líneas del
  original que le tocan. Saca EPUB, PDF y un `_pares.tsv` para revisar los pares dudosos, siempre en
  `fenix_fuentes/` (fuera del repo, nunca en `libros/`). Idiomas: en, fr, it, de, la. Ejemplo,
  De Jaegher (157 pares):
  `bilingue.py la-vida-de-identificacion --original ../fenix_borradores/de-jaegher/fuente/one_with_jesus_1953_djvu.txt
  --idioma en --cabecera "One With Jesus" --fuente "*One with Jesus* (Newman Press, 1953)"
  --tramo 00_prefacio.md:40-155 --tramo 01_capitulo_1.md:190-563 --tramo 02_capitulo_2.md:564-818
  --tramo 03_capitulo_3.md:819-1345 --tramo 04_capitulo_4.md:1346-1976 --tramo 05_practica.md:1977-2316
  --tramo 06_conclusion.md:2317-2665 --tramo 07_oracion.md:2666-2702`.
- Encuadernadores (`#encuadernadores`, bloque de la vista Colaborar): personas que ponen su agente
  de IA (Claude Code, Codex...) a preparar un libro con sus tokens. El sitio les da un prompt para
  copiar, general o con el libro ya puesto, que manda al agente a seguir `editorial/ENCUADERNAR.md`
  (derechos, criterio moral, la vía más barata y el formato del paquete). La lista sale de
  `buscados` en `datos.js` y se mantiene sola: `herramientas/buscados.js` saca en cada publicación lo que
  ya está en ese idioma (misma ficha de Delibris, o mismo autor y título), y `sesion.py publicar` se
  detiene si un libro publicado se parece a uno buscado, hasta sacarlo o anotarlo en `otras`. El agente revisa
  su paquete con `herramientas/revisar_entrega.py` y, con permiso de su usuario, lo envía con
  `herramientas/entregar.py` (el .zip adjunto por el servicio de los formularios, hasta 6 MB; llega a
  talcaldeg@gmail.com con asunto «Fénix - encuadernador: entrega de <título>»). También puede
  llegar adjunto en un correo o como enlace en el formulario. Todo un lote se recibe con un
  comando: `herramientas/recibir_entrega.py --gmail "from:<correo> newer_than:3d"` baja los .zip
  a `.entregas/` (también acepta varios <zip> o carpetas), salta lo ya publicado, revisa cada uno,
  arma EPUB, portada, exlibris y PDF, agrega la ficha (o la versión en `versiones`), corre
  `gen_estaticos.js` y cierra con una línea por libro; calla la salida de lo que sale bien, y dice
  quién mandó cada correo y si es su primera entrega (lleva bienvenida). El lote entero son dos
  comandos: `herramientas/lote.py recibir` (copia del día más `recibir_entrega.py --gmail
  --drive`: también los .zip de 14 días de la carpeta «Proyecto Fénix · Entregas por Drive»;
  `--excluir "<regex>"` deja fuera de ese lote los de Drive cuyo nombre calce) y,
  tras mirar la hoja de contacto, `herramientas/lote.py publicar` (publica, IndexNow, enlaces de
  Search Console y cierra la copia). Un paquete devuelto por una errata de su texto (p. ej. coma
  por punto, «un mar, Lo menos», que la guardia de mayúsculas de Dios lista entera) se corrige
  con `lote.py recibir --corregir "viejo=>nuevo"` (repetible): toca los .md, el EPUB armado y
  `sumas.json` antes de instalar, y la instalación rehace el PDF.
  **Arma varios libros a la vez** (22-dic-2026: 895 paquetes de a uno tardaron ~22 horas; con 15
  trabajadores, 30 paquetes bajaron de 544 a 196 s con resultado idéntico):
  `--trabajadores N` (por defecto, núcleos menos uno; `1` = de a uno; `lote.py recibir` lo pasa). La
  bajada de Gmail y Drive, el repetido que gana, las comprobaciones y lo que se escribe en `datos.js`
  siguen en serie en el proceso principal, en el orden del lote (un paquete ve las fichas de los
  anteriores); EPUB, portada, ex libris, crédito, PDF y guardia van a los trabajadores, que leen
  `datos.js` pero no lo escriben. Si un libro falla, el principal saca su ficha; si la recepción se
  corta, la próxima corrida saca las fichas a medio armar (`.entregas/_en_curso.json`) y las rehace
  (quedan al final de `libros`, no en su lugar del lote). La salida sale en bloque por libro al
  terminar ese libro (`-> resultado [k/N]`) y el resumen, en el orden del lote. Lo que escriben varios
  procesos a la vez va de una vez con `herramientas/atomico.py` (`datos.js`, la caché de
  `revisar_libros.py`, el ex libris), y `miniaturas.py` mira de nuevo antes de borrar una huérfana.
  La búsqueda de Gmail pagina todos los correos de la ventana (tope de resguardo 5.000, con aviso
  «!!!» si se llega; el 21-dic-2026 el tope de 500 se topó justo). El mensaje tipo
  para invitarlos está en `editorial/ENCUADERNADORES.md`; el formulario llega con asunto
  «Fénix - encuadernador».
  **Regla dura: lo que Fénix tenga que arreglarle a un paquete recibido, lo paga el agente del
  encuadernador la próxima vez.** El arreglo se vuelve un ERROR en `revisar_entrega.py` (y parte
  de `--arreglar` si es mecánico) y, si es criterio, va en `editorial/ENCUADERNAR.md`. Salvo lo
  que dependa de un acceso que su agente puede no tener (hoy, bajar el cuadro): eso queda
  como «pendiente para Fénix» y lo completa `recibir_entrega.py`, porque al encuadernador nunca
  se le pide nada entre el libro y el visto bueno. El prompt
  del sitio no se toca: solo apunta a ENCUADERNAR.md en `main`, así que el cambio llega solo. Un
  paquete que llega con el error se arregla aquí con `revisar_entrega.py .entregas/<id>/<id>
  --arreglar` y se vuelve a pasar la carpeta a `recibir_entrega.py`.
- `herramientas/logo.py`: el logo (un libro abierto cuyas páginas se levantan como las alas del
  fénix) en una sola fuente. Lo usan `img/favicon.svg`, el ícono embebido de `index.html` y de
  `libro/`, la viñeta y el sello de `marco.py` y el timbre de `exlibris.py`. Si cambia el dibujo:
  `python herramientas/logo.py`, reemplazar el data URI en las páginas, `exlibris.py` y
  `portadas.py --todos --epub`.
- `herramientas/agregar_libro.py libros/<archivo>.epub [--forzar] [--estaticos]`: arma o rearma un
  libro en una llamada: `sin_gutenberg.py`, `portadas.py <imagen> --epub`, `exlibris.py`,
  `credito_portada.py`, `epub_a_pdf.py` y `revisar_libros.py`. Salta cada paso que el libro ya
  tiene (rearmar uno publicado no cambia ningún archivo), se detiene en el primer error mostrando
  solo ese y escribe una línea por libro. `--forzar` corre todos los pasos; `--estaticos` suma
  `gen_estaticos.js`. Necesita la ficha en `datos.js` y el cuadro en `img/cuadros/`. No incluye
  `md_a_epub.py`, la ficha ni `sesion.py publicar`.
- `herramientas/exlibris.py libros/<archivo>.epub`: todo libro de `libros/` lleva como segunda
  página, después de la portada, el exlibris de Fénix (un timbre estampado sobre papel,
  `img/exlibris-es.jpg` o `-en.jpg` según `dc:language`). Es idempotente; después se rehace el PDF.
- `herramientas/credito_portada.py libros/<archivo>.epub`: el crédito de la portada (de
  `imagen.credito` de la ficha) al pie de la portadilla, o en una página propia después del ex
  libris si el EPUB no tiene portadilla nuestra, y como `dc:contributor` (rol `cov`) en el OPF.
  Va después de `exlibris.py` y antes de `epub_a_pdf.py`; es idempotente. `revisar_libros.py` no
  deja publicar un libro con crédito en su ficha que no lo traiga en el EPUB y en el PDF.
- `herramientas/portadas.py`: cada libro lleva un cuadro de dominio público relacionado con su
  tema. No tiene que venir de Commons (él, 22-dic-2026): `imagen.url` es la página de origen de la
  imagen, sea un museo con acceso abierto (Met, NGA, Rijksmuseum, Paris Musées), Gutenberg o una
  biblioteca, siempre que el paquete traiga `cuadro.jpg` y el crédito. Commons se exige solo si
  falta `cuadro.jpg`, porque es de donde `recibir_entrega.py` lo baja (con reintentos ante el 429).
  `revisar_entrega.py` rechaza la obra fechada hace menos de 70 años según el crédito (el primer
  año suelto; los números de inventario no cuentan), avisa si el crédito no trae año y rechaza
  una «cubierta tipográfica»: el cuadro va sin texto, porque la portada le pone el título encima.
  El cuadro va guardado sin marco en `img/cuadros/<nombre>.jpg` (2:3, de ahí se
  regenera todo). Sobre él arma la portada con el marco Fénix (`herramientas/marco.py`): códice
  para Lectura espiritual (vino; azul en los que eran de la antigua categoría Oración), enredadera para lo demás. La deja en
  `img/portadas/<nombre>.jpg` y, con `--epub`, dentro del EPUB, y rehace el PDF. `--todos`
  regenera el catálogo entero. Una versión en otro idioma lleva su propia `imagen` (el título
  va impreso). El sitio muestra la portada con marco en tarjetas y ficha, y el cuadro solo en
  miniaturas y fondos. La portada oficial (URL externa) se deja como está. El crédito va en
  `imagen` de la ficha. Las obras de Project Gutenberg se alojan en `libros/` con esa portada.
- `herramientas/sin_gutenberg.py libros/<archivo>.epub`: a un EPUB de Gutenberg le quita el
  encabezado, la licencia y toda mención a la marca (títulos, metadatos, índice), y agrega al
  final un colofón con los voluntarios que lo transcribieron. Su licencia lo permite: sin sus
  referencias queda un texto de dominio público (desde el 2-nov-2026; antes se dejaban
  intactos). Va primero, antes de `portadas.py`; `recibir_entrega.py` lo corre solo en la vía A
  y `revisar_libros.py` no deja publicar un EPUB o PDF con restos. Citar Gutenberg como fuente
  en la nota de una traducción propia sí se puede: «resto» es solo lo que define `RESTO` en
  `sin_gutenberg.py` (la usan también `agregar_libro.py` y `revisar_libros.py`), y un EPUB sin
  restos no se reescribe, así que `agregar_libro.py --forzar` respeta la fuente, la licencia y el
  identificador de una traducción propia. `revisar_libros.py` rechaza una traducción propia sin
  `dc:source` o con licencia «Dominio público» (le pasó a Fauntleroy, 3-nov-2026).
- App instalable (PWA): `manifest.webmanifest`, íconos `img/icono-*.png` (salen de
  `herramientas/logo.py`) y `sw.js`. El bloque `PWA` del `<head>` de `index.html` lo copia
  `gen_estaticos.js` en cada ficha, y el mismo script renueva `VERSION` de `sw.js` cuando cambian
  `index.html` o `datos.js`. El service worker pide primero a la red (páginas y datos) y guarda lo
  visitado para leerlo sin señal; no guarda `libros/`. El pie ofrece «Instalar como app» en
  Android y Chrome, y en el iPhone explica Compartir › Agregar a inicio.
- Lector (`lector/`, botón «Leer aquí» de cada ficha con EPUB): lee EPUB en el navegador **sin
  conexión** (regla dura: nada de leer depende de la red). Sin dependencias externas: `fflate` y la
  letra van en `lector/vendor/` y `lector/fuentes/`, y `sw.js` guarda todo `lector/` al instalarse.
  Los libros, la posición, los marcadores y las notas viven en IndexedDB del dispositivo, anclados
  por texto (no por CFI), así que al llegar una versión corregida siguen en su lugar.
  Se lee por páginas, como ReadEra (21-nov-2026): cada capítulo va en columnas del ancho de la pantalla
  (dos, como libro abierto, en pantalla ancha y apaisada); tocar el borde derecho o izquierdo, deslizar,
  las flechas o la rueda pasan la página, y el centro muestra u oculta la barra y los controles (capítulo,
  deslizador, página y % del libro). Sin scroll ni botones fijos; al pie, «12 de 30 · quedan 18». La
  posición es el primer carácter de la página (su texto y lo que lo antecede): al cambiar la letra o girar
  el teléfono se repagina y se vuelve a la página donde quedó ese texto. En el celular, pantalla completa
  (se apaga en Letra y colores) y la pantalla no se apaga mientras se pasan páginas (diez minutos sin
  tocar, sí). `lector/manifest.webmanifest` lo deja instalable aparte como «Lector Fénix», a pantalla
  completa; si el navegador no promete guardar los libros (`storage.persist`), la biblioteca sugiere
  instalarlo. `sw.js` sirve `lector/` (menos `catalogo.json`) siempre desde lo guardado, sin esperar la red.
  `gen_estaticos.js` arma `lector/catalogo.json` con la huella SHA-256 de cada EPUB: si cambia, el
  lector baja la versión nueva solo, sin duplicar el libro; un EPUB agregado a mano con el mismo
  `dc:identifier` (o título y autor) también reemplaza al anterior. Las ediciones bilingües
  (`p.orig`, de `bilingue.py`) se ven lado a lado en pantalla ancha e intercaladas en el celular.
  Las correcciones que marca el lector llegan al Apps Script de `herramientas/comentarios_gs/`, que las
  guarda en la pestaña «correcciones» de la hoja «Fénix - comentarios» (sin conexión quedan en cola), y se leen con `python herramientas/lector.py
  correcciones`, que ubica el texto en el EPUB y en `editorial/<id>/`. Nube opcional en Google
  Drive (carpeta «Fénix - Lector», permiso `drive.file`): se activa con `GOOGLE_CLIENTE` al comienzo
  de `lector/lector.js` y se lee con `python herramientas/lector.py nube`. `revisar_diseno.py`
  comprueba que un libro agregado abre sin conexión y en frío, y prueba las páginas en 390x844 y 360x740
  con pantalla táctil (toques, deslizar, controles, letra grande, teléfono girado, cambio de capítulo).
- App de Android del lector (`app/`, 21-nov-2026), por descarga directa, sin Play Store: Capacitor
  envuelve `lector/` dentro del APK (`app/preparar.js` lo copia a `app/www`), así abre sin red desde la
  primera vez, y los libros quedan en el IndexedDB de la propia app, que Android no borra para hacer
  espacio. El mismo `lector.js` se da cuenta de que corre en la app (`window.Capacitor`): pide catálogo
  y libros a `https://talcaldeg.github.io/fenix/`, no registra el service worker y usa el plugin propio
  `LectorFenix` (`app/android/.../LectorFenix.java` y `MainActivity.java`) para lo que la web no tiene:
  «Abrir con Lector Fénix» desde WhatsApp y Archivos (intent VIEW o SEND de `application/epub+zip`; el
  EPUB pasa por la caché de la app y entra a la biblioteca como uno agregado a mano), los botones de
  volumen para pasar página (solo con un libro abierto) y la pantalla completa de Android. Los libros se
  siguen actualizando con `lector/catalogo.json`.
  GitHub Actions (`.github/workflows/apk.yml`) compila los cambios de `app/` y `lector/` en `main`,
  salvo los del catálogo por sí solo. Publica cada versión como `lector-v<n>` tras comprobar la firma
  y probar la lectura, la actualización y la recuperación sin red en un emulador Android 14.
  El botón «Descargar app para Android» sigue ofreciendo el APK para la primera instalación.
  Para las siguientes, `app/preparar.js` identifica la base Android por sus fuentes, recursos y
  dependencias. Si coincide, la app descarga en segundo plano los archivos web de ese mismo Release,
  firmados por `app/FirmarLector.java`. Comprueba el certificado del APK, la versión y la compatibilidad
  antes de extraerlos. Si se agrega un archivo a `lector/`, incluirlo también en `PaqueteLector.ARCHIVOS`.
  Los cambios se aplican al iniciar la app o con «Aplicar ahora» en la biblioteca. Si el lector nuevo
  no llega a mostrar la biblioteca, se recupera la última copia que funcionó. Se mantiene el origen
  local de la WebView para conservar los datos. Si cambia la base Android, la app ofrece descargar
  el APK desde el navegador para instalarlo encima del anterior.
  **Llave de firma (regla dura)**: si se pierde, el APK instalado ya no se puede actualizar. Vive como
  secreto de GitHub (`LLAVE_APK_P12`, `LLAVE_APK_CLAVE`) y, de respaldo, cifrada con DPAPI fuera de git
  en `Desktop\Personal\Claude\fenix_llaves\lector-apk.dpapi`; `python herramientas/llave_apk.py
  subir|restaurar <carpeta>|ver`. Nunca se crea otra. Íconos y pantalla de inicio: `python app/iconos.py`
  (desde `img/icono-maskable-512.png`).
- Leídos y favoritos de cada visitante quedan en su navegador (`localStorage`).
  No hay puntuación de estrellas, ni de Fénix ni del visitante: solo la valoración moral de Delibris.
- Cada ficha lleva al menos tres `citas` reales y verificadas: las más célebres, las más
  profundas o las que enseñan algo. «Por qué leerlo» (`porque`) toma ideas de la reseña de
  Delibris, en palabras propias.
- Valoración moral: `delibris` de cada ficha, leída en la página del libro en delibris.org
  (`valor` 1 a 6, 6 = «Sin inconvenientes», y `genero` Literatura o Pensamiento, que fija el
  texto del nivel en `ESCALA_DELIBRIS` de `index.html`). `null` si el libro no está en Delibris.
  `herramientas/revisar_delibris.js` cruza cada ficha con el índice de Delibris (título sin
  subtítulo ni artículo y algún nombre del autor en común) y `gen_estaticos.js` no publica si
  una ficha quedó en `null` estando en el índice o con otro valor; `--arreglar` lo escribe en
  `datos.js`. Un falso cruce se declara en `FENIX.sinDelibris` (`{ id, porque }`).
  La biblioteca se ve en modo lista con esa valoración en cada fila.
- Índice de Delibris: delibris.org no permite consultarse desde otro sitio, así que
  `herramientas/delibris_indice.py` recorre su buscador por género (respetando su pausa de 10 s;
  el recorrido entero tarda unas 13 horas) y deja `delibris/<clave>.json`. Es incremental:
  guarda cada página en `herramientas/.cache_delibris/` (fuera de git) y sigue donde quedó. Para
  sumar las reseñas nuevas: `--refrescar 3`. El índice permite comprobar las valoraciones
  bibliográficas de las fichas antes de publicar.
- Citas (`#citas`): todas las `citas` de las fichas en el idioma de la página (las de un libro
  en otro idioma no se muestran), con buscador y categoría; cada una lleva a la ficha de su libro.
  La portada muestra una «Cita del día» que cambia a medianoche y recorre todas antes de repetir.
  No hay que tocar nada para sumarlas: basta con las `citas` de `datos.js`.
- Ficha del libro: «Compartir» abre el menú del sistema en el celular y en el computador copia el
  enlace a la página estática del libro (`libro/<id>/` o `libro/<id>/<idioma>/`, con vista previa);
  «Solicitar una corrección» abre el formulario de errores con ese libro ya elegido.
- Formularios (salvar un libro, error, contacto, editor, encuadernador): Apps Script propio
  (`herramientas/formularios_gs/`, `desplegar.py`), que manda cada envío a talcaldeg@gmail.com; URL en
  `FENIX.contacto.formularios`. Los enlaces de donación van en `FENIX.contacto.donarChile` (Mercado Pago), `donarMensual` (plan mensual de Mercado Pago) y `FENIX.contacto.donar` (Ko-fi).
- Comentarios de lectores (28-nov-2026): se publican al tiro y la revisión de ofensivos es posterior. La
  ficha (index.html) y la página del libro traen un formulario sin inicio de sesión (nombre opcional; vacío
  dice «Anónimo») que envía al Apps Script de `herramientas/comentarios_gs/` (URL en
  `FENIX.contacto.comentarios`); este agrega la fila (fecha, id_fenix, nombre, texto, idioma) a la Google
  Sheet «Fénix - comentarios» de talcaldeg@gmail.com, con honeypot, largo máximo y un tope de 40 envíos cada
  10 minutos, y devuelve el comentario, que aparece arriba al tiro. La lista se pide a la misma URL
  (`?id=<id>`) sin frenar la carga: en la ficha al abrirla y en la página estática al acercarse a
  `#comentarios`. Revisar: `python herramientas/comentarios.py revisar [--dias N]` y `borrar <fila>`; lo
  borrado deja de verse en a lo más un minuto, sin regenerar ni publicar el sitio. Cambiar el backend: editar
  `Codigo.gs` y correr `python herramientas/comentarios_gs/desplegar.py` (versión nueva, misma URL; usa el
  token de `Drive\drive_cuentas.py personal`). `revisar_diseno.py` intercepta el Apps Script y prueba lista,
  carga diferida y envío en ambas vistas.
- Donar es página aparte, `dona/` y `dona/en/` (la arma `gen_estaticos.js`; `#dona` lleva ahí), para
  que al compartirla por WhatsApp salga su imagen (`img/compartir-dona*.jpg`, de
  `imagen_compartir.py --dona`) y no la de la portada. Sus textos van en `DONA_TX`.
- La app del lector tiene página propia, `descargar/` y `descargar/en/` (`paginaApp` y `APP_TX` en `gen_estaticos.js`;
  `#app` lleva ahí): muestra primero lo del aparato que la abre (Android, el APK; iPhone, «Agregar a inicio»;
  computador, código QR). Se llega desde el menú, la portada y el pie de todas las páginas. Imagen para compartir y QR:
  `imagen_compartir.py --app`. No va en `app/`, que es el código del APK. Lo exige `revisar_app` en `revisar_diseno.py`.
- Encuadernar se comparte por la puerta `encuadernar/` (y `encuadernar/en/`): página mínima con su
  imagen (`imagen_compartir.py --encuadernar`) que lleva a `#encuadernadores`; la sección tiene un
  botón Compartir que entrega esa puerta. Regla: toda sección que se quiera compartir con vista
  previa propia necesita una URL sin `#`.

Citas y oraciones se cotejan con el texto del libro antes de publicarse; lo teológico pasa por
la skill `auditar-teologia`.
