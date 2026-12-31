# Guía de traducción - Editorial de Proyecto Fénix

Se traducen al español dos clásicos de dominio público para una biblioteca gratuita:
*Historia de un alma* (santa Teresa de Lisieux, desde el francés de la edición de 1912) y las
*Confesiones* (san Agustín, desde el latín, cotejando con la traducción inglesa de E. B. Pusey).
La traducción es propia de Fénix: no se copia ninguna traducción española existente.

## Fidelidad

- Traducción **completa**: cada oración del original tiene su traducción. No se resume, no se
  omite, no se añade, no se explica. Un párrafo del original es un párrafo de la traducción.
- Se traduce del original (francés o latín). En las *Confesiones*, Pusey sirve solo para
  resolver dudas de sentido; no se calcan sus arcaísmos ni su sintaxis.
- Citas bíblicas: se traducen desde el texto que trae el original (la Vulgata o la versión
  latina que cita Agustín; el francés que cita Teresa). Nunca se copia una Biblia moderna.

## Registro

- Español culto actual, neutro, que se lea bien en Chile y en toda Latinoamérica. Ni arcaizante
  ni coloquial; sin voseo; plural de segunda persona: «ustedes».
- Teresa escribe a su Madre priora: «usted», «Madre mía», «Madre querida». Habla a Jesús y a Dios
  de «tú». Conserve su voz: frescura, diminutivos donde ella los usa, exclamaciones.
- Agustín habla a Dios de «tú» todo el libro. Prosa de oración: ritmo, paralelismos, preguntas
  retóricas; respételos, pero que la frase castellana sea natural.

## Pronombres que se refieren a Dios: el uso de opusdei.org (norma de Fénix desde el 20-oct-2026)

Con mayúscula solo los tónicos Él, Tú y Ti. En minúscula los posesivos (su, sus, tu, tus, suyo),
los átonos (le, lo, te), los enclíticos (alabarte, buscarlo), contigo y sí mismo. Ejemplos:
«nos hiciste para Ti», «tu misericordia», «Él me llamó», «lo que le agrada». Con mayúscula
también los sacramentos (Bautismo, Comunión), la Cruz, el Corazón, el Cuerpo y la Sangre del
Señor y el Cielo; dentro de los versículos de la Escritura esos sustantivos van en minúscula.
Para la Virgen y los santos, minúscula. Los libros publicados antes de esa fecha pueden traer
la regla vieja (Su, Le): no se copia de ellos.

## Ortografía y puntuación (obligatorias)

- Ortografía de la RAE actual: «solo» y los demostrativos sin tilde; «guion»; tildes y ñ siempre.
- **La raya (—) sigue al original** (él, *Al faro*, 13-dic-2026: «para los libros, lo más importante
  es la fidelidad al original»). Donde el autor pone raya, en un inciso, un remate o un diálogo, la
  traducción pone raya, con la ortografía de la RAE: «la casa —pensó— estaba vacía», raya de cierre
  aunque siga un punto («—pensó—.»). No se cambia por comas, paréntesis ni puntos suspensivos, ni se
  agregan rayas que el original no trae. Esto manda sobre lo que digan las secciones de libros
  anteriores («rayas → comas»). La regla «nunca raya» es solo para correos y mensajes de Tomás.
  Nunca semirraya (–). Citas con comillas angulares «...»; dentro de ellas, “...”. Diálogos con la
  marca del original: comillas si las trae (inglés), raya si la trae (castellano, ruso, francés).
  El guion corto (-) solo en palabras compuestas y rangos (Ex 33, 18-19).
- Después de dos puntos, minúscula si sigue en la misma línea.
- Signos de apertura ¿ ¡ siempre.
- Referencias bíblicas al estilo castellano: Mc 3, 13; Ex 33, 18-19; Rm 9, 15-16; Sal 88, 2.

## Formato de salida (Markdown, UTF-8)

- Cursiva del original (`_texto_` en Gutenberg, o lo que el original destaca): `*texto*`.
- **Historia de un alma**: el encabezado «CHAPITRE IER» pasa a `## Capítulo I`; la línea de
  sumario que le sigue (temas separados por «--») va como un párrafo en cursiva, con los temas
  separados por punto: `*La muerte de su madre. Los Buissonnets. Amor paterno.*`. «Acte
  d'offrande...» pasa a `## Acto de ofrenda de mí misma como víctima de holocausto al Amor
  misericordioso de Dios` (o la traducción literal de su título completo).
- Llamadas de nota `[8]` → `[^8]`, en el mismo lugar. El bloque «---- NOTAS ----» se traduce al
  final del archivo como `[^8]: texto de la nota.`; las referencias bíblicas de las notas se pasan
  al estilo castellano («Marci, III, 13» → «Mc 3, 13»).
- **Confesiones**: «AUGUSTINI CONFESSIONUM LIBER PRIMUS» → `## Libro primero` (segundo, tercero...
  decimotercero). Cada marcador de párrafo (líneas como `1.1.1`, libro.capítulo.párrafo) se
  conserva tal cual en su propia línea, sin cambio: sirve para cotejar y para armar el libro.
- Ilustraciones u otros restos de Gutenberg (`[Illustration]`, números de página): se omiten.
- El archivo contiene solo la traducción. Ningún comentario del traductor dentro.

## Errores ya reportados (no repetir en ningún libro)

Cada error que un lector o Tomás reporta en un libro publicado se agrega acá, con el libro de
origen, para que no se repita en los siguientes. El revisor (`REVISION.md`) los comprueba uno por
uno.

1. **Comas que el original no lleva** (Bernadot, cap. I). No se encadenan incisos con comas si el
   original no las pone: «au communiant détaché des créatures et de soi-même qui se livre sans
   réserve» no es «al que comulga, desprendido de las criaturas y de sí mismo, que se entrega sin
   reserva,», sino «al que comulga desprendido de las criaturas y de sí mismo y que se entrega sin
   reserva,».
2. **Citas sin fuente** (Bernadot). Una oración o cita firmada solo con el autor («M. Olier»,
   «Santa Gertrudis») o una nota del autor que dice solo el nombre («Bossuet.») lleva nota al pie
   «N. del E.» con la obra exacta y su ubicación, verificada en un texto de esa obra. Vale para
   toda cita, también la que va entre comillas dentro del párrafo con solo «dice san X» (Bernadot
   dejó 33 así; reporte de Tomás del 24-oct). Una conversación seguida (un diálogo, una anécdota)
   lleva una sola nota al final. Si Bernadot parafrasea, «cf.»; si no se halla, no se inventa: la
   nota dice «el autor no indica la obra y no se ha podido ubicar en los textos consultados».
   Antes de dar un libro por listo, ninguna cita «...» ni bloque `> ` queda sin nota.
3. **Subtítulos que vienen como párrafo** (Bernadot, cap. I). La fuente digital a veces trae un
   subtítulo como párrafo corto («Jésus est en nous comme homme.» / «Jésus vient en nous comme
   Dieu.»). Todo párrafo de una línea se revisa: si anuncia la parte que sigue, va como
   encabezado del nivel que le toca, sin punto final.
4. **Calcos de giros** (Bernadot, cap. II). Un giro francés no se traduce palabra por palabra si
   en castellano no existe: «dans son dedans le plus intime» → «en su interior más íntimo», no
   «en su dentro más íntimo».
5. **Términos técnicos sin explicar** (Bernadot, cap. II). Un término de teología que el lector
   común no conoce (circuminsesión, espiración, apropiación, misiones invisibles) se define en una
   «N. del E.» en su primera aparición en el texto, con el Catecismo.
6. **Notas del editor categóricas** (Bernadot, nota 20 del cap. II). La «N. del E.» explica qué
   quiere decir el autor y lo apoya en el Catecismo; no lo corrige ni zanja («es lenguaje
   oratorio»). Si una lectura puede confundir, se dice cuál es la buena sin desautorizarlo.
7. **Saltos de párrafo de la fuente** (Bernadot, cap. II). Si una cita completa la oración
   anterior («Y con san Juan:»), va en el mismo párrafo aunque la fuente digital la corte.
8. **Cursiva en las notas al pie** (Bernadot, nota 23 del cap. II). Un lector de Android que
   muestra las notas al pie de cada página borraba el texto en cursiva («San Agustín, .»).
   `md_a_epub.py` ya saca la cursiva de las notas; no hace falta evitarla en el Markdown.
9. **Firma de la cita como párrafo suelto** (Bernadot, cap. III, «Sal 118» y «Beata Ángela de
   Foligno»). Una oración, salmo o texto ajeno que el autor transcribe entero va como cita en
   bloque (cada línea con `> `, una línea `>` sola entre párrafos, sin comillas), y su firma
   (autor, salmo, obra) no queda como párrafo aparte: va como nota al pie al final de la cita,
   antes del punto final. Si ya tenía «N. del E.» con la obra, la nota queda «Firma. N. del E.:
   obra».
10. **Autor castellano retraducido** (Bernadot, santa Teresa y san Juan de la Cruz; reporte de
    Tomás del 24-oct). Si el autor citado escribió en castellano, la cita no se traduce del
    francés del libro: se pone su texto original, copiado del texto de esa obra (Cántico y Llama
    en su segunda redacción), sin cambiarle palabras ni orden. Si el inciso «dice san X» rompería
    la frase original, va fuera de las comillas («San Juan de la Cruz añade que «...»»). Una
    palabra de época que hoy no se entiende («una higa») se aclara en la misma nota.
11. **Fuente dada por buena sin buscar en cartas y sermones** (Bernadot, san Francisco de Sales;
    reporte de Tomás del 28-oct). Antes de escribir que una cita no se ubicó, se busca también en
    las cartas, sermones y opúsculos del autor, no solo en sus tratados: la frase de los ángeles
    que envidiarían los sufrimientos estaba en una carta de 1620 (Obras de Annecy, t. XIX). Lo que
    diga un buscador o una IA sobre la obra («Tratado, libro V») no vale sin el texto de esa obra.
12. **Firma repetida** (Bernadot, «(Faber.)»; reporte del 28-oct). Si la nota al pie ya da el
    autor de la cita, la firma entre paréntesis que el autor dejó tras las comillas se quita del
    texto.
13. **Nota sin hallazgo dicha como certeza** (Bernadot, nota 107; reporte del 28-oct). Lo que no
    se encontró se dice así: «no la hemos hallado con estas palabras en los escritos de X», nunca
    «no está» o «no existe».
14. **Nota doctrinal de más** (Bernadot, nota 57 sobre el abandono de Cristo; él la sacó el
    28-oct). Una «N. del E.» que aclara doctrina no se pone si el pasaje cita la Escritura o a un
    Padre y se entiende en su contexto; las que se agreguen se le muestran antes de publicar.
15. **Palabras poco conocidas** (De Jaegher, cap. I, «opúsculos» y «abstruso»; reporte del
    28-oct). Si el original usa un cultismo y hay una palabra común que dice lo mismo, va la
    común: «opúsculos» → «obras breves», «abstruso» → «complicado». Ni diminutivo que suene
    menor («librito», rechazado) ni palabra con carga peyorativa («panfleto» es propaganda o
    libelo; «folleto», unas pocas hojas). Los términos de teología no entran acá (error 5).
16. **Alusión sin nota** (De Jaegher, cap. I, «como santa Catalina de Siena, retirarnos dentro de
    nosotros mismos»; reporte del 29-oct). Lo que el autor atribuye a un santo o a un autor sin
    comillas (un episodio, una enseñanza, «como san X», «según X») también lleva nota «cf.» con la
    obra y el lugar donde consta, verificados en su texto: aquí, Raimundo de Capua, *Legenda
    maior*, I, 4. Antes de dar un libro por listo, se buscan los nombres propios de santos y
    autores en el cuerpo, no solo las comillas.
17. **Libertades de una traducción ajena** (*Mujercitas*, Albanella 1943, «trabajamos como unas
    negras» donde Alcott dice "we work hard enough"; reporte del 9-nov). Una traducción antigua
    de otro traductor no se publica tal cual: se coteja entera contra el original (`bilingue.py`
    y sus `_pares.tsv`) y se corrige lo que agregó, quitó, censuró o cambió de sentido, con las
    palabras de la traducción en todo lo demás. Lo que dice el autor se deja, aunque hoy suene
    mal; lo que puso el traductor, no. La nota de la edición dice cuántos pasajes se corrigieron
    y contra qué edición del original.
18. **«Esta palabra» por un dicho entero** (Marmion, prefacio, «según esta palabra del apóstol
    san Pablo: *Et consummatus...*»; reporte del 14-nov). El francés *parole* (*cette parole de
    saint Paul*) y el inglés *word* designan una frase completa; en castellano va en plural:
    «estas palabras de san Pablo», «según las palabras de santo Tomás», «Meditemos estas
    palabras». El singular queda solo para un vocablo («esta palabra "odio"»), para la Palabra de
    Dios o el Verbo, para una orden («a la palabra de Cristo, las tinajas...») y dentro de una
    cita bíblica ya traducida («Esta palabra es dura»).
19. **Nota del editor en el pasaje equivocado** (Marmion, nota sobre «de hecho o de deseo»
    puesta en la conferencia I, 1, cuando la frase está en la de la Iglesia; reporte del
    19-nov). La nota que comenta una expresión o frase va en el párrafo que la contiene: al
    insertar las notas aprobadas, se busca lo que la nota cita entre comillas junto a su llamada.
20. **Cita bíblica con la paráfrasis del autor** (Marmion, Jn 14,8-9: «Oh Maestro, muéstranos al
    Padre, y no te pediremos nada más»; reporte del 20-nov). Todo pasaje bíblico entre comillas,
    en el cuerpo o en las notas, va con la redacción de la Biblia de Navarra
    (ewtn.com/es/biblia/{id}-{libro}/{cap}), aunque el autor use otra versión o parafrasee: él
    prefiere la exactitud de Navarra a la fidelidad al autor. Con «ustedes» y la mayúscula de
    Dios de Fénix; ajustada solo donde la Vulgata que el autor cita diga otra cosa. Vale también
    para los resúmenes de capítulo que repiten la cita. Reemplaza la regla vieja «se traducen
    del inglés que trae el libro».
21. **«No... sino si» por «ne... que si»** (Marmion, «no seremos coherederos de Cristo sino si
    somos sus hermanos»; reporte del 20-nov). El francés *ne... que si* (y el inglés *only if*) es
    «solo... si»: «solo seremos coherederos de Cristo si somos sus hermanos». «No..., sino si»
    queda solo cuando contrapone dos preguntas («la cuestión no es si..., sino si...»).
22. **Negación expletiva en la exclamación** (Marmion, «¡Qué confianza no debemos tener en un
    Pontífice así!»; reporte del 23-nov). El francés *Quelle confiance ne devons-nous pas avoir!*
    lleva un *ne... pas* que en castellano sobra: «¡Qué confianza debemos tener...!», «¡Qué
    gracias aporta...!». Al revisar, se buscan las exclamaciones «¡Qué/Cuánto... no...!» y se
    quita el «no» si no niega nada.
23. **Escena del Evangelio aludida sin nota** (Marmion, «se postra ante sus discípulos para
    lavarles los pies»; reporte del 23-nov). Como el error 16, pero con la Escritura: una escena o
    un hecho bíblico contado sin comillas (el lavatorio, la samaritana, la oveja perdida) lleva
    nota «Cf.» con el lugar (Jn 13, 4-15).
24. **Latín sin traducir junto a una nota que solo da la referencia** (Marmion, san Agustín, *Sive
    parum, sive multum...*; reporte del 23-nov). Si el latín ya tiene nota con la fuente («Jn 15,
    5.»), la traducción se suma en esa misma nota («Jn 15, 5. N. del E.: «Sin mí no pueden hacer
    nada».»); que la llamada exista no quiere decir que el pasaje esté traducido. Al revisar, se
    recorren todas las cursivas latinas del cuerpo, no solo las que no tienen llamada.
25. **URL en las notas** (P. Sada, *Hacer sitio a Jesús*, nota 4: «Miguel de Cervantes, [La
    gitanilla](https://es.wikisource.org/...)»; reporte del 2-dic). Ningún libro lleva URL: ni
    en las notas, ni en la nota de la edición, ni como enlace `[texto](url)` en el fuente, que
    `md_a_epub.py` no convierte y queda crudo. La nota da autor, obra y lugar («Miguel de
    Cervantes, *La gitanilla*, en *Novelas ejemplares*»); dónde se verificó va al informe de
    revisión, no al libro. `revisar_libros.py` rechaza el EPUB o PDF con «](http».
26. **Parte de otra mano sin aviso** (*Historia de un alma*, cap. XII, escrito por el Carmelo de
    Lisieux; reporte del 3-dic). Todo capítulo, epílogo o continuación que no escribió el autor
    lleva al comienzo una nota «N. del E.:» que diga quién lo escribió y cuándo; que lo diga la
    nota de la edición no basta, porque el lector entra por el capítulo.
27. **Prosa propia coloquial o vaga** (*Otro Cristo*, prólogo y cap. 2; reporte del 3-dic). Lo
    que escribe Fénix (prólogo, hilo entre citas, notas) va en registro formal: sin coloquialismos
    («no la despidamos» → «no la rechacemos»), sin impersonales que esconden al sujeto («así se
    le pidió» → quién lo pidió) y con los términos del Catecismo («pecado mortal»).
28. **Referencia cultural o geográfica ajena sin explicar** (Nagai, «como el humo del
    Sakurajima»; el radio como tratamiento; P. Sada, «un nacimiento de Pedro Berruguete»; reporte
    del 10-dic). Un lugar, obra, artista, objeto o costumbre que un lector chileno no reconoce
    lleva nota «N. del E.:» breve en su primera aparición. Un poema intercalado en la prosa
    (tanka, copla) lleva nota que diga qué es y, si es oscuro, qué dice.
29. **Persona nombrada por primera vez sin presentarla** (Nagai, «su hermana Sasano», muerta
    antes del libro; reporte del 10-dic). Si el original la da por conocida, la traducción suma lo
    mínimo para situarla («su hermana menor», «como su hermanita muerta»), cotejado en el original.
30. **Calco o palabra rara que oscurece la frase** («maquina usurpar», «da grima», «la risa tras
    la risa», «deja a veces que desear», «egotismo»; reporte del 9 y 10-dic). Se dice como se
    diría hoy en Chile («pretende ocupar», «da escalofríos», «de tanto reír», «no siempre aprecian
    como merecen», «hablar de uno mismo»); un antecedente ambiguo («Aquel de quien procedía... en
    ella») se nombra.
31. **Forma de época que hoy no se reconoce** (santa Teresa, *Castillo interior*: «contina»,
    «disbarate», «espiriencia», «Pareceros ha», «ansí a bulto»; reporte del 9-dic). En un autor que
    escribió en castellano se conserva la forma, pero lleva «N. del E.:» con la de hoy en su primera
    aparición en el libro; un sustantivo común usado como imagen («castillo») va en minúscula en
    todo el libro, no a veces con mayúscula.
32. **Correos en el libro** («by David Price, email ccx074@pglaf.org», «R. W. Jones
    <rwj@freeshell.org>»; 21 libros de Gutenberg y LibriVox, 12-dic-2026). Ningún libro lleva
    direcciones de correo, tampoco del transcriptor: se deja su nombre y se quita el correo.
    `sin_gutenberg.py` los saca y `revisar_libros.py` rechaza el EPUB o PDF que traiga uno.
33. **Subtítulo sin negrita** (*Ir con Jesús*, «Una oportunidad más»; reporte del 23-dic-2026). Los
    subtítulos dentro de un capítulo (`### ` y `#### `) van en negrita, en el EPUB, el PDF y el Word:
    en redonda y del tamaño del texto se confunden con él. Lo pone `md_a_epub.py` y
    `revisar_libros.py` rechaza el EPUB propio que no lo traiga.
34. **Doble posesivo y «se lo he dicho»** (De Jaegher, «su vida de Él», «poner a su Jesús»;
    Marmion, «Se lo he dicho, la acción...»; reporte del 19 y 23-dic). El francés «sa vie à lui»
    no se calca: «su propia vida» o «la vida de Él», según quede claro de quién es. «Son Jésus»
    en tercera persona es «Jesús» («mi Jesús» se conserva cuando habla el alma). «Je vous l'ai
    dit» dicho a los oyentes es «como les he dicho», nunca «se lo he dicho» ni «se los he dicho».
35. **Paráfrasis tan breve que pierde la idea** (P. Sada, «un clavo para cada potencia del alma»
    sin decir que se trata de crucificarlas; reporte del 20-dic). Al resumir una cita del audio se
    conserva lo que la hace entendible, cotejado con la transcripción.
36. **Restos de la conversión** (auditoría de los 2.687 libros, 24-dic-2026): espacio antes de coma
    o punto, palabra pegada («Josédesden»), repetida o partida por un guion de fin de línea,
    «####», «Eacute;» o «[Ilustración]» a la vista. Se buscan en el EPUB armado, no solo en el
    fuente. `revisar_libros.py` rechaza los tres últimos y toda página de XML mal formado.
37. **«él» con tilde que no es Dios ni pronombre** (*Flos sanctorum*: «él infierno», «él mismo
    Espíritu Santo»): al poner la mayúscula de Dios se mira antes si es el artículo «el».
38. **Coma donde va punto y signo doble** («Pedro Sánchez», 53 casos; «un alfiler., Me has dicho»;
    *Fábulas* de Samaniego, «La dijo:, Doña Hormiga»): coma seguida de mayúscula que no es nombre
    propio ni comienzo de verso es punto; «.,» y «:,» pierden la coma.
39. **Las mayúsculas de Dios no se imponen a una novela o ensayo escrito en castellano**: rige la
    ortografía del autor («misa» en Galdós). La norma es para obras espirituales y ediciones propias.

40. **Paráfrasis atribuida sin nota** (P. Sada, *Ir con Jesús*, «Benedicto XVI recordaba...», «un relato
    rabínico»; reporte del 25 y 26-dic-2026). Quien es nombrado como fuente lleva nota con la obra,
    aunque no haya comillas. Si no aparece en los documentos del Papa, se busca en sus libros de
    cardenal (*El camino pascual*, *Jesús de Nazaret*) con una frase literal de la transcripción.
41. **Prosa de enlace coloquial sobre lo divino** (*Otro Cristo*: «no flota sobre nosotros», «nada de
    esto nos borra», «el estorbo»; reporte del 26-dic-2026). El hilo entre citas usa el registro de
    las propias citas y los términos del Catecismo, sin imágenes caseras ni frases efectistas; la
    primera frase de un capítulo se entiende sola («Jesús no quiso estar solo» no decía de qué trataba).
42. **Nombre o norma que el lector no puede interpretar** (*Ir con Jesús*: el Desierto de los Leones,
    «Abrán» y «Abrahán», el ayuno «ni siquiera completo»; reporte del 25 y 26-dic-2026). La explicación
    de un nombre dice de dónde viene; un personaje lleva un solo nombre en el libro («Abrahán», salvo
    dentro de una cita bíblica); una norma de la Iglesia lleva nota con el canon.

43. **Hilo que exagera, insinúa o atribuye mal** (*Otro Cristo*, caps. 3 a 5; reporte del 28-dic-2026).
    Un superlativo sobre un santo («quien más lo vivió», dicho de san Pablo) es falso: el primero es
    Cristo, y no se comparan los santos entre sí. Quien habla se nombra («San Pablo lo reconoce de sí
    mismo»), no se insinúa. La vida cristiana no se cuenta desde el esfuerzo, sino desde la gracia que
    alcanza primero y la respuesta que ella sostiene (CEC 2001-2002). Fuera la frase cortante que no se
    entiende sola («Nada nuevo en la Iglesia», «Lo que cuesta no vale por sí solo»). Una expresión
    tomada de un autor («humanidad de añadidura») lleva comillas y nota también en el hilo, y somos
    miembros del Cuerpo, no «de la Cabeza».

44. **Dibujo que no se distingue en el celular** (Nagai, *Dejar a esta niña*, la Virgen del Rosario; él,
    30-dic-2026). Un escaneo chico (menos de ~600 px de ancho), gris o con trama se mira a 390 px en modo
    oscuro antes de publicar. Si la figura no se reconoce: primero un escaneo mejor; si no hay, se limpia el
    papel, se amplía y va a `{width=94%}`, sin redibujar nada. El texto en otro idioma dentro del dibujo se
    traduce en el pie, y `nota.md` dice que la imagen se limpió.
45. **Lo que el lector tiene que adivinar** (P. Sada, *Ir con Jesús*, caps. 2 y 3; reporte del 31-dic-2026): un
    número anunciado sin decir cuáles («estos tres grandes pilares») los nombra ahí mismo; la misma palabra
    dos veces en un párrafo («en serio») se dice de otro modo, salvo anáfora buscada (lo exige `md_a_epub.py` con
    `palabras_repetidas.py`). Repetir no es una falta en español: se deja la anáfora, el paralelismo, la palabra que es
    el tema del párrafo, el diálogo y el término exacto. Se arregla solo la que está cerca y no aporta nada, y con
    pronombre, elipsis o quitando lo que sobra; un sinónimo, solo si dice exactamente lo mismo: el forzado es peor que
    la repetición (él, 31-dic-2026: «algunas repeticiones sí pueden ir»). Una oración del autor que suena a Biblia («Tú eres mi
    riqueza») lleva nota que diga que no es cita y de dónde tiene eco; una palabra de otra lengua con peso histórico
    (*Shoah*), «N. del E.:». «No hemos hallado el punto» no vale para *Camino*: se busca la frase en escriva.org.

## Glosario

Historia de un alma: le bon Dieu → el buen Dios; Jésus → Jesús; ma Mère → Madre mía; la petite
voie → el caminito; petite fleur → florecilla; l'abandon → el abandono; l'Amour miséricordieux →
el Amor misericordioso; holocauste → holocausto; le Carmel → el Carmelo; Sainte Face → Santa Faz;
Mère Agnès de Jésus → Madre Inés de Jesús; Mère Marie de Gonzague → Madre María de Gonzaga; Pauline
→ Paulina; Marie → María; Léonie → Leonia; Céline → Celina; Thérèse → Teresa; Les Buissonnets,
Lisieux, Alençon, Bayeux → sin traducir; Léon XIII → León XIII; Notre-Seigneur → Nuestro Señor;
la Sainte Vierge → la Santísima Virgen; prise d'habit → toma de hábito; profession → profesión;
ascenseur → ascensor; un ciel → un cielo; l'exil → el destierro.

Confesiones: deus → Dios; dominus → Señor; Verbum → el Verbo; gratia → gracia; caritas → caridad;
concupiscentia → concupiscencia; continentia → continencia; Manichaei → maniqueos; Ambrosius →
Ambrosio; Monnica → Mónica; Mediolanium → Milán; Carthago → Cartago; Thagaste → Tagaste; filius
unicus/unigenitus → Hijo único/unigénito; sacramentum → sacramento (o misterio, según el
contexto); fides → fe; animus/anima → alma (mens → mente); memoria → memoria; tempus → tiempo.
Frases célebres, sin parafrasear: «nos hiciste para Ti, y nuestro corazón está inquieto hasta que
descanse en Ti»; «¡Tarde Te amé, Hermosura tan antigua y tan nueva, tarde Te amé!»; «toma y lee».

## Al terminar

Escriba cada tramo en `salida/<mismo nombre>.md`. Relea su salida contra el original una vez:
oraciones faltantes, rayas que no coincidan con las del original, pronombres divinos sin mayúscula, comillas rectas.
Su mensaje final (máx. 10 líneas): tramos hechos, conteo de palabras de cada uno y las dudas de
sentido que quedaron (cita corta del original y cómo la resolvió).

## De la Eucaristía a la Trinidad (Bernadot, desde el francés)

Tratado espiritual del dominico Marie-Vincent Bernadot (1919). Las reglas de arriba (fidelidad,
registro, mayúsculas divinas, ortografía, puntuación) rigen igual; esto es lo propio del libro.

- **Tratamiento.** Bernadot habla a Dios, a Cristo y al Espíritu Santo de «vous», a la francesa:
  en castellano va de «tú», con la regla de mayúsculas de arriba: «Padre santo, inclínate sobre tu
  pequeña criatura». Cristo hablando a sus discípulos (vous plural): «ustedes». Al lector, si lo
  interpela en singular, «tú». La oración de santa Gertrudis a la Trinidad, también de «tú».
- **Encabezados.** `## Avant-propos` → `## Prólogo`; `## I. L'union eucharistique` → `## I. La
  unión eucarística` (y así II, III, IV). `###` y `####` se conservan con su numeración. Una
  línea suelta que hace de título sin `#` («Le mystère du Christ») va como `### El misterio de
  Cristo`. El epígrafe del Prólogo («Je suis la Voie : marchez en Moi...») va en cursiva, un
  verso por párrafo, y «Je sois la Vérité» es errata del original por «Je suis».
- **Notas.** Las llamadas `[^N]` se conservan en su lugar y con su número. El bloque
  «---- NOTES ----» se traduce al final del archivo como `[^N]: texto.` Referencias bíblicas al
  modo castellano, sin cambiar la numeración del original (los salmos van con la numeración de la
  Vulgata que trae Bernadot: «Ps XXXIX, 8» → «Sal 39, 8»): Col 1, 15; Jn 15, 5; 1 Co 12, 13;
  Ef 3, 8; Flp 1, 21; Hb 7, 25; Ct 5, 1; Lm 2, 13 (Thren.); Ne 8, 10 (Nehem.); Si 24, 26.
  «Ibid.» queda «Ibid.». Obras: *Suma teológica*, III, q. 79, a. 1, ad 1; *El diálogo* (santa
  Catalina de Siena); *Comentario a la carta a los Colosenses*; *Sobre la unión con Dios*
  (*De l'union avec Dieu*); *Máximas espirituales* (san Juan de la Cruz); Concilio de Florencia.
- **Citas bíblicas** en cursiva, como las trae él: se traducen de su francés (que sigue la
  Vulgata), no de una Biblia castellana.
- **Glosario.** communion → comunión (el sacramento: la Comunión, con mayúscula solo si el
  original la pone); communier → comulgar (o «entrar en comunión», si no es el sacramento);
  le communiant → el que comulga; la sainte Humanité (de Jésus) → la santa Humanidad; les Trois
  divines Personnes → las tres divinas Personas; la très sainte Trinité → la santísima Trinidad;
  l'adorable Trinité → la adorable Trinidad; le Verbe → el Verbo; l'Esprit-Saint → el Espíritu
  Santo; le Christ Jésus → Cristo Jesús; Notre-Seigneur → Nuestro Señor; le
  Bien-Aimé → el Amado; vie divine / surnaturelle → vida divina / sobrenatural; grâce
  sanctifiante → gracia santificante; demeurer → permanecer; union → unión; vie d'union → vida
  de unión; habitation (de la Trinité) → inhabitación; circumincession → circuminsesión;
  missions divines invisibles → misiones divinas invisibles; fils adoptifs → hijos adoptivos;
  recueillement → recogimiento; désolations de l'âme → desolaciones del alma; actes de désir /
  d'amour → actos de deseo / de amor; les espèces (sacramentelles) → las especies; le
  Saint-Sacrement → el Santísimo Sacramento; la louange de gloire → la alabanza de gloria;
  complaisances → complacencias; l'âme fidèle → el alma fiel; le chef (du corps) → la cabeza;
  les membres → los miembros; mérites → méritos; le Sacré-Cœur → el Sagrado Corazón.
- Términos técnicos sin cambiar de grado: «nature», «personne», «substance», «grâce»,
  «participation», «mérite», «présence réelle» se traducen por su equivalente exacto.

## Hombre vivo (Chesterton, *Manalive*, 1912, desde el inglés)

Original: Project Gutenberg n.º 1718, partido en tramos en
`fenix_fuentes/manalive/tramos/NN_pXcY.txt`; la salida va en `editorial/chesterton-manalive/NN_pXcY.md`
(mismo nombre). Es una novela cómica y filosófica: la prosa de Chesterton vive de la paradoja, la
imagen inesperada y el ritmo; que el chiste y la paradoja funcionen en castellano sin dejar de
ser fieles. Las frases muy largas con incisos se pueden ordenar, nunca recortar.

- Encabezados: el tramo que abre una parte empieza con `## Primera parte. Los enigmas de Innocent Smith`
  (o `## Segunda parte. Las explicaciones de Innocent Smith`) y, en párrafo aparte, el capítulo.
  Capítulos: `## I. Cómo llegó el gran viento a Beacon House`, `## II. El equipaje de un optimista`,
  `## III. La bandera de Beacon`, `## IV. El jardín del dios`, `## V. El bromista alegórico`; segunda
  parte: `## I. El ojo de la muerte, o la acusación de asesinato`, `## II. Los dos coadjutores, o la
  acusación de robo`, `## III. El camino redondo, o la acusación de abandono`, `## IV. Las bodas
  locas, o la acusación de poligamia`, `## V. Cómo se fue el gran viento de Beacon House`. Un tramo
  que es la segunda mitad de un capítulo (sufijo `b`) no lleva encabezado.
- Nombres sin traducir: Innocent Smith, Michael Moon, Arthur Inglewood, Rosamund Hunt, Mary Gray,
  Diana Duke, la señora Duke, el doctor Herbert Warner, Cyrus Pym, Moses Gould, Beacon House,
  Croydon, Highbury, Hampstead y demás lugares. Mr./Mrs./Miss → señor, señora, señorita; Dr. →
  doctor. El «High Court of Beacon» → el Alto Tribunal de Beacon. «curate» (clérigo anglicano) →
  coadjutor. «Man alive!» → «¡Hombre vivo!» (da título al libro: siempre igual).
- Tratamiento: «usted» entre adultos por defecto; «tú» entre amigos de juventud o íntimos
  (Michael y Arthur; Smith con ellos), entre enamorados y esposos, y a niños. Plural: «ustedes».
  Una vez fijado entre dos personajes no cambia, salvo que el original marque el paso a la
  intimidad.
- Cyrus Pym habla un inglés norteamericano pomposo y Moses Gould uno popular de Londres: se
  marca con el léxico y la sintaxis (afectación en Pym, desparpajo en Gould), nunca con faltas de
  ortografía ni dialecto fonético.
- Las cartas y documentos que se leen en el juicio (segunda parte) van como párrafos normales
  entre comillas, o en bloque `> ` si el original los aparta como texto largo.
- Referencias literarias y bíblicas: se traducen del inglés que trae el libro; versos citados, en
  verso libre castellano que conserve el sentido y la imagen, cada verso en su línea dentro de `> `.
- Cursiva del original (`_texto_`) → `*texto*`. Las rayas largas del original (incisos y frases
  cortadas) pasan a comas, paréntesis o puntos suspensivos.

## Ortodoxia (Chesterton, *Orthodoxy*, 1908, desde el inglés)

Original: Project Gutenberg n.º 130, partido en tramos en `fenix_fuentes/ortodoxia/tramos/NN_cX.txt`;
la salida va en `editorial/chesterton-orthodoxy-es/NN_cX.md` (mismo nombre). Es un ensayo de
apologética en primera persona, conversador y lleno de paradojas: que cada paradoja y cada imagen
funcionen en castellano sin dejar de ser fieles. Las frases muy largas se pueden ordenar, nunca
recortar.

- Encabezados: `## Prefacio`, `## I. Introducción en defensa de todo lo demás`, `## II. El
  maníaco`, `## III. El suicidio del pensamiento`, `## IV. La ética del país de los elfos`,
  `## V. La bandera del mundo`, `## VI. Las paradojas del cristianismo`, `## VII. La revolución
  eterna`, `## VIII. El romance de la ortodoxia`, `## IX. La autoridad y el aventurero`. Un
  tramo que es la segunda mitad de un capítulo (sufijo `b`) no lleva encabezado. La firma del
  prefacio («Gilbert K. Chesterton.») queda como párrafo propio al final.
- Tratamiento: el «you» genérico va impersonal o con «uno»; si interpela al lector, «usted»;
  plural, «ustedes». A Dios y a Cristo, «tú», con la regla de mayúsculas de arriba.
- Nombres propios como en castellano se conocen: Tolstói, Nietzsche, Bernard Shaw, H. G. Wells,
  Ibsen, Haeckel, Swinburne, Walt Whitman, Juana de Arco, san Francisco, Tomás Becket; los que no
  tienen forma castellana, sin traducir. Mr. → el señor (Mr. McCabe → el señor McCabe).
- Glosario: orthodoxy → ortodoxia; Elfland → el país de los elfos; fairyland → el país de las
  hadas; fairy tales → cuentos de hadas; the Doctrine of Conditional Joy → la Doctrina de la
  Alegría Condicional; the Church → la Iglesia; Christendom → la cristiandad; creed → credo;
  the Fall → la Caída; original sin → pecado original; the Incarnation → la Encarnación;
  free will → libre albedrío; materialist → materialista; determinist → determinista;
  rationalist → racionalista; progress → progreso; sanity → cordura; madman / maniac → loco /
  maníaco; mystic → místico; romance (aventura, novela) → según el contexto, «aventura» o
  «romance», nunca «romance» en el sentido de amorío; patriotism → patriotismo; the
  cosmos → el cosmos; Mr. Blatchford → el señor Blatchford.
- Citas bíblicas: se traducen del inglés que trae el libro, en cursiva si él las destaca;
  referencias al estilo castellano si las da.
- Versos citados: en verso libre castellano que conserve el sentido y la imagen, cada verso en su
  línea dentro de `> `. Las citas en prosa van entre comillas «...» en el párrafo. No se agregan
  notas al pie en la traducción: el revisor las pone después, verificadas.
- Cursiva del original (`_texto_`) → `*texto*`; las mayúsculas de énfasis del original
  (palabras enteras en mayúscula al abrir un capítulo) van en minúscula normal. Las rayas largas
  del original pasan a comas, paréntesis o puntos suspensivos.

## Santo Tomás de Aquino (Chesterton, *St. Thomas Aquinas*, 1933, desde el inglés)

Original: Project Gutenberg Australia n.º 0100331 (Hodder & Stoughton, Londres, 1933), partido en
tramos en `fenix_fuentes/chesterton-aquinas/tramos/NN_cX[a|b].txt`; la salida va en
`editorial/chesterton-st-thomas-aquinas-es/NN_cX[a|b].md` (mismo nombre). Es una semblanza
divulgativa en primera persona, con el mismo tono conversador y paradójico de *Ortodoxia*, pero
con más filosofía: que la paradoja funcione en castellano y que el término técnico siga siendo
técnico. Las frases muy largas se pueden ordenar, nunca recortar. Rige todo lo de *Ortodoxia*
(tratamiento, nombres, versos, cursiva, rayas) salvo lo que se dice aquí.

- Encabezados: `## Nota introductoria`, `## I. Sobre dos frailes`, `## II. El abad fugitivo`,
  `## III. La revolución aristotélica`, `## IV. Una meditación sobre los maniqueos`, `## V. La
  vida real de santo Tomás`, `## VI. Camino al tomismo`, `## VII. La filosofía perenne`,
  `## VIII. Lo que vino después de santo Tomás`. Un tramo que es la segunda mitad de un capítulo
  (sufijo `b`) no lleva encabezado. El número romano y el título del original, que vienen en
  líneas sueltas al comienzo del tramo, se reemplazan por ese encabezado.
- Nombres: santo Tomás (de Aquino), san Francisco (de Asís), santo Domingo, san Alberto Magno,
  san Buenaventura, san Luis (rey de Francia), Siger de Brabante, Averroes, Avicena, Aristóteles,
  Platón, san Agustín, Lutero, Calvino, Roger Bacon, Francis Bacon, Montecassino, Roccasecca,
  Aquino, Nápoles, París, Colonia, Mahoma, Confucio, Nelson; los demás, como se conocen en
  castellano o sin traducir.
- Glosario: Thomism → tomismo; Thomist → tomista; the Schoolmen → los escolásticos; Scholasticism
  → la escolástica; the Angelic Doctor → el Doctor Angélico; the Dumb Ox → el Buey Mudo; Friars →
  frailes; Dominicans / Franciscans → dominicos / franciscanos; Order of Preachers → Orden de
  Predicadores; *Summa Theologica* → *Suma teológica*; *Summa contra Gentiles* → *Suma contra los
  gentiles*; the Manichees → los maniqueos; Manichean → maniqueo; Being → el Ser (con mayúscula
  cuando el original la pone); being → ser; essence / existence → esencia / existencia; potency /
  act → potencia / acto; Change / Becoming → el cambio / el devenir; the Reformation → la Reforma;
  the Renaissance → el Renacimiento; Pragmatism → pragmatismo; Nominalism → nominalismo; Common
  Sense → sentido común; the Incarnation → la Encarnación; the Creator / creation → el Creador /
  la creación; heresy / heretic → herejía / hereje; Christendom → la cristiandad; the Church → la
  Iglesia; Pope → papa (el Papa, si designa al de la época sin nombre).
- Latín y otras lenguas: las palabras y frases que el autor deja en latín (*Ens*, *philosophia
  perennis*, *Contra Gentiles*) quedan en latín y en cursiva; el traductor no agrega notas: el
  revisor les pone la traducción en nota «N. del E.» si el texto no la da al lado.
- Citas de santo Tomás y de otros autores: se traducen del inglés que trae el libro, entre
  comillas «...» en el párrafo; el revisor les busca la fuente y pone la nota (errores 2 y 16).

## El jardín secreto (Burnett, *The Secret Garden*, 1911, desde el inglés)

Original: Project Gutenberg n.º 113, partido en tramos en
`fenix_fuentes/jardin-secreto/tramos/NN_cX.txt`; la salida va en
`editorial/burnett-secret-garden-es/NN_cX.md` (mismo nombre). Es una novela para niños y
grandes, de prosa sencilla y cálida: frases claras, sin cultismos (error 15), que un niño de
diez años pueda leer en voz alta. Las rayas largas del original pasan a comas, paréntesis o
puntos suspensivos; cursiva (`_texto_`) → `*texto*`.

- Encabezados: un tramo con varios capítulos lleva el encabezado de cada uno donde empieza,
  `## I. No queda nadie`. Títulos fijos: I. No queda nadie; II. La señorita Mary, siempre
  contraria; III. Al otro lado del páramo; IV. Martha; V. El llanto en el pasillo;
  VI. «¡Había alguien llorando, sí que había!»; VII. La llave del jardín; VIII. El petirrojo que
  mostró el camino; IX. La casa más extraña en que haya vivido nadie; X. Dickon; XI. El nido del
  zorzal charlo; XII. «¿Podría tener un pedacito de tierra?»; XIII. «Soy Colin»; XIV. Un joven
  rajá; XV. Haciendo nidos; XVI. «¡No quiero!», dijo Mary; XVII. Una pataleta; XVIII. «No hay
  que perder ni un rato»; XIX. «¡Ha llegado!»; XX. «¡Viviré para siempre, y siempre, y
  siempre!»; XXI. Ben Weatherstaff; XXII. Cuando se puso el sol; XXIII. Magia; XXIV. «Que se
  rían»; XXV. La cortina; XXVI. «¡Es la madre!»; XXVII. En el jardín.
- Nombres sin traducir: Mary Lennox, Colin Craven, Archibald Craven (el señor Craven), el
  doctor Craven, la señora Medlock, Martha, Dickon, Susan Sowerby (la señora Sowerby), Ben
  Weatherstaff, John, Pitcher, Misselthwaite (la mansión de Misselthwaite), Thwaite, Yorkshire,
  la India. Mr./Mrs./Miss → señor, señora, señorita; Master Colin → el señorito Colin.
  Ayah → el aya (Aya, con mayúscula, cuando la nombran así); Mem Sahib → Mem Sahib; Rajah →
  rajá.
- Glosario: moor → páramo; heather → brezo; gorse → aulaga; broom → retama; robin → petirrojo;
  missel thrush → zorzal charlo; crocus → azafrán; snowdrop → campanilla de invierno;
  daffodil y narcissus → narciso; jonquil → junquillo; daffydowndilly (palabra de campo de
  Martha y Dickon) → trompón, siempre, para no chocar con narcissus en la misma lista;
  wutherin' / wuthering (el viento) → «ulular», entre comillas donde el original la marca;
  bulb → bulbo; seeds → semillas; trowel → pala de jardín; spade → pala;
  rake → rastrillo; fork (de jardín) → horquilla; the Magic → la Magia (con mayúscula cuando
  Colin la nombra así); scientific experiment → experimento científico; tantrum → pataleta;
  hunchback / a lump on his back → jorobado / un bulto en la espalda; nurse → enfermera
  (cuando cuida a Colin) o niñera (a un niño sano).
- La rima infantil, siempre igual: «Señorita Mary, siempre contraria, / ¿cómo crece tu jardín? /
  Con campanillas de plata y conchitas de mar, / y caléndulas todas en fila». «Contrary»
  aplicado a Mary → «contraria» en todo el libro.
- El himno del capítulo XXVI, en bloque `> `: «Alaben a Dios, de quien mana todo bien; /
  alábenlo, criaturas de la tierra; / alábenlo en lo alto, ejércitos del cielo; / alaben al
  Padre, al Hijo y al Espíritu Santo. / Amén.» Cuando lo citan después: «Alaben a Dios, de quien
  mana todo bien». Mayúsculas de Dios con la regla de arriba.
- **El habla de Yorkshire** (Martha, Dickon, Ben Weatherstaff, la señora Sowerby, y Mary y Colin
  cuando juegan a hablarla) es parte de la trama: el libro hace notar que Martha tutea a Mary y
  más adelante los niños la aprenden como señal de cariño. Se marca así, igual en todos los
  tramos:
  1. **Tuteo**: quien habla de Yorkshire (tha, thee, thy) trata de «tú» a todos, también a
     Mary, a Colin y a los mayores. Quien habla inglés corriente sigue el tratamiento normal.
  2. **Léxico y sintaxis de campo**, sin regionalismos de un país: «nada de nada», «algo»,
     «no has de», «tienes que», «es lo que digo yo», «allá arriba en el páramo», diminutivos
     cariñosos, frases cortas y repetidas, «no, pues», «sí que sí».
  3. **Solo estas tres formas fonéticas**, nunca otras: «pa'» (para), «na'» (nada) y «'tá»
     (está), y con mesura (no más de una o dos por parlamento).
  4. «wick» (vivo, en Dickon) se deja como *wick* en cursiva cuando el texto lo explica o lo
     usa como palabra suya; si no, «vivo». Yorkshire, «nowt», «summat», «munnot» no se dejan en
     inglés: se traducen.
- Tratamiento fuera del habla de Yorkshire: la señora Medlock y las demás criadas que hablan
  inglés corriente, y la enfermera de Colin, tratan de «usted» a Mary y a Colin («señorita Mary»,
  «señorito Colin»), y Martha también cuando le habla a Colin en inglés corriente («sir»); los
  niños tratan de «usted» a los mayores; los mayores tutean a los niños; Mary y Colin se tutean
  entre sí. Plural: «ustedes». Mary tutea a Martha (la trata como a una criada, y después como
  amiga) y a Dickon.
- Animales de Dickon: Captain → Capitán (el zorro), Soot → Hollín (el cuervo), Jump → Salto
  (el poni), Nut y Shell → Nuez y Cáscara (las ardillas); «caw-caw» → *cra, cra*. Delphiniums → espuelas de caballero (delfinios cuando
  Colin deletrea la palabra científica).
- Diálogo con verbo de decir después: coma tras el cierre de comillas, también tras ? o ! (RAE):
  «¿Vienes?», preguntó; «¡Ay!», dijo Martha. Sin verbo de decir, punto: «¿Vienes?». Ella...
  El punto final va siempre fuera de la comilla de cierre, también al final del párrafo:
  «La mía es negra». / «¿Vienes?».
- Notas al pie: no se agregan; el revisor las pone después, si hacen falta.

## Una princesa de Marte (Burroughs, *A Princess of Mars*, 1912, desde el inglés)

Original: Project Gutenberg n.º 62, partido en tramos en `burroughs-princess-of-mars-es/fuente/NN_cXX-cYY.txt`
(el primero incluye dedicatoria y «To the Reader of this Work», que van como prólogo); la salida va en
`editorial/burroughs-princess-of-mars-es/` con el mismo nombre y extensión `.md`.

- Registro: novela de aventuras, narrada en primera persona por John Carter, caballero virginiano
  y soldado sudista. Prosa ágil, directa, de acción; español neutro, sin arcaísmos ni voseo. Cursiva
  `_texto_` → `*texto*`; rayas largas → comas, paréntesis o puntos suspensivos. Mr./Captain → señor, capitán.
- Nombres propios y términos marcianos, sin traducir: John Carter, Dejah Thoris, Tars Tarkas,
  Sola, Woola, Sarkoja, Lorquas Ptomel, Tal Hajus, Kantos Kan, Than Kosis, Sab Than, Mors Kajak,
  Tardos Mors, Bar Comas, Dak Kova, Zad, Ptor, Dotar Sojat, Gozava; Barsoom, Helium, Zodanga, Korad,
  el valle Dor, el río Iss, el mar de Korus. Pueblos: los tharks, los warhoons, los zodanganos,
  los heliumitas, barsoomianos; Thark, Warhoon, Zodanga como topónimos.
  Gentilicios: Martian → marciano (verde o rojo, minúscula), Earth → la Tierra, Mars → Marte.
- Animales y objetos, con género fijo: el thoat (pl. los thoats), el zitidar, el calot (pl. los
  calots), el sorak (el gatito de una marciana), el apt, el sak (verbo «saltar», solo como palabra
  explicada). banth, ulsio y Carthoris no aparecen en el texto (verificado).
- Títulos: jeddak (la minúscula cuando es común: «un jeddak»); **Jeddak** con mayúscula ante nombre
  («Jeddak Tardos Mors»); jed (jefe menor, pl. jeds), jeddara (esposa del jeddak); princesa Dejah Thoris.
  Saludo: *kaor* (cursiva, «¡Kaor, Kantos Kan!»).
- Unidades marcianas (haad, sofad, karad, xat, zode, tal) no aparecen en este libro; si surgen, quedan
  sin traducir en cursiva. Ciencia: radium → radio (proyectiles de radio); *eighth ray* → octavo
  rayo; *ninth ray* → noveno rayo.
- Medidas inglesas (feet, miles, inches, pounds, yards) → métricas con redondeo natural
  (about 300 feet → unos 90 metros; 10 miles → unos 16 kilómetros), siempre igual en todo el libro;
  grados Fahrenheit → Celsius solo si el original da cifra exacta.
- Tratamiento (fijo, porque los tramos se traducen en paralelo): Carter y Dejah Thoris se tratan
  de «usted» en los capítulos 1 a 12 y de «tú» desde el 13 (cuando ella lo llama «mi jefe»,
  *my chieftain*, que se traduce siempre así). Los marcianos verdes tutean a todos, y Carter tutea
  a Tars Tarkas, Sola, Woola y Kantos Kan; a Lorquas Ptomel, Tal Hajus, jeddaks y nobles rojos los
  trata de «usted». El arcaico *thou/thee* se traduce como «tú», sin vosotros.
- Criterio *sak*: el verbo marciano va en cursiva, «di un *sak*», nunca «saké» (parece el licor).
- Criterio milla: una milla es «un kilómetro y medio», no «1,6 kilómetros», en todo el libro.
- Criterio *flier* / *air craft*: un solo término, «nave aérea» (o «nave» si se repite cerca); no aeronave, volador ni aparato.
- Criterio *metal*: las insignias y arreos del guerrero son «metal» en todo el libro; «acero» solo en sentido literal (la espada, «dignos de mi acero»).
- Criterio diálogos de varios párrafos: el párrafo que continúa la misma intervención abre con «»» y solo el último cierra con «»».
- Notas al pie: no se agregan; el revisor las pone después, si hacen falta.

## El pequeño Lord Fauntleroy (Burnett, *Little Lord Fauntleroy*, 1886, desde el inglés)

Original: Project Gutenberg n.º 479, partido en tramos en
`fenix_fuentes/fauntleroy/tramos/NN_cX.txt`; la salida va en
`editorial/burnett-little-lord-fauntleroy-es/NN_cX.md` (mismo nombre). Novela para niños y
grandes, de prosa sencilla y cálida, como *El jardín secreto*: frases claras, sin cultismos
(error 15), que un niño de diez años pueda leer en voz alta. Las rayas («--») del original pasan
a comas, paréntesis o puntos suspensivos; cursiva (`_texto_`) → `*texto*`.

- Encabezados: los capítulos no tienen título; la línea con el número romano («I», «II») pasa a
  `## Capítulo I`. Un tramo que empieza a mitad de capítulo (los «b»: 03, 06, 08, 12) no lleva
  encabezado; un tramo con dos capítulos lleva el de cada uno donde empieza.
- Nombres sin traducir: Cedric Errol, Ceddie (así lo llaman en Nueva York), el capitán Cedric
  Errol (su padre), la señora Errol, el señor Havisham, el señor Hobbs, Dick Tipton (Dick), Jake,
  Ben, Minna, Tom, Mary (la criada), Bridget, Dawson, Wilkins, Thomas, Higgins, Newick, el señor
  Mordaunt, Michael, Jerry, Billy Williams, Molyneux, Bevis, Lady Lorridaile, Sir Harry
  Lorridaile, la señorita Vivian Herbert, Dougal (el perro), Court Lodge, Earl's Court (el barrio
  del pueblo), Erleboro. Traducidos: the Earl of Dorincourt → el conde de Dorincourt (el conde);
  Dorincourt Castle → el castillo de Dorincourt; New York → Nueva York; England → Inglaterra.
  Mr./Mrs./Miss → señor, señora, señorita; Lord y Lady se quedan como título ante el nombre.
- **Dearest**: Cedric llama así a su madre, como su padre. Se traduce «Querida», con mayúscula,
  como un nombre, en todo el libro (también cuando el narrador la llama así).
- Glosario: his/your lordship → su señoría; my lord → milord; earl → conde; earldom → condado;
  countess → condesa; aristocrat → aristócrata; tyrant → tirano; grocery store → almacén;
  groceryman → almacenero; boot-black / bootblack → lustrabotas; the Fourth of July → el Cuatro
  de Julio; the Revolution → la Revolución; Republican → republicano; President → presidente;
  tenants → arrendatarios; steward → administrador; cottage → casita; pony → poni; vicar →
  vicario; pew → banco; dollars, pounds, shillings, pence → dólares, libras, chelines, peniques;
  gal → muchacha (en boca de Dick o Hobbs, «chiquilla» o «mujer», según el tono).
- Tratamiento: Cedric trata de «usted» a todos los mayores (al conde, al señor Hobbs, al señor
  Havisham, a los criados) salvo a su madre, a quien tutea; Cedric y Dick se tutean. La madre, el
  conde, el señor Hobbs, Dick, Mary y los mayores en general tutean a Cedric, salvo el señor
  Havisham y los criados del castillo, que lo tratan de «usted» («milord», «su señoría»). El
  conde y la señora Errol, el conde y el señor Havisham, se tratan de «usted». Plural:
  «ustedes».
- **Habla popular** (el señor Hobbs, Dick, Mary, Minna, Ben y los campesinos): se marca con
  léxico y sintaxis sencillos y llanos, frases cortas y alguna exclamación, sin regionalismos de
  un país ni jerga actual. Fonética solo «pa'» (para) y «na'» (nada), con mesura. Cedric, en
  cambio, habla con una formalidad ingenua y un poco solemne de niño: se conserva.
- Himnos, versos o textos bíblicos que aparezcan: bloque `> ` sin comillas, traducción propia
  desde el inglés del original, mayúsculas de Dios con la regla de arriba.
- Diálogo con verbo de decir después: coma tras el cierre de comillas, también tras ? o ! (RAE):
  «¿Vienes?», preguntó. Sin verbo de decir, punto: «¿Vienes?». El punto final va siempre fuera
  de la comilla de cierre.
- Notas al pie: no se agregan; el revisor las pone después, si hacen falta.

## Walden (Thoreau, *Walden; or, Life in the Woods*, 1854, desde el inglés)

Original: Project Gutenberg n.º 205 (solo *Walden*, sin *Civil Disobedience*), partido en tramos en
`fenix_fuentes/walden/tramos/NN_<capitulo><letra>.txt`; la salida va en
`editorial/thoreau-walden-es/NN_<capitulo><letra>.md` (mismo nombre, extensión `.md`). Es prosa de
ensayo en primera persona, irónica, concreta y llena de juegos de palabras, cifras y nombres de
plantas y animales: que la ironía y la imagen funcionen en castellano sin dejar de ser fieles. Las
frases muy largas se pueden ordenar, nunca recortar.

- Encabezados (solo en el tramo que abre el capítulo, el sin letra o con `a`; los tramos `b`, `c`...
  no llevan): `## I. Economía`, `## II. Dónde viví y para qué viví`, `## III. La lectura`,
  `## IV. Sonidos`, `## V. Soledad`, `## VI. Visitantes`, `## VII. El campo de frijoles`,
  `## VIII. La aldea`, `## IX. Las lagunas`, `## X. La granja Baker`, `## XI. Leyes superiores`,
  `## XII. Vecinos irracionales`, `## XIII. Calentar la casa`, `## XIV. Antiguos habitantes y visitas
  de invierno`, `## XV. Animales de invierno`, `## XVI. La laguna en invierno`, `## XVII. Primavera`,
  `## XVIII. Conclusión`. El título inglés que trae el tramo en su primera línea se reemplaza por
  ese encabezado.
- Tratamiento: el «you» genérico va impersonal o con «uno»; si interpela a sus lectores o vecinos,
  «ustedes» (plural) o «usted» (uno solo). A Dios, «tú», con la regla de mayúsculas de arriba.
- Medidas y dinero: se conservan las del original, porque son datos que el autor midió (sondeos de
  la laguna, cuentas de la casa): feet → pies; inches → pulgadas; miles → millas; rods → varas;
  acres → acres; pounds → libras; bushels → bushels; dollars y cents → dólares y centavos. Las
  cuentas en columna se conservan como lista o tabla Markdown, con las cifras tal cual.
- Nombres propios: los lugares de Concord sin traducir (Walden Pond → la laguna de Walden; Flint's
  Pond → la laguna de Flint; Fair Haven; Concord; Lincoln; el río Concord); personas como se
  conocen en castellano (Confucio, Homero, Platón, Zoroastro, Manu, Vishnú, Krishna, Bhagavad Gita,
  Harivansa) y las que no tienen forma castellana, sin traducir. Mr. → el señor.
- Glosario: pond → laguna; woods → bosque; beans → frijoles; bean-field → campo de frijoles;
  hoe → azada; shanty → choza; house → casa; village → aldea; townsmen → vecinos (del pueblo);
  farmer → granjero; laborer → jornalero; philosopher → filósofo; simplicity → sencillez;
  economy → economía; higher laws → leyes superiores; woodchuck → marmota; loon → somorgujo;
  partridge → perdiz; chickadee → carbonero; screech owl → autillo; hooting owl → búho;
  whip-poor-will → chotacabras; bullfrog → rana toro; pickerel → lucio; perch → perca;
  pout → bagre; shiner → carpita; chestnut → castaño; pitch pine → pino resinoso; white pine →
  pino blanco; huckleberry → arándano; johnswort → hipérico; sumach → zumaque; Hindoo → hindú;
  the Vedas → los Vedas; railroad → ferrocarril; the cars → el tren. Un animal o planta sin nombre
  castellano claro va con el nombre común más conocido en Latinoamérica; si no hay, el inglés en
  cursiva.
- Citas en griego, latín u otra lengua dentro del texto: se dejan en su lengua y se traduce al
  castellano a continuación, como lo hace el autor; si él no las traduce, quedan tal cual y el
  revisor pone la traducción en nota («N. del E.: «...».»), también la del latín que venga
  dentro de una nota. Ningún latín queda sin traducir en el libro publicado (Marmion,
  15-nov-2026). Si el latín es bíblico, esa traducción del editor sigue la redacción de la
  Biblia de Navarra (ewtn.com/es/biblia; salmos con numeración hebrea allá), con «ustedes» y
  ajustada donde la Vulgata citada diga otra cosa, y con la mayúscula de Dios de Fénix (Él, Tú,
  Ti para Dios o Cristo; posesivos y átonos en minúscula) aunque Navarra escriba «él» o «tú»
  (Marmion, 15-nov-2026). Versos: en verso libre castellano que conserve el sentido y la imagen,
  cada verso en su línea dentro de `> `; la firma del poeta, si la hay, en la última línea del
  bloque.
- Citas bíblicas: con la redacción de la Biblia de Navarra, no la del libro (error 20).
- Cursiva del original (`_texto_`) → `*texto*`. Las rayas largas del original pasan a comas,
  paréntesis, dos puntos o punto y coma, según el sentido.
- Notas al pie: no se agregan; el revisor las pone después, verificadas.

## Jesucristo, vida del alma (Marmion, *Le Christ, vie de l'âme*, 1914, desde el francés)

Conferencias espirituales del abad benedictino Columba Marmion (Maredsous, 1914). Original: OCR
del escaneo de la Bibliothèque municipale de Lyon, partido en tramos en
`fenix_fuentes/marmion-le-christ-vie-de-l-ame-1914/tramos/NN_<parte>.txt`; la salida va en
`editorial/marmion-vida-del-alma/NN_<parte>.md` (mismo nombre). Las reglas de arriba rigen igual;
esto es lo propio del libro.

- **Tramos.** 44 archivos `NN_<unidad>[a|b|c].txt`: `01_prefacio` (cardenal Mercier),
  `02_advertencia` (Avant-propos, del autor), `03..13_p1-cNN` (primera parte, conferencias I a
  VI) y `14..44_p2-cNN` (segunda parte, I a XIII); la letra marca la parte de una conferencia
  larga. Plan, páginas y palabras: `tramos/plan.tsv`; se regeneran con `partir_tramos.py`.
- **Formato del tramo.** Cada página abre con `== p. N (pdf M) ==` y su título corrido: ambos se
  omiten (sirven para cotejar el PDF). El primer tramo de cada conferencia trae un bloque
  `SOMMAIRE` sacado de la tabla de materias final: se traduce sin los números de página, como el
  sumario en cursiva bajo el título (los «I. —», «II. —» de ese sumario se conservan). Si el
  tramo termina con un bloque `SUITE`, se traduce solo hasta acabar la oración cortada; si abre
  con «DÉJÀ TRADUIT», se empieza después de ese trozo. Las notas al pie de una página vienen al
  pie de esa página.
- **Secciones.** En el cuerpo, las secciones I, II, III del sumario no llevan título ni número:
  el original las separa solo con un espacio. No se inventan `###`; basta el párrafo nuevo.
  Excepción: si el escaneo imprime número y subtítulo en cursiva («1. / *Le sacrement.*», conf. IV),
  va `#### 1. El sacramento` (error 3). El OCR suele perderlos («E q» por «1»): mirar el escaneo.

- **OCR.** El texto viene de un escaneo: corrija en silencio lo que es error evidente del OCR
  (letras cambiadas, palabras cortadas por guion de fin de línea, números de página, el título
  corrido «LE CHRIST, VIE DE L'ÂME» y los números de capítulo en lo alto de cada página, que se
  omiten). Si un pasaje no se entiende por el OCR, tradúzcalo según el sentido y anótelo en sus
  dudas con la cita del original; no lo invente.
- **Tratamiento.** Marmion habla al lector de «nous» casi siempre: «nosotros». Cuando interpela
  en singular, «tú». A Dios y a Cristo, en las oraciones, de «tú» (con la regla de mayúsculas de
  arriba), aunque el francés diga «vous». Cristo hablando a sus discípulos (vous plural):
  «ustedes».
- **Encabezados.** Partes, como `# Primera parte. La economía divina` y `# Segunda parte.
  Fundamento y doble aspecto de la vida cristiana`; las secciones de la segunda parte, «A. La
  muerte al pecado» y «B. La vida para Dios», como `### A. La muerte al pecado` antes del `##`
  de su primera conferencia. Conferencias: `## I. <título>`
  con su numeración romana. El sumario que abre cada conferencia va como un párrafo en cursiva,
  temas separados por punto, sin rayas; el título de parte o sección solo en el primer tramo que
  la abre (03, 14, 19 y 24).
- **Notas.** Las notas al pie del escaneo vienen al final de cada página, con su llamada en el
  texto (número o asterisco). Póngalas como `[^N]` en el lugar de la llamada, numeradas de
  corrido dentro del tramo, y el texto de la nota al final del archivo como `[^N]: texto.`
  Referencias bíblicas al modo castellano sin cambiar la numeración del original (salmos de la
  Vulgata): Jn 17, 3; Rm 8, 29; Ef 1, 3-6; Col 1, 15; 2 Pe 1, 4; Sal 44, 2. Obras: *Suma
  teológica*, I-II, q. 110, a. 1; *Tratados sobre el Evangelio de san Juan* (san Agustín);
  Concilio de Trento, ses. VI, cap. 7. Las citas en latín de la nota se dejan en latín, y el revisor
  agrega su traducción en la misma nota si el texto no la da.
- **Citas bíblicas y latín.** Marmion cita mucho la Vulgata en latín, en el texto o en nota, y
  luego la traduce o la glosa. El latín se conserva tal cual (en cursiva si el original la
  pone); su traducción se hace desde el francés de Marmion, no de una Biblia castellana. Las
  frases de la liturgia, igual: latín como está, castellano desde su francés.
- **Glosario.** le Christ → Cristo; le Christ Jésus → Cristo Jesús; Notre-Seigneur → Nuestro
  Señor; le Verbe → el Verbo; le Verbe incarné → el Verbo encarnado; le Père éternel → el Padre
  eterno; l'Esprit-Saint → el Espíritu Santo; la sainte Trinité → la santísima Trinidad;
  l'adoption divine → la adopción divina; enfants de Dieu / fils adoptifs → hijos de Dios / hijos
  adoptivos; la grâce sanctifiante → la gracia santificante; la grâce actuelle → la gracia
  actual; la vie surnaturelle → la vida sobrenatural; l'ordre surnaturel → el orden
  sobrenatural; la prédestination → la predestinación; le plan divin → el plan divino;
  l'économie (divine) → la economía (divina); le Corps mystique → el Cuerpo místico; le chef →
  la cabeza; les membres → los miembros; la foi → la fe; l'espérance → la esperanza; la
  charité → la caridad; les mérites → los méritos; mériter → merecer; la componction → la
  compunción; l'abandon → el abandono; la vertu de religion → la virtud de religión; les dons
  du Saint-Esprit → los dones del Espíritu Santo; le saint sacrifice (de la messe) → el santo
  sacrificio (de la misa); la sainte Humanité → la santa Humanidad; l'oraison → la oración
  (mental); la prière → la oración (si hace falta distinguir, «oración» para oraison y «plegaria»
  para prière); le Docteur angélique → el Doctor angélico; le grand Apôtre → el gran Apóstol;
  saint Paul → san Pablo; satisfaire / la satisfaction → satisfacer / la satisfacción.
- **Términos técnicos sin cambiar de grado:** nature, personne, substance, grâce, participation,
  mérite, satisfaction, justification, sacrement, ex opere operato, se traducen por su
  equivalente exacto, nunca por un sinónimo más vago.
- **Dios en minúscula o mayúscula.** «Dieu se donne» → «Dios se da»; «Il» referido a Dios → «Él»;
  «son Fils» → «su Hijo»; «lui» átono → «le», «lo».

## La hija del capitán (Pushkin, *Капитанская дочка*, 1836, desde el ruso)

Original: texto de la edición soviética de 1960 (Собрание сочинений в 10 томах, т. 5) en
Wikisource ruso, partido en `fenix_fuentes/hija-del-capitan/original/NN_cX.txt`; la salida va en
`editorial/pushkin-la-hija-del-capitan/NN_cX.md` (mismo nombre base). Novela histórica contada
como memorias de un viejo noble: prosa sobria, clara y rápida, frases cortas, poco adjetivo.
Español culto actual, sin arcaísmos ni cultismos (error 15), que se lea de corrido.

- **Notas del original**: las de la edición de 1960 (las «прим. редактора» y las traducciones
  del francés) no se traducen; se borran sus llamadas `[^n]` y el bloque `---- NOTAS ----`.
  Las palabras en francés o alemán del texto («pour être outchitel», «Schelm») quedan en el
  idioma original, en cursiva, con nota `[^edN]: N. del E.: en francés, «...».` (numeración
  `ed1`, `ed2`... por archivo). Ninguna otra nota: las de contexto histórico las pone el revisor.
- **Encabezados**: `## I. Sargento de la Guardia`. Títulos fijos: I. Sargento de la Guardia;
  II. El guía; III. La fortaleza; IV. El duelo; V. Amor; VI. La rebelión de Pugachov; VII. El
  asalto; VIII. El huésped no invitado; IX. La separación; X. El sitio de la ciudad; XI. El
  poblado rebelde; XII. La huérfana; XIII. El arresto; XIV. El juicio. El apéndice:
  `## Capítulo omitido`. El epígrafe general del libro («Береги честь смолоду», *Пословица*) va al
  comienzo de `01_cI.md`, antes del capítulo I: «Cuida la honra desde joven.» / *Proverbio.*
- **Epígrafes**: cada capítulo trae uno; va en bloque `> ` tras el encabezado, verso por línea
  (una línea `>` sola entre estrofas o réplicas), y la firma que pone Pushkin como última línea
  del bloque, en cursiva: `> *Kniazhnín.*`, `> *Canción popular.*`, `> *Proverbio.*`. Es parte de
  la obra: no lleva nota. Los versos (epígrafes, la canción de los sirgadores del cap. VII, la
  canción del cap. XI, los versos de Griniov en el IV) se traducen fieles al sentido y con
  ritmo, sin forzar rima.
- **Diálogo**: las rayas del ruso pasan a comillas «...», con las reglas de *El jardín secreto*:
  verbo de decir después, coma tras el cierre, también tras ? o !; el punto final fuera de la
  comilla. Las cartas citadas, en bloque `> ` sin comillas.
- **Tratamiento**: «ты» → tú; «вы» a una persona → usted; «вы» plural → ustedes. Pugachov y los
  cosacos tutean a todos. Savélich trata a Piotr como lo haga el original en cada réplica.
  Fórmulas: «ваше благородие» → «Su Señoría»; «ваше превосходительство» → «Su Excelencia»;
  «государь», «ваше величество» → «Su Majestad», «el soberano»; «государыня» → «la emperatriz» o
  «la soberana»; «батюшка» de Savélich a Piotr → «señorito»; «батюшка» del pueblo a Pugachov →
  «padrecito»; «матушка» (a una señora) → «señora», a la emperatriz «nuestra madrecita».
- **Nombres** (transcripción española, con tilde solo donde marca el acento): Piotr Andréievich
  Griniov (Petrusha, Piotr Andréich); Andréi Petróvich Griniov; Avdotia Vasílievna; Arjip
  Savélich; monsieur Beaupré; Iván Ivánovich Zurin; Alekséi Ivánovich Shvabrin; Iván Kuzmich
  Mirónov (el capitán Mirónov); Vasilisa Yegórovna; María Ivánovna, Masha (Mironova); Palashka;
  Iván Ignátich; Yemelián Pugachov; Akulina Pámfilovna; el padre Guerásim; Maksímych; Andréi
  Kárlovich R.; Beloboródov; Jlopusha; Yulái; Prascovia; Anna Vlásievna; Marya Ivánovna Ivánova
  se escribe siempre «María Ivánovna». Buláñin (Буланин) en el capítulo omitido. Catalina II;
  Tsárskoie Seló; Oremburgo; Simbirsk; Kazán; el Yaik (río y cosacos del Yaik); el Volga;
  la fortaleza de Belogorsk (Белогорская крепость); Nizhneózernaia; Tatíscheva; los baskires;
  los kirguises; los calmucos.
- **Glosario**: дядька (Savélich) → ayo; недоросль → muchacho sin servir; вожатый → guía;
  кибитка → kibitka; тулуп / заячий тулупчик → zamarra / zamarra de piel de liebre; армяк →
  caftán de campesino; верста → versta; рубль, копейка, полтина → rublo, kopek, medio rublo;
  урядник → sargento de cosacos; комендант → comandante; крепость → fortaleza; бунт → rebelión;
  самозванец → impostor; злодей (Pugachov) → el malhechor; Пугачёвщина → la rebelión de Pugachov;
  кабак / постоялый двор → taberna / posada; умет → umet (posada de la estepa; la primera vez
  «umet, como llaman allá a las posadas», solo si el original lo explica); буран → ventisca.
- **Habla popular** (Savélich, Pugachov, los cosacos, Vasilisa Yegórovna): llana, con dichos y
  refranes traducidos como refranes («как аукнется, так и откликнется» → algo que suene a
  refrán castellano de igual sentido, sin cambiar la imagen si se entiende), sin formas
  fonéticas ni regionalismos de un país. La conversación en clave del cap. II entre Pugachov y
  el posadero se traduce literal, para que quede igual de enigmática.
- **Dios y lo religioso**: mayúsculas con la regla general («Dios», «Él», «tu misericordia»);
  «Господи!» → «¡Señor!» o «¡Dios mío!»; los iconos, la Pascua, el pope (священник → sacerdote;
  поп → pope solo si el original lo usa con ese matiz).
- **Decisiones de los primeros tramos** (rigen en los siguientes): «Государь» como encabezamiento
  de carta a un noble → «Señor»; «матушка» de Iván Kuzmich a su mujer → «mujer»; medidas rusas
  sin convertir (vershok, versta, sazhén); palabras tártaras o calmucas en cursiva, tal cual
  (*Yakshí*); «генерал-майор» → «general de brigada».

## Shelley (Thompson, *Shelley*, 1889, desde el inglés)

Original: Project Gutenberg n.º 1336 (Burns & Oates, 1914), partido en
`fenix_fuentes/shelley-thompson/tramos/t1-t3.txt`; encargo completo en
`fenix_fuentes/shelley-thompson/ENCARGO.md`. Salida unida en `editorial/thompson-shelley/01.md`
con el encabezado `## Shelley`. Sin la introducción de Wyndham de la edición de 1909.

- **Registro**: prosa de poeta, barroca, de imágenes encadenadas y ritmo largo; se conservan la
  imagen y el ritmo con frase castellana natural, sin arcaísmos (error 15). El vocativo «Fathers
  of the Church (we would say)...» va como apóstrofe con «ustedes»; el «we» del ensayista, en
  primera del plural.
- **Párrafos**: uno por uno con el original (56 de prosa; versos, separadores y notas aparte).
- **Títulos de obras**: en cursiva, con el título castellano asentado (*Prometeo liberado*,
  *Adonais*, *La rebelión del Islam* para *Laon and Cythna*, *Oda al viento del oeste*, *A una
  alondra*, *La nube*, *La sensitiva*, *El triunfo de la vida*); sin título asentado, el inglés.
- **Versos citados**: traducidos en verso libre en el cuerpo, en bloque `> ` sin comillas, y
  nota del editor con el lugar verificado y el original inglés completo (versos separados por
  « / »), porque el ensayo juzga su sonido. Sin lugar verificado: «no hemos hallado el lugar de
  estos versos». Nunca estrofas ni números de verso inventados.
- **Citas en prosa y alusiones** (Faber, Persio, Alice Meynell, Poe, Pope, Patmore): nota «N.
  del E.: cf. ...» con obra y lugar, o «no hemos hallado...». Francés o latín sin traducir queda
  en el cuerpo con su traducción en nota.
- **Notas**: las del autor `{n}` → `[^n]` con «N. del autor:» si explican (la referencia breve,
  sin marca); las del editor `[^edN]` numeradas por tramo (ed1-39, ed40-79, ed80 en adelante).
- **Notas doctrinales**: ninguna. La auditoría descartó la de la indisolubilidad (t1) y la del
  juicio final (t3) porque el propio texto resuelve la tensión («extravío deplorable»; «nos
  negamos a juzgar», «Esperemos»).


## Dejar a esta niña (Takashi Nagai, *この子を残して*, 1948, desde el japonés)

Original: texto de Aozora Bunko (tarjeta 49192; base: San Paolo, 1995, que sigue la primera
edición de Kōdansha, 1948, y cambia «天主» por «神»: los dos son «Dios»), partido en
`fenix_fuentes/nagai-kono-ko/tramos/nagai_NN_secAA-BB.txt`; la salida va en
`editorial/nagai-kono-ko-wo-nokoshite/nagai_NN_secAA-BB.md` (mismo nombre base). Takashi Nagai
(1908-1951), radiólogo católico de Nagasaki, enfermo de leucemia por la radiación y viudo por la
bomba atómica, escribe desde su cama en el Nyokodō para sus dos hijos, Makoto y Kayano, que
quedarán huérfanos. Prosa de médico y de padre: concreta, tierna sin ser empalagosa, con humor
suave y pasajes de oración. Español culto actual, sencillo, sin arcaísmos ni cultismos (error 15).
El japonés literario de 1948 (finales en «ぬ», «ゆく», «おらぬ») no se calca con arcaísmos: va en
castellano llano.

- **Fidelidad**: cada oración del japonés tiene su traducción; no se resume ni se explica. Un
  párrafo del original es un párrafo de la traducción. El japonés omite sujetos: se reponen solo
  donde el castellano los necesita para entenderse.
- **Encabezados**: cada `## 摂理` pasa a `## Providencia` (título traducido, breve). Títulos fijos:
  この子を残して → Dejar a esta niña; 摂理 → Providencia; 遺産 → Herencia; 父母 → Padre y madre;
  孤児 → Huérfanos; 微笑 → Sonrisa; 真実 → Verdad; 第一のおきて → El primer mandamiento; 空の鳥 →
  Las aves del cielo; 神の力と人の力 → La fuerza de Dios y la fuerza del hombre; 神に甘える →
  Dejarse mimar por Dios; 迷う羊 → La oveja perdida; 処方 → Receta; たこあげ → Volar cometas;
  完全な幸福 → La felicidad completa; 泣く人 → Los que lloran; いと小さきもの → Los más pequeños;
  孤児に仕える → Servir a los huérfanos; はと仲間 → Los compañeros de la paloma;
  子に向かってもらした言葉 → Palabras dichas a mis hijos; 初旅 → El primer viaje; 入学式 → El
  primer día de escuela; 家に父あれば → Si hay un padre en casa; 子守 → Cuidar a la pequeña;
  ステンドグラス → El vitral; 死ぬほうがよい → Más vale morir; 長男 → El hijo mayor; へりくだり →
  Humildad; 気合い → Coraje; 科学者と宗教 → El científico y la religión; 神のことば → La palabra
  de Dios; 医者 → El médico; 専門 → La especialidad; 科学者 → El científico; 人生の目的 → El fin
  de la vida; 職業 → El oficio; 永遠の生活 → La vida eterna; 骨肉 → La propia sangre;
  切られた枝 → La rama cortada; 如己堂 → El Nyokodō.
- **Separadores**: `＊　　　　　　　＊` → una línea `* * *` sola.
- **Ilustraciones**: la línea `[ILUSTRACION fig49192_NN]` se conserva tal cual, sola en su línea,
  en el mismo lugar (se reemplaza al armar). El pie «廃墟の子ども　永井　隆　画» va como
  `*Niños entre las ruinas. Dibujo de Takashi Nagai.*`.
- **Nombres**: 誠一 → Makoto (así lo llamaba su padre; nunca «Seiichi»); 茅野, カヤノ → Kayano;
  カヤちゃん → Kaya; 緑 → Midori (la esposa); 如己堂 → el Nyokodō (la primera vez de cada tramo
  que aparezca solo, «el Nyokodō»; el autor explica el nombre en la última sección); 浦上 →
  Urakami; 浦上天主堂 → la catedral de Urakami; 長崎 → Nagasaki; 原子野 → el páramo atómico;
  中田神父様 → el padre Nakata; 深堀宿老さん → el señor Fukahori, anciano de la comunidad; さん,
  君, ちゃん → se omiten salvo que haga falta («tía», «señora»); 叔母さん → la tía; 先生 →
  doctor (a Nagai) o maestro, maestra (en la escuela). Los nombres japoneses, nombre de pila
  antes del apellido (Takashi Nagai), sin macrones salvo en Nyokodō.
- **Glosario**: 原子病 → enfermedad atómica; 原子爆弾, 原爆 → bomba atómica; 放射線 →
  radiación (rayos, si son rayos X o «レントゲン線»); レントゲン → rayos X (el aparato:
  «el equipo de rayos X»; la unidad «レントゲン単位» → roentgen); 白血病 → leucemia; 公教要理
  → catecismo; ロザリオ → rosario; 天主堂, 教会 → iglesia (la de Urakami, catedral); 神父 →
  sacerdote, padre; 信者 → fieles, católicos; 神のみ栄えのために → para la gloria de Dios;
  摂理 → providencia; 燔祭 → holocausto (sacrificio); モンペ → pantalones de trabajo (*monpe*,
  la primera vez en cursiva con esa glosa en el propio texto: «los *monpe*, los pantalones de
  trabajo»); 畳 → tatami (sin cursiva); 二畳 → «de dos tatamis»; もっこ → canasto de acarreo;
  バラック → barracas; 瓦 → tejas, escombros de teja; 徴用工 → obreros movilizados.
- **Habla de los niños y dialecto de Nagasaki**: el poema infantil de «Volar cometas» va en habla
  simple de niño, sin formas fonéticas ni regionalismos de un país. El glosario de dialecto que
  le sigue («注» y las líneas «上りたか……上りたい») no se traduce: en su lugar, una nota
  `[^ed1]: N. del E.: el original trae aquí un breve glosario del dialecto de Nagasaki en que
  está escrito el poema.`
- **Poesía**: los tanka y versos (p. ej. «燔祭の炎のなかにうたいつつ／白百合少女燃えにけるかも»)
  van en bloque `> `, verso por línea, fieles al sentido, sin forzar rima. Las coplas de las
  enfermeras (数え歌, «三ツとせ...») se traducen fieles, entre comillas dentro del párrafo como
  en el original, conservando la cuenta («Tres: ...», «Seis: ...»).
- **Citas bíblicas**: Nagai cita la Biblia en japonés antiguo («今日在りて明日炉に投げ入れらるる
  野の草をさえ...»). Toda cita bíblica se identifica (libro, capítulo, versículo) y va con la
  redacción de la Biblia de Navarra, obtenida con `python
  C:\Users\A\Desktop\Personal\Claude\fenix_fuentes\biblia-navarra\navarra.py
  "Mt 6,30"` (nunca de memoria ni de la web), con «ustedes» y Él, Tú, Ti para Dios. Si Nagai
  abrevia o parafrasea, se traduce lo que él dice y la nota da el lugar con «Cf.». Cada cita
  lleva nota al pie `[^edN]: Mt 6, 30.` (o «Cf. Mt 6, 30.»). Numeración `ed1`, `ed2`... por
  archivo.
- **Otras citas** (oraciones, el Catecismo, santos): bloque `> ` o comillas como en el original,
  con nota `[^edN]` que dé la fuente si se puede identificar; si no, la nota dice «N. del E.: no
  hemos hallado la fuente de esta cita.». Las oraciones conocidas (avemaría, padrenuestro) van
  con el texto litúrgico castellano habitual.
- **Diálogo**: las 「...」 pasan a comillas «...»; dentro, “...”. Verbo de decir después, coma
  tras el cierre, también tras ? o !; el punto final fuera de la comilla. El 「と言った」 que en
  japonés va en línea aparte se une al diálogo en un solo párrafo: «Ah... el olor de papá»,
  dijo.
- **Tratamiento**: Nagai a sus hijos, de tú; los hijos al padre, de tú («papá»: お父さん →
  papá; お母さん → mamá); Nagai a Dios, de Tú, con la regla de mayúsculas de la Guía. Plural de
  segunda persona: «ustedes».
- **Puntuación japonesa**: «――» y «……» del japonés no pasan a raya ni a guion: el inciso, con
  comas, dos puntos o paréntesis; la pausa larga, con puntos suspensivos «...» (tres, nunca
  seis).
- **Decisiones de los primeros tramos** (rigen en todos; el revisor unifica): 孤児収容所 →
  albergue de huérfanos; 孤児園 → orfanato; 浮浪児狩り → caza de niños vagabundos; 少年の町 →
  Ciudad de los Muchachos (Flanagan); 純心 → Junshin; 大村 → Omura; 桜島 → Sakurajima; 山伏 →
  «asceta de montaña, un *yamabushi*»; ララ → LALA; 原子爆弾症 → enfermedad de la bomba
  atómica; 清貧・貞潔・従順 → pobreza, castidad y obediencia; 「聖母の騎士」 → *El Caballero de
  la Inmaculada* (la revista de san Maximiliano Kolbe); 第一次欧州戦争 → la Primera Guerra
  Mundial. Dios como «お父さん» → «tu Padre», «el Padre del cielo», nunca «papá». Nombres en
  romanización Hepburn sin macrones (Ichiro, Ozasa, Tomonaga).
- **Cifras**: años de la era Shōwa se dejan como en el original y, si aparecen, se agrega el año
  occidental entre paréntesis la primera vez: «el 30 de abril de Shōwa 23 (1948)».

## La cadena del rosario (Takashi Nagai, *ロザリオの鎖*, 1948, desde el japonés)

Original: texto de Aozora Bunko (tarjeta 54870; base: Chūō Shuppansha, 1959), partido en
`fenix_fuentes/nagai-rozario/tramos/rozario_NN_secAA-BB.txt`; la salida va en
`editorial/nagai-rozario-no-kusari/rozario_NN_secAA-BB.md` (mismo nombre base). Es la colección
de ensayos breves que Nagai escribió en 1947-1948 desde su cama en el Nyokodō, ya enfermo de
leucemia: recuerdos de la vida entre las ruinas de Urakami, de sus hijos Makoto y Kayano, de su
fe y de su oficio de radiólogo. Mismo autor, misma época y misma voz que *Dejar a esta niña*.

**Rige entera la guía de *Dejar a esta niña* (`fenix_fuentes/nagai-kono-ko/GUIA_nagai.md`)**:
fidelidad, nombres (Makoto, Kayano, Midori, el Nyokodō, Urakami), glosario, habla de los niños,
poesía, citas bíblicas con `navarra.py`, otras citas, diálogo, tratamiento, puntuación japonesa,
decisiones fijas y cifras. Lo que sigue es lo propio de este libro y manda sobre aquella si
chocan.

- **Encabezados**: `## 自序` (gran título, 大見出し) y `### あかぎれ` (subtítulo, 中見出し) se
  traducen breves y concretos, conservando el nivel `##` o `###`. Fijos: ロザリオの鎖 → La cadena
  del rosario; 自序 → Prólogo del autor; 死床日記 → Diario desde el lecho; スイート・ホーム →
  Hogar, dulce hogar; 鐘 → La campana; 幸いなるかな泣く人 → Bienaventurados los que lloran (con
  Navarra, Mt 5, 4 en nota); 科学者の信仰 → La fe de un científico; ねずみ星を知らず → El ratón no
  conoce las estrellas; 父の落第記 → Cuando papá suspendió; 娘カヤノの養女話 → Kayano y la
  propuesta de adopción; 父母の思い出 → Recuerdos de mis padres; 人形問答 → Preguntas sobre una
  muñeca. Los subtítulos numerados de 夢 (一, 二, 三) van como `### I`, `### II`, `### III`. El
  subtítulo «──小学生に──» de 基本 va `### A los escolares`.
- **El prólogo**: la fecha y la firma del final («昭和二十三年三月二十五日／長崎浦上の住人／永井隆»)
  van en líneas separadas, alineadas como cierre: «25 de marzo de Shōwa 23 (1948)», «Un vecino de
  Urakami, en Nagasaki», «Takashi Nagai». La línea sobre quién pasó en limpio el manuscrito
  (吉田イサエさん) se traduce: «Pasó en limpio el manuscrito la señora Isae Yoshida.».
- **Términos de este libro**: ロザリオ → rosario; 鎖 → cadena (la de la campana en 鐘 también:
  el título juega con las dos); お告げの祈り → el ángelus; 浦上天主堂の鐘 → las campanas de la
  catedral de Urakami (la «campana de Ángelus»); 従軍司祭 → capellán militar; 神官 → sacerdote
  sintoísta (nunca «sacerdote» a secas: el diálogo de 透視室 depende de eso); 透視 → radioscopia;
  透視室 → la sala de radioscopia; 慰霊祭 → misa por los difuntos si es católico, «ceremonia por
  los difuntos» si no; 祭詞 → oración fúnebre; 煉獄 → purgatorio; 復員兵 → soldado desmovilizado;
  銭 → sen (moneda; «cinco sen»); 丸ぼうろ → *marubōro*, galleta redonda de Saga (la primera vez,
  en cursiva con la glosa en el texto); 水瓜 → sandía; へちま → esponja vegetal (lufa).
- **Palabras hoy ofensivas**: めくら → ciego (sin peyorativo); lo mismo con cualquier término de
  discapacidad o de origen que hoy hiera: se traduce con la palabra neutra actual, sin nota.
- **Nombres nuevos** (Hepburn sin macrones): プルダン神父 → el padre Prudhon (si en otro tramo
  aparece otra grafía, se unifica con esta); 山田さん → el señor Yamada; 中村君 → Nakamura;
  熊野先生 → el maestro Kumano (maestro de Nagai; «el profesor Kumano» si es en la universidad);
  井上, 山下 → Inoue, Yamashita.
- **Oraciones**: el padrenuestro y el ángelus que se rezan en 鐘 van con el texto litúrgico
  castellano habitual («Padre nuestro, que estás en el cielo, santificado sea tu nombre, venga a
  nosotros tu reino...»; «En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.»),
  partidos como en el original, cada trozo entre comillas.
- **Sonidos**: «カーン、カーン、カーン……» → «¡Tan, tan, tan...!»
- **Énfasis** (傍点 del original, perdido en el texto plano): «こま» (en 死床日記) y «今のうちに»
  van en cursiva.
- **Ciencia**: Nagai habla de rayos X, radioscopia, evolución, química (azúcar y sacarina). Se
  traduce exacto, con el término técnico castellano actual; no se corrige lo que hoy la ciencia
  dice distinto (eso lo ve la auditoría y, si hace falta, una nota del editor).

## La princesita (Burnett, *A Little Princess*, 1905, desde el inglés)

Original: Project Gutenberg n.º 146 (espejo gutenberg.pglaf.org, 1-dic-2026), partido en tramos en
`fenix_fuentes/princesita/tramos/NN_cX.txt`; la salida va en
`editorial/burnett-a-little-princess-es/NN_cX.md` (mismo nombre). Se omite el «Summary» de
Gutenberg. Novela para niños y grandes, de prosa sencilla y cálida, como *El jardín secreto*:
frases claras, sin cultismos (error 15), que un niño de diez años pueda leer en voz alta. Las rayas
largas y los «--» del original pasan a comas, paréntesis, puntos o puntos suspensivos; cursiva
(`_texto_`) → `*texto*`.

- Encabezados: cada capítulo empieza con `## <romano>. <título>` donde el original pone su número.
  Un capítulo partido en dos tramos (15a, 15b) lleva el encabezado solo en el primero. Títulos
  fijos: I. Sara; II. Una lección de francés; III. Ermengarde; IV. Lottie; V. Becky; VI. Las minas
  de diamantes; VII. Otra vez las minas de diamantes; VIII. En el desván; IX. Melquisedec;
  X. El caballero de la India; XI. Ram Dass; XII. Al otro lado de la pared; XIII. Una del pueblo;
  XIV. Lo que Melquisedec oyó y vio; XV. La Magia; XVI. La visita; XVII. «¡Es la niña!»;
  XVIII. «Traté de no serlo»; XIX. Anne. El cartel «MISS MINCHIN, Select Seminary for Young
  Ladies» → «SEÑORITA MINCHIN / Internado Selecto para Señoritas».
- Nombres sin traducir: Sara Crewe, el capitán Crewe, la señorita Minchin, la señorita Amelia,
  Ermengarde St. John (el señor St. John), Lavinia, Jessie, Lottie, Becky, Emily (la muñeca), Ram
  Dass, el señor Carrisford, el señor Carmichael (la señora Carmichael), el señor Barrow, Anne,
  monsieur Dufarge, y los apodos de la familia vecina (Montmorency, Guy Clarence, Veronica Eustacia,
  etc.). Melchisedec → Melquisedec (la rata; «la señora Melquisedec»). The Large Family → la
  Familia Numerosa. The Indian Gentleman → el caballero de la India. Missee Sahib → Missee Sahib.
  «The Little Missus» → «la Señorita Pequeña». Mr./Mrs./Miss → señor, señora, señorita; «Miss
  Sara» → «la señorita Sara».
- Glosario: show pupil → alumna modelo; parlour boarder → interna de lujo (la que tiene salita y criada propias); seminary / school → internado o colegio; schoolroom → sala de estudio; attic →
  desván, siempre; garret → buhardilla; scullery-maid → ayudante de cocina; drudge → criada para
  todo; princess → princesa; Your Highness → Alteza; the populace → el pueblo; the Bastille → la
  Bastilla; prisoner → prisionera; diamond mines → minas de diamantes; lascar → lascar; doll →
  muñeca; bun → bollo; currant buns → bollos de pasas; sixpence → seis peniques; fourpence →
  cuatro peniques; shilling → chelín; pound → libra; the Magic → la Magia (con mayúscula cuando
  Sara la nombra así); to pretend / to suppose (el juego de Sara: «Suppose...», «I pretend...») →
  «imaginar», «hacer como que», «¿y si...?», siempre del lado del juego, nunca «fingir» con
  sentido de mentira; «I tried not to be» → «Traté de no serlo».
- Tratamiento: Sara y los niños se tutean entre sí; los mayores tutean a los niños (también la
  señorita Minchin, incluso cuando la llama «señorita Crewe» con frialdad) y a Becky; los niños
  tratan de «usted» a los mayores; Becky trata a Sara de «usted» y «señorita» siempre, y Sara a
  Becky de «tú»; el capitán Crewe y Sara se tutean; Ram Dass trata a Sara de «usted»; los mayores
  entre sí, «usted». Plural: «ustedes».
- **El habla de Becky** (cockney: «makin'», «'ere», «ain't») y de la panadera: registro popular
  sencillo, con giros y sintaxis de gente humilde («la señorita es tan buena», «no hay caso»,
  «¡qué cosa más linda!»), sin formas fonéticas cortadas ni regionalismos de un país. El inglés
  chapurreado de Ram Dass, frases cortas y simples, sin deformar palabras.
- Francés: las frases que Sara dice en francés quedan en francés, en cursiva si el original las
  destaca; el texto mismo las explica o se entienden por el contexto. No se agrega nota.
- Diálogo con verbo de decir después: coma tras el cierre de comillas, también tras ? o ! (RAE):
  «¿Vienes?», preguntó. Sin verbo de decir, punto. El punto final va siempre fuera de la comilla de
  cierre, también al final del párrafo: «Es mía». / «¿Vienes?».
- Dios: mayúsculas con la regla de arriba («Dios la bendiga»; «su Dios», en boca de Ram Dass, igual
  con mayúscula). «Good God!» → «¡Dios mío!».
- Notas al pie: no se agregan; el revisor las pone después, si hacen falta.

## Vida y reino de Jesús (san Juan Eudes, *La vie et le royaume de Jésus dans les âmes chrétiennes*, 1637, desde el francés)

Original: *Œuvres complètes*, tomo I (1905), transcripción de Internet Archive, cotejada con otro
escaneo del mismo tomo; partido en 33 tramos en `fenix_fuentes/eudes-royaume/tramos/NN_pQ.txt`. La guía
completa del libro (glosario, nombres, formato) es `fenix_fuentes/eudes-royaume/GUIA_EUDES.md`, y lo
hecho, `BITACORA.md` en la misma carpeta. Lo que hay que saber para corregirlo:

- Al lector se le habla de «tú», y a Dios también. Por eso «ti», «tú» y «él» se deciden caso por
  caso: mayúscula si es Dios; minúscula si es el lector, la Virgen, el mundo o una cosa. Nueve
  tramos salieron con «ti» en minúscula para Dios: `mayusculas.py` (misma carpeta) lista los casos.
- La transcripción digital pierde frases enteras: `omisiones.py` la compara con el otro escaneo.
- Partes con `{parte}`; `### I.` para las secciones numeradas del original. Los títulos que agrupan
  secciones en la Cuarta parte y el primero de la Quinta son de esta edición (lo dice `nota.md`).
- Citas bíblicas con Navarra y salmos con la numeración actual; si el autor razona sobre una palabra
  de la Vulgata, queda su versión y la nota da la de Navarra.
