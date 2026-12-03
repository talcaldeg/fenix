// Catálogo de Proyecto Fénix. Para agregar un libro, copie una ficha y complete sus campos.
// - archivos: rutas en libros/ (solo obras que se pueden difundir libremente).
// - externos: descarga legal en otro sitio (Project Gutenberg, etc.); formato "web" = lectura en línea;
//   idioma del enlace si difiere del libro (el sitio en español no muestra nada en inglés y viceversa)
//   (así van las obras protegidas de san Josemaría, que la Fundación Studium publica en escriva.org).
// - comprar: si no hay descarga libre.
// - Una obra es UNA ficha (regla dura). Antes de agregar un libro, buscarlo por título y autor en
//   este archivo y correr `node herramientas/revisar_duplicados.js` (gen_estaticos.js también lo corre
//   y se detiene si hay duplicados). Otra traducción o idioma va en `versiones` de la misma ficha:
//   versiones: { en: { titulo, autor, anio, resumen, citas, archivos, externos, comprar, fuente,
//   imagen, editorial, parecidos } }; solo lo que cambia (editorial: null si esa versión no es de
//   Fénix). Cada sitio muestra la versión de su idioma. Una ficha que se fusiona deja su id en `alias`.
// - delibris: valoración moral de delibris.org, de 1 a 6 (6 = «Sin inconvenientes»); el texto de
//   cada nivel según el género (Literatura o Pensamiento) está en index.html. null = no está en Delibris;
//   antes de dejarlo en null, correr `node herramientas/revisar_delibris.js` (gen_estaticos.js lo corre
//   y se detiene si el índice de Delibris sí lo trae).
// - porque: «Por qué leerlo», { es, en }: 2 o 3 frases propias sobre a quién le sirve y qué gana el lector
//   (no repite el resumen). Lo de fe se audita con auditar-teologia.
// - citas: textuales, cotejadas con el texto del libro.
// - lecturaCompleta: true solo si esta edición permite difundir íntegramente el texto.
//   Texto plano y atribución en lecturas/<id>.<idioma>.json; no se hereda a otras versiones.
// - encuadernador: nombre de quien preparó la ficha (vía A de un encuadernador, sin editorial);
//   con editorial, el crédito va dentro de ese texto.
// - editorial: solo si la edición la hizo Proyecto Fénix (traducción, revisión o edición digital);
//   { es, en } dice qué se hizo. El libro aparece entonces en la sección Editorial.
// - imagen: portada en img/portadas/<id>.jpg (cuadro de dominio público), con su crédito y enlace;
//   se arma con herramientas/portadas.py, que también la pone dentro del EPUB.
//   Obra protegida con portada oficial: src es la URL de la imagen en el sitio del titular (no se copia)
//   y aviso reemplaza el «dominio público» del crédito. También lleva aviso una portada con licencia
//   libre (p. ej. una fotografía CC BY-SA de Commons): aviso dice la licencia.

window.FENIX = {
  actualizado: "2-dic-2026", // poner la fecha al cambiar el catálogo
  contacto: {
    // Destino de los formularios (FormSubmit). Cambiarlo aquí si se usa otra casilla.
    formularios: "https://formsubmit.co/ajax/talcaldeg@gmail.com",
    // Comentarios de lectores: Apps Script (herramientas/comentarios_gs/; la URL la da desplegar.py en config.json).
    comentarios: "https://script.google.com/macros/s/AKfycbzsthnO_lR1DHjpt__Ri3wVb61zcMVIfG5sKV75ND81nYWrf2H7-_TKC4sSIGYB4wi9Ag/exec",
    // Enlace de donación (Mercado Pago, PayPal, etc.). Vacío = la sección muestra "en preparación".
    donar: "https://ko-fi.com/proyectofenix"
  },
  // Exclusiva de Fénix: el único libro que no existe en ninguna otra parte (meditaciones del P. Sada,
  // antes solo en audio). Va destacado bajo el hero y con la etiqueta «Solo en Fénix» en todo el sitio.
  exclusivoFenix: "sada-trabajar-para-la-eternidad",
  // Sello «Recomendados por Fénix»: van primero en la portada y en el catálogo, en este orden.
  // Cada sitio muestra solo los de su idioma (One with Jesus no tiene versión en español).
  recomendadosFenix: ["one-with-jesus", "apologia-de-socrates", "saint-exupery-el-principito", "imitacion-de-cristo", "historia-de-un-alma", "confesiones"],

  libros: [
    {
      "id": "ribadeneyra-flos-sanctorum",
      "titulo": "Flos sanctorum",
      "autor": "Pedro de Ribadeneyra",
      "anio": "1790",
      "idioma": "es",
      "categoria": "lectura",
      "recomendado": false,
      "resumen": {
        "es": "Vidas de santos ordenadas a lo largo del año, con la vida de Cristo y la de su Madre al comienzo. El impreso de Barcelona de 1790 conserva las ampliaciones de Juan Eusebio Nieremberg, Francisco García y Andrés López Guerrero. Consta de tres tomos, de cuatro meses cada uno."
      },
      "porque": {
        "es": "Para leer la vida del santo de cada día, según el santoral de su tiempo, o recorrer de principio a fin el santoral que leyeron generaciones de cristianos de lengua española. Ribadeneyra cuenta con viveza mártires, ermitaños, obispos y fundadores, y saca de cada vida algo que imitar."
      },
      "editorial": {
        "es": "Edición tipográfica íntegra de Proyecto Fénix, con los tres tomos en un solo volumen, sobre el impreso de Barcelona de 1790, con la ortografía puesta al día y las citas del margen como notas al pie."
      },
      "fuente": {
        "texto": "Barcelona, imprenta de los consortes Sierra, Olivér y Marti, 1790. Tolosana, ejemplar Res Cap A 862.1 RIB 1–3.",
        "url": "https://tolosana.univ-toulouse.fr/fr/notice/060713607"
      },
      "archivos": {
        "epub": "libros/ribadeneyra-flos-sanctorum.epub",
        "pdf": "libros/ribadeneyra-flos-sanctorum.pdf"
      },
      "delibris": null,
      "parecidos": [
        "imitacion-de-cristo",
        "historia-de-un-alma",
        "combate-espiritual"
      ],
      "imagen": {
        "src": "img/portadas/ribadeneyra-flos-sanctorum.jpg",
        "credito": {
          "es": "Fra Angelico, «Cristo glorificado en la corte del cielo» (detalle), 1423-1424"
        },
        "url": "https://commons.wikimedia.org/wiki/File:Beato_angelico,_cristo_glorificato_nella_corte_del_paradiso,_1423-24,_da_s._domenico,_fiesole_08.jpg"
      }
    },
    {
      "id": "shelley-frankenstein",
      "titulo": "Frankenstein o el moderno Prometeo",
      "autor": "Mary Shelley",
      "anio": "1818",
      "idioma": "es",
      "categoria": "novela",
      "recomendado": false,
      "resumen": {
        "es": "En medio del hielo ártico, el capitán Robert Walton recoge a un viajero exhausto. Se llama Víctor Frankenstein y ha llegado hasta allí persiguiendo al ser al que un día dio vida y que después abandonó. A bordo, Víctor le cuenta qué lo llevó a darle vida y qué sucedió cuando su criatura le pidió que la escuchara."
      },
      "porque": {
        "es": "Mary Shelley hace que el capitán, el inventor y la criatura cuenten por turnos lo que han vivido. Escuchar a los tres cambia el sentido de una misma historia. ¿Qué le debe Víctor al ser que trajo al mundo?"
      },
      "editorial": {
        "es": "Traducción propia de Proyecto Fénix, cotejada con el texto inglés de la primera edición de 1818. Conserva los tres volúmenes, el prefacio y las cartas de Walton."
      },
      "fuente": {
        "texto": "Primera edición inglesa, Londres, 1818. Transcripción de Project Gutenberg, n.º 41445.",
        "url": "https://www.gutenberg.org/ebooks/41445"
      },
      "imagen": {
        "src": "img/portadas/shelley-frankenstein.jpg",
        "credito": {
          "es": "Caspar David Friedrich, «El mar de hielo», 1823-1824"
        },
        "url": "https://commons.wikimedia.org/wiki/File:Caspar_David_Friedrich_-_Das_Eismeer.jpg"
      },
      "archivos": {
        "epub": "libros/shelley-frankenstein.epub",
        "pdf": "libros/shelley-frankenstein.pdf"
      },
      "delibris": {
        "valor": 6,
        "genero": "Literatura",
        "url": "https://www.delibris.org/es/frankenstein-o-el-moderno-prometeo"
      },
      "parecidos": [
        "melville-moby-dick",
        "verne-la-isla-misteriosa",
        "thompson-shelley"
      ]
    },
    {
      "id": "tolstoi-guerra-y-paz",
      "titulo": "Guerra y paz",
      "autor": "Lev Tolstói",
      "anio": "1869",
      "idioma": "es",
      "categoria": "novela",
      "recomendado": false,
      "resumen": {
        "es": "Pierre Bezújov recibe de improviso una herencia inmensa. El príncipe Andréi Bolkonski deja a su mujer encinta para ir a la guerra. Natasha Rostova, aún una niña cuando empieza la novela, crece entre bailes, canciones y las deudas de su familia. Sus vidas se cruzan desde los salones de Petersburgo hasta la retirada de Moscú en 1812."
      },
      "porque": {
        "es": "Tolstói cuenta lo que un soldado alcanza a ver entre el humo y lo que, años después, un historiador cree que ocurrió en ese mismo campo. También sabe cuánto puede cambiar una vida en el trayecto de un carruaje, durante un baile o al pie de una cama. La novela invita a mirar ambas escalas a la vez."
      },
      "editorial": {
        "es": "Traducción propia de Proyecto Fénix a partir del original ruso y sus pasajes en francés. Edición íntegra en cuatro tomos y un epílogo en dos partes, con notas y un segundo cotejo contra el original."
      },
      "fuente": {
        "texto": "Obras completas, tomos 9 a 12. Edición digital de Tolstoy.ru",
        "url": "https://tolstoy.ru/creativity/fiction/1071/"
      },
      "imagen": {
        "src": "img/portadas/tolstoi-guerra-y-paz.jpg",
        "credito": {
          "es": "Vasili Vereshchaguin, «Ante Moscú, a la espera de la delegación de los boyardos»"
        },
        "url": "https://commons.wikimedia.org/wiki/File:In_front_of_Moscow_-_Waiting_for_the_boyards_deputation.jpg"
      },
      "archivos": {
        "epub": "libros/tolstoi-guerra-y-paz.epub",
        "pdf": "libros/tolstoi-guerra-y-paz.pdf"
      },
      "delibris": {
        "valor": 6,
        "genero": "Literatura",
        "url": "https://www.delibris.org/es/guerra-y-paz-0"
      },
      "citas": [
        "«Si todos hicieran la guerra solo por sus propias convicciones, no habría guerra», dijo.",
        "La historia, es decir, la vida inconsciente, común, de enjambre de la humanidad, se sirve de cada minuto de la vida de los zares como instrumento para sus propios fines.",
        "Ahora, hace ya mucho que los protagonistas de 1812 dejaron sus puestos, sus intereses personales se desvanecieron sin dejar rastro y solo tenemos ante nosotros los resultados históricos de aquel tiempo."
      ]
    },
    {
      "id": "becquer-rimas",
      "titulo": "Rimas",
      "autor": "Gustavo Adolfo Bécquer",
      "anio": "1871",
      "idioma": "es",
      "categoria": "poesia",
      "recomendado": false,
      "resumen": {
        "es": "Setenta y seis poemas sobre la poesía, el amor, el desengaño y la pérdida. La edición de 1885 reúne versos como los de las golondrinas, la pupila azul y el mundo que cabe en una mirada."
      },
      "porque": {
        "es": "Para leer un poema de una sentada y volver a él otro día. El índice permite saltar directamente a cada rima, tanto si ya conoces el número como si quieres recorrer el libro en orden."
      },
      "imagen": {
        "src": "img/portadas/becquer-rimas.jpg",
        "credito": {
          "es": "Valeriano Domínguez Bécquer, «Retrato de Gustavo Adolfo Bécquer (1862)»"
        },
        "url": "https://commons.wikimedia.org/wiki/File:Gustavo_Adolfo_B%C3%A9cquer_(Valeriano_Dom%C3%ADnguez_B%C3%A9cquer).jpg"
      },
      "citas": [
        "Por una mirada, un mundo;",
        "Poesía... eres tú.",
        "Volverán las oscuras golondrinas"
      ],
      "externos": [
        {
          "formato": "web",
          "texto": "Wikisource",
          "url": "https://es.wikisource.org/wiki/Rimas_(B%C3%A9cquer,_1885)"
        },
        {
          "formato": "epub",
          "texto": "Asociación Mestre Mateo",
          "url": "https://www.mestremateo.org/media/biblioteca/obras/rimas.epub"
        },
        {
          "formato": "pdf",
          "texto": "Asociación Mestre Mateo",
          "url": "https://www.mestremateo.org/media/biblioteca/obras/rimas.pdf"
        }
      ],
      "fuente": {
        "texto": "Obras, Fernando Fe, 1885, tomo III · Wikisource",
        "url": "https://es.wikisource.org/wiki/Rimas_(B%C3%A9cquer,_1885)"
      },
      "lecturaCompleta": true,
      "delibris": { "valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/rimas-5" },
      "parecidos": [
        "dario-cantos-de-vida-y-esperanza",
        "dario-azul"
      ]
    },
    {
      "id": "platon-criton",
      "titulo": "Critón o el deber",
      "autor": "Platón (trad. Patricio de Azcárate)",
      "anio": "1871",
      "idioma": "es",
      "categoria": "ensayo",
      "recomendado": false,
      "resumen": {
        "es": "Critón visita a Sócrates en la cárcel y le propone escapar de la condena. Antes de aceptar, Sócrates le pide que examinen si huir sería justo."
      },
      "porque": {
        "es": "Se lee bien después de la Apología de Sócrates: allí Sócrates se defiende ante sus jueces; aquí, ante un amigo, debe decidir qué hacer con la sentencia. Es una forma breve de entrar a los diálogos de Platón."
      },
      "imagen": {
        "src": "img/portadas/platon-criton.jpg",
        "credito": {
          "es": "Jean-François-Pierre Peyron, «La muerte de Sócrates»"
        },
        "url": "https://commons.wikimedia.org/wiki/File:Jean-Fran%C3%A7ois-Pierre_Peyron_-_The_Death_of_Socrates_-_WGA17397.jpg"
      },
      "citas": [
        "¿Es cierto que jamás se pueden cometer injusticias?",
        "¿No admites igualmente, que vivir bien no es otra cosa que vivir como lo reclaman la probidad y la justicia?",
        "¿un hombre que ha prometido una cosa justa, debe cumplirla o faltar a ella?"
      ],
      "externos": [
        {
          "formato": "web",
          "texto": "Filosofía en español",
          "url": "https://www.filosofia.org/cla/pla/azc01091.htm"
        }
      ],
      "fuente": {
        "texto": "Obras completas, tomo I, Madrid, 1871 · Filosofía en español",
        "url": "https://www.filosofia.org/cla/pla/azc01091.htm"
      },
      "lecturaCompleta": true,
      "delibris": null,
      "parecidos": [
        "apologia-de-socrates",
        "jenofonte-apologia-de-socrates"
      ]
    },
    {
      id: "belloc-cuentos-moraleja",
      titulo: "Cuentos con moraleja para niños",
      autor: "Hilaire Belloc",
      anio: "1907",
      idioma: "es",
      categoria: "poesia",
      recomendado: false,
      resumen: {
        es: "Once cuentos en verso, con sus moralejas, sobre niños que pagan caro un mal hábito: Jim, que se suelta de la mano de la niñera en el zoológico y se lo come un león; Henry King, que masca cordel; Matilda, que miente tanto que nadie le cree cuando de verdad hay incendio; Rebecca, que da portazos, y otros más. Belloc parodia los libros de advertencia para niños del siglo XIX con castigos desmedidos contados con toda seriedad, y el humor nace de ese contraste. Con los 86 dibujos de B. T. B. en el lugar que ocupan en la edición de 1907.",
        en: "Eleven tales in verse, with their morals, about children who pay dearly for a bad habit: Jim, who lets go of his nurse's hand at the zoo and is eaten by a lion; Henry King, who chews string; Matilda, who lies so much that nobody believes her when there really is a fire; Rebecca, who slams doors, and others. Belloc parodies the nineteenth-century cautionary books for children with outsized punishments told with perfect gravity, and the humour comes from that contrast. With the 86 drawings by B. T. B. in the places they hold in the 1907 edition."
      },
      porque: {"es":"Para leer en voz alta, con niños o sin ellos. Los versos riman y tienen ritmo marcado, y cada cuento se lee en pocos minutos. Es humor serio en la forma y disparatado en el fondo, con moralejas que parecen solemnes y se ríen de sí mismas; los dibujos de B. T. B. son la mitad de la gracia.","en":"To read aloud, with children or without them. The verses rhyme and keep a strong beat, and each tale takes a few minutes. It is humour that is grave in form and absurd in substance, with morals that sound solemn and laugh at themselves; B. T. B.'s drawings are half the fun."},
      imagen: { src: "img/portadas/belloc-cuentos-moraleja.jpg", credito: { es: "B. T. B. (Basil Temple Blackwood), Jim y el león, portadilla de Cautionary Tales for Children, 1907", en: "B. T. B. (Basil Temple Blackwood), Jim and the lion, frontispiece of Cautionary Tales for Children, 1907" }, url: "https://archive.org/details/cautionarytalesf00belluoft" },
      citas: [
        "¿Que si es cierto? No es verdad. / Y si lo fuera, ¡qué calamidad / para nosotros, en realidad, / que casi todo el día, en efecto, / hacemos algo no muy correcto!",
        "Pues cada vez que «¡Fuego!» gritaba, / solo «¡Mentirosilla!» escuchaba.",
        "«¡Oh, amigos, aprendan de mi pena, / que desayuno, almuerzo, té y cena / es cuanto el cuerpo humano requiere...». / Y en eso el mísero niño muere.",
        "Su padre, que nunca se alteró, / pidió a los niños, con voz estable, / mirar de James el fin miserable / y a la niñera nunca soltar, / por miedo a algo peor encontrar."
      ],
      archivos: { epub: "libros/belloc-cuentos-con-moraleja.epub", pdf: "libros/belloc-cuentos-con-moraleja.pdf" },
      editorial: {
        es: "Traducción nueva de Proyecto Fénix, en verso rimado, directa del inglés de 1907, con los 86 dibujos de B.T.B.",
        en: "A new Proyecto Fénix translation, in rhyming verse, made directly from the 1907 English, with the 86 drawings by B.T.B."
      },
      fuente: { texto: "Cautionary Tales for Children (1907), Project Gutenberg, libro n.º 27424 (dominio público)", url: "https://www.gutenberg.org/ebooks/27424" },
      delibris: { valor: 6, genero: "Literatura", url: "https://www.delibris.org/es/cautionary-tales" },
      parecidos: ["lope-la-gatomaquia", "saint-exupery-el-principito", "cervantes-viaje-al-parnaso"]
    },
    {
      id: "marmion-vida-del-alma",
      titulo: "Jesucristo, vida del alma",
      autor: "Beato Columba Marmion, O.S.B.",
      anio: "1914",
      idioma: "es",
      categoria: "lectura",
      recomendado: true,
      resumen: {
        es: "Las conferencias del abad de Maredsous sobre el centro de la vida cristiana: Dios nos llama a ser sus hijos en Cristo. La primera parte expone el plan divino (Cristo modelo, redentor y fuente de toda gracia; la Iglesia, su Cuerpo; el Espíritu Santo). La segunda muestra cómo esa vida nace en el bautismo, se apoya en la fe y crece por la muerte al pecado, la Eucaristía, la oración, la caridad y la devoción a la Virgen. Una de las grandes síntesis de teología espiritual del siglo XX.",
        en: "The conferences of the abbot of Maredsous on the heart of Christian life: God calls us to be His children in Christ. Part one sets out the divine plan (Christ as model, redeemer and source of all grace; the Church, His Body; the Holy Spirit). Part two shows how this life is born in baptism, rests on faith and grows through death to sin, the Eucharist, prayer, charity and devotion to Our Lady. One of the great syntheses of spiritual theology of the 20th century."
      },
      porque: {"es":"Para quien quiere entender qué significa ser hijo de Dios más allá de la frase hecha. Marmion ordena la vida cristiana desde su centro, que es Cristo, y ayuda a ver cada práctica, la Misa, la oración, el esfuerzo diario, como parte de un solo plan. Se lee con calma, de a una conferencia.","en":"For anyone who wants to understand what it means to be a child of God beyond the stock phrase. Marmion arranges the Christian life around its centre, Christ, and helps the reader see each practice, the Mass, prayer, daily effort, as part of a single plan. It is best read slowly, one conference at a time."},
      imagen: { src: "img/portadas/marmion-vida-del-alma.jpg", credito: { es: "Cristo Pantocrátor, icono del monasterio de Santa Catalina del Sinaí, siglo VI", en: "Christ Pantocrator, icon from Saint Catherine's Monastery, Sinai, 6th century" }, url: "https://commons.wikimedia.org/wiki/File:CHRIST_PANTOCRATOR-SINAI(6th_Century).jpg" },
      citas: [
        "Toda nuestra santidad se reduce a participar, por la gracia, de la filiación divina de Cristo Jesús, a ser por la adopción sobrenatural lo que Cristo es por naturaleza.",
        "«El cristiano es otro Cristo». Esta es, en efecto, la definición del cristiano que ha dado toda la tradición, si no en términos propios, al menos en expresión equivalente.",
        "Cristo es la única fuente de la vida sobrenatural; toda nuestra actividad, toda nuestra existencia, solo tienen valor para la vida eterna en la medida en que estamos unidos a Cristo por la gracia.",
        "Creer en la divinidad de Jesucristo es, pues, el medio que nos pone en contacto con Cristo, fuente de toda vida y de toda gracia."
      ],
      archivos: { epub: "libros/marmion-jesucristo-vida-del-alma.epub", pdf: "libros/marmion-jesucristo-vida-del-alma.pdf" },
      editorial: {
        es: "Traducción nueva de Proyecto Fénix, hecha desde el original francés de 1914, con el prefacio del cardenal Mercier, la advertencia del autor y las diecinueve conferencias, las notas del autor y notas del editor que identifican sus citas y aclaran con el Catecismo una docena de pasajes, y la traducción de todas sus citas en latín; revisada en sus pasajes doctrinales; preparada con ayuda de inteligencia artificial, con nota de la edición.",
        en: "A new Proyecto Fénix translation, made from the 1914 French original, with Cardinal Mercier's preface, the author's foreword and the nineteen conferences, the author's notes and editor's notes that identify his quotations and clarify a dozen passages with the Catechism, and translations of all his Latin quotations; reviewed in its doctrinal passages; prepared with the help of artificial intelligence, with an edition note."
      },
      fuente: { texto: "Le Christ, vie de l'âme (Maredsous, 1914), original francés escaneado por la Biblioteca municipal de Lyon (dominio público)", url: "https://numelyo.bm-lyon.fr/BML:BML_00GOO0100137001104814061" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/jesucristo-vida-del-alma-christ-life-soul" },
      parecidos: ["one-with-jesus", "imitacion-de-cristo", "presencia-de-dios"]
    },
    {
      id: "nagai-kono-ko-wo-nokoshite",
      titulo: "Dejar a esta niña",
      autor: "Takashi Nagai",
      anio: "1948",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "Memorias y meditaciones de Takashi Nagai (1908-1951), médico radiólogo católico de Nagasaki. Viudo desde la bomba atómica de 1945 y enfermo de leucemia por la radiación, escribe en 1948, desde su cama en una casita de dos tatamis, para sus dos hijos, Makoto y Kayano, que quedarán huérfanos. En cuarenta secciones breves habla de la providencia, de la vida de los huérfanos, de la fe, de la ciencia y de la muerte, y de cómo criar a unos niños que no tendrán padre.",
        en: "Memoirs and meditations by Takashi Nagai (1908-1951), a Catholic radiologist from Nagasaki. A widower since the atomic bomb of 1945 and ill with leukemia from the radiation, he writes in 1948, from his bed in a two-tatami hut, for his two children, Makoto and Kayano, who will be left orphans. In forty short sections he speaks of providence, of the life of orphans, of faith, of science and of death, and of how to raise children who will have no father."
      },
      porque: {"es": "Para cuando te toque acompañar a alguien, o sostenerte tú, en una pérdida que no tiene arreglo. Nagai escribe como médico y como padre, con humor suave y sin adornos, y da razones concretas para confiar en Dios cuando todo lo demás se ha perdido. Se lee en secciones breves, de a una.", "en": "For when it falls to you to stand beside someone, or to hold yourself up, in a loss that cannot be mended. Nagai writes as a physician and as a father, with gentle humour and no ornament, and gives concrete reasons to trust in God when everything else has been lost. It is read in short sections, one at a time."},
      imagen: { src: "img/portadas/nagai-kono-ko-wo-nokoshite.jpg", credito: { es: "Takashi Nagai, Niño entre las ruinas de Urakami, dibujo de la portadilla de Kono ko wo nokoshite, 1948", en: "Takashi Nagai, Child among the ruins of Urakami, frontispiece drawing of Kono ko wo nokoshite, 1948" }, url: "https://www.aozora.gr.jp/cards/000924/card49192.html" },
      citas: [
        "¡Dejar a esta niña, y tener que irme muy pronto de este mundo!",
        "Como ha olvidado el olor de su madre, añora al menos el de su padre, y espera a verme dormido para acercarse a escondidas: ¡qué conmovedora es el alma de una criatura!",
        "Dicen que hasta el árbol seco, mientras no cae, da cobijo en el hueco de su tronco a los pajarillos y los resguarda de la lluvia y del viento."
      ],
      archivos: { epub: "libros/nagai-dejar-a-esta-nina.epub", pdf: "libros/nagai-dejar-a-esta-nina.pdf" },
      editorial: {
        es: "Primera traducción al castellano, de Proyecto Fénix, hecha directamente del japonés de 1948, con los dibujos del autor y dos fotografías de la primera edición, notas que identifican sus citas bíblicas y aclaran con el Catecismo una docena de pasajes; revisada en sus pasajes doctrinales; preparada con ayuda de inteligencia artificial, con nota de la edición.",
        en: "First Spanish translation, by Proyecto Fénix, made directly from the Japanese of 1948, with the author's drawings and two photographs from the first edition, notes that identify his biblical quotations and clarify a dozen passages with the Catechism; reviewed in its doctrinal passages; prepared with the help of artificial intelligence, with an edition note."
      },
      fuente: { texto: "この子を残して (Kōdansha, 1948), texto de Aozora Bunko, tarjeta 49192 (dominio público)", url: "https://www.aozora.gr.jp/cards/000924/card49192.html" },
      delibris: null,
      parecidos: ["historia-de-un-alma", "preparacion-para-la-muerte", "imitacion-de-cristo"]
    },
    {
      id: "nagai-rozario-no-kusari",
      titulo: "La cadena del rosario",
      autor: "Takashi Nagai",
      anio: "1948",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "Ensayos y apuntes de Takashi Nagai (1908-1951), médico radiólogo cristiano de Nagasaki. Viudo desde la bomba atómica de 1945 y enfermo de leucemia por la radiación, escribe desde su cama, entre las ruinas de Urakami, cuarenta y seis textos breves: la choza donde vive con sus hijos Makoto y Kayano, la campana de la catedral que vuelve a sonar, la amistad inesperada con un capitán estadounidense, la ciencia y la fe, y una muerte cercana vivida como esperanza.",
        en: "Essays and notes by Takashi Nagai (1908-1951), a Christian radiologist from Nagasaki. A widower since the atomic bomb of 1945 and ill with leukemia from the radiation, he writes from his bed among the ruins of Urakami forty-six short pieces: the hut where he lives with his children Makoto and Kayano, the cathedral bell that rings again, an unexpected friendship with an American captain, science and faith, and a death close at hand lived as hope."
      },
      porque: {"es": "Para cuando te toque vivir una pérdida enorme y quieras ver cómo se sigue de pie. Nagai escribe entre escombros y con la muerte a la vista, sin quejarse y con humor, y encuentra razones para dar gracias. Son textos breves, para leer de a uno, y entre ellos está el del capitán estadounidense que le manda café.", "en": "For when you face an enormous loss and want to see how someone keeps standing. Nagai writes among ruins and with death in sight, without complaint and with humour, and finds reasons to give thanks. The pieces are short, to be read one at a time, and among them is the one about the American captain who sends him coffee."},
      imagen: { src: "img/portadas/nagai-rozario-no-kusari.jpg", credito: { es: "Kawahara Keiga, Vista de la bahía de Nagasaki, h. 1820", en: "Kawahara Keiga, View of Nagasaki Bay, c. 1820" }, url: "https://commons.wikimedia.org/wiki/File:Kawahara_Nagasaki.jpg" },
      citas: [
        "Lo que ocupa ahora mi corazón es un solo pensamiento: «para la gloria de Dios».",
        "La novia, la novia que pronto vendrá a mí, es la muerte. [...] San Francisco llamó hermano a la muerte. Yo quiero llamarla esposa.",
        "Sin sentir fronteras, sin ser consciente de la diferencia entre pueblo vencedor y pueblo vencido, olvidando incluso que éramos desconocidos que no volverían a verse, simplemente puso en práctica al pie de la letra la enseñanza de Cristo: «que se amen unos a otros»."
      ],
      archivos: { epub: "libros/nagai-la-cadena-del-rosario.epub", pdf: "libros/nagai-la-cadena-del-rosario.pdf" },
      editorial: {
        es: "Traducción de Proyecto Fénix, hecha directamente del japonés de 1948, con notas que identifican sus citas bíblicas y aclaran con el Catecismo unos pocos pasajes; revisada en sus pasajes doctrinales; preparada con ayuda de inteligencia artificial, con nota de la edición. Existió una traducción de 1952, hoy inaccesible.",
        en: "Translation by Proyecto Fénix, made directly from the Japanese of 1948, with notes that identify its biblical quotations and clarify a few passages with the Catechism; reviewed in its doctrinal passages; prepared with the help of artificial intelligence, with an edition note. A translation of 1952 once existed and is no longer accessible."
      },
      fuente: { texto: "ロザリオの鎖 (Chūō Shuppansha, 1959; primera edición, 1948), texto de Aozora Bunko, tarjeta 54870 (dominio público)", url: "https://www.aozora.gr.jp/cards/000924/card54870.html" },
      delibris: null,
      parecidos: ["nagai-kono-ko-wo-nokoshite", "historia-de-un-alma", "preparacion-para-la-muerte"]
    },
    {
      id: "one-with-jesus",
      titulo: "La vida de identificación con Cristo Jesús",
      autor: "Paul de Jaegher, S.J.",
      anio: "1927",
      idioma: "es",
      categoria: "lectura",
      recomendado: true,
      resumen: {
        es: "Un libro breve y luminoso sobre la «vida de identificación» con Cristo: dejar que Jesús, presente en el alma por la gracia, viva y ame en nosotros. El autor insiste en que esta unión se apoya en la presencia real de Dios en el alma en gracia, no en una simple amistad o imitación exterior, y la recorre desde los comienzos hasta su plenitud, con propósitos para la práctica. Termina con la oración para unirse a Jesús que está en la sección de oraciones. Traducción nueva de Proyecto Fénix, publicada con permiso de los jesuitas de Flandes y de los Países Bajos.",
        en: "A short, luminous book on the «life of identification» with Christ: letting Jesus, present in the soul by grace, live and love in us. The author insists that this union rests on God's real indwelling in the soul in grace, not on mere friendship or outward imitation, and follows it from its beginnings to its fullness, with resolutions for practice. It closes with the prayer to unite oneself to Jesus found in the prayers section. A new Proyecto Fénix translation, published with the permission of the Jesuits of Flanders and the Netherlands."
      },
      porque: {"es":"Para quien ya reza y siente que su relación con Cristo se ha quedado en la admiración o en la costumbre. El libro propone algo más hondo: dejar que Él viva en uno. Es corto y se lee en pocas sesiones, pero conviene volver sobre sus páginas con lápiz en mano, porque pide ser meditado.","en":"For the reader who already prays and feels that the bond with Christ has settled into admiration or habit. The book proposes something deeper: letting Him live in us. It is short and can be read in a few sittings, but it rewards a second pass with a pencil in hand, because it asks to be meditated."},
      imagen: { src: "img/portadas/one-with-jesus-es.jpg", credito: { es: "Francisco Ribalta, «Cristo abrazando a san Bernardo», c. 1625", en: "Francisco Ribalta, «Christ Embracing Saint Bernard», c. 1625" }, url: "https://commons.wikimedia.org/wiki/File:Francisco_Ribalta_001.jpg" },
      citas: [
        "Secundando poderosamente la acción de Dios, no tardarán en llegar a ser otros Cristos.",
        "Que yo, plenamente identificado contigo, llegue a ser para Ti como otra humanidad.",
        "Toda mi vida espiritual se resume, pues, en morir a mí mismo por amor a Jesús, para dejarlo vivir y amar en mí.",
        "Hijo mío, dame tu corazón, para que por él y en él, unido a tu vida, yo ame, o más bien amemos ardientemente al Padre."
      ],
      archivos: { epub: "libros/de-jaegher-la-vida-de-identificacion.epub", pdf: "libros/de-jaegher-la-vida-de-identificacion.pdf" },
      editorial: { es: "Traducción nueva de Proyecto Fénix, hecha desde el original francés de 1927 (reimpresión de las Éditions du Cerf de 1933), con el prefacio, los cuatro capítulos, la conclusión, los propósitos de la práctica y la oración final (esta, tomada de la edición inglesa), las notas del autor y notas del editor, revisada en sus pasajes doctrinales contra el Catecismo; preparada con ayuda de inteligencia artificial, con nota de la edición y portada nueva. Se publica gratis con permiso de los jesuitas de Flandes y de los Países Bajos, titulares de los derechos.", en: "A new Proyecto Fénix translation, made from the 1927 French original (the 1933 Éditions du Cerf reprint), with the preface, the four chapters, the conclusion, the resolutions for practice and the closing prayer (taken from the English edition), the author's notes and editor's notes, reviewed in its doctrinal passages against the Catechism; prepared with the help of artificial intelligence, with an edition note and a new cover. Published free of charge with the permission of the Jesuits of Flanders and the Netherlands, who hold the rights." },
      fuente: { texto: "Traducción de Proyecto Fénix desde el original francés La vie d'identification au Christ Jésus (Éditions du Cerf, 1927), con permiso de los jesuitas de Flandes y de los Países Bajos; gratis y sin fines comerciales", url: "https://openlibrary.org/books/OL19365897M" },
      delibris: null,
      versiones: {
        en: {
          titulo: "One with Jesus: The Life of Identification with Christ",
          autor: "Paul de Jaegher, S.J.",
          anio: "1929",
          imagen: { src: "img/portadas/one-with-jesus.jpg", credito: { es: "Francisco Ribalta, «Cristo abrazando a san Bernardo», c. 1625", en: "Francisco Ribalta, «Christ Embracing Saint Bernard», c. 1625" }, url: "https://commons.wikimedia.org/wiki/File:Francisco_Ribalta_001.jpg" },
          citas: [
            "Powerfully seconding the action of God, it will not be long before they become other Christs.",
            "May I, fully identified with You, become like another humanity to You.",
            "My whole spiritual life may then be summed up in dying to self, through love of Jesus, so that he may live and love in me.",
            "My son, give me your heart, that in you and through you, in a life of union I may love, or rather we may love the Father ardently."
          ],
          archivos: {},
          comprar: [
            { texto: "Barnes & Noble", url: "https://www.barnesandnoble.com/w/one-with-jesus-paul-de-jaegher/1140532926" },
            { texto: "Amazon (ISBN 9781989905890)", url: "https://www.amazon.com/s?k=9781989905890" }
          ],
          fuente: { texto: "English translation of 1929 (Burns Oates); Newman Press reprint, 1953", url: "https://openlibrary.org/books/OL19427278M" },
          editorial: null
        }
      },
      parecidos: ["marmion-vida-del-alma", "imitacion-de-cristo", "presencia-de-dios"]
    },
    {
      id: "tardif-jesus-esta-vivo",
      titulo: "Jesús está vivo",
      autor: "P. Emiliano Tardif, M.S.C., y José H. Prado Flores",
      anio: "1984",
      idioma: "es",
      categoria: "lectura",
      resumen: {
        es: "El testimonio del padre Emiliano Tardif, misionero del Sagrado Corazón en República Dominicana. En 1973 una tuberculosis lo obligó a volver a Canadá y, según cuenta, sanó de forma inesperada después de que un grupo de la Renovación Carismática rezara por él. El libro, escrito con José H. Prado Flores, narra cómo nació de ahí su ministerio de predicación y oración por los enfermos, primero en Nagua y Pimentel, y explica la curación física, la interior y la del espíritu, que pasa por la reconciliación, junto con lo que la sostiene después: los sacramentos, la oración, la Palabra de Dios, la comunidad y el servicio.",
        en: "The testimony of Fr. Emiliano Tardif, a Missionary of the Sacred Heart in the Dominican Republic. In 1973 tuberculosis forced him back to Canada and, by his own account, he was unexpectedly healed after a Charismatic Renewal prayer group prayed over him. The book, written with José H. Prado Flores, tells how his ministry of preaching and praying for the sick grew from there, first in Nagua and Pimentel, and explains physical healing, inner healing and the healing of the spirit through reconciliation, together with what sustains it afterwards: the sacraments, prayer, the Word of God, community and service."
      },
      porque: {"es":"Para quien cree en Dios pero lo siente lejano, o piensa que Jesús ya no actúa hoy como en el Evangelio. Es un relato sencillo, de primera mano, que se lee en una tarde y anima a rezar con más confianza. También sirve a quien acompaña a un enfermo: trae oraciones por la curación física e interior, sin prometer que toda oración la obtenga.","en":"For anyone who believes in God but feels Him distant, or thinks Jesus no longer acts today as He did in the Gospel. It is a simple, first-hand account that can be read in an afternoon and encourages more trusting prayer. It also helps those who care for the sick: it includes prayers for physical and inner healing, without promising that every prayer will obtain it."},
      imagen: { src: "img/portadas/tardif-jesus-esta-vivo.jpg", credito: { es: "Carl Bloch, «Curación del ciego», 1871", en: "Carl Bloch, «Healing of the Blind Man», 1871" }, url: "https://commons.wikimedia.org/wiki/File:Healing_of_the_Blind_Man_by_Jesus_Christ.jpg" },
      citas: [
        "Es imposible dejar de hablar de lo que se ha visto y oído.",
        "Es un grito que se levanta dando esperanza a todos aquellos que se atreven a creer que el Jesús que murió en la cruz ha resucitado y está vivo.",
        "Pero mi confianza estaba en Jesús, que es el mismo, ayer, hoy y siempre.",
        "Siempre que le pedimos perdón al Señor, sea lo que sea, Él nos perdona. Él jamás se escandaliza de nuestros pecados."
      ],
      archivos: {},
      comprar: [
        { texto: "Buscalibre (ISBN 9788428511247)", url: "https://www.buscalibre.cl/libros/search?q=9788428511247" },
        { texto: "Amazon (ISBN 9788428511247)", url: "https://www.amazon.com/s?k=9788428511247" }
      ],
      fuente: { texto: "Imprimatur del arzobispo de Santo Domingo, 1984; edición de San Pablo (obra protegida por derechos de autor)", url: "https://openlibrary.org/works/OL34833242W" },
      delibris: null,
      parecidos: ["marmion-vida-del-alma", "imitacion-de-cristo", "one-with-jesus"]
    },
    {
      id: "imitacion-de-cristo",
      titulo: "Imitación de Cristo o menosprecio del mundo",
      autor: "Tomás de Kempis (trad. fray Luis de Granada)",
      anio: "c. 1418",
      idioma: "es",
      categoria: "lectura",
      recomendado: true,
      resumen: {
        es: "El clásico de la devoción moderna, en cuatro libros: consejos para la vida espiritual, la vida interior, el consuelo interior en diálogo con Cristo y el Santísimo Sacramento. Frases cortas, directas, para leer de a poco y volver a ellas toda la vida. Esta es la traducción de fray Luis de Granada, con su prólogo, transcrita en 2009 de una edición de 1817 con la ortografía modernizada; donde a esa edición le faltaban páginas, se usó la traducción del P. Juan Eusebio Nieremberg, como explica la nota inicial de esta edición.",
        en: "The classic of the devotio moderna, in four books: counsels for the spiritual life, the interior life, inward consolation in dialogue with Christ, and the Blessed Sacrament. Short, direct sentences, to be read slowly and returned to for a lifetime. This is the Spanish translation by Fray Luis de Granada, with his prologue, transcribed in 2009 from an 1817 edition with modernized spelling; where that edition had missing pages, the translation of Fr. Juan Eusebio Nieremberg is used, as the opening note of this edition explains."
      },
      porque: {"es":"Para quien busca un libro de cabecera que no se agote: sus frases cortas caben en cinco minutos y dan para pensar todo el día. Sirve en épocas de cansancio o de dispersión, porque devuelve la atención a lo esencial sin discursos largos. Se abre en cualquier página y siempre dice algo.","en":"For anyone looking for a bedside book that never runs dry: its short sentences fit into five minutes and give enough to think about all day. It helps in seasons of tiredness or distraction, because it brings attention back to the essential without long speeches. It can be opened at any page and always has something to say."},
      imagen: { src: "img/portadas/imitacion-de-cristo.jpg", credito: { es: "El Greco, «Cristo con la cruz», c. 1590", en: "El Greco, «Christ Carrying the Cross», c. 1590" }, url: "https://commons.wikimedia.org/wiki/File:El_Greco_-_Christ_Carrying_the_Cross_-_Google_Art_Project.jpg" },
      citas: [
        "Vanidad de vanidades y todo vanidad, sino amar y servir a sólo Dios.",
        "Ciertamente el día del juicio no nos preguntarán qué leímos, mas qué hicimos; ni cuan bien hablamos, mas cuán honestamente vivimos.",
        "Porque el hombre propone, mas Dios dispone; y no es en mano del hombre su camino.",
        "Estar sin Jesús es grave infierno. Estar con Jesús es dulce paraíso.",
        "Ponte primero a ti en paz, y después podrás apaciguar a los otros."
      ],
      archivos: { epub: "libros/kempis-imitacion-de-cristo-granada.epub", pdf: "libros/kempis-imitacion-de-cristo-granada.pdf" },
      edicionAdicional: {"idioma": "es", "autor": "Tomás de Kempis", "titulo": "Traducción directa del latín", "traductor": "Proyecto Fénix", "descripcion": "Traducción íntegra de los 114 capítulos, preparada a partir de la edición latina de Michael Joseph Pohl (1904). Se ofrece por separado de la versión de fray Luis de Granada.", "archivos": {"epub": "libros/kempis-imitacion-de-cristo-fenix.epub", "pdf": "libros/kempis-imitacion-de-cristo-fenix.pdf"}, "cita": "Dios puede obrar más de lo que el hombre puede entender.", "locus": "Libro IV, capítulo 18"},
      fuente: { texto: "Transcripción de 2009 de la edición de 1817, en Internet Archive (dominio público); sin las notas al pie del transcriptor, con nota y portada de Proyecto Fénix", url: "https://archive.org/details/imitacion-de-cristo-de-fray-luis-de-granada" },
      editorial: { es: "Edición digital de Proyecto Fénix sobre la impresión de 1817, a partir de una transcripción de 2009: sin las notas al pie del transcriptor, con una nota de la edición y portada nueva.", en: "Proyecto Fénix digital edition of the 1817 printing, from a 2009 transcription: without the transcriber's footnotes, with an edition note and a new cover." },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/imitacion-de-cristo" },
      parecidos: ["marmion-vida-del-alma", "escriva-amigos-de-dios", "para-mi-vivir-es-cristo"],
      versiones: {
        en: {
          titulo: "The Imitation of Christ",
          autor: "Thomas à Kempis",
          imagen: { src: "img/portadas/imitacion-de-cristo-en.jpg", credito: { es: "El Greco, «Cristo con la cruz», c. 1590", en: "El Greco, «Christ Carrying the Cross», c. 1590" }, url: "https://commons.wikimedia.org/wiki/File:El_Greco_-_Christ_Carrying_the_Cross_-_Google_Art_Project.jpg" },
          resumen: {
            es: "El clásico de la devoción moderna, en cuatro libros: consejos para la vida espiritual, la vida interior, el consuelo interior en diálogo con Cristo y el Santísimo Sacramento. Frases cortas, directas, para leer de a poco y volver a ellas toda la vida.",
            en: "The classic of the devotio moderna, in four books: counsels for the spiritual life, the interior life, inward consolation in dialogue with Christ, and the Blessed Sacrament. Short, direct sentences, to be read slowly and returned to for a lifetime."
          },
          citas: [
            "Of a surety, at the Day of Judgment it will be demanded of us, not what we have read, but what we have done; not how well we have spoken, but how holily we have lived.",
            "For man proposeth, but God disposeth; and the way of a man is not in himself.",
            "Vanity of vanities, all is vanity, save to love God, and Him only to serve.",
            "To be without Jesus is the nethermost hell, and to be with Jesus is sweet paradise.",
            "First keep thyself in peace, and then shalt thou be able to be a peacemaker towards others."
          ],
          archivos: { epub: "libros/kempis-imitation-of-christ.epub", pdf: "libros/kempis-imitation-of-christ.pdf" },
          fuente: { texto: "Project Gutenberg, libro n.º 1653 (dominio público); portada de Proyecto Fénix", url: "https://www.gutenberg.org/ebooks/1653" },
          editorial: null,
          parecidos: ["confesiones", "marmion-vida-del-alma", "presencia-de-dios"]
        }
      }
    },
    {
      id: "preparacion-para-la-muerte",
      titulo: "Preparación para la muerte",
      autor: "San Alfonso María de Ligorio (trad. Joaquín Roca y Cornet)",
      anio: "1758",
      idioma: "es",
      categoria: "lectura",
      resumen: {
        es: "Treinta y seis meditaciones de san Alfonso María de Ligorio, Doctor de la Iglesia, sobre las verdades eternas: la muerte, el juicio, el infierno y el paraíso, el valor del tiempo y de la gracia, la malicia del pecado y la misericordia de Dios. Cada consideración tiene tres puntos para meditar y termina en «afectos y súplicas», oraciones con que el lector responde a lo meditado. Las últimas tratan los medios para perseverar: la oración, la confianza en la Virgen, el amor de Dios, la comunión y la conformidad con su voluntad. Traducción de Joaquín Roca y Cornet, en la edición de París de 1867.",
        en: "Thirty-six meditations by Saint Alphonsus Liguori, Doctor of the Church, on the eternal truths: death, judgment, hell and heaven, the value of time and of grace, the malice of sin and the mercy of God. Each consideration has three points for meditation and ends in «affections and prayers», with which the reader answers what was meditated. The last ones deal with the means of perseverance: prayer, trust in the Virgin, the love of God, communion and conformity to His will. Spanish translation by Joaquín Roca y Cornet, in the Paris edition of 1867."
      },
      porque: {"es":"Para quien quiere tomarse en serio la propia muerte sin quedarse en el miedo: san Alfonso pinta con crudeza lo que pasa, pero cada página desemboca en la oración y en la confianza en la misericordia de Dios. Sirve para la meditación diaria, una consideración por día, y es un clásico para el retiro y la Cuaresma. Quien lo lee aprende a mirar el tiempo, el pecado y la gracia con la medida de la eternidad.","en":"For anyone who wants to take their own death seriously without being stuck in fear: Saint Alphonsus paints it starkly, but every page flows into prayer and trust in God's mercy. It suits daily meditation, one consideration a day, and is a classic for retreats and Lent. Its reader learns to weigh time, sin and grace by the measure of eternity."},
      imagen: { src: "img/portadas/preparacion-para-la-muerte.jpg", credito: { es: "Juan de Valdés Leal, «In ictu oculi», 1672", en: "Juan de Valdés Leal, «In ictu oculi», 1672" }, url: "https://commons.wikimedia.org/wiki/File:Valdes_Leal_-_In_Ictu_Oculi.jpg" },
      citas: [
        "Considera que tierra eres, y que en tierra te has de convertir.",
        "Nada hay más precioso que el tiempo, pero de nada se hace menos caso: es lo que más se desprecia en este mundo.",
        "Concluyamos, pues, que quien ruega se salva, y el que no ruega se condena."
      ],
      archivos: { epub: "libros/ligorio-preparacion-para-la-muerte.epub", pdf: "libros/ligorio-preparacion-para-la-muerte.pdf" },
      fuente: { texto: "Edición de París, Garnier Hermanos, 1867, traducción de Joaquín Roca y Cornet, escaneada en Internet Archive (dominio público); edición digital y portada de Proyecto Fénix", url: "https://archive.org/details/PREPARACINPARALAMUERTEOConsideracionesSobreLasVerdadesEternasTilesALosFielesPara" },
      editorial: { es: "Edición digital de Proyecto Fénix sobre la impresión de París de 1867: texto cotejado en dos escaneos, ortografía actualizada sin cambiar palabras, notas del autor al pie y portada nueva.", en: "Proyecto Fénix digital edition of the 1867 Paris printing: text collated from two scans, modernized spelling without changing any words, the author's footnotes and a new cover." },
      delibris: null,
      parecidos: ["imitacion-de-cristo", "marmion-vida-del-alma", "escriva-camino"]
    },
    {
      id: "introduccion-a-la-vida-devota",
      titulo: "Introducción a la vida devota",
      autor: "San Francisco de Sales (trad. Francisco de Quevedo)",
      anio: "1608",
      idioma: "es",
      categoria: "lectura",
      resumen: {
        es: "Cartas de dirección espiritual convertidas en libro: san Francisco de Sales, obispo de Ginebra, guía a Filotea, una laica, desde el primer deseo de una vida devota hasta su perseverancia. En cinco partes enseña a purificar el alma, a orar y recibir los sacramentos, a practicar las virtudes, a resistir las tentaciones y a renovar los propósitos cada año. Su tesis, nueva en su tiempo, es que la devoción es para todos: soldados, artesanos, casados y cortesanos. Esta es la traducción castellana de Francisco de Quevedo, de 1634.",
        en: "Letters of spiritual direction turned into a book: Saint Francis de Sales, Bishop of Geneva, guides Philothea, a lay woman, from her first desire for a devout life to perseverance. In five parts he teaches how to purify the soul, pray and receive the sacraments, practice the virtues, resist temptations and renew one's resolutions every year. His thesis, new in his day, is that devotion is for everyone: soldiers, craftsmen, married people and courtiers. This is the Spanish translation by Francisco de Quevedo, from 1634."
      },
      porque: {"es":"Para quien cree que la vida de oración es cosa de monjes y no cabe en una agenda llena de trabajo, hijos y compromisos. Francisco de Sales te dice lo contrario con mucha ternura y con ejemplos de la vida diaria: la devoción se vive donde estás, y se nota en cómo tratas a los demás, no en parecer piadoso. Es un libro para leer de a poco, un capítulo por vez, y para volver a él cuando tengas que decidir cómo vivir tu fe en el trabajo, la familia o la amistad.","en":"For anyone who thinks a life of prayer is for monks and cannot fit into a schedule full of work, children and commitments. Francis de Sales tells you the opposite, with great tenderness and examples from daily life: devotion is lived where you are, and it shows in how you treat others, not in looking pious. It is a book to read slowly, one chapter at a time, and to return to when you must decide how to live your faith at work, in your family or among friends."},
      imagen: { src: "img/portadas/introduccion-a-la-vida-devota.jpg", credito: { es: "Paul Cézanne, «El lago de Annecy», 1896", en: "Paul Cézanne, «Lake Annecy», 1896" }, url: "https://commons.wikimedia.org/wiki/File:Lac_d%27Annecy,_par_Paul_C%C3%A9zanne.jpg" },
      citas: [
        "No solo es error, pero herejía, el querer desterrar la vida devota de la compañía de los soldados, de la tienda de los oficiales, de las cortes de los príncipes, y de la familia de los casados.",
        "La devoción no es otra cosa sino una agilidad y vivacidad espiritual, por medio de la cual la caridad ejercita sus acciones en nosotros, y nosotros por ella obramos pronta y aficionadamente.",
        "Mira las abejas sobre el tomillo, que chupando sacan un zumo muy amargo, convirtiéndole después, por propiedad que tienen, en dulcísima miel.",
        "Mira al Cielo y no le pierdas por la tierra; mira al infierno, no te eches en él por los que son solos momentos.",
        "La verdadera devoción aun hace más, porque no solamente no daña ninguna suerte de estados ni negocios, sino antes los adorna y hermosea."
      ],
      archivos: { epub: "libros/sales-introduccion-a-la-vida-devota.epub", pdf: "libros/sales-introduccion-a-la-vida-devota.pdf" },
      fuente: { texto: "Traducción de Francisco de Quevedo y Villegas (Madrid, 1634; muerto en 1645), en la edición de Ediciones Dictio (Buenos Aires, 1980) sobre la de N. J. Casas (París, 1908), en Internet Archive; sin las notas de los editores, con nota y portada de Proyecto Fénix", url: "https://archive.org/details/introduccion-a-la-vida-devota_202407" },
      editorial: { es: "Edición digital de Proyecto Fénix sobre la traducción de Quevedo (1634): texto limpiado del reconocimiento óptico con ayuda de inteligencia artificial, ortografía actualizada sin cambiar palabras, sin las notas de los editores modernos y con portada nueva.", en: "Proyecto Fénix digital edition of Quevedo's translation (1634): text cleaned from optical character recognition with the help of artificial intelligence, modernized spelling without changing any words, without the modern editors' notes and with a new cover." },
      delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/introduccion-la-vida-devota"},
      parecidos: ["imitacion-de-cristo", "preparacion-para-la-muerte", "marmion-vida-del-alma", "escriva-camino"]
    },
    {
      id: "diferencia-entre-lo-temporal-y-eterno",
      titulo: "Diferencia entre lo temporal y eterno",
      autor: "Juan Eusebio Nieremberg",
      anio: "1640",
      idioma: "es",
      categoria: "lectura",
      resumen: {
        es: "Crisol de desengaños: el jesuita Juan Eusebio Nieremberg pone lado a lado lo que pasa y lo que no pasa para enseñar a darle a cada cosa su verdadero precio. En cinco libros recorre qué es la eternidad y qué es el tiempo, el fin de la vida y del mundo, la mudanza y la vanidad de las cosas temporales, la grandeza de los bienes eternos y de los males eternos, y por qué lo eterno es el fin y lo temporal solo el medio. Fue uno de los libros espirituales más leídos del Siglo de Oro. Esta edición reproduce la de Barcelona de 1862.",
        en: "A crucible of disillusionments: the Jesuit Juan Eusebio Nieremberg sets what passes beside what does not pass, to teach us to give each thing its true price. In five books he examines what eternity and time are, the end of life and of the world, the change and vanity of temporal things, the greatness of eternal goods and of eternal evils, and why the eternal is the end and the temporal only the means. It was one of the most widely read spiritual books of the Spanish Golden Age. This edition reproduces the Barcelona edition of 1862."
      },
      porque: {"es":"Para quien siente que la vida se le va entre urgencias y quiere volver a mirar qué es lo que de verdad dura. Nieremberg no te sermonea con una idea: te lleva paso a paso, con ejemplos de santos, filósofos e historias antiguas, a comparar lo que persigues con lo que te espera, y de ahí a elegir mejor. Es un libro para leer de a un capítulo y volver a él en los momentos de duelo, de balance o de decisión. Su lenguaje es el del siglo XVII, y vale la pena la paciencia.","en":"For anyone who feels life slipping away among urgent things and wants to look again at what truly lasts. Nieremberg does not lecture you with a single idea: he leads you step by step, with examples from saints, philosophers and old histories, to compare what you chase with what awaits you, and from there to choose better. It is a book to read one chapter at a time and to return to in times of grief, of taking stock or of decision. Its language is that of the seventeenth century, and it rewards patience."},
      imagen: { src: "img/portadas/nieremberg-diferencia-temporal-eterno.jpg", credito: { es: "Antonio de Pereda, «Alegoría de la vanidad» (El desengaño del mundo), 1632-1636", en: "Antonio de Pereda, «Allegory of Vanity» (The Disillusion of the World), 1632-1636" }, url: "https://commons.wikimedia.org/wiki/File:Antonio_de_Pereda_-_Allegory_of_Vanity_-_Google_Art_Project.jpg" },
      citas: [
        "Despierten y abran los mortales los ojos, y conozcan la diferencia que hay entre lo temporal y eterno, para que den a cada cosa su estimación debida, despreciando todo lo que el tiempo acaba, y estimando todo lo que la eternidad conserva.",
        "Cada día morimos, cada día se quita alguna parte de la vida; y en el mismo crecer nuestro descaece y mengua la vida, y este mismo día que vivimos lo dividimos con la muerte.",
        "Aseguremos el cielo, y por lo poco no perdamos lo mucho, ni por lo temporal lo eterno."
      ],
      archivos: { epub: "libros/nieremberg-diferencia-entre-lo-temporal-y-eterno.epub", pdf: "libros/nieremberg-diferencia-entre-lo-temporal-y-eterno.pdf" },
      fuente: { texto: "Edición de Barcelona, Pablo Riera, 1862, «nuevamente corregida», del original de Madrid, 1640, escaneada en Internet Archive (dominio público); edición digital y portada de Proyecto Fénix", url: "https://archive.org/details/diferencia-entre-lo-temporal-y-eterno_202606" },
      editorial: { es: "Edición digital de Proyecto Fénix sobre la impresión de Barcelona de 1862: texto limpiado del reconocimiento óptico con ayuda de inteligencia artificial y leído contra la imagen de cada página, ortografía actualizada sin cambiar palabras, citas marginales del autor al pie y portada nueva.", en: "Proyecto Fénix digital edition of the 1862 Barcelona printing: text cleaned from optical character recognition with the help of artificial intelligence and read against the image of each page, modernized spelling without changing any words, the author's marginal citations as footnotes and a new cover." },
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/diferencia-entre-lo-temporal-y-lo-eterno"},
      parecidos: ["preparacion-para-la-muerte", "imitacion-de-cristo", "introduccion-a-la-vida-devota", "escriva-camino"]
    },
    {
      id: "confesiones",
      titulo: "Confesiones",
      autor: "San Agustín de Hipona",
      anio: "c. 400",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "La historia de una conversión contada como oración: Agustín repasa ante Dios su infancia, su juventud desordenada, su búsqueda entre los maniqueos y los platónicos y el encuentro con la gracia en Milán, hasta su bautismo y la muerte de su madre, santa Mónica. Los últimos libros meditan sobre la memoria, el tiempo y la creación. Traducción nueva de Proyecto Fénix, hecha desde el latín.",
        en: "The story of a conversion told as a prayer: Augustine reviews before God his childhood, his disordered youth, his search among the Manichaeans and the Platonists and his encounter with grace in Milan, up to his baptism and the death of his mother, Saint Monica. The last books meditate on memory, time and creation. A new translation by Proyecto Fénix, made from the Latin."
      },
      porque: {"es":"Para quien se ha sentido lejos de Dios, o dando vueltas buscando algo sin saber qué. Agustín no habla desde la perfección sino desde sus errores, y por eso se le cree. Se lee como una conversación íntima, y deja la sensación de que la inquietud del propio corazón tiene un sentido.","en":"For anyone who has felt far from God, or has gone round in circles looking for something without knowing what. Augustine speaks not from perfection but from his mistakes, and that is why he is believed. It reads like an intimate conversation, and leaves the sense that the restlessness of one's own heart has a meaning."},
      imagen: { src: "img/portadas/confesiones-es.jpg", credito: { es: "Ary Scheffer, «San Agustín y santa Mónica», 1854", en: "Ary Scheffer, «Saints Augustine and Monica», 1854" }, url: "https://commons.wikimedia.org/wiki/File:Saint_Augustine_and_Saint_Monica.jpg" },
      citas: [
        "Nos hiciste para Ti, y nuestro corazón está inquieto hasta que descanse en Ti.",
        "¡Tarde te amé, Hermosura tan antigua y tan nueva, tarde te amé! Y he aquí que Tú estabas dentro y yo fuera, y allí te buscaba.",
        "Mi peso es mi amor; por él soy llevado adondequiera que soy llevado.",
        "Dame castidad y continencia, pero todavía no.",
        "Toma y lee, toma y lee."
      ],
      archivos: { epub: "libros/agustin-confesiones.epub", pdf: "libros/agustin-confesiones.pdf" },
      editorial: { es: "Traducción nueva de Proyecto Fénix desde el latín, de los trece libros, cotejada con la traducción inglesa de Pusey y revisada en sus pasajes doctrinales contra el Catecismo; preparada con ayuda de inteligencia artificial, con nota de la edición y portada nueva.", en: "A new Proyecto Fénix translation from the Latin of all thirteen books, checked against Pusey's English translation and reviewed in its doctrinal passages against the Catechism; prepared with the help of artificial intelligence, with an edition note and a new cover." },
      fuente: { texto: "Traducción de Proyecto Fénix desde el latín (edición de J. J. O'Donnell en The Latin Library), cotejada con la traducción inglesa de E. B. Pusey; licencia CC BY-NC-SA 4.0", url: "https://www.thelatinlibrary.com/august.html" },
      delibris: { valor: 6, genero: "Literatura", url: "https://delibris.org/es/confesiones" },
      parecidos: ["historia-de-un-alma", "imitacion-de-cristo", "marmion-vida-del-alma"],
      versiones: {
        en: {
          titulo: "The Confessions of St. Augustine",
          autor: "Saint Augustine of Hippo",
          resumen: {
            es: "La historia de una conversión contada como oración: Agustín repasa ante Dios su infancia, su juventud desordenada, su búsqueda intelectual y el encuentro con la gracia en Milán, y termina meditando sobre la memoria, el tiempo y la creación. Traducción inglesa de E. B. Pusey.",
            en: "The story of a conversion told as a prayer: Augustine reviews before God his childhood, his disordered youth, his intellectual search and his encounter with grace in Milan, and ends by meditating on memory, time and creation. English translation by E. B. Pusey."
          },
          imagen: { src: "img/portadas/confesiones.jpg", credito: { es: "Sandro Botticelli, «San Agustín en su estudio», c. 1480", en: "Sandro Botticelli, «Saint Augustine in His Study», c. 1480" }, url: "https://commons.wikimedia.org/wiki/File:Sandro_Botticelli_-_St_Augustine_-_WGA02709.jpg" },
          citas: [
            "Thou madest us for Thyself, and our heart is restless, until it repose in Thee.",
            "Too late loved I Thee, O Thou Beauty of ancient days, yet ever new! too late I loved Thee! And behold, Thou wert within, and I abroad, and there I searched for Thee.",
            "My weight, is my love; thereby am I borne, whithersoever I am borne.",
            "Give me chastity and continency, only not yet.",
            "Take up and read; Take up and read."
          ],
          archivos: { epub: "libros/agustin-confessions.epub", pdf: "libros/agustin-confessions.pdf" },
          fuente: { texto: "Project Gutenberg, libro n.º 3296 (dominio público); portada de Proyecto Fénix", url: "https://www.gutenberg.org/ebooks/3296" },
          editorial: null,
          parecidos: ["imitacion-de-cristo", "ortodoxia", "presencia-de-dios"]
        }
      }
    },
    {
      id: "historia-de-un-alma",
      titulo: "Historia de un alma",
      autor: "Santa Teresa del Niño Jesús y de la Santa Faz",
      anio: "1898",
      idioma: "es",
      categoria: "lectura",
      recomendado: true,
      resumen: {
        es: "La autobiografía de santa Teresa de Lisieux, carmelita y Doctora de la Iglesia, escrita por obediencia a sus prioras. Cuenta su infancia, su entrada al Carmelo a los quince años y el descubrimiento de su «caminito»: la confianza y el abandono de quien se sabe pequeño ante Dios, y el amor puesto en las cosas ordinarias. El último capítulo narra su enfermedad y su muerte, en 1897. Traducción nueva de Proyecto Fénix, hecha desde el francés de la edición de 1912.",
        en: "The autobiography of Saint Thérèse of Lisieux, Carmelite and Doctor of the Church, written out of obedience to her prioresses. She tells of her childhood, her entry into Carmel at fifteen and her discovery of the «little way»: the trust and self-surrender of one who knows herself small before God, and love placed in ordinary things. The last chapter recounts her illness and death in 1897. A new translation by Proyecto Fénix, made from the French of the 1912 edition."
      },
      porque: {"es":"Para quien piensa que la santidad es cosa de personas extraordinarias y que a él no le toca. Teresa muestra un camino al alcance de cualquiera: hacer bien lo pequeño y confiar. Es un buen libro para días de poca fuerza, y se lee con facilidad porque ella escribe sin adornos.","en":"For anyone who thinks holiness belongs to extraordinary people and not to them. Thérèse shows a path within anyone's reach: doing small things well and trusting. It is a good book for days of little strength, and it reads easily because she writes without ornament."},
      imagen: { src: "img/portadas/historia-de-un-alma.jpg", credito: { es: "Henri Fantin-Latour, «Rosas y lirios», 1888", en: "Henri Fantin-Latour, «Roses and Lilies», 1888" }, url: "https://commons.wikimedia.org/wiki/File:Henri_Fantin-Latour_-_Roses_and_Lilies_MET_DT9200.jpg" },
      citas: [
        "Él no llama a los que son dignos, sino a los que le place.",
        "El ascensor que debe elevarme hasta el Cielo ¡son tus brazos, oh Jesús! Para eso no necesito crecer; al contrario, es preciso que siga siendo pequeña, que lo sea cada vez más.",
        "¡Mi vocación es el amor! Sí, he hallado mi lugar en el seno de la Iglesia, y ese lugar, oh Dios mío, Tú me lo has dado: en el corazón de la Iglesia, mi Madre, ¡yo seré el amor!",
        "Para mí, la oración es un impulso del corazón, es una simple mirada lanzada hacia el Cielo, es un grito de gratitud y de amor tanto en la prueba como en el seno de la alegría.",
        "Quiero pasar mi cielo haciendo el bien sobre la tierra."
      ],
      archivos: { epub: "libros/teresa-historia-de-un-alma.epub", pdf: "libros/teresa-historia-de-un-alma.pdf" },
      editorial: { es: "Traducción nueva de Proyecto Fénix desde el francés de la edición de 1912, con sus notas, revisada en sus pasajes doctrinales contra el Catecismo; preparada con ayuda de inteligencia artificial, con nota de la edición y portada nueva.", en: "A new Proyecto Fénix translation from the French of the 1912 edition, with its notes, reviewed in its doctrinal passages against the Catechism; prepared with the help of artificial intelligence, with an edition note and a new cover." },
      fuente: { texto: "Traducción de Proyecto Fénix desde el francés de la edición de 1912 del Carmelo de Lisieux (Project Gutenberg, libro n.º 36708); licencia CC BY-NC-SA 4.0", url: "https://www.gutenberg.org/ebooks/36708" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://www.delibris.org/es/historia-de-un-alma-0" },
      parecidos: ["confesiones", "marmion-vida-del-alma", "imitacion-de-cristo"]
    },
    {
      id: "diario-santa-faustina",
      titulo: "Diario. La Divina Misericordia en mi alma",
      autor: "Santa Faustina Kowalska",
      anio: "1938",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "Los seis cuadernos que santa Faustina Kowalska, religiosa polaca de la Congregación de las Hermanas de la Madre de Dios de la Misericordia, escribió en Vilna y Cracovia entre 1934 y 1938 por obediencia a sus confesores, el beato Miguel Sopoćko y el padre José Andrasz. Allí cuenta su vida interior y las palabras que recibió de Jesús: el pedido de pintar su imagen con la firma «Jesús, en Ti confío», de una Fiesta de la Misericordia el domingo después de Pascua y de la confianza como respuesta del alma. Es una revelación privada, que no añade nada a la fe de la Iglesia pero ayuda a vivirla. San Juan Pablo II la canonizó el 30 de abril de 2000 y ese día dispuso que el segundo domingo de Pascua se llame en toda la Iglesia domingo de la Misericordia divina.",
        en: "The six notebooks that Saint Faustina Kowalska, a Polish sister of the Congregation of the Sisters of Our Lady of Mercy, wrote in Vilnius and Kraków between 1934 and 1938 in obedience to her confessors, Blessed Michael Sopoćko and Father Józef Andrasz. In them she tells of her inner life and of the words she received from Jesus: the request to paint His image signed «Jesus, I trust in You», for a Feast of Mercy on the Sunday after Easter, and for trust as the soul's answer. It is a private revelation, which adds nothing to the faith of the Church but helps us live it. Saint John Paul II canonized her on 30 April 2000 and that day decreed that the Second Sunday of Easter be called Divine Mercy Sunday throughout the Church."
      },
      porque: {"es":"Para quien carga con culpas viejas o siente que no merece volver a Dios. El Diario repite, página tras página, que la miseria del hombre no es un obstáculo para la misericordia sino su ocasión, y que lo que se pide de vuelta es confianza. Es largo y no se lee de corrido: rinde más abierto en cualquier parte, de a pocos números.","en":"For anyone weighed down by old guilt or who feels unworthy of returning to God. Page after page the Diary repeats that human misery is no obstacle to mercy but its occasion, and that what is asked in return is trust. It is long and not meant to be read straight through: it gives most when opened anywhere, a few entries at a time."},
      imagen: { src: "img/portadas/diario-santa-faustina.jpg", credito: { es: "Eugeniusz Kazimirowski, «Jesús Misericordioso», 1934, pintado bajo la guía de santa Faustina", en: "Eugeniusz Kazimirowski, «Divine Mercy», 1934, painted under Saint Faustina's guidance" }, url: "https://commons.wikimedia.org/wiki/File:Kazimirowski_Eugeniusz,_Divine_Mercy,_1934.jpg" },
      citas: [
        "Pinta una imagen según el modelo que ves, y firma: Jesús, en Ti confío.",
        "Hija Mía, tu confianza y tu amor impiden Mi justicia y no puedo castigar porque Me lo impides.",
        "Este gran libro es Tu Pasión afrontada por amor hacia mí. De este libro he aprendido cómo amar a Dios y a las almas.",
        "Mi mayor deseo es que las almas Te conozcan, que sepan que eres su eterna felicidad, que crean en Tu bondad y que alaben Tu infinita misericordia."
      ],
      archivos: {},
      externos: [
        { formato: "web", texto: "santafaustina.es (texto completo, de la congregación)", url: "https://www.santafaustina.es/el-diario-2/" }
      ],
      fuente: { texto: "Texto completo que la Congregación de las Hermanas de la Madre de Dios de la Misericordia publica gratis en su sitio; traducción al español © 1993 de los Padres Marianos de Stockbridge (obra protegida por derechos de autor; se enlaza, no se aloja)", url: "https://www.santafaustina.es/el-diario/" },
      delibris: null,
      parecidos: ["historia-de-un-alma", "presencia-de-dios", "imitacion-de-cristo"]
    },
    {
      id: "de-la-eucaristia-a-la-trinidad",
      titulo: "De la Eucaristía a la Trinidad",
      autor: "Marie-Vincent Bernadot, O.P.",
      anio: "1919",
      idioma: "es",
      categoria: "lectura",
      resumen: {
        es: "Un libro breve del dominico Marie-Vincent Bernadot sobre lo que pasa en el alma cuando comulga. Cristo baja de la Trinidad hasta nosotros en la Eucaristía para llevarnos de vuelta con Él hasta la Trinidad: la Comunión nos une a su santa Humanidad y nos da a las tres divinas Personas. Bernadot explica cómo esa unión permanece después de la Comunión, cómo se mantiene en el recogimiento, el trabajo, la tentación, el dolor y la alegría, y cómo crece con actos de deseo y de amor, hasta su fin: ser hijos de Dios en Cristo para alabanza de la Trinidad. Traducción nueva de Proyecto Fénix, hecha desde el francés.",
        en: "A short book by the Dominican Marie-Vincent Bernadot on what happens in the soul at Holy Communion. Christ comes down from the Trinity to us in the Eucharist in order to bring us back with Him to the Trinity: Communion unites us to His sacred Humanity and gives us the three divine Persons. Bernadot explains how this union lasts after Communion, how it is kept in recollection, work, temptation, suffering and joy, and how it grows through acts of desire and love, toward its end: to be children of God in Christ for the praise of the Trinity. A new Proyecto Fénix translation from the French."
      },
      porque: {"es":"Para quien comulga seguido y siente que la Comunión se le volvió rutina, o que se acaba al salir de la iglesia. Bernadot muestra que el encuentro sigue durante el día y enseña a vivirlo en el trabajo, en el cansancio y en las alegrías. Es corto, sereno y muy bueno para leer antes o después de comulgar, o en un rato de adoración.","en":"For anyone who receives Communion often and feels it has become routine, or that it ends on leaving the church. Bernadot shows that the encounter goes on through the day and teaches how to live it in work, in tiredness and in joy. It is short, serene and very good to read before or after Communion, or during a time of adoration."},
      imagen: { src: "img/portadas/de-la-eucaristia-a-la-trinidad.jpg", credito: { es: "Andréi Rubliov, «La Trinidad», c. 1425-1427", en: "Andrei Rublev, «The Trinity», c. 1425-1427" }, url: "https://commons.wikimedia.org/wiki/File:Andrey_Rublev_-_Св._Троица_-_Google_Art_Project.jpg" },
      citas: [
        "Desde las alturas de la Trinidad, el Verbo encarnado desciende al hombre en la Eucaristía para que por la Comunión el hombre ascienda a su fin último, la adorable Trinidad.",
        "Comenzada en el Bautismo, estrechada en la Confirmación, nuestra unión con Cristo se consuma en el momento de la Comunión.",
        "Toda entera la adorable Trinidad habita en el corazón del que comulga.",
        "Para que se perpetúe la unión de nuestra alma con la santa Humanidad de Nuestro Señor y la adorable Trinidad, basta con permanecer en estado de gracia.",
        "Para el cristiano, la alegría fundamental es saber que Dios es. ¡Dios existe! El Infinito, el Ser esencial y necesario. Causa de todo, la Verdad, la Belleza, el Bien, la Bondad, el Poder, la Santidad, la soberana Pureza y la Justicia y el Amor… ¡Dios existe y es todo eso! ¡Lo es eternamente, inmutablemente, infinitamente!…"
      ],
      archivos: { epub: "libros/bernadot-de-la-eucaristia-a-la-trinidad.epub", pdf: "libros/bernadot-de-la-eucaristia-a-la-trinidad.pdf" },
      editorial: { es: "Traducción nueva de Proyecto Fénix desde el francés del texto de 1919, con la oración de santa Catalina de Siena que lo abre, las notas del autor y notas del editor que aclaran pasajes y dan la fuente de cada cita, revisada en sus pasajes doctrinales contra el Catecismo; preparada con ayuda de inteligencia artificial y revisada entera por el editor, con nota de la edición y portada nueva. Edición al cuidado de Tomás Alcalde.", en: "A new Proyecto Fénix translation from the French text of 1919, with the prayer of Saint Catherine of Siena that opens it, the author's notes and editor's notes that clarify passages and give the source of each quotation, reviewed in its doctrinal passages against the Catechism; prepared with the help of artificial intelligence and reviewed in full by the editor, with an edition note and a new cover. Edited by Tomás Alcalde." },
      fuente: { texto: "Traducción de Proyecto Fénix desde el francés de 1919; licencia CC BY-NC-SA 4.0", url: "https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es" },
      delibris: null,
      parecidos: ["marmion-vida-del-alma", "historia-de-un-alma", "imitacion-de-cristo"]
    },
    {
      id: "presencia-de-dios",
      titulo: "The Practice of the Presence of God",
      autor: "Brother Lawrence of the Resurrection, O.C.D.",
      anio: "1692",
      idioma: "en",
      categoria: "lectura",
      recomendado: true,
      resumen: {
        es: "Conversaciones y cartas de un hermano carmelita que trabajó años en la cocina de su convento. Su enseñanza es sencilla: vivir en la presencia de Dios en medio del trabajo diario, ofreciendo por amor las cosas pequeñas. Muy cercano a la santificación del trabajo ordinario.",
        en: "Conversations and letters of a Carmelite brother who worked for years in his monastery's kitchen. His teaching is simple: live in God's presence in the midst of daily work, offering little things out of love. Very close to the sanctification of ordinary work."
      },
      porque: {"es":"Para quien trabaja todo el día y siente que no le queda tiempo para rezar. El hermano Lorenzo no propone más horas de oración sino otra manera de estar en lo que ya se hace: lavar, cocinar, atender. Son pocas páginas, y se pueden aplicar desde mañana mismo en la rutina.","en":"For anyone who works all day and feels there is no time left to pray. Brother Lawrence does not propose more hours of prayer but another way of being in what one already does: washing, cooking, serving. The book is only a few pages long, and its advice can be put into practice tomorrow, in the ordinary routine."},
      imagen: { src: "img/portadas/presencia-de-dios.jpg", credito: { es: "Diego Velázquez, «Cristo en casa de Marta y María» (detalle), c. 1618", en: "Diego Velázquez, «Christ in the House of Martha and Mary» (detail), c. 1618" }, url: "https://commons.wikimedia.org/wiki/File:Diego_Vel%C3%A1zquez_-_Christ_in_the_House_of_Mary_and_Martha_(detail)_-_WGA24361.jpg" },
      citas: [
        "The time of business does not with me differ from the time of prayer. In the noise and clutter of my kitchen, while several persons are at the same time calling for different things, I possess God in as great tranquillity as if I were upon my knees at the Blessed Supper.",
        "We ought not weary of doing little things for the love of God, who regards not the greatness of the work, but the love with which it is performed.",
        "We need only to recognize God intimately present with us and address ourselves to Him every moment.",
        "It is an habitual, silent, and private conversation of the soul with God.",
        "He was pleased when he could take up a straw from the ground for the love of God, seeking Him only, and nothing else, not even His gifts."
      ],
      archivos: { epub: "libros/lorenzo-practice-of-the-presence-of-god.epub", pdf: "libros/lorenzo-practice-of-the-presence-of-god.pdf" },
      fuente: { texto: "Project Gutenberg, libro n.º 5657 (dominio público); portada de Proyecto Fénix", url: "https://www.gutenberg.org/ebooks/5657" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/la-practica-de-la-presencia-de-dios" },
      parecidos: ["one-with-jesus", "imitacion-de-cristo", "marmion-vida-del-alma"]
    },
    {
      id: "ortodoxia",
      titulo: "Orthodoxy",
      autor: "G. K. Chesterton",
      anio: "1908",
      idioma: "en",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "La «autobiografía intelectual» de Chesterton: cómo, buscando por su cuenta una filosofía que explicara el mundo, descubrió que ya existía y se llamaba cristianismo. Paradojas, humor y una defensa alegre de la fe frente al escepticismo moderno.",
        en: "Chesterton's «intellectual autobiography»: how, while looking on his own for a philosophy that explained the world, he found it already existed and was called Christianity. Paradox, humour and a joyful defence of the faith against modern scepticism."
      },
      porque: {"es":"Para el lector que duda, o que conoce a alguien que duda, y quiere ver la fe defendida con inteligencia y buen humor, sin tono de sermón. Chesterton sorprende en casi cada página con una imagen que obliga a mirar de nuevo lo conocido. Sirve a quien disfruta discutir ideas y también a quien solo quiere pasarlo bien leyendo.","en":"For the reader who doubts, or knows someone who does, and wants to see the faith defended with intelligence and good humour, without a sermonizing tone. Chesterton surprises on almost every page with an image that forces a fresh look at the familiar. It suits those who enjoy arguing about ideas, and also those who simply want a good time reading."},
      imagen: { src: "img/portadas/ortodoxia.jpg", credito: { es: "Rafael, «La disputa del Santísimo Sacramento» (detalle), 1509-1510", en: "Raphael, «The Disputation of the Holy Sacrament» (detail), 1509-1510" }, url: "https://commons.wikimedia.org/wiki/File:%22Disputation_of_the_Holy_Sacrament%22_by_Raphael,_Raphael_Rooms,_Vatican_Museum_(48466326127).jpg" },
      citas: [
        "Angels can fly because they can take themselves lightly.",
        "Tradition means giving votes to the most obscure of all classes, our ancestors. It is the democracy of the dead.",
        "The madman is not the man who has lost his reason. The madman is the man who has lost everything except his reason.",
        "The test of all happiness is gratitude; and I felt grateful, though I hardly knew to whom.",
        "Joy, which was the small publicity of the pagan, is the gigantic secret of the Christian."
      ],
      archivos: { epub: "libros/chesterton-orthodoxy.epub", pdf: "libros/chesterton-orthodoxy.pdf" },
      fuente: { texto: "Project Gutenberg, libro n.º 130 (dominio público); portada de Proyecto Fénix", url: "https://www.gutenberg.org/ebooks/130" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/ortodoxia" },
      versiones: {
        es: {
          titulo: "Ortodoxia",
          imagen: { src: "img/portadas/ortodoxia-es.jpg", credito: { es: "John Constable, «El muelle de cadenas, Brighton», 1826-1827", en: "John Constable, «Chain Pier, Brighton», 1826-1827" }, url: "https://commons.wikimedia.org/wiki/File:John_Constable_-_Chain_Pier,_Brighton.jpg" },
          citas: [
            "Los ángeles pueden volar porque pueden tomarse a sí mismos a la ligera.",
            "Tradición significa dar el voto a la más oscura de todas las clases, nuestros antepasados. Es la democracia de los muertos.",
            "El loco no es el hombre que ha perdido la razón. El loco es el hombre que lo ha perdido todo excepto la razón.",
            "La prueba de toda felicidad es la gratitud; y yo me sentía agradecido, aunque apenas sabía a quién.",
            "La alegría, que fue la pequeña publicidad del pagano, es el secreto gigantesco del cristiano."
          ],
          archivos: { epub: "libros/chesterton-orthodoxy-es.epub", pdf: "libros/chesterton-orthodoxy-es.pdf" },
          fuente: { texto: "Traducción de Proyecto Fénix desde Orthodoxy (1908), Project Gutenberg, libro n.º 130 (dominio público)", url: "https://www.gutenberg.org/ebooks/130" },
          editorial: { es: "Traducción nueva de Proyecto Fénix, hecha directamente del inglés de Orthodoxy (1908), con el prefacio y los nueve capítulos, y notas del editor que ubican las citas del autor; revisada en sus pasajes doctrinales contra el Catecismo, preparada con ayuda de inteligencia artificial y revisada contra el original, con nota de la edición y portada nueva. Edición al cuidado de Tomás Alcalde.", en: "A new Proyecto Fénix translation, made directly from the English of Orthodoxy (1908), with the preface and the nine chapters, and editor's notes locating the author's quotations; reviewed in its doctrinal passages against the Catechism, prepared with the help of artificial intelligence and checked against the original, with an edition note and a new cover. Edited by Tomás Alcalde." }
        }
      },
      parecidos: ["confesiones", "quo-vadis", "imitacion-de-cristo"]
    },
    {
      id: "quo-vadis",
      titulo: "Quo Vadis: A Narrative of the Time of Nero",
      autor: "Henryk Sienkiewicz",
      anio: "1896",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {
        es: "Roma bajo Nerón: el patricio Vinicio se enamora de Ligia, una joven cristiana, y a través de ella conoce a la comunidad perseguida, a san Pedro y a san Pablo. Novela histórica de gran aliento, de un autor que recibió el Nobel de Literatura en 1905. Traducción inglesa de Jeremiah Curtin.",
        en: "Rome under Nero: the patrician Vinicius falls in love with Lygia, a young Christian, and through her comes to know the persecuted community, Saint Peter and Saint Paul. A sweeping historical novel by an author who received the Nobel Prize in Literature in 1905. English translation by Jeremiah Curtin."
      },
      porque: {"es":"Sirve a quien quiere sentir cómo era ser cristiano en tiempos de persecución sin abrir un tratado. La historia de amor de Vinicio y Ligia arrastra al lector, y de paso deja ver el contraste entre una Roma brillante y vacía y una comunidad pequeña que vivía de otra cosa.","en":"This one suits readers who want to feel what it was to be a Christian under persecution without opening a treatise. The love story of Vinicius and Lygia carries you along, and on the way it sets a glittering, hollow Rome beside a small community that lived on something else."},
      imagen: { src: "img/portadas/quo-vadis.jpg", credito: { es: "Annibale Carracci, «Domine, quo vadis?», 1601-1602", en: "Annibale Carracci, «Domine, quo vadis?», 1601-1602" }, url: "https://commons.wikimedia.org/wiki/File:Domine,_quo_vadis.jpg" },
      citas: [
        "Quo vadis, Domine?",
        "If thou desert my people, I am going to Rome to be crucified a second time.",
        "In two hundred or three hundred years the whole world will accept it. People will forget Jupiter, and there will be no God except Christ, and no other temples but Christian.",
        "If ye have reared so many beautiful temples and statues to evil, revengeful, adulterous, and faithless divinities, what would ye not do in honor of one God of truth and mercy?"
      ],
      archivos: { epub: "libros/sienkiewicz-quo-vadis.epub", pdf: "libros/sienkiewicz-quo-vadis.pdf" },
      fuente: { texto: "Project Gutenberg, libro n.º 2853 (dominio público); portada de Proyecto Fénix", url: "https://www.gutenberg.org/ebooks/2853" },
      delibris: { valor: 6, genero: "Literatura", url: "https://delibris.org/es/quo-vadis" },
      parecidos: ["confesiones", "ortodoxia", "imitacion-de-cristo"]
    },

    // ---------- San Josemaría Escrivá: obras protegidas (Fundación Studium), lectura en línea en escriva.org ----------
    {
      id: "escriva-camino",
      titulo: "Camino",
      autor: "San Josemaría Escrivá",
      anio: "1934",
      idioma: "es",
      categoria: "lectura",
      recomendado: true,
      porque: {"es":"Para quien quiere una lectura de pocos minutos al día que lo haga pensar en su vida concreta: el trabajo, la amistad, la sinceridad con uno mismo. Cada punto se puede tomar como tema de oración. Funciona bien leído de a uno o dos, con tiempo para dejarse preguntar.","en":"For anyone who wants a few minutes of reading each day that makes them think about their actual life: work, friendship, honesty with oneself. Each point can be taken as a subject for prayer. It works best read one or two at a time, leaving room to be questioned."},
      imagen: { src: "img/portadas/escriva-camino.jpg", credito: { es: "Meindert Hobbema, «La avenida de Middelharnis», 1689", en: "Meindert Hobbema, «The Avenue at Middelharnis», 1689" }, url: "https://commons.wikimedia.org/wiki/File:Meindert_Hobbema_001.jpg" },
      resumen: {
        es: "999 puntos breves de meditación, repartidos en 46 capítulos, escritos en un tono directo, como de conversación personal con el lector. Apareció en 1934 en Cuenca con el título «Consideraciones espirituales» y tomó su nombre definitivo en la edición de Valencia de 1939. Lleva más de cinco millones de ejemplares en más de cincuenta idiomas.",
        en: "999 short points for meditation, in 46 chapters, written in a direct tone, like a personal conversation with the reader. It first appeared in Cuenca in 1934 as «Consideraciones espirituales» and took its final title in the Valencia edition of 1939. More than five million copies have been printed, in over fifty languages."
      },
      citas: [
        "Que tu vida no sea una vida estéril. Sé útil. Deja poso. Ilumina, con la luminaria de tu fe y de tu amor.",
        "La oración del cristiano nunca es monólogo.",
        "¿Quieres de verdad ser santo? Cumple el pequeño deber de cada momento: haz lo que debes y está en lo que haces.",
        "Todo lo que se hace por Amor adquiere hermosura y se engrandece.",
        "Dios mío, te amo, pero... ¡enséñame a amar!"
      ],
      archivos: {},
      externos: [
        { formato: "web", idioma: "es", texto: "escriva.org", url: "https://escriva.org/es/camino/" },
        { formato: "web", idioma: "en", texto: "escriva.org", url: "https://escriva.org/en/camino/" }
      ],
      comprar: [{ texto: "librerías (escriva.org)", url: "https://escriva.org/es/page/where-to-buy-a-book/" }],
      fuente: { texto: "Texto publicado por la Fundación Studium en escriva.org (obra protegida por derechos de autor)", url: "https://escriva.org/es/camino/" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/camino" },
      parecidos: ["escriva-surco", "escriva-forja", "imitacion-de-cristo"]
    },
    {
      id: "escriva-surco",
      titulo: "Surco",
      autor: "San Josemaría Escrivá",
      anio: "1986",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      porque: {"es":"Para quien ya conoce «Camino» y quiere seguir con otro tono, más centrado en cómo se vive lo cotidiano: la lealtad, el trabajo bien hecho, el trato con los demás. Sus puntos breves sirven para empezar la oración cuando no se sabe por dónde, y para revisar la semana con honestidad.","en":"For the reader who already knows «The Way» and wants to continue in a similar voice, more focused on how everyday life is lived: loyalty, work well done, dealing with others. Its short points help to begin prayer when one does not know where to start, and to review the week honestly."},
      imagen: { src: "img/portadas/escriva-surco.jpg", credito: { es: "Jean-François Millet, «El sembrador», 1850", en: "Jean-François Millet, «The Sower», 1850" }, url: "https://commons.wikimedia.org/wiki/File:Jean-Fran%C3%A7ois_Millet_-_The_Sower_-_Google_Art_Project.jpg" },
      resumen: {
        es: "1000 puntos de meditación en 32 capítulos, en la línea de «Camino», con especial atención a las virtudes humanas. Se dirige a la persona entera, «cuerpo y alma, naturaleza y gracia». Primera edición póstuma, de 1986.",
        en: "1000 points for meditation in 32 chapters, in the vein of «The Way», with special attention to the human virtues. It speaks to the whole person, «body and soul, nature and grace». First published posthumously in 1986."
      },
      citas: [
        "Cuanto más generoso seas, por Dios, serás más feliz.",
        "La alegría es una consecuencia de la entrega.",
        "Ante Dios, ninguna ocupación es por sí misma grande ni pequeña. Todo adquiere el valor del Amor con que se realiza.",
        "El heroísmo del trabajo está en «acabar» cada tarea.",
        "Los que nos hemos dedicado a Dios, nada hemos perdido."
      ],
      archivos: {},
      externos: [
        { formato: "web", idioma: "es", texto: "escriva.org", url: "https://escriva.org/es/surco/" },
        { formato: "web", idioma: "en", texto: "escriva.org", url: "https://escriva.org/en/surco/" }
      ],
      comprar: [{ texto: "librerías (escriva.org)", url: "https://escriva.org/es/page/where-to-buy-a-book/" }],
      fuente: { texto: "Texto publicado por la Fundación Studium en escriva.org (obra protegida por derechos de autor)", url: "https://escriva.org/es/surco/" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/surco" },
      parecidos: ["escriva-camino", "escriva-forja", "escriva-amigos-de-dios"]
    },
    {
      id: "escriva-forja",
      titulo: "Forja",
      autor: "San Josemaría Escrivá",
      anio: "1987",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      porque: {"es":"Para quien lleva tiempo intentando vivir su fe y siente que avanza lento o que repite las mismas caídas. «Forja» habla de la lucha diaria, del desánimo y de volver a empezar. Se agradece en épocas de cansancio, porque da pie a rezar con sinceridad lo que de verdad pasa por dentro.","en":"For anyone who has been trying to live their faith for some time and feels progress is slow or the same falls keep returning. «The Forge» speaks about daily struggle, discouragement and starting again. It is welcome in tired seasons, because it gives a way to pray honestly about what is really going on inside."},
      imagen: { src: "img/portadas/escriva-forja.jpg", credito: { es: "Joseph Wright of Derby, «Una herrería», 1772", en: "Joseph Wright of Derby, «An Iron Forge», 1772" }, url: "https://commons.wikimedia.org/wiki/File:Joseph_Wright_of_Derby_(1734-1797)_-_An_Iron_Forge_-_T06670_-_Tate.jpg" },
      resumen: {
        es: "1055 puntos de meditación en 13 capítulos, muchos de ellos autobiográficos aunque escritos en tercera persona. Recorre el camino del cristiano hacia la identificación con Cristo. Primera edición de 1987.",
        en: "1055 points for meditation in 13 chapters, many of them autobiographical though written in the third person. It follows the Christian's path towards identification with Christ. First published in 1987."
      },
      citas: [
        "Ojalá pueda decirse que la característica que define tu vida es «amar la Voluntad de Dios».",
        "Hazme santo, mi Dios, aunque sea a palos.",
        "Si has cometido un error, pequeño o grande, ¡vuelve corriendo a Dios!",
        "Si eres fiel, podrás llamarte vencedor. En tu vida, aunque pierdas algunos combates, no conocerás derrotas.",
        "La vida espiritual es un continuo comenzar y recomenzar."
      ],
      archivos: {},
      externos: [
        { formato: "web", idioma: "es", texto: "escriva.org", url: "https://escriva.org/es/forja/" },
        { formato: "web", idioma: "en", texto: "escriva.org", url: "https://escriva.org/en/forja/" }
      ],
      comprar: [{ texto: "librerías (escriva.org)", url: "https://escriva.org/es/page/where-to-buy-a-book/" }],
      fuente: { texto: "Texto publicado por la Fundación Studium en escriva.org (obra protegida por derechos de autor)", url: "https://escriva.org/es/forja/" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/forja" },
      parecidos: ["escriva-camino", "escriva-surco", "one-with-jesus"]
    },
    {
      id: "escriva-es-cristo-que-pasa",
      titulo: "Es Cristo que pasa",
      autor: "San Josemaría Escrivá",
      anio: "1973",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      porque: {"es":"Para quien quiere vivir el año litúrgico con más hondura y no solo cumplirlo. Cada homilía acompaña una fiesta y la conecta con el trabajo, la familia y la vida corriente. Se lee mejor de a una, en la semana de la fiesta correspondiente, y deja ideas concretas para esos días.","en":"For anyone who wants to live the liturgical year with more depth and not merely get through it. Each homily accompanies a feast and ties it to work, family and ordinary life. It reads best one at a time, in the week of the corresponding feast, and leaves concrete ideas for those days."},
      imagen: { src: "img/portadas/escriva-es-cristo-que-pasa.jpg", credito: { es: "Duccio di Buoninsegna, «La vocación de Pedro y Andrés», 1308-1311", en: "Duccio di Buoninsegna, «The Calling of the Apostles Peter and Andrew», 1308-1311" }, url: "https://commons.wikimedia.org/wiki/File:Duccio_di_Buoninsegna,_The_Calling_of_the_Apostles_Peter_and_Andrew,_1308-1311,_NGA_282.jpg" },
      resumen: {
        es: "18 homilías pronunciadas en fiestas del año litúrgico. El hilo es la filiación divina, junto con la llamada universal a la santidad, la santificación del trabajo ordinario, la contemplación en medio del mundo y la unidad de vida. Fueron predicadas de viva voz a personas muy diversas, no escritas como tratado. Primera edición de 1973.",
        en: "18 homilies preached on feasts of the liturgical year. The common thread is divine filiation, together with the universal call to holiness, the sanctification of ordinary work, contemplation in the middle of the world and unity of life. They were spoken to very varied listeners, not written as a treatise. First published in 1973."
      },
      citas: [
        "Trabajar así es oración. Estudiar así es oración. Investigar así es oración. No salimos nunca de lo mismo: todo es oración, todo puede y debe llevarnos a Dios, alimentar ese trato continuo con Él, de la mañana a la noche.",
        "Todo trabajo honrado puede ser oración; y todo trabajo, que es oración, es apostolado.",
        "Hemos de amar el mundo, el trabajo, las realidades humanas. Porque el mundo es bueno.",
        "Dios ha querido que seamos cooperadores suyos, ha querido correr el riesgo de nuestra libertad.",
        "Tratad a José y encontraréis a Jesús."
      ],
      archivos: {},
      externos: [
        { formato: "web", idioma: "es", texto: "escriva.org", url: "https://escriva.org/es/es-cristo-que-pasa/" },
        { formato: "web", idioma: "en", texto: "escriva.org", url: "https://escriva.org/en/es-cristo-que-pasa/" }
      ],
      comprar: [{ texto: "librerías (escriva.org)", url: "https://escriva.org/es/page/where-to-buy-a-book/" }],
      fuente: { texto: "Texto publicado por la Fundación Studium en escriva.org (obra protegida por derechos de autor)", url: "https://escriva.org/es/es-cristo-que-pasa/" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/es-cristo-que-pasa" },
      parecidos: ["escriva-amigos-de-dios", "marmion-vida-del-alma", "presencia-de-dios"]
    },
    {
      id: "escriva-amigos-de-dios",
      titulo: "Amigos de Dios",
      autor: "San Josemaría Escrivá",
      anio: "1977",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      porque: {"es":"Para quien quiere crecer en las virtudes sin convertirlas en una lista de tareas. Las homilías presentan la lealtad, la sinceridad, la alegría o la laboriosidad como parte del trato con Dios y no como un asunto de simple buena conducta. Es una lectura apropiada para un examen personal tranquilo, una virtud por vez.","en":"For anyone who wants to grow in the virtues without turning them into a to-do list. The homilies present loyalty, sincerity, joy or hard work as part of one's dealing with God and not as a matter of mere good behaviour. It is a fitting read for a calm personal review, one virtue at a time."},
      imagen: { src: "img/portadas/escriva-amigos-de-dios.jpg", credito: { es: "Johannes Vermeer, «Cristo en casa de Marta y María», c. 1655", en: "Johannes Vermeer, «Christ in the House of Martha and Mary», c. 1655" }, url: "https://commons.wikimedia.org/wiki/File:Johannes_(Jan)_Vermeer_-_Christ_in_the_House_of_Martha_and_Mary_-_Google_Art_Project.jpg" },
      resumen: {
        es: "18 homilías que toman las virtudes cristianas como hilo de un «coloquio filial con Dios». Publicado en 1977, es la primera obra póstuma del autor.",
        en: "18 homilies that take the Christian virtues as the thread of a «filial conversation with God». Published in 1977, it was the author's first posthumous work."
      },
      citas: [
        "Estas crisis mundiales son crisis de santos.",
        "El santo no nace: se forja en el continuo juego de la gracia divina y de la correspondencia humana.",
        "La libertad y la entrega no se contradicen; se sostienen mutuamente.",
        "Nadie puede elegir por nosotros: he aquí el grado supremo de dignidad en los hombres: que por sí mismos, y no por otros, se dirijan hacia el bien.",
        "La vida interior consiste en comenzar y recomenzar cada día."
      ],
      archivos: {},
      externos: [
        { formato: "web", idioma: "es", texto: "escriva.org", url: "https://escriva.org/es/amigos-de-dios/" },
        { formato: "web", idioma: "en", texto: "escriva.org", url: "https://escriva.org/en/amigos-de-dios/" }
      ],
      comprar: [{ texto: "librerías (escriva.org)", url: "https://escriva.org/es/page/where-to-buy-a-book/" }],
      fuente: { texto: "Texto publicado por la Fundación Studium en escriva.org (obra protegida por derechos de autor)", url: "https://escriva.org/es/amigos-de-dios/" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/amigos-de-dios" },
      parecidos: ["escriva-es-cristo-que-pasa", "escriva-surco", "presencia-de-dios"]
    },
    {
      id: "escriva-amar-a-la-iglesia",
      titulo: "Amar a la Iglesia",
      autor: "San Josemaría Escrivá",
      anio: "1986",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      porque: {"es":"Para quien se siente incómodo, distante o decepcionado con la Iglesia y quiere entender por qué se le puede querer pese a las fallas de sus miembros. También ayuda a los sacerdotes y a quienes rezan por ellos. Son tres textos distintos, cortos, que se pueden leer por separado según el momento.","en":"For anyone who feels uneasy, distant or disappointed with the Church and wants to understand why it can be loved despite the failings of its members. It also helps priests and those who pray for them. They are three distinct, short texts that can be read separately depending on the moment."},
      imagen: { src: "img/portadas/escriva-amar-a-la-iglesia.jpg", credito: { es: "Giovanni Paolo Panini, «Interior de San Pedro de Roma», c. 1754", en: "Giovanni Paolo Panini, «Interior of Saint Peter's, Rome», c. 1754" }, url: "https://commons.wikimedia.org/wiki/File:Giovanni_Paolo_Panini,_Interior_of_Saint_Peter%27s,_Rome,_c._1754,_NGA_50884.jpg" },
      resumen: {
        es: "Reúne las homilías «Lealtad a la Iglesia», «El fin sobrenatural de la Iglesia» y «Sacerdote para la eternidad», con presentación de Jesús Urteaga y dos escritos del beato Álvaro del Portillo.",
        en: "It gathers the homilies «Loyalty to the Church», «The Supernatural Aim of the Church» and «A Priest Forever», with a presentation by Jesús Urteaga and two writings by Blessed Álvaro del Portillo."
      },
      citas: [
        "No concibo que se viva un cariño verdadero a la propia madre, y que se hable de esa madre con despego.",
        "Nuestra Madre es Santa, porque ha nacido pura y continuará sin mácula por la eternidad.",
        "¡Qué luminosa es nuestra fe! Todos somos en Cristo, porque Él es la cabeza del cuerpo de la Iglesia."
      ],
      archivos: {},
      externos: [
        { formato: "web", idioma: "es", texto: "escriva.org", url: "https://escriva.org/es/amar-a-la-iglesia/" },
        { formato: "web", idioma: "en", texto: "escriva.org", url: "https://escriva.org/en/amar-a-la-iglesia/" }
      ],
      comprar: [{ texto: "librerías (escriva.org)", url: "https://escriva.org/es/page/where-to-buy-a-book/" }],
      fuente: { texto: "Texto publicado por la Fundación Studium en escriva.org (obra protegida por derechos de autor)", url: "https://escriva.org/es/amar-a-la-iglesia/" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/amar-la-iglesia-0" },
      parecidos: ["escriva-es-cristo-que-pasa", "escriva-conversaciones", "ortodoxia"]
    },
    {
      id: "escriva-en-dialogo-con-el-senor",
      titulo: "En diálogo con el Señor",
      autor: "San Josemaría Escrivá",
      anio: "2017",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      porque: {"es":"Para quien quiere rezar mejor y se queda sin palabras ante Dios. Estos textos nacieron como predicación hablada, y se nota: van pensando en voz alta, con ejemplos y preguntas. Sirven de acompañante para la oración de cada día, leyendo un texto antes y quedándose luego en silencio con lo que haya tocado.","en":"For anyone who wants to pray better and runs out of words before God. These texts began as spoken preaching, and it shows: they think aloud, with examples and questions. They work as a companion for daily prayer, reading one text beforehand and then staying quiet with whatever it has touched."},
      imagen: { src: "img/portadas/escriva-en-dialogo-con-el-senor.jpg", credito: { es: "Henry Ossawa Tanner, «Nicodemo visita a Jesús», 1899", en: "Henry Ossawa Tanner, «Nicodemus Visiting Jesus», 1899" }, url: "https://commons.wikimedia.org/wiki/File:Nicodemus_Visiting_Jesus,_by_Henry_Ossawa_Tanner.jpg" },
      resumen: {
        es: "25 textos de su predicación a miembros del Opus Dei en Roma entre 1954 y 1975, publicados para el público general en 2017. Temas frecuentes: la identificación con Cristo, la filiación divina, el amor a Dios y a la Iglesia, la oración, la humildad y la caridad fraterna. Su fin es ayudar a hacer oración personal.",
        en: "25 texts from his preaching to members of Opus Dei in Rome between 1954 and 1975, published for a general readership in 2017. Recurring themes: identification with Christ, divine filiation, love for God and the Church, prayer, humility and fraternal charity. It is meant to help the reader pray."
      },
      citas: [
        "La oración, hijos, es el fundamento de toda labor sobrenatural.",
        "Para ser santo, hijo, hay que rezar: no tengo otra receta para alcanzar la santidad.",
        "Ante todo, enseguida, la charla con tu Padre Dios, buscando al Señor en el centro de tu alma."
      ],
      archivos: {},
      externos: [{ formato: "web", idioma: "es", texto: "escriva.org", url: "https://escriva.org/es/en-dialogo-con-el-se%C3%B1or/" }],
      comprar: [{ texto: "librerías (escriva.org)", url: "https://escriva.org/es/page/where-to-buy-a-book/" }],
      fuente: { texto: "Texto publicado por la Fundación Studium en escriva.org (obra protegida por derechos de autor)", url: "https://escriva.org/es/en-dialogo-con-el-se%C3%B1or/" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/en-dialogo-con-el-senor" },
      parecidos: ["escriva-forja", "one-with-jesus", "presencia-de-dios"]
    },
    {
      id: "escriva-santo-rosario",
      titulo: "Santo Rosario",
      autor: "San Josemaría Escrivá",
      anio: "1934",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      porque: {"es":"Para quien reza el rosario y se distrae, o quiere empezar a rezarlo. Cada misterio trae una escena breve de la vida de Jesús y de María, y con eso tu mente tiene dónde apoyarse. Si piensas que siempre es lo mismo, el prólogo responde que así hablan los que se aman. Puedes leer una consideración antes de cada decena.","en":"For anyone who prays the rosary and gets distracted, or wants to start praying it. Each mystery brings a short scene from the life of Jesus and Mary, and your mind has something to lean on. If you think it is always the same thing, the preface answers that this is how people who love each other talk. You can read one consideration before each decade."},
      imagen: { src: "img/portadas/escriva-santo-rosario.jpg", credito: { es: "Caravaggio, «Virgen del Rosario», c. 1607", en: "Caravaggio, «Madonna of the Rosary», c. 1607" }, url: "https://commons.wikimedia.org/wiki/File:Madonna_of_the_Rosary-Caravaggio_(1607).jpg" },
      resumen: {
        es: "Consideraciones breves sobre los misterios gozosos, dolorosos y gloriosos, y un comentario a la letanía lauretana; desde 2003 incluye un apéndice con los misterios luminosos. Lo escribió de un tirón en 1931, en la acción de gracias después de la Misa, y se publicó en 1934.",
        en: "Short considerations on the joyful, sorrowful and glorious mysteries, and a commentary on the Litany of Loreto; since 2003 it includes an appendix with the luminous mysteries. He wrote it at one sitting in 1931, during his thanksgiving after Mass, and it was published in 1934."
      },
      citas: [
        "Amigo mío: si tienes deseos de ser grande, hazte pequeño.",
        "Ser pequeño exige creer como creen los niños, amar como aman los niños, abandonarse como se abandonan los niños..., rezar como rezan los niños.",
        "¿Siempre lo mismo? ¿Y no se dicen siempre lo mismo los que se aman?",
        "El principio del camino, que tiene por final la completa locura por Jesús, es un confiado amor hacia María Santísima."
      ],
      archivos: {},
      externos: [
        { formato: "web", idioma: "es", texto: "escriva.org", url: "https://escriva.org/es/santo-rosario/" },
        { formato: "web", idioma: "en", texto: "escriva.org", url: "https://escriva.org/en/santo-rosario/" }
      ],
      comprar: [{ texto: "librerías (escriva.org)", url: "https://escriva.org/es/page/where-to-buy-a-book/" }],
      fuente: { texto: "Texto publicado por la Fundación Studium en escriva.org (obra protegida por derechos de autor)", url: "https://escriva.org/es/santo-rosario/" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/santo-rosario" },
      parecidos: ["escriva-via-crucis", "escriva-camino", "imitacion-de-cristo"]
    },
    {
      id: "escriva-via-crucis",
      titulo: "Via Crucis",
      autor: "San Josemaría Escrivá",
      anio: "1981",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      porque: {"es":"Para quien quiere acompañar a Jesús en la Pasión de manera personal, en Cuaresma o en un día difícil. Los comentarios son breves y cercanos, y los puntos numerados permiten detenerse en uno solo. Ayuda sobre todo a quien atraviesa un dolor y busca no quedarse solo con él.","en":"For anyone who wants to accompany Jesus in His Passion in a personal way, in Lent or on a hard day. The commentaries are short and close, and the numbered points allow one to dwell on just one. It helps above all those going through pain who do not want to be left alone with it."},
      imagen: { src: "img/portadas/escriva-via-crucis.jpg", credito: { es: "Rafael, «Caída en el camino del Calvario», 1517", en: "Raphael, «Christ Falls on the Way to Calvary», 1517" }, url: "https://commons.wikimedia.org/wiki/File:Raffaello_Sanzio_-_Christ_Falls_on_the_Way_to_Calvary_-_WGA18828.jpg" },
      resumen: {
        es: "Comentarios breves a las catorce estaciones, nacidos de su oración personal. Cada estación trae un relato y unos puntos de meditación numerados. Primera edición de 1981.",
        en: "Short commentaries on the fourteen stations, born of his personal prayer. Each station has a narrative and numbered points for meditation. First published in 1981."
      },
      citas: [
        "Dios es mi Padre, aunque me envíe sufrimiento. Me ama con ternura, aun hiriéndome.",
        "Es verdaderamente suave y amable la Cruz de Jesús. Ahí no cuentan las penas; solo la alegría de saberse corredentores con Él.",
        "Amor con amor se paga. Pero la certeza del cariño la da el sacrificio.",
        "Mi yugo es la libertad, mi yugo es el amor, mi yugo es la unidad, mi yugo es la vida, mi yugo es la eficacia."
      ],
      archivos: {},
      externos: [
        { formato: "web", idioma: "es", texto: "escriva.org", url: "https://escriva.org/es/via-crucis/" },
        { formato: "web", idioma: "en", texto: "escriva.org", url: "https://escriva.org/en/via-crucis/" }
      ],
      comprar: [{ texto: "librerías (escriva.org)", url: "https://escriva.org/es/page/where-to-buy-a-book/" }],
      fuente: { texto: "Texto publicado por la Fundación Studium en escriva.org (obra protegida por derechos de autor)", url: "https://escriva.org/es/via-crucis/" },
      delibris: {"valor":6,"genero":"Espiritualidad","url":"https://www.delibris.org/es/crucis-1"},
      parecidos: ["escriva-santo-rosario", "imitacion-de-cristo", "escriva-forja"]
    },
    {
      id: "escriva-cartas-1",
      titulo: "Cartas I",
      autor: "San Josemaría Escrivá",
      anio: "2020",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      porque: {"es":"Para quien quiere conocer el espíritu del Opus Dei en palabras del fundador y no por resúmenes. Las cuatro cartas hablan de la santidad en la vida corriente, el trabajo, la oración en medio del mundo, la libertad y la amistad. Son textos largos y pausados: conviene leer de a una carta, partiendo por la introducción, que cuenta cómo se escribieron y cómo se recibieron.","en":"For anyone who wants to know the spirit of Opus Dei in the founder's own words rather than through summaries. The four letters speak of holiness in ordinary life, work, prayer in the midst of the world, freedom and friendship. They are long, unhurried texts: it is best to read one letter at a time, starting with the introduction, which tells how they were written and received."},
      imagen: { src: "img/portadas/escriva-cartas-1.jpg", credito: { es: "Johannes Vermeer, «Mujer de azul leyendo una carta», c. 1663", en: "Johannes Vermeer, «Woman in Blue Reading a Letter», c. 1663" }, url: "https://commons.wikimedia.org/wiki/File:Johannes_Vermeer_-_Woman_in_Blue_Reading_a_Letter_-_WGA24657.jpg" },
      resumen: {
        es: "Las cuatro primeras «Cartas» largas del fundador a los miembros del Opus Dei, con cuya edición pública se comenzó en septiembre de 2020. Tratan de la vida ordinaria como camino de santidad, la humildad, la misión del cristiano en la vida social y la caridad al transmitir la fe.",
        en: "The founder's first four long «Letters» to the members of Opus Dei, whose public edition began in September 2020. They deal with ordinary life as a path to holiness, humility, the Christian's mission in social life and charity in passing on the faith."
      },
      citas: [
        "Hijos míos, lo extraordinario nuestro es lo ordinario: lo ordinario hecho con perfección.",
        "La santidad no es cosa para privilegiados: que a todos nos llama el Señor, que de todos espera Amor: de todos, estén donde estén; de todos, cualquiera que sea su estado, su profesión o su oficio.",
        "Todos los caminos de la tierra pueden ser ocasión de un encuentro con Cristo.",
        "No te turbe conocerte como eres: así, de barro. No te preocupe."
      ],
      archivos: {},
      // opusdei.org publica cada carta por separado en EPUB y PDF (edición de Luis Cano, © Scriptor y Fundación Studium).
      externos: [
        { formato: "epub", idioma: "es", texto: "Carta 1 · opusdei.org", url: "https://multimedia.opusdei.org/doc/epub/Singuli%20dies20240511170204015700.epub" },
        { formato: "pdf", idioma: "es", texto: "Carta 1 · opusdei.org", url: "https://multimedia.opusdei.org/doc/pdf/Singuli-dies-cristiano%20vida%20corriente-opusdei20240511170226271129.pdf" },
        { formato: "epub", idioma: "es", texto: "Carta 2 · opusdei.org", url: "https://multimedia.opusdei.org/doc/epub/Carta%202%20de%20San%20Josemar%C3%ADa20230816092931794913.epub" },
        { formato: "pdf", idioma: "es", texto: "Carta 2 · opusdei.org", url: "https://multimedia.opusdei.org/doc/pdf/Carta%20Josemaria%20Escriva%20Humildad20221114095438261613.pdf" },
        { formato: "epub", idioma: "es", texto: "Carta 3 · opusdei.org", url: "https://multimedia.opusdei.org/doc/epub/carta3sjme%20-%20Josemaria%20Escriva%20de%20Balaguer20220107144802012927.epub" },
        { formato: "pdf", idioma: "es", texto: "Carta 3 · opusdei.org", url: "https://multimedia.opusdei.org/doc/pdf/Carta%20sanJosemaria%20cristiano%20vida%20social20220117131850319581.pdf" },
        { formato: "epub", idioma: "es", texto: "Carta 4 · opusdei.org", url: "https://multimedia.opusdei.org/doc/epub/Vos_autem20221222115955175662.epub" },
        { formato: "pdf", idioma: "es", texto: "Carta 4 · opusdei.org", url: "https://multimedia.opusdei.org/doc/pdf/San%20Josemaria%20caridad%20transmision%20fe20221222120015808915.pdf" }
      ],
      comprar: [{ texto: "librerías (escriva.org)", url: "https://escriva.org/es/page/where-to-buy-a-book/" }],
      fuente: { texto: "Cada carta en EPUB y PDF en opusdei.org, edición de Luis Cano (© Scriptor y Fundación Studium; obra protegida por derechos de autor)", url: "https://opusdei.org/es-cl/article/santidad-cristianos-vida-corriente/" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/cartas-i-edicion-critico-historica" },
      parecidos: ["escriva-cartas-2", "escriva-carta-29", "escriva-es-cristo-que-pasa"]
    },
    {
      id: "escriva-cartas-2",
      titulo: "Cartas II",
      autor: "San Josemaría Escrivá",
      anio: "2022",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      porque: {"es":"Para quien ya leyó las primeras cartas y quiere seguir, y para padres, profesores y educadores que se preguntan qué papel tiene la fe en la formación de los jóvenes. El tono es el de un padre que conversa y no escribe un tratado, así que vuelve sobre los mismos temas: educación, libertad, juventud y servicio a la Iglesia. Mejor leer una carta por vez.","en":"For anyone who has read the first letters and wants to continue, and for parents, teachers and educators who ask what role faith has in forming young people. The tone is that of a father in conversation, not of a treatise, so he returns to the same themes: education, freedom, youth and service to the Church. It is best to read one letter at a time."},
      imagen: { src: "img/portadas/escriva-cartas-2.jpg", credito: { es: "Johannes Vermeer, «Muchacha leyendo una carta junto a la ventana», c. 1657-1659", en: "Johannes Vermeer, «Girl Reading a Letter at an Open Window», c. 1657-1659" }, url: "https://commons.wikimedia.org/wiki/File:Johannes_Vermeer_-_Girl_Reading_a_Letter_by_an_Open_Window_-_Google_Art_Project.jpg" },
      resumen: {
        es: "Cuatro cartas (n.º 5 a 8), fechadas entre 1939 y 1943 y muy reelaboradas en los años sesenta. Tratan de la misión de los laicos en la educación, el carisma del Opus Dei y su misión evangelizadora, la formación cristiana de la juventud y el espíritu de servicio a la Iglesia. Publicadas en 2022.",
        en: "Four letters (nos. 5 to 8), dated between 1939 and 1943 and extensively reworked in the 1960s. They deal with the mission of lay people in education, the charism of Opus Dei and its evangelising mission, the Christian formation of young people and the spirit of service to the Church. Published in 2022."
      },
      citas: [
        "Solo cuando los hombres se acostumbren a decir y a oír la verdad, habrá comprensión y concordia.",
        "El cristiano, que se sabe libre, pierde gustoso la libertad por amor a Jesucristo, para ser servidor de sus hermanos los hombres.",
        "La verdad no puede ser artículo de lujo.",
        "Nadie puede frenar una impaciencia santa, divina, por servir a la Iglesia y a las almas."
      ],
      archivos: {},
      // opusdei.org publica cada carta por separado en EPUB y PDF (edición de Luis Cano, © Scriptor y Fundación Studium).
      externos: [
        { formato: "epub", idioma: "es", texto: "Carta 5 · opusdei.org", url: "https://multimedia.opusdei.org/doc/epub/Carta%20sobre%20la%20misio%CC%81n%20de%20los%20cristianos%20laicos%20en%20la%20educacio%CC%81n20250108113317774604.epub" },
        { formato: "pdf", idioma: "es", texto: "Carta 5 · opusdei.org", url: "https://multimedia.opusdei.org/doc/pdf/Carta%20sobre%20la%20misio%CC%81n%20de%20los%20cristianos%20laicos%20en%20la%20educacio%CC%81n20250108113340502737.pdf" },
        { formato: "epub", idioma: "es", texto: "Carta 6 · opusdei.org", url: "https://multimedia.opusdei.org/doc/epub/Algunos_rasgos_del_espiritu_del_opus_dei20231216102204875211.epub" },
        { formato: "pdf", idioma: "es", texto: "Carta 6 · opusdei.org", url: "https://multimedia.opusdei.org/doc/pdf/Algunos_rasgos_del_espiritu_del_opus_dei20231216102226482656.pdf" },
        { formato: "epub", idioma: "es", texto: "Carta 7 · opusdei.org", url: "https://multimedia.opusdei.org/doc/epub/Quem%20per%20annos-labor-san-rafael-opusdei20241022084726105905.epub" },
        { formato: "pdf", idioma: "es", texto: "Carta 7 · opusdei.org", url: "https://multimedia.opusdei.org/doc/pdf/Quem-per-annos-labor-san-rafael-opusdei20241022084745609234.pdf" },
        { formato: "epub", idioma: "es", texto: "Carta 8 · opusdei.org", url: "https://multimedia.opusdei.org/doc/epub/sobre-el-espiritu-de-servicio-a-la-iglesia20250430190014520448.epub" },
        { formato: "pdf", idioma: "es", texto: "Carta 8 · opusdei.org", url: "https://multimedia.opusdei.org/doc/pdf/sobre-el-espiritu-de-servicio-a-la-iglesia20250430185942125318.pdf" }
      ],
      comprar: [{ texto: "librerías (escriva.org)", url: "https://escriva.org/es/page/where-to-buy-a-book/" }],
      fuente: { texto: "Cada carta en EPUB y PDF en opusdei.org, edición de Luis Cano (© Scriptor y Fundación Studium; obra protegida por derechos de autor)", url: "https://opusdei.org/es-cl/article/carta-san-josemaria-mision-cristianos-educacion/" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/cartas-ii-edicion-critico-historica" },
      parecidos: ["escriva-cartas-1", "escriva-carta-29", "escriva-amar-a-la-iglesia"]
    },
    {
      id: "escriva-carta-29",
      titulo: "Carta n.º 29",
      autor: "San Josemaría Escrivá",
      anio: "1959",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      porque: {"es":"Para quien ha oído hablar del Opus Dei y se pregunta cómo encaja en él el matrimonio y la vida de familia. La carta tiene un tono familiar, de padre que conversa, y explica el origen de un apostolado concreto. Es una lectura de contexto histórico y de espíritu, más que de consejos prácticos.","en":"For anyone who has heard of Opus Dei and wonders how marriage and family life fit into it. The letter has a familiar tone, that of a father in conversation, and explains the origin of a particular apostolate. It is a read for historical context and spirit rather than for practical advice."},
      imagen: { src: "img/portadas/escriva-carta-29.jpg", credito: { es: "Gabriël Metsu, «Mujer leyendo una carta», c. 1665", en: "Gabriël Metsu, «Woman Reading a Letter», c. 1665" }, url: "https://commons.wikimedia.org/wiki/File:Woman_Reading_a_Letter_by_Gabri%C3%ABl_Metsu.jpg" },
      resumen: {
        es: "Carta larga, fechada el 9 de enero de 1959, sobre la obra de San Gabriel: el apostolado con personas que, en general, siguen el camino del matrimonio. Pertenece al género de las «Cartas» del fundador sobre el carisma y la historia del Opus Dei, en tono familiar. Su edición crítica apareció en «Studia et Documenta» 17 (2023).",
        en: "A long letter, dated 9 January 1959, on the work of Saint Gabriel: the apostolate with people who are, in general, called to marriage. It belongs to the founder's «Letters» on the charism and history of Opus Dei, written in a familiar tone. Its critical edition appeared in «Studia et Documenta» 17 (2023)."
      },
      citas: [
        "En la vida espiritual no hay nada que inventar; solo cabe luchar por identificarse con Cristo.",
        "Pobre concepto tiene del matrimonio, que es un ideal y una vocación, el que piensa que la alegría se acaba cuando empiezan las dificultades y contratiempos que la vida lleva consigo.",
        "Que os queráis, que os tengáis siempre el amor ilusionado que os tuvisteis cuando erais novios.",
        "El trigo no se siembra a sacos, sino grano a grano."
      ],
      archivos: {},
      externos: [{ formato: "web", idioma: "es", texto: "escriva.org", url: "https://escriva.org/es/carta-29/" }],
      comprar: [{ texto: "librerías (escriva.org)", url: "https://escriva.org/es/page/where-to-buy-a-book/" }],
      fuente: { texto: "Texto publicado por la Fundación Studium en escriva.org (obra protegida por derechos de autor)", url: "https://escriva.org/es/carta-29/" },
      delibris: null,
      parecidos: ["escriva-cartas-1", "escriva-cartas-2", "escriva-es-cristo-que-pasa"]
    },
    {
      id: "escriva-conversaciones",
      titulo: "Conversaciones con Mons. Escrivá de Balaguer",
      autor: "San Josemaría Escrivá",
      anio: "1968",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      porque: {"es":"Para quien quiere oír al fundador respondiendo preguntas directas de periodistas, sin el tono de la predicación. Las entrevistas tocan temas que siguen vigentes, como la libertad, el trabajo y el papel de la mujer, y el libro cierra con la homilía «Amar al mundo apasionadamente», que condensa su mensaje. Es una buena puerta de entrada a su pensamiento y se lee entrevista por entrevista.","en":"For anyone who wants to hear the founder answering journalists' direct questions, without the tone of preaching. The interviews touch on subjects that remain current, such as freedom, work and the role of women, and the book closes with the homily \"Passionately Loving the World,\" which condenses his message. It is a good doorway into his thinking and can be read one interview at a time."},
      imagen: { src: "img/portadas/escriva-conversaciones.jpg", credito: { es: "Alberto Durero, «Jesús entre los doctores», 1506", en: "Albrecht Dürer, «Jesus among the Doctors», 1506" }, url: "https://commons.wikimedia.org/wiki/File:Albrecht_D%C3%BCrer_-_Jesus_among_the_Doctors_-_Google_Art_Project.jpg" },
      resumen: {
        es: "Siete entrevistas de 1966 a 1968 (Le Figaro, The New York Times, Time, L'Osservatore della Domenica, Telva, Gaceta Universitaria y Palabra) sobre la Iglesia y el Concilio, las libertades personales, la universidad, la mujer en la sociedad y el Opus Dei. Cierra con la homilía «Amar al mundo apasionadamente», del 8 de octubre de 1967.",
        en: "Seven interviews from 1966 to 1968 (Le Figaro, The New York Times, Time, L'Osservatore della Domenica, Telva, Gaceta Universitaria and Palabra) on the Church and the Council, personal freedoms, the university, women in society and Opus Dei. It ends with the homily «Passionately Loving the World», of 8 October 1967."
      },
      citas: [
        "Hijos míos, allí donde están vuestros hermanos los hombres, allí donde están vuestras aspiraciones, vuestro trabajo, vuestros amores, allí está el sitio de vuestro encuentro cotidiano con Cristo.",
        "El mundo no es malo, porque ha salido de las manos de Dios, porque es criatura suya, porque Yaveh lo miró y vio que era bueno. Somos los hombres los que lo hacemos malo y feo, con nuestros pecados y nuestras infidelidades.",
        "Hay un algo santo, divino, escondido en las situaciones más comunes, que toca a cada uno de vosotros descubrir.",
        "No hay otro camino, hijos míos: o sabemos encontrar en nuestra vida ordinaria al Señor, o no lo encontraremos nunca."
      ],
      archivos: {},
      externos: [
        { formato: "web", idioma: "es", texto: "escriva.org", url: "https://escriva.org/es/conversaciones/" },
        { formato: "web", idioma: "en", texto: "escriva.org", url: "https://escriva.org/en/conversaciones/" }
      ],
      comprar: [{ texto: "librerías (escriva.org)", url: "https://escriva.org/es/page/where-to-buy-a-book/" }],
      fuente: { texto: "Texto publicado por la Fundación Studium en escriva.org (obra protegida por derechos de autor)", url: "https://escriva.org/es/conversaciones/" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/conversaciones-con-mons-escriva-de-balaguer" },
      parecidos: ["escriva-amar-a-la-iglesia", "escriva-discursos-universidad", "ortodoxia"]
    },
    {
      id: "escriva-abadesa-de-las-huelgas",
      titulo: "La Abadesa de las Huelgas",
      autor: "San Josemaría Escrivá",
      anio: "1944",
      idioma: "es",
      categoria: "ensayo",
      recomendado: false,
      porque: {"es":"Para quien conoce a san Josemaría por sus libros de oración y quiere ver otra faceta suya: la del estudioso que trabaja con documentos y razona con rigor jurídico. Sirve también a quien se interesa por la historia de los monasterios en España. Es lectura de consulta, para ir por capítulos y no de corrido.","en":"For readers who know Saint Josemaría from his books on prayer and want to see another side of him: the scholar who works from documents and argues with legal rigour. It also suits anyone interested in the history of monasteries in Spain. It is a book to consult chapter by chapter rather than read straight through."},
      imagen: { src: "img/portadas/escriva-abadesa-de-las-huelgas.jpg", credito: { es: "Alfonso VIII y Leonor, fundadores de Las Huelgas, miniatura medieval", en: "Alfonso VIII and Eleanor, founders of Las Huelgas, medieval miniature" }, url: "https://commons.wikimedia.org/wiki/File:Alfonso_VIII_de_Castilla_y_Leonor.jpg" },
      resumen: {
        es: "Estudio teológico-jurídico, hecho sobre fuentes originales, de la jurisdicción cuasi episcopal que tuvo la abadesa del monasterio de Las Huelgas, en Burgos. Doce capítulos y dos apéndices: la serie cronológica de las abadesas y las reales cédulas de Felipe V. Primera edición de 1944.",
        en: "A theological and juridical study, based on original sources, of the quasi-episcopal jurisdiction held by the abbess of the monastery of Las Huelgas in Burgos. Twelve chapters and two appendices: the chronological list of abbesses and the royal decrees of Philip V. First published in 1944."
      },
      citas: [
        "Aquí te presento, amable lector, a la famosa Abadesa de Las Huelgas.",
        "Pero no te asustes, porque desde ahora te adelanto que, si te decides a recorrer el camino, podrás también permitirte algún esparcimiento a cuenta de las anécdotas que sembré a lo largo de este relato, para tu recreo y tu descanso.",
        "Pero si tomas en cuenta la grandeza varias veces secular del Monasterio que las cobija, alzarás conmigo el corazón a Dios y pedirás al Señor de la mies que envíe más almas a esta ilustre Casa."
      ],
      archivos: {},
      externos: [{ formato: "web", idioma: "es", texto: "escriva.org", url: "https://escriva.org/es/la-abadesa-de-las-huelgas/" }],
      comprar: [{ texto: "librerías (escriva.org)", url: "https://escriva.org/es/page/where-to-buy-a-book/" }],
      fuente: { texto: "Texto publicado por la Fundación Studium en escriva.org (obra protegida por derechos de autor)", url: "https://escriva.org/es/la-abadesa-de-las-huelgas/" },
      delibris: {"valor":6,"genero":"Pensamiento","url":"https://www.delibris.org/es/la-abadesa-de-las-huelgas-edicion-critico-historica"},
      parecidos: ["escriva-discursos-universidad", "escriva-conversaciones", "escriva-cartas-1"]
    },
    {
      id: "escriva-discursos-universidad",
      titulo: "Discursos sobre la Universidad",
      autor: "San Josemaría Escrivá",
      anio: "s. f.",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      porque: {"es":"Para estudiantes, profesores y quienes trabajan en una institución de enseñanza, que se preguntan para qué sirve el estudio y cómo se relaciona con la fe. Los discursos tratan la universidad como un lugar de servicio a la sociedad. También interesan a quien quiera conocer la historia de la Universidad de Navarra, contada por su fundador.","en":"For students, teachers and anyone working in an educational institution who asks what study is for and how it relates to faith. The speeches treat the university as a place of service to society. They also interest anyone who wants to know the story of the University of Navarra as told by its founder."},
      imagen: { src: "img/portadas/escriva-discursos-universidad.jpg", credito: { es: "Laurentius de Voltolina, «Una clase en la Universidad de Bolonia», siglo XIV", en: "Laurentius de Voltolina, «A Lecture at the University of Bologna», 14th century" }, url: "https://commons.wikimedia.org/wiki/File:Laurentius_de_Voltolina_001.jpg" },
      resumen: {
        es: "Volumen preparado por la Universidad de Navarra con motivo de la beatificación de su fundador. Reúne sus discursos académicos, la homilía del campus de octubre de 1967 y otras intervenciones públicas sobre la universidad; cierra con los discursos del acto académico del 26 de junio de 1992. Prólogo del beato Álvaro del Portillo.",
        en: "A volume prepared by the University of Navarra on the occasion of its founder's beatification. It gathers his academic speeches, the campus homily of October 1967 and other public statements on the university, and closes with the speeches of the academic ceremony of 26 June 1992. Foreword by Blessed Álvaro del Portillo."
      },
      citas: [
        "La Universidad tiene como su más alta misión el servicio a los hombres, el ser fermento de la sociedad en que vive.",
        "Amamos y respetamos la libertad, y creemos en su valor educativo y pedagógico. Estamos convencidos de que en un clima así se forman almas con libertad interior, y se forjan hombres capaces de vivir responsablemente la doctrina de Cristo.",
        "La Universidad sabe que la necesaria objetividad científica rechaza justamente toda neutralidad ideológica, toda ambigüedad, todo conformismo, toda cobardía: el amor a la verdad compromete la vida y el trabajo entero del científico.",
        "La Universidad no vive de espaldas a ninguna incertidumbre, a ninguna inquietud, a ninguna necesidad de los hombres."
      ],
      archivos: {},
      externos: [{ formato: "web", idioma: "es", texto: "escriva.org", url: "https://escriva.org/es/josemaria-escriva-de-balaguer-y-la-universidad/" }],
      comprar: [{ texto: "librerías (escriva.org)", url: "https://escriva.org/es/page/where-to-buy-a-book/" }],
      fuente: { texto: "Texto publicado por la Fundación Studium en escriva.org (obra protegida por derechos de autor)", url: "https://escriva.org/es/josemaria-escriva-de-balaguer-y-la-universidad/" },
      delibris: null,
      parecidos: ["escriva-conversaciones", "escriva-abadesa-de-las-huelgas", "ortodoxia"]
    },

    // ---------- Libros electrónicos gratuitos de opusdei.org: protegidos, descarga en el sitio oficial ----------
    {
      id: "para-mi-vivir-es-cristo",
      titulo: "Para mí, vivir es Cristo",
      autor: "Rodolfo Valdés (ed.)",
      anio: "2018",
      idioma: "es",
      categoria: "lectura",
      recomendado: true,
      resumen: {
        es: "Ocho artículos de siete autores sobre una idea de san Pablo: ser cristiano es vivir en Cristo, vivir nuestra vida con Él y su vida en la nuestra. Parten de una carta pastoral de Mons. Fernando Ocáriz, prelado del Opus Dei, del 14 de febrero de 2017, y recorren la esperanza, la oración contemplativa en medio del mundo, la formación de la persona entera y de la afectividad, la libertad interior, la lucha espiritual como respuesta agradecida al don de Dios y el sentido de misión.",
        en: "Eight articles by seven authors on an idea of Saint Paul: to be a Christian is to live in Christ, to live our life with Him and His life in ours. They start from a pastoral letter of Msgr. Fernando Ocáriz, prelate of Opus Dei, dated 14 February 2017, and cover hope, contemplative prayer in the middle of the world, the formation of the whole person and of the affections, interior freedom, spiritual struggle as a grateful response to God's gift, and the sense of mission."
      },
      porque: {"es":"Para quien busca un hilo común entre su oración, su trabajo y sus afectos, y se pregunta cómo formarse como persona entera. Cada artículo se puede leer por separado, según el tema que hoy importe: la esperanza, la libertad interior o la lucha espiritual. Sirve también para grupos de lectura y conversación.","en":"For anyone looking for a common thread between their prayer, their work and their affections, and who asks how to be formed as a whole person. Each article can be read on its own, according to the theme that matters today: hope, interior freedom or spiritual struggle. It also suits reading and discussion groups."},
      imagen: { src: "img/portadas/para-mi-vivir-es-cristo.jpg", credito: { es: "Caravaggio, «La conversión de san Pablo», c. 1600-1601", en: "Caravaggio, «The Conversion of Saint Paul», c. 1600-1601" }, url: "https://commons.wikimedia.org/wiki/File:Conversion_on_the_Way_to_Damascus-Caravaggio_(c.1600-1).jpg" },
      citas: [
        "Ser cristiano es vivir en Cristo, vivir nuestra vida con Él, vivir su vida en la nuestra.",
        "Descubrir el Amor que Dios nos tiene es el motivo más grande que podemos hallar para amar.",
        "El descubrimiento del Amor de Dios es el motor más potente para nuestra vida cristiana.",
        "No forma el hacer, sino el querer: no solo importa lo que hago, sino también lo que quiero cuando lo hago."
      ],
      archivos: {},
      externos: [
        { formato: "epub", texto: "opusdei.org", url: "https://multimedia.opusdei.org/epub/es/para-mi-vivir-es-cristo.epub" },
        { formato: "pdf", texto: "opusdei.org", url: "https://multimedia.opusdei.org/pdf/es/para-mi-vivir-es-cristo.pdf" }
      ],
      fuente: { texto: "Edición gratuita de la Oficina de Información del Opus Dei (obra protegida por derechos de autor)", url: "https://opusdei.org/es-cl/article/libro-electronico-para-mi-vivir-es-cristo/" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/para-mi-vivir-es-cristo" },
      parecidos: ["one-with-jesus", "marmion-vida-del-alma", "escriva-es-cristo-que-pasa"]
    },
    {
      id: "conocerle-y-conocerte",
      titulo: "Conocerle y conocerte",
      autor: "Rubén Herce (ed.)",
      anio: "2022",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "Doce capítulos de doce autores que forman un itinerario de oración personal: rezar con la Palabra de Dios y con los santos, el silencio interior, cómo habla Dios, las dificultades, la unión entre oración y vida, la oración litúrgica y la contemplación en la vida ordinaria. El título viene de «Camino», n. 91, de san Josemaría: orar es, «en dos palabras: conocerle y conocerte».",
        en: "Twelve chapters by twelve authors that form a path of personal prayer: praying with the Word of God and with the saints, interior silence, how God speaks, difficulties, the unity of prayer and life, liturgical prayer and contemplation in ordinary life. The title comes from «The Way», no. 91, by Saint Josemaría: to pray is, «in two words: to know Him and to know yourself»."
      },
      porque: {"es":"Para quien quiere aprender a rezar o rezar mejor y no sabe cómo empezar, o se desanima cuando la oración parece vacía. Cada capítulo toma una dificultad o un aspecto concreto, de modo que se puede leer por orden o buscar el que hoy hace falta. Resulta útil también para acompañar a otros en su oración.","en":"For anyone who wants to learn to pray, or to pray better, and does not know how to begin, or gets discouraged when prayer seems empty. Each chapter takes up a concrete difficulty or aspect, so it can be read in order or one can look for the chapter needed today. It is also useful for accompanying others in their prayer."},
      imagen: { src: "img/portadas/conocerle-y-conocerte.jpg", credito: { es: "Jean-François Millet, «El Ángelus», 1857-1859", en: "Jean-François Millet, «The Angelus», 1857-1859" }, url: "https://commons.wikimedia.org/wiki/File:Jean-Fran%C3%A7ois_Millet_-_The_Angelus_-_Google_Art_Project.jpg" },
      citas: [
        "A Dios le interesa todo lo nuestro, por trivial o insignificante que parezca.",
        "Nuestro empeño por vivir a su lado es siempre menor que el suyo por tenernos cerca.",
        "Así como hacen los niños en brazos de su madre, podemos descansar en él, entregarle nuestro aturdimiento, refugiarnos en su corazón para alcanzar la paz.",
        "En la vida de la gracia, lo decisivo no es lo que hacemos sino lo que obra el Señor.",
        "Por la fe sabemos que el Señor está siempre al otro lado de la línea."
      ],
      archivos: {},
      externos: [
        { formato: "epub", texto: "opusdei.org", url: "https://multimedia.opusdei.org/doc/epub/Conocerle%20y%20conocerte%20-%20Rube%CC%81n%20Herce20220211103944293804.epub" },
        { formato: "pdf", texto: "opusdei.org", url: "https://multimedia.opusdei.org/doc/pdf/Conocerle-y-conocerte-Rube%CC%81n-Herce-OpusDei20220211104056760739.pdf" }
      ],
      fuente: { texto: "Edición gratuita de la Fundación Studium en opusdei.org (obra protegida por derechos de autor)", url: "https://opusdei.org/es-cl/article/conocerle-conocerte-oracion-libro/" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/conocerle-y-conocerte-la-oracion-personal-lugar-de-encuentro-con-el-dios-cercano" },
      parecidos: ["presencia-de-dios", "escriva-camino", "escriva-en-dialogo-con-el-senor"]
    },
    {
      id: "a-la-luz-del-evangelio",
      titulo: "A la luz del Evangelio",
      autor: "Fernando Ocáriz",
      anio: "2020",
      idioma: "es",
      categoria: "lectura",
      recomendado: true,
      resumen: {
        es: "Textos breves del prelado del Opus Dei para meditar el Evangelio en la vida corriente: la llamada de Dios, la oración y el silencio, la Misa como centro y raíz, la filiación divina, el trabajo, la familia, la amistad, la misericordia y la alegría. Nacieron como apuntes para la predicación que el autor fue tomando en un cuaderno desde 1977; les dio una forma breve para que ayuden a la oración y a un trato más directo con Jesucristo. El hilo de fondo es la identificación con Cristo: no solo imitarlo, sino llegar a identificarse con Él.",
        en: "Short texts by the prelate of Opus Dei for meditating on the Gospel in ordinary life: God's call, prayer and silence, the Mass as centre and root, divine filiation, work, family, friendship, mercy and joy. They began as notes for preaching that the author kept in a notebook from 1977; he gave them a brief form so that they help prayer and a more direct dealing with Jesus Christ. The thread running through them is identification with Christ: not only imitating Him, but coming to be identified with Him."
      },
      porque: {"es":"Para quien quiere meditar el Evangelio en la vida corriente, con textos breves que caben en un rato de oración antes de la jornada o después del trabajo. Hablan de temas cercanos, como la familia, la amistad o el trabajo, y siempre llevan la mirada a Jesucristo. Una buena compañía para un hábito diario de oración.","en":"For anyone who wants to meditate on the Gospel in ordinary life, with short texts that fit into a spell of prayer before the day or after work. They speak about familiar matters, such as family, friendship or work, and always turn the gaze to Jesus Christ. A good companion for a daily habit of prayer."},
      imagen: { src: "img/portadas/a-la-luz-del-evangelio.jpg", credito: { es: "Rembrandt, «Los peregrinos de Emaús», 1648", en: "Rembrandt, «The Supper at Emmaus», 1648" }, url: "https://commons.wikimedia.org/wiki/File:Rembrandt_The_Supper_at_Emmaus.jpg" },
      citas: [
        "La vida cristiana no nos lleva a identificarnos con una idea, sino con una persona: con Jesucristo.",
        "El camino de nuestra entrada en la intimidad del Padre, del Hijo y del Espíritu Santo, es seguir a Cristo, pero de tal modo que no solo le imitemos, sino que lleguemos a identificarnos con él.",
        "No puede haber en esta vida una alegría más completa que la del hijo de Dios, porque ningún bien puede compararse a la infinita riqueza de ser familiares de Dios, hijos de Dios; nada de este mundo debería robarle su alegría.",
        "Cuando la propia debilidad, los propios errores y las limitaciones se hagan particularmente presentes, la humildad nos exige considerar, a la vez, nuestra grandeza: nuestra filiación divina, nuestra permanente condición de hijos de Dios.",
        "Estaremos contentos, pase lo que pase, en la medida de nuestra fe en el amor que Dios nos tiene."
      ],
      archivos: {},
      externos: [
        { formato: "epub", texto: "opusdei.org", url: "https://odnmedia.s3.amazonaws.com/files/A-la-luz-del-Evangelio-Fernando-Ocariz20210520-08133320210703-100732.epub" },
        { formato: "pdf", texto: "opusdei.org", url: "https://odnmedia.s3.amazonaws.com/files/A-la-luz-del-Evangelio-Fernando-Ocariz20210520-081449.pdf" }
      ],
      fuente: { texto: "Edición gratuita de la Fundación Studium en opusdei.org (obra protegida por derechos de autor)", url: "https://opusdei.org/es-cl/article/a-la-luz-del-evangelio-fernando-ocariz-libro-palabra/" },
      delibris: {"valor":6,"genero":"Espiritualidad","url":"https://www.delibris.org/es/la-luz-del-evangelio"},
      parecidos: ["conocerle-y-conocerte", "para-mi-vivir-es-cristo", "santos-evangelios-navarra"]
    },
    {
      id: "companeros-de-camino",
      titulo: "Compañeros de Camino",
      autor: "Javier Medina Bayo y Michele Dolz",
      anio: "2017",
      idioma: "es",
      categoria: "lectura",
      recomendado: true,
      resumen: {
        es: "Relatos de lectores de «Camino», de san Josemaría, enviados a la Oficina de las Causas de los Santos de la Prelatura del Opus Dei en Roma; los autores omitieron los apellidos y, en algunos casos, cambiaron los nombres de pila. Los testimonios se agrupan por temas: la amistad con Cristo, las obras, el apostolado, el trabajo, la familia, la educación, el dolor y la confianza en Dios. Abre con una presentación del autor de «Camino» y una breve historia del libro, y cierra con la invitación a volver a meditarlo.",
        en: "Accounts by readers of «The Way», by Saint Josemaría, sent to the Office for the Causes of Saints of the Prelature of Opus Dei in Rome; the authors left out surnames and, in some cases, changed first names. The testimonies are grouped by theme: friendship with Christ, deeds, apostolate, work, family, education, suffering and trust in God. The book opens with an introduction to the author of «The Way» and a short history of the book, and closes with an invitation to go back and meditate on it."
      },
      porque: {"es":"Para quien ha leído «Camino» y quiere ver qué ha hecho en otros lectores, o para quien aún no lo conoce y busca por dónde empezar. Los relatos son breves y se pueden leer sueltos, según el tema que interese. Sirve también para leer «Camino» de a poco, como propone el cierre: no por leer, sino para meditar.","en":"For anyone who has read «The Way» and wants to see what it has done in other readers, or who does not yet know it and is looking for a way in. The accounts are short and can be read separately, according to the theme of interest. It also helps to read «The Way» slowly, as the closing chapter suggests: not for the sake of reading, but to meditate."},
      imagen: { src: "img/portadas/companeros-de-camino.jpg", credito: { es: "Caravaggio, «La cena de Emaús», 1601", en: "Caravaggio, «The Supper at Emmaus», 1601" }, url: "https://commons.wikimedia.org/wiki/File:Supper_at_Emmaus-Caravaggio_(1601).jpg" },
      citas: [
        "Este que tienes en las manos es un libro imposible.",
        "Se querría contar el bien que Camino ha hecho y sigue haciendo a las almas, a millares de almas.",
        "Meditando sus consejos, uno termina haciéndose amigo del autor.",
        "Camino era para todos, en todas partes.",
        "No se trata de leer por leer, sino de profundizar en los textos que transmiten sabiduría verdadera, de un modo o de otro."
      ],
      archivos: {},
      externos: [
        { formato: "epub", texto: "opusdei.org", url: "https://multimedia.opusdei.org/epub/es/companerosdecamino.epub" }
      ],
      fuente: { texto: "Edición gratuita de la Fundación Studium en opusdei.org (obra protegida por derechos de autor)", url: "https://opusdei.org/es/article/libro-electronico-companeros-de-camino/" },
      delibris: {valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/companeros-de-camino"},
      parecidos: ["escriva-camino", "conocerle-y-conocerte", "a-la-luz-del-evangelio"]
    },

    {
      id: "amor-humano-y-vida-cristiana",
      titulo: "Amor humano y vida cristiana",
      autor: "José Manuel Martín Q. (ed.)",
      anio: "2016",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "Veinte artículos breves sobre el amor en el noviazgo y en el matrimonio, escritos por personas con años de reflexión y de experiencia en la vida de familia, a la luz del magisterio reciente y de las enseñanzas de san Josemaría. Siguen un orden: noviazgo y enamoramiento, el matrimonio como vocación, los primeros años, el hogar, la conciliación entre trabajo y familia, las dificultades, la intimidad conyugal, la paternidad responsable y el paso del tiempo.",
        en: "Twenty short articles on love in courtship and in marriage, written by people with years of reflection on, and experience of, family life, in the light of recent Church teaching and the teachings of Saint Josemaría. They follow an order: courtship and falling in love, marriage as a vocation, the first years, the home, reconciling work and family, difficulties, conjugal intimacy, responsible parenthood and the passing of time."
      },
      porque: {"es":"Para novios que se preparan al matrimonio y para matrimonios de cualquier edad. Cada artículo es independiente, de modo que se puede leer por orden o ir al tema que hoy hace falta, como las dificultades o los primeros años. Su tono práctico sirve también a quien acompaña a otros en esta etapa.","en":"For couples preparing for marriage and for married couples of any age. Each article stands on its own, so it can be read in order or one can go to the topic needed today, such as difficulties or the first years. Its practical tone also helps those who accompany others at this stage."},
      imagen: { src: "img/portadas/amor-humano-y-vida-cristiana.jpg", credito: { es: "Jan van Eyck, «El matrimonio Arnolfini», 1434", en: "Jan van Eyck, «The Arnolfini Portrait», 1434" }, url: "https://commons.wikimedia.org/wiki/File:Van_Eyck_-_Arnolfini_Portrait.jpg" },
      citas: [
        "De la misma manera que el matrimonio es una llamada a la entrega incondicional, el noviazgo ha de considerarse como un tiempo de discernimiento para que los novios se conozcan y decidan dar el siguiente paso, entregarse el uno al otro para siempre.",
        "Hay alguien real ante nosotros y se inaugura una apasionante tarea: el descubrimiento gradual del otro",
        "Nadie se casa para separarse. Nadie trae un hijo al mundo para hacerlo infeliz.",
        "La familia es una célula abierta al servicio de la sociedad, no es una institución cerrada, lejana y de ámbito estrictamente privado",
        "La tarea de amar, que es una liberalidad, es también un arte que sugiere un programa para la vida entera."
      ],
      archivos: {},
      externos: [
        { formato: "epub", texto: "opusdei.org", url: "https://multimedia.opusdei.org/epub/es/amorhumano.epub" },
        { formato: "pdf", texto: "opusdei.org", url: "https://multimedia.opusdei.org/pdf/es/amorhumano.pdf" }
      ],
      fuente: { texto: "Edición gratuita de la Oficina de Información del Opus Dei en opusdei.org (obra protegida por derechos de autor)", url: "https://opusdei.org/es/article/libro-electronico-amor-humano-y-vida-cristiana/" },
      delibris: null,
      parecidos: ["escriva-conversaciones", "escriva-amigos-de-dios", "para-mi-vivir-es-cristo"]
    },

    {
      id: "el-tiempo-de-una-presencia",
      titulo: "El tiempo de una presencia",
      autor: "Juan José Silvestre (ed.)",
      anio: "2017",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "Doce textos sobre el año litúrgico en la vida de los cristianos, publicados antes en opusdei.org: Adviento, Navidad, Cuaresma, Semana Santa, Pascua, el domingo y el Tiempo ordinario, las fiestas del Señor, santa María, los santos, el canto y la música en la liturgia, y un epílogo sobre la oración con toda la Iglesia. El título viene de una frase de Benedicto XVI: la historia es «el tiempo de una presencia».",
        en: "Twelve texts on the liturgical year in the life of Christians, first published on opusdei.org: Advent, Christmas, Lent, Holy Week, Easter, Sunday and Ordinary Time, the feasts of the Lord, Saint Mary, the saints, song and music in the liturgy, and an epilogue on praying with the whole Church. The title comes from a phrase of Benedict XVI: history is «the time of a presence»."
      },
      porque: {"es":"Para quien quiere vivir cada tiempo litúrgico con más conciencia, sobre todo la Misa del domingo y las fiestas principales. Los capítulos siguen el orden del calendario, así que conviene leer el que corresponde al tiempo en curso. Es una buena compañía para preparar el Adviento, la Cuaresma o la Pascua.","en":"For anyone who wants to live each liturgical season with greater awareness, above all Sunday Mass and the main feasts. The chapters follow the order of the calendar, so it is best to read the one that matches the current season. A good companion for preparing Advent, Lent or Easter."},
      imagen: { src: "img/portadas/el-tiempo-de-una-presencia.jpg", credito: { es: "Hermanos de Limbourg, «Anuncio a los pastores», c. 1412-1416 (Las muy ricas horas del duque de Berry)", en: "Limbourg brothers, «The Annunciation to the Shepherds», c. 1412-1416 (Très Riches Heures du duc de Berry)" }, url: "https://commons.wikimedia.org/wiki/File:Folio_48r_-_The_Annunciation_to_the_Shepherds.jpg" },
      citas: [
        "En la liturgia Dios se hace presente entre nosotros y realiza nuestra salvación de un modo misterioso pero real: tan real como cuando Cristo era visible sobre la tierra.",
        "El Señor no se ha retirado del mundo, no nos ha dejado solos.",
        "En el concierto de la historia, cada santo toca un instrumento distinto.",
        "En cada celebración eucarística está toda la Iglesia, cielos y tierra, Dios y los hombres."
      ],
      archivos: {},
      externos: [
        { formato: "epub", texto: "opusdei.org", url: "https://multimedia.opusdei.org/epub/es/tiempo-presencia.epub" },
        { formato: "pdf", texto: "opusdei.org", url: "https://multimedia.opusdei.org/pdf/es/tiempo-presencia.pdf" }
      ],
      fuente: { texto: "Edición gratuita de la Oficina de Información del Opus Dei en opusdei.org (obra protegida por derechos de autor)", url: "https://opusdei.org/es-es/article/libro-electronico-el-tiempo-de-una-presencia-ano-liturgico/" },
      delibris: null,
      parecidos: ["escriva-es-cristo-que-pasa", "de-la-eucaristia-a-la-trinidad", "escriva-santo-rosario"]
    },

    {
      id: "en-las-manos-de-dios",
      titulo: "En las manos de Dios",
      autor: "Oficina de Información del Opus Dei",
      anio: "2017",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "Ocho textos sobre figuras de la Biblia que muestran, cada una con un rasgo distinto, qué es la fe: Abraham, Moisés, David, Elías, María, el centurión, san Pedro, y Marta y María. Nacieron como artículos de opusdei.org durante el Año de la fe (2012-2013), para facilitar la oración personal sobre esta virtud. Unen el relato bíblico con textos de san Josemaría, del Catecismo y de los papas Benedicto XVI y Francisco.",
        en: "Eight texts on figures of the Bible who show, each in a different way, what faith is: Abraham, Moses, David, Elijah, Mary, the centurion, Saint Peter, and Martha and Mary. They began as articles on opusdei.org during the Year of Faith (2012-2013), to help personal prayer on this virtue. They join the biblical account with texts of Saint Josemaría, the Catechism and Popes Benedict XVI and Francis."
      },
      porque: {"es":"Para quien quiere rezar con la Biblia y no sabe cómo meditar un pasaje largo. Cada capítulo toma un personaje y un aspecto de la fe, y puede servir de material para varios ratos de oración. Sirve también como introducción a las grandes figuras del Antiguo y del Nuevo Testamento.","en":"For anyone who wants to pray with the Bible and does not know how to meditate on a long passage. Each chapter takes a character and an aspect of faith, and can provide material for several periods of prayer. It also serves as an introduction to the great figures of the Old and New Testaments."},
      imagen: { src: "img/portadas/en-las-manos-de-dios.jpg", credito: { es: "Rembrandt, «Moisés con las tablas de la Ley», 1659", en: "Rembrandt, «Moses with the Ten Commandments», 1659" }, url: "https://commons.wikimedia.org/wiki/File:Rembrandt_-_Moses_with_the_Ten_Commandments_-_Google_Art_Project.jpg" },
      citas: [
        "La respuesta de fe se apoya en la confianza, es decir, en un trato personal con Dios.",
        "Tener fe y comprometerse con Dios a vivir con una misión apostólica son caras de la misma moneda.",
        "Marta creyó en Jesús. Le abrió no solo las puertas de su vivienda, sino las de su corazón.",
        "La fe es abrir las puertas a Cristo, hospedarle en la propia casa, compartir la mesa con él, dejar que entre hasta lo más íntimo del alma.",
        "Abraham se fía de Dios, de su omnipotencia, de su sabiduría y bondad."
      ],
      archivos: {},
      externos: [
        { formato: "epub", texto: "opusdei.org", url: "https://multimedia.opusdei.org/epub/es/en-las-manos-de-dios.epub" }
      ],
      fuente: { texto: "Edición gratuita de la Oficina de Información del Opus Dei en opusdei.org (obra protegida por derechos de autor)", url: "https://opusdei.org/es-es/article/libro-electronico-en-las-manos-de-dios/" },
      delibris: null,
      parecidos: ["santos-evangelios-navarra", "a-la-luz-del-evangelio", "escriva-forja"]
    },

    {
      id: "nuevos-mediterraneos",
      titulo: "Nuevos Mediterráneos",
      autor: "Lucas Buch",
      anio: "2018",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "Cinco capítulos, un interludio y un epílogo sobre los descubrimientos que hizo en su vida interior san Josemaría Escrivá siendo joven sacerdote, a los que llamaba «Mediterráneos»: verdades muy sabidas que de pronto se perciben con una profundidad nueva. Recorren la filiación divina, la Cruz como identificación con Cristo, la amistad con Jesús, las Llagas del Resucitado, el trato con el Espíritu Santo y el camino «a Jesús, por María». Cada capítulo parte de escenas del Evangelio y de textos del santo, sobre todo de «Forja» y «Es Cristo que pasa».",
        en: "Five chapters, an interlude and an epilogue on the discoveries Saint Josemaría Escrivá made in his interior life as a young priest, which he called «Mediterraneans»: well-known truths that suddenly are perceived with a new depth. They cover divine filiation, the Cross as identification with Christ, friendship with Jesus, the Wounds of the Risen One, dealing with the Holy Spirit and the way «to Jesus, through Mary». Each chapter starts from scenes of the Gospel and from texts by the saint, above all from «The Forge» and «Christ Is Passing By»."
      },
      porque: {"es":"Para quien conoce lo básico de la fe y quiere hallar una hondura nueva en su oración: ser hijo de Dios, la amistad con Jesús, el Espíritu Santo, María. Se lee un capítulo cada vez y se vuelve a él, porque el propio libro propone meditar muchas veces los mismos argumentos hasta descubrir «un nuevo Mediterráneo». Sirve también como introducción a la vida espiritual de san Josemaría.","en":"For anyone who knows the basics of the faith and wants to find a new depth in their prayer: being a child of God, friendship with Jesus, the Holy Spirit, Mary. One chapter can be read at a time and returned to, since the book itself proposes meditating many times on the same arguments until one discovers «a new Mediterranean». It also serves as an introduction to the spiritual life of Saint Josemaría."},
      imagen: { src: "img/portadas/nuevos-mediterraneos.jpg", credito: { es: "Eugène Delacroix, «Cristo en el mar de Galilea», 1854", en: "Eugène Delacroix, «Christ on the Sea of Galilee», 1854" }, url: "https://commons.wikimedia.org/wiki/File:Eug%C3%A8ne_Delacroix_-_Christ_on_the_Sea_of_Galilee_-_Google_Art_Project_(27796212).jpg" },
      citas: [
        "La vida de los santos es una luz que ilumina el camino de nuestras vidas cuando cae la noche.",
        "Por el Amor que nos tiene, Jesús nos hace amigos suyos.",
        "El Don de Dios, la Salvación que recibimos, no es una cosa, sino una Persona.",
        "Jesús no es solo el Unigénito del Padre, sino también el Primogénito de muchos hermanos (cfr. Rm 8,29; Col 1,15).",
        "Desde ese momento, María es Madre de los cristianos."
      ],
      archivos: {},
      externos: [
        { formato: "epub", texto: "opusdei.org", url: "https://multimedia.opusdei.org/epub/es/mediterraneos.epub" },
        { formato: "pdf", texto: "opusdei.org", url: "https://multimedia.opusdei.org/pdf/es/mediterraneos.pdf" }
      ],
      fuente: { texto: "Edición gratuita de la Oficina de Información del Opus Dei en opusdei.org (obra protegida por derechos de autor)", url: "https://opusdei.org/es/article/libro-electronico-nuevos-mediterraneos/" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/nuevos-mediterraneos" },
      parecidos: ["escriva-forja", "escriva-es-cristo-que-pasa", "conocerle-y-conocerte"]
    },

    {
      id: "maria-una-vida-junto-a-jesus",
      titulo: "María, una vida junto a Jesús",
      autor: "José Antonio Loarte",
      anio: "2015",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "Veinte escenas de la vida de la Virgen María narradas a partir de los Evangelios y de la tradición de la Iglesia, desde la Inmaculada Concepción y la Natividad de la Virgen hasta la Dormición, la Asunción y su realeza, pasando por la Anunciación, el nacimiento de Jesús, los años de Nazaret, Caná, la Cruz y Pentecostés. El autor se apoya en la mariología posterior al Concilio Vaticano II y escribe en un lenguaje accesible a todos. La edición digital no incluye los textos de Padres de la Iglesia, santos y poetas que acompañan cada escena en el libro en papel de la editorial Palabra.",
        en: "Twenty scenes from the life of the Virgin Mary told from the Gospels and the tradition of the Church, from the Immaculate Conception and the Nativity of the Virgin to the Dormition, the Assumption and her queenship, passing through the Annunciation, the birth of Jesus, the years in Nazareth, Cana, the Cross and Pentecost. The author draws on the Mariology that followed the Second Vatican Council and writes in language accessible to everyone. The digital edition does not include the texts of Fathers of the Church, saints and poets that accompany each scene in the paper book from the publisher Palabra."
      },
      porque: {"es":"Para quien quiere conocer a la Virgen más allá de las imágenes de devoción: lo que dicen de Ella los Evangelios y cómo la tradición y los estudios recientes lo han entendido. Cada escena se lee en pocos minutos, y sirve para acompañar el rosario o preparar una fiesta de la Virgen. Resulta útil también para catequistas y grupos de lectura.","en":"For anyone who wants to know the Virgin beyond devotional images: what the Gospels say of her and how tradition and recent studies have understood it. Each scene can be read in a few minutes, and serves to accompany the rosary or to prepare a feast of the Virgin. It is also useful for catechists and reading groups."},
      imagen: { src: "img/portadas/maria-una-vida-junto-a-jesus.jpg", credito: { es: "Henry Ossawa Tanner, «La Anunciación», 1898", en: "Henry Ossawa Tanner, «The Annunciation», 1898" }, url: "https://commons.wikimedia.org/wiki/File:The_Annunciation,_Philadelphia_Museum_of_Art,_W1899-1-1-pma,_by_Henry_Ossawa_Tanner.jpg" },
      citas: [
        "La historia del hombre sobre la tierra es la historia de la misericordia de Dios.",
        "El diálogo más importante de la historia tuvo lugar en el interior de una pobre casa de Nazaret.",
        "Mil tareas domésticas que María realizaba como las demás mujeres de la aldea, pero con un inmenso amor.",
        "María, al contrario de todos los demás, creía firmemente en la palabra de su Hijo, que había predicho su resurrección de entre los muertos al tercer día.",
        "Ser Madre de Dios y Madre de los hombres es el fundamento sólido de la filial confianza en su intercesión poderosa, que nos conforta y nos impulsa a levantarnos de nuestras caídas."
      ],
      archivos: {},
      externos: [
        { formato: "epub", texto: "opusdei.org", url: "https://multimedia.opusdei.org/epub/es/maria.epub" },
        { formato: "pdf", texto: "opusdei.org", url: "https://multimedia.opusdei.org/pdf/es/maria-vida.pdf" }
      ],
      fuente: { texto: "Edición gratuita de la Oficina de Información del Opus Dei en opusdei.org (obra protegida por derechos de autor)", url: "https://opusdei.org/es-es/article/ebook-maria-una-vida-junto-a-jesus/" },
      delibris: null,
      parecidos: ["santos-evangelios-navarra", "ligorio-visitas-al-santisimo-sacramento-y-a-maria-santisima", "escriva-santo-rosario"]
    },

    {
      id: "trabajar-bien-trabajar-por-amor",
      titulo: "Trabajar bien, trabajar por amor",
      autor: "Javier López Díaz",
      anio: "2016",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "Diecisiete textos breves sobre la santificación del trabajo profesional en las enseñanzas de san Josemaría Escrivá: el motivo sobrenatural del trabajo, trabajar a conciencia, trabajo y contemplación, el descanso, la cruz y la resurrección en la tarea diaria, la unidad de vida, el prestigio profesional, el trabajo y la familia. Aparecieron antes como artículos en la página web del Opus Dei y se reunieron en este libro en 2016. Cada uno se puede leer por separado.",
        en: "Seventeen short texts on the sanctification of professional work in the teachings of Saint Josemaría Escrivá: the supernatural motive of work, working conscientiously, work and contemplation, rest, the cross and the resurrection in daily tasks, unity of life, professional prestige, work and family. They first appeared as articles on the Opus Dei website and were gathered into this book in 2016. Each one can be read on its own."
      },
      porque: {"es":"Para quien trabaja y busca darle un sentido que no dependa de las ganas ni de los resultados: servir, hacer las cosas bien y hacerlas por amor. Los textos son breves y se leen por separado, según la pregunta del día: el cansancio, el descanso, la familia o el prestigio. Sirve también para conversar sobre el trabajo en un grupo.","en":"For anyone who works and seeks a meaning for it that does not depend on mood or results: serving, doing things well and doing them out of love. The texts are short and can be read separately, according to the question of the day: tiredness, rest, family or prestige. It also serves for discussing work in a group."},
      imagen: { src: "img/portadas/trabajar-bien-trabajar-por-amor.jpg", credito: { es: "Georges de La Tour, «San José carpintero», c. 1642-1644", en: "Georges de La Tour, «Saint Joseph the Carpenter», c. 1642-1644" }, url: "https://commons.wikimedia.org/wiki/File:La_Tour_-_Saint_Joseph_charpentier,_vers_1642_-_1644,_RF_1948_27.jpg" },
      citas: [
        "Las circunstancias de la vida ordinaria no son obstáculo, sino materia y camino de santificación.",
        "Es la hora de recordar que el fin de nuestra vida no es hacer cosas sino amar a Dios.",
        "Es el amor de Dios el que da unidad, pone orden en el corazón, enseña cuáles son las prioridades.",
        "La santificación del trabajo profesional reclama que lo realicemos con perfección, por amor a Dios, y que esa perfección por amor sea luz que atraiga hacia Dios a quienes nos rodean.",
        "Hombres y mujeres que trabajaban con horizontes sólo terrenos, de dos dimensiones, se entusiasman al saber que su tarea profesional puede adquirir una tercera dimensión, trascendente, que da relieve de eternidad a la vida cotidiana."
      ],
      archivos: {},
      externos: [
        { formato: "epub", texto: "opusdei.org", url: "https://multimedia.opusdei.org/epub/es/trabajar-bien.epub" },
        { formato: "pdf", texto: "opusdei.org", url: "https://odnmedia.s3.amazonaws.com/files/Trabajarbien20160719-113408.pdf" }
      ],
      fuente: { texto: "Edición gratuita de la Oficina de Información del Opus Dei y Edizioni Santa Croce en opusdei.org (obra protegida por derechos de autor)", url: "https://opusdei.org/es/article/trabajar-bien-trabajar-por-amor/" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/trabajar-bien-trabajar-por-amor" },
      parecidos: ["escriva-amigos-de-dios", "escriva-surco", "escriva-es-cristo-que-pasa"]
    },

    {
      id: "sada-trabajar-para-la-eternidad",
      leerEnLinea: true,
      titulo: "Trabajar para la eternidad",
      autor: "Ricardo Sada Fernández",
      anio: "2026",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "Once meditaciones del P. Ricardo Sada sobre el trabajo, pensadas para un rato de oración. Parten de Dios, primer obrero, y de la vida de Jesús, José y María en Nazaret; siguen con santificar el trabajo, trabajar ante Dios y convertir la tarea en oración, la laboriosidad, el trabajo hecho con amor y con gozo, y terminan con lo que de la tarea de cada día se va con Él a la eternidad. Van con las oraciones para comenzar y terminar el rato de meditación y con las citas de la Escritura y de san Josemaría identificadas en notas.",
        en: "Eleven meditations by Fr. Ricardo Sada on work, written for a time of prayer. They begin with God, the first worker, and with the life of Jesus, Joseph and Mary at Nazareth; they go on to sanctifying work, working before God and turning the task into prayer, industriousness, work done with love and with joy, and end with what of each day's task goes with Him into eternity. They come with the prayers for beginning and ending a time of meditation and with the quotations from Scripture and from Saint Josemaría identified in notes."
      },
      porque: {
        es: "Para ti, si trabajas y quieres que tu jornada no sea solo cumplir ni producir. Cada meditación es breve y se puede hacer sola, como el punto de partida de tu oración de la mañana o de un rato a mitad del día; el tono es el de una predicación sencilla, con ejemplos que se entienden sin conocer nada previo.",
        en: "For you, if you work and want your day to be more than getting things done or producing. Each meditation is short and can be made on its own, as the starting point for your morning prayer or for a moment in the middle of the day; the tone is that of a simple sermon, with examples that make sense without any prior knowledge."
      },
      imagen: { src: "img/portadas/sada-trabajar-para-la-eternidad.jpg", credito: { es: "John Everett Millais, «Cristo en la casa de sus padres», 1849-1850", en: "John Everett Millais, «Christ in the House of His Parents», 1849-1850" }, url: "https://commons.wikimedia.org/wiki/File:John_Everett_Millais_-_Christ_in_the_House_of_His_Parents_(%60The_Carpenter%27s_Shop%27)_-_Google_Art_Project.jpg" },
      citas: [
        "Esa es nuestra especialidad, nuestra vocación: saber transformar todo en gloria de Dios, en oración; saber santificar lo más ordinario y prosaico; ser contemplativos en medio de lo operativo.",
        "El Señor mide nuestras obras a peso de amor, a peso de la ilusión con que se las ofrecemos.",
        "Una persona que tiene su día ocupado, con su horario lleno de distintas actividades, está prolongando la obra de la creación.",
        "Piensa en los enamorados: todo el tiempo llevan en la cabeza a la persona que aman, y por eso todo tiene sentido.",
        "El amor que hace grande lo pequeño. El amor que ilumina lo que está oscuro. El amor que hace más hermoso el mundo."
      ],
      archivos: { epub: "libros/sada-trabajar-para-la-eternidad.epub", pdf: "libros/sada-trabajar-para-la-eternidad.pdf" },
      externos: [
        { formato: "web", escuchar: true, texto: "medita.cc (audios originales, sección «Trabajo»)", url: "https://medita.cc/index.php/meditaciones-sp-1033568393/2014-02-13-02-04-33/meditaciones-sp-1840794765/trabajo" }
      ],
      // Una línea por meditación del libro, en su orden, con el audio original en medita.cc.
      audios: [
        { titulo: "Dios, primer obrero", url: "https://medita.cc/audios/por_temas/t/trabajo/Dios_Primer_Obrero.mp3" },
        { titulo: "San José obrero: santificar el trabajo", url: "https://medita.cc/audios/por_temas/t/trabajo/01_San_Jose_obrero_santificar_el_trabajo.mp3" },
        { titulo: "Trabajo santificado", url: "https://medita.cc/audios/por_temas/t/trabajo/Trabajo_santificado.mp3" },
        { titulo: "Santifica tu trabajo", url: "https://medita.cc/audios/por_temas/t/trabajo/Santifica_tu_trabajo.mp3" },
        { titulo: "Trabajar ante Dios", url: "https://medita.cc/audios/por_temas/t/trabajo/Trabajar_ante_Dios.mp3" },
        { titulo: "Trabajar, rezar", url: "https://medita.cc/audios/por_temas/t/trabajo/Trabajar_Rezar.mp3" },
        { titulo: "Laboriosidad", url: "https://medita.cc/audios/por_temas/t/trabajo/Laboriosidad.mp3" },
        { titulo: "Trabaja amando", url: "https://medita.cc/audios/por_temas/t/trabajo/Trabaja_amando.mp3" },
        { titulo: "Trabaja con gozo", url: "https://medita.cc/audios/por_temas/t/trabajo/Trabaja_con_gozo.mp3" },
        { titulo: "Tu trabajo al Cielo", url: "https://medita.cc/audios/por_temas/t/trabajo/Tu_trabajo_al_Cielo.mp3" },
        { titulo: "Trabajar para la eternidad", url: "https://medita.cc/audios/por_temas/t/trabajo/22_Trabajar_para_la_eternidad.mp3" }
      ],
      editorial: {
        es: "Edición de Proyecto Fénix de once meditaciones orales del P. Ricardo Sada en medita.cc, pasadas al papel con su autorización (sigue el hilo, las ideas y el tono del autor, sin las repeticiones propias de la predicación), con las oraciones de comienzo y fin del rato de meditación una sola vez al principio y las citas de la Escritura y de san Josemaría identificadas en notas; revisada en sus pasajes doctrinales contra el Catecismo; preparada con ayuda de inteligencia artificial, con nota de la edición. Se publica gratis con autorización del autor.",
        en: "A Proyecto Fénix edition of eleven spoken meditations by Fr. Ricardo Sada at medita.cc, put into print with his authorization (it follows the author's thread, ideas and tone, without the repetitions of a spoken sermon), with the prayers for beginning and ending a time of meditation given once at the start and the quotations from Scripture and from Saint Josemaría identified in notes; reviewed in its doctrinal passages against the Catechism; prepared with the help of artificial intelligence, with an edition note. Published free of charge with the author's authorization."
      },
      fuente: { texto: "Meditaciones del P. Ricardo Sada Fernández en medita.cc; edición de Proyecto Fénix con autorización del autor, gratis y sin fines comerciales", url: "https://medita.cc" },
      delibris: null,
      parecidos: ["sada-hacer-sitio-a-jesus", "trabajar-bien-trabajar-por-amor", "escriva-surco", "escriva-amigos-de-dios"]
    },

    {
      id: "sada-hacer-sitio-a-jesus",
      leerEnLinea: true,
      titulo: "Hacer sitio a Jesús",
      autor: "Ricardo Sada Fernández",
      anio: "2026",
      idioma: "es",
      categoria: "lectura",
      resumen: {"es": "Segundo tomo de las meditaciones de medita.cc en Proyecto Fénix. En once meditaciones, el P. Ricardo Sada Fernández recorre el Adviento y la Navidad hasta la Epifanía. La esperanza y la conversión preparan la espera con María. Después de la Visitación, el lector llega al pesebre y escucha el anuncio a los pastores. Los últimos capítulos pasan por san Esteban, la vida en familia y la gratitud al terminar el año, antes de acompañar a los Magos en su adoración.", "en": "Volume two of Proyecto Fénix’s edition of the medita.cc meditations. In eleven meditations, Fr. Ricardo Sada Fernández follows the season from Advent and Christmas to Epiphany. Hope and conversion prepare the reader to wait with Mary. After the Visitation, the reader reaches the manger and hears the news announced to the shepherds. The closing chapters turn to Saint Stephen, family life, and thanksgiving at the end of the year before joining the Magi in adoration."},
      porque: {"es": "Para acompañar el tiempo de Navidad con ratos de oración. Puedes leerlo seguido o volver al capítulo del día. Las escenas del Evangelio llevan a preguntas concretas sobre cómo recibir una visita, cuidar a los de casa o dar gracias por el año vivido.", "en": "For times of prayer through Advent and Christmas. You can read it straight through or return to the meditation for the day. The Gospel scenes lead to concrete questions about welcoming a visitor, caring for those at home, and giving thanks for the year just lived."},
      citas: ["Dios viene, y viene a salvarnos. Antes de anunciárselo a otro, anúnciatelo a ti mismo.", "En la Navidad vemos la humildad de Dios. El Hijo se deja encontrar como un niño que necesita que lo cuiden.", "El mismo amor que mueve las estrellas sostiene también tu camino."],
      externos: [{"formato": "web", "escuchar": true, "texto": "medita.cc (Adviento)", "url": "https://medita.cc/index.php/meditaciones-sp-1033568393/tiempos-liturgicos/adviento"}, {"formato": "web", "escuchar": true, "texto": "medita.cc (Tiempo de Navidad)", "url": "https://www.medita.cc/index.php/meditaciones-sp-1033568393/tiempos-liturgicos/navidad/tiempo-de-navidad"}],
      audios: [
        {"titulo": "En Adviento renovar la alegría de la esperanza", "url": "https://medita.cc/audios/adviento/En_Adviento_esperanza.mp3"},
        {"titulo": "Constante conversión", "url": "https://medita.cc/audios/adviento/Constante_conversion.mp3"},
        {"titulo": "Con María en el Adviento", "url": "https://medita.cc/audios/adviento/Con_Maria_en_Adviento_.mp3"},
        {"titulo": "La alegría de la Visitación", "url": "https://medita.cc/audios/por_temas/m/maria/La_alegria_Visitacion.mp3"},
        {"titulo": "Posada o establo", "url": "https://medita.cc/audios/navidad/Posada_o_establo.mp3"},
        {"titulo": "Pastores en Navidad", "url": "https://medita.cc/audios/navidad/pastoresennavidad.mp3"},
        {"titulo": "Navidad transformante", "url": "https://medita.cc/audios/navidad/Navidad_transformante.mp3"},
        {"titulo": "San Esteban Protomártir", "url": "https://medita.cc/audios/navidad/San_Esteban_Protomartir.mp3"},
        {"titulo": "Virtudes familiares", "url": "https://medita.cc/audios/navidad/Virtudes_familiares.mp3"},
        {"titulo": "Fin de año: acción de gracias", "url": "https://medita.cc/audios/navidad/Accion_gracias_Fin_Ano.mp3"},
        {"titulo": "Sigue la Estrella", "url": "https://medita.cc/audios/navidad/Sigue_la_Estrella.mp3"}
      ],
      editorial: {"es": "Tomo 2 de medita.cc. Edición de once meditaciones orales con autorización del autor. Reúne al comienzo las oraciones para cada rato de meditación y da las referencias al final de cada capítulo. Preparada con ayuda de inteligencia artificial y cotejo de pasajes del audio y sus fuentes.", "en": "Volume two of medita.cc. Eleven spoken meditations edited with the author’s permission. The customary prayers appear at the start and references at the end of each chapter. Prepared with the help of artificial intelligence and by checking passages against the recordings and cited sources."},
      fuente: {"texto": "Meditaciones de Adviento y Navidad del P. Ricardo Sada Fernández en medita.cc. Edición gratuita de Proyecto Fénix con autorización del autor.", "url": "https://medita.cc"},
      delibris: null,
      parecidos: ["sada-trabajar-para-la-eternidad", "escriva-es-cristo-que-pasa", "benson-misterio-de-la-natividad"],
      recomendado: false,
      imagen: {"src": "img/portadas/sada-hacer-sitio-a-jesus.jpg", "credito": {"es": "Pedro Pablo Rubens, «La adoración de los Reyes Magos» (detalle), 1609 y 1628-1629", "en": "Peter Paul Rubens, “The Adoration of the Magi” (detail), 1609 and 1628-1629"}, "url": "https://commons.wikimedia.org/wiki/File:La_adoraci%C3%B3n_de_los_Reyes_Magos_(Rubens,_Prado).jpg"},
      archivos: {"epub": "libros/sada-hacer-sitio-a-jesus.epub", "pdf": "libros/sada-hacer-sitio-a-jesus.pdf"}
    },

    {
      id: "rezar-con-alvaro-del-portillo",
      titulo: "Rezar con Álvaro del Portillo",
      autor: "Álvaro del Portillo (selección de José Antonio Loarte)",
      anio: "2015",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "Antología de textos de Álvaro del Portillo, sucesor de san Josemaría al frente del Opus Dei, tomados de sus homilías, meditaciones, cartas pastorales y entrevistas. Están ordenados en cinco partes: la llamada de todos a la santidad, la lucha por alcanzarla, los medios (la Confesión, la Eucaristía, la oración y la mortificación, las virtudes, el trabajo y la Virgen María), la Iglesia y el apostolado. Cada texto va numerado y con su fuente, y se ofrece como materia breve para meditar. La selección es de José Antonio Loarte y la edición en papel apareció meses antes de la beatificación de Álvaro del Portillo, en 2014.",
        en: "An anthology of texts by Álvaro del Portillo, successor of Saint Josemaría at the head of Opus Dei, taken from his homilies, meditations, pastoral letters and interviews. They are arranged in five parts: the call of all to holiness, the struggle to attain it, the means (Confession, the Eucharist, prayer and mortification, the virtues, work and the Virgin Mary), the Church and apostolate. Each text is numbered and gives its source, and is offered as brief material for meditation. The selection is by José Antonio Loarte, and the paper edition appeared months before the beatification of Álvaro del Portillo, in 2014."
      },
      porque: {"es":"Para quien busca textos breves y numerados para la oración personal, con la mirada puesta en la santidad en medio de la vida corriente. Se puede leer un número al día o ir al apartado que hace falta, gracias al índice por temas. Sirve también para conocer la enseñanza de don Álvaro, que repite y aplica la de san Josemaría.","en":"For anyone looking for brief, numbered texts for personal prayer, with an eye on holiness in the midst of ordinary life. One can read a number a day or go straight to the section that is needed, thanks to the index by topic. It is also useful for getting to know the teaching of don Álvaro, who repeats and applies that of Saint Josemaría."},
      imagen: { src: "img/portadas/rezar-con-alvaro-del-portillo.jpg", credito: { es: "Carl Bloch, «Cristo en Getsemaní», 1873", en: "Carl Bloch, «Christ in Gethsemane», 1873" }, url: "https://commons.wikimedia.org/wiki/File:Carl_Heinrich_Bloch_-_Gethsemane.jpg" },
      citas: [
        "Esforzaos por conocer más y más al Señor: no os conforméis con un trato superficial.",
        "Tened hambre de ver el rostro de Jesús.",
        "Cristo nos pide que seamos cristianos en cada momento, en cada ambiente.",
        "Jesús, creciendo y actuando como uno de nosotros, nos revela que la existencia humana, el quehacer corriente y ordinario, adquiere un sentido divino.",
        "No es propio de un cristiano encerrarse en sí mismo y despreocuparse de las personas que tiene alrededor."
      ],
      archivos: {},
      externos: [
        { formato: "epub", texto: "opusdei.org", url: "https://multimedia.opusdei.org/epub/es/rezar-alvaro.epub" },
        { formato: "pdf", texto: "opusdei.org", url: "https://odnmedia.s3.amazonaws.com/files/RezarconAlvarodelPortillo_Cobel20150310-092908.pdf" }
      ],
      fuente: { texto: "Edición gratuita de la Oficina de Información del Opus Dei, con Cobel Ediciones y la Fundación Studium, en opusdei.org (obra protegida por derechos de autor)", url: "https://opusdei.org/es-es/article/rezar-con-alvaro-del-portillo-libro-electronico-gratuito/" },
      delibris: { valor: 6, genero: "Espiritualidad", url: "https://delibris.org/es/rezar-con-alvaro-del-portillo" },
      parecidos: ["conocerle-y-conocerte", "presencia-de-dios", "escriva-en-dialogo-con-el-senor"]
    },

    {
      id: "letras-a-un-santo",
      titulo: "Letras a un santo",
      autor: "Guadalupe Ortiz de Landázuri (edición de María del Rincón y María Teresa Escobar)",
      anio: "2018",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "Selección de pasajes de las más de trescientas cartas que la beata Guadalupe Ortiz de Landázuri, profesora de Química, escribió a san Josemaría Escrivá entre 1944 y 1975. Están agrupados en cinco capítulos: la santidad en la vida ordinaria, el trato enamorado con Dios, la alegría del apóstol, el trabajo para Dios y el camino y la misión. Llevan una carta al lector, una breve semblanza de Guadalupe, una cronología y notas que explican personas y expresiones de la época. Las editoras los presentan como un material que ayude a rezar.",
        en: "A selection of passages from the more than three hundred letters that Blessed Guadalupe Ortiz de Landázuri, a Chemistry teacher, wrote to Saint Josemaría Escrivá between 1944 and 1975. They are grouped in five chapters: holiness in ordinary life, a loving dealing with God, the joy of the apostle, work for God, and the way and the mission. They come with a letter to the reader, a short biographical sketch of Guadalupe, a chronology and notes explaining people and expressions of the time. The editors present them as material to help prayer."
      },
      porque: {"es":"Para quien quiere ver cómo se vive la santidad en medio del trabajo, la casa y los problemas de cada día, contada sin retoques por quien la vivía. Los fragmentos son breves y se prestan para leerlos como material de oración, de uno en uno. La semblanza y la cronología del comienzo ayudan a ubicar cada carta.","en":"For anyone who wants to see how holiness is lived amid work, home and the problems of each day, told without retouching by the one who lived it. The fragments are short and lend themselves to being read as material for prayer, one at a time. The sketch and the chronology at the beginning help to place each letter."},
      imagen: { src: "img/portadas/letras-a-un-santo.jpg", credito: { es: "Gerard ter Borch, «Mujer escribiendo una carta», c. 1655", en: "Gerard ter Borch, «Woman Writing a Letter», c. 1655" }, url: "https://commons.wikimedia.org/wiki/File:Gerard_ter_Borch_-_Woman_Writing_a_Letter_-_797_-_Mauritshuis.jpg" },
      citas: [
        "Los pies en la tierra pero mirando siempre (cada ratito) al Cielo, para ver luego más claro lo que pasa junto a nosotros.",
        "Todo lo que me preocupa se lo digo y me quedo más tranquila.",
        "La presencia de Dios hace maravillas. ¡Cómo se nota!",
        "Pero no me desanimo ni me asusto, sólo le pido una oración para que nunca, en nada, por pequeño o grande que sea, deje de hacer lo que Dios quiere.",
        "Lo mismo en la oración, que en las cartas que le escribo a usted, que al hablar con don Pedro, me vacío de todo lo que me preocupa y me siento ligera para coger todo lo que el Señor ponga sobre mí"
      ],
      archivos: {},
      externos: [
        { formato: "epub", texto: "opusdei.org", url: "https://multimedia.opusdei.org/epub/es/letras-a-un-santo.epub" },
        { formato: "pdf", texto: "opusdei.org", url: "https://multimedia.opusdei.org/pdf/es/letras-a-un-santo.pdf" }
      ],
      fuente: { texto: "Edición gratuita de la Oficina de Información del Opus Dei en opusdei.org (obra protegida por derechos de autor)", url: "https://opusdei.org/es-es/article/libro-cartas-guadalupe-ortiz-landazuri-josemaria-escriva-balaguer/" },
      delibris: { valor: 6, genero: "Espiritualidad", url: "https://delibris.org/es/letras-un-santo" },
      parecidos: ["para-mi-vivir-es-cristo", "conocerle-y-conocerte", "escriva-amigos-de-dios"]
    },

    {
      id: "50-preguntas-sobre-jesus",
      titulo: "50 preguntas sobre Jesús",
      autor: "Juan Chapa (ed.)",
      anio: "2012",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "Cincuenta respuestas breves, de profesores del Departamento de Sagrada Escritura de la Facultad de Teología de la Universidad de Navarra, a preguntas históricas sobre Jesús y los orígenes del cristianismo: qué se sabe de Él, su nacimiento, los apóstoles, María Magdalena, la Última Cena, su muerte y resurrección, los evangelios canónicos y los apócrifos, los gnósticos, Qumrán y Nag-Hammadi, Constantino y el Concilio de Nicea. Una presentación explica el propósito y el libro termina con una bibliografía selecta por apartados.",
        en: "Fifty short answers, by professors of the Department of Sacred Scripture of the Faculty of Theology of the University of Navarre, to historical questions about Jesus and the origins of Christianity: what is known about Him, His birth, the apostles, Mary Magdalene, the Last Supper, His death and resurrection, the canonical and apocryphal gospels, the Gnostics, Qumran and Nag Hammadi, Constantine and the Council of Nicaea. A presentation explains the purpose and the book ends with a select bibliography by section."
      },
      porque: {"es":"Para quien se topa con dudas o con afirmaciones sensacionalistas sobre Jesús y quiere datos históricos concretos y contrastables, sin ser especialista. Se lee por preguntas sueltas, sin orden obligado, y la bibliografía final permite profundizar en cada tema. Es también un material de apoyo para conversar con quien duda o busca.","en":"For anyone who runs into doubts or sensationalist claims about Jesus and wants concrete, verifiable historical facts, without being a specialist. It is read by individual questions, in no required order, and the final bibliography allows going deeper into each topic. It is also supporting material for talking with someone who doubts or is searching."},
      imagen: { src: "img/portadas/50-preguntas-sobre-jesus.jpg", credito: { es: "Caravaggio, «La incredulidad de santo Tomás», c. 1601-1602", en: "Caravaggio, «The Incredulity of Saint Thomas», c. 1601-1602" }, url: "https://commons.wikimedia.org/wiki/File:The_Incredulity_of_Saint_Thomas-Caravaggio_(1601-2).jpg" },
      citas: [
        "De Jesús de Nazaret tenemos más y mejor información que de la mayoría de los personajes de su tiempo.",
        "Los datos que hay en los evangelios apócrifos y otras referencias extrabíblicas no aportan nada sustancial a la información que nos ofrecen los evangelios de Mateo, Marcos, Lucas y Juan; más bien, la confirman.",
        "La resurrección de Jesucristo es un acontecimiento real que tuvo manifestaciones históricamente comprobadas."
      ],
      archivos: {},
      externos: [
        { formato: "epub", texto: "opusdei.org", url: "https://multimedia.opusdei.org/epub/es/50preguntasJC.epub" }
      ],
      fuente: { texto: "Edición gratuita de la Oficina de Información del Opus Dei en opusdei.org, con la edición en papel de Ediciones Rialp (obra protegida por derechos de autor)", url: "https://opusdei.org/es-es/article/jesucristo-y-la-iglesia/" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://delibris.org/es/50-preguntas-sobre-jesus" },
      parecidos: ["tardif-jesus-esta-vivo", "escriva-es-cristo-que-pasa", "unirse-a-jesus"]
    },
    {
      id: "santos-evangelios-navarra",
      titulo: "Santos Evangelios",
      autor: "Facultad de Teología de la Universidad de Navarra",
      anio: "2017",
      idioma: "es",
      categoria: "lectura",
      recomendado: true,
      resumen: {
        es: "Los cuatro Evangelios en la traducción de la Facultad de Teología de la Universidad de Navarra, hecha desde los textos originales según las orientaciones del Concilio Vaticano II (Dei Verbum, 22): es la misma de su Sagrada Biblia, publicada en papel entre 1997 y 2004. Trae 443 comentarios, notas que se abren con un toque sobre la palabra y dos mapas en color, con prólogo de Mons. Fernando Ocáriz como Gran Canciller. La Facultad y su editorial, EUNSA, la regalaron por los 50 años de la Facultad, en versión española y latinoamericana. La Biblia completa de Navarra se vende aparte.",
        en: "The four Gospels in the translation by the Faculty of Theology of the University of Navarra, made from the original texts following the guidance of the Second Vatican Council (Dei Verbum, 22): the same as its Holy Bible, printed between 1997 and 2004. It includes 443 commentaries, notes that open with a tap on the word and two colour maps, with a foreword by Msgr. Fernando Ocáriz as Grand Chancellor. The Faculty and its publisher, EUNSA, gave it away for the Faculty's 50th anniversary, in Spanish and Latin American versions. The complete Navarre Bible is sold separately."
      },
      porque: {"es":"Para quien quiere leer los Evangelios con una traducción cuidada y con notas que aclaran lo que el texto no explica solo: costumbres, lugares, palabras difíciles. Sirve tanto a quien los abre por primera vez como a quien los reza a diario. Los mapas y los comentarios ayudan a no perderse en el relato.","en":"For anyone who wants to read the Gospels in a careful translation with notes that clarify what the text does not explain by itself: customs, places, difficult words. It suits both those opening them for the first time and those who pray with them daily. The maps and commentaries help the reader keep their bearings in the narrative."},
      imagen: { src: "img/portadas/santos-evangelios-navarra.jpg", credito: { es: "Jacob Jordaens, «Los cuatro evangelistas», c. 1625-1630", en: "Jacob Jordaens, «The Four Evangelists», c. 1625-1630" }, url: "https://commons.wikimedia.org/wiki/File:Four_Evangelists_Jordaens_Louvre_Inv1404.jpg" },
      citas: [
        "Tanto amó Dios al mundo que le entregó a su Hijo Unigénito, para que todo el que cree en él no perezca, sino que tenga vida eterna. (Jn 3, 16)",
        "Venid a mí todos los fatigados y agobiados, y yo os aliviaré. Llevad mi yugo sobre vosotros y aprended de mí que soy manso y humilde de corazón, y encontraréis descanso para vuestras almas. (Mt 11, 28-29)",
        "Yo soy la vid, vosotros los sarmientos. El que permanece en mí y yo en él, ése da mucho fruto, porque sin mí no podéis hacer nada. (Jn 15, 5)",
        "Nadie tiene amor más grande que el de dar uno la vida por sus amigos. (Jn 15, 13)",
        "Buscad primero el Reino de Dios y su justicia, y todas estas cosas se os añadirán. (Mt 6, 33)"
      ],
      archivos: {},
      externos: [
        { formato: "ebook", texto: "Google Play Libros, gratis (edición latinoamericana)", url: "https://play.google.com/store/books/details?id=K8c3DwAAQBAJ" },
        { formato: "ebook", texto: "Apple Books, gratis (edición latinoamericana)", url: "https://itunes.apple.com/es/book/santos-evangelios/id1291470055" },
        { formato: "ebook", texto: "Google Play Libros, gratis (edición española)", url: "https://play.google.com/store/books/details?id=J8c3DwAAQBAJ" }
      ],
      comprar: [{ texto: "Biblia completa de Navarra, edición latinoamericana (Google Play Libros)", url: "https://play.google.com/store/books/details?id=oqgkDQAAQBAJ" }],
      fuente: { texto: "Edición digital gratuita de la Facultad de Teología y EUNSA, Universidad de Navarra (obra protegida por derechos de autor)", url: "https://opusdei.org/es/article/edicion-digital-gratuita-de-los-evangelios-universidad-de-navarra/" },
      delibris: null,
      parecidos: ["a-la-luz-del-evangelio", "imitacion-de-cristo", "para-mi-vivir-es-cristo"]
    },
    {
      id: "the-lord-is-my-joy",
      titulo: "The Lord is my Joy",
      autor: "Paul de Jaegher, S.J.",
      anio: "1948",
      idioma: "en",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "Otra obra de espiritualidad de Paul de Jaegher, el autor de «One with Jesus». La edición inglesa salió en Londres (Burns Oates, 1948) y en Estados Unidos (Newman Press, 1949); en español se publicó como «El Señor es mi alegría» (El Mensajero del Corazón de Jesús, Bilbao, 1954, traducción del P. Luis Ramírez). Sigue protegida por derechos de autor hasta fines de 2028, por eso va como enlace para comprar. La reseña completa se agregará cuando Fénix tenga el texto.",
        en: "Another spiritual work by Paul de Jaegher, the author of «One with Jesus». The English edition came out in London (Burns Oates, 1948) and in the United States (Newman Press, 1949). It remains under copyright until the end of 2028, so it is listed with a link to buy it. A full review will be added once Fénix has the text."
      },
      imagen: { src: "img/portadas/the-lord-is-my-joy.jpg", credito: { es: "Bartolomé Esteban Murillo, «El Buen Pastor», c. 1660", en: "Bartolomé Esteban Murillo, «The Good Shepherd», c. 1660" }, url: "https://commons.wikimedia.org/wiki/File:BuenPastorMurillo1660.jpg" },
      citas: [],
      archivos: {},
      comprar: [
        { texto: "Buscalibre (ISBN 9781258942526)", url: "https://www.buscalibre.cl/libro-the-lord-is-my-joy/9781258942526/p/56466857" },
        { texto: "Amazon (ISBN 9781258942526)", url: "https://www.amazon.com/s?k=9781258942526" }
      ],
      fuente: { texto: "Reimpresión facsimilar de Literary Licensing; De Jaegher murió en 1958", url: "https://openlibrary.org/works/OL3683706W" },
      delibris: null,
      parecidos: ["one-with-jesus", "presencia-de-dios", "imitacion-de-cristo"]
    },
    {
      id: "apologia-de-socrates",
      titulo: "Apología de Sócrates",
      autor: "Platón (trad. Patricio de Azcárate)",
      anio: "c. 390 a. C.",
      idioma: "es",
      categoria: "ensayo",
      recomendado: false,
      resumen: {
        es: "La defensa de Sócrates ante el tribunal de Atenas, el año 399 a. C., acusado de corromper a los jóvenes y de no creer en los dioses de la ciudad. Platón, que estuvo presente, la reconstruye en tres discursos: la defensa, la propuesta de pena tras el veredicto de culpa y las palabras finales después de la condena a muerte. Sócrates prefiere morir antes que dejar de buscar la verdad y de servir a lo que entiende como un mandato divino. Traducción de Patricio de Azcárate (1871), con la ortografía de la época, su argumento y sus notas.",
        en: "Socrates' defence before the court of Athens in 399 BC, accused of corrupting the young and of not believing in the city's gods. Plato, who was present, reconstructs it in three speeches: the defence, the proposal of a penalty after the guilty verdict, and the final words after the death sentence. Socrates prefers to die rather than stop seeking the truth and serving what he understands as a divine command. Spanish translation by Patricio de Azcárate (1871), with the spelling of the time, his introduction and his notes."
      },
      porque: {"es":"Para quien alguna vez se preguntó si vale la pena vivir según la propia conciencia cuando todos presionan en contra. Es corta y se lee en una tarde, pero deja una pregunta que sigue trabajando después: qué examinas tú de tu propia vida. La ortografía de 1871 se vuelve familiar en pocas páginas.","en":"For anyone who has wondered whether it is worth living by one's own conscience when everyone pushes the other way. It is short and can be read in an afternoon, yet it leaves a question that keeps working afterwards: what do you examine in your own life? The older Spanish spelling of this translation stops being an obstacle within a few pages."},
      imagen: { src: "img/portadas/apologia-de-socrates.jpg", credito: { es: "Jacques-Louis David, «La muerte de Sócrates», 1787", en: "Jacques-Louis David, «The Death of Socrates», 1787" }, url: "https://commons.wikimedia.org/wiki/File:David_-_The_Death_of_Socrates.jpg" },
      citas: [
        "El mayor bien del hombre es hablar de la virtud todos los dias de su vida y conversar sobre todas las demás cosas que han sido objeto de mis discursos, ya sea examinándome a mí mismo, ya examinando a los demás, porque una vida sin examen no es vida.",
        "En efecto, ni Anito, ni Melito pueden causarme mal alguno, porque el mal no puede nada contra el hombre de bien.",
        "¡Ah! ¿No es una ignorancia vergonzante creer conocer una cosa que no se conoce?",
        "Lo que sé de cierto es que cometer injusticias y desobedecer al que es mejor y está por cima de nosotros, sea Dios, sea hombre, es lo más criminal y lo más vergonzoso.",
        "Pero ya es tiempo de marcharse, yo a morir, vosotros a vivir. Cuál de nosotros va hacia algo mejor, nadie lo sabe, excepto Dios."
      ],
      archivos: { epub: "libros/platon-apologia-de-socrates.epub", pdf: "libros/platon-apologia-de-socrates.pdf" },
      fuente: { texto: "Obras completas de Platón, tomo I (Madrid, 1871), transcritas en es.wikisource.org (dominio público); edición digital y portada de Proyecto Fénix", url: "https://es.wikisource.org/wiki/Apolog%C3%ADa_de_S%C3%B3crates_(de_Azc%C3%A1rate_tr.)" },
      editorial: { es: "Edición digital de Proyecto Fénix sobre la traducción de Patricio de Azcárate (1871), transcrita en Wikisource: conserva la ortografía de la época, el argumento y las notas del traductor, con portada nueva. La última oración se corrigió según el griego, porque Azcárate la había vuelto pregunta.", en: "Proyecto Fénix digital edition of Patricio de Azcárate's translation (1871), transcribed on Wikisource: it keeps the spelling of the time and the translator's introduction and notes, with a new cover. The last sentence was corrected to follow the Greek, because Azcárate had turned it into a question." },
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/apologia-de-socrates"},
      parecidos: ["confesiones", "ortodoxia", "imitacion-de-cristo"],
      versiones: {
        en: {
          titulo: "Apology",
          autor: "Plato (trans. Benjamin Jowett)",
          imagen: { src: "img/portadas/apologia-de-socrates-en.jpg", credito: { es: "Jacques-Louis David, «La muerte de Sócrates», 1787", en: "Jacques-Louis David, «The Death of Socrates», 1787" }, url: "https://commons.wikimedia.org/wiki/File:David_-_The_Death_of_Socrates.jpg" },
          anio: "c. 390 BC",
          resumen: {
            es: "La defensa de Sócrates ante el tribunal de Atenas, el año 399 a. C., acusado de corromper a los jóvenes y de no creer en los dioses de la ciudad. Platón, que estuvo presente, la reconstruye en tres discursos: la defensa, la propuesta de pena tras el veredicto de culpa y las palabras finales después de la condena a muerte. Traducción inglesa de Benjamin Jowett.",
            en: "Socrates' defence before the court of Athens in 399 BC, accused of corrupting the young and of not believing in the city's gods. Plato, who was present, reconstructs it in three speeches: the defence, the proposal of a penalty after the guilty verdict, and the final words after the death sentence. Socrates prefers to die rather than stop seeking the truth and serving what he understands as a divine command. English translation by Benjamin Jowett."
          },
          citas: [
            "The unexamined life is not worth living.",
            "He knows nothing, and thinks that he knows; I neither know nor think that I know.",
            "No evil can happen to a good man, either in life or after death.",
            "I to die, and you to live. Which is better God only knows."
          ],
          archivos: { epub: "libros/platon-apology.epub", pdf: "libros/platon-apology.pdf" },
          fuente: { texto: "Project Gutenberg, libro n.º 1656 (dominio público); portada de Proyecto Fénix", url: "https://www.gutenberg.org/ebooks/1656" },
          editorial: null,
          parecidos: ["ortodoxia", "confesiones", "quo-vadis"]
        }
      }
    },
    {
      id: "etica-a-nicomaco",
      titulo: "Ética a Nicómaco",
      autor: "Aristóteles (trad. Patricio de Azcárate)",
      anio: "c. 330 a. C.",
      idioma: "es",
      categoria: "ensayo",
      recomendado: false,
      resumen: {
        es: "El tratado de ética más influyente de la filosofía antigua. Parte de una pregunta sencilla, cuál es el bien del hombre, y responde que es una vida plena, activa y guiada por la virtud. Estudia las virtudes morales (el valor, la templanza, la generosidad, la justicia) como un justo medio entre el exceso y el defecto, analiza lo voluntario y la deliberación, distingue la prudencia y las demás virtudes del entendimiento, dedica dos libros enteros a la amistad y termina con el placer y la contemplación. Traducción de Patricio de Azcárate (1873), con la ortografía de la época y sus notas.",
        en: "The most influential work of ethics of the ancient world. It starts from a simple question, what is the good of man, and answers that it is a full life, active and guided by virtue. It studies the moral virtues (courage, temperance, generosity, justice) as a mean between excess and deficiency, analyses the voluntary and deliberation, distinguishes prudence and the other intellectual virtues, devotes two whole books to friendship and ends with pleasure and contemplation. Spanish translation by Patricio de Azcárate (1873), with the spelling of the time and his notes."
      },
      porque: {"es":"Para quien quiere pensar qué significa vivir bien y no solo vivir cómodo. Aristóteles no te da una lista de reglas: te enseña a mirar tus hábitos y a ver cuánto de lo que eres lo has ido formando con lo que repites cada día. Los dos libros sobre la amistad valen por sí solos y te ayudan a revisar tus propias amistades. La ortografía de 1873 se vuelve familiar en pocas páginas.","en":"For anyone who wants to think about what it means to live well and not merely to live comfortably. Aristotle does not hand you a list of rules: he teaches you to look at your habits and to see how much of what you are you have built from what you repeat every day. The two books on friendship are worth reading on their own and help you take stock of your own friendships. The older Spanish spelling of this translation stops being an obstacle within a few pages."},
      imagen: { src: "img/portadas/etica-a-nicomaco.jpg", credito: { es: "Rafael, «La escuela de Atenas» (detalle), 1509-1511", en: "Raphael, «The School of Athens» (detail), 1509-1511" }, url: "https://commons.wikimedia.org/wiki/File:%22The_School_of_Athens%22_by_Raffaello_Sanzio_da_Urbino.jpg" },
      citas: [
        "No es pues de poca importancia contraer desde la infancia y lo más pronto posible tales o cuáles hábitos; por el contrario, es este un punto de muchísimo interés, o por mejor decir, es el todo.",
        "Una sola golondrina no hace verano, como no le hace un sólo día hermoso",
        "La virtud es un medio entre dos vicios, que pecan, uno por exceso, otro por defecto",
        "Cuanto más rico es uno y más poder y más autoridad ejerce, tanto más experimenta la necesidad de tener amigos en torno suyo.",
        "Todo el mundo conviene en que los amigos son el único asilo adonde podemos refugiarnos en la miseria y en los reveses de todos géneros."
      ],
      archivos: { epub: "libros/aristoteles-etica-a-nicomaco.epub", pdf: "libros/aristoteles-etica-a-nicomaco.pdf" },
      fuente: { texto: "Obras de Aristóteles, tomo I (Madrid, 1873), transcritas por Proyecto Filosofía en español (dominio público); edición digital y portada de Proyecto Fénix", url: "https://www.filosofia.org/cla/ari/azc01.htm" },
      editorial: { es: "Edición digital de Proyecto Fénix sobre la traducción de Patricio de Azcárate (Obras de Aristóteles, Madrid, 1873), transcrita por Proyecto Filosofía en español: conserva la ortografía de la época y las notas del traductor, con portada nueva. Se omiten el estudio preliminar sobre la vida y las obras de Aristóteles y los resúmenes de capítulo del índice, y se corrigieron erratas evidentes de la transcripción.", en: "Proyecto Fénix digital edition of Patricio de Azcárate's translation (Obras de Aristóteles, Madrid, 1873), transcribed by Proyecto Filosofía en español: it keeps the spelling of the time and the translator's notes, with a new cover. The preliminary study on Aristotle's life and works and the chapter summaries of the table of contents are left out, and evident transcription errors were corrected." },
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/etica-nicomaco"},
      parecidos: ["apologia-de-socrates", "confesiones", "ortodoxia"]
    },
    {
      id: "orencio-y-eloisa",
      titulo: "Orencio y Eloísa",
      autor: "Benjamín Franzani",
      anio: "2021",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      porque: {"es":"Es un relato corto, para leer de una sentada, pensado para quien quiere una historia de amor sin estridencias, donde el cariño se prueba en la lealtad y no en las palabras. Le sirve al lector joven y a quien viene cansado de novelas largas.","en":"A short tale to read in one sitting, for anyone who wants a love story without noise, where affection is proved by loyalty rather than by speeches. It suits young readers, and anyone tired of long novels who still wants something with heart."},
      imagen: { src: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhL8ho_fkfQkc0zjyJuXk7zWCg46XZLFjCLw95nkYpoO31o26bDNtvgCzDale4V5aTEUOZOjuyu1Y309MsBILmiXWD29IW9finGqXUyDcBovYuop_mTNXk0LBL5GnWZ2ou9NwZKRY25In6Zk-RkB7KGKudLSFH3HynzonnSdBGLAWsobNgeN-vB53nmkhN2/s800/image1788018015", credito: { es: "portada oficial del relato", en: "official cover of the story" }, url: "https://www.benjaminfranzani.com/p/el-repertorio-del-juglar-historias.html", aviso: { es: "enlazada desde el sitio del autor", en: "linked from the author's website" } },
      resumen: {
        es: "Siar, ciudad portuaria de un imperio en ruinas, resiste hace cinco años el asedio de un ejército enemigo. En medio de la guerra, el joven jinete Orencio y la criada Eloísa se aman en silencio, sin que él se atreva a pedir su mano mientras la ciudad siga en peligro. Cuando Orencio cae enfermo y llegan dos emisarias de una ciudad aliada con noticias alarmantes, Eloísa se ve envuelta en una trama de espionaje, sospechas injustas y un asalto final. Relato breve de amor, lealtad y entrega, en seis partes, que acompaña a la novela «El Lobo de Plata» (saga «Crónicas de una Espada»).",
        en: "Siar, a besieged port city in a crumbling empire, has withstood five years of enemy siege. Amid the war, the young horseman Orencio and the servant girl Eloísa love each other quietly, he unwilling to ask for her hand while the city remains in danger. When Orencio falls ill and two envoys from an allied city arrive with grave news, Eloísa is drawn into a web of espionage, unjust suspicion and a final assault. A short tale of love, loyalty and self-giving in six parts, a companion to the novel «El Lobo de Plata» («Crónicas de una Espada» saga)."
      },
      citas: [
        "Porque las flores son inútiles para la aspereza de la guerra, por eso es que son ahora más necesarias que nunca.",
        "El derramamiento de sangre, el hambre, la pobreza y las enfermedades son lo suficientemente duros como para quebrarnos a todos. No podemos permitir que nuestro ánimo adquiera esa dureza también, o terminaremos odiándonos unos a otros.",
        "Si yo he de ser un héroe como dices, lo serás tú también, lo seré por ti."
      ],
      archivos: {},
      externos: [
        { formato: "web", texto: "benjaminfranzani.com", url: "https://www.benjaminfranzani.com/p/el-repertorio-del-juglar-historias.html" }
      ],
      fuente: { texto: "Publicado por el autor en su sitio, en «El repertorio del juglar» (obra protegida por derechos de autor; se enlaza, no se aloja)", url: "https://www.benjaminfranzani.com/p/el-repertorio-del-juglar-historias.html" },
      delibris: null,
      parecidos: ["edward-caballero-verde", "quo-vadis", "apologia-de-socrates"]
    },
    {
      id: "edward-caballero-verde",
      titulo: "Edward o el Caballero Verde",
      autor: "Benjamín Franzani",
      anio: "2021",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      porque: {"es":"Para quien extraña las historias de caballeros y quiere una que tome en serio el honor, la amistad y la misericordia, sin cinismo. El lector joven encuentra un modelo de nobleza que no es de cartón, y el adulto, el recordatorio de que perdonar exige más valor que vengarse.","en":"For readers who miss tales of knights and want one that takes honour, friendship and mercy seriously, without cynicism. A young reader finds a kind of nobility that is not made of cardboard, and an adult is reminded that forgiving takes more courage than taking revenge."},
      imagen: { src: "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEh6uv20fuvZ_ECZdcn_kXNoMRc1siQxV0iVkcwaD-eZMSgrPsLCKbPe0ukf0zBKfJfQOdr0A4xkViYgstjkx6gZJWWXJn4LtZQJ8HLu6lsZajDnJpHCmBxyCD_TTY6JoHlVbqM_1jyD4ESSkPJPuh6hMUARkm7ufW2K4POxUMYFrTfPKilCeecpwvVX7lFi/s800/nueva%20Portada%20Edward.png", credito: { es: "portada oficial de la novela", en: "official cover of the novel" }, url: "https://www.benjaminfranzani.com/p/el-repertorio-del-juglar-historias.html", aviso: { es: "enlazada desde el sitio del autor", en: "linked from the author's website" } },
      resumen: {
        es: "Sir Edward de Uterra, armado caballero a los quince años tras velar sus armas en oración, se niega a llevar blasón hasta ganarse un nombre con sus hechos. Parte con su amigo Ulf, escudero y juglar, a las provincias del sur del Imperio de Dáladon, abandonadas a bandoleros y piratas, para servir al corregidor de Urbia contra el bandolero Alcico. Allí conoce a Clara, una joven criada entre piratas que vive para vengarse del regente que vendió a su familia. Novela de caballería y fantasía en 27 capítulos, sobre el honor, la amistad, la protección del débil y la misericordia frente a la venganza; la historia queda abierta para una continuación.",
        en: "Sir Edward of Uterra, knighted at fifteen after keeping vigil over his arms in prayer, refuses to bear a coat of arms until he has earned a name by his deeds. With his friend Ulf, squire and minstrel, he rides to the southern provinces of the Empire of Dáladon, abandoned to brigands and pirates, to serve the magistrate of Urbia against the outlaw Alcico. There he meets Clara, a young woman raised among pirates who lives to avenge herself on the regent who sold her family. A chivalric fantasy novel in 27 chapters about honour, friendship, protecting the weak and mercy over revenge; the story is left open for a sequel."
      },
      citas: [
        "Mis pasos seguirán tus pasos. Iré donde vayas y volveré donde vuelvas.",
        "Como caballero, abrazaría un alto ideal. Sería brazo de la justicia, servidor del emperador y de los reyes. Y del Creador: ejemplo para el pueblo, protector del débil…",
        "Partiré a la aventura, como mi antepasado sir Alfred, y me ganaré un nombre y un honor sirviendo al imperio con mi lanza y mi espada. Cuando me haya hecho un nombre con el que honrar mi sangre, y honraros también a vos, que me armasteis caballero, entonces tendré un blasón que mostrar orgulloso. No antes.",
        "No manches ahora tus manos con sangre… aún estás a tiempo."
      ],
      archivos: {},
      externos: [
        { formato: "web", texto: "benjaminfranzani.com", url: "https://www.benjaminfranzani.com/p/el-repertorio-del-juglar-historias.html" }
      ],
      fuente: { texto: "Publicado por el autor en su sitio, en «El repertorio del juglar»; spin-off de la saga «Crónicas de una Espada» (obra protegida por derechos de autor; se enlaza, no se aloja)", url: "https://www.benjaminfranzani.com/p/el-repertorio-del-juglar-historias.html" },
      delibris: null,
      parecidos: ["orencio-y-eloisa", "quo-vadis"]
    },
    {
      id: "euripides-hipolito",
      titulo: "Hipólito",
      autor: "Eurípides (trad. Eduardo de Mier y Barbery)",
      anio: "428 a. C.",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Tragedia de Eurípides que lleva a escena a Hipólito, un joven cazador que consagra su devoción a Artemisa y rehúye el amor. La diosa Afrodita, ofendida por ese desdén, hace nacer en su madrastra Fedra una pasión que ella trata de ocultar. Un secreto confiado a la nodriza pone en marcha una cadena de acusaciones y de ruegos a los dioses que recae sobre toda la casa de Teseo. La obra reflexiona sobre el pudor, los celos de los dioses y los límites de la voluntad humana frente al destino. Se ofrece en la versión directa del griego de Eduardo de Mier."},
      porque: {"es":"Sirve a quien quiere entender cómo una pasión que se calla termina destruyendo a los inocentes. Se lee en una sentada y deja ver, con una claridad que pocas obras igualan, el daño de la soberbia, del secreto y de la palabra dicha a destiempo.","en":"A good read for anyone who wants to see how a passion kept hidden ends up wrecking the innocent. It fits in a single sitting and shows, with rare clarity, what pride, secrecy and a word spoken at the wrong moment can do to people who deserved better."},
      imagen: {"src": "img/portadas/euripides-hipolito.jpg", "credito": {"es": "Pierre-Narcisse Guérin, «Fedra e Hipólito», 1802", "en": "Pierre-Narcisse Guérin, «Phaedra and Hippolytus», 1802"}, "url": "https://commons.wikimedia.org/wiki/File:Ph%C3%A8dre_et_Hippolyte,_par_Pierre-Narcisse_Gu%C3%A9rin.jpg"},
      citas: [
        "La lengua juró; el alma no ha jurado.",
        "Preciso es, por tanto, confesar que, aun conociendo lo bueno, no lo seguimos, unos por pereza y otros porque posponemos la virtud al deleite.",
        "Cuando el Amor domina a los hombres, ni es buena su fama, ni tampoco merecen alabanza; al contrario, cuando Afrodita se acerca a nosotros con modestia, no hay diosa tan grata.",
        "Solo entre los mortales disfruto de este privilegio; a tu lado estoy siempre, contigo hablo, y escuchas mi voz, aunque no vea tu rostro. Como he empezado, así acabaré mi vida."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg, tomo I (incluye Hipólito)", "url": "https://www.gutenberg.org/ebooks/73500.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg, tomo I (incluye Hipólito)", "url": "https://www.gutenberg.org/ebooks/73500"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 73500: Obras dramáticas de Eurípides, tomo I, versión directa del griego de Eduardo de Mier y Barbery (Madrid, 1909) (dominio público)", "url": "https://www.gutenberg.org/ebooks/73500"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/hipolito"},
      parecidos: ["euripides-andromaca", "euripides-ion", "cervantes-el-trato-de-argel"]
    },
    {
      id: "euripides-andromaca",
      titulo: "Andrómaca",
      autor: "Eurípides (trad. Eduardo de Mier y Barbery)",
      anio: "c. 425 a. C.",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Tragedia de Eurípides ambientada en Ftía, años después de la caída de Troya. Andrómaca, viuda de Héctor, vive como esclava y concubina de Neoptólemo, y por haberle dado un hijo es blanco de los celos de Hermíone, la esposa legítima. Con su hijo en peligro, busca amparo en el santuario de Tetis mientras Hermíone y su padre, Menelao, preparan su ruina. La pieza muestra la fragilidad de los vencidos, el poder de los celos y la fuerza de los lazos familiares. Se ofrece en la versión directa del griego de Eduardo de Mier."},
      porque: {"es":"Le conviene al lector que quiere ver cómo se vive la dignidad cuando todo se ha perdido. Andrómaca enseña a resistir sin odio ni bajeza, y el contraste con los celos y la crueldad de los poderosos deja una lección que sigue vigente en cualquier casa o corte.","en":"Worth reading if you want to see how dignity is lived when everything has been lost. Andromache shows how to endure without hatred or meanness, and the contrast with the jealousy and cruelty of the powerful leaves a lesson that holds in any household or court."},
      imagen: {"src": "img/portadas/euripides-andromaca.jpg", "credito": {"es": "Pierre-Narcisse Guérin, «Andrómaca y Pirro», 1810", "en": "Pierre-Narcisse Guérin, «Andromache and Pyrrhus», 1810"}, "url": "https://commons.wikimedia.org/wiki/File:Gu%C3%A9rin_Andromaque_et_Pyrrhus_1810.jpg"},
      citas: [
        "Ningún mortal puede llamarse feliz hasta su día postrimero y su descenso en los infiernos.",
        "Para todos los hombres, los hijos son tan amados como el vivir.",
        "Los verdaderamente amigos no tienen nada propio: son comunes sus bienes.",
        "¡Oh fama, fama!, a miles de mortales que nada eran concediste gloriosa vida. Felices juzgo a los que disfrutan de renombre merecido."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg, tomo III (incluye Andrómaca)", "url": "https://www.gutenberg.org/ebooks/75775.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg, tomo III (incluye Andrómaca)", "url": "https://www.gutenberg.org/ebooks/75775"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 75775: Obras dramáticas de Eurípides, tomo III, versión directa del griego de Eduardo de Mier y Barbery (Madrid, 1910) (dominio público)", "url": "https://www.gutenberg.org/ebooks/75775"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/andromaca"},
      parecidos: ["euripides-hipolito", "euripides-ion", "cervantes-el-trato-de-argel"]
    },
    {
      id: "euripides-ion",
      titulo: "Ion",
      autor: "Eurípides (trad. Eduardo de Mier y Barbery)",
      anio: "c. 414 a. C.",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Tragedia de Eurípides sobre un joven criado en el templo de Apolo, en Delfos, sin saber quién es su padre. Creúsa, reina de Atenas, y su esposo Juto llegan a consultar al oráculo porque no tienen hijos. De ese encuentro nacen un malentendido, una trama de sospechas y un reconocimiento que cambia el destino de los tres. La obra trata del origen, la herencia y la relación entre los hombres y los dioses. Se ofrece en la versión directa del griego de Eduardo de Mier."},
      porque: {"es":"Una tragedia que termina bien y que, justamente por eso, sorprende. Sirve a quien se pregunta de dónde viene y a quién pertenece, y a quien duda de la bondad de los dioses: la obra pone esas preguntas en boca de personajes muy humanos, sin respuestas fáciles.","en":"A tragedy that ends well and surprises precisely for that reason. It suits readers who wonder where they come from and to whom they belong, or who doubt the goodness of the gods: the play puts those questions in very human mouths and offers no easy answers."},
      imagen: {"src": "img/portadas/euripides-ion.jpg", "credito": {"es": "John Collier, «Sacerdotisa de Delfos», 1891", "en": "John Collier, «Priestess of Delphi», 1891"}, "url": "https://commons.wikimedia.org/wiki/File:Priestess_of_Delphi_by_John_Collier_(1891).jpg"},
      citas: [
        "Febo es el padre que me engendró; yo lo alabaré por haberme criado, y este templo, en donde habita y me dispensa sus dones, hará para mí las veces de padre.",
        "Solo el nombre de esclavo es deshonroso, que en todo lo demás, ningún siervo, siendo bueno, vale menos que los hombres libres.",
        "Prefiero un amigo sencillo y bueno a otro más sagaz si es malo.",
        "Más quisiera vivir contento como simple ciudadano, que ser el primero y gozar en compañía de malos amigos, mientras odio a los buenos temiendo que me asesinen.",
        "Nunca desconfíe el desdichado si honra a los dioses. Al fin, los buenos obtienen justa recompensa, que los malos nunca serán felices."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg, tomo III (incluye Ion)", "url": "https://www.gutenberg.org/ebooks/75775.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg, tomo III (incluye Ion)", "url": "https://www.gutenberg.org/ebooks/75775"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 75775: Obras dramáticas de Eurípides, tomo III, versión directa del griego de Eduardo de Mier y Barbery (Madrid, 1910) (dominio público)", "url": "https://www.gutenberg.org/ebooks/75775"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/ion-0"},
      parecidos: ["euripides-andromaca", "euripides-hipolito", "cervantes-el-trato-de-argel"]
    },
    {
      id: "jenofonte-apologia-de-socrates",
      titulo: "Apología de Sócrates",
      autor: "Jenofonte (trad. Antonio González Garbín)",
      anio: "siglo IV a. C.",
      idioma: "es",
      categoria: "ensayo",
      recomendado: false,
      resumen: {"es": "Breve escrito en el que Jenofonte explica por qué Sócrates, ante el tribunal que lo juzgó en Atenas, habló con serena altivez y no buscó la clemencia de los jueces. El autor reúne lo que le contaron quienes estuvieron presentes para defender la memoria de su maestro. Sócrates aparece tranquilo ante la posibilidad de morir, convencido de que su vida estuvo bien empleada. La edición incluye la introducción y las notas del traductor, Antonio González Garbín."},
      porque: {"es":"Es el mismo juicio que cuenta Platón, visto por otro discípulo: más práctico y anecdótico, con un Sócrates convencido de que obrar con honestidad vale más que salvar la vida. Es breve y sirve a quien quiere comparar testimonios o ver cómo se enfrenta una condena injusta con serenidad. Va bien después de la versión de Platón.","en":"It is the same trial Plato describes, seen by another disciple: more practical and anecdotal, with a Socrates convinced that acting honestly matters more than saving his own life. It is short, and it suits anyone who wants to compare witnesses or see how a man faces an unjust sentence with calm. It reads well after Plato's version."},
      imagen: {"src": "img/portadas/jenofonte-apologia-de-socrates.jpg", "credito": {"es": "Leo von Klenze, «Vista ideal de la Acrópolis y el Areópago de Atenas», 1846", "en": "Leo von Klenze, «Ideal View of the Acropolis and the Areopagus in Athens», 1846"}, "url": "https://commons.wikimedia.org/wiki/File:Leo-von-klenze-ideale-ansicht-der-akropolis-und-des-areopag-in-athen.jpg"},
      citas: [
        "¿Por ventura querríais mejor verme morir con justicia que con inocencia?",
        "Mi conciencia me dice, y es mi más dulce satisfacción, que he vivido de una manera justa y religiosa.",
        "Yo no me creo por eso menos digno de estimación, pues muero inocente. No es el oprobio para mí, sino para los que me condenan.",
        "Preferiré morir antes que mendigar servilmente que se me otorgue la prolongación de una vida cien veces peor que la muerte.",
        "Estoy seguro que el tiempo pasado y los siglos venideros atestiguarán que no he hecho mal a nadie, que a nadie he pervertido, sino que he sido benéfico con mis discípulos, enseñándoles de buen grado lo bueno que he podido."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/La_Apolog%C3%ADa_de_S%C3%B3crates"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=La_Apolog%C3%ADa_de_S%C3%B3crates"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=La_Apolog%C3%ADa_de_S%C3%B3crates"}],
      fuente: {"texto": "Edición de Madrid, 1889 (Imprenta de Iniesta, Biblioteca Andaluza), traducción de Antonio González Garbín, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/La_Apolog%C3%ADa_de_S%C3%B3crates"},
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/apologia-de-socrates-0"},
      parecidos: ["acosta-historia-natural-y-moral-de-las-indias", "lope-de-vega-arte-nuevo-de-hacer-comedias", "swift-una-modesta-proposicion"]
    },
    {
      id: "dante-la-divina-comedia",
      titulo: "La Divina Comedia",
      autor: "Dante Alighieri (trad. Manuel Aranda y Sanjuán)",
      anio: "c. 1320",
      idioma: "es",
      categoria: "poesia",
      recomendado: false,
      resumen: {"es": "Poema de Dante en tres partes (Infierno, Purgatorio y Paraíso) que relata un viaje por el más allá. El poeta se encuentra perdido en una selva oscura y recorre, con Virgilio y luego con Beatriz como guías, los reinos del castigo, de la purificación y de la gloria. En el camino conversa con personajes de la historia antigua y de la Florencia de su tiempo. Reúne teología, política, amor y poesía en una de las grandes obras de la literatura europea. Esta edición ofrece la traducción en prosa de Manuel Aranda y Sanjuán, con una introducción de Francesco De Sanctis."},
      porque: {"es":"Para quien siente que va a mitad de camino y no sabe bien hacia dónde. Dante convierte esa perplejidad en un viaje con guías, y la prosa de esta traducción permite seguir la historia sin la dificultad del verso. Conviene leerlo de a pocos cantos, con calma, y volver a él en distintas etapas de la vida.","en":"For anyone who feels halfway through life and unsure where the road leads. Dante turns that bewilderment into a journey with guides, and the prose of this translation lets you follow the story without the difficulty of verse. It is best read a few cantos at a time, unhurriedly, and taken up again at different stages of life."},
      imagen: {"src": "img/portadas/dante-la-divina-comedia.jpg", "credito": {"es": "Domenico di Michelino, «Dante y la Divina Comedia», 1465", "en": "Domenico di Michelino, «Dante and the Divine Comedy», 1465"}, "url": "https://commons.wikimedia.org/wiki/File:Domenico_di_Michelino_Dante_Duomo_Florence_duomofirenze.it.jpg"},
      citas: [
        "A la mitad del viaje de nuestra vida me encontré en una selva obscura, por haberme apartado del camino recto.",
        "¡Oh vosotros los que entráis, abandonad toda esperanza!",
        "No hay mayor dolor que acordarse del tiempo feliz en la miseria",
        "Pensad en vuestro origen; vosotros no habéis nacido para vivir como brutos, sino para alcanzar la virtud y la ciencia.",
        "Pero ya eran movidos mi deseo y mi voluntad, como rueda cuyas partes giran todas igualmente, por el Amor que mueve el Sol y las demás estrellas."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/57303.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/57303"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 57303: edición de la Universidad Nacional de México, 1921 (dominio público)", "url": "https://www.gutenberg.org/ebooks/57303"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-divina-comedia"},
      parecidos: ["juan-de-mena-laberinto-de-fortuna", "ariosto-orlando-furioso", "ercilla-la-araucana"]
    },
    {
      id: "juan-de-mena-laberinto-de-fortuna",
      titulo: "Laberinto de Fortuna",
      autor: "Juan de Mena",
      anio: "1444",
      idioma: "es",
      categoria: "poesia",
      recomendado: false,
      resumen: {"es": "Poema alegórico de Juan de Mena, escrito en el siglo XV y dedicado al rey Juan II de Castilla. En trescientas coplas, el poeta es llevado ante la rueda de la Fortuna y contempla el destino de personajes de la historia y de la Castilla de su tiempo. El recorrido ofrece una reflexión sobre el poder, la suerte y las virtudes y vicios de los hombres. Es una de las obras mayores de la poesía castellana del siglo XV."},
      porque: {"es":"Para quien quiere conocer la poesía castellana anterior al Siglo de Oro y no le asusta un desafío. Es un recorrido por la casa de la Fortuna, con los círculos de los planetas y figuras del pasado y del presente que sirven de ejemplo o de advertencia, escrito para aconsejar a un rey y a sus caballeros. Pide paciencia con una lengua llena de latinismos; ayuda una edición con notas y leerlo copla por copla, atento a cómo la suerte reparte sus golpes entre grandes y pequeños.","en":"For readers who want to know Castilian poetry before the Golden Age and do not mind a challenge. It is a tour through the house of Fortune, with the circles of the planets and figures from past and present who serve as examples or warnings, written to advise a king and his knights. It asks for patience with a language full of Latinisms; an annotated edition helps, and so does reading it stanza by stanza, watching how luck hands out its blows to great and small alike."},
      imagen: {"src": "img/portadas/juan-de-mena-laberinto-de-fortuna.jpg", "credito": {"es": "Edward Burne-Jones, «La rueda de la Fortuna»", "en": "Edward Burne-Jones, «The Wheel of Fortune»"}, "url": "https://commons.wikimedia.org/wiki/File:Edward_Burne-Jones_-_The_Wheel_of_Fortune.jpg"},
      citas: [
        "Tus casos falaçes, Fortuna, cantamos, / estados de gentes que giras e trocas, / tus grandes discordias, tus firmezas pocas, / y los que en tu rueda quexosos fallamos",
        "¡O vida segura la mansa pobreza, / dádiva santa desagradesçida! / Rica se llama, non pobre, la vida / del que se contenta bevir sin riqueza;",
        "e como los rayos las torres mayores / fieren enante que no en las baxuras, / así dan los fados sus desaventuras / más a los grandes que a los menores."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Laberinto_de_fortuna"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Laberinto_de_fortuna"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Laberinto_de_fortuna"}],
      fuente: {"texto": "Texto transcrito en es.wikisource.org, marcado como dominio público (la página no identifica la edición, sin notas ni estudio modernos)", "url": "https://es.wikisource.org/wiki/Laberinto_de_fortuna"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/laberinto-de-fortuna-0"},
      parecidos: ["ariosto-orlando-furioso", "dante-la-divina-comedia", "ercilla-la-araucana"]
    },
    {
      id: "ariosto-orlando-furioso",
      titulo: "Orlando furioso",
      autor: "Ludovico Ariosto (trad. Manuel Aranda y Sanjuán)",
      anio: "1516",
      idioma: "es",
      categoria: "poesia",
      recomendado: false,
      resumen: {"es": "Poema caballeresco de Ariosto que continúa la historia de Orlando enamorado, en tiempos de las guerras de Carlomagno contra los moros. Mezcla duelos, magia, viajes fantásticos y amores, entre ellos el de Orlando por la bella Angélica, que acaba por hacerle perder la razón. Con humor y fantasía, el poeta enlaza decenas de episodios en un mismo gran tapiz. La traducción de Manuel Aranda y Sanjuán, en prosa y anotada, se publicó en Barcelona en dos tomos."},
      porque: {"es":"Para quien busca una lectura de pura aventura y buen humor, sin pretensión de lección. Sirve de entrada a la épica caballeresca, porque la prosa de esta traducción corre sin trabas y se puede leer por episodios sueltos. Deja ver, de paso, cómo la pasión puede nublar hasta al más sensato.","en":"For readers who want pure adventure and good humour, with no lesson attached. It is a friendly way into chivalric epic, since the prose of this translation flows easily and can be read in separate episodes. It also shows, almost in passing, how passion can cloud the judgement of even the most sensible man."},
      imagen: {"src": "img/portadas/ariosto-orlando-furioso.jpg", "credito": {"es": "Gustave Doré, ilustración para «Orlando furioso», 1879", "en": "Gustave Doré, illustration for “Orlando Furioso”, 1879"}, "url": "https://commons.wikimedia.org/wiki/File:Orlando_Furioso_hippogriff_battle.png"},
      citas: [
        "Canto la galantería, las damas, los caballeros, las armas, los amores y las arriesgadas empresas del tiempo en que los moros atravesaron el mar de África",
        "¡Oh extraordinaria bondad de los caballeros antiguos! Ambos eran rivales, de diferentes creencias",
        "A unos se la había hecho perder el amor; a otros el deseo de honores; a otros el afán de atesorar riquezas, que les obligaba a cruzar la vasta extensión de los mares"
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg, tomo I", "url": "https://www.gutenberg.org/ebooks/46201.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg, tomo I", "url": "https://www.gutenberg.org/ebooks/46201"}, {"formato": "epub", "texto": "Project Gutenberg, tomo II", "url": "https://www.gutenberg.org/ebooks/49063.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg, tomo II", "url": "https://www.gutenberg.org/ebooks/49063"}],
      fuente: {"texto": "Project Gutenberg, libros n.º 46201 y 49063: Barcelona, Empresa Editorial La Ilustración, colección «Los grandes poemas» (el tomo II lleva fecha de 1872) (dominio público)", "url": "https://www.gutenberg.org/ebooks/46201"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/orlando-furioso"},
      parecidos: ["juan-de-mena-laberinto-de-fortuna", "ercilla-la-araucana", "cervantes-viaje-al-parnaso"]
    },
    {
      id: "teresa-de-jesus-libro-de-la-vida",
      titulo: "Libro de la Vida",
      autor: "Santa Teresa de Jesús",
      anio: "1565",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "Relato autobiográfico que Teresa de Jesús escribió por encargo de sus confesores. Cuenta su infancia, su entrada en el Carmelo, sus años de enfermedad y los altibajos de su vida de oración, y describe con sencillez los grados de la oración mental. También recuerda el nacimiento de su primer convento reformado y el trato con quienes la acompañaron. Está escrito en un castellano llano y directo, lleno de comparaciones tomadas de la vida diaria. Se ofrece en la edición de Espasa-Calpe de 1927."},
      porque: {"es":"Para quien reza poco porque no sabe qué decirle a Dios: Teresa enseña a tratarlo como a un amigo, sin fórmulas. Cuenta sus propias caídas y sus años de aridez sin disimular, lo que consuela a quien se cree el único que tropieza. Se lee de a un capítulo y deja ganas de volver a la oración.","en":"For anyone who prays little because they do not know what to say to God: Teresa teaches how to treat Him as a friend, without formulas. She tells of her own failings and her years of dryness without hiding them, which consoles anyone who thinks they are the only one who stumbles. It reads a chapter at a time and leaves a wish to return to prayer."},
      imagen: {"src": "img/portadas/teresa-de-jesus-libro-de-la-vida.jpg", "credito": {"es": "François Gérard, «Santa Teresa», 1827", "en": "François Gérard, “Saint Teresa”, 1827"}, "url": "https://commons.wikimedia.org/wiki/File:Teresa_of_Ávila.jpg"},
      citas: [
        "No es otra cosa oración mental, a mi parecer, sino tratar de amistad, estando muchas veces tratando a solas con quien sabemos nos ama.",
        "No está el amor de Dios en tener lágrimas, ni estos gustos y ternura, que por la mayor parte los deseamos y consolámonos con ellos, sino en servir con justicia y fortaleza de ánimo y humildad.",
        "Padecer quiero, Señor, pues vos padecistes; cúmplase en mí de todas maneras vuestra voluntad.",
        "Fiad en su bondad, que nunca faltó a sus amigos."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Su_vida_(Santa_Teresa_de_Jes%C3%BAs)"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Su_vida_%28Santa_Teresa_de_Jes%C3%BAs%29"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Su_vida_%28Santa_Teresa_de_Jes%C3%BAs%29"}],
      fuente: {"texto": "Edición de Madrid, 1927 (Espasa-Calpe, Colección Universal), transcrita en es.wikisource.org con ortografía de la época (transcripción pendiente de revisar) (dominio público)", "url": "https://es.wikisource.org/wiki/Su_vida_(Santa_Teresa_de_Jes%C3%BAs)"},
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/libro-de-la-vida"},
      parecidos: ["fray-luis-de-leon-de-los-nombres-de-cristo", "teresa-camino-de-perfeccion"]
    },
    {
      id: "cervantes-el-trato-de-argel",
      titulo: "El trato de Argel",
      autor: "Miguel de Cervantes",
      anio: "1580",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia de Cervantes en cuatro jornadas, inspirada en los años en que estuvo cautivo en Argel. Muestra la vida de los cristianos esclavos, con sus penas, su fe y sus amores, junto a personajes alegóricos como la Ocasión y la Necesidad. Entre los personajes figura un soldado llamado Saavedra, que recuerda al propio autor. Es una de las primeras obras teatrales de Cervantes. Se ofrece en la edición de Calpe de 1922, con notas."},
      porque: {"es":"Es la ocasión de leer a Cervantes antes de la fama, hablando de lo que vivió en carne propia. Ayuda a quien conoce solo el Quijote a ver de dónde sale su mirada compasiva, y recuerda lo que significaron la fe y la esperanza para un hombre encerrado.","en":"A chance to read Cervantes before his fame, writing about what he lived through himself. It helps anyone who knows only his famous novel see where his compassionate eye comes from, and it recalls what faith and hope meant to a man held in captivity."},
      imagen: {"src": "img/portadas/cervantes-el-trato-de-argel.jpg", "credito": {"es": "Georg Braun y Franz Hogenberg, «Vista de Argel», c. 1575", "en": "Georg Braun and Franz Hogenberg, “View of Algiers”, c. 1575"}, "url": "https://commons.wikimedia.org/wiki/File:Braun_Hogenberg_Algiers.tif"},
      citas: [
        "¡Oh purgatorio en la vida, infierno puesto en el mundo, mal que no tiene segundo, estrecho do no hay salida!",
        "Yo moriré, por lo que al alma toca, antes que hacer lo que mi ama quiere; firme he de estar cual bien fundada roca que en torno el viento, el mar combate y hiere. Que sea mi vida mucha, o que sea poca, importa poco; sólo el que bien muere puede decir que tiene larga vida, y el que mal, una muerte sin medida.",
        "A la triste fortuna alegre cara debe mostrar el pecho generoso: que a cualquier mal buen ánimo repara."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_trato_de_Argel_(1922)"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El_trato_de_Argel_%281922%29"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El_trato_de_Argel_%281922%29"}],
      fuente: {"texto": "Edición de Madrid, 1922 (Calpe, Colección Universal, «Comedias»), transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/El_trato_de_Argel_(1922)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-trato-de-argel"},
      parecidos: ["cervantes-don-quijote", "cervantes-novelas-ejemplares", "cervantes-viaje-al-parnaso"]
    },
    {
      id: "fray-luis-de-leon-de-los-nombres-de-cristo",
      titulo: "De los nombres de Cristo",
      autor: "Fray Luis de León",
      anio: "1583",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "Obra en prosa, dividida en tres libros, que comenta los nombres con que la Sagrada Escritura designa a Cristo: Pimpollo, Faces de Dios, Camino, Pastor, Monte, Rey de Dios, Esposo, Hijo de Dios, Cordero, Jesús, entre otros. Está escrita como una conversación entre tres amigos que pasan unos días en una huerta junto al Tormes. Fray Luis de León une textos bíblicos, tradición y reflexión propia en un castellano muy cuidado. Es una de las grandes obras de la prosa del siglo XVI y de la lectura espiritual en español."},
      porque: {"es":"Para quien disfruta de la buena prosa y quiere conocer mejor a Cristo desde la Escritura. En la tradición bíblica el nombre dice quién es la persona, y cada nombre de Cristo (Pastor, Camino, Príncipe de paz, Cordero) abre una meditación. Tres amigos conversan en una huerta junto al Tormes, con mucha Biblia y algo de humor. Pide atención: te rinde más leyendo un nombre por vez.","en":"For anyone who enjoys fine prose and wants to know Christ better through Scripture. In the biblical tradition a name says who the person is, and each name of Christ (Shepherd, Way, Prince of Peace, Lamb) opens a meditation. Three friends talk in an orchard by the Tormes, with plenty of Scripture and some humor. It asks for attention: you get more from it reading one name at a time."},
      imagen: {"src": "img/portadas/fray-luis-de-leon-de-los-nombres-de-cristo.jpg", "credito": {"es": "El Greco, «El Salvador», c. 1610-1614", "en": "El Greco, “Christ as Saviour”, c. 1610-1614"}, "url": "https://commons.wikimedia.org/wiki/File:El_Greco_-_Christ_as_Saviour_-_Google_Art_Project.jpg"},
      citas: [
        "Aquel amor es verdaderamente grande y de subidos quilates, que vence grandes dificultades. Aquél ama de veras que rompe por todo, que ningún estorbo le puede hacer que no ame.",
        "Cristo es el camino del cielo, porque, si no es poniendo las pisadas en él y siguiendo su huella, ninguno va al cielo.",
        "Entre las propiedades del buen Pastor, pone Cristo en el Evangelio que llama por su nombre a cada una de sus ovejas; que es decir que conoce lo particular de cada una de ellas, y la rige y llama al bien en la forma particular que más le conviene, no a todas por una forma, sino a cada cual por la suya.",
        "Porque si la paz es carecer de mal que aflige y de deseo que atormenta, y gozar de reposado sosiego, solo Él hace exentas las almas del temer, y las enriquece por tal manera, que no les queda cosa que poder desear."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/De_los_nombres_de_Cristo"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=De_los_nombres_de_Cristo"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=De_los_nombres_de_Cristo"}],
      fuente: {"texto": "Texto en tres tomos transcrito en es.wikisource.org con ortografía modernizada; la página no identifica la edición (dominio público)", "url": "https://es.wikisource.org/wiki/De_los_nombres_de_Cristo"},
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/de-los-nombres-de-cristo"},
      parecidos: ["teresa-de-jesus-libro-de-la-vida"]
    },
    {
      id: "lope-de-vega-las-ferias-de-madrid",
      titulo: "Las ferias de Madrid",
      autor: "Lope de Vega",
      anio: "1587",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia de enredos de Lope de Vega ambientada en el bullicio de las ferias de Madrid, con sus buhoneros, caballeros y damas en torno a las tiendas de la calle. Entre compras, galanteos y rondas de noche se cruzan los pretendientes de Violante y las intrigas de su amiga Eufrasia, mientras un ladrón y un alguacil añaden movimiento a la escena. La obra retrata con humor y colorido la vida urbana de la corte, con su habla popular y sus tipos callejeros."},
      porque: {"es":"Una comedia ligera para quien quiere conocer el Madrid vivo del Siglo de Oro, con su ruido, sus tiendas y sus galanteos. No pide nada al lector, solo ganas de reírse un rato del amor y del ingenio con que se enredan los personajes.","en":"A light comedy for anyone who wants to meet the lively Madrid of the Golden Age, with its noise, its shops and its courtships. It asks nothing of the reader except a willingness to smile for a while at love and at the wit of its tangled characters."},
      imagen: {"src": "img/portadas/lope-de-vega-las-ferias-de-madrid.jpg", "credito": {"es": "Juan de la Corte, «La Plaza Mayor de Madrid», siglo XVII", "en": "Juan de la Corte, “The Plaza Mayor of Madrid”, 17th century"}, "url": "https://commons.wikimedia.org/wiki/File:Corte-plaza_mayor.jpg"},
      citas: [
        "¡Callad, hombre sin razón; / que no hay puerta al corazón. / Todo está de guardas lleno! / Dadme que la mujer quiera, / que el guardarla es imposible.",
        "Tanto me quema el amor / como me hiela el temor.",
        "Sabed que es la fragua el dar / donde se apura el amor."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Las_ferias_de_Madrid"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Las_ferias_de_Madrid"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Las_ferias_de_Madrid"}],
      fuente: {"texto": "Texto transcrito en es.wikisource.org con ortografía modernizada; la página no identifica la edición (dominio público)", "url": "https://es.wikisource.org/wiki/Las_ferias_de_Madrid"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/las-ferias-de-madrid"},
      parecidos: ["lope-de-vega-amor-pleito-y-desafio", "lope-de-vega-arte-nuevo-de-hacer-comedias", "lope-de-vega-ay-verdades-que-en-amor"]
    },
    {
      id: "acosta-historia-natural-y-moral-de-las-indias",
      titulo: "Historia natural y moral de las Indias",
      autor: "José de Acosta",
      anio: "1590",
      idioma: "es",
      categoria: "ensayo",
      recomendado: false,
      resumen: {"es": "Obra del jesuita José de Acosta, que vivió años en el Perú, sobre la naturaleza y los pueblos del Nuevo Mundo. Los primeros libros tratan del cielo, el clima, los metales, las plantas y los animales de las Indias, y los demás de la historia, los ritos, el gobierno y las guerras de los indios. Acosta busca explicar las causas de lo que allá parece extraño, y por eso mezcla observación, filosofía natural y relato histórico. Se ofrece en dos tomos, en la reimpresión fiel de la primera edición castellana (Sevilla, 1590)."},
      porque: {"es":"Para quien se interesa por cómo se miró América por primera vez y por cómo un hombre de su tiempo intentaba explicar lo desconocido con razones. Sirve al lector de historia, a quien conoce o quiere conocer el Perú, y a quien disfruta de la curiosidad bien conducida. Se puede leer por libros sueltos, según el tema.","en":"For readers interested in how the Americas were first looked at, and in how a man of his time tried to explain the unknown with reasons. It suits lovers of history, anyone who knows or wants to know Peru, and those who enjoy well-guided curiosity. It can be read book by book, following whichever subject draws you."},
      imagen: {"src": "img/portadas/acosta-historia-natural-y-moral-de-las-indias.jpg", "credito": {"es": "Diego Gutiérrez, «Americae sive quartae orbis partis nova et exactissima descriptio», 1562", "en": "Diego Gutiérrez, «Americae sive quartae orbis partis nova et exactissima descriptio», 1562"}, "url": "https://commons.wikimedia.org/wiki/File:1562_Americ%C3%A6_Guti%C3%A9rrez.JPG"},
      citas: [
        "Así que aunque el mundo nuevo ya no es nuevo, sino viejo, según hay mucho dicho, y escrito de él, todavía me parece que en alguna manera se podrá tener esta Historia por nueva",
        "No se ha de ofender nadie, ni tener en menos los Santos Doctores de la Iglesia, si en algún punto de Filosofía y ciencias naturales sienten diferentemente de lo que está más recibido y aprobado por buena Filosofía; pues todo su estudio fue conocer, y servir y predicar al Criador, y en esto tuvieron grande excelencia.",
        "Harto más ciertamente son de reprehender los sabios de este siglo, y Filósofos vanos, que conociendo y alcanzando el ser y orden de estas criaturas, el curso y movimiento de los Cielos, no llegaron los desventurados a conocer al Criador y Hacedor de todo esto"
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg, tomo I", "url": "https://www.gutenberg.org/ebooks/70219.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg, tomo I", "url": "https://www.gutenberg.org/ebooks/70219"}, {"formato": "epub", "texto": "Project Gutenberg, tomo II", "url": "https://www.gutenberg.org/ebooks/50430.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg, tomo II", "url": "https://www.gutenberg.org/ebooks/50430"}],
      fuente: {"texto": "Project Gutenberg, libros n.º 70219 y 50430: reimpresión fiel de la edición de Sevilla, 1590 (Madrid: Ramón Anglés, 1894) (dominio público)", "url": "https://www.gutenberg.org/ebooks/70219"},
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/historia-natural-y-moral-de-las-indias"},
      parecidos: ["lope-de-vega-arte-nuevo-de-hacer-comedias", "swift-una-modesta-proposicion", "moratin-la-derrota-de-los-pedantes"]
    },
    {
      id: "ercilla-la-araucana",
      titulo: "La Araucana",
      autor: "Alonso de Ercilla",
      anio: "1590",
      idioma: "es",
      categoria: "poesia",
      recomendado: false,
      resumen: {"es": "Poema épico de Alonso de Ercilla que narra la guerra de los españoles contra los araucanos en Chile, en la que el propio autor participó como soldado. En treinta y siete cantos reunidos en tres partes describe el país de Arauco, sus costumbres y las campañas de ambos bandos, con una notable admiración por el valor de los araucanos. Es la primera gran obra épica sobre América y un texto fundacional de la literatura chilena. Incluye los privilegios y la tasa, el prólogo y la dedicatoria al rey de la edición antigua."},
      porque: {"es":"Para quien es de Chile o se interesa por su historia y quiere leer cómo se contó por primera vez la tierra de Arauco, y por alguien que estuvo allí. Ayuda a entender de dónde viene parte de nuestra tradición literaria. Los cantos se leen por tandas, y la admiración del autor por el adversario sorprende todavía.","en":"For readers from Chile, or interested in its history, who want to see how the land of Arauco was first told, and by someone who was there. It helps explain where part of Chile's literary tradition comes from. The cantos can be read in batches, and the author's admiration for his adversary is still surprising."},
      imagen: {"src": "img/portadas/ercilla-la-araucana.jpg", "credito": {"es": "Raymond Monvoisin, «Caupolicán prisionero y Fresia», 1859", "en": "Raymond Monvoisin, “Caupolicán Captive and Fresia”, 1859"}, "url": "https://commons.wikimedia.org/wiki/File:Caupolicán_prisionero_y_Fresia_por_Monvoisin_(cropped).jpg"},
      citas: [
        "No las damas, amor, no gentilezas / de caballeros canto enamorados, / ni las muestras, regalos y ternezas / de amorosos afectos y cuidados",
        "Chile, fértil provincia y señalada / en la región antártica famosa, / de remotas naciones respetada / por fuerte, principal y poderosa; / la gente que produce es tan granada, / tan soberbia, gallarda y belicosa, / que no ha sido por rey jamás regida / ni a estranjero dominio sometida.",
        "¿Qué furor es el vuestro, ¡oh araucanos!, / que a perdición os lleva sin sentillo? / ¿Contra vuestras entrañas tenéis manos, / y no contra el tirano en resistillo?",
        "sin pasarles jamás por la memoria / que en siete pies de tierra al fin habían / de venir a caber sus hinchazones, / su gloria vana y vanas pretensiones."
      ],
      archivos: {"epub": "libros/ercilla-la-araucana.epub", "pdf": "libros/ercilla-la-araucana.pdf"},
      fuente: {"texto": "Las tres partes (Madrid, 1589-1590), según la transcripción de es.wikisource.org, corregida en sus repeticiones y omisiones con la edición de Madrid de 1827 (dominio público)", "url": "https://es.wikisource.org/wiki/La_araucana"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-araucana"},
      editorial: {"es": "Edición digital de Proyecto Fénix de las tres partes de La Araucana, con sus treinta y siete cantos y 2.634 octavas, el prólogo, la dedicatoria al rey y los privilegios; con ortografía y acentuación actualizadas sin cambiar ninguna palabra ni la métrica, y las repeticiones y omisiones de la transcripción de Wikisource corregidas. Preparada con ayuda de inteligencia artificial y revisada contra la fuente. Edición al cuidado de Tomás Alcalde.", "en": "Proyecto Fénix digital edition of the three parts of La Araucana, with its thirty-seven cantos and 2,634 octaves, the prologue, the dedication to the king and the royal privileges; spelling and accents updated without changing a single word or the meter, and the repetitions and omissions of the Wikisource transcription corrected. Prepared with the help of artificial intelligence and checked against the source. Edited by Tomás Alcalde."},
      parecidos: ["cervantes-viaje-al-parnaso", "lope-la-gatomaquia", "ariosto-orlando-furioso"]
    },
    {
      id: "shakespeare-la-comedia-de-las-equivocaciones",
      titulo: "La comedia de las equivocaciones",
      autor: "William Shakespeare (trad. José Arnaldo Márquez)",
      anio: "1592",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia de enredo ambientada en Éfeso, donde un mercader de Siracusa es detenido y obligado a contar su historia. Años atrás un naufragio separó a sus dos hijos gemelos, cada uno acompañado de un criado también gemelo, y ahora los cuatro coinciden en la misma ciudad. Las confusiones de identidad se multiplican entre esposas, amigos, deudores y criados, con golpes, malentendidos y escenas de gran enredo. La obra juega con el parecido, la familia perdida y el reencuentro."},
      porque: {"es":"Una de las obras más cortas de Shakespeare y una de las más fáciles de leer, buena para empezar con él. Su mérito es la maquinaria del enredo, que se sigue con una sonrisa, y bajo la risa late una pregunta seria: qué nos hace ser quienes somos.","en":"One of Shakespeare's shortest plays and among the easiest to read, a good place to start with him. Its pleasure lies in the machinery of the mix-ups, which you follow with a smile, and beneath the laughter runs a serious question: what makes us who we are."},
      imagen: {"src": "img/portadas/shakespeare-la-comedia-de-las-equivocaciones.jpg", "credito": {"es": "Henry J. Richter y Job Bauer, «The Two Dromios», 1883-1884", "en": "Henry J. Richter and Job Bauer, «The Two Dromios», 1883-1884"}, "url": "https://commons.wikimedia.org/wiki/File:(Comedy_of_errors)_The_two_dromios._Dromio_of_Ephesus._Methinks_you_are_my_glass_and_not_my_brother_-_Isee_by_you,_I_am_a_sweet-faced_youth._Comedy_of_Errors._Act_V_scene_1_-_estampe_-_Richter_pinxt_;_J._Bauer_Scupt_-_btv1b8437089t.jpg"},
      citas: [
        "Estoy en el mundo como una gota de agua que busca en el Océano otra gota; y no pudiendo encontrar allí su compañera, se pierde ella propia errante e inapercibida. Así yo, desgraciado, para encontrar una madre y un hermano, me pierdo a mí propio buscándolos.",
        "Hemos entrado en el mundo como dos hermanos: entremos aquí mano en mano y no uno delante del otro.",
        "te sería tan fácil dejar caer una gota de agua en el Océano y recogerla en seguida sin mezcla, sin adición, ni disminución alguna, como separarte de mí sin arrastrarme contigo también."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg, volumen 4 (incluye Comedia de equivocaciones)", "url": "https://www.gutenberg.org/ebooks/59686.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg, volumen 4 (incluye Comedia de equivocaciones)", "url": "https://www.gutenberg.org/ebooks/59686"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 59686: Dramas de Guillermo Shakspeare, vol. 4, traducción de José Arnaldo Márquez (Barcelona, 1883) (dominio público)", "url": "https://www.gutenberg.org/ebooks/59686"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-comedia-de-las-equivocaciones"},
      parecidos: ["shakespeare-como-gusteis", "shakespeare-el-mercader-de-venecia", "shakespeare-enrique-iv"]
    },
    {
      id: "shakespeare-romeo-y-julieta",
      titulo: "Romeo y Julieta",
      autor: "William Shakespeare (trad. Marcelino Menéndez y Pelayo)",
      anio: "1595",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Tragedia ambientada en Verona, donde las familias Montesco y Capuleto mantienen un odio antiguo que ensangrienta las calles. Romeo, hijo de los primeros, conoce en una fiesta a Julieta, hija de los segundos, y ambos se enamoran y se casan en secreto con ayuda de fray Lorenzo. Las riñas entre las casas, un destierro y una serie de planes que salen mal van cerrando el camino a los jóvenes. La obra trata del amor, la violencia de los bandos y el precio de la precipitación."},
      porque: {"es":"Se cree conocida de oídas y, al leerla, resulta más dura y más humana de lo que se recuerda. Sirve a los jóvenes y a quienes ya no lo son: muestra cuánto cuestan la prisa, el rencor heredado y las decisiones tomadas sin consejo.","en":"Most people think they know it from hearsay, and reading it turns out to be harsher and more human than remembered. It serves the young and those who no longer are: it shows what haste, inherited grudges and decisions taken without counsel can cost."},
      imagen: {"src": "img/portadas/shakespeare-romeo-y-julieta.jpg", "credito": {"es": "Frank Bernard Dicksee, «Romeo y Julieta», 1884", "en": "Frank Bernard Dicksee, «Romeo and Juliet», 1884"}, "url": "https://commons.wikimedia.org/wiki/File:Frank_Bernard_Dicksee_-_Romeo_and_Juliet,_1884.jpg"},
      citas: [
        "¡Romeo, Romeo! ¿Por qué eres tú Romeo? ¿Por qué no reniegas del nombre de tu padre y de tu madre? Y si no tienes valor para tanto, ámame, y no me tendré por Capuleto.",
        "¿Y qué quiere decir Montesco? No es pie ni mano ni brazo, ni semblante ni pedazo alguno de la naturaleza humana. ¿Por qué no tomas otro nombre? La rosa no dejaría de ser rosa, y de esparcir su aroma, aunque se llamase de otro modo.",
        "Triste es la ausencia y tan dulce la despedida, que no sé cómo arrancarme de los hierros de esta ventana.",
        "Nada violento es duradero: ni el placer ni la pena: ellos mismos se consumen como el fuego y la pólvora al usarse. La excesiva dulcedumbre de la miel empalaga al labio. Ama, pues, con templanza."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg, volumen 1 (incluye Romeo y Julieta)", "url": "https://www.gutenberg.org/ebooks/53207.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg, volumen 1 (incluye Romeo y Julieta)", "url": "https://www.gutenberg.org/ebooks/53207"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 53207: Dramas de Guillermo Shakspeare, vol. 1, traducción de Marcelino Menéndez y Pelayo (Barcelona, 1881) (dominio público)", "url": "https://www.gutenberg.org/ebooks/53207"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/romeo-y-julieta"},
      parecidos: ["shakespeare-como-gusteis", "shakespeare-el-mercader-de-venecia", "shakespeare-enrique-iv"]
    },
    {
      id: "lope-el-remedio-en-su-desdicha",
      titulo: "El remedio en su desdicha",
      autor: "Lope de Vega",
      anio: "1596",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia de Lope de Vega basada en la historia del moro Abindarráez y la bella Jarifa, hija del alcaide de Cartama. Abindarráez, apresado en la frontera por el capitán cristiano Rodrigo de Narváez, obtiene permiso para visitar a su amada con la promesa de volver a su prisión. La obra recoge la cortesía entre enemigos, la palabra dada y el amor que supera la guerra. Se conoce también con el título «El remedio en la desdicha»."},
      porque: {"es":"Una buena lectura para quien busca un ideal de nobleza que no sea ingenuo. Presenta a enemigos que se respetan y a un hombre que cumple su palabra aunque le cueste caro, algo que hoy se agradece encontrar en una página, y más en una tan ágil.","en":"A good read for anyone seeking an ideal of nobility that is not naive. It presents enemies who respect one another and a man who keeps his word even at great cost, something one is glad to find on a page today, especially one this lively."},
      imagen: {"src": "img/portadas/lope-el-remedio-en-su-desdicha.jpg", "credito": {"es": "Ignacio Merino, «El último abencerraje», h. 1870", "en": "Ignacio Merino, «The Last Abencerraje», c. 1870"}, "url": "https://commons.wikimedia.org/wiki/File:El_%C3%BAltimo_abencerraje.jpg"},
      citas: [
        "Ámala, sirve y regala, / con celos no la des pena; / que no hay mujer que sea buena / si ve que piensan que es mala.",
        "Moro, la libertad que yo te he dado me obliga a tu defensa; y sabe el cielo que te he dado tres cosas en un día, que es de ellas cada cual la más preciosa: la libertad, la honra, y hoy la vida.",
        "Rendido estoy a tu nobleza, y veo que mi ignorancia fue mi propio engaño, aunque si amor a todos da disculpa, ¿por qué no la tendrán mi amor y celos?"
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El%20remedio%20en%20su%20desdicha"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El%20remedio%20en%20su%20desdicha"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El%20remedio%20en%20su%20desdicha"}],
      fuente: {"texto": "Transcripción de es.wikisource (dominio público)", "url": "https://es.wikisource.org/wiki/El_remedio_en_su_desdicha"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-remedio-en-la-desdicha"},
      parecidos: ["lope-de-vega-amor-pleito-y-desafio", "lope-de-vega-arte-nuevo-de-hacer-comedias", "lope-de-vega-ay-verdades-que-en-amor"]
    },
    {
      id: "shakespeare-enrique-iv",
      titulo: "Enrique IV",
      autor: "William Shakespeare (trad. Miguel Cané)",
      anio: "1597",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Drama histórico en dos partes sobre el reinado de Enrique IV de Inglaterra, amenazado por la rebelión de los Percy. Su hijo, el príncipe Hal, vive entre tabernas con el caballero Falstaff y sus compañeros, hasta que debe asumir sus responsabilidades frente al reino. La primera parte culmina en la batalla de Shrewsbury y la segunda, en los años finales del rey enfermo. Mezcla escenas de corte y de guerra con el humor de Falstaff, uno de los personajes más recordados del teatro inglés."},
      porque: {"es":"Para quien quiere ver cómo se hace un hombre responsable. El príncipe Hal pasa de la taberna al deber, y Falstaff, con todo su encanto, le sirve de espejo de lo que no conviene ser. Es teatro histórico, pero lo que cuenta es el crecimiento de una persona.","en":"For anyone who wants to watch a responsible man being made. The young prince passes from the tavern to duty, and Falstaff, with all his charm, serves as a mirror of what is better not to become. It is historical drama, but what it really tells is a person growing up."},
      imagen: {"src": "img/portadas/shakespeare-enrique-iv.jpg", "credito": {"es": "Eduard von Grützner, «Falstaff», 1906", "en": "Eduard von Grützner, «Falstaff», 1906"}, "url": "https://commons.wikimedia.org/wiki/File:Eduard_von_Gr%C3%BCtzner_-_Falstaff_(1906).jpg"},
      citas: [
        "¡Inquieta vive la cabeza que lleva una corona!",
        "Sueño, dulce sueño, suave nodriza de la naturaleza, ¿qué espanto te he causado, que no quieres ya cerrar mis párpados y empapar mis sentidos en el olvido?",
        "Quiero imitar al sol, que permite a las nubes ínfimas o impuras, que oculten al mundo su belleza, hasta que le plazca volver a su brillo soberano, reapareciendo al disipar las brumas sombrías y los vapores que parecían ahogarle, para ser más admirado.",
        "Si todo el año fuera fiesta, el placer sería tan fastidioso como el trabajo; pero viniendo aquellas rara vez, son más deseadas y se esperan como un acontecimiento.",
        "¿Puede el honor reponerme una pierna? No. ¿O un brazo? No. ¿O suprimir el dolor de una herida? No. ¿El honor no es diestro en cirugía? No. ¿Qué es el honor? Un soplo."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Enrique%20IV%20%28Can%C3%A9%20tr.%29"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Enrique%20IV%20%28Can%C3%A9%20tr.%29"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Enrique%20IV%20%28Can%C3%A9%20tr.%29"}],
      fuente: {"texto": "Traducción de Miguel Cané (Buenos Aires: La Cultura Argentina, 1918), transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Enrique_IV_(Cané_tr.)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/enrique-iv-0"},
      parecidos: ["shakespeare-como-gusteis", "shakespeare-el-mercader-de-venecia", "shakespeare-hamlet"]
    },
    {
      id: "shakespeare-el-mercader-de-venecia",
      titulo: "El mercader de Venecia",
      autor: "William Shakespeare (trad. Marcelino Menéndez y Pelayo)",
      anio: "1598",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Antonio, rico mercader veneciano, pide un préstamo al usurero Shylock para ayudar a su amigo Bassanio a cortejar a la heredera Porcia, y firma un pagaré con una condena singular si no paga a tiempo. Mientras sus naves tardan en volver, la hija de Shylock huye de su casa y Porcia debe resolver con ingenio una prueba dejada por su padre. La obra une comedia amorosa, juicio y reflexión sobre la deuda, la misericordia y el trato entre cristianos y judíos. Su escena del tribunal es de las más célebres de Shakespeare."},
      porque: {"es":"Una comedia incómoda que merece leerse con atención y sin prejuicios. Obliga a pensar en la justicia, la misericordia y el trato a quien es distinto, y deja al lector discutiendo consigo mismo, que es justamente lo que se espera de un clásico.","en":"An uncomfortable comedy that deserves careful reading without prejudice. It forces thought about justice, mercy and the treatment of those who are different, and leaves the reader arguing with himself, which is exactly what one hopes for from a classic."},
      imagen: {"src": "img/portadas/shakespeare-el-mercader-de-venecia.jpg", "credito": {"es": "Maurycy Gottlieb, «Shylock y Jessica», 1876", "en": "Maurycy Gottlieb, «Shylock and Jessica», 1876"}, "url": "https://commons.wikimedia.org/wiki/File:Maurycy_Gottlieb_-_Shylock_e_jessica.jpg"},
      citas: [
        "La clemencia no quiere fuerza: es como la plácida lluvia del cielo que cae sobre un campo y le fecunda: dos veces bendita porque consuela al que la da y al que la recibe.",
        "Hebreo, ya que pides no más que justicia, piensa que si solo justicia hubiera, no se salvaría ninguno de nosotros. Todos los días, en la oración, pedimos clemencia, pero la misma oración nos enseña a perdonar como deseamos que nos perdonen.",
        "¿Y el judío no tiene ojos, no tiene manos ni órganos ni alma, ni sentidos ni pasiones? ¿No se alimenta de los mismos manjares, no recibe las mismas heridas, no padece las mismas enfermedades y se cura con iguales medicinas, no tiene calor en verano y frío en invierno, lo mismo que el cristiano?",
        "No es oro todo lo que reluce: así dice el refrán antiguo: tú verás si con razón. ¡A cuántos ha engañado en la vida una vana exterioridad!"
      ],
      archivos: {"epub": "libros/shakespeare-el-mercader-de-venecia.epub", "pdf": "libros/shakespeare-el-mercader-de-venecia.pdf"},
      fuente: {"texto": "Traducción de Marcelino Menéndez y Pelayo (Dramas de Guillermo Shakspeare, tomo 1, Barcelona, 1881), según Project Gutenberg, libro n.º 53207 (dominio público)", "url": "https://www.gutenberg.org/ebooks/53207"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-mercader-de-venecia"},
      editorial: {"es": "Edición digital de Proyecto Fénix de El mercader de Venecia en la traducción de Menéndez y Pelayo, con la lista de personajes, los cinco actos y sus 20 escenas; con ortografía y acentuación actualizadas sin cambiar ninguna palabra del traductor, y los nombres de los hablantes completos. Se omiten los grabados de la edición de 1881. Preparada con ayuda de inteligencia artificial y revisada contra la fuente. Edición al cuidado de Tomás Alcalde.", "en": "Proyecto Fénix digital edition of The Merchant of Venice in the Spanish translation of Menéndez y Pelayo, with the list of characters, the five acts and their 20 scenes; spelling and accents updated without changing any of the translator's words, and the speakers' names written out in full. The engravings of the 1881 edition are omitted. Prepared with the help of artificial intelligence and checked against the source. Edited by Tomás Alcalde."},
      parecidos: ["shakespeare-como-gusteis", "shakespeare-enrique-iv", "shakespeare-hamlet"]
    },
    {
      id: "shakespeare-las-alegres-comadres-de-windsor",
      titulo: "Las alegres comadres de Windsor",
      autor: "William Shakespeare (trad. José Arnaldo Márquez)",
      anio: "1598",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia sobre sir John Falstaff, caballero pobre y presumido que decide cortejar a dos vecinas acomodadas de Windsor para sacarles dinero. Las señoras Ford y Page se enteran de la treta y se unen para burlarlo con una serie de trampas. Entretanto, el señor Ford, celoso, se disfraza para vigilar a su esposa, y los pretendientes de la joven Ana Page buscan su mano. Es una comedia de costumbres de una villa inglesa, de ritmo vivo y mucho humor."},
      porque: {"es":"Es la comedia más doméstica de Shakespeare y la más sencilla de disfrutar. Sirve para reírse de la vanidad y de los celos, propios y ajenos, y para comprobar que el ingenio de dos mujeres puede más que la presunción de un caballero muy seguro de sí.","en":"The most down-to-earth of Shakespeare's comedies and the easiest to enjoy. It is good for laughing at vanity and jealousy, our own and other people's, and for seeing that the wit of two women outweighs the conceit of a knight very sure of himself."},
      imagen: {"src": "img/portadas/shakespeare-las-alegres-comadres-de-windsor.jpg", "credito": {"es": "John S. Clifton, «Buck Washing on Datchet Mead», 1849", "en": "John S. Clifton, «Buck Washing on Datchet Mead», 1849"}, "url": "https://commons.wikimedia.org/wiki/File:John_S._Clifton_-_Buck_Washing_on_Datchet_Mead_from_%27The_Merry_Wives_of_Windsor,%27_III,_v_-_Google_Art_Project.jpg"},
      citas: [
        "Haré del mundo una ostra y la abriré con mi espada.",
        "No hay pecado en burlarse de tales libertinos y de su corrupción.",
        "Principio a comprender que me han hecho hacer el papel de asno."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg, volumen 4 (incluye Las alegres comadres de Windsor)", "url": "https://www.gutenberg.org/ebooks/59686.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg, volumen 4 (incluye Las alegres comadres de Windsor)", "url": "https://www.gutenberg.org/ebooks/59686"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 59686: Dramas de Guillermo Shakspeare, vol. 4, traducción de José Arnaldo Márquez (Barcelona, 1883) (dominio público)", "url": "https://www.gutenberg.org/ebooks/59686"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/las-alegres-comadres-de-windsor"},
      parecidos: ["shakespeare-como-gusteis", "shakespeare-el-mercader-de-venecia", "shakespeare-enrique-iv"]
    },
    {
      id: "shakespeare-como-gusteis",
      titulo: "Como gustéis",
      autor: "William Shakespeare (trad. José Arnaldo Márquez)",
      anio: "1599",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia pastoril en la que un duque desterrado vive con sus fieles en el bosque de Arden, mientras su hermano usurpador gobierna la corte. Rosalinda, hija del duque, huye también al bosque con su prima Celia y disfrazada de joven, y allí encuentra a Orlando, que la ama sin reconocerla. Entre enredos amorosos, bufones y reflexiones sobre la vida, la obra contrapone la corte y la naturaleza. De ella procede el célebre pasaje en que el mundo se compara con un escenario."},
      porque: {"es":"Una obra para leer con calma cuando se necesita aire. El bosque de Arden ofrece un descanso de la ambición y del bullicio, y entre bromas deja ideas sobre el amor, la vida sencilla y el papel que cada uno representa ante los demás.","en":"A play to read slowly when you need some air. The forest it describes offers a rest from ambition and bustle, and between the jokes it leaves ideas about love, simple living and the part each of us plays before others."},
      imagen: {"src": "img/portadas/shakespeare-como-gusteis.jpg", "credito": {"es": "James Archer, «Rosalind and Celia»", "en": "James Archer, «Rosalind and Celia»"}, "url": "https://commons.wikimedia.org/wiki/File:Rosalind_and_Celia_James_Archer_(1823%E2%80%931904)_Royal_Scottish_Academy_of_Art_%26_Architecture.jpg"},
      citas: [
        "Todo el mundo es un escenario, y todos, hombres y mujeres, son meros actores. Todos tienen sus entradas y salidas, y cada hombre en su vida representa muchos papeles, siendo los actos siete edades.",
        "Dulces son los frutos de la adversidad que, semejante al feo y venenoso sapo, lleva en la cabeza una preciosa joya.",
        "Esta nuestra vida retirada del bullicio público, descubre idiomas en los árboles, libros en los arroyos, sermones en las piedras, y el bien en todas las cosas.",
        "El necio se cree discreto y el discreto se tiene a sí propio en concepto de necio."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg, volumen 4 (incluye Como gustéis)", "url": "https://www.gutenberg.org/ebooks/59686.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg, volumen 4 (incluye Como gustéis)", "url": "https://www.gutenberg.org/ebooks/59686"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 59686: Dramas de Guillermo Shakspeare, vol. 4, traducción de José Arnaldo Márquez (Barcelona, 1883) (dominio público)", "url": "https://www.gutenberg.org/ebooks/59686"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/como-gusteis"},
      parecidos: ["shakespeare-el-mercader-de-venecia", "shakespeare-enrique-iv", "shakespeare-hamlet"]
    },
    {
      id: "ruiz-de-alarcon-las-paredes-oyen",
      titulo: "Las paredes oyen",
      autor: "Juan Ruiz de Alarcón",
      anio: "1600",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia de enredo madrileña del dramaturgo novohispano Juan Ruiz de Alarcón. Don Mendo, galán presumido y murmurador, corteja a la viuda doña Ana y a su prima doña Lucrecia, y habla mal de ambas. Sus palabras son oídas por quienes no debían, y las damas, los criados y sus rivales se las devuelven en una cadena de equívocos. La obra trata de la maledicencia y de la lealtad entre amigos, y se tiene por una de las mejores comedias del Siglo de Oro."},
      porque: {"es":"Sirve a quien quiere conocer a un dramaturgo menos nombrado que Lope o Calderón, pero de gran finura. Tiene una moraleja que no ha envejecido: el que habla mal de los demás termina pagándolo, y se lee con la sonrisa de quien ya vio algo parecido.","en":"Useful for anyone who wants to meet a playwright less often named than his famous contemporaries, yet very fine. Its moral has not aged: whoever speaks ill of others ends up paying for it, and it reads with the smile of someone who has seen the like before."},
      imagen: {"src": "img/portadas/ruiz-de-alarcon-las-paredes-oyen.jpg", "credito": {"es": "Taller de Diego Velázquez, «La fuente de los Tritones en el jardín de la Isla de Aranjuez», 1657", "en": "Workshop of Diego Velázquez, «The Fountain of the Tritons in the Garden of the Island, Aranjuez», 1657"}, "url": "https://commons.wikimedia.org/wiki/File:Velazquez-talller-fuente_tritones.jpg"},
      citas: [
        "¿Hablas tú tan mal de mí sin que contigo te enojes, y enójaste con quien pudo contarme tus sinrazones? Quien te daña es la verdad de las culpas que te ponen; si pecaste, y yo lo supe, ¿qué importa saber de dónde?",
        "Pienso que es exceptuado murmurar del que murmura; dicen que el que hurta al ladrón gana perdones.",
        "Y pues las sé, bien te puedes despedir de mis favores, y a toda ley hablar bien, porque las paredes oyen."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/77445.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/77445"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 77445: edición de Editora Internacional, Buenos Aires, 1924, con ortografía modernizada por el transcriptor (dominio público)", "url": "https://www.gutenberg.org/ebooks/77445"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/las-paredes-oyen"},
      parecidos: ["shakespeare-como-gusteis", "shakespeare-el-mercader-de-venecia", "shakespeare-hamlet"]
    },
    {
      id: "shakespeare-hamlet",
      titulo: "Hamlet",
      autor: "William Shakespeare (trad. Leandro Fernández de Moratín)",
      anio: "1602",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Tragedia del príncipe de Dinamarca, a quien el espectro de su padre revela que fue asesinado por su propio hermano, hoy rey y esposo de la reina viuda. Hamlet duda entre vengar el crimen y asegurarse de la verdad, finge locura y prepara una representación teatral para poner a prueba al rey. Alrededor suyo se mueven Ofelia, Polonio, Laertes y los cortesanos, entre espionajes y traiciones. La obra es un clásico sobre la duda, la culpa, la muerte y el deber. Se ofrece en la traducción de Leandro Fernández de Moratín."},
      porque: {"es":"Es el libro para quien duda: de lo que debe hacer, de lo que es verdad, de lo que vale su propia vida. Leerlo en edad adulta cambia la lectura de juventud, y su monólogo más conocido cobra otro peso cuando uno lo encuentra por fin en su lugar.","en":"The book for anyone who doubts: about what he should do, what is true, what his own life is worth. Reading it as an adult changes the reading of youth, and its best-known soliloquy gains new weight when you finally meet it in its place."},
      imagen: {"src": "img/portadas/shakespeare-hamlet.jpg", "credito": {"es": "Eugène Delacroix, «Hamlet y Horacio en el cementerio», 1839", "en": "Eugène Delacroix, «Hamlet and Horatio in the Graveyard», 1839"}, "url": "https://commons.wikimedia.org/wiki/File:Hamlet_et_Horatio_au_cimeti%C3%A8re_-_Eug%C3%A8ne_Delacroix_-_Mus%C3%A9e_du_Louvre_Peintures_RF_1942.jpg"},
      citas: [
        "Existir o no existir, ésta es la cuestión. ¿Cuál es más digna acción del ánimo: sufrir los tiros penetrantes de la fortuna injusta, u oponer los brazos a este torrente de calamidades, y darles fin con atrevida resistencia?",
        "Ello es, Horacio, que en el cielo y en la tierra hay más de lo que puede soñar tu filosofía.",
        "Hasta en la muerte de un pajarillo interviene una providencia irresistible. Si mi hora es llegada, no hay que esperarla; si no ha de venir ya, señal que es hora; y si ahora no fuese, habrá de ser después: todo consiste en hallarse prevenido para cuando venga.",
        "¡Ay, pobre Yorick...! Yo le conocí, Horacio... Era un hombre sumamente gracioso, de la más fecunda imaginación."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/56454.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/56454"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 56454: Hamlet, traducción de L. Fernández de Moratín (Casa Editorial Maucci) (dominio público)", "url": "https://www.gutenberg.org/ebooks/56454"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/hamlet"},
      parecidos: ["shakespeare-como-gusteis", "shakespeare-el-mercader-de-venecia", "shakespeare-enrique-iv"]
    },
    {
      id: "shakespeare-macbeth",
      titulo: "Macbeth",
      autor: "William Shakespeare (trad. Marcelino Menéndez y Pelayo)",
      anio: "1603",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Tragedia de Shakespeare en cinco actos. Macbeth, un valiente general escocés, recibe de unas brujas una profecía que despierta en él y en su esposa una ambición sin freno. A partir de ahí, la obra sigue cómo la sed de poder lo arrastra a la culpa, la desconfianza y el miedo. Se ofrece en la traducción de Marcelino Menéndez y Pelayo, publicada en Barcelona en 1881."},
      porque: {"es":"Una advertencia tan breve como eficaz sobre lo que la ambición hace al que la consiente. Se lee de un tirón, con ritmo de novela negra, y deja una pregunta incómoda: cuántas pequeñas concesiones bastan para que un hombre honrado ya no se reconozca.","en":"A warning as brief as it is effective about what ambition does to the man who indulges it. It reads in one go, with the pace of a thriller, and leaves an uncomfortable question: how many small concessions does it take before an honest man no longer recognizes himself."},
      imagen: {"src": "img/portadas/shakespeare-macbeth.jpg", "credito": {"es": "Henry Fuseli, «Macbeth, Banquo y las brujas», c. 1793-1794", "en": "Henry Fuseli, “Macbeth, Banquo and the Witches”, c. 1793-1794"}, "url": "https://commons.wikimedia.org/wiki/File:Henry_Fuseli_(1741-1825)_-_Macbeth,_Banquo_and_the_Witches_(from_William_Shakespeare's_'Macbeth',_Act_I,_Scene_iii)_-_486261_-_National_Trust.jpg"},
      citas: [
        "Esa engañosa palabra mañana, mañana, mañana nos va llevando por días al sepulcro, y la falaz lumbre del ayer ilumina al necio hasta que cae en la fosa. ¡Apágate ya, luz de mi vida! ¿Qué es la vida sino una sombra, un histrión que pasa por el teatro, y a quien se olvida después, o la vana y ruidosa fábula de un necio?",
        "La ambición me impele a escalar la cima, ¿pero rodaré por la pendiente opuesta?",
        "¡Horror contra naturaleza! ¡La ambición se devora a sí misma!",
        "No bastaría todo el Océano para lavar la sangre de mis dedos. Ellos bastarían para enrojecerle y mancharle."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Macbeth_(Men%C3%A9ndez_y_Pelayo_tr.)"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Macbeth_%28Men%C3%A9ndez_y_Pelayo_tr.%29"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Macbeth_%28Men%C3%A9ndez_y_Pelayo_tr.%29"}],
      fuente: {"texto": "Traducción de Marcelino Menéndez y Pelayo (Dramas de Guillermo Shakespeare, Barcelona, 1881), transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Macbeth_(Men%C3%A9ndez_y_Pelayo_tr.)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/macbeth"},
      parecidos: ["shakespeare-como-gusteis", "shakespeare-el-mercader-de-venecia", "shakespeare-enrique-iv"]
    },
    {
      id: "shakespeare-otelo",
      titulo: "Otelo",
      autor: "William Shakespeare (trad. Marcelino Menéndez y Pelayo)",
      anio: "1604",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Tragedia de Shakespeare en cinco actos. Otelo, general moro al servicio de Venecia, se casa en secreto con Desdémona y parte a defender Chipre de los turcos. Allí su alférez Yago, resentido con él, urde con paciencia un plan para sembrarle la sospecha y los celos. La obra muestra cómo la calumnia bien dirigida puede destruir la confianza y la felicidad de una pareja. Se ofrece en la traducción de Marcelino Menéndez y Pelayo, publicada en Barcelona en 1881."},
      porque: {"es":"Muestra con precisión cómo una sospecha bien sembrada puede más que el amor y la razón. Le sirve a todo el que alguna vez dio crédito a un rumor, y enseña a desconfiar de la voz que dice aconsejar con honradez mientras empuja hacia el daño.","en":"It shows precisely how a well-planted suspicion can outweigh love and reason. It serves anyone who ever gave credit to a rumor, and teaches distrust of the voice that claims to advise honestly while pushing toward harm."},
      imagen: {"src": "img/portadas/shakespeare-otelo.jpg", "credito": {"es": "Théodore Chassériau, «Otelo y Desdémona en Venecia», 1850", "en": "Théodore Chassériau, “Othello and Desdemona in Venice”, 1850"}, "url": "https://commons.wikimedia.org/wiki/File:Othello_et_Desd%C3%A9mone_%C3%A0_Venise_-_Th%C3%A9odore_Chass%C3%A9riau_-_Mus%C3%A9e_du_Louvre_Peintures_RF_3897.jpg"},
      citas: [
        "Señor, temed mucho a los celos, pálido monstruo, burlador del alma que le da abrigo. Feliz el engañado que descubre el engaño y consigue aborrecer a la engañadora, pero ¡ay del infeliz que aún la ama, y duda, y vive entre amor y recelo!",
        "La buena reputación, así en hombre como en mujer, es el tesoro más preciado. Poco roba quien roba mi dinero: antes fue algo, después nada: antes mío, ahora suyo, y puede ser de otros cincuenta. Pero quien me roba la fama, no se enriquece, y a mí me deja pobre.",
        "La voluntad es el hortelano de la vida, y puede criar en ella ortigas y cardos, o hisopos y tomillo: una sola yerba o muchas: enriquecer la tierra o empobrecerla: tenerla de barbecho o abonarla. Para eso es la prudencia, el seso y el libre albedrío.",
        "La sombra más vana, la más ligera sospecha son para un celoso irrecusables pruebas."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Otelo_(Men%C3%A9ndez_y_Pelayo_tr.)"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Otelo_%28Men%C3%A9ndez_y_Pelayo_tr.%29"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Otelo_%28Men%C3%A9ndez_y_Pelayo_tr.%29"}],
      fuente: {"texto": "Traducción de Marcelino Menéndez y Pelayo (Dramas de Guillermo Shakespeare, Barcelona, 1881), transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Otelo_(Men%C3%A9ndez_y_Pelayo_tr.)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/otelo"},
      parecidos: ["shakespeare-como-gusteis", "shakespeare-el-mercader-de-venecia", "shakespeare-enrique-iv"]
    },
    {
      id: "cervantes-don-quijote",
      titulo: "Don Quijote de la Mancha",
      autor: "Miguel de Cervantes",
      anio: "1605",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Novela de Cervantes en dos partes sobre un hidalgo manchego que, de tanto leer libros de caballerías, decide hacerse caballero andante. Acompañado de su escudero Sancho Panza, recorre los caminos de España en busca de aventuras que su imaginación transforma en hazañas. Entre la risa y la ternura, el libro confronta los ideales con la realidad y retrata la sociedad de su tiempo. Es una de las obras fundacionales de la novela moderna."},
      porque: {"es":"Es un libro que se lee distinto a los veinte, a los cuarenta y a los setenta: primero hace reír, después empieza a doler un poco ver cuánto cuesta sostener un ideal. Vale la pena hoy porque enseña a mirar con ternura a quien se equivoca por creer demasiado, y a reírse de uno mismo.","en":"This is a book that reads differently at twenty, at forty and at seventy: first it makes you laugh, then it starts to hurt a little to see what it costs to hold on to an ideal. It is worth reading today because it teaches you to look tenderly at someone who errs by believing too much, and to laugh at yourself."},
      imagen: {"src": "img/portadas/cervantes-don-quijote.jpg", "credito": {"es": "Gustave Doré, «La aventura de los molinos de viento», 1863", "en": "Gustave Doré, “Adventure with the Windmills”, 1863"}, "url": "https://commons.wikimedia.org/wiki/File:Adventure_with_the_Windmills.jpg"},
      citas: [
        "En un lugar de la Mancha, de cuyo nombre no quiero acordarme, no ha mucho tiempo que vivía un hidalgo de los de lanza en astillero, adarga antigua, rocín flaco y galgo corredor.",
        "La libertad, Sancho, es uno de los más preciosos dones que a los hombres dieron los cielos; con ella no pueden igualarse los tesoros que encierra la tierra ni el mar encubre; por la libertad, así como por la honra, se puede y debe aventurar la vida, y, por el contrario, el cautiverio es el mayor mal que puede venir a los hombres.",
        "Y tuvo razón, porque la verdad adelgaza y no quiebra, y siempre anda sobre la mentira como el aceite sobre el agua.",
        "«Yo sé quién soy», respondió don Quijote; «y sé que puedo ser no solo los que he dicho, sino todos los Doce Pares de Francia, y aun todos los Nueve de la Fama, pues a todas las hazañas que ellos todos juntos y cada uno por sí hicieron, se aventajarán las mías».",
        "Lo que te sé decir es que no hay fortuna en el mundo, ni las cosas que en él suceden, buenas o malas que sean, vienen acaso, sino por particular providencia de los cielos, y de aquí viene lo que suele decirse: que cada uno es artífice de su ventura."
      ],
      archivos: {"epub": "libros/cervantes-don-quijote.epub", "pdf": "libros/cervantes-don-quijote.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 2000, cotejado con la edición ilustrada por Gustave Doré (Barcelona, Luis Tasso); los pasajes del hurto del rucio, de la edición de México de 1842 (dominio público)", "url": "https://www.gutenberg.org/ebooks/2000"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/don-quijote-de-la-mancha"},
      editorial: {"es": "Edición digital de Proyecto Fénix de las dos partes de Don Quijote de la Mancha (1605 y 1615): sus 126 capítulos con las preliminares de cada parte; ortografía y acentuación actualizadas sin cambiar ninguna palabra; diálogos entre comillas angulares; con los pasajes del hurto del rucio de la segunda edición de Cuesta y 23 notas del editor: 19 sobre pasajes en latín, en italiano o en latín de burla y 4 sobre pasajes que se leen mal sin contexto."},
      parecidos: ["cervantes-el-trato-de-argel", "cervantes-novelas-ejemplares", "cervantes-viaje-al-parnaso"]
    },
    {
      id: "lope-de-vega-arte-nuevo-de-hacer-comedias",
      titulo: "El arte nuevo de hacer comedias",
      autor: "Lope de Vega",
      anio: "1608",
      idioma: "es",
      categoria: "ensayo",
      recomendado: false,
      resumen: {"es": "Poema didáctico en verso en el que Lope de Vega explica, ante una academia madrileña, cómo escribir comedias para el público de su tiempo. Defiende la mezcla de lo trágico y lo cómico, la división en tres actos y la variedad de metros según la situación. Con humor y desenfado, discute además las reglas de los antiguos y justifica por qué el teatro nuevo busca agradar al espectador. Es un texto clave para entender el teatro español del Siglo de Oro."},
      porque: {"es":"Para quien escribe, dirige o simplemente va al teatro, y quiere saber qué busca el público y por qué. Es breve y está escrito con gracia, así que se lee de una sentada. Muestra a un autor que defiende su oficio con franqueza y sin solemnidad, y ayuda a ver mejor las comedias del Siglo de Oro.","en":"For anyone who writes, directs or simply goes to the theatre and wants to know what audiences look for and why. It is short and written with charm, so it can be read in one sitting. It shows an author defending his craft frankly and without solemnity, and it helps you see Golden Age plays more clearly."},
      imagen: {"src": "img/portadas/lope-de-vega-arte-nuevo-de-hacer-comedias.jpg", "credito": {"es": "Antoine Watteau, «Los comediantes italianos», c. 1720", "en": "Antoine Watteau, “The Italian Comedians”, c. 1720"}, "url": "https://commons.wikimedia.org/wiki/File:Antoine_Watteau,_The_Italian_Comedians,_probably_1720,_NGA_32687.jpg"},
      citas: [
        "Y cuando he de escribir una comedia, / encierro los preceptos con seis llaves, / saco a Terencio y Plauto de mi estudio / para que no me den voces, que suele / dar gritos la verdad en libros mudos",
        "porque como las paga el vulgo, es justo / hablarle en necio para darle gusto.",
        "Ya tiene la comedia verdadera su fin propuesto como todo género de poema o poesis, y este ha sido imitar las acciones de los hombres, y pintar de aquel siglo las costumbres.",
        "Buen ejemplo nos da naturaleza, / que por tal variedad tiene belleza.",
        "Los casos de la honra son mejores, / porque mueven con fuerza a toda gente, / con ellos las acciones virtuosas, / que la virtud es dondequiera amada"
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_arte_nuevo_de_hacer_comedias"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El_arte_nuevo_de_hacer_comedias"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El_arte_nuevo_de_hacer_comedias"}],
      fuente: {"texto": "Transcripción de es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/El_arte_nuevo_de_hacer_comedias"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/arte-nuevo-de-hacer-comedias"},
      parecidos: ["lope-de-vega-amor-pleito-y-desafio", "lope-de-vega-ay-verdades-que-en-amor", "lope-de-vega-el-perro-del-hortelano"]
    },
    {
      id: "lope-de-vega-peribanez",
      titulo: "Peribáñez y el comendador de Ocaña",
      autor: "Lope de Vega",
      anio: "1610",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia en tres actos de Lope de Vega. En plena boda del labrador Peribáñez con Casilda, un percance durante los festejos lleva al comendador de Ocaña a fijarse en la novia. El poderoso señor intenta ganarse a la joven y apartar al marido con los medios que su rango le da. La obra enfrenta el honor de un hombre del pueblo con los abusos de la nobleza, hasta un desenlace que llega ante el propio rey."},
      porque: {"es":"Para quien se pregunta qué es la dignidad de un hombre sencillo frente a un poderoso. Lope hace hablar al labrador con una altura que sorprende, y el lector sale con la idea, nada pasada de moda, de que el honor no depende del apellido.","en":"For anyone who wonders what the dignity of a plain man amounts to before a powerful one. The author lets the farmer speak with a stature that surprises, and the reader leaves with the idea, not at all outdated, that honor does not depend on a surname."},
      imagen: {"src": "img/portadas/lope-de-vega-peribanez.jpg", "credito": {"es": "Francisco de Goya, «La boda», 1791-1792", "en": "Francisco de Goya, “The Wedding”, 1791-1792"}, "url": "https://commons.wikimedia.org/wiki/File:Goya_-_La_boda,_1791_-_1792,_P000799.jpg"},
      citas: [
        "Amar y honrar su marido / es letra de este abecé, / siendo buena por la B, / que es todo el bien que te pido.",
        "¡Cosa extraña! ¡Que un labrador tan humilde / estime tanto su fama!",
        "Bien decís; no me acordaba / que las partes se han de oír, / y más cuando son tan flacas.",
        "Con razón todos te llaman / don Enrique el Justiciero."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Perib%C3%A1%C3%B1ez_y_el_comendador_de_Oca%C3%B1a"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Perib%C3%A1%C3%B1ez_y_el_comendador_de_Oca%C3%B1a"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Perib%C3%A1%C3%B1ez_y_el_comendador_de_Oca%C3%B1a"}],
      fuente: {"texto": "Transcripción de es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Perib%C3%A1%C3%B1ez_y_el_comendador_de_Oca%C3%B1a"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/peribanez-y-el-comendador-de-ocana"},
      parecidos: ["lope-de-vega-amor-pleito-y-desafio", "lope-de-vega-arte-nuevo-de-hacer-comedias", "lope-de-vega-ay-verdades-que-en-amor"]
    },
    {
      id: "lope-de-vega-la-discordia-en-los-casados",
      titulo: "La discordia en los casados",
      autor: "Lope de Vega",
      anio: "1611",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia en tres actos de Lope de Vega ambientada en el ducado de Cleves. La joven duquesa Elena debe decidir sobre su matrimonio con el rey de Frisia, que sus nobles consideran lo más conveniente para el Estado, mientras las ambiciones y las envidias de la corte complican el asunto. En paralelo, unos villanos y criados aportan la parte cómica con sus propios enredos. Está escrita en verso, con el ritmo ágil del teatro del Siglo de Oro."},
      porque: {"es":"Una obra poco frecuentada que ofrece la ocasión de ver a Lope fuera de sus títulos más famosos. Sirve al lector curioso del teatro áureo y a quien se interesa por cómo se mezclan, desde entonces, el cálculo político y los sentimientos en una decisión de matrimonio.","en":"A little-visited play that offers a chance to see the author outside his most famous titles. It suits the reader curious about Golden Age theater and anyone interested in how political calculation and feeling were already mixed in a decision about marriage."},
      imagen: {"src": "img/portadas/lope-de-vega-la-discordia-en-los-casados.jpg", "credito": {"es": "William Hogarth, «Matrimonio a la moda, 2: El tête à tête», c. 1743", "en": "William Hogarth, “Marriage A-la-Mode, 2: The Tête à Tête”, c. 1743"}, "url": "https://commons.wikimedia.org/wiki/File:Marriage_A-la-Mode_2,_The_T%C3%AAte_%C3%A0_T%C3%AAte_-_William_Hogarth.jpg"},
      citas: [
        "Lo que gana me fatiga, / desháceme lo que pierdo, / porque es mi definición / pesarme del bien ajeno.",
        "Mal conoces el furor / que amor ofendido alcanza; / quédese atrás el honor, / porque no hay mayor venganza / que por ofensas de amor.",
        "Mayormente que el honor / pocas firmezas ofrece, / porque es un vidrio traidor / que con quebrarse agradece / querer limpiarle mejor."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/La_discordia_en_los_casados"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=La_discordia_en_los_casados"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=La_discordia_en_los_casados"}],
      fuente: {"texto": "Transcripción de es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/La_discordia_en_los_casados"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-discordia-en-los-casados"},
      parecidos: ["lope-de-vega-amor-pleito-y-desafio", "lope-de-vega-arte-nuevo-de-hacer-comedias", "lope-de-vega-ay-verdades-que-en-amor"]
    },
    {
      id: "cervantes-novelas-ejemplares",
      titulo: "Novelas ejemplares",
      autor: "Miguel de Cervantes",
      anio: "1613",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Colección de novelas cortas de Cervantes, entre ellas La gitanilla, Rinconete y Cortadillo, El licenciado Vidriera y El coloquio de los perros. Reúne historias de amor, de picaresca, de engaño y de ingenio, ambientadas en la España y la Italia de su tiempo. En el prólogo el autor explica que las llamó «ejemplares» porque de cada una puede sacarse algún provecho. Esta edición incluye además la dedicatoria y el prólogo."},
      porque: {"es":"Para quien quiere entrar a Cervantes sin comprometerse con mil páginas. Son relatos breves que se leen de a uno, con picardía, enredos y lengua muy viva, y se pueden elegir según el ánimo del día. Cada uno deja algo en qué pensar, tal como promete su prólogo.","en":"For readers who want to approach Cervantes without committing to a thousand pages. These are short stories to be read one at a time, full of mischief, tangled plots and lively language, and you can pick one to suit the mood of the day. Each leaves something to think about, just as the prologue promises."},
      imagen: {"src": "img/portadas/cervantes-novelas-ejemplares.jpg", "credito": {"es": "Bartolomé Esteban Murillo, «Niños jugando a los dados», c. 1670-1675", "en": "Bartolomé Esteban Murillo, “Boys Playing Dice”, c. 1670-1675"}, "url": "https://commons.wikimedia.org/wiki/File:Niños_jugando_a_los_dados_(Bartolomé_Esteban_Murillo).jpg"},
      citas: [
        "Héles dado el nombre de Ejemplares, y si bien lo miras, no hay ninguna de quien no se pueda sacar un ejemplo provechoso.",
        "Mi intento ha sido poner en la plaza de nuestra república una mesa de trucos, donde cada uno pueda llegar a entretenerse sin daño de barras: digo, sin daño del alma ni del cuerpo, porque los ejercicios honestos y agradables antes aprovechan que dañan.",
        "Yo soy el primero que he novelado en lengua castellana.",
        "Duerme; que todo el tiempo que durmieres, serás igual al que envidias.",
        "Muchas veces suele llover sus misericordias en el tiempo que están más secas las esperanzas."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/61202.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/61202"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 61202 (Colección de Autores Españoles, tomo XXV; dominio público)", "url": "https://www.gutenberg.org/ebooks/61202"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/novelas-ejemplares"},
      parecidos: ["cervantes-don-quijote", "cervantes-el-trato-de-argel", "cervantes-viaje-al-parnaso"]
    },
    {
      id: "lope-de-vega-la-dama-boba",
      titulo: "La dama boba",
      autor: "Lope de Vega",
      anio: "1613",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia en tres actos de Lope de Vega sobre dos hermanas muy distintas: Nise, culta y presumida, y Finea, tenida por simple. Su padre ofrece una dote a cada una, y el amor y el interés mueven a los pretendientes. A medida que avanza la historia, el amor despierta en Finea una inteligencia que nadie había notado. Es una de las comedias más celebradas de Lope por su humor y por su retrato de la educación y de la discreción."},
      porque: {"es":"Una comedia para sonreír, con un fondo que anima: el amor puede despertar en una persona capacidades que nadie, ni ella misma, sospechaba. Resulta útil para quien se siente subestimado y para quien tiende a juzgar a los demás por su fama de torpes.","en":"A comedy for smiling, with an encouraging core: love can awaken in a person abilities that nobody, herself included, suspected. It helps those who feel underestimated and those who tend to judge others by their reputation for being slow."},
      imagen: {"src": "img/portadas/lope-de-vega-la-dama-boba.jpg", "credito": {"es": "Bartolomé Esteban Murillo, «Dos mujeres en una ventana», siglo XVII", "en": "Bartolomé Esteban Murillo, “Two Women at a Window”, 17th century"}, "url": "https://commons.wikimedia.org/wiki/File:Bartolom%C3%A9_Esteban_Perez_Murillo_014FXD.jpg"},
      citas: [
        "Amor, señores, ha sido / aquel ingenio profundo, / que llaman alma del mundo, / y es el dotor que ha tenido / la cátedra de las ciencias; / porque solo con amor / aprende el hombre mejor / sus divinas diferencias.",
        "Amor con fuerza süave / dio al hombre el saber sentir, / dio leyes para vivir / político, honesto y grave. / Amor repúblicas hizo; / que la concordia nació / de amor, con que a ser volvió / lo que la guerra deshizo.",
        "Ya no es menester hacellos / para saber murmurallos; / que se atreve a censurallos / quien no se atreve a entendellos.",
        "Que aquí, para los discretos, / da fin La comedia boba."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/La_dama_boba"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=La_dama_boba"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=La_dama_boba"}],
      fuente: {"texto": "Transcripción de es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/La_dama_boba"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-dama-boba"},
      parecidos: ["lope-de-vega-amor-pleito-y-desafio", "lope-de-vega-arte-nuevo-de-hacer-comedias", "lope-de-vega-ay-verdades-que-en-amor"]
    },
    {
      id: "cervantes-viaje-al-parnaso",
      titulo: "Viaje al Parnaso",
      autor: "Miguel de Cervantes",
      anio: "1614",
      idioma: "es",
      categoria: "poesia",
      recomendado: false,
      resumen: {"es": "Poema alegórico en ocho capítulos en el que Cervantes emprende un viaje imaginario hacia el monte Parnaso para defender la causa de los buenos poetas. En el camino pasa revista, con ironía y afecto, a los poetas de su época y a sus propios méritos y desengaños. El volumen de esta edición incluye también la tragedia La Numancia y la comedia El trato de Argel. Es un retrato personal del mundo literario del Siglo de Oro."},
      porque: {"es":"Para quien ya conoce el Quijote y quiere oír a Cervantes hablar de sí mismo, de sus colegas y de sus desengaños, con ironía y sin amargura. Sirve a quien gusta de la vida literaria de otra época. El tomo trae además dos piezas de teatro, que amplían la mirada sobre su obra.","en":"For readers who already know Don Quixote and want to hear Cervantes speak about himself, his colleagues and his disappointments, with irony and without bitterness. It suits anyone who enjoys the literary life of another age. The volume also includes two plays, which widen the view of his work."},
      imagen: {"src": "img/portadas/cervantes-viaje-al-parnaso.jpg", "credito": {"es": "Rafael Sanzio, «El Parnaso», 1511", "en": "Raphael, “The Parnassus”, 1511"}, "url": "https://commons.wikimedia.org/wiki/File:Raphael_-_The_Parnassus.jpg"},
      citas: [
        "Yo, que siempre trabajo y me desvelo / por parecer que tengo de poeta / la gracia que no quiso darme el cielo",
        "Yo corté con mi ingenio aquel vestido / con que al mundo la hermosa Galatea / salió para librarse del olvido.",
        "Yo he dado en Don Quijote pasatiempo / al pecho melancólico y mohíno / en cualquiera sazón, en todo tiempo.",
        "Yo he abierto en mis Novelas un camino / por do la lengua castellana puede / mostrar con propiedad un desatino.",
        "Nunca voló la pluma humilde mía / por la región satírica, bajeza / que a infames premios y desgracias guía."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/16110.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/16110"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 16110 (edición de Antonio de Sancha, Madrid, 1784; dominio público)", "url": "https://www.gutenberg.org/ebooks/16110"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/viaje-al-parnaso"},
      parecidos: ["cervantes-don-quijote", "cervantes-el-trato-de-argel", "cervantes-novelas-ejemplares"]
    },
    {
      id: "lope-de-vega-el-perro-del-hortelano",
      titulo: "El perro del hortelano",
      autor: "Lope de Vega",
      anio: "1618",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia en tres actos de Lope de Vega ambientada en Nápoles. La condesa Diana, enamorada de su secretario Teodoro, no se atreve a confesarlo por su rango, y tampoco quiere verlo con otra. Entre celos, cartas y enredos de criados, la historia juega con el orgullo, el deseo y las convenciones sociales. El título alude al refrán del perro que ni come ni deja comer."},
      porque: {"es":"Se lee con gusto y con cierto reconocimiento, porque retrata la persona que ni quiere ni deja querer por orgullo. Es una comedia de diálogo vivo, buena para quien teme leer clásicos: todo es cercano, y el que sabe reírse de sí mismo aprende más.","en":"It reads with pleasure and a touch of recognition, because it portrays the person who neither wants nor allows wanting, out of pride. It is a comedy of lively dialogue, good for anyone wary of the classics: everything is close at hand, and whoever can laugh at himself learns more."},
      imagen: {"src": "img/portadas/lope-de-vega-el-perro-del-hortelano.jpg", "credito": {"es": "Francisco de Goya, «El perro» (Pinturas negras), 1820-1823", "en": "Francisco de Goya, “The Dog” (Black Paintings), 1820-1823"}, "url": "https://commons.wikimedia.org/wiki/File:Goya_Dog.jpg"},
      citas: [
        "No dudes, naturalmente / es del hortelano el perro: / ni come ni comer deja, / ni está fuera ni está dentro.",
        "Es el amor común naturaleza; / mas yo tengo mi honor por más tesoro, / que los respetos de quien soy adoro, / y aun el pensarlo tengo por bajeza.",
        "porque quisiera yo que, por lo menos, / Teodoro fuera más, para igualarme, / o yo, para igualarle, fuera menos.",
        "Ni me dejo forzar ni me defiendo; / darme quiero a entender sin decir nada: / entiéndame quien puede; yo me entiendo."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_perro_del_hortelano"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El_perro_del_hortelano"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El_perro_del_hortelano"}],
      fuente: {"texto": "Transcripción de es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/El_perro_del_hortelano"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-perro-del-hortelano"},
      parecidos: ["lope-de-vega-amor-pleito-y-desafio", "lope-de-vega-arte-nuevo-de-hacer-comedias", "lope-de-vega-ay-verdades-que-en-amor"]
    },
    {
      id: "lope-de-vega-el-vellocino-de-oro",
      titulo: "El vellocino de oro",
      autor: "Lope de Vega",
      anio: "1620",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia mitológica de Lope de Vega, precedida de una loa, sobre la expedición de los argonautas al reino de Colcos. Jasón y sus compañeros, entre ellos Teseo, buscan el vellocino de oro, y en la aventura conocen a la hechicera Medea. La obra mezcla personajes de la mitología, entre ellos el dios Marte, con la música y la vistosidad de una fiesta cortesana. Muestra cómo el teatro del Siglo de Oro recogió los mitos clásicos."},
      porque: {"es":"Una puerta al mundo mitológico tal como lo veía el teatro del Siglo de Oro, con ánimo de espectáculo. Sirve a quien conoce la historia de los argonautas y quiere verla pasar por la mirada de un español del siglo XVII, más pendiente de la fiesta que de la erudición.","en":"A doorway into the mythological world as the Golden Age stage saw it, with an eye to spectacle. It suits readers who know the story of the Argonauts and want to see it through the eyes of a seventeenth-century Spaniard, more attentive to pageantry than to scholarship."},
      imagen: {"src": "img/portadas/lope-de-vega-el-vellocino-de-oro.jpg", "credito": {"es": "John William Waterhouse, «Jasón y Medea», 1907", "en": "John William Waterhouse, “Jason and Medea”, 1907"}, "url": "https://commons.wikimedia.org/wiki/File:Jason_and_Medea_-_John_William_Waterhouse.jpg"},
      citas: [
        "No hay sirena en mar, ni en fuente / ninfa, que no tenga amor. / No hay pez en el mar profundo / que no tenga sentimiento: / amor es un elemento / en que se conserva el mundo.",
        "Contra quien ayuda Dios, / cánsase la envidia necia; / que cuando hubiera fortuna, / Dios gobernará su rueda.",
        "en los reinos reinan / todos los reyes, / en las almas solo / quien los merece"
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_vellocino_de_oro"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El_vellocino_de_oro"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El_vellocino_de_oro"}],
      fuente: {"texto": "Transcripción de es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/El_vellocino_de_oro"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-vellocino-de-oro-0"},
      parecidos: ["lope-de-vega-amor-pleito-y-desafio", "lope-de-vega-arte-nuevo-de-hacer-comedias", "lope-de-vega-ay-verdades-que-en-amor"]
    },
    {
      id: "tirso-de-molina-el-caballero-de-gracia",
      titulo: "El caballero de Gracia",
      autor: "Tirso de Molina",
      anio: "1620",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia en tres actos de Tirso de Molina sobre Jacobo de Gratis, el Caballero de Gracia, figura de la corte de Felipe II en Madrid. Reacio al matrimonio que su cuñado le propone, se entrega a la caridad y a proyectos piadosos que lo enfrentan con autoridades y con quienes miran con recelo su celo. Con humor, la obra mezcla la vida de la corte, sus enredos y su devoción. Hacia el final promete una segunda parte para seguir contando sus hechos."},
      porque: {"es":"Una comedia distinta para su época: el protagonista no conquista a nadie, sino que se entrega a los pobres y a la oración, y por eso choca con quienes lo rodean. Se basa en la vida real de Jacobo de Gratis, que llegó a sacerdote; Tirso se toma licencias históricas, pero acierta en el humor y en los versos. Léela si buscas una mirada amable y sin sermones sobre la santidad en medio de la ciudad.","en":"A comedy unlike most of its time: the hero wins no one over, but gives himself to the poor and to prayer, and that sets him at odds with those around him. It is based on the real Jacobo de Gratis, who became a priest; Tirso takes historical liberties, but his humour and verse are excellent. Read it if you want a kind, sermon-free look at holiness lived in the middle of the city."},
      imagen: {"src": "img/portadas/tirso-de-molina-el-caballero-de-gracia.jpg", "credito": {"es": "El Greco, «El caballero de la mano en el pecho», c. 1580", "en": "El Greco, “The Nobleman with his Hand on his Chest”, c. 1580"}, "url": "https://commons.wikimedia.org/wiki/File:The_Nobleman_with_his_hand_on_his_chest,_by_El_Greco_(Museo_del_Prado,_Madrid).jpg"},
      citas: [
        "Puesto que de más estima es la virtud que la sangre.",
        "Poco precia, mi Conrado, el oro quien no conoce el hierro y el acero. Quien nunca empobreció no ama el tesoro.",
        "Si de estos extremos dos quieres hallar el remedio, la virtud consiste en medio.",
        "Pues aunque se suba al cielo Amor, porque todo es alas, cuando son de oro las alas cualquiera le alcanza el vuelo."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_caballero_de_gracia"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El_caballero_de_gracia"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El_caballero_de_gracia"}],
      fuente: {"texto": "Transcripción de es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/El_caballero_de_gracia"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-caballero-de-gracia"},
      parecidos: ["tirso-el-burlador-de-sevilla", "lope-de-vega-el-vellocino-de-oro", "lope-de-vega-amor-pleito-y-desafio"]
    },
    {
      id: "lope-de-vega-amor-pleito-y-desafio",
      titulo: "Amor, pleito y desafío",
      autor: "Lope de Vega",
      anio: "1621",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia en tres actos de Lope de Vega. Don Juan de Padilla ama a doña Beatriz, hija del anciano don Álvaro de Rojas, que lo recibe en su casa con ira y desconfianza. El rey don Alfonso interviene en el asunto, y entre el pleito que se entabla y el desafío que se anuncia, el galán tendrá que defender su honra y su amor. Los criados acompañan y comentan la acción con su gracia."},
      porque: {"es":"Para el lector que disfruta de la comedia de honor con espadas, cartas y un padre testarudo. Se lee rápido, con la gracia de los criados, y muestra cómo el amor y el orgullo de familia chocan en una mesa donde ninguno quiere ceder primero.","en":"For the reader who enjoys a comedy of honor with swords, letters and a stubborn father. It reads quickly, with the charm of the servants, and shows how love and family pride collide at a table where nobody wants to give way first."},
      imagen: {"src": "img/portadas/lope-de-vega-amor-pleito-y-desafio.jpg", "credito": {"es": "Jean-Léon Gérôme, «El duelo tras la mascarada», 1857-1859", "en": "Jean-Léon Gérôme, “The Duel After the Masquerade”, 1857-1859"}, "url": "https://commons.wikimedia.org/wiki/File:Jean-L%C3%A9on_G%C3%A9r%C3%B4me_-_The_Duel_After_the_Masquerade_-_Walters_3751.jpg"},
      citas: [
        "Nunca los reyes largos prólogos emplean en lo que mandan y es justo.",
        "Mas ¡qué locuras el amor concierta! / ¡Qué de doncellas con mentiras casa! / ¡Qué de tormentas son después espumas! / ¡Qué de ansias, hielos, y palabras, plumas!",
        "Mal hayan los celos, / bien hayan las paces.",
        "Aquí, senado, se acaban / Amor, pleito y desafío, / si perdonáis nuestras faltas."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Amor,_pleito_y_desaf%C3%ADo"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Amor%2C_pleito_y_desaf%C3%ADo"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Amor%2C_pleito_y_desaf%C3%ADo"}],
      fuente: {"texto": "Transcripción de es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Amor,_pleito_y_desaf%C3%ADo"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/amor-pleito-y-desafio"},
      parecidos: ["lope-de-vega-arte-nuevo-de-hacer-comedias", "lope-de-vega-ay-verdades-que-en-amor", "lope-de-vega-el-perro-del-hortelano"]
    },
    {
      id: "calderon-amor-honor-y-poder",
      titulo: "Amor, honor y poder",
      autor: "Pedro Calderón de la Barca",
      anio: "1623",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia en tres jornadas, considerada la primera de Calderón de la Barca que se conoce, y basada en una leyenda inglesa sobre un rey y una dama a la que desea. Estela vive retirada en el campo, lejos de las miradas de la corte, hasta que el rey la ve durante una cacería. Su hermano Enrico y el resto de la familia deben proteger el honor frente al poder del monarca. El título resume los tres impulsos que se enfrentan a lo largo de la obra."},
      porque: {"es":"Sirve para ver a Calderón en sus comienzos, antes de las obras que lo hicieron famoso, con los temas que lo acompañarían toda la vida. Es una lectura útil para quien quiere seguir el trabajo de un autor y entender cuánto pesaban el honor y la lealtad al rey.","en":"It lets you see the author at his beginnings, before the plays that made him famous, with the themes that would stay with him all his life. A useful read for anyone who wants to follow a writer's development and understand how heavily honor and loyalty to the king weighed."},
      imagen: {"src": "img/portadas/calderon-amor-honor-y-poder.jpg", "credito": {"es": "Pedro de Villafranca, «Retrato de Pedro Calderón de la Barca», 1676", "en": "Pedro de Villafranca, “Portrait of Pedro Calderón de la Barca”, 1676"}, "url": "https://commons.wikimedia.org/wiki/File:Villafranca-Retrato_de_Pedro_Calder%C3%B3n_de_la_Barca-BNE.jpg"},
      citas: [
        "¿Para cuándo es la lealtad / sino cuando es menester / saberse un hombre vencer?",
        "Ojos, lengua, deteneos, / basta la ocasión, deseos, / que hay lealtad donde hay nobleza.",
        "La esperanza en el amor / es un dorado veneno, / puñal de hermosuras lleno, / que hiere y mata en rigor.",
        "Esta es la industria contra la fuerza / y el honor contra el poder.",
        "porque a tus plantas puesto, / poder, amor y honor den fin con esto."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Amor,_honor_y_poder"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Amor%2C_honor_y_poder"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Amor%2C_honor_y_poder"}],
      fuente: {"texto": "Edición de 1744 transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Amor,_honor_y_poder"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/amor-honor-y-poder"},
      parecidos: ["calderon-casa-con-dos-puertas", "calderon-el-alcalde-de-zalamea", "calderon-el-gran-teatro-del-mundo"]
    },
    {
      id: "lope-de-vega-ay-verdades-que-en-amor",
      titulo: "¡Ay, verdades, que en amor!",
      autor: "Lope de Vega",
      anio: "1625",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia de capa y espada en tres actos de Lope de Vega. Don Juan, un galán de lengua ingeniosa, sigue por la calle a Celia, una dama que se oculta bajo el manto, e intenta ganarla con sus argumentos. De ahí nace una cadena de equívocos entre galanes, damas y criados, con los sentimientos reales siempre un paso detrás de lo que se dice. El gracioso Martín aporta el contrapunto cómico."},
      porque: {"es":"Una comedia de ingenio para quien disfruta del juego de palabras. Entre disfraces y malentendidos plantea algo muy actual: lo que decimos para seducir rara vez coincide con lo que sentimos, y las verdades en amor, como dice el título, duelen a quien las oye.","en":"A comedy of wit for anyone who enjoys wordplay. Among disguises and misunderstandings it raises something very current: what we say to charm rarely matches what we feel, and truths spoken in love, as the title hints, sting the one who hears them."},
      imagen: {"src": "img/portadas/lope-de-vega-ay-verdades-que-en-amor.jpg", "credito": {"es": "Diego Velázquez, «La dama del abanico», c. 1635-1640", "en": "Diego Velázquez, “The Lady with a Fan”, c. 1635-1640"}, "url": "https://commons.wikimedia.org/wiki/File:La_dama_del_abanico,_por_Diego_Vel%C3%A1zquez.jpg"},
      citas: [
        "Martín, cuando celos hablan / muy lindas verdades dicen, / que es vino que no las calla.",
        "Es condición del Amor / pesarle de ver alegre / lo que ama, que querría / que siempre triste estuviese.",
        "Temo el tenerle afición, / que una larga sinrazón / el mayor amor enfría.",
        "No soy la Celia que fui, / sino la Celia que ves."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Ay,_verdades,_que_en_amor"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Ay%2C_verdades%2C_que_en_amor"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Ay%2C_verdades%2C_que_en_amor"}],
      fuente: {"texto": "Transcripción de es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Ay,_verdades,_que_en_amor"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/ay-verdades-que-en-amor"},
      parecidos: ["lope-de-vega-amor-pleito-y-desafio", "lope-de-vega-arte-nuevo-de-hacer-comedias", "lope-de-vega-el-perro-del-hortelano"]
    },
    {
      id: "calderon-el-principe-constante",
      titulo: "El príncipe constante",
      autor: "Pedro Calderón de la Barca",
      anio: "1629",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Drama histórico sobre el infante don Fernando de Portugal, que tras el fracaso de la expedición a Tánger cae prisionero del rey de Fez. Los moros le ofrecen la libertad a cambio de entregar la plaza de Ceuta, y el infante rechaza el trato aun a costa de su propia vida. Entre la corte mora, la lealtad de sus compañeros y la figura de Fénix, la obra pone a prueba qué significa mantenerse constante en la fe y en el deber."},
      porque: {"es":"Para quien quiere ver la fortaleza llevada hasta el final, sin gestos de héroe de cartón. Don Fernando sufre y no cede, y el lector queda pensando qué cosas valen más que la libertad propia, y qué se puede sostener cuando ya no queda nada que perder.","en":"For anyone who wants to see fortitude carried to the end, without cardboard heroics. The prince suffers and does not yield, and the reader is left thinking about what is worth more than one's own freedom, and what can be sustained when there is nothing left to lose."},
      imagen: {"src": "img/portadas/calderon-el-principe-constante.jpg", "credito": {"es": "Wenceslaus Hollar, «Tánger visto desde el este», siglo XVII", "en": "Wenceslaus Hollar, “Tangier from the East”, 17th century"}, "url": "https://commons.wikimedia.org/wiki/File:Wenceslas_Hollar_-_Tangier_from_the_E._(State_2).jpg"},
      citas: [
        "Estas, que fueron pompas y alegría / despertando el albor de la mañana, / a la tarde serán lástima vana / durmiendo en brazos de la noche fría.",
        "A florecer las rosas madrugaron / y para envejecerse florecieron: / cuna y sepulcro en un botón hallaron. / Tales los hombres sus fortunas vieron: / en un día nacieron y espiraron, / que pasados los siglos horas fueron.",
        "que en un ánimo constante / siempre se halla igual semblante / para el bien y el mal."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_pr%C3%ADncipe_constante"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El_pr%C3%ADncipe_constante"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El_pr%C3%ADncipe_constante"}],
      fuente: {"texto": "Transcripción de es.wikisource.org; la página no identifica la edición (dominio público)", "url": "https://es.wikisource.org/wiki/El_pr%C3%ADncipe_constante"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-principe-constante"},
      parecidos: ["calderon-amor-honor-y-poder", "calderon-casa-con-dos-puertas", "calderon-el-alcalde-de-zalamea"]
    },
    {
      id: "calderon-la-dama-duende",
      titulo: "La dama duende",
      autor: "Pedro Calderón de la Barca",
      anio: "1629",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia de capa y espada ambientada en Madrid. Doña Ángela, una joven viuda a quien sus hermanos mantienen recluida, descubre que una puerta disimulada comunica su cuarto con el de don Manuel, huésped de la casa, y se vale de ella para entrar y salir sin ser vista. Don Manuel y su criado Cosme, a quienes empiezan a aparecer y desaparecer objetos y cartas, creen que los visita un duende. La obra enreda equívocos, celos y ocultamientos con mucho humor."},
      porque: {"es":"Una comedia redonda, entretenida de principio a fin, para quien quiere conocer a Calderón en versión ligera. La ingeniosa Ángela muestra cómo se defiende la libertad dentro de una casa que la encierra, y el humor de Cosme alivia hasta al lector cansado.","en":"A well-rounded comedy, entertaining from start to finish, for anyone who wants to meet the author in a lighter vein. Its clever heroine shows how freedom is defended inside a house that confines her, and the servant's humor eases even a tired reader."},
      imagen: {"src": "img/portadas/calderon-la-dama-duende.jpg", "credito": {"es": "Godfried Schalcken, «Muchacha con una vela», c. 1670-1675", "en": "Godfried Schalcken, “Young Girl with a Candle”, c. 1670-1675"}, "url": "https://commons.wikimedia.org/wiki/File:Godfried_Schalcken_-_Young_Girl_with_a_Candle_-_WGA20944.jpg"},
      citas: [
        "¡Qué gran músico es el miedo!",
        "Las grandes dificultades hasta saberse lo son, que sabido, todo es fácil.",
        "Bien como el sol cuando esparce bellos rayos, que una flor se marchita y otra nace."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/La_dama_duende"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=La_dama_duende"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=La_dama_duende"}],
      fuente: {"texto": "Transcripción de es.wikisource.org; la página no identifica la edición (dominio público)", "url": "https://es.wikisource.org/wiki/La_dama_duende"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-dama-duende"},
      parecidos: ["calderon-amor-honor-y-poder", "calderon-casa-con-dos-puertas", "calderon-el-alcalde-de-zalamea"]
    },
    {
      id: "tirso-el-burlador-de-sevilla",
      titulo: "El burlador de Sevilla",
      autor: "Tirso de Molina",
      anio: "1630",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia que dio origen a la leyenda de don Juan Tenorio, el joven noble que se vale de engaños, disfraces y falsas promesas para seducir a mujeres de toda condición, desde una duquesa napolitana hasta una pescadora y una novia en vísperas de boda. Lo acompañan su criado Catalinón, que lo reprueba sin atreverse a dejarlo, y el rey, los padres y los novios burlados. La obra plantea qué ocurre con quien confía en que siempre habrá tiempo para arrepentirse."},
      porque: {"es":"Es el origen de un mito, y leerlo de primera mano da una sorpresa: el seductor no es un romántico, sino un hombre que juega con la palabra dada y cree que siempre habrá tiempo. Sirve para pensar en la responsabilidad que viene con lo que se promete.","en":"This is the origin of a myth, and reading it first-hand brings a surprise: the seducer is no romantic but a man who plays with his given word and believes there will always be time. It is good for thinking about the responsibility that comes with what we promise."},
      imagen: {"src": "img/portadas/tirso-el-burlador-de-sevilla.jpg", "credito": {"es": "Eugène Delacroix, «El naufragio de don Juan», 1840", "en": "Eugène Delacroix, “The Shipwreck of Don Juan”, 1840"}, "url": "https://commons.wikimedia.org/wiki/File:Don_Juan_by_Eugène_Delacroix.jpg"},
      citas: [
        "¡Qué largo me lo fiáis!",
        "Advierte, mi bien, que hay Dios y que hay muerte.",
        "Los que fingís y engañáis las mujeres de esa suerte, lo pagaréis en la muerte.",
        "Ésta es justicia de Dios: quien tal hace, que tal pague."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_burlador_de_Sevilla"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El_burlador_de_Sevilla"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El_burlador_de_Sevilla"}],
      fuente: {"texto": "Transcripción de es.wikisource.org; la página no identifica la edición (dominio público)", "url": "https://es.wikisource.org/wiki/El_burlador_de_Sevilla"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-burlador-de-sevilla"},
      parecidos: ["tirso-de-molina-el-caballero-de-gracia", "calderon-el-principe-constante", "calderon-la-dama-duende"]
    },
    {
      id: "lope-el-castigo-sin-venganza",
      titulo: "El castigo sin venganza",
      autor: "Lope de Vega",
      anio: "1631",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Tragedia ambientada en la corte de Ferrara. El duque, tras una vida disipada, se casa con la joven Casandra, y esta y el conde Federico, hijo natural del duque, comienzan a sentir una inclinación que ninguno de los dos debería permitirse. Lope, ya al final de su carrera, construye una obra de honor, culpa y razón de Estado, en la que el duque debe decidir cómo actuar cuando descubre lo que ocurre en su casa."},
      porque: {"es":"Para el lector que busca algo más hondo que una comedia de enredos, y que acepta una historia dura. Lope, ya maduro, pone ante nosotros lo que ocurre cuando el deber público pasa por encima de los afectos, y deja la pregunta sobre dónde acaba la justicia.","en":"For the reader who looks for something deeper than a comedy of intrigue and is ready for a hard story. The author, by then mature, sets before us what happens when public duty overrides affection, and leaves the question of where justice ends."},
      imagen: {"src": "img/portadas/lope-el-castigo-sin-venganza.jpg", "credito": {"es": "Battista Dossi, «Retrato de Alfonso I de Este, duque de Ferrara», h. 1534-1536", "en": "Battista Dossi, “Portrait of Alfonso I d’Este, Duke of Ferrara”, c. 1534-1536"}, "url": "https://commons.wikimedia.org/wiki/File:Portrait_of_Alfonso_I_d'Este,_Duke_of_Ferrara_(1476%E2%80%931534),_by_Battista_Dossi.jpg"},
      citas: [
        "Que aunque parece defensa / de la honra el desagravio, / no deja de ser agravio / cuando se sabe la ofensa.",
        "Señor, no uséis del poder, que amor es gusto y no ha de forzarse.",
        "¿Qué quieres, amor? ¿No ves que Dios a los hijos manda honrar los padres, y el Conde su mandamiento quebranta?"
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_castigo_sin_venganza"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El_castigo_sin_venganza"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El_castigo_sin_venganza"}, {"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/78160.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/78160"}],
      fuente: {"texto": "Transcripción de es.wikisource.org; la página no identifica la edición (dominio público)", "url": "https://es.wikisource.org/wiki/El_castigo_sin_venganza"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-castigo-sin-venganza"},
      parecidos: ["lope-de-vega-amor-pleito-y-desafio", "lope-de-vega-arte-nuevo-de-hacer-comedias", "lope-de-vega-ay-verdades-que-en-amor"]
    },
    {
      id: "calderon-casa-con-dos-puertas",
      titulo: "Casa con dos puertas, mala es de guardar",
      autor: "Pedro Calderón de la Barca",
      anio: "1632",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia de capa y espada situada en Madrid, donde dos damas, Marcela y Laura, y sus galanes Lisardo y don Félix se ven envueltos en un laberinto de embozos, billetes, celos y equívocos. El título alude a una casa con dos entradas, que facilita los encuentros secretos y complica la vigilancia del honor. Con criados graciosos y un enredo que se tensa acto tras acto, es una de las comedias más celebradas del género."},
      porque: {"es":"Una comedia de ritmo, buena para quien quiere entrar al teatro áureo por su lado más festivo. Se disfruta como un juego de relojería, y deja ver cómo era la vida de las damas y los galanes de una ciudad donde cada puerta, cada billete y cada manto escondían algo.","en":"A comedy with rhythm, good for anyone who wants to enter Golden Age theater through its most festive door. It is enjoyed like clockwork, and it shows what life was like for the ladies and gentlemen of a city where every door, note and veil hid something."},
      imagen: {"src": "img/portadas/calderon-casa-con-dos-puertas.jpg", "credito": {"es": "Pedro Teixeira Albernaz, «Topographia de la Villa de Madrid» (detalle), 1656", "en": "Pedro Teixeira Albernaz, “Topographia de la Villa de Madrid” (detail), 1656"}, "url": "https://commons.wikimedia.org/wiki/File:Teixeira_-_Topographia_de_la_Villa_de_Madrid_1656.jpg"},
      citas: [
        "Si una casa con dos puertas / mala es de guardar, repara / que peor de guardar será / con dos puertas una sala.",
        "pues no soy de los amigos / yo, con quien solo se hablan / las cosas; que precio más / las obras que las palabras.",
        "Que donde hay celos se acaba / todo, porque no hay honor / ni amistad que tanto valga."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Casa_con_dos_puertas,_mala_es_de_guardar"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Casa_con_dos_puertas%2C_mala_es_de_guardar"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Casa_con_dos_puertas%2C_mala_es_de_guardar"}],
      fuente: {"texto": "Transcripción de es.wikisource.org; la página no identifica la edición (dominio público)", "url": "https://es.wikisource.org/wiki/Casa_con_dos_puertas,_mala_es_de_guardar"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/casa-con-dos-puertas-mala-es-de-guardar"},
      parecidos: ["calderon-amor-honor-y-poder", "calderon-el-alcalde-de-zalamea", "calderon-el-gran-teatro-del-mundo"]
    },
    {
      id: "lope-la-gatomaquia",
      titulo: "La gatomaquia",
      autor: "Lope de Vega",
      anio: "1634",
      idioma: "es",
      categoria: "poesia",
      recomendado: false,
      resumen: {"es": "Poema épico burlesco en siete silvas que cuenta, con el tono grave de la épica clásica, los amores y rivalidades de un grupo de gatos. El valiente Marramaquiz pretende a la gata Zapaquilda, que también es cortejada por el rival Micifuf, y la disputa se resuelve entre serenatas, tejados y batallas. Lope parodia la épica italiana y la literatura caballeresca con humor, erudición y mucha gracia."},
      porque: {"es":"Para quien quiere sonreír con la literatura sin que nadie lo apure. Lope toma la solemnidad de la épica y la pone al servicio de unos gatos enamorados, y el contraste hace reír. Es breve, ideal para un descanso entre lecturas más serias o para acercar a un lector joven al verso clásico.","en":"For anyone who wants to smile over a book with no pressure. Lope takes the solemnity of epic and puts it at the service of lovesick cats, and the contrast is funny. It is short, ideal as a break between more serious reading or as a way to introduce a young reader to classical verse."},
      imagen: {"src": "img/portadas/lope-la-gatomaquia.jpg", "credito": {"es": "Francisco de Goya, «Riña de gatos», 1786-1787", "en": "Francisco de Goya, “Cats Fighting”, 1786-1787"}, "url": "https://commons.wikimedia.org/wiki/File:Riña_de_gatos.jpg"},
      citas: [
        "que no hay para olvidar amor remedio / como otro nuevo amor, o tierra en medio.",
        "¡Oh celos!, si entre gatos, / de burlas y de veras, / formáis tales quimeras, / ¿qué haréis entre los hombres / de hidalgo proceder y honrados nombres?",
        "¡Bien haya quien desprecia / esta fábula necia / de honores, pretensiones y lugares, / por estudios o acciones militares!"
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/La_Gatomaquia"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=La_Gatomaquia"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=La_Gatomaquia"}],
      fuente: {"texto": "Transcripción de es.wikisource.org; la página no identifica la edición (dominio público)", "url": "https://es.wikisource.org/wiki/La_Gatomaquia"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-gatomaquia"},
      parecidos: ["lope-de-vega-amor-pleito-y-desafio", "lope-de-vega-arte-nuevo-de-hacer-comedias", "lope-de-vega-ay-verdades-que-en-amor"]
    },
    {
      id: "calderon-el-medico-de-su-honra",
      titulo: "El médico de su honra",
      autor: "Pedro Calderón de la Barca",
      anio: "1635",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Drama de honor ambientado en la Sevilla del rey don Pedro. Don Gutierre, casado con doña Mencía, empieza a sospechar de ella cuando hay indicios de que el infante don Enrique frecuenta su casa, y esa duda lo lleva a tomar decisiones graves, mientras el rey observa y actúa. Calderón examina el código del honor y sus costos, y muestra cómo la sospecha y la reputación pueden más que la verdad."},
      porque: {"es":"Una obra dura que no pide aplauso para su protagonista, sino reflexión. Sirve para entender cómo una sospecha sin pruebas, unida a la presión social, puede conducir a un hombre a un acto terrible, y por qué esa lógica del qué dirán sigue a la vista.","en":"A harsh play that asks for reflection rather than applause for its protagonist. It helps one understand how an unproven suspicion, joined to social pressure, can lead a man to a terrible act, and why that logic of what others will say is still around us."},
      imagen: {"src": "img/portadas/calderon-el-medico-de-su-honra.jpg", "credito": {"es": "Germán Hernández Amores, «Pedro I de Castilla», 1849", "en": "Germán Hernández Amores, “Peter I of Castile”, 1849"}, "url": "https://commons.wikimedia.org/wiki/File:Pedro_I_de_Castilla_(Museo_del_Prado).jpg"},
      citas: [
        "Pues no hay virtud sin experiencia. Perfeto está el oro en el crisol, el imán en el acero, el diamante en el diamante, los metales en el fuego; y así mi honor en sí mismo se acrisola, cuando llego a vencerme.",
        "El honor es reservado lugar, donde el alma asiste; yo no soy rey de las almas.",
        "Médico de mi honra me llamo, pues procuro mi deshonra curar."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_m%C3%A9dico_de_su_honra"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El_m%C3%A9dico_de_su_honra"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El_m%C3%A9dico_de_su_honra"}],
      fuente: {"texto": "Transcripción de es.wikisource.org; la página no identifica la edición (dominio público)", "url": "https://es.wikisource.org/wiki/El_m%C3%A9dico_de_su_honra"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-medico-de-su-honra"},
      parecidos: ["calderon-amor-honor-y-poder", "calderon-casa-con-dos-puertas", "calderon-el-alcalde-de-zalamea"]
    },
    {
      id: "calderon-el-gran-teatro-del-mundo",
      titulo: "El gran teatro del mundo",
      autor: "Pedro Calderón de la Barca",
      anio: "1636",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Auto sacramental alegórico en que el Autor, que representa a Dios, convoca a los personajes del mundo para representar una comedia en el gran teatro de la vida. El Rey, la Discreción, la Hermosura, el Rico, el Labrador y el Pobre reciben sus papeles y los interpretan según su libertad, bajo la mirada del Mundo y la Ley de Gracia. La obra reflexiona sobre la fugacidad de la vida y el valor de obrar bien, y se acompaña de una loa."},
      porque: {"es":"Un texto corto para quien quiere pensar el sentido de su papel en la vida. Plantea con sencillez que cada uno recibe su parte y responde por cómo la representa, no por si le tocó ser rey o labrador, y esa idea consuela y exige a la vez.","en":"A short text for anyone who wants to think about the meaning of his part in life. It states simply that each person receives a role and answers for how he plays it, not for whether he was cast as king or farmer, and that idea both consoles and demands."},
      imagen: {"src": "img/portadas/calderon-el-gran-teatro-del-mundo.jpg", "credito": {"es": "Peter Paul Rubens, «Victoria de la Eucaristía sobre el paganismo» (boceto), siglo XVII", "en": "Peter Paul Rubens, “Victory of the Eucharist over Paganism” (modello), 17th century"}, "url": "https://commons.wikimedia.org/wiki/File:Victory_of_the_Eucharist_over_Paganism_-_modello.jpg"},
      citas: [
        "Obrar bien, que Dios es Dios.",
        "Con cualquier papel se gana, que toda la vida humana representaciones es. Y la comedia acabada ha de cenar a mi lado el que haya representado, sin haber errado en nada, su parte más acertada; allí igualaré a los dos.",
        "Solo no vestiré al pobre porque es papel de desnudo, porque ninguno después se queje de que no tuvo para hacer bien su papel todo el adorno que pudo, pues el que bien no le hiciere será por defecto suyo, no mío."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_Gran_Teatro_del_Mundo"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El_Gran_Teatro_del_Mundo"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El_Gran_Teatro_del_Mundo"}],
      fuente: {"texto": "Transcripción de es.wikisource.org; la página no identifica la edición (dominio público)", "url": "https://es.wikisource.org/wiki/El_Gran_Teatro_del_Mundo"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-gran-teatro-del-mundo"},
      parecidos: ["calderon-amor-honor-y-poder", "calderon-casa-con-dos-puertas", "calderon-el-alcalde-de-zalamea"]
    },
    {
      id: "calderon-la-vida-es-sueno",
      titulo: "La vida es sueño",
      autor: "Pedro Calderón de la Barca",
      anio: "1636",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Segismundo, príncipe de Polonia, ha vivido encerrado en una torre desde su nacimiento porque su padre, el rey Basilio, leyó en los astros que sería un tirano. Cuando el rey decide ponerlo a prueba, el joven pasa de la prisión a palacio y de allí a una nueva incertidumbre sobre lo real y lo soñado. Entre la intriga de Rosaura, Astolfo y Estrella, Calderón reflexiona sobre el destino, la libertad y el obrar bien."},
      porque: {"es":"Es la obra para quien alguna vez dudó de si lo que vive es real, o si merece la pena obrar bien aunque todo pase. Segismundo aprende a actuar con juicio ante lo incierto, y esa respuesta, dada hace siglos, sigue sirviendo a quien se siente perdido.","en":"The play for anyone who has ever doubted whether what he lives is real, or whether it is worth doing right when everything passes. The prince learns to act with judgment in the face of uncertainty, and that answer, given centuries ago, still serves those who feel lost."},
      imagen: {"src": "img/portadas/calderon-la-vida-es-sueno.jpg", "credito": {"es": "Caspar David Friedrich, «Mañana en el Riesengebirge», 1810-1811", "en": "Caspar David Friedrich, “Morning in the Riesengebirge”, 1810-1811"}, "url": "https://commons.wikimedia.org/wiki/File:Caspar_David_Friedrich,_Morgen_im_Riesengebirge.jpg"},
      citas: [
        "¿Qué es la vida? Un frenesí: / ¿qué es la vida? Una ilusión, / una sombra, una ficción, / y el mayor bien es pequeño; / que toda la vida es sueño, / y los sueños sueños son.",
        "pues el delito mayor / del hombre es haber nacido.",
        "Mas sea verdad o sueño, / obrar bien es lo que importa; / si fuere verdad, por serlo; / si no, por ganar amigos / para cuando despertemos.",
        "Que estoy soñando, y que quiero / obrar bien, pues no se pierde / el hacer bien, aun en sueños.",
        "Sueña el rey que es rey, y vive / con este engaño mandando, / disponiendo y gobernando; / y este aplauso, que recibe / prestado, en el viento escribe; / y en cenizas le convierte / la muerte (¡desdicha fuerte!)"
      ],
      archivos: {"epub": "libros/calderon-la-vida-es-sueno.epub", "pdf": "libros/calderon-la-vida-es-sueno.pdf"},
      fuente: {"texto": "Edición de Marcelino Menéndez y Pelayo (Teatro selecto, tomo 1, Madrid, 1881), según Project Gutenberg, libro n.º 54436 (dominio público)", "url": "https://www.gutenberg.org/ebooks/54436"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-vida-es-sueno"},
      editorial: {"es": "Edición digital de Proyecto Fénix de La vida es sueño, con la lista de personajes, las tres jornadas, sus 41 escenas y 3.328 versos; con ortografía y acentuación actualizadas sin cambiar ninguna palabra ni la métrica, y los nombres de los hablantes completos. Se omiten las notas de Menéndez y Pelayo. Preparada con ayuda de inteligencia artificial y revisada contra la fuente. Edición al cuidado de Tomás Alcalde.", "en": "Proyecto Fénix digital edition of La vida es sueño (Life Is a Dream), with the list of characters, the three acts, their 41 scenes and 3,328 lines of verse; spelling and accents updated without changing any word or the meter, and the speakers' names written out in full. The notes of Menéndez y Pelayo are omitted. Prepared with the help of artificial intelligence and checked against the source. Edited by Tomás Alcalde."},
      parecidos: ["calderon-amor-honor-y-poder", "calderon-casa-con-dos-puertas", "calderon-el-alcalde-de-zalamea"]
    },
    {
      id: "teresa-castillo-interior",
      titulo: "Castillo interior",
      autor: "Santa Teresa de Jesús",
      anio: "1577",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "Santa Teresa describe el alma como un castillo todo de diamante, con muchas moradas y, en el centro, la morada del Rey. El libro recorre las siete moradas, desde la entrada, que es la oración, hasta aquella donde el alma vive unida a Dios, y en cada una va diciendo qué se vive, qué estorba y cómo se avanza. Lo escribió en 1577, por mandato de su confesor, para sus hermanas carmelitas, y lo llenó de comparaciones sencillas: el gusano de seda y la mariposa, las dos fuentes que llenan sus pilones, el agua que cae del cielo en un río.", "en": "Saint Teresa of Ávila describes the soul as a castle made entirely of diamond, with many dwelling places and, at its center, the place where the King dwells. The book walks through the seven dwelling places, from the entrance, which is prayer, to the one where the soul lives united with God, and in each it says what is lived there, what gets in the way and how to move forward. She wrote it in 1577, at her confessor's command, for her Carmelite sisters, and filled it with homely comparisons: the silkworm and the butterfly, the two fountains filling their basins, the rain falling into a river."},
      porque: {"es":"Es el libro para quien reza y siente que no avanza, o no sabe por dónde empezar. Teresa no promete atajos: dice que la puerta del castillo es la oración, que sin humildad y conocimiento propio no se llega lejos, y que lo que importa no es pensar mucho, sino amar mucho. Se lee con calma, una morada por vez, con la sencillez con que ella escribe.","en":"The book for anyone who prays and feels he is getting nowhere, or does not know where to begin. Teresa promises no shortcuts: she says the door of the castle is prayer, that without humility and self-knowledge one does not get far, and that what matters is not to think much but to love much. It is best read slowly, one dwelling place at a time, in the plain voice in which she writes."},
      imagen: {"src": "img/portadas/teresa-castillo-interior.jpg", "credito": {"es": "El Greco, «Vista de Toledo», h. 1599-1600", "en": "El Greco, “View of Toledo”, c. 1599-1600"}, "url": "https://commons.wikimedia.org/wiki/File:El_Greco_-_View_of_Toledo_-_Google_Art_Project.jpg"},
      citas: [
        "considerar nuestra alma, como un castillo todo de un diamante, o muy claro cristal, a donde hay muchos aposentos; ansí como en el cielo hay muchas moradas.",
        "la puerta para entrar en este Castillo es la oración",
        "no está la cosa en pensar mucho, sino en amar mucho, y ansí lo que más os dispertare a amar, eso haced.",
        "porque Dios es suma verdad, y la humildad es andar en verdad",
        "el Señor no mira tanto la grandeza de las obras, como el amor con que se hacen"
      ],
      archivos: {"epub": "libros/teresa-castillo-interior.epub", "pdf": "libros/teresa-castillo-interior.pdf"},
      fuente: {"texto": "Edición de Vicente de la Fuente en los Escritos de Santa Teresa, tomo I (Biblioteca de Autores Españoles, tomo 53, Madrid, 1861), según la digitalización de Internet Archive (dominio público)", "url": "https://archive.org/details/escritosdesanta00jesgoog"},
      delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/castillo-interior-las-moradas"},
      editorial: {"es": "Edición digital de Proyecto Fénix de Castillo interior (Las Moradas), con el prólogo, las siete moradas con sus 27 capítulos y sumarios, y el epílogo; con ortografía y acentuación actualizadas sin cambiar ninguna palabra, notas al pie con el lugar de las citas de la Escritura y el latín traducido con la Biblia de Navarra. Se omiten las notas y variantes de De la Fuente. Preparada con ayuda de inteligencia artificial y revisada contra la fuente y contra una segunda edición. Edición al cuidado de Tomás Alcalde.", "en": "Proyecto Fénix digital edition of Castillo interior (The Interior Castle, or The Mansions), with the prologue, the seven dwelling places with their 27 chapters and chapter summaries, and the epilogue; spelling and accents updated without changing any word, footnotes giving the place of each quotation from Scripture, and the Latin translated with the Navarre Bible. The notes and variants of De la Fuente are omitted. Prepared with the help of artificial intelligence and checked against the source and against a second edition. Edited by Tomás Alcalde."},
      parecidos: ["historia-de-un-alma", "imitacion-de-cristo", "marmion-vida-del-alma", "teresa-camino-de-perfeccion"]
    },
    {
      id: "moro-dialogo-sobre-la-conciencia",
      titulo: "Diálogo sobre la conciencia",
      autor: "Margarita Roper, Tomás Moro y Alicia Alington",
      anio: "1534",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "Tomás Moro está preso en la Torre de Londres. Alicia Alington escribe a su hermanastra Margarita Roper para contarle que el lord canciller espera que Moro preste el juramento. Margarita le muestra la carta a su padre y relata el diálogo que sigue. Las dos cartas de agosto de 1534 muestran cómo Moro pondera la autoridad y la opinión de los demás sin delegar el juicio de su conciencia.", "en": "Thomas More is imprisoned in the Tower of London. Alice Alington writes to her stepsister Margaret Roper to tell her that the Lord Chancellor expects More to take the oath. Margaret shows her father the letter and recounts the dialogue that follows. The two letters from August 1534 show how More weighs authority and the judgment of others without handing over his conscience."},
      porque: {"es": "Para quien quiera leer a Tomás Moro en conversación con su hija, no solo en una biografía. Entre dos fábulas, un caso de jurado y el miedo a perder la vida, la discusión no pierde su humor ni su afecto.", "en": "Read Thomas More in conversation with his daughter, not just in a biography. Through two fables, a jury case and the fear of losing his life, the discussion retains its humour and affection."},
      imagen: {"src": "img/portadas/moro-dialogo-sobre-la-conciencia.jpg", "credito": {"es": "Hans Holbein el Joven, Margarita Roper, 1535–1536, The Metropolitan Museum of Art", "en": "Hans Holbein the Younger, Margaret Roper, 1535–36, The Metropolitan Museum of Art"}, "url": "https://commons.wikimedia.org/wiki/File:Margaret_More_(1505%E2%80%931544),_Wife_of_William_Roper_MET_DP331439.jpg"},
      citas: ["El paso de mi pobre alma vale más que toda buena compañía.", "No puede suceder sino lo que Dios quiera."],
      archivos: {"epub": "libros/moro-dialogo-sobre-la-conciencia.epub", "pdf": "libros/moro-dialogo-sobre-la-conciencia.pdf"},
      fuente: {"texto": "The Workes of Sir Thomas More Knyght, ed. William Rastell, Londres, 1557, pp. 1433–1443, con apoyo de la transcripción de las cartas 205–206.", "url": "https://thomasmorestudies.org/wp-content/uploads/2020/08/Dialogue_on_Conscience.pdf"},
      editorial: {"es": "Traducción de Proyecto Fénix preparada con asistencia de inteligencia artificial. Incluye las dos cartas completas. Rastell dejó constancia de que se desconoce si la segunda fue escrita por Margarita o por Moro en nombre de su hija. Selección de lectura espiritual de Delibris.", "en": "Proyecto Fénix translation prepared with AI assistance. It includes both letters in full. Rastell noted that it was not known whether Margaret wrote the reply or whether More wrote in his daughter's name. Included in DeLibris's spiritual reading list."},
      parecidos: ["teresa-camino-de-perfeccion", "imitacion-de-cristo"]
    },
    {
      id: "teresa-camino-de-perfeccion",
      titulo: "Camino de perfección",
      autor: "Santa Teresa de Jesús",
      anio: "1566",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "Santa Teresa escribe para las monjas de su primer convento, San José de Ávila, un manual de oración: cómo vivir para que la oración sea posible y cómo rezar. Primero pide lo que prepara el alma, el amor entre las hermanas, el desasimiento y la humildad; luego explica qué es la oración mental y la vocal, el recogimiento y la quietud, y comenta el Padrenuestro petición por petición. Lo escribió hacia 1566, por mandato de su confesor, en lenguaje de conversación, y llenó las páginas de comparaciones sencillas: la ciudad cercada que se defiende con oración, la fuente de agua viva al final del camino, el palacio dentro del alma donde está el Rey.", "en": "Saint Teresa of Ávila wrote for the nuns of her first convent, San José in Ávila, a manual of prayer: how to live so that prayer becomes possible, and how to pray. She begins with what prepares the soul, love among the sisters, detachment and humility; then she explains what mental and vocal prayer are, recollection and quiet, and comments on the Our Father petition by petition. She wrote it around 1566, at her confessor's command, in the language of conversation, and filled its pages with plain comparisons: the besieged city defended by prayer, the fountain of living water at the end of the road, the palace within the soul where the King dwells."},
      porque: {"es": "Es el libro para quien quiere aprender a rezar de verdad y no sabe qué hacer cuando se pone a orar. Teresa no te pide que pienses mucho ni que sientas algo: te pide que mires a Cristo, que no te canses de empezar y que ames a quien tienes al lado. Desde el capítulo 27 te acompaña a rezar el Padrenuestro frase por frase, de modo que lo que dices cada día se vuelve conversación. Se lee de a poco, un capítulo por vez.", "en": "The book for anyone who wants to learn to pray for real and does not know what to do when he sits down to pray. Teresa does not ask you to think much or to feel anything: she asks you to look at Christ, not to tire of beginning again, and to love the person beside you. From chapter 27 on she walks you through the Our Father phrase by phrase, so that what you say every day becomes a conversation. It is best read a little at a time, one chapter at a time."},
      imagen: {"src": "img/portadas/teresa-camino-de-perfeccion.jpg", "credito": {"es": "Aureliano de Beruete, «Una puerta en las murallas de Ávila», 1909", "en": "Aureliano de Beruete, “A gate in the walls of Ávila”, 1909"}, "url": "https://commons.wikimedia.org/wiki/File:Una_puerta_en_las_murallas_de_Ávila.jpg"},
      citas: [
        "una grande y muy determinada determinación de no parar hasta llegar a ella, venga lo que viniere, suceda lo que sucediere, trabájese lo que se trabajare, mormure quien mormurare",
        "No es, hermanas mías, no es tiempo de tratar con Dios negocios de poca importancia.",
        "No os pido ahora que penséis en Él, ni que saquéis muchos concetos, ni que hagáis grandes y delicadas consideraciones con vuestro entendimiento; no os pido más de que le miréis.",
        "Esta es oración mental, hijas mías, entender estas verdades."
      ],
      archivos: {"epub": "libros/teresa-camino-de-perfeccion.epub", "pdf": "libros/teresa-camino-de-perfeccion.pdf"},
      fuente: {"texto": "Edición del padre Silverio de Santa Teresa, Obras de Santa Teresa de Jesús, tomo III, Camino de perfección (Biblioteca Mística Carmelitana, Burgos, 1916), según el códice de Valladolid y la digitalización de Internet Archive (dominio público)", "url": "https://archive.org/details/BMC3ObrasDeSantaTeresaDeJessTomoIIICaminoDePerfecciin"},
      delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/camino-de-perfeccion-0"},
      editorial: {"es": "Edición digital de Proyecto Fénix de Camino de perfección (códice de Valladolid), con el argumento, la protestación, el prólogo y los 42 capítulos con sus sumarios; con ortografía y acentuación actualizadas sin cambiar ninguna palabra, notas al pie con el lugar de las citas de la Escritura y el latín traducido con la Biblia de Navarra. Se omiten las notas, variantes e introducciones del padre Silverio y el texto de la primera redacción (El Escorial). Preparada con ayuda de inteligencia artificial y revisada contra la fuente, contra una segunda lectura del escaneo y contra una edición de contraste. Edición al cuidado de Tomás Alcalde.", "en": "Proyecto Fénix digital edition of Camino de perfección (The Way of Perfection, Valladolid codex), with the general argument, the protestation, the prologue and the 42 chapters with their summaries; with spelling and accentuation updated without changing a single word, footnotes giving the place of the Scripture quotations, and the Latin translated with the Navarre Bible. Father Silverio's notes, variants and introductions, and the text of the first version (El Escorial), are omitted. Prepared with the help of artificial intelligence and checked against the source, against a second reading of the scan and against a comparison edition. Edition by Tomás Alcalde."},
      parecidos: ["teresa-castillo-interior", "teresa-de-jesus-libro-de-la-vida"]
    },
    {
      id: "juan-de-la-cruz-noche-oscura",
      titulo: "Noche oscura",
      autor: "San Juan de la Cruz",
      anio: "h. 1584-1585",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "San Juan de la Cruz explica en este libro su poema «En una noche oscura», ocho canciones sobre la salida del alma, de noche y sin ser vista, al encuentro del Amado. Cuenta las dos purificaciones por las que Dios lleva al alma: la noche del sentido, con las imperfecciones de los principiantes y las señales de que Dios los va pasando a la contemplación, y la noche del espíritu, más honda, hasta la unión de amor. Lo escribió hacia 1584-1585 y quedó inconcluso: el comentario se detiene en la tercera canción, tras declararla en general.", "en": "Saint John of the Cross explains in this book his poem “In a dark night”, eight stanzas about the soul going out, at night and unseen, to meet the Beloved. He tells of the two purifications by which God leads the soul: the night of the senses, with the imperfections of beginners and the signs that God is bringing them into contemplation, and the deeper night of the spirit, up to union of love. He wrote it around 1584-1585 and left it unfinished: the commentary stops at the third stanza, after a general commentary on it."},
      porque: {"es": "Para quien reza desde hace tiempo y ya no halla gusto ni consuelo, y se pregunta si ha dejado de avanzar. El santo dice que esa sequedad puede ser obra de Dios, da tres señales para reconocerla y enseña cómo portarse en ella. Es un libro exigente que se lee despacio, un capítulo por vez.", "en": "For anyone who has prayed for a long time and no longer finds taste or consolation, and wonders whether he has stopped advancing. The saint says that dryness can be God's own work, gives three signs for recognizing it and teaches how to behave in it. It is a demanding book, best read slowly, one chapter at a time."},
      imagen: {"src": "img/portadas/juan-de-la-cruz-noche-oscura.jpg", "credito": {"es": "Caspar David Friedrich, «Dos hombres contemplando la luna», h. 1819-1820", "en": "Caspar David Friedrich, “Two Men Contemplating the Moon”, c. 1819-1820"}, "url": "https://commons.wikimedia.org/wiki/File:Caspar_David_Friedrich_-_Two_Men_Contemplating_the_Moon_-_Google_Art_Project.jpg"},
      citas: [
        "la contemplación no es otra cosa que una infusión secreta, pacífica y amorosa de Dios",
        "llamando noche oscura con harta propiedad a este camino estrecho",
        "esta es la teología mística, que llaman los teólogos sabiduría secreta",
        "el amor solo que en este tiempo arde, solicitando el corazón por el Amado, es el que mueve y guía al alma entonces",
        "la purgación del sentido solo es puerta y principio de contemplación para la del espíritu"
      ],
      archivos: {"epub": "libros/juan-de-la-cruz-noche-oscura.epub", "pdf": "libros/juan-de-la-cruz-noche-oscura.pdf"},
      fuente: {"texto": "Edición crítica del P. Gerardo de San Juan de la Cruz, Obras del místico doctor San Juan de la Cruz, tomo II (Toledo, 1912), según la digitalización de Internet Archive (dominio público)", "url": "https://archive.org/details/obrasdelmisticod02john"},
      editorial: {"es": "Edición digital de Proyecto Fénix de Noche oscura, con el argumento, las ocho canciones, el libro primero (14 capítulos) y el libro segundo (25 capítulos), cada capítulo con su epígrafe; con ortografía y acentuación actualizadas sin cambiar ninguna palabra, notas al pie con el lugar de las citas de la Escritura y el latín traducido con la Biblia de Navarra. Se omiten las notas, variantes e introducción del editor. La obra quedó inconclusa y se edita tal como se conserva. Preparada con ayuda de inteligencia artificial y revisada contra la fuente y contra otras dos lecturas del texto. Edición al cuidado de Tomás Alcalde.", "en": "Proyecto Fénix digital edition of Noche oscura (Dark Night), with the argument, the eight stanzas, the first book (14 chapters) and the second book (25 chapters), each chapter with its heading; spelling and accents updated without changing any word, footnotes giving the place of each quotation from Scripture and the Latin translated with the Navarre Bible. The editor's notes, variants and introduction are omitted. The work was left unfinished and is edited as it survives. Prepared with the help of artificial intelligence and checked against the source and against two other readings of the text. Edited by Tomás Alcalde."},
      parecidos: ["juan-de-la-cruz-cantico-espiritual", "teresa-castillo-interior", "historia-de-un-alma", "combate-espiritual"]
    },
    {
      id: "juan-de-la-cruz-cantico-espiritual",
      titulo: "Cántico espiritual",
      autor: "San Juan de la Cruz",
      anio: "1584-1586",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "San Juan de la Cruz explica en este libro su poema «¿A dónde te escondiste, Amado?», cuarenta canciones del alma Esposa que sale tras su Amado herida de amor: lo busca por montes y riberas, lo pregunta a las criaturas, y llega por fin a la unión de amor que él llama matrimonio espiritual. Verso por verso, el santo declara el camino de la oración, desde los principiantes hasta los perfectos. El poema nació en la cárcel de Toledo, hacia 1578, y la declaración la escribió en 1584, a petición de la madre Ana de Jesús, priora de las carmelitas descalzas de Granada; esta es la segunda redacción, que rehízo hacia 1585-1586.", "en": "Saint John of the Cross explains in this book his poem “Where have you hidden, Beloved?”, forty stanzas in which the soul as Bride goes out after her Beloved, wounded with love: she seeks him over mountains and riverbanks, asks the creatures about him, and finally reaches the union of love that he calls spiritual marriage. Verse by verse, the saint sets out the way of prayer, from beginners to the perfect. The poem was born in the prison of Toledo, around 1578, and he wrote the commentary in 1584 at the request of Mother Ana de Jesús, prioress of the Discalced Carmelites of Granada; this is the second version, which he reworked around 1585-1586."},
      porque: {"es": "Para quien reza y siente que Dios se le esconde, y se pregunta si debe buscarlo o esperar. El santo responde que lo busques dentro de ti, donde Él mora, y que no te contentes con nada menos que con Él. Es un libro de poesía y de doctrina que se lee despacio, una canción por vez, empezando por el poema.", "en": "For anyone who prays and feels that God is hiding from them, and wonders whether to seek him or wait. The saint answers that you should seek him within yourself, where he dwells, and not settle for anything less than him. It is a book of poetry and doctrine, best read slowly, one stanza at a time, starting with the poem."},
      imagen: {"src": "img/portadas/juan-de-la-cruz-cantico-espiritual.jpg", "credito": {"es": "Gustave Courbet, «El ciervo acorralado» (Le Cerf à l'eau, dit Le Cerf forcé), 1861", "en": "Gustave Courbet, “The Stag at the Water, or The Cornered Stag” (Le Cerf à l'eau, dit Le Cerf forcé), 1861"}, "url": "https://commons.wikimedia.org/wiki/File:The_Stag_at_the_Water_or_The_Cornered_Stag_(Gustave_Courbet)-WUS-08736.jpg"},
      citas: [
        "¿quién podrá escribir lo que a las almas amorosas donde Él mora hace entender?",
        "se conocerá el que de veras ama a Dios, si con ninguna cosa menos que Él se contenta",
        "el mirar de Dios es amar",
        "las llama la música callada y la soledad sonora, la cual dice que es su Amado",
        "tú misma eres el aposento donde Él mora"
      ],
      archivos: {"epub": "libros/juan-de-la-cruz-cantico-espiritual.epub", "pdf": "libros/juan-de-la-cruz-cantico-espiritual.pdf"},
      fuente: {"texto": "Edición crítica del P. Gerardo de San Juan de la Cruz, Obras del místico doctor San Juan de la Cruz, tomo II (Toledo, 1912), según la digitalización de Internet Archive (dominio público)", "url": "https://archive.org/details/obrasdelmisticod02john"},
      delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/cantico-espiritual-0"},
      editorial: {"es": "Edición digital de Proyecto Fénix del Cántico espiritual (segunda redacción), con el prólogo, las cuarenta canciones del poema, el argumento y la declaración de cada canción con las anotaciones del santo; con ortografía y acentuación actualizadas sin cambiar ninguna palabra, notas al pie con el lugar de las citas de la Escritura y el latín traducido con la Biblia de Navarra. Se omiten las notas, variantes e introducción del editor. Preparada con ayuda de inteligencia artificial y revisada contra la fuente y contra otras dos lecturas del texto. Edición al cuidado de Tomás Alcalde.", "en": "Proyecto Fénix digital edition of the Cántico espiritual (Spiritual Canticle, second redaction), with the prologue, the forty stanzas of the poem, the argument and the commentary on each stanza with the saint's annotations; spelling and accents updated without changing any word, footnotes giving the place of each quotation from Scripture and the Latin translated with the Navarre Bible. The editor's notes, variants and introduction are omitted. Prepared with the help of artificial intelligence and checked against the source and against two other readings of the text. Edited by Tomás Alcalde."},
      parecidos: ["juan-de-la-cruz-noche-oscura", "teresa-castillo-interior", "teresa-camino-de-perfeccion"]
    },
    {
      id: "calderon-el-magico-prodigioso",
      titulo: "El mágico prodigioso",
      autor: "Pedro Calderón de la Barca",
      anio: "1637",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Drama religioso ambientado en Antioquía. Cipriano, estudioso de la filosofía y de las ciencias ocultas, se enamora de Justina, una joven cristiana, y recurre al Demonio para vencer su resistencia. Mientras los rivales Floro y Lelio y los criados Moscón y Clarín aportan el contrapunto cómico, la obra confronta la ambición del saber, el poder del mal y la fuerza de una voluntad que no cede."},
      porque: {"es":"Sirve a quien quiere ver el drama de la ambición intelectual separada de la humildad. Cipriano busca saberlo todo y se topa con algo que su ciencia no explica, y la obra deja ver cómo un hombre puede ser cambiado por lo que no logra dominar.","en":"Suited to anyone who wants to see the drama of intellectual ambition cut off from humility. The scholar wants to know everything and runs into something his learning cannot explain, and the play shows how a man can be changed by what he fails to master."},
      imagen: {"src": "img/portadas/calderon-el-magico-prodigioso.jpg", "credito": {"es": "Menologio de Basilio II, «San Cipriano y santa Justina», h. 1000", "en": "Menologion of Basil II, “Saints Cyprian and Justina”, c. 1000"}, "url": "https://commons.wikimedia.org/wiki/File:Cyprian_and_Justina_(Menologion_of_Basil_II).jpg"},
      citas: [
        "Pensar que hay un Dios, / suma bondad, suma gracia, / todo vista, todo manos, / infalible, que no engaña, / superior, que no compite, / Dios a quien ninguno iguala, / un principio sin principio,",
        "Lo que ofrecí está en mi mano, / pero lo que tú me ofreces / no está en la tuya, pues hallo / que sobre el libre albedrío / ni hay conjuros ni hay encantos.",
        "Desconfiarme es en vano, / aunque pensé; que aunque es llano / que el pensar es empezar, / no está en mi mano el pensar, / y está el obrar en mi mano.",
        "No fuera libre albedrío / si se dejara forzar."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_m%C3%A1gico_prodigioso"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El_m%C3%A1gico_prodigioso"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El_m%C3%A1gico_prodigioso"}],
      fuente: {"texto": "Transcripción de es.wikisource.org; la página no identifica la edición (dominio público)", "url": "https://es.wikisource.org/wiki/El_m%C3%A1gico_prodigioso"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-magico-prodigioso"},
      parecidos: ["calderon-amor-honor-y-poder", "calderon-casa-con-dos-puertas", "calderon-el-alcalde-de-zalamea"]
    },
    {
      id: "calderon-no-hay-burlas-con-el-amor",
      titulo: "No hay burlas con el amor",
      autor: "Pedro Calderón de la Barca",
      anio: "1637",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia de enredo en la que don Alonso y don Juan cortejan a las hijas de don Pedro Enríquez, doña Leonor y doña Beatriz, una de ellas aficionada a la erudición y desdeñosa con los galanes. Entre ardides, fingimientos y celos, y con la ayuda del gracioso Moscatel y de la criada Inés, los jóvenes descubren que el amor no admite juegos. La obra es una sátira amable de la afectación y la pedantería."},
      porque: {"es":"Una comedia para sonreír con las vanidades del saber. Muestra a quien presume de despreciar el amor tropezando con él, y es una lectura grata para quien guarda cierta sospecha hacia el que todo lo explica y poco se deja conmover.","en":"A comedy for smiling at the vanities of learning. It shows the person who boasts of scorning love stumbling right into it, and makes pleasant reading for anyone with some suspicion of the one who explains everything and lets himself be moved by little."},
      imagen: {"src": "img/portadas/calderon-no-hay-burlas-con-el-amor.jpg", "credito": {"es": "Peter Paul Rubens, «El jardín del amor», h. 1633", "en": "Peter Paul Rubens, “The Garden of Love”, c. 1633"}, "url": "https://commons.wikimedia.org/wiki/File:El_Jardín_del_Amor_(Rubens).jpg"},
      citas: [
        "Mar es amor en rigor; / luego en placer y en pesar, / si no hay burlas con el mar, / no hay burlas con el amor.",
        "¿qué acción, qué pasión, qué afecto, / decid, si no es amor, es / el que al hombre da valor, / el que le hace liberal, / cuerdo y galán?",
        "como eres (en el abismo / de amor jugando a dos manos, / potente rey de romanos) / mal vencedor de ti mismo"
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/No_hay_burlas_con_el_amor"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=No_hay_burlas_con_el_amor"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=No_hay_burlas_con_el_amor"}],
      fuente: {"texto": "Transcripción de es.wikisource.org; la página no identifica la edición (dominio público)", "url": "https://es.wikisource.org/wiki/No_hay_burlas_con_el_amor"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/no-hay-burlas-con-el-amor"},
      parecidos: ["calderon-amor-honor-y-poder", "calderon-casa-con-dos-puertas", "calderon-el-alcalde-de-zalamea"]
    },
    {
      id: "calderon-el-alcalde-de-zalamea",
      titulo: "El alcalde de Zalamea",
      autor: "Pedro Calderón de la Barca",
      anio: "1640",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Drama ambientado en tiempos de Felipe II. Pedro Crespo, un labrador rico y respetado, es elegido alcalde de Zalamea mientras una compañía de soldados se aloja en el pueblo, y una ofensa a su familia lo enfrenta con el capitán don Álvaro y con la autoridad militar de don Lope de Figueroa. La obra opone el honor de un hombre del pueblo al fuero de los soldados y se pregunta hasta dónde llega la justicia de quien la ejerce."},
      porque: {"es":"Para quien se pregunta qué hacer cuando la autoridad abusa. Pedro Crespo habla con firmeza y sin gritar, y su defensa de la dignidad de la gente común, hecha hace casi cuatrocientos años, sigue leyéndose con un nudo en la garganta.","en":"For anyone who asks what to do when authority abuses its power. The farmer speaks with firmness and without shouting, and his defense of the dignity of ordinary people, made nearly four hundred years ago, can still be read with a lump in the throat."},
      imagen: {"src": "img/portadas/calderon-el-alcalde-de-zalamea.jpg", "credito": {"es": "Diego Velázquez, «La rendición de Breda», 1634-1635", "en": "Diego Velázquez, “The Surrender of Breda”, 1634-1635"}, "url": "https://commons.wikimedia.org/wiki/File:Velázquez_-_de_Breda_o_Las_Lanzas_(Museo_del_Prado,_1634-35)FXD.jpg"},
      citas: [
        "Al Rey la hacienda y la vida se ha de dar; pero el honor es patrimonio del alma, y el alma sólo es de Dios.",
        "¡Cuántos, teniendo en el mundo algún defecto consigo, le han borrado por humildes; y cuántos, que no han tenido defecto, se le han hallado, por estar ellos mal vistos!",
        "Sé cortés sobre manera; sé liberal y partido, que el sombrero y el dinero son los que hacen los amigos.",
        "No hables mal de las mujeres; la más humilde, te digo, que es digna de estimación; porque al fin de ellas nacimos."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_alcalde_de_Zalamea"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El_alcalde_de_Zalamea"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El_alcalde_de_Zalamea"}],
      fuente: {"texto": "Transcripción de es.wikisource.org; la página no identifica la edición (dominio público)", "url": "https://es.wikisource.org/wiki/El_alcalde_de_Zalamea"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-alcalde-de-zalamea"},
      parecidos: ["calderon-amor-honor-y-poder", "calderon-casa-con-dos-puertas", "calderon-el-gran-teatro-del-mundo"]
    },
    {
      id: "lope-el-caballero-de-olmedo",
      titulo: "El caballero de Olmedo",
      autor: "Lope de Vega",
      anio: "1641",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Tragicomedia sobre el amor de don Alonso, caballero de Olmedo, por doña Inés, a quien conoce en la feria de Medina del Campo. Con la ayuda del criado Tello y de la alcahueta Fabia, don Alonso avanza en su pretensión, mientras el rival don Rodrigo lo observa con envidia y el rey don Juan II preside las fiestas. Lope parte de una antigua copla popular para construir una historia de amor, presagios y honor."},
      porque: {"es":"Una de las historias de amor más delicadas del teatro español, que cambia de tono hacia el final. Sirve a quien quiere sentir cómo una obra alegre se vuelve grave de a poco, con presagios que, vistos al releer, estaban desde el comienzo.","en":"One of the most delicate love stories of Spanish theater, which changes tone toward the end. It serves anyone who wants to feel how a cheerful play slowly turns grave, with omens that, seen on a second reading, were there from the beginning."},
      imagen: {"src": "img/portadas/lope-el-caballero-de-olmedo.jpg", "credito": {"es": "Francisco Prats y Velasco, «El rey Juan II de Castilla», 1848", "en": "Francisco Prats y Velasco, “King John II of Castile”, 1848"}, "url": "https://commons.wikimedia.org/wiki/File:El_rey_Juan_II_de_Castilla_(Museo_del_Prado).jpg"},
      citas: [
        "Que de noche le mataron / al caballero, / la gala de Medina, / la flor de Olmedo.",
        "Amor, no te llame amor / el que no te corresponde, / pues que no hay materia adonde / no imprima forma el favor.",
        "Las penas anticipadas / dicen que matan dos veces, / y a mí sola Inés me mata, / no como pena, que es gloria.",
        "¡Ay, riguroso estado, / ausencia mi enemiga, / que dividiendo el alma / puedes dejar la vida! / ¡Cuán bien por tus efetos / te llaman muerte viva, / pues das vida al deseo / y matas a la vista!"
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_caballero_de_Olmedo"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El_caballero_de_Olmedo"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El_caballero_de_Olmedo"}],
      fuente: {"texto": "Transcripción de es.wikisource.org; la página no identifica la edición (dominio público)", "url": "https://es.wikisource.org/wiki/El_caballero_de_Olmedo"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-caballero-de-olmedo"},
      parecidos: ["lope-de-vega-amor-pleito-y-desafio", "lope-de-vega-arte-nuevo-de-hacer-comedias", "lope-de-vega-ay-verdades-que-en-amor"]
    },
    {
      id: "velez-de-guevara-el-diablo-cojuelo",
      titulo: "El diablo cojuelo",
      autor: "Luis Vélez de Guevara",
      anio: "1641",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Novela satírica en forma de viaje: el estudiante don Cleofás Pérez Zambullo, que huye de la justicia por los tejados de Madrid, libera de una redoma al Diablo Cojuelo, y este, en agradecimiento, levanta los techos de la ciudad para mostrarle lo que ocurre dentro de las casas. Entre alguaciles, damas, poetas, médicos y enamorados, la obra retrata con ingenio los vicios y costumbres de la corte, y se divide en «trancos» en lugar de capítulos."},
      porque: {"es":"Para el lector con sentido del humor, que disfruta de la sátira ágil y de ver a la gente tal cual es cuando cree que nadie la mira. Es breve, vertiginoso y muy ingenioso en el lenguaje, y deja la sospecha, siempre actual, de que los vicios de la corte cambian poco de siglo en siglo.","en":"For readers with a sense of humour who enjoy quick satire and the sight of people as they really are when they think no one is watching. It is short, dizzying and wonderfully witty in its language, and it leaves the ever-current suspicion that the vices of the powerful change little from one century to the next."},
      imagen: {"src": "img/portadas/velez-de-guevara-el-diablo-cojuelo.jpg", "credito": {"es": "Tony Johannot, ilustración para «Le Diable boiteux», 1840", "en": "Tony Johannot, illustration for “Le Diable boiteux”, 1840"}, "url": "https://commons.wikimedia.org/wiki/File:Le_Diable_boiteux_par_Le_(...)Lesage_Alain-René_btv1b86002074.jpg"},
      citas: [
        "Y como es El Diablo Cojuelo, no lo reparto en capítulos, sino en trancos.",
        "Y levantando a los techos de los edificios, por arte diabólica, lo hojaldrado, se descubrió la carne del pastelón de Madrid",
        "En el mundo todos somos locos, los unos de los otros.",
        "Treguas que dan los cuidados a la vida, siendo común el silencio a las fieras y a los hombres; medida que a todos hace iguales."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/12457.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/12457"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 12457 (edición de Clásicos Castellanos de 1922, con prólogo y notas de Francisco Rodríguez Marín; dominio público)", "url": "https://www.gutenberg.org/ebooks/12457"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-diablo-cojuelo"},
      parecidos: ["cervantes-novelas-ejemplares", "cervantes-don-quijote", "swift-los-viajes-de-gulliver"]
    },
    {
      id: "swift-los-viajes-de-gulliver",
      titulo: "Los viajes de Gulliver",
      autor: "Jonathan Swift (trad. Ramón Máximo Spartal)",
      anio: "1726",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Lemuel Gulliver, cirujano de barco, relata cuatro viajes por tierras imaginarias: Liliput, donde todos son diminutos; Brobdingnag, un país de gigantes; la isla voladora de Laputa y sus vecinos; y la tierra de los houyhnhnms, caballos dotados de razón. Bajo la forma de un diario de viajero, Swift retrata con ironía las costumbres, la política y los vicios de la Europa de su tiempo. La edición de Wikisource reproduce la traducción de Spartal en la impresión de La Nación de 1914."},
      porque: {"es":"Se lee como aventura a cualquier edad, pero con los años se vuelve más afilado: Swift hace ver, desde la mirada de un viajero, lo pequeñas que pueden ser nuestras disputas y lo ridículo del orgullo. Sirve a quien quiere reírse de los poderosos y también un poco de sí mismo.","en":"It reads as an adventure at any age, but with the years it grows sharper: through a traveller's eyes, Swift shows how small our quarrels can be and how ridiculous pride looks. It suits anyone who wants to laugh at the powerful and, a little, at themselves."},
      imagen: {"src": "img/portadas/swift-los-viajes-de-gulliver.jpg", "credito": {"es": "James Gillray, «El rey de Brobdingnag y Gulliver», 1803", "en": "James Gillray, «The King of Brobdingnag and Gulliver», 1803"}, "url": "https://commons.wikimedia.org/wiki/File:The_King_of_Brobdingnag_and_Gulliver.%E2%80%93Vide._Swift%27s_Gulliver_Voyage_to_Brobdingnag.jpg"},
      citas: [
        "Finalmente me propuso esta extraña paradoja, esto es, que si alguno pudiese conseguir la producción de dos espigas de trigo o dos tallos de hierba en el mismo recinto de tierra donde antes se hubiese criado una sola, merecería más bien la estimación del género humano y haría un servicio más esencial a su país que no toda la casta de nuestros sublimes políticos.",
        "La ingratitud es allí un delito enorme, así como nos enseña la historia que en otros tiempos lo era entre algunas naciones virtuosas. Aquel, dicen ellos, que paga con malas obras a su mismo bienhechor, es preciso que sea un enemigo capital de todos los demás hombres.",
        "El uso de la palabra nos ha sido concedido para comunicarnos unos a otros nuestros pensamientos, y para instruirnos de lo que ignoramos.",
        "El mayor número de vuestros compatriotas forman una raza de insectos, la más perniciosa que jamás permitió la Naturaleza que se arrastrasen sobre la superficie de la tierra."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Viajes_de_Gulliver"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Viajes%20de%20Gulliver"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Viajes%20de%20Gulliver"}],
      fuente: {"texto": "Viajes de Gulliver, traducción de Ramón Máximo Spartal, Imprenta de La Nación, Buenos Aires, 1914, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Viajes_de_Gulliver"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/los-viajes-de-gulliver"},
      parecidos: ["swift-una-modesta-proposicion", "velez-de-guevara-el-diablo-cojuelo", "irving-rip-van-winkle"]
    },
    {
      id: "swift-una-modesta-proposicion",
      titulo: "Una modesta proposición",
      autor: "Jonathan Swift (trad. voluntarios de Wikisource)",
      anio: "1729",
      idioma: "es",
      categoria: "ensayo",
      recomendado: false,
      resumen: {"es": "Breve panfleto satírico en el que un supuesto economista propone, con fría seriedad, una solución al hambre y la miseria de las familias pobres de Irlanda. Swift adopta la voz de un razonador sin entrañas para denunciar, por contraste, la indiferencia de los poderosos y de los propietarios ante la pobreza del país. Es una de las piezas de ironía más célebres de la literatura inglesa y debe leerse como una crítica social y no como una propuesta en serio."},
      porque: {"es":"Para quien se indigna ante la pobreza y desconfía de quienes la explican con cifras frías. Son pocas páginas, y la ironía golpea más fuerte justamente porque el narrador no pestañea. Es un buen ejercicio para aprender a leer una sátira y a notar cuándo un razonamiento impecable parte de una premisa inhumana.","en":"For anyone who is angered by poverty and wary of those who explain it with cold figures. It runs only a few pages, and the irony hits harder precisely because the narrator never blinks. It is good practice in how to read satire and in noticing when flawless reasoning rests on an inhuman premise."},
      imagen: {"src": "img/portadas/swift-una-modesta-proposicion.jpg", "credito": {"es": "George Frederic Watts, «La hambruna irlandesa», 1850", "en": "George Frederic Watts, “The Irish Famine”, 1850"}, "url": "https://commons.wikimedia.org/wiki/File:George_Frederic_Watts_(1817-1904)_-_Irish_Famine_-_COMWG_132_-_Watts_Gallery.jpg"},
      citas: [
        "Es objeto de melancolía para aquellos, que caminan por esta gran ciudad, o viajan por el campo, cuando ven las calles, los caminos y los portales llenos de pordioseras del sexo femenino, seguidas por tres, cuatro o seis niños, todos ellos cubiertos de harapos y molestando a cada pasajero al pedirle una limosna.",
        "Me ha asegurado un sabio americano, que he conocido en Londres, que un niño saludable y bien alimentado es, al año de edad, un alimento de lo más delicioso y nutritivo, ya sea estofado, rostizado, horneado o hervido.",
        "Profeso, en la sinceridad de mi corazón, que no tengo el más mínimo interés personal en promover este necesario trabajo, no teniendo otro motivo que el bien público de mi país, al promover nuestro comercio, dando sustento a los infantes, aliviando a los pobres y proporcionando algún placer a los ricos.",
        "No tengo niños por los que pudiera planear ganar un sólo centavo; el menor de ellos contando con nueve años de edad, y mi esposa habiendo ya superado la edad de concebir."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Una_modesta_proposición"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Una%20modesta%20proposici%C3%B3n"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Una%20modesta%20proposici%C3%B3n"}],
      fuente: {"texto": "Traducción libre publicada en es.wikisource.org (licencia libre CC BY-SA); obra de 1729 en dominio público", "url": "https://es.wikisource.org/wiki/Una_modesta_proposici%C3%B3n"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/una-modesta-proposicion"},
      parecidos: ["swift-los-viajes-de-gulliver", "moratin-la-derrota-de-los-pedantes", "moratin-origenes-teatro-espanol"]
    },
    {
      id: "moratin-la-derrota-de-los-pedantes",
      titulo: "La derrota de los pedantes",
      autor: "Leandro Fernández de Moratín",
      anio: "1789",
      idioma: "es",
      categoria: "ensayo",
      recomendado: false,
      resumen: {"es": "Sátira literaria en prosa en la que Apolo y las Musas, perturbados por el alboroto de los malos poetas y críticos, se ven obligados a poner orden en el Parnaso. Moratín, joven todavía, se burla de los autores presuntuosos, los eruditos de mala fe y la pedantería que ahogaba la literatura de su época. El tono es ligero y burlón, con numerosas alusiones a escritores y polémicas de la España del siglo XVIII."},
      porque: {"es":"Para quien disfruta de la sátira literaria y quiere ver cómo un autor todavía muy joven se ríe de la pedantería. Sirve a estudiantes y aficionados al siglo XVIII español. Es ligera y breve, y recuerda algo que sigue vigente: la tentación de aparentar saber más de lo que se sabe.","en":"For readers who enjoy literary satire and want to see how a still very young author laughs at pedantry. It suits students and enthusiasts of eighteenth-century Spain. It is light and short, and it recalls something that has not gone out of date: the temptation to appear to know more than one does."},
      imagen: {"src": "img/portadas/moratin-la-derrota-de-los-pedantes.jpg", "credito": {"es": "Nicolas Poussin, «Apolo y las Musas (el Parnaso)», c. 1631-1633", "en": "Nicolas Poussin, «Apollo and the Muses (Parnassus)», c. 1631-1633"}, "url": "https://commons.wikimedia.org/wiki/File:Nicolas_Poussin_-_Apollo_and_the_Muses_(Parnassus)_-_WGA18307.jpg"},
      citas: [
        "Esta obra no necesita prólogo: por eso no le tiene. Necesitaba notas; pero el autor no ha querido ponérselas.",
        "Para ser buenos ciudadanos no es menester ser malos poetas.",
        "A todo crítico se le llamará envidioso, a toda prueba calumnia, a toda censura libelo, y a todo raciocinio personalidad.",
        "La falsa sabiduría, más funesta mil veces que la total ignorancia.",
        "La verdad, por más que se presente desaliñada y adusta, la verdad es el lenguaje de un buen ciudadano, y el que no la lleva en la boca como la concibe en el entendimiento, es indigno de vivir entre los hombres."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/La_derrota_de_los_pedantes_(1830)"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=La%20derrota%20de%20los%20pedantes%20%281830%29"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=La%20derrota%20de%20los%20pedantes%20%281830%29"}],
      fuente: {"texto": "Obras de Leandro Fernández de Moratín, tomo IV, Madrid, Aguado, 1830, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/La_derrota_de_los_pedantes_(1830)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-derrota-de-los-pedantes"},
      parecidos: ["moratin-el-si-de-las-ninas", "moratin-origenes-teatro-espanol", "swift-una-modesta-proposicion"]
    },
    {
      id: "moratin-el-si-de-las-ninas",
      titulo: "El sí de las niñas",
      autor: "Leandro Fernández de Moratín",
      anio: "1806",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia en tres actos que transcurre en una posada de Alcalá de Henares, donde doña Irene lleva a su hija Francisca para casarla con don Diego, un caballero maduro y acomodado. La joven, obediente, calla un afecto que tiene por otro, y una noche de equívocos y confidencias hace salir la verdad. Moratín defiende que los padres no deben imponer a las hijas un matrimonio sin su libre consentimiento. Es una de las comedias más representadas del teatro español del siglo XIX."},
      porque: {"es":"Una comedia que se lee en una tarde y que trata un asunto de hoy: lo que cuesta a los hijos callar, y lo que pierden los padres que deciden por ellos. Sirve a padres, hijos y a quien tenga que dar una respuesta que otros esperan escuchar de otra manera.","en":"A comedy that reads in an afternoon and deals with a matter of today: what it costs children to stay silent, and what parents lose when they decide for them. It serves parents, children, and anyone who has to give an answer others expect to hear differently."},
      imagen: {"src": "img/portadas/moratin-el-si-de-las-ninas.jpg", "credito": {"es": "Francisco de Goya, «El sí pronuncian y la mano alargan al primero que llega» (Caprichos, n.º 2), 1797-1799", "en": "Francisco de Goya, “They Say Yes and Give Their Hand to the First Comer” (Los Caprichos, no. 2), 1797-1799"}, "url": "https://commons.wikimedia.org/wiki/File:Museo_del_Prado_-_Goya_-_Caprichos_-_No._02_-_El_si_pronuncian_y_la_mano_alargan_al_primero_que_llega.jpg"},
      citas: [
        "Esto resulta del abuso de la autoridad, de la opresión que la juventud padece: estas son las seguridades que dan los padres y los tutores, y esto lo que se debe fiar en el sí de las niñas.",
        "Esto es lo que se llama criar bien a una niña; enseñarla a que desmienta y oculte las pasiones más inocentes con una pérfida disimulación. Las juzgan honestas luego que las ven instruidas en el arte de callar y mentir.",
        "Todo se las permite, menos la sinceridad. Con tal que no digan lo que sienten, con tal que finjan aborrecer lo que más desean, con tal que se presten a pronunciar, cuando se lo manden, un sí perjuro, sacrílego, origen de tantos escándalos, ya están bien criadas."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/50027.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/50027"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 50027 (edición de Barcelona, Librería Mayol, 1875; dominio público)", "url": "https://www.gutenberg.org/ebooks/50027"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-si-de-las-ninas"},
      parecidos: ["moratin-la-derrota-de-los-pedantes", "moratin-origenes-teatro-espanol", "duque-de-rivas-don-alvaro"]
    },
    {
      id: "irving-rip-van-winkle",
      titulo: "Rip Van Winkle",
      autor: "Washington Irving (trad. Carmen Torres Calderón Pinillos)",
      anio: "1819",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Cuento clásico de la literatura estadounidense, presentado como un manuscrito hallado entre los papeles del historiador Diedrich Knickerbocker. Rip Van Winkle, un aldeano holandés de las montañas Catskill, bonachón y poco amigo del trabajo, huye un día de las quejas de su mujer y se interna en el monte. Allí conoce a unos hombres extraños y se queda dormido. Al despertar descubre que el mundo ha cambiado más de lo que imagina."},
      porque: {"es":"Un cuento corto y amable, para una tarde tranquila, sobre alguien que se pierde de su propio tiempo. Le sirve especialmente a quien siente que los años pasan sin que los note, y deja una pregunta serena sobre qué permanece y qué cambia cuando uno se distrae del mundo.","en":"A short, friendly tale for a quiet afternoon, about a man who loses track of his own time. It is especially good for anyone who feels the years slipping by unnoticed, and it leaves a calm question about what stays and what changes when we stop paying attention to the world."},
      imagen: {"src": "img/portadas/irving-rip-van-winkle.jpg", "credito": {"es": "John Quidor, «El regreso de Rip Van Winkle», 1849", "en": "John Quidor, «The Return of Rip Van Winkle», 1849"}, "url": "https://commons.wikimedia.org/wiki/File:John_Quidor,_The_Return_of_Rip_Van_Winkle,_1849,_NGA_1104.jpg"},
      citas: [
        "Rip Van Winkle era, sin embargo, uno de aquellos felices mortales de disposición fácil y bobalicona que toman el mundo descuidadamente, comen con la misma indiferencia pan blanco o pan moreno a condición de evitarse la menor molestia, y preferirían morirse de hambre con un penique a trabajar por una libra.",
        "En realidad, Rip no era político: las transiciones de estados e imperios hacíanle muy poca mella; pero existía cierta clase de despotismo bajo el cual había gemido largo tiempo: el gobierno de las faldas.",
        "Yo no soy yo mismo, soy alguna otra persona; no estoy allá, no; ése es alguien que se ha metido dentro de mi piel."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Rip_Van_Winkle_(traducci%C3%B3n_de_Carmen_Torres_Calder%C3%B3n_Pinillos)"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Rip%20Van%20Winkle%20%28traducci%C3%B3n%20de%20Carmen%20Torres%20Calder%C3%B3n%20Pinillos%29"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Rip%20Van%20Winkle%20%28traducci%C3%B3n%20de%20Carmen%20Torres%20Calder%C3%B3n%20Pinillos%29"}],
      fuente: {"texto": "Traducción de Carmen Torres Calderón Pinillos en Cuentos clásicos del norte, segunda serie (1920), transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Rip_Van_Winkle_(traducción_de_Carmen_Torres_Calderón_Pinillos)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/rip-van-winkle-0"},
      parecidos: ["irving-cuentos-de-la-alhambra", "irving-la-leyenda-de-sleepy-hollow", "poe-metzengerstein"]
    },
    {
      id: "irving-la-leyenda-de-sleepy-hollow",
      titulo: "La leyenda del Valle Encantado",
      autor: "Washington Irving (trad. Carmen de Pinillos)",
      anio: "1820",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "En la aldea holandesa de Sleepy Hollow, a orillas del Hudson, el maestro Ichabod Crane, supersticioso y goloso, pretende la mano de la rica Katrina Van Tassel, y debe medirse con el rudo Brom Bones. Las veladas de la aldea se llenan de cuentos de aparecidos, en especial el del jinete sin cabeza que cabalga por el camino. Irving mezcla humor, costumbrismo y el gusto por lo misterioso en uno de los relatos más conocidos de la literatura norteamericana. Se edita aquí en la traducción de Carmen de Pinillos, de 1920."},
      porque: {"es":"Para leer en una noche de invierno, con una lámpara y sin apuro: mezcla el miedo suave del cuento de fogata con una sonrisa ante la vanidad del maestro. Sirve a quien busca un clásico breve y ameno, que recuerda cómo se contaban las historias en la aldea antes de las pantallas.","en":"Best read on a winter night, under a lamp and without hurry: it blends the gentle fear of a fireside tale with a smile at the schoolmaster's vanity. It suits anyone looking for a brief, enjoyable classic that recalls how stories were told in the village before screens."},
      imagen: {"src": "img/portadas/irving-la-leyenda-de-sleepy-hollow.jpg", "credito": {"es": "John Quidor, «El jinete sin cabeza persiguiendo a Ichabod Crane», 1858", "en": "John Quidor, «The Headless Horseman Pursuing Ichabod Crane», 1858"}, "url": "https://commons.wikimedia.org/wiki/File:John_Quidor_-_The_Headless_Horseman_Pursuing_Ichabod_Crane_-_Google_Art_Project.jpg"},
      citas: [
        "Si alguna vez anhelara yo un pacífico retiro donde huir del mundo y de sus distracciones y soñar en tranquila quietud todo el resto de una agitada existencia, nada respondería mejor a tal propósito que este escondido vallecito.",
        "Por más despierta que haya sido una persona antes de penetrar en la región de los sueños, es seguro que se apropiará en poco tiempo la influencia encantada del ambiente, volviéndose fantástica, fingiendo quimeras y viendo aparecidos.",
        "Son como aquellas fajas de agua tranquila que bordean algún tumultuoso arroyo, donde permanecen quietamente al ancla burbujas y pajas meciéndose con suavidad en su improvisado puerto sin ser molestadas por el flujo de la corriente.",
        "Todas las historias de duendes y espectros que había oído al crepúsculo, acudían ahora en tropel a su memoria."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/La_leyenda_del_Valle_Encantado_(traducción_de_Carmen_Torres_Calderón_Pinillos)"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=La%20leyenda%20del%20Valle%20Encantado%20%28traducci%C3%B3n%20de%20Carmen%20Torres%20Calder%C3%B3n%20Pinillos%29"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=La%20leyenda%20del%20Valle%20Encantado%20%28traducci%C3%B3n%20de%20Carmen%20Torres%20Calder%C3%B3n%20Pinillos%29"}],
      fuente: {"texto": "Cuentos clásicos del norte (Segunda serie), traducción de Carmen de Pinillos, 1920, transcrito en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/La_leyenda_del_Valle_Encantado_(traducci%C3%B3n_de_Carmen_Torres_Calder%C3%B3n_Pinillos)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-leyenda-de-sleepy-hollow"},
      parecidos: ["irving-cuentos-de-la-alhambra", "irving-rip-van-winkle", "poe-metzengerstein"]
    },
    {
      id: "moratin-origenes-teatro-espanol",
      titulo: "Orígenes del teatro español",
      autor: "Leandro Fernández de Moratín",
      anio: "1830",
      idioma: "es",
      categoria: "ensayo",
      recomendado: false,
      resumen: {"es": "Estudio histórico sobre el nacimiento y el desarrollo del teatro en España, desde los primeros ensayos en lengua romance hasta las vísperas de Lope de Vega. Moratín reúne un discurso histórico, un catálogo crítico de piezas dramáticas anteriores a Lope y una selección de obras de autores como Juan del Encina, Lope de Rueda y Juan de Timoneda. Es un texto de referencia para quien quiera conocer cómo se formó la escena que dio lugar al Siglo de Oro."},
      porque: {"es":"Para quien se interesa por el teatro y quiere saber de dónde viene el del Siglo de Oro. Reúne historia, catálogo y textos, de modo que sirve tanto de lectura como de obra de consulta. Conviene a estudiantes de literatura y a aficionados que quieren entender cómo se forma una tradición teatral antes de su época de oro.","en":"For anyone interested in the theatre who wants to know where the drama of the Golden Age came from. It combines history, catalogue and texts, so it works both as reading and as a reference book. It suits literature students and enthusiasts who want to understand how a theatrical tradition forms before its golden age."},
      imagen: {"src": "img/portadas/moratin-origenes-teatro-espanol.jpg", "credito": {"es": "Pieter Balten, «Representación de una farsa en una feria flamenca», c. 1570", "en": "Pieter Balten, “A Performance of a Farce at a Flemish Fair”, c. 1570"}, "url": "https://commons.wikimedia.org/wiki/File:Boerenkermis_met_een_opvoering_van_de_klucht_‘Een_cluyte_van_Plaeyerwater’_Een_opvoering_van_de_klucht_'Een_cluyte_van_Plaeyerwater'_op_een_Vlaamse_kermis.,_SK-A-2554_(cropped).jpg"},
      citas: [
        "Un sevillano, hombre del pueblo, sin maestros, sin estudios, aplicado a ganar la vida en un ejercicio mecánico, hizo en la escena española una innovación plausible, y abrió a los autores dramáticos un nuevo camino que no acertaron a seguir.",
        "Pero si es admirable la fecundidad de su fantasía, que nunca supo sujetar a los preceptos del arte, no es menos de maravillar que improvisando siempre, muchas veces acertó.",
        "El teatro español que, como ya se ha dicho, empezó en el templo, sujetaba a la ficción escénica los misterios de la Religión.",
        "Este idioma conservado en las obras estimables de los sabios que florecieron en aquella edad, fue corrompiéndose con mucha rapidez en boca del pueblo"
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Orígenes_del_teatro_español"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Or%C3%ADgenes%20del%20teatro%20espa%C3%B1ol"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Or%C3%ADgenes%20del%20teatro%20espa%C3%B1ol"}],
      fuente: {"texto": "Obras de D. Leandro Fernández de Moratín dadas a luz por la Real Academia de la Historia (Madrid, Aguado, 1830), transcripción de es.wikisource (dominio público)", "url": "https://es.wikisource.org/wiki/Or%C3%ADgenes_del_teatro_espa%C3%B1ol"},
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/origenes-del-teatro-espanol"},
      parecidos: ["moratin-el-si-de-las-ninas", "moratin-la-derrota-de-los-pedantes", "fernan-caballero-el-alcazar-de-sevilla"]
    },
    {
      id: "irving-cuentos-de-la-alhambra",
      titulo: "Cuentos de la Alhambra",
      autor: "Washington Irving (trad. Luis Lamarca)",
      anio: "1832",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Durante una estadía en Granada, un viajero norteamericano se instala en las salas del antiguo palacio nazarí y recoge las leyendas, las historias de moros y cristianos y las costumbres de quienes viven entre sus muros. El libro mezcla la crónica de viaje, el retrato de personajes locales y los relatos fantásticos ligados a cada torre y a cada patio. Es una puerta de entrada clásica a la imagen romántica de la España andaluza."},
      porque: {"es":"Para quien viajará a Granada o quiere conocerla desde lejos. Irving mira con cariño un palacio y a la gente que vive entre sus muros, y las leyendas moriscas que recoge resultan más entretenidas que la crónica del viaje. Esta edición de 1833 es una selección breve, buena para leer en dosis pequeñas, por ejemplo antes de dormir.","en":"For anyone travelling to Granada, or who wants to know it from afar. Irving looks fondly at a palace and the people living within its walls, and the Moorish legends he gathers are more entertaining than the travel account. This 1833 edition is a short selection, good to read in small doses, for example before bed."},
      imagen: {"src": "img/portadas/irving-cuentos-de-la-alhambra.jpg", "credito": {"es": "Gustave Vanaise, «Patio de la Alhambra, Granada», 1887", "en": "Gustave Vanaise, «Courtyard of the Alhambra, Granada», 1887"}, "url": "https://commons.wikimedia.org/wiki/File:Gustave_Vanaise_-_Court_of_the_Lions,_Granada.jpg"},
      citas: [
        "Salido apenas de la infancia, recorrí en las riberas del Hudson una antigua historia de las guerras de Granada, y esta ciudad se hizo el objeto de mis dulces delirios.",
        "¿Me hallo efectivamente, decía, en el palacio de Boabdil? ¿Es aquella Granada tan célebre en los fastos de la caballería, la que distingo desde este elevado balcón? Sí, no es ilusión: recorro a mi placer estos salones orientales, oigo el murmullo de las fuentes, respiro la fragancia de las rosas.",
        "Las tazas de alabastro derraman de continuo una lluvia de líquidos diamantes, y los doce leones arrojan por las narices torrentes de agua cristalina lo mismo que en los días de Boabdil.",
        "Es fama común que el encanto conservará toda su virtud hasta el momento en que la mano se baje de tal modo que llegue a tocar la llave, en cuyo acto se hundirá la Alhambra, y quedarán de manifiesto los tesoros de los reyes moros."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/52262.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/52262"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 52262 (edición de Valencia, 1833; dominio público)", "url": "https://www.gutenberg.org/ebooks/52262"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/cuentos-de-la-alhambra"},
      parecidos: ["irving-la-leyenda-de-sleepy-hollow", "irving-rip-van-winkle", "poe-metzengerstein"]
    },
    {
      id: "poe-metzengerstein",
      titulo: "Metzengerstein",
      autor: "Edgar Allan Poe (trad. anónima)",
      anio: "1832",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "En la Hungría de una creencia antigua sobre el paso de las almas a otros cuerpos, dos familias nobles, los Berlifitzing y los Metzengerstein, arrastran una enemistad hereditaria. Cuando el joven barón Federico hereda el castillo, su carácter licencioso y vengativo lo lleva a una serie de actos violentos. Un misterioso caballo de tapiz que parece cobrar vida marca desde entonces su suerte. Es el primer cuento publicado de Poe, de ambiente gótico y de corte sobrenatural."},
      porque: {"es":"Para quien quiere conocer los comienzos de Poe y asomarse a su mundo en pocas páginas. Es una lectura de ambiente, de esas que se disfrutan de noche, y muestra cómo el rencor heredado pesa sobre quien lo recibe y termina marcando su destino.","en":"For readers who want to see where Poe began and glimpse his world in a few pages. It is a book of atmosphere, the kind best enjoyed at night, and it shows how an inherited grudge weighs on whoever receives it and ends up shaping his fate."},
      imagen: {"src": "img/portadas/poe-metzengerstein.jpg", "credito": {"es": "Harry Clarke, «Metzengerstein», 1923", "en": "Harry Clarke, «Metzengerstein», 1923"}, "url": "https://commons.wikimedia.org/wiki/File:Harry_Clarke_Metzengerstein.jpg"},
      citas: [
        "El horror y la fatalidad se han reconocido en todos los siglos, y por consecuencia, ¿a qué asignar una fecha a la historia que voy a réferir?",
        "Federico apenas tenía diez y ocho años, que si en una ciudad no son mucha edad, en soledad, y soledad tan magnífica como la de aquel antiguo señorío, el péndulo vibra con más profunda y más significativa solemnidad.",
        "Cuánto más intenso es el interés que escita en los sentimientos de la muchedumbre la contemplación de una agonía humana, que la que pueden producir los más espantosos espectáculos de la materia inanimada."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Metzengerstein_(1860)"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Metzengerstein%20%281860%29"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Metzengerstein%20%281860%29"}],
      fuente: {"texto": "«Historias estraordinarias», Madrid: Imprenta de Las Novedades, 1860, transcritas en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Metzengerstein_(1860)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/metzengerstein"},
      parecidos: ["poe-el-barril-de-amontillado", "poe-el-escarabajo-de-oro", "poe-el-gato-negro"]
    },
    {
      id: "balzac-eugenia-grandet",
      titulo: "Eugenia Grandet",
      autor: "Honoré de Balzac (trad. Joaquín García Bravo)",
      anio: "1833",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "En una casa sombría de Saumur vive Eugenia, hija de un tonelero enriquecido cuya avaricia gobierna a toda la familia. La llegada de un primo arruinado, venido de París, despierta en ella su primer amor y la lleva a desafiar la autoridad de su padre. La novela retrata con detalle el poder del dinero en la provincia francesa y el costo humano de la codicia. Forma parte de «La comedia humana»."},
      porque: {"es":"Para quien quiere entender cómo el apego al dinero va empobreciendo a una casa entera, aunque no falte nada en la despensa. Es una novela de ritmo sereno y sirve en particular al lector joven, que ve en Eugenia a alguien que aprende, poco a poco, a decidir por sí misma.","en":"For anyone who wants to understand how attachment to money slowly impoverishes a whole household, even when the pantry is full. It is a novel of calm pace, and it suits younger readers especially, who will watch Eugénie learn, little by little, to decide for herself."},
      imagen: {"src": "img/portadas/balzac-eugenia-grandet.jpg", "credito": {"es": "Daniel Hernández, «Eugenia Grandet», siglo XIX", "en": "Daniel Hernández, «Eugénie Grandet», 19th century"}, "url": "https://commons.wikimedia.org/wiki/File:BalzacEugenieGrandet01.jpg"},
      citas: [
        "Los avaros no creen en otra vida, y el presente es el todo para ellos.",
        "El amor es nuestra segunda transformación.",
        "El amor de aquella joven fue el amor solitario, el amor verdadero que persiste, que anima todos los pensamientos y que se convierte, por decirlo así, en la substancia de la vida.",
        "El dinero tenía que comunicar su frialdad a aquella vida celestial y hacer sentir desconfianza por los sentimientos a una mujer que era todo sentimiento."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Eugenia_Grandet"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Eugenia%20Grandet"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Eugenia%20Grandet"}],
      fuente: {"texto": "Edición de Barcelona, 1902, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Eugenia_Grandet"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/eugenia-grandet"},
      parecidos: ["pushkin-la-dama-de-pique", "irving-cuentos-de-la-alhambra", "poe-metzengerstein"]
    },
    {
      id: "pushkin-la-dama-de-pique",
      titulo: "La dama de pique",
      autor: "Aleksandr Pushkin (trad. Julián Juderías)",
      anio: "1833",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "En San Petersburgo, el oficial Hermann observa cada noche las mesas de juego sin atreverse a apostar. Al oír que una anciana condesa conoce el secreto de tres cartas ganadoras, decide acercarse a ella por medio de su joven protegida. La obsesión por el dinero lo empuja a cruzar límites cada vez más peligrosos. Es un relato breve y tenso, considerado una joya de la prosa rusa."},
      porque: {"es":"Para quien tiene poco tiempo y quiere una lectura que no suelte: en pocas páginas muestra cómo una idea fija va tomando a un hombre. Sirve de introducción amable a la prosa rusa y deja una advertencia discreta sobre la ambición que no sabe detenerse.","en":"For readers short on time who want something that will not let go: in a few pages it shows how a fixed idea gradually takes hold of a man. It is a friendly introduction to Russian prose and leaves a quiet warning about ambition that does not know when to stop."},
      imagen: {"src": "img/portadas/pushkin-la-dama-de-pique.jpg", "credito": {"es": "Nikolái Tyrsa, «Ilustración para La dama de pique», 1936", "en": "Nikolay Tyrsa, «Illustration for The Queen of Spades», 1936"}, "url": "https://commons.wikimedia.org/wiki/File:%D0%A2%D1%8B%D1%80%D1%81%D0%B0_%D0%9F%D0%B8%D0%BA%D0%BE%D0%B2%D0%B0%D1%8F_%D0%B4%D0%B0%D0%BC%D0%B0_1936.jpg"},
      citas: [
        "Así como en la naturaleza física no pueden dos cuerpos ocupar el mismo lugar al mismo tiempo, en la naturaleza moral tan poco puede haber dos ideas fijas. El tres, el siete y el as expulsaron muy pronto de la imaginación de Hermann la tétrica figura de la condesa.",
        "Siendo en el fondo amigo del juego, no tocaba jamás una carta, porque calculaba que su fortuna no le permitía (según decía él) sacrificar lo indispensable a la esperanza de conseguir lo superfluo",
        "Cálculo, moderación y laboriosidad, estas son mis tres cartas; ellas triplicarán, multiplicarán mi capital y me darán la tranquilidad y la independencia."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/La_dama_de_%22pique%22"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=La%20dama%20de%20%22pique%22"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=La%20dama%20de%20%22pique%22"}],
      fuente: {"texto": "«Páginas eslavas», traducción directa del ruso de Julián Juderías, 1912, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/La_dama_de_%22pique%22"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-dama-de-pique"},
      parecidos: ["balzac-eugenia-grandet", "irving-cuentos-de-la-alhambra", "poe-metzengerstein"]
    },
    {
      id: "pushkin-la-hija-del-capitan",
      titulo: "La hija del capitán",
      autor: "Aleksandr Pushkin",
      anio: "1836",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Piotr Griniov, hijo de un noble de provincia, es enviado de joven a servir en la fortaleza de Belogorsk, en el límite de la estepa. En el camino lo salva de una ventisca un guía desconocido; en la fortaleza se enamora de María, la hija del capitán, y se enfrenta a un oficial rival. Entonces estalla la rebelión de Yemelián Pugachov, el cosaco que dice ser el zar, y Piotr tiene que elegir entre su juramento y las personas que ama. Pushkin la cuenta como las memorias de un viejo noble, con una prosa sobria y rápida. Esta edición incluye al final el capítulo que dejó en borrador.", "en": "Piotr Griniov, the son of a provincial nobleman, is sent as a young man to serve at the fortress of Belogorsk, on the edge of the steppe. On the way a stranger who acts as his guide saves him from a blizzard; at the fortress he falls in love with Masha, the captain's daughter, and clashes with a rival officer. Then the rebellion of Yemelyan Pugachov breaks out, the Cossack who claims to be the tsar, and Piotr must choose between his oath and the people he loves. Pushkin tells it as the memoirs of an old nobleman, in sober, swift prose. This edition includes, at the end, the chapter he left in draft."},
      porque: {"es": "Para quien quiere una novela de aventuras que además deje pensar: aquí la honra no es una pose, sino lo que se juega Piotr cada vez que tiene que elegir entre el miedo y su palabra. Se lee de un tirón, con humor y ternura, y muestra a un caudillo temido que no olvida un favor ni deja de ser cruel. Si buscas una puerta de entrada a la literatura rusa, esta es de las más amables, y las notas del editor te sitúan en la Rusia de Catalina II.", "en": "For anyone who wants an adventure novel that also gives food for thought: here honor is no pose, but what Piotr stakes every time he must choose between fear and his word. It reads in one sitting, with humor and tenderness, and it shows a feared leader who neither forgets a favor nor stops being cruel. If you are looking for a way into Russian literature, this is one of the friendliest, and the editor's notes place you in the Russia of Catherine II."},
      imagen: {"src": "img/portadas/pushkin-la-hija-del-capitan.jpg", "credito": {"es": "Vasili Perov, «El juicio de Pugachov», 1875, Museo Histórico Estatal (Moscú)", "en": "Vasily Perov, «Pugachev's Judgement», 1875, State Historical Museum (Moscow)"}, "url": "https://commons.wikimedia.org/wiki/File:%D0%9F%D0%B5%D1%80%D0%BE%D0%B2_%D0%A1%D1%83%D0%B4_%D0%9F%D1%83%D0%B3%D0%B0%D1%87%D0%B5%D0%B2%D0%B0_(%D0%93%D0%98%D0%9C).jpg"},
      citas: [
        "Cuida la honra desde joven.",
        "Para mí no habrá perdón. Seguiré como empecé.",
        "Pero vivir del asesinato y del bandidaje equivale, para mí, a picotear carroña.",
        "Vine a pedir clemencia, no justicia.",
        "Dios nos libre de ver una rebelión rusa, insensata y despiadada."
      ],
      archivos: {"epub": "libros/pushkin-la-hija-del-capitan.epub", "pdf": "libros/pushkin-la-hija-del-capitan.pdf"},
      fuente: {"texto": "Traducción de Proyecto Fénix desde Капитанская дочка (1836), según la edición soviética de las obras de Pushkin en diez tomos (Moscú, 1959-1962), tomo 5, en ru.wikisource.org (dominio público)", "url": "https://ru.wikisource.org/wiki/%D0%9A%D0%B0%D0%BF%D0%B8%D1%82%D0%B0%D0%BD%D1%81%D0%BA%D0%B0%D1%8F_%D0%B4%D0%BE%D1%87%D0%BA%D0%B0_(%D0%9F%D1%83%D1%88%D0%BA%D0%B8%D0%BD)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-hija-del-capitan"},
      editorial: {"es": "Traducción nueva de Proyecto Fénix, hecha directamente del ruso sobre la edición soviética de las obras de Pushkin (tomo 5, Moscú, 1959-1962), con sus catorce capítulos y el capítulo omitido que Pushkin dejó en borrador; preparada con ayuda de inteligencia artificial y revisada por el editor, con nota de la edición, notas del editor y el cuadro «El juicio de Pugachov», de Vasili Perov, en la portada. Edición al cuidado de Tomás Alcalde.", "en": "A new Proyecto Fénix translation, made directly from the Russian of the Soviet edition of Pushkin's works (volume 5, Moscow, 1959-1962), with its fourteen chapters and the omitted chapter that Pushkin left in draft; prepared with the help of artificial intelligence and revised by the editor, with an edition note, editor's notes and Vasily Perov's painting «Pugachev's Judgement» on the cover. Edited by Tomás Alcalde."},
      parecidos: ["pushkin-la-dama-de-pique", "stevenson-isla-del-tesoro", "hugo-los-miserables"]
    },
    {
      id: "duque-de-rivas-don-alvaro",
      titulo: "Don Álvaro o La fuerza del sino",
      autor: "Duque de Rivas (Ángel de Saavedra)",
      anio: "1835",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "En la Sevilla del siglo XVIII, un caballero de origen misterioso ama a la hija de un marqués que se opone a la unión. Un accidente en el peor momento desencadena una cadena de desgracias que persigue a los protagonistas por España e Italia. El drama en cinco jornadas, en prosa y verso, rompió con las reglas del teatro neoclásico y abrió el romanticismo español. Su tema central es el destino que parece cerrarse sobre un hombre pese a sus esfuerzos."},
      porque: {"es":"Para quien quiere conocer el Romanticismo español en su forma más intensa. Es un drama de pasiones y destino que se lee con rapidez, y plantea una pregunta que cada generación se repite: cuánto de lo que nos pasa depende de nosotros y cuánto del azar.","en":"For anyone who wants to meet Spanish Romanticism at its most intense. It is a drama of passion and fate that reads quickly, and it raises a question every generation asks again: how much of what happens to us depends on us, and how much on chance."},
      imagen: {"src": "img/portadas/duque-de-rivas-don-alvaro.jpg", "credito": {"es": "Caspar David Friedrich, «Abadía en el robledal», 1809-1810", "en": "Caspar David Friedrich, “The Abbey in the Oakwood”, 1809-1810"}, "url": "https://commons.wikimedia.org/wiki/File:Caspar_David_Friedrich_-_Abtei_im_Eichwald_-_Google_Art_Project.jpg"},
      citas: [
        "Parece, sí, que a medida / que es más dura y más amarga, / más extiende, más alarga / el destino nuestra vida.",
        "¡Qué carga tan insufrible / es el ambiente vital, / para el mezquino mortal / que nace en signo terrible! / ¡Qué eternidad tan horrible / la breve vida!",
        "Caridad, hermano, caridad, que son hijos de Dios."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/59492.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/59492"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 59492 (Madrid, Imprenta de José M. Ducazcal, 1879; dominio público)", "url": "https://www.gutenberg.org/ebooks/59492"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/don-alvaro-o-la-fuerza-del-sino"},
      parecidos: ["zorrilla-don-juan-tenorio", "moratin-el-si-de-las-ninas", "lope-el-caballero-de-olmedo"]
    },
    {
      id: "dickens-los-ladrones-de-londres",
      titulo: "Los ladrones de Londres (Oliver Twist)",
      autor: "Charles Dickens (trad. anónima)",
      anio: "1837",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Oliver Twist nace en un asilo de beneficencia inglés y crece entre el hambre y el maltrato. Tras huir a Londres, cae en manos de una banda de ladrones que dirige un viejo astuto y lo convierte en su aprendiz. Entre la miseria de los barrios bajos y la bondad de unos pocos desconocidos, el niño busca su lugar y su origen. Es una de las grandes novelas de denuncia social del siglo XIX; esta edición es una traducción libre de 1857 hecha a partir del francés."},
      porque: {"es":"Para quien cree que Dickens es solo nostalgia victoriana: aquí hay hambre, frío y niños desamparados, contados con humor y compasión. Recuerda que la caridad de verdad mira a la persona, y por ser una traducción antigua, agrada también a quien disfruta la lengua de otra época.","en":"For anyone who thinks Dickens is only Victorian nostalgia: here there is hunger, cold and abandoned children, told with humour and compassion. It reminds us that real charity looks at the person, and since this is an old translation, it also pleases readers who enjoy the language of another era."},
      imagen: {"src": "img/portadas/dickens-los-ladrones-de-londres.jpg", "credito": {"es": "George Cruikshank, «Fagin en la celda de los condenados», 1838", "en": "George Cruikshank, «Fagin in the Condemned Cell», 1838"}, "url": "https://commons.wikimedia.org/wiki/File:The_Writings_of_Charles_Dickens_v4_p432_(engraving).jpg"},
      citas: [
        "Quisiera más si os place, caballero.",
        "Si hubiera más personas cual vos, habría menos cual yo; esto es muy cierto.",
        "No rehuséis escucharme y dejaos volver al sendero del honor y de la virtud.",
        "Nunca es tarde para el arrepentimiento."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/62201.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/62201"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 62201 (Barcelona, Imprenta de Joaquín Bosch, 1857; dominio público)", "url": "https://www.gutenberg.org/ebooks/62201"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/oliver-twist"},
      parecidos: ["dickens-el-cantico-de-navidad", "balzac-eugenia-grandet", "pushkin-la-dama-de-pique"]
    },
    {
      id: "manzoni-los-novios",
      titulo: "Los novios",
      autor: "Alessandro Manzoni (trad. Juan Nicasio Gallego)",
      anio: "1842",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "En la Lombardía del siglo XVII, dos jóvenes humildes, Renzo y Lucía, están a punto de casarse cuando un señor local, Don Rodrigo, lo impide por capricho y por poder. Separados, deben huir y recorrer un país devastado por la guerra, el hambre y la peste. La novela histórica sigue sus peripecias y las de quienes los ayudan o los persiguen, y es la obra fundacional de la narrativa italiana moderna."},
      porque: {"es":"Para el lector paciente que busca una gran novela de fondo. Acompaña a dos personas corrientes frente a injusticias enormes, la guerra y la peste, y por eso consuela a quien se siente pequeño ante quienes mandan. Se disfruta mejor sin apuro, a lo largo de varias semanas.","en":"For the patient reader looking for a great novel with real depth. It keeps company with two ordinary people facing enormous injustice, war and plague, and so it consoles anyone who feels small before those in power. It is best enjoyed unhurried, over several weeks."},
      imagen: {"src": "img/portadas/manzoni-los-novios.jpg", "credito": {"es": "Francesco Hayez, «El beso», 1859", "en": "Francesco Hayez, “The Kiss”, 1859"}, "url": "https://commons.wikimedia.org/wiki/File:Francesco_Hayez_008.jpg"},
      citas: [
        "Aquel ramal del lago de Como que, torciendo hácia el Sur entre dos cordilleras de montes, forma varios golfos y ensenadas, segun ellos se apartan o se acercan, toma casi de repente curso y figura de rio, estrechándose entre un promontorio al lado derecho y una espaciosa ribera al izquierdo.",
        "Todos tuvieron ánimo, porque el ánimo era necesario, y porque tuvieron confianza.",
        "Si en tantos años de oficio pastoral habéis amado a vuestra grey, no debía faltaros el ánimo, porque el amor es intrépido.",
        "Se ve en suma que había buen sentido; pero que se mantenía oculto por temor del sentido común."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Los_novios"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Los%20novios"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Los%20novios"}],
      fuente: {"texto": "«Los novios. Historia milanesa del siglo XVI», edición de 1880, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Los_novios"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/los-novios-0"},
      parecidos: ["dickens-el-cantico-de-navidad", "poe-el-escarabajo-de-oro", "poe-el-gato-negro"]
    },
    {
      id: "dickens-el-cantico-de-navidad",
      titulo: "El cántico de Navidad",
      autor: "Charles Dickens (trad. Luis Barthe)",
      anio: "1843",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "En la víspera de Navidad, el viejo Scrooge, avaro y hostil, recibe la visita del espectro de su antiguo socio Marley. Esa noche tres espíritus, el de las Navidades pasadas, presentes y futuras, lo llevan a revisar su vida y las consecuencias de su dureza. La historia, dividida en cinco estrofas, es una de las más queridas de la literatura navideña y habla de la generosidad y la segunda oportunidad."},
      porque: {"es":"Para releer cada diciembre, o para leerlo por primera vez sin las versiones de cine en la cabeza. Es corto, se lee en un par de tardes y recuerda con cariño que nadie está demasiado endurecido para cambiar, ni es demasiado tarde para empezar a dar.","en":"To reread every December, or to read for the first time without the film versions in your head. It is short, it takes a couple of evenings, and it reminds us warmly that no one is too hardened to change, and that it is never too late to start giving."},
      imagen: {"src": "img/portadas/dickens-el-cantico-de-navidad.jpg", "credito": {"es": "John Leech, «El fantasma de Marley», 1843", "en": "John Leech, «Marley's Ghost», 1843"}, "url": "https://commons.wikimedia.org/wiki/File:Marley%27s_Ghost-John_Leech,_1843_(DYK_crop).jpg"},
      citas: [
        "Para empezar: Marley había muerto. Sobre ello no había ni la menor sombra de duda.",
        "La humanidad era mi negocio: el bien general era mi negocio: la caridad, la misericordia, la benevolencia eran mis negocios. Las operaciones del comercio no constituían más que una gota de agua en el vasto mar de mis negocios.",
        "Celebraré la Navidad en el fondo de mi corazón, y me esforzaré en conservar su culto todo el año.",
        "¡Que Dios bendiga a cada uno de nosotros!"
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_c%C3%A1ntico_de_Navidad"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El%20c%C3%A1ntico%20de%20Navidad"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El%20c%C3%A1ntico%20de%20Navidad"}],
      fuente: {"texto": "Edición de Madrid, Biblioteca Universal, 1883, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/El_c%C3%A1ntico_de_Navidad"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/cuento-de-navidad-0"},
      parecidos: ["dickens-los-ladrones-de-londres", "poe-el-escarabajo-de-oro", "poe-el-gato-negro"]
    },
    {
      id: "poe-el-escarabajo-de-oro",
      titulo: "El escarabajo de oro",
      autor: "Edgar Allan Poe (trad. Manuel Cano y Cueto)",
      anio: "1843",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Un narrador visita a su amigo William Legrand, que vive retirado en una isla de Carolina del Sur con su criado Júpiter y ha sido picado, según dice, por un escarabajo de aspecto singular. Lo que parece una manía se convierte en una expedición para seguir las pistas de un viejo pergamino cifrado. El relato combina aventura, misterio y el descifrado de un criptograma, y es uno de los más leídos de Poe."},
      porque: {"es":"Para quien disfruta de los enigmas: es una aventura con tesoro y clave secreta, donde el lector puede intentar adelantarse al narrador. Sirve como puerta de entrada a Poe para quienes no buscan terror, y es un buen libro para compartir con un lector joven.","en":"For anyone who enjoys puzzles: an adventure with a treasure and a secret code, where the reader can try to get ahead of the narrator. It works as a way into Poe for those who do not want horror, and it is a good book to share with a young reader."},
      imagen: {"src": "img/portadas/poe-el-escarabajo-de-oro.jpg", "credito": {"es": "John Byam Shaw, «El escarabajo de oro», hacia 1909", "en": "John Byam Shaw, «The Gold-Bug», c. 1909"}, "url": "https://commons.wikimedia.org/wiki/File:Poe_gold-bug_byam_shaw.JPG"},
      citas: [
        "Las circunstancias y cierta inclinación me han hecho tomar interés por esta clase de enigmas, y es dudoso realmente que el ingenio humano pudiese crear un enigma de este género del cual el humano ingenio no llegase a una conclusión clara por una aplicación suficiente.",
        "El espíritu se esfuerza en establecer un orden, una relación de causa con efecto, y encontrándose impotente para resolverlo, sufre una especie de parálisis momentánea.",
        "La solución no es ciertamente tan difícil como uno se imaginaría al primer golpe de vista."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_escarabajo_de_oro_(Cano_y_Cueto_tr.)"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El%20escarabajo%20de%20oro%20%28Cano%20y%20Cueto%20tr.%29"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El%20escarabajo%20de%20oro%20%28Cano%20y%20Cueto%20tr.%29"}],
      fuente: {"texto": "«Historias estraordinarias», Sevilla: Eduardo Perié, 1871, traducción de Manuel Cano y Cueto, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/El_escarabajo_de_oro_(Cano_y_Cueto_tr.)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-escarabajo-de-oro"},
      parecidos: ["poe-el-barril-de-amontillado", "poe-el-gato-negro", "poe-la-carta-robada"]
    },
    {
      id: "poe-el-gato-negro",
      titulo: "El gato negro",
      autor: "Edgar Allan Poe (trad. Manuel Cano y Cueto)",
      anio: "1843",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Un hombre condenado a muerte cuenta, la víspera de su ejecución, cómo un carácter antes dulce se fue degradando por la bebida. Su afecto por los animales, y en especial por un gato negro llamado Plutón, se transforma en crueldad. A partir de un primer acto de violencia, la culpa y la obsesión lo arrastran a hechos cada vez más graves. Es un clásico del cuento de terror psicológico."},
      porque: {"es":"Para quien quiere ver el terror desde adentro: lo inquietante no está en un fantasma, sino en lo que el hábito del mal hace con una persona común. Es una lectura corta e incómoda, útil para pensar en cómo se empieza a ceder y cuánto cuesta volver atrás.","en":"For readers who want to see horror from the inside: what unsettles here is not a ghost but what the habit of wrongdoing does to an ordinary person. It is a short, uncomfortable read, useful for thinking about how one begins to give way and how hard it is to turn back."},
      imagen: {"src": "img/portadas/poe-el-gato-negro.jpg", "credito": {"es": "John Byam Shaw, «El gato negro», hacia 1909", "en": "John Byam Shaw, «The Black Cat», c. 1909"}, "url": "https://commons.wikimedia.org/wiki/File:Poe_black_cat_byam_shaw.JPG"},
      citas: [
        "¿No tenemos una perpetua inclinación, no obstante la excelencia de nuestro juicio, a violar lo que es Ley, simplemente porque comprendemos que es Ley?",
        "Con todo, tan seguro como existe mi alma, yo creo que la perversidad es uno de los primitivos impulsos del corazón humano",
        "Es ese deseo ardiente, insondable del alma de atormentarse a sí misma, de violentar su propia naturaleza, de hacer el mal por amor al mal",
        "En mi infancia había sido conocido por la docilidad y humanidad de mi carácter."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_gato_negro_(Cano_y_Cueto_tr.)"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El%20gato%20negro%20%28Cano%20y%20Cueto%20tr.%29"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El%20gato%20negro%20%28Cano%20y%20Cueto%20tr.%29"}],
      fuente: {"texto": "«Historias estraordinarias», Sevilla: Eduardo Perié, 1871, traducción de Manuel Cano y Cueto, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/El_gato_negro_(Cano_y_Cueto_tr.)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-gato-negro-le-chat-noir"},
      parecidos: ["poe-el-barril-de-amontillado", "poe-el-escarabajo-de-oro", "poe-la-carta-robada"]
    },
    {
      id: "gil-y-carrasco-el-senor-de-bembibre",
      titulo: "El señor de Bembibre",
      autor: "Enrique Gil y Carrasco",
      anio: "1844",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Novela histórica del Romanticismo español, ambientada en el Bierzo a comienzos del siglo XIV. Narra el amor de Álvaro Yáñez, señor de Bembibre, y Beatriz, hija del señor de Arganza, un amor que choca con las ambiciones de las casas nobles. Al fondo corre el destino de los caballeros templarios, a los que Álvaro está ligado. Es famosa por sus descripciones del paisaje leonés."},
      porque: {"es":"Para el lector que aprecia el paisaje y el amor contrariado, a ritmo romántico de otro siglo. Sirve a quien quiere conocer una novela histórica española menos transitada, y acompaña bien a quien lee descansado, con vistas largas y sentimientos intensos.","en":"For readers who value landscape and thwarted love, told at the unhurried pace of another century. It suits anyone who wants to discover a less-travelled Spanish historical novel, and it is good company for relaxed reading, with long views and strong feelings."},
      imagen: {"src": "img/portadas/gil-y-carrasco-el-senor-de-bembibre.jpg", "credito": {"es": "Genaro Pérez Villaamil, «El castillo de Gaucín», siglo XIX", "en": "Genaro Pérez Villaamil, “The Castle of Gaucín”, 19th century"}, "url": "https://commons.wikimedia.org/wiki/File:El_Castillo_de_Gaucin_-_Jenaro_Pérez_Villaamil.jpg"},
      citas: [
        "Mirad que la esperanza es una virtud divina.",
        "El conocimiento recíproco de los caracteres y la consonancia de los sentimientos, son fiadores más seguros de la paz y dicha doméstica que la razón de estado y los cálculos de la conveniencia.",
        "Así estuvieron algunos instantes, como dos puros y cristalinos ríos que mezclan sus aguas.",
        "El que no es agradecido no es bien nacido."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/49413.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/49413"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 49413 (dominio público); edición de Gil-Blas, Madrid, 1920", "url": "https://www.gutenberg.org/ebooks/49413"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-senor-de-bembibre"},
      parecidos: ["dickens-el-cantico-de-navidad", "poe-el-escarabajo-de-oro", "poe-el-gato-negro"]
    },
    {
      id: "zorrilla-don-juan-tenorio",
      titulo: "Don Juan Tenorio",
      autor: "José Zorrilla",
      anio: "1844",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "En la Sevilla de Carlos V, don Juan Tenorio y don Luis Mejía apuestan sobre cuál de los dos ha cometido más delitos y seducido a más mujeres. Don Juan se propone además conquistar a doña Inés, novicia de un convento. La segunda parte, cinco años después, lo enfrenta con las consecuencias de su vida. El drama religioso-fantástico en verso se representa en España cada año alrededor del día de Todos los Santos."},
      porque: {"es":"Una obra de lectura amena, popular en España y en América, que se entiende mejor leída que oída de pasada. Su segunda parte la hace distinta: habla del arrepentimiento y de la posibilidad de cambiar, algo que le sirve a quien siente que ya es tarde.","en":"An enjoyable read, popular in Spain and Latin America, better understood when read than heard in passing. Its second part sets it apart: it speaks of repentance and the chance to change, something that helps anyone who feels it is already too late."},
      imagen: {"src": "img/portadas/zorrilla-don-juan-tenorio.jpg", "credito": {"es": "Alexandre-Évariste Fragonard, «Don Juan y la estatua del comendador», c. 1830-1835", "en": "Alexandre-Évariste Fragonard, “Don Juan and the Statue of the Commander”, c. 1830-1835"}, "url": "https://commons.wikimedia.org/wiki/File:113_Alexandre-Evariste_Fragonard,_Don_Juan_et_la_statue_du_commandeur,_vers_1830-35.jpg"},
      citas: [
        "Llamé al cielo y no me oyó, / y pues sus puertas me cierra, / de mis pasos en la tierra / responda el cielo, y no yo.",
        "¡Ah! ¿No es cierto, ángel de amor, / que en esta apartada orilla / más pura la luna brilla / y se respira mejor?",
        "Yo a las cabañas bajé, / yo a los palacios subí, / yo los claustros escalé, / y en todas partes dejé / memoria amarga de mí.",
        "Suéltala, que si es verdad / que un punto de contrición / da a un alma la salvación / de toda una eternidad, / yo, Santo Dios, creo en Ti: / si es mi maldad inaudita, / tu piedad es infinita... / ¡Señor, ten piedad de mí!"
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Don_Juan_Tenorio_(1844)"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Don%20Juan%20Tenorio%20%281844%29"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Don%20Juan%20Tenorio%20%281844%29"}],
      fuente: {"texto": "Edición de Madrid, Imprenta de Repullés, 1844, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Don_Juan_Tenorio_(1844)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/don-juan-tenorio"},
      parecidos: ["duque-de-rivas-don-alvaro", "moratin-el-si-de-las-ninas", "lope-el-caballero-de-olmedo"]
    },
    {
      id: "poe-la-carta-robada",
      titulo: "La carta robada",
      autor: "Edgar Allan Poe (trad. Carlos Olivera)",
      anio: "1845",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Cuento de detectives de Poe, el tercero con el aficionado parisino C. Auguste Dupin. El prefecto de policía acude a Dupin porque una carta comprometedora ha sido sustraída de las habitaciones reales y, pese a registros minuciosos, no aparece. Dupin aborda el caso por un camino distinto al de la policía, y el relato es un clásico del enigma resuelto por el razonamiento."},
      porque: {"es":"Para quien disfruta de la lógica antes que de la violencia: el caso se resuelve pensando y mirando lo evidente que otros pasan por alto. Es muy corto, ideal para conocer la novela policial en sus orígenes, y deja una lección sobre ponerse en el lugar del otro.","en":"For anyone who prefers logic to violence: the case is solved by thinking and by noticing the obvious thing others overlook. It is very short, ideal for meeting detective fiction at its origins, and it leaves a lesson about putting yourself in the other person's place."},
      imagen: {"src": "img/portadas/poe-la-carta-robada.jpg", "credito": {"es": "Ilustración para «The Purloined Letter», 1902, autor desconocido", "en": "Illustration for «The Purloined Letter», 1902, unknown artist"}, "url": "https://commons.wikimedia.org/wiki/File:Purloined_Letter_illustration,_1902.jpg"},
      citas: [
        "Cuando deseo saber cuán sabio o cuán estúpido, o cuán bueno o cuán malo es alguno, o cuáles son sus pensamientos en un instante dado, acomodo la expresión de mi rostro, tan cuidadosamente como me es posible, de acuerdo con la expresión del rostro de él, y entonces trato de ver qué pensamientos o sentimientos nacen en mi alma, que igualen o correspondan a la expresión.",
        "Quizá es precisamente la simplicidad lo que desconcierta a Vd.",
        "Así es que perpetuamente yerra por ser demasiado profundo, o demasiado superficial en los asuntos que se le confían, y muchos niños de escuela son mejores razonadores que él.",
        "Es ese monstrum horrendum del hombre de genio sin principios."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/La_carta_robada_(Olivera_tr.)"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=La%20carta%20robada%20%28Olivera%20tr.%29"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=La%20carta%20robada%20%28Olivera%20tr.%29"}],
      fuente: {"texto": "Novelas y cuentos de Edgar Poe, traducción de Carlos Olivera, París, Garnier Hermanos, 1884, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/La_carta_robada_(Olivera_tr.)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-carta-robada"},
      parecidos: ["poe-el-barril-de-amontillado", "poe-el-escarabajo-de-oro", "poe-el-gato-negro"]
    },
    {
      id: "poe-el-barril-de-amontillado",
      titulo: "El barril de amontillado",
      autor: "Edgar Allan Poe (trad. Manuel Cano y Cueto)",
      anio: "1846",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Cuento breve de Poe narrado por Montresor, quien jura vengarse de las ofensas de Fortunato. Aprovecha el tiempo de carnaval para llevar a su rival, aficionado al vino, hasta las catacumbas de su familia con el pretexto de catar un barril de amontillado. El relato avanza con ironía y tensión creciente hacia una venganza cuidadosamente planeada."},
      porque: {"es":"Para quien quiere leer un cuento redondo de tan breve: en pocas páginas, un narrador calmado y un plan frío bastan para helar. Sirve para ver cuánto puede esconder una voz educada, y para estudiar cómo se construye la tensión sin gastar una palabra de más.","en":"For readers who want a story that is round and complete in very few pages: a calm narrator and a cold plan are enough to chill the blood. It shows how much a polite voice can hide, and how tension is built without wasting a single word."},
      imagen: {"src": "img/portadas/poe-el-barril-de-amontillado.jpg", "credito": {"es": "Harry Clarke, «The Cask of Amontillado», 1919", "en": "Harry Clarke, «The Cask of Amontillado», 1919"}, "url": "https://commons.wikimedia.org/wiki/File:CaskofAmontillado-Clarke.jpg"},
      citas: [
        "Soporté cuanto pude las injusticias de Fortunato; pero cuando estas llegaron hasta el insulto, juré vengarme.",
        "Debía no solo castigar, sino castigar impunemente. Una injuria no se venga cuando el castigo alcanza al desfacedor, ni se venga cuando el vengador no tiene necesidad de hacerse conocer del que ha cometido la injuria.",
        "Continué, según costumbre, sonriéndole siempre, y él no comprendía que mi sonrisa era la fórmula del pensamiento que yo de su inmolación abrigaba."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_barril_de_amontillado_(Cano_y_Cueto_tr.)"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El%20barril%20de%20amontillado%20%28Cano%20y%20Cueto%20tr.%29"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El%20barril%20de%20amontillado%20%28Cano%20y%20Cueto%20tr.%29"}],
      fuente: {"texto": "Historias extraordinarias, traducción de Manuel Cano y Cueto, Sevilla, Eduardo Perié, 1871, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/El_barril_de_amontillado_(Cano_y_Cueto_tr.)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-barril-de-amontillado"},
      parecidos: ["poe-el-escarabajo-de-oro", "poe-el-gato-negro", "poe-la-carta-robada"]
    },
    {
      id: "fernan-caballero-la-gaviota",
      titulo: "La gaviota",
      autor: "Fernán Caballero",
      anio: "1849",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Novela de costumbres andaluzas de Fernán Caballero, seudónimo de Cecilia Böhl de Faber. Comienza con la llegada a España, en 1836, de un joven médico alemán, que conoce en Villamar a María, hija de un pescador, apodada la Gaviota. La historia sigue sus vidas entre el pueblo y las clases altas de Sevilla y Madrid, con retratos de tipos y costumbres de la época."},
      porque: {"es":"Para quien gusta de la vida de costumbres y de los retratos de gente de pueblo y de salón. Sirve a quienes quieren conocer una voz femenina de la literatura española del siglo XIX, y a quien desea ver cómo cambia una persona cuando cambia de ambiente.","en":"For readers who like novels of manners and portraits of village folk and drawing-room society. It suits those who want to know a woman's voice in nineteenth-century Spanish literature, and anyone curious about how a person changes when her surroundings change."},
      imagen: {"src": "img/portadas/fernan-caballero-la-gaviota.jpg", "credito": {"es": "Joaquín Sorolla, «Los pescadores con sus redes», 1896", "en": "Joaquín Sorolla, “Fishermen with Their Nets”, 1896"}, "url": "https://commons.wikimedia.org/wiki/File:Joaquín_Sorolla_y_Bastida_-_Los_pescadores_con_sus_redes.jpg"},
      citas: [
        "Mi ciencia, mi buena voluntad, mi juventud y mi confianza en Dios.",
        "las ruinas de un fuerte, obra humana que a nada resiste, a quien servían de base las rocas, obra de Dios, que resiste a todo.",
        "Se engañan mucho los que creen que la modestia y la humildad se ocultan siempre bajo la librea de la pobreza. No: los remiendos y las casuchas abrigan a veces más orgullo que los palacios."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/23600.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/23600"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 23600 (dominio público)", "url": "https://www.gutenberg.org/ebooks/23600"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-gaviota-0"},
      parecidos: ["fernan-caballero-el-alcazar-de-sevilla", "fernan-caballero-lagrimas", "hawthorne-la-letra-escarlata"]
    },
    {
      id: "fernan-caballero-lagrimas",
      titulo: "Lágrimas",
      autor: "Fernán Caballero",
      anio: "1850",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Novela de costumbres contemporáneas de Fernán Caballero. Se abre con una tempestad en alta mar, en cuyo barco agoniza una mujer. La protagonista, apodada Lágrimas, es una joven de los trópicos, modesta y humilde, y la historia vuelve a Villamar, el pueblo que ya conocían los lectores de La gaviota. Allí su sencillez contrasta con los tipos de la sociedad lugareña, que la autora retrata con su mirada de costumbrista. Lleva un prólogo de Antonio Cavanilles."},
      porque: {"es":"Para quien ya conoce «La gaviota» y quiere volver a Villamar, o busca una novela de costumbres con una protagonista sencilla frente a un entorno que la mira desde arriba. Es una lectura tranquila, de pueblo, que valora la humildad sin predicar.","en":"For anyone who already knows «La gaviota» and wants to return to Villamar, or who looks for a novel of manners with a simple heroine facing surroundings that look down on her. A quiet, small-town read that values humility without preaching."},
      imagen: {"src": "img/portadas/fernan-caballero-lagrimas.jpg", "credito": {"es": "Ivan Aivazovsky, «Tempest by Sounion», 1856", "en": "Ivan Aivazovsky, «Tempest by Sounion», 1856"}, "url": "https://commons.wikimedia.org/wiki/File:Ivan_Aivazovsky_-_Tempest_by_Sounion.jpg"},
      citas: [
        "La compasión inactiva es un cuerpo sin alma. Es un deber gastar todas nuestras facultades en ver el modo de proporcionar alivio a los que padecen aunque no lo logremos.",
        "Que la bondad es el suave óleo que debe ungir todos los ejes sobre los que giran nuestras acciones y relaciones con todo el mundo, y hasta con los animales, pobres seres desvalidos que tiraniza el hombre.",
        "Su alma era como el cristal, la empañaba un soplo, la traspasaba un rayo de sol, un choque la hubiese quebrado: almas de ángeles que tienen su mayor mérito en ignorar lo que valen; que no lloran sobre él, sino sobre el dolor, que es herencia común.",
        "Débese ejercer, no por mayor y en teorías; pero al pormenor y en práctica. Débese emplear, no como arma contra los ricos, sino como auxilio para los pobres."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/L%C3%A1grimas_(Fern%C3%A1n_Caballero)"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=L%C3%A1grimas%20%28Fern%C3%A1n%20Caballero%29"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=L%C3%A1grimas%20%28Fern%C3%A1n%20Caballero%29"}],
      fuente: {"texto": "Edición de Madrid, Establecimiento Tipográfico de Mellado, 1862, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/L%C3%A1grimas_(Fern%C3%A1n_Caballero)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/lagrimas"},
      parecidos: ["fernan-caballero-el-alcazar-de-sevilla", "fernan-caballero-la-gaviota", "hawthorne-la-letra-escarlata"]
    },
    {
      id: "hawthorne-la-letra-escarlata",
      titulo: "La letra escarlata",
      autor: "Nathaniel Hawthorne (trad. Francisco Sellén)",
      anio: "1850",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Novela ambientada en la colonia puritana de Boston, en el siglo XVII. Hester Prynne es condenada por la comunidad a llevar bordada en el pecho una letra «A» escarlata, mientras guarda silencio sobre el padre de su hija. Alrededor de ella se mueven un joven ministro de la iglesia y un anciano médico recién llegado, y la obra explora la culpa, el secreto y el juicio de los demás. Se considera una de las grandes novelas norteamericanas del siglo XIX."},
      porque: {"es":"Para quien ha sentido el peso de ser juzgado por los demás, o de guardar un secreto. Hawthorne muestra qué hace la mirada de la comunidad, y qué hace el silencio, en quienes cargan una culpa. Es una lectura lenta que se queda en la memoria y da para conversar después.","en":"For anyone who has felt the weight of being judged by others, or of keeping a secret. Hawthorne shows what a community's gaze does, and what silence does, to those who carry guilt. A slow read that stays in the memory and gives you plenty to talk about afterwards."},
      imagen: {"src": "img/portadas/hawthorne-la-letra-escarlata.jpg", "credito": {"es": "Hugues Merle, «The Scarlet Letter» (encargado en 1859)", "en": "Hugues Merle, «The Scarlet Letter» (commissioned in 1859)"}, "url": "https://commons.wikimedia.org/wiki/File:Hugues_Merle_-_The_Scarlet_Letter_-_Walters_37172.jpg"},
      citas: [
        "¡Sé sincero! ¡Sé sincero! ¡Sé sincero! Muestra al mundo, sin ambajes, si no lo peor de tu naturaleza, por lo menos algún rasgo del que se pueda inferir lo peor.",
        "Es asunto digno de investigarse saber hasta qué punto el odio y el amor vienen a ser en realidad la misma cosa. Cada uno de estos sentimientos, en su más completo desarrollo, presupone un profundo e íntimo conocimiento del corazón humano.",
        "Había hablado la pura verdad, transformándola sin embargo en la falsedad más completa. Y no obstante esto, por instinto, por educación, por principios, amaba la verdad y aborrecía la mentira como pocos hombres."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/36990.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/36990"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 36990 (dominio público); versión castellana de Francisco Sellén, Nueva York, D. Appleton, 3.ª ed. 1903 (copyright 1894)", "url": "https://www.gutenberg.org/ebooks/36990"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-letra-escarlata"},
      parecidos: ["fernan-caballero-lagrimas", "fernan-caballero-la-gaviota", "poe-el-barril-de-amontillado"]
    },
    {
      id: "george-eliot-silas-marner",
      titulo: "Silas Marner",
      autor: "George Eliot (trad. anónima)",
      anio: "1861",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Silas Marner, un tejedor de pueblo acusado injustamente de un robo, debe abandonar su comunidad y se instala en la aldea de Raveloe, donde vive aislado y dedicado a su telar y a guardar su oro. Dos sucesos inesperados rompen su soledad: el robo de su tesoro y la aparición de una niña huérfana en su casa. La novela retrata la vida rural inglesa y el modo en que el afecto devuelve a un hombre a la comunidad."},
      porque: {"es":"Para quien ha perdido la confianza en la gente y se ha encerrado en su rutina. Es una historia sobria y cálida sobre cómo un cariño inesperado reabre la puerta a una persona endurecida. Se lee sin prisa y se recomienda tanto a jóvenes como a mayores.","en":"For anyone who has lost trust in people and shut themselves into routine. It is a sober, warm story about how unexpected affection reopens the door for a hardened person. It reads without hurry and can be recommended to young and old alike."},
      imagen: {"src": "img/portadas/george-eliot-silas-marner.jpg", "credito": {"es": "Hugh Thomson, ilustración para «Silas Marner»", "en": "Hugh Thomson, illustration for «Silas Marner»"}, "url": "https://commons.wikimedia.org/wiki/File:Silas_marner_0025.jpg"},
      citas: [
        "Antes su corazón era como un cofrecillo cerrado con llave y que contenía un tesoro; pero ahora el cofrecillo estaba vacío, y la cerradura rota.",
        "Sólo hubiese podido decir que la niña le había venido en lugar de su dinero: que su oro se había vuelto una criatura.",
        "Se encariñaba con aquella tierna criatura que le había sido mandada desde las tinieblas adonde se había marchado su oro."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/24823.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/24823"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 24823 (dominio público); edición de la Biblioteca de La Nación, Buenos Aires, 1919", "url": "https://www.gutenberg.org/ebooks/24823"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/silas-marner"},
      parecidos: ["dostoyevski-el-jugador", "fernan-caballero-lagrimas", "hawthorne-la-letra-escarlata"]
    },
    {
      id: "fernan-caballero-el-alcazar-de-sevilla",
      titulo: "El Alcázar de Sevilla",
      autor: "Fernán Caballero (Cecilia Böhl de Faber)",
      anio: "1862",
      idioma: "es",
      categoria: "ensayo",
      recomendado: false,
      resumen: {"es": "Fernán Caballero guía al lector por el Real Alcázar de Sevilla y lo describe de sala en sala: los patios, el salón de Embajadores, las galerías con sus artesonados y mosaicos, y los jardines con sus rincones. Mezcla la descripción con la memoria de los reyes y las épocas que habitaron el palacio, y no oculta su cariño por el lugar. Es un texto breve del siglo XIX, a medio camino entre la crónica de viaje y la evocación literaria de una ciudad. Sirve de recorrido por un monumento y de muestra de la prosa de la autora de «La Gaviota»."},
      porque: {"es":"Para quien viaja a Sevilla, o sueña con hacerlo, y prefiere llegar con una guía escrita con cariño y no con datos secos. Es corta y se lee en una tarde. También sirve para conocer la prosa de Fernán Caballero lejos de la novela, en un tono más personal.","en":"For anyone travelling to Seville, or dreaming of it, who would rather arrive with a guide written with affection than with dry facts. It is short and can be read in an afternoon. It is also a chance to meet the prose of Fernán Caballero away from the novel, in a more personal tone."},
      imagen: {"src": "img/portadas/fernan-caballero-el-alcazar-de-sevilla.jpg", "credito": {"es": "Photoglob Co., «Patio de las Doncellas, Alcázar de Sevilla», c. 1890", "en": "Photoglob Co., «Court of the Maidens, Alcázar of Seville», c. 1890"}, "url": "https://commons.wikimedia.org/wiki/File%3ASevilla._Alc%C3%A1zar._Patio_de_las_Doncellas_LCCN2017660794.jpg"},
      citas: [
        "¡Lo pasado es tan poético! ¡Lo porvenir lo es tan poco! Hay más mérito en amar lo que fue, que en amar lo que será.",
        "Para evitar, Soberano Señor, que si encuentro agradable la salsa, vaya a antojárseme la perdiz.",
        "Se alza de trecho en trecho una de sus torres, como un roble entre las zarzas que lo oprimen, para respirar en ancha atmósfera y no ahogarse mezquinamente.",
        "Hay otra cosa en estos jardines, que sin ser cosa artística ni regia, sin recuerdo histórico y sin ayuda del tiempo ni del hombre, encanta, y admira, y es un ruiseñor que no busca recuerdos ni bellezas, sino verde hojarasca"
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_Alc%C3%A1zar_de_Sevilla"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El%20Alc%C3%A1zar%20de%20Sevilla"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El%20Alc%C3%A1zar%20de%20Sevilla"}],
      fuente: {"texto": "Transcripción de es.wikisource (dominio público)", "url": "https://es.wikisource.org/wiki/El_Alc%C3%A1zar_de_Sevilla"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-alcazar-de-sevilla"},
      parecidos: ["fernan-caballero-la-gaviota", "fernan-caballero-lagrimas", "mansilla-excursion-a-los-indios-ranqueles"]
    },
    {
      id: "dostoyevski-el-jugador",
      titulo: "El jugador",
      autor: "Fiódor Dostoyevski (trad. Alfonso Nadal)",
      anio: "1866",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Alexei, un joven preceptor ruso, acompaña a la familia de un general arruinado a Ruletenburg, una ciudad balneario alemana. Allí todos esperan la herencia de una anciana pariente, mientras Alexei vive pendiente de Paulina, y la ruleta pasa de entretención a obsesión. Dostoyevski escribió la novela con prisa, en 1866, presionado por sus propias deudas. Esta edición es la traducción de Alfonso Nadal, publicada en Madrid en 1928."},
      porque: {"es":"Para quien quiere entender la obsesión desde dentro, sin sermón: Dostoyevski retrata cómo una afición se vuelve cadena y cómo uno se miente a sí mismo. Es una entrada más breve y ágil que sus novelas grandes, útil para quien teme empezar por Rusia.","en":"For readers who want to understand obsession from the inside, without a sermon: Dostoevsky shows how a pastime turns into a chain and how a person lies to himself. It is a shorter, quicker way in than his big novels, useful for anyone nervous about starting with Russia."},
      imagen: {"src": "img/portadas/dostoyevski-el-jugador.jpg", "credito": {"es": "Edvard Munch, «En la mesa de ruleta en Monte Carlo», 1892", "en": "Edvard Munch, «At the Roulette Table in Monte Carlo», 1892"}, "url": "https://commons.wikimedia.org/wiki/File%3AEdvard_Munch_-_At_the_Roulette_Table_in_Monte_Carlo_-_MM.M.00050_-_Munch_Museum.jpg"},
      citas: [
        "¿Qué soy ahora? Un cero. ¿Qué puedo ser mañana? ¡Mañana puedo resucitar de entre los muertos, comenzar una vida nueva! Puedo descubrir al hombre que hay en mí todavía en tanto que no esté hundido del todo.",
        "Paso días enteros junto al tapete verde observando el juego, sueño con él, me siento embrutecido y me veo cubierto de lodo, como si hubiera caído en una charca.",
        "No sólo ha renunciado usted a la vida, a los intereses personales y sociales, a los deberes de hombre y de ciudadano, a sus amigos... ha renunciado también a sus recuerdos, todo a causa del juego.",
        "Quizás estas sensaciones múltiples, lejos de saciar el alma, no hacen más que irritarla y hacer que exija sensaciones nuevas, cada vez más intensas hasta el agotamiento total."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El_jugador"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El%20jugador"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El%20jugador"}],
      fuente: {"texto": "Edición de Madrid, 1928 (Góngora), traducción de Alfonso Nadal, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/El_jugador"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-jugador-0"},
      parecidos: ["george-eliot-silas-marner", "perez-galdos-el-19-de-marzo-y-el-2-de-mayo", "perez-galdos-la-corte-de-carlos-iv"]
    },
    {
      id: "mansilla-excursion-a-los-indios-ranqueles",
      titulo: "Una excursión a los indios ranqueles",
      autor: "Lucio V. Mansilla",
      anio: "1870",
      idioma: "es",
      categoria: "ensayo",
      recomendado: false,
      resumen: {"es": "En 1870 el coronel Lucio V. Mansilla salió de la frontera de Córdoba hacia las tolderías de los indios ranqueles para tratar un acuerdo de paz. Cuenta el viaje en cartas a su amigo Santiago, con humor, digresiones y una mirada atenta a las costumbres, el idioma y la hospitalidad de los indígenas. Entre parlamentos, fiestas y noches de campamento, retrata al cacique Mariano Rosas y a los hombres que lo rodean. Es una crónica clásica de la frontera argentina del siglo XIX, en dos tomos."},
      porque: {"es":"Para quien quiere conocer la frontera del siglo XIX desde un testigo que conversa, bromea y observa con curiosidad. La forma de cartas hace la lectura amena, y el libro ayuda a comprender un encuentro entre dos mundos con sus matices. Es largo, pero se puede avanzar por episodios.","en":"For readers who want to know the nineteenth-century frontier through a witness who chats, jokes and observes with curiosity. The letter form makes for pleasant reading, and the book helps one grasp an encounter between two worlds in all its nuance. It is long, but it can be read episode by episode."},
      imagen: {"src": "img/portadas/mansilla-excursion-a-los-indios-ranqueles.jpg", "credito": {"es": "Johann Moritz Rugendas, «El regreso de la cautiva», 1838", "en": "Johann Moritz Rugendas, «The Return of the Captive Woman», 1838"}, "url": "https://commons.wikimedia.org/wiki/File%3AEl_Regreso_de_la_Cautiva_-Buenos_Aires,_seg%C3%BAn_Rugendas.tif"},
      citas: [
        "Es indudable que la civilización tiene sus ventajas sobre la barbarie; pero no tantas como aseguran los que se dicen civilizados.",
        "La civilización consiste, si yo me hago una idea exacta de ella, en varias cosas. En usar cuellos de papel, que son los más económicos, botas de charol y guantes de cabritilla. En que haya muchos médicos y muchos enfermos, muchos abogados y muchos pleitos, muchos soldados y muchas guerras, muchos ricos y muchos pobres.",
        "Ni el amor, ni el odio, ni el dolor, ni la alegría, absorben por completo la existencia de ningún mortal. Sólo Dios es imperecedero.",
        "La amistad no se mide, se prueba.",
        "Digan lo que quieran, si la felicidad existe, si la podemos concretar y definir, ella está en los extremos."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg, tomo I", "url": "https://www.gutenberg.org/ebooks/63600.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg, tomo I", "url": "https://www.gutenberg.org/ebooks/63600"}, {"formato": "epub", "texto": "Project Gutenberg, tomo II", "url": "https://www.gutenberg.org/ebooks/63767.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg, tomo II", "url": "https://www.gutenberg.org/ebooks/63767"}],
      fuente: {"texto": "Project Gutenberg, libros n.º 63600 y 63767 (edición de Buenos Aires, 1909; dominio público)", "url": "https://www.gutenberg.org/ebooks/63600"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/una-excursion-los-indios-ranqueles"},
      parecidos: ["fernan-caballero-el-alcazar-de-sevilla", "moratin-origenes-teatro-espanol", "moratin-la-derrota-de-los-pedantes"]
    },
    {
      id: "hernandez-martin-fierro",
      titulo: "Martín Fierro",
      autor: "José Hernández",
      anio: "1872",
      idioma: "es",
      categoria: "poesia",
      recomendado: false,
      resumen: {"es": "Poema narrativo en dos partes, «El gaucho Martín Fierro» (1872) y «La vuelta de Martín Fierro» (1879), sobre la vida de un paisano de la pampa argentina. Martín Fierro, un hombre trabajador, es llevado a la fuerza a servir en la frontera, pierde su hogar y su vida cambia para siempre; lo cuenta cantando al compás de la guitarra. La segunda parte recoge su regreso, sus encuentros y los consejos que deja a sus hijos. Es el poema nacional argentino y un testimonio de las penurias y la cultura del gaucho."},
      porque: {"es":"Para quien quiere conocer una de las voces fundacionales de la poesía de América y entender el alma del paisano de la pampa. Los versos, hechos para cantarse, se leen mejor en voz alta y se recuerdan solos. Los consejos de la segunda parte siguen hablando de la familia y de la amistad.","en":"For readers who want to know one of the founding voices of Latin American poetry and to understand the soul of the countryman of the pampa. The verses, made to be sung, are best read aloud and stay in the memory on their own. The advice in the second part still speaks about family and friendship."},
      imagen: {"src": "img/portadas/hernandez-martin-fierro.jpg", "credito": {"es": "Juan León Pallière, «Idilio criollo», c. 1861", "en": "Juan León Pallière, «Creole Idyll», c. 1861"}, "url": "https://commons.wikimedia.org/wiki/File%3AIdilio_criollo_-_Juan_Le%C3%B3n_Palli%C3%A8re.jpg"},
      citas: [
        "Aquí me pongo a cantar / Al compás de la vigüela, / Que el hombre que lo desvela / Una pena extraordinaria / Como la ave solitaria / Con el cantar se consuela.",
        "Los hermanos sean unidos / porque ésa es la ley primera / tengan unión verdadera / en cualquier tiempo que sea, / porque, si entre ellos pelean, / los devoran los de ajuera.",
        "Muchas cosas pierde el hombre / que a veces las vuelve a hallar; / pero les debo enseñar, / y es gúeno que lo recuerden: / si la vergüenza se pierde, / jamás se vuelve a encontrar.",
        "Ave de pico encorvado / le tiene al robo afición; / pero el hombre de razón / no roba jamás un cobre, / pues no es vergüenza ser pobre / y es vergüenza ser ladrón.",
        "El primer cuidao del hombre / es defender el pellejo. / Lleváte de mi consejo, / fijáte bien en lo que hablo: / el diablo sabe por diablo, / pero más sabe por viejo."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg, El gaucho Martín Fierro", "url": "https://www.gutenberg.org/ebooks/14765.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg, El gaucho Martín Fierro", "url": "https://www.gutenberg.org/ebooks/14765"}, {"formato": "epub", "texto": "Project Gutenberg, La vuelta de Martín Fierro", "url": "https://www.gutenberg.org/ebooks/15066.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg, La vuelta de Martín Fierro", "url": "https://www.gutenberg.org/ebooks/15066"}],
      fuente: {"texto": "Project Gutenberg, libros n.º 14765 y 15066 (dominio público)", "url": "https://www.gutenberg.org/ebooks/14765"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/martin-fierro"},
      parecidos: ["dario-cantos-de-vida-y-esperanza", "lope-la-gatomaquia", "cervantes-viaje-al-parnaso"]
    },
    {
      id: "perez-galdos-el-19-de-marzo-y-el-2-de-mayo",
      titulo: "El 19 de marzo y el 2 de mayo",
      autor: "Benito Pérez Galdós",
      anio: "1873",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Tercer Episodio nacional. En marzo de 1808 Gabriel Araceli trabaja como cajista en la imprenta del «Diario de Madrid» y vive de cerca los sucesos que cambian el país: el motín de Aranjuez contra Godoy y la entrada de los franceses en Madrid. El relato llega hasta el levantamiento popular del 2 de mayo, con figuras como Daoiz, y mezcla la historia con los amores y las preocupaciones del narrador. Galdós cuenta en primera persona cómo un pueblo comienza una guerra."},
      porque: {"es":"Para quien quiere aprender historia de España con el tono de un testigo: Galdós cuenta los días de 1808 con el pulso de un muchacho común, no de un general. Sirve a quien empieza los Episodios nacionales y quiere ver cómo una gran guerra nace desde la calle.","en":"For readers who want to learn Spanish history in the voice of an eyewitness: Galdós tells the days of 1808 through the pulse of an ordinary young man, not a general. It suits anyone starting the Episodios nacionales who wants to see how a great war begins in the street."},
      imagen: {"src": "img/portadas/perez-galdos-el-19-de-marzo-y-el-2-de-mayo.jpg", "credito": {"es": "Francisco de Goya, «El 2 de mayo de 1808 en Madrid (La carga de los mamelucos)», 1814", "en": "Francisco de Goya, «The Second of May 1808 (The Charge of the Mamelukes)», 1814"}, "url": "https://commons.wikimedia.org/wiki/File%3AEl_dos_de_mayo_de_1808_en_Madrid.jpg"},
      citas: [
        "Pasan años y más años: las revoluciones se suceden, hechas en comandita por los grandes hombres y por el vulgo, sin que todo lo demás que existe en medio de estas dos extremidades se tome el trabajo de hacer sentir su existencia.",
        "El hombre es así. Gusta mucho de las caídas, y el día en que un poderoso de la tierra viene al suelo siempre es un día feliz.",
        "Mi vida al principio era tan triste y tan uniforme como aquel oficio, que en sus rudimentos esclaviza la inteligencia sin entretenerla"
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/67189.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/67189"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 67189 (edición de 1907; dominio público)", "url": "https://www.gutenberg.org/ebooks/67189"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/ep-nac-1a-3-el-19-de-marzo-y-el-2-de-mayo"},
      parecidos: ["galdos-batalla-arapiles", "galdos-de-onate-a-la-granja", "galdos-equipaje-rey-jose"]
    },
    {
      id: "perez-galdos-la-corte-de-carlos-iv",
      titulo: "La corte de Carlos IV",
      autor: "Benito Pérez Galdós",
      anio: "1873",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Segundo de los Episodios nacionales. En 1807 Gabriel Araceli vive en Madrid como criado de una actriz del teatro del Príncipe y desde allí asiste a la vida de la capital y a las intrigas de la Corte. El favorito Godoy, el príncipe Fernando y la conspiración de El Escorial forman el telón de fondo de una historia en que también hay amores y enredos personales. Galdós retrata la España de vísperas de la invasión francesa a través de los ojos de un joven que tiene que abrirse paso."},
      porque: {"es":"Sirve a quien quiere entender cómo se llegó a la crisis de 1808 sin abrir un manual de historia. Mirar la Corte desde el piso de un criado enseña que el poder también se ve desde abajo, y Galdós lo cuenta con ritmo de folletín, ameno de leer.","en":"A good pick if you want to understand how Spain slid into the crisis of 1808 without opening a history textbook. Watching the Court from a servant's point of view shows that power looks different from below, and Galdós tells it at the pace of a serial novel, easy and entertaining to read."},
      imagen: {"src": "img/portadas/perez-galdos-la-corte-de-carlos-iv.jpg", "credito": {"es": "Francisco de Goya, «La familia de Carlos IV», 1800-1801", "en": "Francisco de Goya, «The Family of Charles IV», 1800-1801"}, "url": "https://commons.wikimedia.org/wiki/File%3ALa_familia_de_Carlos_IV.jpg"},
      citas: [
        "Pues tú pensando en ser hombre ilustre y poderoso, sin ser noble, ni rico, ni sabio, eres como una tortuga que se empeñara en subir volando al pico más alto de Guadarrama.",
        "Si esa personita le sube a usted, será como si un águila o buitre cogiera por su concha a la tortuga para llevársela por los aires. Sí, te levantará; pero cuando estés arriba, el pájaro no va a estarse toda la vida con tanto peso en las alas, te dirá: «Ahora, niño mío, mantente solo.»",
        "La verdad es que había mucha hipocresía entonces: porque las cosas no se hicieran en público, no dejaban de hacerse, y siendo menos libres las costumbres, no por eso eran mejores.",
        "En cuanto a mí, siempre me han hecho gracia estos tipos de la vanidad humana, que son sin disputa los que más divierten y los que más enseñan."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/67155.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/67155"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 67155 (edición de Madrid, 1886; dominio público)", "url": "https://www.gutenberg.org/ebooks/67155"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-corte-de-carlos-iv"},
      parecidos: ["galdos-batalla-arapiles", "galdos-de-onate-a-la-granja", "galdos-equipaje-rey-jose"]
    },
    {
      id: "perez-galdos-trafalgar",
      titulo: "Trafalgar",
      autor: "Benito Pérez Galdós",
      anio: "1873",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Primer libro de los Episodios nacionales. Gabriel Araceli, un muchacho del barrio gaditano de la Viña, cuenta cómo en 1805 se vio metido en el combate naval de Trafalgar, entre la escuadra franco-española y la de Nelson. A su lado van marinos veteranos, entre ellos el viejo Marcial, cuyas discusiones y recuerdos muestran cómo se vivía la guerra desde abajo. Galdós mezcla la historia de España con la vida de la gente común y abre así la serie con que retrató el siglo XIX."},
      porque: {"es":"Es la puerta de entrada más cómoda a los Episodios nacionales: corto, vivo y contado por un muchacho que no entiende del todo lo que presencia. Ayuda a ver la guerra sin héroes de bronce, con la mirada de la gente común que la sufre.","en":"The easiest way into the Episodios nacionales: short, lively and told by a boy who does not fully grasp what he is witnessing. It helps you see war without bronze heroes, through the eyes of the ordinary people who live through it."},
      imagen: {"src": "img/portadas/galdos-trafalgar.jpg", "credito": {"es": "J. M. W. Turner, «La batalla de Trafalgar», 1822", "en": "J. M. W. Turner, «The Battle of Trafalgar», 1822"}, "url": "https://commons.wikimedia.org/wiki/File:Turner,_The_Battle_of_Trafalgar_(1822).jpg"},
      citas: [
        "Por primera vez entonces percibí con completa claridad la idea de la patria, y mi corazón respondió a ella con espontáneos sentimientos, nuevos hasta aquel momento en mi alma.",
        "Pensé que también ellos tendrían su patria querida, que ésta les habría confiado la defensa de su honor; me pareció que en aquella tierra, para mí misteriosa, que se llamaba Inglaterra, habían de existir, como en España, muchas gentes honradas",
        "Cercano al sepulcro, y considerándome el más inútil de los hombres, ¡aún haces brotar lágrimas de mis ojos, amor santo de la patria!"
      ],
      archivos: {"epub": "libros/galdos-trafalgar.epub", "pdf": "libros/galdos-trafalgar.pdf"},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/16961.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/16961"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 16961 (dominio público)", "url": "https://www.gutenberg.org/ebooks/16961"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/trafalgar-0"},
      parecidos: ["galdos-batalla-arapiles", "galdos-de-onate-a-la-granja", "galdos-equipaje-rey-jose"]
    },
    {
      id: "verne-la-vuelta-al-mundo-en-80-dias",
      titulo: "La vuelta al mundo en ochenta días",
      autor: "Julio Verne (trad. Vicente Guimerá)",
      anio: "1873",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "En 1872, Phileas Fogg, un caballero inglés de hábitos exactos, apuesta con sus compañeros del Reform Club que puede dar la vuelta al mundo en ochenta días. Parte esa misma noche con su criado Picaporte, y el viaje por tren, barco, elefante y trineo se llena de contratiempos, además de un detective que lo sigue creyéndolo un ladrón. La novela es una carrera contra el calendario por la India, Asia y Estados Unidos, y todo depende de la puntualidad. Esta edición es la traducción de Vicente Guimerá, publicada en Madrid en 1885."},
      porque: {"es":"Para quien busca una lectura que se avance sola, de esas que se devoran en un fin de semana. Verne convierte una apuesta en una carrera contra el reloj y, de paso, regala un buen rato de buen humor, ideal para lectores jóvenes o para volver a la aventura de la infancia.","en":"For anyone looking for a book that practically reads itself, the kind you finish in a weekend. Verne turns a bet into a race against the clock and, along the way, offers a good dose of humor. It suits young readers as much as adults who miss the adventures of childhood."},
      imagen: {"src": "img/portadas/verne-la-vuelta-al-mundo-en-80-dias.jpg", "credito": {"es": "Alphonse de Neuville y Léon Benett, ilustración de «La vuelta al mundo en ochenta días», 1872", "en": "Alphonse de Neuville and Léon Benett, illustration for «Around the World in Eighty Days», 1872"}, "url": "https://commons.wikimedia.org/wiki/File%3A'Around_the_World_in_Eighty_Days'_by_Neuville_and_Benett_06.jpg"},
      citas: [
        "Pero, ¿qué había ganado con esa excursión? ¿Qué había traído de su viaje? Nada, se dirá. Nada, enhorabuena, a no ser una linda mujer, que, por inverosímil que parezca, le hizo el más feliz de los hombres. Y en verdad, ¿no se daría por menos que eso la vuelta al mundo?",
        "No existe lo imprevisto.",
        "Un mínimo bien empleado basta para todo.",
        "Sabía que en la vida hay que dedicar mucho al rozamiento, y como el rozamiento entorpece, no se rozaba con nadie."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/La_vuelta_al_mundo_en_ochenta_d%C3%ADas"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=La%20vuelta%20al%20mundo%20en%20ochenta%20d%C3%ADas"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=La%20vuelta%20al%20mundo%20en%20ochenta%20d%C3%ADas"}],
      fuente: {"texto": "Edición de Madrid, 1885 (Sáenz de Jubera), traducción de Vicente Guimerá, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/La_vuelta_al_mundo_en_ochenta_d%C3%ADas"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-vuelta-al-mundo-en-80-dias"},
      parecidos: ["perez-galdos-el-19-de-marzo-y-el-2-de-mayo", "perez-galdos-la-corte-de-carlos-iv", "perez-galdos-trafalgar"]
    },
    {
      id: "hugo-los-miserables",
      titulo: "Los miserables",
      autor: "Víctor Hugo (trad. J. A. R.)",
      anio: "1862",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Francia, 1815. Juan Valjean, un presidiario que sale tras diecinueve años de galeras por haber robado un pan, es acogido por el bondadoso obispo Myriel, a quien roba la cubertería de plata; el obispo, en vez de denunciarlo, le regala los candelabros y le pide que sea un hombre honrado. Valjean se transforma en un empresario y alcalde respetado, pero lo persigue el inspector Javert. Su vida se enlaza con la de Fantina, una madre desdichada, y con la de su hija Cosette, a quien cría, y después con la del joven Mario, en el París de las barricadas de 1832. Es una de las grandes novelas del siglo XIX.", "en": "France, 1815. Jean Valjean, a convict released after nineteen years in the galleys for stealing a loaf of bread, is taken in by the kindly Bishop Myriel, whose silver he steals; instead of denouncing him, the bishop gives him the candlesticks and asks him to become an honest man. Valjean becomes a respected businessman and mayor, but Inspector Javert pursues him. His life is bound up with that of Fantine, an unhappy mother, and her daughter Cosette, whom he raises, and then with the young Marius, in the Paris of the 1832 barricades. It is one of the great novels of the nineteenth century."},
      porque: {"es": "Para quien busca una novela larga y grande, con una historia de redención en el centro: un hombre que cambia por la misericordia que recibe y que la devuelve a otros. Mezcla aventura, persecución, amor y largas páginas sobre la historia y la sociedad de su tiempo, que se pueden leer despacio. Es larga: conviene leerla en libros, no de corrido.", "en": "For readers who want a long, great novel with a story of redemption at its center: a man who changes through the mercy he receives and gives it to others. It mixes adventure, pursuit, love and long pages on the history and society of its time, which can be read slowly. It is long: best read book by book, not at a stretch."},
      imagen: {"src": "img/portadas/hugo-los-miserables.jpg", "credito": {"es": "Frédéric Lix, «El obispo y el forzado», ilustración de «Los miserables», c. 1879", "en": "Frédéric Lix, “The Bishop and the Convict”, illustration for «Les Misérables», c. 1879"}, "url": "https://commons.wikimedia.org/wiki/File:L%E2%80%99%C3%A9v%C3%AAque_et_le_for%C3%A7at,_578.jpg"},
      citas: ["Existe un espectáculo más grande que el del mar, el del cielo; pero hay otro más grande que el del cielo, es el del interior del alma.", "Juan Valjean, hermano mío, ya no pertenecéis al mal, sino al bien. Es vuestra alma la que yo compro; yo la separo del espíritu del mal para entregársela a Dios", "Me habéis prometido ser un hombre digno. Yo compro vuestra alma. Yo se la retiro al espíritu del mal y la entrego al Dios bueno", "Escribir el poema de la conciencia humana, aunque no sea más que a propósito de un solo hombre"],
      archivos: {"epub": "libros/hugo-los-miserables.epub", "pdf": "libros/hugo-los-miserables.pdf"},
      externos: [{"formato": "web", "texto": "Wikisource (versión abreviada de Jacinto Labaila)", "url": "https://es.wikisource.org/wiki/Los_miserables_(Labaila_tr.)"}, {"formato": "epub", "texto": "Wikisource (versión abreviada de Jacinto Labaila)", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Los%20miserables%20%28Labaila%20tr.%29"}, {"formato": "pdf", "texto": "Wikisource (versión abreviada de Jacinto Labaila)", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Los%20miserables%20%28Labaila%20tr.%29"}],
      fuente: {"texto": "Project Gutenberg, libros n.º 75739 y 78068 (dominio público), edición de Maucci, Barcelona, 1897, versión española de J. A. R.", "url": "https://www.gutenberg.org/ebooks/75739"},
      editorial: {"es": "Edición digital de Proyecto Fénix sobre la versión española de J. A. R. (Maucci, Barcelona, 1897), con la ortografía actual y los diálogos entre comillas angulares.", "en": "Proyecto Fénix digital edition based on the Spanish version by J. A. R. (Maucci, Barcelona, 1897), with current spelling and dialogues in angle quotation marks."},
      delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/los-miserables"},
      parecidos: ["manzoni-los-novios", "dickens-el-cantico-de-navidad", "wallace-ben-hur"]
    },
    {
      id: "verne-la-isla-misteriosa",
      titulo: "La isla misteriosa",
      autor: "Julio Verne (trad. Nemesio Fernández Cuesta)",
      anio: "1874",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "En 1865, durante la guerra de Secesión, cinco prisioneros nordistas huyen de Richmond en un globo y una tormenta los arroja en una isla desierta del Pacífico. Guiados por el ingeniero Ciro Smith, sin más recursos que sus manos y su ingenio, fabrican fuego, ladrillos y hierro hasta levantar una colonia en la roca. Pero la isla esconde sucesos que nadie explica, y los náufragos sospechan que no están solos. Esta edición es la traducción de Nemesio Fernández Cuesta, publicada por Sáenz de Jubera en Madrid en 1930."},
      porque: {"es":"Para quien disfruta viendo cómo se levanta un mundo desde cero, donde cada herramienta cuesta capítulos de ingenio. Conviene leerla sin prisa, por partes, y se pueden saltar sin culpa las explicaciones técnicas más largas si cansan, porque el misterio y el compañerismo sostienen el relato. Sirve a lectores jóvenes y adultos que quieran una aventura de supervivencia con corazón.","en":"For anyone who enjoys watching a world being built from nothing, where every tool costs whole chapters of ingenuity. It is best read unhurried, one part at a time, and the longer technical explanations can be skimmed without guilt when they tire, because the mystery and the camaraderie carry the story. It suits young readers and adults who want a survival adventure with heart."},
      imagen: {"src": "img/portadas/verne-la-isla-misteriosa.jpg", "credito": {"es": "Jules Férat, el globo de los náufragos llega a la isla, ilustración de «La isla misteriosa», 1874", "en": "Jules Férat, the castaways’ balloon reaches the island, illustration for «The Mysterious Island», 1874"}, "url": "https://commons.wikimedia.org/wiki/File%3A'The_Mysterious_Island'_by_Jules_F%C3%A9rat_004.jpg"},
      citas: [
        "Que no nos consideremos náufragos, sino colonos que hemos venido aquí a colonizar.",
        "Amigos, éste es mineral de hierro, éste es de pirita, éste de arcilla, esto es cal, esto es carbón. He aquí lo que nos da la naturaleza, y ésta es la parte que ha tomado en el trabajo común. ¡Mañana haremos el nuestro!",
        "Tanto valía encontrarse con Ciro en una isla desierta como sin él en la misma industriosa ciudad de la Unión. Con él no podía faltar nada; con él no había que desesperar.",
        "Los arcos y las flechas han valido durante siglos para ensangrentar el mundo. La pólvora es invención de ayer y la guerra es tan vieja como la raza humana, desgraciadamente."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "OneMoreLibrary", "url": "https://onemorelibrary.com/index.php/en/languages/spanish/book/literatura-francesa-134/la-isla-misteriosa-1253"}, {"formato": "epub", "texto": "OneMoreLibrary", "url": "https://onemorelibrary.com/index.php?option=com_djclassifieds&format=raw&view=download&task=download&fid=28286"}, {"formato": "pdf", "texto": "OneMoreLibrary", "url": "https://onemorelibrary.com/index.php?option=com_djclassifieds&format=raw&view=download&task=download&fid=28285"}],
      fuente: {"texto": "Edición de Madrid, 1930 (Sáenz de Jubera), traducción de Nemesio Fernández Cuesta, en OneMoreLibrary (dominio público)", "url": "https://onemorelibrary.com/index.php/en/languages/spanish/book/literatura-francesa-134/la-isla-misteriosa-1253"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-isla-misteriosa"},
      parecidos: ["stevenson-isla-del-tesoro", "swift-los-viajes-de-gulliver", "verne-la-vuelta-al-mundo-en-80-dias"]
    },
    {
      id: "perez-galdos-juan-martin-el-empecinado",
      titulo: "Juan Martín el Empecinado",
      autor: "Benito Pérez Galdós",
      anio: "1874",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Noveno de los Episodios nacionales, dedicado a la guerra de guerrillas contra Napoleón. Galdós deja un momento las grandes batallas y las luchas políticas para contar el levantamiento del pueblo en los campos, con partidas que nacen en la tierra y se organizan sin ayuda del Estado. El centro del relato es Juan Martín Díez, el Empecinado, jefe guerrillero popular, y la campaña de 1811 en torno a Guadalajara y Valencia. Es una mirada a esa guerra irregular que sostuvo la resistencia española."},
      porque: {"es":"Muestra que una nación puede resistir desde la base, sin generales ni decretos. Sirve a quien quiere pensar qué mueve a un hombre del campo a levantarse contra un ejército poderoso, y a quien disfruta de un Galdós más rural y menos cortesano.","en":"It shows that a nation can resist from the ground up, without generals or decrees. It suits anyone who wonders what moves a countryman to rise against a powerful army, and readers who enjoy a Galdós who is more rural and less courtly."},
      imagen: {"src": "img/portadas/perez-galdos-juan-martin-el-empecinado.jpg", "credito": {"es": "Francisco de Goya, «Juan Martín Díez, el Empecinado», c. 1814-1815", "en": "Francisco de Goya, «Juan Martín Díez, the Empecinado», c. 1814-1815"}, "url": "https://commons.wikimedia.org/wiki/File%3AJuan_Mart%C3%ADn_D%C3%ADez,_el_Empecinado_by_Goya.jpg"},
      citas: [
        "Hablaremos ahora de las guerrillas, que son la verdadera guerra nacional; del levantamiento del pueblo en los campos; de aquellos ejércitos espontáneos, nacidos en la tierra como la yerba nativa, cuya misteriosa simiente no arrojaron las manos del hombre.",
        "Los guerrilleros constituyen nuestra esencia nacional. Ellos son nuestro cuerpo y nuestra alma; son el espíritu, el genio, la Historia de España; ellos son todo, grandeza y miseria, un conjunto informe de cualidades contrarias, la dignidad dispuesta al heroísmo, la crueldad inclinada al pillaje.",
        "Hay algo más: hay ambición de gloria, de llevar a cabo grandes proezas, de asombrar al mundo con el poder de un solo hombre; hay un ansia horrorosa de que ningún nacido valga más que yo, ni pueda más que yo."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/67705.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/67705"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 67705 (edición de 1908; dominio público)", "url": "https://www.gutenberg.org/ebooks/67705"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/ep-nac-1a-9-juan-martin-el-empecinado"},
      parecidos: ["galdos-batalla-arapiles", "galdos-de-onate-a-la-granja", "galdos-equipaje-rey-jose"]
    },
    {
      id: "perez-galdos-napoleon-en-chamartin",
      titulo: "Napoleón en Chamartín",
      autor: "Benito Pérez Galdós",
      anio: "1874",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Quinto de los Episodios nacionales. A fines de 1808 Napoleón se instala en Chamartín, a las puertas de Madrid, y la ciudad se prepara para resistir o rendirse. Gabriel Araceli sigue allí los pasos de personajes madrileños, entre ellos el conde de Rumblar, y retrata la vida de una capital dividida entre la defensa y el miedo. Galdós combina las escenas históricas, como las jornadas de Somosierra y el cerco de la capital, con las historias personales de sus protagonistas."},
      porque: {"es":"Muy útil para sentir cómo se vive una ciudad que espera al invasor: el miedo, las dudas y las ganas de resistir conviven en las mismas calles. Quien ya leyó los primeros Episodios encontrará aquí un Madrid más tenso y más humano.","en":"Very useful for feeling what it is like to live in a city waiting for the invader: fear, doubt and the will to resist share the same streets. Readers who have already enjoyed the first Episodios will find here a tenser and more human Madrid."},
      imagen: {"src": "img/portadas/perez-galdos-napoleon-en-chamartin.jpg", "credito": {"es": "Antoine-Jean Gros, «Capitulación de Madrid, 4 de diciembre de 1808», 1810", "en": "Antoine-Jean Gros, «Capitulation of Madrid, 4 December 1808», 1810"}, "url": "https://commons.wikimedia.org/wiki/File%3AAntoine-Jean_Gros_-_Capitulation_de_Madrid,_le_4_d%C3%A9cembre_1808.jpg"},
      citas: [
        "Levantábase tarde, y después de dar cuerda a sus relojes, se ponía a disposición del peluquero, quien en poco más de hora y media le arreglaba la cabeza por fuera, que por dentro solo Dios pudiera hacerlo.",
        "Parece, en verdad, mentira que Moratín y Rabadán, que Comella y Meléndez hayan vivido en un mismo siglo. Pero España es así.",
        "¿Tú sabes lo que significa cumplir uno con su deber? ¿Tú sabes lo que significa el honor? Y si sabes todo esto, ¿ignoras lo que es la honra de la patria, que vale más que la propia honra?"
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/67360.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/67360"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 67360 (edición de 1907; dominio público)", "url": "https://www.gutenberg.org/ebooks/67360"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/ep-nac-1a-5-napoleon-en-chamartin"},
      parecidos: ["galdos-batalla-arapiles", "galdos-de-onate-a-la-granja", "galdos-equipaje-rey-jose"]
    },
    {
      id: "galdos-batalla-arapiles",
      titulo: "La batalla de los Arapiles",
      autor: "Benito Pérez Galdós",
      anio: "1875",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Décimo episodio de la primera serie de los Episodios nacionales, narrado por Gabriel Araceli. En 1812 las tropas de Wellington avanzan por Castilla contra el ejército francés hasta chocar con él junto a Salamanca. Mientras tanto Gabriel sigue la pista de Santorcaz y de Inés, las personas que marcan su destino personal. La novela une la crónica de una batalla decisiva de la guerra de la Independencia con la historia íntima de su narrador."},
      porque: {"es":"Para el lector que ya se encariñó con Gabriel Araceli y quiere ver cómo cierra su camino: la batalla importa, pero lo que se queda es el destino de un hombre. Cierra la primera serie con pulso y deja ganas de seguir con Galdós.","en":"For the reader who has grown fond of Gabriel Araceli and wants to see where his path leads: the battle matters, but what stays with you is one man's fate. It closes the first series with energy and leaves you wanting more of Galdós."},
      imagen: {"src": "img/portadas/galdos-batalla-arapiles.jpg", "credito": {"es": "Francisco de Goya, «El duque de Wellington», c. 1812-1814", "en": "Francisco Goya, «The Duke of Wellington», c. 1812-1814"}, "url": "https://commons.wikimedia.org/wiki/File:Goya_-_Duke_of_Wellington_-_NG6322.jpg"},
      citas: [
        "La desesperación no es la principal fuente del valor",
        "Tornando a cargar con aquella constancia imperturbable que, si no es el heroísmo mismo, es lo que más se le parece",
        "Ellos suspenden el ánimo, despiertan la sensibilidad, avivan el valor, infunden entusiasmo por las grandes acciones, engrandecen la gloria y achican el peligro en todos los momentos de la vida.",
        "Retrocede la Historia, cansada de hacer tonterías, y con pueril entusiasmo hojea las páginas de su propio diario, y luego busca la espada en el cajón de los olvidados y sublimes juguetes"
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/67817.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/67817"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 67817 (dominio público). Edición de Madrid, Perlado, Páez y Compañía, 1907", "url": "https://www.gutenberg.org/ebooks/67817"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/ep-nac-1a-10-la-batalla-de-los-arapiles"},
      parecidos: ["galdos-de-onate-a-la-granja", "galdos-equipaje-rey-jose", "galdos-faccioso-mas-frailes-menos"]
    },
    {
      id: "galdos-equipaje-rey-jose",
      titulo: "El equipaje del rey José",
      autor: "Benito Pérez Galdós",
      anio: "1875",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Episodio nacional de la segunda serie. En marzo de 1813, cuando el rey José Bonaparte y su corte se preparan para dejar Madrid, el traslado de su equipaje cruza la vida de varios madrileños y de Salvador Monsalud, el protagonista de la serie. Galdós retrata el ocaso del dominio francés y la incertidumbre de una ciudad que no sabe qué vendrá después. La historia mezcla intriga, humor y afectos con el telón de fondo de la guerra de la Independencia."},
      porque: {"es":"Interesa a quien busca ver la historia desde su lado menos épico: el fin de un régimen visto en maletas, carros y vecinos desconcertados. Es una buena lectura para quien quiere entender cómo se vive un cambio de época sin saber aún qué viene.","en":"It appeals to those who like history from its least epic side: the end of a regime seen through luggage, carts and bewildered neighbors. A good read if you want to grasp what it feels like to live through a change of era without knowing what comes next."},
      imagen: {"src": "img/portadas/galdos-equipaje-rey-jose.jpg", "credito": {"es": "Robert Lefèvre, «José Bonaparte, rey de España», retrato", "en": "Robert Lefèvre, «Joseph Bonaparte, King of Spain», portrait"}, "url": "https://commons.wikimedia.org/wiki/File:Joseph_Bonaparte,_King_of_Spain,_by_Robert_Lefevre_-_Apsley_House_-_London,_UK_-_DSC06657.jpg"},
      citas: [
        "¿Por qué hemos de ver la Historia en los bárbaros fusilazos de algunos millares de hombres que se mueven como máquinas a impulsos de una ambición superior, y no hemos de verla en las ideas y en los sentimientos de ese joven oscuro?",
        "¡Si en la Historia no hubiera más que batallas; si sus únicos actores fueran las personas célebres, cuán pequeña sería! Está en el vivir lento y casi siempre doloroso de la sociedad, en lo que hacen todos y en lo que hace cada uno.",
        "En ella nada es indigno de la narración, así como en la naturaleza no es menos digno de estudio el olvidado insecto que la inconmensurable arquitectura de los mundos.",
        "Está escrito que en ciertos casos, tal vez siempre, el rostro de una mujer tenga mayores dimensiones y ocupe dentro del universo más grande espacio que las inmensidades materiales y morales de la patria."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/69578.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/69578"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 69578 (dominio público). Edición de Madrid, Sucesores de Hernando, 1908", "url": "https://www.gutenberg.org/ebooks/69578"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/ep-nac-2a-1-el-equipaje-del-rey-jose"},
      parecidos: ["galdos-batalla-arapiles", "galdos-de-onate-a-la-granja", "galdos-faccioso-mas-frailes-menos"]
    },
    {
      id: "galdos-memorias-cortesano-1815",
      titulo: "Memorias de un cortesano de 1815",
      autor: "Benito Pérez Galdós",
      anio: "1875",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Episodio nacional de la segunda serie, contado en primera persona por Juan Bragas de Pipaón, un funcionario que sirvió a José Bonaparte y que, tras la restauración de Fernando VII, busca hacerse un lugar en la corte. Pipaón relata con ironía sus trabajos, sus astucias y su ascenso entre las covachuelas y el Consejo de Castilla. A través de su voz, Galdós retrata las intrigas, los favores y las ambiciones de un Madrid que vuelve al absolutismo."},
      porque: {"es":"Un retrato irónico del oportunista que sabe sobrevivir a todos los gobiernos. Se disfruta por su humor seco y sirve para reconocer, hoy como entonces, las artes de quien medra cerca del poder. Buena lectura para quien guste de la sátira bien servida.","en":"An ironic portrait of the opportunist who knows how to survive every government. It is enjoyed for its dry humor and helps you recognize, today as then, the arts of those who climb near power. A fine read for anyone who likes satire well served."},
      imagen: {"src": "img/portadas/galdos-memorias-cortesano-1815.jpg", "credito": {"es": "Francisco de Goya, «Fernando VII con manto real», 1814-1815", "en": "Francisco Goya, «Ferdinand VII in his robes of state», 1814-1815"}, "url": "https://commons.wikimedia.org/wiki/File:Francisco_Goya_-_Portrait_of_Ferdinand_VII_of_Spain_in_his_robes_of_state_(1815)_-_Prado.jpg"},
      citas: [
        "Así es el absolutismo, hijo mío: sus palabras podrán ser bonitas, rosadas, luminosas y movibles; pero sus ideas son fijas, inmutables, pesadas. No mires lo de fuera, sino lo de dentro. Estudia el corazón de los hombres y no atiendas a lo que articulan los labios, que siempre han de pagar tributo a las conveniencias, a la moda, a las preocupaciones.",
        "No insultaba jamás a los vencidos, sin duda por la consideración de que pudieran ser vencedores.",
        "Casi siempre engaña la apariencia en los hombres de estado.",
        "Cuanto puede denigrar a los hombres la bajeza, la adulación, la falsedad, la doblez, la vil codicia, la envidia, la crueldad, todo lo acumuló aquel sexenio en su nefanda empolladura, que ni siquiera supo hacer el mal con talento."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/70868.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/70868"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 70868 (dominio público). Séptima edición, Madrid, Obras de Pérez Galdós, 1903", "url": "https://www.gutenberg.org/ebooks/70868"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/ep-nac-2a-2-memorias-de-un-cortesano-de-1815"},
      parecidos: ["galdos-batalla-arapiles", "galdos-de-onate-a-la-granja", "galdos-equipaje-rey-jose"]
    },
    {
      id: "flaubert-leyenda-san-julian",
      titulo: "La leyenda de San Julián el Hospitalario",
      autor: "Gustave Flaubert (trad. Luis Bello)",
      anio: "1877",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Cuento ambientado en la Edad Media sobre Julián, hijo de unos señores que viven en un castillo entre bosques. Apasionado por la caza desde joven, recibe un día un anuncio que le cambia la vida, y el relato sigue sus esfuerzos por escapar de ese destino y su largo camino de penitencia. Flaubert lo escribió inspirado en una antigua vidriera de la catedral de Ruan, con un estilo de crónica sobria y luminosa."},
      porque: {"es":"Para quien quiere probar a Flaubert en pocas páginas y en tono de leyenda antigua. Es un relato breve que invita a pensar en lo que ocurre cuando se huye de un destino, y se lee de una sentada con mucha atención a su imaginería medieval.","en":"For anyone who wants to try Flaubert in just a few pages and in the tone of an ancient legend. A short tale that invites you to think about what happens when someone runs from a destiny, and it can be read in one sitting, with attention to its medieval imagery."},
      imagen: {"src": "img/portadas/flaubert-leyenda-san-julian.jpg", "credito": {"es": "Atribuido a Franciabigio, «San Julián el Hospitalario encuentra a su esposa tras haber matado a sus padres», c. 1515", "en": "Attributed to Franciabigio, «Saint Julian the Hospitaller Meeting his Wife after Killing his Parents», c. 1515"}, "url": "https://commons.wikimedia.org/wiki/File:Attributed_to_Franciabigio,_Saint_Julian_the_Hospitaller_Meeting_his_Wife_after_Killing_his_Parents.jpg"},
      citas: [
        "El padre y la madre de Julián habitaban en un castillo en medio de los bosques, sobre la pendiente de una colina.",
        "¡Maldito! ¡Maldito! ¡Maldito! ¡Corazón de fiera! ¡Un día asesinarás a tu padre y a tu madre!",
        "El techo se desvaneció, el firmamento se desplegó, y Julián subió hacia los espacios azules cara a cara con Nuestro Señor Jesucristo, que le llevaba al Cielo.",
        "Y ésta es la historia de San Julián el Hospitalario, poco más o menos, tal como puede verse en un vitral de iglesia de mi país."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/La_leyenda_de_San_Julián_el_Hospitalario"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=La%20leyenda%20de%20San%20Juli%C3%A1n%20el%20Hospitalario"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=La%20leyenda%20de%20San%20Juli%C3%A1n%20el%20Hospitalario"}],
      fuente: {"texto": "Tres cuentos (Madrid, Tipográfica Renovación, 1919), traducción de Luis Bello, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/La_leyenda_de_San_Juli%C3%A1n_el_Hospitalario"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-leyenda-de-san-julian"},
      parecidos: ["flaubert-un-corazon-sencillo", "galdos-marianela", "galdos-batalla-arapiles"]
    },
    {
      id: "flaubert-un-corazon-sencillo",
      titulo: "Un corazón sencillo",
      autor: "Gustave Flaubert (trad. Luis Bello)",
      anio: "1877",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Cuento sobre Felicidad, la criada de la señora Aubain en Pont-l'Évêque, una mujer humilde que sirve durante medio siglo con una fidelidad silenciosa. Su vida, hecha de trabajo, de afectos que se le escapan y de una fe sencilla, transcurre en la Normandía del siglo XIX. Flaubert retrata con sobriedad y ternura a un personaje sin historia aparente, y el relato se cuenta entre sus mejores páginas."},
      porque: {"es":"Es un relato breve sobre una criada de provincia que casi nadie nota y que ama sin pedir nada: a los niños de la casa, a su sobrino, a un loro. Sirve a quien siente que su trabajo o su cariño pasan inadvertidos, y a quien quiere ver cómo se escribe con sobriedad. Se lee en una tarde; el final merece ir despacio.","en":"A short story about a provincial servant whom almost nobody notices and who loves without asking for anything: the children of the house, her nephew, a parrot. It speaks to anyone who feels their work or their affection goes unseen, and to anyone who wants to see how restraint is written. You can finish it in an afternoon; the ending deserves to be read slowly."},
      imagen: {"src": "img/portadas/flaubert-un-corazon-sencillo.jpg", "credito": {"es": "Eugène Boudin, «Honfleur, el puerto», c. 1858-1862", "en": "Eugène Boudin, «Honfleur, the Port», c. 1858-1862"}, "url": "https://commons.wikimedia.org/wiki/File:Eug%C3%A8ne_Boudin._Honfleur._Der_Hafen.jpg"},
      citas: [
        "Durante medio siglo, las vecinas acomodadas de Pont-l'Evêque envidiaron a la señora Aubain por su criada Felicidad.",
        "Simientes, mieses, lagares, todas estas cosas domésticas de que habla el Evangelio las tenía ella en su vida; Dios, al pasar, las había santificado, y así quiso con más ternura a los corderos por amor al Cordero, y a las palomas por causa del Espíritu Santo.",
        "Los latidos de su corazón iban retardándose uno a uno, cada vez más vagos, más dulces, como se agota una fuente, como desaparece un eco; y al exhalar el último suspiro creyó ella ver en los cielos, entreabiertos, un papagayo gigantesco volando sobre su cabeza."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Un_corazón_sencillo"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Un%20coraz%C3%B3n%20sencillo"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Un%20coraz%C3%B3n%20sencillo"}],
      fuente: {"texto": "Tres cuentos (Madrid, Tipográfica Renovación, 1919), traducción de Luis Bello, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Un_coraz%C3%B3n_sencillo"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/un-corazon-sencillo-0"},
      parecidos: ["flaubert-leyenda-san-julian", "galdos-marianela", "galdos-batalla-arapiles"]
    },
    {
      id: "galdos-marianela",
      titulo: "Marianela",
      autor: "Benito Pérez Galdós",
      anio: "1878",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Un viajero se extravía en una región minera del norte de España y conoce a Nela, una muchacha pobre y poco agraciada que sirve de guía a Pablo, un joven ciego de nacimiento. Entre ambos crece un cariño sostenido por la imaginación del muchacho, hasta que llega el médico Teodoro Golfín con la promesa de devolverle la vista. La novela contrapone la belleza, la ciencia y la compasión en una historia de infancia y desencuentros."},
      porque: {"es":"Una de las novelas más queridas de Galdós y una buena puerta para quien aún no lo ha leído. Hace pensar en lo que vemos y en lo que preferimos no ver, y en cómo el cariño puede sostenerse sobre una imagen que luego se pone a prueba.","en":"One of Galdós's best-loved novels and a good entry point for those who have not read him yet. It makes you think about what we see and what we prefer not to see, and about how affection can rest on an image that is later put to the test."},
      imagen: {"src": "img/portadas/galdos-marianela.jpg", "credito": {"es": "John Everett Millais, «La niña ciega», 1854-1856", "en": "John Everett Millais, «The Blind Girl», 1854-1856"}, "url": "https://commons.wikimedia.org/wiki/File:John_Everett_Millais_-_The_Blind_Girl,_1854-56.jpg"},
      citas: [
        "Una palabra cariñosa, un halago, un trato delicado y amante que hicieran olvidar al pequeño su pequeñez, al miserable su miseria, son heroísmos de más precio que el bodrio sobrante de una mala comida.",
        "Hablaba el autor de la belleza, y decía que era el resplandor de la bondad y de la verdad, con otros muchos conceptos ingeniosos y tan bien traídos y pensados, que daba gusto oírlos.",
        "He podido comprender que la parte más maravillosa del universo es esa que me está vedada."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/17340.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/17340"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 17340 (dominio público). Texto de la edición de Madrid, 1878", "url": "https://www.gutenberg.org/ebooks/17340"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/marianela"},
      parecidos: ["galdos-batalla-arapiles", "galdos-de-onate-a-la-granja", "galdos-equipaje-rey-jose"]
    },
    {
      id: "galdos-faccioso-mas-frailes-menos",
      titulo: "Un faccioso más y algunos frailes menos",
      autor: "Benito Pérez Galdós",
      anio: "1879",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Vigésimo episodio de la segunda serie. Comienza en octubre de 1832, con la caída del ministro Calomarde y un país dividido por la sucesión de Fernando VII, y sigue a don Benigno Cordero y a Salvador Monsalud mientras la tensión política desemboca en las primeras partidas carlistas. Galdós mezcla las vidas de sus personajes con los sucesos de la corte y de las provincias. El título anticipa, con ironía, el clima de violencia que se avecina."},
      porque: {"es":"Para quien quiere entender cómo una familia política termina en guerra civil: aquí se ve nacer el conflicto carlista desde la casa y la conversación, antes de los cañones. Resulta aleccionador sobre cómo se rompe un país por pasos pequeños.","en":"For anyone who wants to understand how a political quarrel ends in civil war: here the Carlist conflict is born in homes and conversations, before the cannons. It is instructive about how a country breaks apart through small steps."},
      imagen: {"src": "img/portadas/galdos-faccioso-mas-frailes-menos.jpg", "credito": {"es": "Isidore Magués, «Zumalacárregui», litografía, 1837", "en": "Isidore Magués, «Zumalacárregui», lithograph, 1837"}, "url": "https://commons.wikimedia.org/wiki/File:Zumalac%C3%A1rregui-Magues.jpg"},
      citas: [
        "El alma, el alma, señor mío, es la que está enferma, y al alma se ha de aplicar la medicina. ¿Cuál es esta? Pues es un confortamiento dulce que se consigue mezclando la confianza con la paz y la indulgencia con la piedad.",
        "Renuncia a toda idea de violencia y asesinato. Pensando en un castigo imposible, te envenenas el alma. Renuncia también a la agitación de la política y no conspires, no seas instrumento de ambiciones de príncipes. Retírate a nuestro pueblo, busca en la paz la reparación que necesitas y cúrate con la medicina del olvido.",
        "Parece imposible que basten algunos años para que los ángeles se conviertan en demonios, y los hombres en fieras...",
        "En casa donde no existen ni los vínculos ni los afectos que constituyen la familia, donde la paz deja su puesto a la discordia y los vicios ocupan el lugar de la economía y la sobriedad, no pueden de modo alguno afincar las prosperidades."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/17443.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/17443"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 17443 (dominio público). Texto de la edición de Madrid, 1884", "url": "https://www.gutenberg.org/ebooks/17443"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/ep-nac-2a-10-un-faccioso-mas-y-unos-frailes-menos"},
      parecidos: ["galdos-batalla-arapiles", "galdos-de-onate-a-la-granja", "galdos-equipaje-rey-jose"]
    },
    {
      id: "pereda-pedro-sanchez",
      titulo: "Pedro Sánchez",
      autor: "José María de Pereda",
      anio: "1883",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Novela en primera persona en la que Pedro Sánchez recuerda su vida desde la infancia en un pueblo de la Montaña, en una casa hidalga venida a menos, hasta su aventura en Madrid. Allí intenta abrirse camino entre la política y la vida de la capital, entre ambiciones, amistades y desengaños. Pereda combina el retrato de costumbres de su tierra con la sátira de la sociedad madrileña de su tiempo."},
      porque: {"es":"Para quien disfruta una novela de formación contada en primera persona, con humor y buen ojo para el retrato. Pedro deja su aldea de la Montaña y en Madrid se topa con políticos de dos caras, ambiciones y amistades interesadas; Pereda lo cuenta sin amargura y con gracia. Léela si te interesa la política del siglo XIX, o si alguna vez dejaste tu pueblo para buscar futuro y después miraste atrás.","en":"For readers who enjoy a first-person coming-of-age novel with humour and a sharp eye for character. Pedro leaves his village in the mountains of Cantabria and in Madrid runs into two-faced politicians, ambition and self-interested friendships; Pereda tells it without bitterness and with wit. Read it if you are curious about nineteenth-century politics, or if you ever left your hometown to look for a future and later looked back."},
      imagen: {"src": "img/portadas/pereda-pedro-sanchez.jpg", "credito": {"es": "Carlos de Haes, «Los Picos de Europa», 1876", "en": "Carlos de Haes, “The Picos de Europa”, 1876"}, "url": "https://commons.wikimedia.org/wiki/File:Carlos_de_Haes_-_Los_picos_de_Europa.jpg"},
      citas: [
        "El que hace una pillada política, es un pillo como todos los pillos; quien no es honrado en su vida pública, tampoco puede serlo en su vida privada. ¡Ni que fuera la honra prenda de dos caras, o mueble de varios usos!",
        "Los hombres consecuentes y los escritores concienzudos son los primeros que se mueren de hambre en los tiempos que se usan.",
        "El que no se consuela es porque no quiere.",
        "El hombre, por sí, es tonto a cierta edad de la vida, sean cuales fueren los elementos que le rodeen; o lo que es lo mismo, que los resabios peculiares a la naturaleza humana, pueden corregirse con la educación, pero no desarraigarse."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/74981.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/74981"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 74981 (dominio público). Obras completas, tomo XIII, Madrid, 1904", "url": "https://www.gutenberg.org/ebooks/74981"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/pedro-sanchez-0"},
      parecidos: ["stevenson-isla-del-tesoro", "galdos-faccioso-mas-frailes-menos", "galdos-marianela"]
    },
    {
      id: "stevenson-isla-del-tesoro",
      titulo: "La isla del tesoro",
      autor: "Robert Louis Stevenson (trad. Manuel Caballero)",
      anio: "1883",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Jim Hawkins, hijo del dueño de una posada de la costa inglesa, narra cómo la llegada de un viejo marino lo arrastra a una expedición en busca de un tesoro enterrado en una isla lejana. A bordo del barco lo acompañan el caballero Trelawney, el doctor Livesey y una tripulación en la que no todos son de fiar, entre ellos el cocinero John Silver. Es la novela de aventuras marinas por excelencia, con mapas, piratas y lealtades que cambian de bando."},
      porque: {"es":"Un libro para leer a cualquier edad, y ojalá en voz alta a los más chicos. Stevenson logra que el miedo, la lealtad y la codicia se vean claros desde los ojos de un niño, y lo hace con una prosa tan ágil que se olvida que es un clásico.","en":"A book for any age, ideally read aloud to the little ones. Stevenson makes fear, loyalty and greed clear through a boy's eyes, and does it with prose so quick that you forget you are reading a classic."},
      imagen: {"src": "img/portadas/stevenson-isla-del-tesoro.jpg", "credito": {"es": "N. C. Wyeth, «Captain Bill Bones», 1911", "en": "N. C. Wyeth, «Captain Bill Bones», 1911"}, "url": "https://commons.wikimedia.org/wiki/File:N._C._Wyeth_-_Treasure_Island_-_Captain_Bill_Bones.jpg"},
      citas: [
        "Son quince los que quieren el cofre de aquel muerto, / Son quince ¡yo-ho-hó! son quince ¡viva el rom! / El diablo y la bebida hicieron todo el resto, / El diablo ¡yo-ho-hó! el diablo ¡viva el rom!",
        "Los muertos no muerden, Jim; esa es mi opinión, esa es mi fe, y así sea...",
        "Oigo el sordo mugido de la mar estrellándose en sus escarpadas costas, hasta que me despierto sudoroso sobre mi lecho tan luego como la pesadilla me hace oír la voz aguda y penetrante de Capitán Flint, gritando desesperadamente: «¡Piezas de a ocho! ¡Piezas de a ocho! ¡Piezas de a ocho!»"
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/45438.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/45438"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 45438 (dominio público). Traducción de Manuel Caballero, 1901", "url": "https://www.gutenberg.org/ebooks/45438"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-isla-del-tesoro"},
      parecidos: ["pereda-pedro-sanchez", "galdos-faccioso-mas-frailes-menos", "galdos-marianela"]
    },
    {
      id: "asensi-novelas-cortas",
      titulo: "Novelas cortas",
      autor: "Julia de Asensi",
      anio: "1889",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Colección de trece relatos breves de la escritora madrileña Julia de Asensi, entre ellos «La Noche-Buena», «Sor María», «Cosme y Damián» y «El aeronauta». Son historias de ambiente cotidiano y sentimental, con niños pobres, amores contrariados y vocaciones religiosas, escritas en un tono sencillo y con intención moral. Cada relato se lee por separado."},
      porque: {"es":"Son relatos breves de una escritora española del siglo XIX, con la moraleja a la vista: cumplir lo prometido, obedecer a los padres, entregarse sin esperar nada. Se leen de a uno por noche o en familia. No esperes sutileza; sí finales bien puestos, que dan qué conversar.","en":"These are short tales by a nineteenth-century Spanish woman writer, with the moral in plain sight: keep what you promise, obey your parents, give of yourself without expecting anything back. Read one a night, or share them with the family. Do not expect subtlety; do expect well-placed endings that give you something to talk about."},
      imagen: {"src": "img/portadas/asensi-novelas-cortas.jpg", "credito": {"es": "Antonio Muñoz Degrain (copia), «Coro de religiosas», 1874", "en": "After Antonio Muñoz Degrain, «Coro de religiosas» (Choir of Nuns), 1874"}, "url": "https://commons.wikimedia.org/wiki/File:Coro_de_religiosas_(Museo_del_Prado).jpg"},
      citas: [
        "Es que hay muchas maneras de volar; vuela el insecto, que se detiene en lo más inmundo, y el águila, que se eleva a la mayor altura.",
        "Creo que mi alma vale más que mi cuerpo, puesto que ella me quiso, mientras las demás mujeres que me vieron me desdeñaron.",
        "La vocación no sirve para nada sin la bendición de los padres y la ayuda de la Providencia."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Novelas_cortas_(Asensi)"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Novelas_cortas_%28Asensi%29"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Novelas_cortas_%28Asensi%29"}],
      fuente: {"texto": "Transcripción de es.wikisource (dominio público); edición de 1889", "url": "https://es.wikisource.org/wiki/Novelas_cortas_(Asensi)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/novelas-cortas-0"},
      parecidos: ["hope-el-prisionero-de-zenda", "pereda-pedro-sanchez", "stevenson-isla-del-tesoro"]
    },
    {
      id: "hope-el-prisionero-de-zenda",
      titulo: "El prisionero de Zenda",
      autor: "Anthony Hope (trad. anónimo)",
      anio: "1894",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Rodolfo Raséndil, un caballero inglés de ánimo holgado, viaja a Ruritania para presenciar la coronación de un pariente lejano, el rey, a quien se parece de modo asombroso. Cuando el monarca cae víctima de una conjura de su hermanastro, Rodolfo se ve obligado a ocupar su lugar ante la corte. La novela mezcla intriga palaciega, duelos y una lealtad puesta a prueba, y dio origen a todo un género de aventuras en reinos imaginarios."},
      porque: {"es":"Para quien busca aventura con capa y espada, pero con humor y buen ritmo. Hace preguntarse qué hace falta para ser digno de un cargo, y se lee con la rapidez de una película de época. Ideal para un fin de semana largo.","en":"For anyone seeking cloak-and-dagger adventure with humor and a good pace. It makes you ask what it takes to be worthy of an office, and it reads as quickly as a period film. Ideal for a long weekend."},
      imagen: {"src": "img/portadas/hope-el-prisionero-de-zenda.jpg", "credito": {"es": "Charles Dana Gibson, «El castillo de Zenda», frontispicio de The Prisoner of Zenda, 1921", "en": "Charles Dana Gibson, «The Castle of Zenda», frontispiece of The Prisoner of Zenda, 1921"}, "url": "https://commons.wikimedia.org/wiki/File:The_Prisoner_of_Zenda_(1921)_frontispiece.jpg"},
      citas: [
        "Es usted más Elsberg que todos ellos. Pero yo he comido el pan del Rey y mi deber es servirle.",
        "Más noble y grande, por ese acto, ha llevado el cumplimiento de su deber para con su país y su regia estirpe hasta el punto de contraer matrimonio con el Rey, conquistando para este el amor de sus súbditos, asegurando la paz y concordia del país a costa de su propio sacrificio.",
        "Doy gracias a Dios por haberme concedido amar a la mujer más noble que existe, a la vez que la más hermosa, y por haber impedido que mi amor llegase a ser un día obstáculo insuperable para el cumplimiento de la altísima misión de Flavia."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/24801.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/24801"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 24801: edición de la Biblioteca de «La Nación», Buenos Aires, 1909, traducción anónima (dominio público)", "url": "https://www.gutenberg.org/ebooks/24801"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-prisionero-de-zenda"},
      parecidos: ["galdos-de-onate-a-la-granja", "asensi-novelas-cortas", "galdos-la-campana-del-maestrazgo"]
    },
    {
      id: "galdos-de-onate-a-la-granja",
      titulo: "De Oñate a La Granja",
      autor: "Benito Pérez Galdós",
      anio: "1898",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Tercer episodio de la tercera serie de los Episodios nacionales. Don Fernando Calpena y don Pedro Hillo pasan sus días de prisión política en pleno conflicto carlista, mientras la novela sigue las intrigas de la corte y los campamentos entre el País Vasco y el palacio de La Granja. Galdós entrelaza las peripecias del joven Calpena con los sucesos de 1836 en un retrato vivo de la guerra civil y de la política del momento."},
      porque: {"es":"Es un buen episodio para el lector que ya conoce a Calpena y quiere ver cómo la guerra se cruza con las intrigas de palacio. Muestra que la política de una época se decide tanto en los campamentos como en los salones.","en":"A good episode for the reader who already knows Calpena and wants to see how war intersects with palace intrigue. It shows that the politics of an age is decided as much in army camps as in drawing rooms."},
      imagen: {"src": "img/portadas/galdos-de-onate-a-la-granja.jpg", "credito": {"es": "Francisco de Paula Van Halen, «Batalla de la primera guerra carlista», antes de 1887", "en": "Francisco de Paula Van Halen, «Battle of the First Carlist War», before 1887"}, "url": "https://commons.wikimedia.org/wiki/File:Bataille_de_la_premi%C3%A8re_guerre_carliste_1833-1840.jpg"},
      citas: [
        "Mejor era dejarle solo con su conciencia, en la cual la verdad iba labrando el hondo surco.",
        "Es la política un terreno movedizo y desigual, y andando por ella, ya se pone el pie en firme, ya se hunde en ciénagas malsanas.",
        "Tal idea fue la verdadera medicina de su grave turbación, y acariciándola y fomentándola en su alma, llegó a soportar resignado la sombría tristeza de la clausura."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/76264.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/76264"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 76264: edición de Madrid, Librería de los Sucesores de Hernando, 1907 (dominio público)", "url": "https://www.gutenberg.org/ebooks/76264"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/ep-nac-3a-3-de-onate-la-granja"},
      parecidos: ["galdos-batalla-arapiles", "galdos-equipaje-rey-jose", "galdos-faccioso-mas-frailes-menos"]
    },
    {
      id: "galdos-la-campana-del-maestrazgo",
      titulo: "La campaña del Maestrazgo",
      autor: "Benito Pérez Galdós",
      anio: "1899",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Quinto episodio de la tercera serie de los Episodios nacionales. La acción parte de la villa aragonesa de Fuentes de Ebro y acompaña a Fernando Calpena por los campos de la guerra carlista, donde Cabrera y sus partidas dominan el Maestrazgo. Galdós combina la crónica de las operaciones militares con los enredos sentimentales y familiares de su joven protagonista."},
      porque: {"es":"Sirve a quien quiere sentir la guerra carlista en el terreno, con sus pueblos y sus caminos, sin perder el hilo de los personajes. Mezcla crónica y novela con equilibrio y deja ver lo que cuesta, a la gente común, una guerra interminable.","en":"It suits those who want to feel the Carlist war on the ground, with its villages and roads, without losing the thread of the characters. It blends chronicle and novel with balance and shows what an endless war costs ordinary people."},
      imagen: {"src": "img/portadas/galdos-la-campana-del-maestrazgo.jpg", "credito": {"es": "W. E. Kilburn, retrato de Ramón Cabrera, 1850", "en": "W. E. Kilburn, portrait of Ramón Cabrera, 1850"}, "url": "https://commons.wikimedia.org/wiki/File:Ram%C3%B3n_Cabrera.jpg"},
      citas: [
        "Dentro del fuero del amor no he cometido vilezas; pero sepan que ese fuero es puro artificio inventado para nuestro uso por los galanteadores, y que no vale ante la ordenanza del decálogo.",
        "Ni por cuantos bienes hay en el mundo, ni por la vida, que es el primero de los bienes, mancillaría yo con una traición el nombre que llevo.",
        "La guerra no es más que el arte de la oportunidad.",
        "El amor viene siempre de Dios."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/78775.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/78775"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 78775: edición de Madrid, Perlado, Páez y Compañía, 1906 (dominio público)", "url": "https://www.gutenberg.org/ebooks/78775"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/ep-nac-3a-5-la-campana-del-maestrazgo"},
      parecidos: ["galdos-batalla-arapiles", "galdos-de-onate-a-la-granja", "galdos-equipaje-rey-jose"]
    },
    {
      id: "galdos-la-estafeta-romantica",
      titulo: "La estafeta romántica",
      autor: "Benito Pérez Galdós",
      anio: "1899",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Sexto episodio de la tercera serie de los Episodios nacionales. La novela se abre y avanza en buena parte mediante cartas entre familias de provincia, que dan noticia de planes matrimoniales y de las vicisitudes de la guerra carlista. Galdós retrata así, con tono íntimo, la vida doméstica y los afectos de una época de inestabilidad política."},
      porque: {"es":"Una lectura distinta dentro de los Episodios: la historia llega por cartas, con voces de familias corrientes. Gusta a quien disfruta del género epistolar y quiere ver la guerra desde la sala de estar, en un tono íntimo y casi doméstico.","en":"A different kind of read within the Episodios: history arrives through letters, in the voices of ordinary families. It pleases those who enjoy the epistolary form and want to see the war from the living room, in an intimate, almost domestic tone."},
      imagen: {"src": "img/portadas/galdos-la-estafeta-romantica.jpg", "credito": {"es": "Gerard ter Borch, «Mujer leyendo una carta», c. 1660-1662", "en": "Gerard ter Borch, «Woman Reading a Letter», c. 1660-1662"}, "url": "https://commons.wikimedia.org/wiki/File:Gerard_ter_Borch_(II)_-_Woman_Reading_a_Letter_-_WGA22139.jpg"},
      citas: [
        "Ya vemos que es romántico el que se mata porque le deja la novia, o se le casa. El mundo está perdido, y España acabará de volverse loca si Dios no ataja estas guerras, que también me van pareciendo a mí algo románticas.",
        "Llegaste al fin, pero llegaste tarde, cosa también vulgarísima y de clavo pasado, pues desde que el mundo es mundo, la humanidad incurre en esa fatalidad vulgarísima de llegar tarde...",
        "Échate a la espalda el amor propio, y búscate algo en que pensar que no sea esto, que no te faltará algún quebradero de cabeza por otro lado. Distráete aunque sea con disgustos nuevos, y el tiempo, con nuevos afanes, de los viejos te curará."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/78963.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/78963"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 78963: edición de Madrid, Librería de los Sucesores de Hernando, 1924 (dominio público)", "url": "https://www.gutenberg.org/ebooks/78963"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/ep-nac-3a-6-la-estafeta-romantica"},
      parecidos: ["galdos-batalla-arapiles", "galdos-de-onate-a-la-granja", "galdos-equipaje-rey-jose"]
    },
    {
      id: "galdos-luchana",
      titulo: "Luchana",
      autor: "Benito Pérez Galdós",
      anio: "1899",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Cuarto episodio de la tercera serie de los Episodios nacionales. Ambientada en 1836, durante el sitio de Bilbao, la novela sigue a Fernando Calpena en medio de la guerra carlista y de las conspiraciones de la corte. Galdós narra el avance del general Espartero hacia Luchana y el socorro de la villa, sin dejar de lado los amores y las intrigas de sus personajes."},
      porque: {"es":"Es el cuarto libro de la tercera serie de los Episodios nacionales: un joven cruza media España para buscar a una mujer y termina en Bilbao, sitiada por los carlistas en 1836. Sirve a quien prefiere aprender historia a través de personas concretas, con el hambre y la espera de un socorro de fondo. Se lee como novela de aventuras; solo ten presente la imagen algo estereotipada que Galdós da de las mujeres devotas.","en":"This is the fourth book of the third series of the Episodios nacionales: a young man crosses half of Spain to find a woman and ends up in Bilbao, besieged by the Carlists in 1836. It suits anyone who prefers to learn history through specific people, with hunger and the wait for relief in the background. It reads like an adventure novel; just keep in mind the somewhat stereotyped way Galdós draws devout women."},
      imagen: {"src": "img/portadas/galdos-luchana.jpg", "credito": {"es": "Anónimo, «Ataque al puente de Luchana», 1845", "en": "Anonymous, «Attack on the Luchana Bridge», 1845"}, "url": "https://commons.wikimedia.org/wiki/File:Ataque_al_Puente_de_Luchana.jpg"},
      citas: [
        "Quiero que venga al bien, a la paz, a mi cariño, con espontaneidad y efusión; no atraído por maestros o empujado por rodrigones. El sistema de la vigilancia, del espionaje, de la previsión, me dio un resultado desastroso: ha sido la derrota del régimen absoluto. He de probar ahora el régimen contrario: la libertad.",
        "Reconozcamos que el soldado español es la virtud misma, pues por un cuarto diario consagra a la patria su existencia, por un cuarto se somete a los rigores de la disciplina, por un cuarto nos custodia y nos defiende hasta dejarse matar. No creo que en ningún país exista abnegación más barata.",
        "Naturalmente, hice todo lo contrario de lo que nuestro sabio Mentor con notoria prudencia me aconsejaba"
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/76572.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/76572"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 76572: edición de Madrid, Perlado, Páez y Compañía, 1906 (dominio público)", "url": "https://www.gutenberg.org/ebooks/76572"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/luchana"},
      parecidos: ["galdos-batalla-arapiles", "galdos-de-onate-a-la-granja", "galdos-equipaje-rey-jose"]
    },
    {
      id: "doyle-el-sabueso-de-los-baskerville",
      titulo: "El sabueso de los Baskerville",
      autor: "Arthur Conan Doyle (trad. Arturo Costa Álvarez)",
      anio: "1902",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Sherlock Holmes y el doctor Watson investigan la muerte de sir Charles Baskerville, ocurrida en los páramos de Devonshire. Según una antigua leyenda familiar, un enorme perro fantasma persigue a los herederos de la casa. Cuando llega el nuevo heredero, sir Henry, Holmes debe separar lo sobrenatural de lo real. La novela mezcla el relato policial con el de terror, con un estilo sencillo y directo."},
      porque: {"es":"Es el caso de Holmes que mejor se lee en una noche de invierno, con luz baja. Entretiene y, de paso, ejercita la mente: invita a separar el miedo de los hechos. Buena puerta para quien nunca ha leído novela policial clásica.","en":"The Holmes case best read on a winter night, with low light. It entertains and exercises the mind at once: it invites you to separate fear from facts. A good door for anyone who has never read classic detective fiction."},
      imagen: {"src": "img/portadas/doyle-el-sabueso-de-los-baskerville.jpg", "credito": {"es": "Sidney Paget, «El perro negro como el carbón», ilustración de 1902", "en": "Sidney Paget, «The coal-black Hound», 1902"}, "url": "https://commons.wikimedia.org/wiki/File:Houn-53_-_The_coal-black_Hound_(Hound_of_Baskervilles).jpg"},
      citas: [
        "Puede ser que usted no sea un astro con luz propia, pero lo cierto es que es buen conductor de la luz. Hay quienes, sin estar dotados de genio precisamente, tienen, sin embargo, notables facultades para estimularlo.",
        "El mundo está lleno de cosas que saltan á la vista, y que nadie, ni por casualidad, observa nunca.",
        "Hasta ahora he limitado mis investigaciones á este mundo. En una esfera muy modesta he combatido al mal; pero tomar por mi cuenta nada menos que el Espíritu del Mal en esencia, esto sería, quizá, una empresa demasiado ambiciosa.",
        "El sabueso primitivo era suficientemente material para destrozarle la garganta á un hombre, y, sin embargo, también era diabólico."
      ],
      archivos: {"epub": "libros/doyle-el-sabueso-de-los-baskerville.epub", "pdf": "libros/doyle-el-sabueso-de-los-baskerville.pdf"},
      fuente: {"texto": "Traducción de Arturo Costa Álvarez, Buenos Aires, Biblioteca de La Nación, 1909, transcrita en es.wikisource.org y corregida por Proyecto Fénix (dominio público)", "url": "https://es.wikisource.org/wiki/El_sabueso_de_los_Baskerville_(Costa_%C3%81lvarez_tr.)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-sabueso-de-los-baskerville"},
      parecidos: ["galdos-la-campana-del-maestrazgo", "galdos-la-estafeta-romantica", "galdos-luchana"]
    },
    {
      id: "dario-cantos-de-vida-y-esperanza",
      titulo: "Cantos de vida y esperanza, Los cisnes y otros poemas",
      autor: "Rubén Darío",
      anio: "1905",
      idioma: "es",
      categoria: "poesia",
      recomendado: false,
      resumen: {"es": "Colección de poemas de madurez del poeta nicaragüense, en la que su estilo modernista se une a una reflexión sobre el paso del tiempo, la muerte, la fe y la incertidumbre ante el futuro. Incluye poemas como «Salutación del optimista», «A Roosevelt» y «Lo fatal». El libro expresa también su mirada sobre América y su identidad cultural. El lenguaje es refinado, musical y lleno de símbolos y referencias que van de lo clásico a lo contemporáneo."},
      porque: {"es":"Para quien se acerca al modernismo por un libro de madurez: Darío mira atrás con lucidez, se pregunta por la fe, el tiempo y la muerte, y también toma posición ante el mundo de su época, como en «A Roosevelt», un reclamo por la identidad de los pueblos hispanoamericanos. «Lo fatal» dice en pocos versos el dolor de existir. Se lee de a uno, en voz alta, y la música del verso gana con cada relectura.","en":"For readers approaching modernismo through a book from the poet's maturity: Darío looks back with lucidity, questions faith, time and death, and also takes a stand on the world of his day, as in \"A Roosevelt\", a plea for the identity of the Spanish-American peoples. \"Lo fatal\" says the pain of existing in a few lines. Read one poem at a time, aloud; the music of the verse grows with each rereading."},
      imagen: {"src": "img/portadas/dario-cantos-de-vida-y-esperanza.jpg", "credito": {"es": "Jan Asselijn, «El cisne amenazado», c. 1650", "en": "Jan Asselijn, “The Threatened Swan”, c. 1650"}, "url": "https://commons.wikimedia.org/wiki/File:De_bedreigde_zwaan_Rijksmuseum_SK-A-4.jpeg"},
      citas: [
        "Yo soy aquel que ayer no más decía / el verso azul y la canción profana, / en cuya noche un ruiseñor había / que era alondra de luz por la mañana.",
        "Dichoso el árbol que es apenas sensitivo, / y más la piedra dura porque esa ya no siente, / pues no hay dolor más grande que el dolor de ser vivo, / ni mayor pesadumbre que la vida consciente.",
        "¡Juventud, divino tesoro, / ya te vas para no volver! / Cuando quiero llorar, no lloro... / Y a veces lloro sin querer...",
        "Y, pues contáis con todo, falta una cosa: ¡Dios!"
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/50341.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/50341"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 50341 (dominio público)", "url": "https://www.gutenberg.org/ebooks/50341"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/cantos-de-vida-y-esperanza"},
      parecidos: ["hernandez-martin-fierro", "lope-la-gatomaquia", "cervantes-viaje-al-parnaso"]
    },
    {
      id: "pardo-bazan-la-quimera",
      titulo: "La Quimera",
      autor: "Emilia Pardo Bazán",
      anio: "1905",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Novela de Emilia Pardo Bazán que sigue la vida de un pintor, Silvio Lago, entregado a conseguir el dominio absoluto de su arte. Su talento lo lleva de Galicia a la fama en Madrid y luego a París, y en su camino se cruzan mujeres muy distintas. La narración es la historia de un ideal siempre lejano, la quimera del título. Con ella la autora deja atrás el naturalismo y se acerca a una novela más espiritual."},
      porque: {"es":"Para quien se ha entregado a un ideal, artístico o no, y ha sentido que se aleja a cada paso. Pardo Bazán retrata con lucidez el precio de la ambición y deja una pregunta incómoda sobre qué se persigue en realidad cuando se persigue la perfección.","en":"For anyone who has given themselves to an ideal, artistic or not, and felt it recede with every step. Pardo Bazán portrays the price of ambition with lucidity and leaves an uncomfortable question about what we are really chasing when we chase perfection."},
      imagen: {"src": "img/portadas/pardo-bazan-la-quimera.jpg", "credito": {"es": "Joaquín Sorolla, «Autorretrato», 1900", "en": "Joaquín Sorolla, «Self-portrait», 1900"}, "url": "https://commons.wikimedia.org/wiki/File:(Sorolla_Museum)_-_Joaqu%C3%ADn_Sorolla_Self_portrait_1900.jpg"},
      citas: [
        "Una de las cosas más innobles de la pintura moderna es querer pintar todos los artistas con una misma luz. La luz va dentro de nosotros.",
        "Acuérdese de que la belleza no es sino lo profundo y refinado del sentimiento.",
        "Si bajo la ficción novelesca palpita algún problema superior a los efímeros eventos que tejen el relato; si un instante el soplo divino nos cruza la sien, ¿por qué ocultarlo? ¿No es esto tan verdad como las funciones del organismo?",
        "La vida no es joya de gran valer, aunque a veces encanta."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/49756.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/49756"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 49756 (dominio público)", "url": "https://www.gutenberg.org/ebooks/49756"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-quimera-0"},
      parecidos: ["pardo-bazan-la-sirena-negra", "salgari-el-rey-del-mar", "doyle-el-sabueso-de-los-baskerville"]
    },
    {
      id: "salgari-el-rey-del-mar",
      titulo: "El rey del mar",
      autor: "Emilio Salgari (trad. Rafael Balsa de la Vega)",
      anio: "1906",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Segunda parte de «Los tigres de la Malasia», ambientada en los mares de la Sonda. Yáñez y los últimos tigres de Mompracem, amenazados por sus enemigos, se lanzan a una expedición nocturna y a la persecución del misterioso rey del mar. Entre combates, traiciones y travesías por islas y costas de Borneo, aparecen los secretos de sir Moreland y el hijo de Suyodhana. Es una novela de aventuras marítimas de ritmo rápido, propia del autor de Sandokán."},
      porque: {"es":"Para el lector que busca puro movimiento: abordajes, selvas y travesías sin pausa, al estilo de las novelas de aventuras de antes. Se disfruta mejor leyendo primero la primera parte, y es buena lectura para adolescentes con ganas de acción.","en":"For the reader who wants pure motion: boardings, jungles and voyages without pause, in the style of the adventure novels of old. It is best enjoyed after reading the first part, and it makes good reading for teenagers who crave action."},
      imagen: {"src": "img/portadas/salgari-el-rey-del-mar.jpg", "credito": {"es": "Alberto della Valle, ilustración de «Il Re del Mare», 1913", "en": "Alberto della Valle, illustration for «Il Re del Mare», 1913"}, "url": "https://commons.wikimedia.org/wiki/File:Salgari,_Il_Re_del_Mare,_illustrazione_(p.17),_1913_-_MuFant.jpg"},
      citas: [
        "No, los últimos tigres de Mompracem no habían sido vencidos todavía; pero estaban amenazados de serlo en un breve plazo.",
        "Quizá se haya aplacado su ánima. Que me perdone, pero yo, hombre civilizado, no puedo ser el vengador de los thugs de la India. ¡Señor Yáñez, Tigre de Malasia, están ustedes en libertad, juntamente con todos sus hombres! Yo solo los he vencido, y, por lo tanto, yo solo tengo el derecho de condenarlos o de absolverlos, y los absuelvo.",
        "Caballero, nos llaman piratas, pero sabemos ser generosos; mucho más generosos que otros. Si yo hubiese caído en manos del rajá, a estas horas ya me hubiese fusilado; en cambio, yo, señor, le concedo a usted la vida.",
        "¡Abrid paso al valor desgraciado! ¡Que lleven al comandante a mi camarote!"
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/El%20rey%20del%20mar"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=El%20rey%20del%20mar"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=El%20rey%20del%20mar"}],
      fuente: {"texto": "Traducción de Rafael Balsa de la Vega, publicada antes de 1918, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/El_rey_del_mar"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-rey-del-mar"},
      parecidos: ["pardo-bazan-la-quimera", "pardo-bazan-la-sirena-negra", "lecomte-du-nouy-incertidumbre"]
    },
    {
      id: "pardo-bazan-la-sirena-negra",
      titulo: "La sirena negra",
      autor: "Emilia Pardo Bazán",
      anio: "1908",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Novela psicológica en la que un hombre meditativo se plantea, una noche de invierno en Madrid, el problema de la calidad de la vida. La reflexión lo lleva a una obsesión con la muerte, donde la realidad se mezcla con la fantasía. La obra explora el deseo, la lucha interior y los dilemas de su protagonista, y es considerada un clásico de la narrativa española."},
      porque: {"es":"Sirve a quien, en una noche de insomnio, se ha preguntado por el sentido de su vida. La novela entra en esa inquietud sin respuestas fáciles y deja pensando en cómo la mente puede volverse contra uno mismo. Lectura densa, pero breve y honda.","en":"It suits anyone who, on a sleepless night, has wondered about the meaning of their life. The novel enters that unease without easy answers and leaves you thinking about how the mind can turn against itself. Dense reading, but short and deep."},
      imagen: {"src": "img/portadas/pardo-bazan-la-sirena-negra.jpg", "credito": {"es": "Arnold Böcklin, «La isla de los muertos» (segunda versión), 1880", "en": "Arnold Böcklin, «Isle of the Dead» (second version), 1880"}, "url": "https://commons.wikimedia.org/wiki/File:Arnold_B%C3%B6cklin_-_Die_Toteninsel_II_(Metropolitan_Museum_of_Art).jpg"},
      citas: [
        "Ningún problema, para el que vive, revestirá mayor interés que este de la calidad de la vida.",
        "Majadero: lo que te impresiona, ni es la materia, ni es el alma. Es la forma, la forma engañosa, algo lineal y superficial, que sobrevive a la vida.",
        "La convicción de que la vida es excelente, que nacer es un don, y que hay fuera de nosotros y por encima de nosotros una ley que hemos de acatar y un criterio definido que se nos impone."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/51450.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/51450"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 51450 (dominio público)", "url": "https://www.gutenberg.org/ebooks/51450"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-sirena-negra"},
      parecidos: ["pardo-bazan-la-quimera", "lecomte-du-nouy-incertidumbre", "salgari-el-rey-del-mar"]
    },
    {
      id: "lecomte-du-nouy-incertidumbre",
      titulo: "Incertidumbre",
      autor: "Hermine Lecomte du Noüy (traductor anónimo)",
      anio: "1909",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Novela romántica ambientada en un castillo a orillas del Marne. María Teresa es la hija de un acomodado industrial del vidrio artístico, y Juan, un huérfano leal que llegó a ser la mano derecha de la casa. Juan se considera indigno de ella y calla su amor, mientras ella duda entre un hombre de mundo y otro honrado y trabajador. Es una historia de amores limpios, con ritmo pausado, escrita con delicadeza."},
      porque: {"es":"Para quien gusta de las historias de amor contenidas, donde lo que no se dice pesa más que lo que se dice. Es una lectura tranquila que trata del orgullo, de la humildad y de lo que significa valer, más allá del dinero y la posición.","en":"For anyone who likes restrained love stories, where what is left unsaid weighs more than what is said. A quiet read about pride, humility and what it means to have worth, beyond money and position."},
      imagen: {"src": "img/portadas/lecomte-du-nouy-incertidumbre.jpg", "credito": {"es": "Albert Dubois-Pillet, «Las orillas del Marne al amanecer»", "en": "Albert Dubois-Pillet, «The Banks on the Marne at Dawn»"}, "url": "https://commons.wikimedia.org/wiki/File:Albert_Dubois-Pillet_The_Banks_on_the_Marne_at_Dawn.jpg"},
      citas: [
        "Porque era dichosa y nada atrofía tanto el corazón como la felicidad. Solo la desgracia desarrolla la sensibilidad.",
        "¿No juzga usted que sería odioso que la vida de trabajo sobrellevada por mi padre no sirviera sino a mantener en el lujo y en los placeres a dos personas jóvenes y fuertes, mientras él debería continuar su dura labor, y condenarse a una existencia mediocre o incómoda? Seguramente, usted piensa como yo: seríamos despreciables si aceptásemos tal situación.",
        "Por un fenómeno singular, le impresionaba menos su desinterés que su pasión silenciosa semejante a un culto. Todos los flirts le habían preparado poco para apreciar aquel noble y grande amor que se expresaba con tanta abnegación."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/26845.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/26845"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 26845 (dominio público); edición de Buenos Aires, Biblioteca de La Nación, 1909", "url": "https://www.gutenberg.org/ebooks/26845"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/incertidumbre"},
      parecidos: ["pardo-bazan-la-sirena-negra", "salgari-el-rey-del-mar", "pardo-bazan-la-quimera"]
    },
    {
      id: "conscience-la-nina-robada",
      titulo: "La niña robada",
      autor: "Hendrik Conscience",
      anio: "1919",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Novela romántica flamenca ambientada en una aldea y su castillo. Elena, una niña criada por la viuda de Bruinsteen, sufre el maltrato de su madrastra mientras un secreto antiguo pesa sobre la familia. Catalina, una campesina fiel, y el joven Federico intentan sacar a la luz la verdad. Es una historia de intrigas, afectos y perdón, escrita con el tono sentimental del siglo XIX."},
      porque: {"es":"Es una novela sencilla y de buen corazón, apropiada para quien quiere una lectura limpia y de ritmo pausado. Muestra cómo la fidelidad de la gente humilde puede ayudar a sacar la verdad a flote, y se presta bien para leer en familia.","en":"A simple, warm-hearted novel, fitting for those who want a clean read at an unhurried pace. It shows how the loyalty of humble people can help bring the truth to light, and it lends itself well to reading with the family."},
      imagen: {"src": "img/portadas/conscience-la-nina-robada.jpg", "credito": {"es": "Jean-François Portaels, «Retrato de Hendrik Conscience», h. 1870", "en": "Jean-François Portaels, «Portrait of Hendrik Conscience», c. 1870"}, "url": "https://commons.wikimedia.org/wiki/File:Hendrik_Conscience.jpg"},
      citas: [
        "Por la felicidad de mi hija sería capaz de afrontar mil muertes crueles, pero me falta valor para esta abdicación de mi conciencia, para este suicidio moral.",
        "Si he vacilado al acercarse esta prueba suprema, era por amor a ti, era por defender el corazón que sigue amándote más allá de la tumba, hasta la apariencia de una mancha.",
        "¡Es mi madre por el alma, por el corazón! ¡Ah, Federico, qué felices deben ser los hijos que tengan una madre así!"
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/22975.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/22975"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 22975 (dominio público); edición de la Biblioteca de La Nación, Buenos Aires, 1919", "url": "https://www.gutenberg.org/ebooks/22975"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-nina-robada"},
      parecidos: ["guiraldes-don-segundo-sombra", "lecomte-du-nouy-incertidumbre", "pardo-bazan-la-sirena-negra"]
    },
    {
      id: "guiraldes-don-segundo-sombra",
      titulo: "Don Segundo Sombra",
      autor: "Ricardo Güiraldes",
      anio: "1926",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Clásico de la literatura gauchesca argentina, narrado por Fabio Cáceres, un muchacho que vive en un pueblo de la pampa. Un día conoce a Don Segundo Sombra, un resero de austera dignidad, y se va con él a recorrer el campo. Lo sigue como ahijado, aprende los oficios y las costumbres del paisano criollo y descubre el valor de la libertad y del trabajo. La novela retrata con nostalgia el paisaje y la vida de la pampa."},
      porque: {"es":"Para quien quiere entender qué es crecer al lado de un maestro: más que lecciones, un ejemplo de sobriedad y de libertad bien llevada. Sus páginas respiran campo y oficio, y interesan a cualquier lector que valore la dignidad de lo austero.","en":"For anyone who wants to understand what it means to grow up beside a master: less lessons than an example of sobriety and freedom well carried. Its pages breathe countryside and craft, and will interest any reader who values the dignity of austerity."},
      imagen: {"src": "img/portadas/guiraldes-don-segundo-sombra.jpg", "credito": {"es": "Prilidiano Pueyrredón, «Un alto en el campo», 1861", "en": "Prilidiano Pueyrredón, «Un alto en el campo», 1861"}, "url": "https://commons.wikimedia.org/wiki/File:Prilidiano_Pueyrredón_-_Un_alto_en_el_campo,_1861.jpg"},
      citas: [
        "Tenían alma de reseros, que es tener alma de horizonte.",
        "Ansina es el destino del hombre. Naides empezaría el camino si le mostraran lo que lo espera.",
        "Galopar es reducir lejanía. Llegar no es, para un resero, más que un pretexto de partir.",
        "Pero por sobre todo y contra todo, don Segundo quería su libertad.",
        "Me fui, como quien se desangra."
      ],
      archivos: {},
      externos: [{"formato": "web", "texto": "Wikisource", "url": "https://es.wikisource.org/wiki/Don_Segundo_Sombra"}, {"formato": "epub", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=epub&lang=es&page=Don%20Segundo%20Sombra"}, {"formato": "pdf", "texto": "Wikisource", "url": "https://ws-export.wmcloud.org/?format=pdf-a4&lang=es&page=Don%20Segundo%20Sombra"}],
      fuente: {"texto": "Edición de Establecimiento Gráfico de Olivieri y Domínguez, Buenos Aires, 1927, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Don_Segundo_Sombra"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/don-segundo-sombra"},
      parecidos: ["conscience-la-nina-robada", "lecomte-du-nouy-incertidumbre", "pardo-bazan-la-sirena-negra"]
    },
    {
      id: "austen-emma",
      titulo: "Emma",
      autor: "Jane Austen",
      anio: "1815",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Emma Woodhouse, joven, rica y segura de su buen ojo, se dedica a arreglar casamientos en su pueblo de Highbury. Sus equivocaciones, a veces graciosas y a veces hirientes, la obligan a conocerse mejor. Una comedia de enredos sobre la vanidad, la amistad y el difícil arte de ver con claridad.", "en": "Emma Woodhouse, young, rich and sure of her good eye, spends her time matchmaking in the village of Highbury. Her mistakes, sometimes funny and sometimes hurtful, force her to know herself better. A comedy of errors about vanity, friendship and the hard art of seeing clearly."},
      porque: {"es": "Para quien disfruta una comedia bien armada y quiere, de paso, mirarse al espejo: Emma se parece a cualquiera que cree saber lo que más le conviene a los demás. Muestra con humor el valor de pedir perdón y de agradecer a quien nos corrige con cariño.", "en": "For readers who enjoy a well-built comedy and would like to glance in the mirror along the way: Emma resembles anyone who thinks they know what is best for others. It shows, with humour, the worth of apologizing and of being grateful to those who correct us with affection."},
      imagen: {"src": "img/portadas/austen-emma.jpg", "credito": {"es": "Thomas Gainsborough, «Mrs. Richard Brinsley Sheridan», 1785-1787", "en": "Thomas Gainsborough, «Mrs. Richard Brinsley Sheridan», 1785-1787"}, "url": "https://commons.wikimedia.org/wiki/File:Thomas_Gainsborough,_Mrs._Richard_Brinsley_Sheridan,_1785-1787,_NGA_99.jpg"},
      citas: [
        "It is very difficult for the prosperous to be humble.",
        "If I loved you less, I might be able to talk about it more.",
        "Vanity working on a weak head, produces every sort of mischief.",
        "One half of the world cannot understand the pleasures of the other."
      ],
      archivos: {"epub": "libros/austen-emma.epub", "pdf": "libros/austen-emma.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 158 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/158"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/emma"},
      parecidos: ["austen-pride-and-prejudice", "austen-mansfield-park", "austen-northanger-abbey"],
      versiones: {
        es: {"titulo": "Emma", "autor": "Jane Austen", "anio": "1815", "resumen": {"es": "Emma Woodhouse, hermosa, inteligente y rica, vive con su padre en Hartfield, en el pueblo de Highbury, y está convencida de tener un don para arreglar casamientos. Toma bajo su protección a la joven Harriet Smith y se empeña en buscarle marido, sin ver lo que tiene delante. Entre bailes, paseos, cartas y una excursión a Box Hill, sus errores la llevan a herir a quienes quiere y a descubrir, con la ayuda franca del señor Knightley, cuánto le faltaba conocerse a sí misma.", "en": "Emma Woodhouse, handsome, clever and rich, lives with her father at Hartfield, in the village of Highbury, and is convinced she has a gift for making matches. She takes young Harriet Smith under her wing and sets out to find her a husband, blind to what is right before her eyes. Through balls, walks, letters and an outing to Box Hill, her mistakes lead her to hurt those she loves and to discover, with Mr. Knightley's frank help, how little she knew herself."}, "porque": {"es": "Para quien disfruta de una comedia fina y quiere, de paso, reconocerse en ella: Emma es el retrato de cualquiera que cree saber lo que más conviene a los demás. Enseña con humor el valor de la humildad, de la caridad con los más débiles y de aceptar la corrección de un amigo leal.", "en": "For readers who enjoy a subtle comedy and would like to recognize themselves in it along the way: Emma is the portrait of anyone who thinks they know what is best for others. With humour, it teaches the worth of humility, of charity toward the weak and of accepting correction from a loyal friend."}, "citas": ["Emma Woodhouse, hermosa, inteligente y rica, con un hogar acomodado y un carácter alegre, parecía reunir algunos de los mejores dones de la existencia", "Es muy difícil para los afortunados ser humildes.", "Si te quisiera menos, quizá podría hablar más de ello.", "La mitad del mundo no puede entender los placeres de la otra mitad", "La vanidad obrando sobre una cabeza débil produce toda clase de males."], "fuente": {"texto": "Traducción de Proyecto Fénix desde el inglés de Emma (1815), según el texto de Project Gutenberg, libro n.º 158; licencia CC BY-NC-SA 4.0", "url": "https://www.gutenberg.org/ebooks/158"}, "imagen": {"src": "img/portadas/austen-emma-es.jpg", "credito": {"es": "George Lambert, «Box Hill, Surrey, con Dorking a lo lejos», 1733", "en": "George Lambert, «Box Hill, Surrey, with Dorking in the Distance», 1733"}, "url": "https://commons.wikimedia.org/wiki/File:George_Lambert_-_Box_Hill,_Surrey,_with_Dorking_in_the_distance_-_Google_Art_Project.jpg"}, "archivos": {"epub": "libros/austen-emma-es.epub", "pdf": "libros/austen-emma-es.pdf"}, "editorial": {"es": "Traducción nueva de Proyecto Fénix, completa, hecha directamente del inglés de la edición de Project Gutenberg, con los diálogos entre comillas.", "en": "New Proyecto Fénix translation, complete, made directly from the English text of the Project Gutenberg edition, with dialogue set in quotation marks."}}
      }
    },
    {
      id: "austen-mansfield-park",
      titulo: "Mansfield Park",
      autor: "Jane Austen",
      anio: "1814",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Fanny Price, una niña pobre, crece en la casa de sus tíos ricos en Mansfield Park, tímida y casi invisible. Cuando llegan los hermanos Crawford, brillantes y encantadores, toda la casa se descompone entre diversiones, coqueteos y teatro de aficionados. Fanny se mantiene firme, y su fidelidad a lo que cree justo acaba por prevalecer.", "en": "Fanny Price, a poor child, grows up in her rich relatives' house at Mansfield Park, shy and nearly invisible. When the brilliant, charming Crawford siblings arrive, the whole household unravels amid amusements, flirtations and amateur theatricals. Fanny holds firm, and her loyalty to what she thinks right in the end prevails."},
      porque: {"es": "Para quien se ha sentido solo por no seguir la corriente. Fanny muestra que la firmeza tranquila vale más que el brillo social, y que las buenas costumbres de una casa pesan más de lo que parece. Es la más moral de las novelas de Austen, y también la más lenta de leer.", "en": "For anyone who has felt alone for not going with the crowd. Fanny shows that quiet firmness is worth more than social shine, and that the good habits of a household weigh more than they seem to. It is the most moral of Austen's novels, and also the slowest to read."},
      imagen: {"src": "img/portadas/austen-mansfield-park.jpg", "credito": {"es": "John Constable, «Wivenhoe Park, Essex», 1816", "en": "John Constable, «Wivenhoe Park, Essex», 1816"}, "url": "https://commons.wikimedia.org/wiki/File:John_Constable_-_Wivenhoe_Park,_Essex_-_Google_Art_Project.jpg"},
      citas: [
        "Let other pens dwell on guilt and misery.",
        "If any one faculty of our nature may be called more wonderful than the rest, I do think it is memory.",
        "I cannot think well of a man who sports with any woman’s feelings",
        "Here’s what may leave all painting and all music behind, and what poetry only can attempt to describe!"
      ],
      archivos: {"epub": "libros/austen-mansfield-park.epub", "pdf": "libros/austen-mansfield-park.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 141 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/141"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/mansfield-park"},
      parecidos: ["austen-emma", "austen-persuasion", "austen-northanger-abbey"],
      versiones: {
        es: {"titulo": "Mansfield Park", "autor": "Jane Austen", "anio": "1814", "resumen": {"es": "A los diez años, Fanny Price, hija de una familia pobre y numerosa de Portsmouth, es llevada a vivir con sus tíos ricos, Sir Thomas y Lady Bertram, en Mansfield Park. Crece tímida y relegada, a la sombra de sus primas y bajo el mando de la mezquina tía Norris, con el solo apoyo de su primo Edmund. Cuando Sir Thomas parte a Antigua y llegan al pueblo los hermanos Crawford, brillantes y encantadores, la casa entera se deja llevar por coqueteos y por un atrevido proyecto de teatro de aficionados. Fanny, callada y firme, ve más claro que todos, y su fidelidad a lo que cree justo, puesta a prueba por una propuesta que todos le piden aceptar, acaba por prevalecer.", "en": "At ten years old, Fanny Price, daughter of a poor, large family in Portsmouth, is taken to live with her rich uncle and aunt, Sir Thomas and Lady Bertram, at Mansfield Park. She grows up shy and overlooked, in the shadow of her cousins and under the orders of her mean aunt Norris, with only her cousin Edmund to support her. When Sir Thomas sails for Antigua and the brilliant, charming Crawford siblings arrive in the village, the whole house is carried away by flirtations and a daring scheme of private theatricals. Fanny, quiet and steady, sees more clearly than anyone, and her faithfulness to what she believes right, tested by a proposal everyone urges her to accept, wins out in the end."}, "porque": {"es": "Para quien se ha sentido solo por no seguir la corriente. Fanny enseña que la conciencia recta y la paciencia valen más que el ingenio y el encanto, y Austen muestra sin sermones cuánto pesan la educación de los hijos y las costumbres de una casa. Es la más seria y moral de sus novelas, y conviene leerla sin prisa.", "en": "For anyone who has felt alone for not going with the crowd. Fanny shows that an upright conscience and patience are worth more than wit and charm, and Austen shows, without preaching, how much the upbringing of children and the habits of a household weigh. It is the most serious and moral of her novels, best read without hurry."}, "citas": ["Que otras plumas se detengan en la culpa y la desdicha.", "Si alguna facultad de nuestra naturaleza puede llamarse más maravillosa que las demás, creo de verdad que es la memoria.", "Todos tenemos en nosotros mismos una guía mejor, si quisiéramos atenderla, que la que puede ser cualquier otra persona.", "No puedo tener buena opinión de un hombre que juega con los sentimientos de una mujer, sea quien sea; y a menudo puede sufrirse mucho más de lo que un espectador es capaz de juzgar", "El egoísmo siempre ha de perdonarse, ya sabe, porque no hay esperanza de curarlo"], "fuente": {"texto": "Traducción de Proyecto Fénix desde el inglés de Mansfield Park (1814), según el texto de Project Gutenberg, libro n.º 141; licencia CC BY-NC-SA 4.0", "url": "https://www.gutenberg.org/ebooks/141"}, "imagen": {"src": "img/portadas/austen-mansfield-park-es.jpg", "credito": {"es": "Henry Raeburn, «La señorita Eleanor Urquhart», h. 1793", "en": "Henry Raeburn, «Miss Eleanor Urquhart», c. 1793"}, "url": "https://commons.wikimedia.org/wiki/File:Sir_Henry_Raeburn,_Miss_Eleanor_Urquhart,_c._1793,_NGA_108.jpg"}, "archivos": {"epub": "libros/austen-mansfield-park-es.epub", "pdf": "libros/austen-mansfield-park-es.pdf"}, "editorial": {"es": "Traducción nueva de Proyecto Fénix, completa, hecha directamente del inglés de la edición de Project Gutenberg, con los diálogos entre comillas. Edición al cuidado de Benjamín Ormazábal.", "en": "New Proyecto Fénix translation, complete, made directly from the English text of the Project Gutenberg edition, with dialogue set in quotation marks. Edited by Benjamín Ormazábal."}}
      }
    },
    {
      id: "austen-northanger-abbey",
      titulo: "Northanger Abbey",
      autor: "Jane Austen",
      anio: "1817",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Catherine Morland, lectora ávida de novelas góticas, viaja a Bath y luego a la abadía de Northanger, donde su imaginación ve misterios y crímenes en cada pasillo. La realidad le enseñará a distinguir la fantasía del mundo verdadero. Una parodia cariñosa y divertida, y una defensa de la novela.", "en": "Catherine Morland, an avid reader of Gothic novels, travels to Bath and then to Northanger Abbey, where her imagination sees mysteries and crimes in every corridor. Reality teaches her to tell fantasy from the real world. An affectionate, funny parody, and a defence of the novel."},
      porque: {"es": "Es la más breve y ligera de las novelas de Austen, buena para empezar con ella. Sirve a quien disfruta de los libros y se ríe de sí mismo: Catherine aprende a distinguir lo que lee de lo que vive, sin perder la ingenuidad ni la bondad.", "en": "The shortest and lightest of Austen's novels, a good one to start with. It suits anyone who loves books and can laugh at themselves: Catherine learns to tell what she reads from what she lives, without losing her innocence or her kindness."},
      imagen: {"src": "img/portadas/austen-northanger-abbey.jpg", "credito": {"es": "John Constable, «Castillo de Hadleigh», 1828-1829", "en": "John Constable, «Hadleigh Castle», 1828-1829"}, "url": "https://commons.wikimedia.org/wiki/File:John_Constable_-_Hadleigh_Castle_-_Google_Art_Project.jpg"},
      citas: [
        "The person, be it gentleman or lady, who has not pleasure in a good novel, must be intolerably stupid.",
        "I cannot speak well enough to be unintelligible.",
        "Where people wish to attach, they should always be ignorant.",
        "To torment and to instruct might sometimes be used as synonymous words."
      ],
      archivos: {"epub": "libros/austen-northanger-abbey.epub", "pdf": "libros/austen-northanger-abbey.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 121 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/121"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-abadia-de-northanger"},
      parecidos: ["austen-pride-and-prejudice", "austen-emma", "austen-mansfield-park"]
    },
    {
      id: "austen-persuasion",
      titulo: "Persuasion",
      autor: "Jane Austen",
      anio: "1817",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Anne Elliot rechazó siendo muy joven la propuesta del capitán Wentworth, convencida por los consejos de una amiga de la familia. Ocho años después, él regresa de las guerras navales, rico y con fama. Última novela completa de Jane Austen: una historia serena y madura sobre las segundas oportunidades.", "en": "As a very young woman Anne Elliot refused Captain Wentworth's proposal, swayed by the advice of a family friend. Eight years later he returns from the naval wars, rich and renowned. Jane Austen's last completed novel: a quiet, mature story about second chances."},
      porque: {"es": "Es la novela para quien cree que ya perdió su oportunidad. Anne enseña la fidelidad paciente y el valor de decir por fin lo que se siente. Su tono, más sereno que el de otras obras de Austen, la hace muy apropiada para lectores adultos.", "en": "This is the novel for anyone who thinks their chance has passed. Anne shows patient fidelity and the courage to say at last what one feels. Its tone, calmer than in Austen's other works, makes it especially fitting for adult readers."},
      imagen: {"src": "img/portadas/austen-persuasion.jpg", "credito": {"es": "J. M. W. Turner, «Lyme Regis, Dorsetshire», c. 1834", "en": "J. M. W. Turner, “Lyme Regis, Dorsetshire”, c. 1834"}, "url": "https://commons.wikimedia.org/wiki/File:Joseph_Mallord_William_Turner_-_Lyme_Regis,_Dorsetshire,_England_-_Google_Art_Project.jpg"},
      citas: [
        "She had been forced into prudence in her youth, she learned romance as she grew older: the natural sequel of an unnatural beginning.",
        "All the privilege I claim for my own sex (it is not a very enviable one; you need not covet it), is that of loving longest, when existence or when hope is gone.",
        "You pierce my soul. I am half agony, half hope.",
        "there could have been no two hearts so open, no tastes so similar, no feelings so in unison, no countenances so beloved."
      ],
      archivos: {"epub": "libros/austen-persuasion.epub", "pdf": "libros/austen-persuasion.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 105 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/105"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/persuasion"},
      parecidos: ["austen-pride-and-prejudice", "austen-sense-and-sensibility", "austen-emma"],
      versiones: {
        es: {"titulo": "Persuasión", "autor": "Jane Austen", "anio": "1817", "resumen": {"es": "A los diecinueve años, Anne Elliot rompió su compromiso con el joven oficial de marina Frederick Wentworth, persuadida por Lady Russell, la amiga que le hacía de madre, de que él no tenía fortuna ni posición. Ocho años después, las deudas de su vanidoso padre, Sir Walter, obligan a la familia a arrendar Kellynch Hall y mudarse a Bath, y los nuevos arrendatarios resultan ser la hermana y el cuñado de Wentworth, que vuelve de la guerra convertido en capitán, rico y con fama. Entre Uppercross, el mar de Lyme y los salones de Bath, Anne lo ve tratarla con fría cortesía y cortejar a otras, mientras ella guarda en silencio un afecto que no ha cambiado. Última novela completa de Jane Austen.", "en": "At nineteen, Anne Elliot broke off her engagement to the young naval officer Frederick Wentworth, persuaded by Lady Russell, the friend who had been a mother to her, that he had neither fortune nor position. Eight years later, the debts of her vain father, Sir Walter, force the family to let Kellynch Hall and move to Bath, and the new tenants turn out to be Wentworth's sister and brother-in-law; he returns from the war a captain, rich and renowned. Between Uppercross, the sea at Lyme and the drawing rooms of Bath, Anne watches him treat her with cold courtesy and court others, while she silently keeps an affection that has not changed. Jane Austen's last completed novel."}, "porque": {"es": "Para quien cree que ya pasó su oportunidad o carga con una decisión que lamenta. Anne no se queja ni se venga: sirve a los suyos, calla con dignidad y conserva intacto su cariño, y la novela premia esa constancia paciente. Es también una reflexión fina sobre cuándo conviene dejarse aconsejar y cuándo seguir el propio juicio.", "en": "For anyone who believes their chance has passed or who carries a decision they regret. Anne neither complains nor takes revenge: she serves her family, keeps a dignified silence and preserves her affection whole, and the novel rewards that patient constancy. It is also a fine reflection on when to accept advice and when to follow one's own judgment."}, "citas": ["Se había visto forzada a la prudencia en su juventud; aprendió el romance a medida que fue haciéndose mayor: la consecuencia natural de un comienzo antinatural.", "Todo el privilegio que reclamo para mi sexo (no es muy envidiable; no tiene por qué codiciarlo) es el de amar más tiempo, cuando ya no queda la existencia o cuando se ha ido la esperanza", "Me traspasa usted el alma. Soy mitad agonía, mitad esperanza.", "No he amado a nadie más que a usted. Injusto puedo haber sido, débil y rencoroso lo he sido, pero nunca inconstante."], "fuente": {"texto": "Traducción de Proyecto Fénix desde el inglés de Persuasion (1817), según el texto de Project Gutenberg, libro n.º 105; licencia CC BY-NC-SA 4.0", "url": "https://www.gutenberg.org/ebooks/105"}, "imagen": {"src": "img/portadas/austen-persuasion-es.jpg", "credito": {"es": "Henry Raeburn, «La señora Robert Scott Moncrieff», h. 1814", "en": "Henry Raeburn, «Mrs Robert Scott Moncrieff», c. 1814"}, "url": "https://commons.wikimedia.org/wiki/File:Mrs._Robert_Scott_Moncrieff_by_Henry_Raeburn.png"}, "archivos": {"epub": "libros/austen-persuasion-es.epub", "pdf": "libros/austen-persuasion-es.pdf"}, "editorial": {"es": "Traducción nueva de Proyecto Fénix, completa, hecha directamente del inglés de la edición de Project Gutenberg, con los diálogos entre comillas.", "en": "New Proyecto Fénix translation, complete, made directly from the English text of the Project Gutenberg edition, with dialogue set in quotation marks."}}
      }
    },
    {
      id: "austen-sense-and-sensibility",
      titulo: "Sense and Sensibility",
      autor: "Jane Austen",
      anio: "1811",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Las hermanas Dashwood, la prudente Elinor y la apasionada Marianne, quedan sin fortuna tras la muerte de su padre y se trasladan a una casa humilde en Devon. Allí sus corazones se ponen a prueba de maneras opuestas: una calla lo que siente, la otra lo muestra todo. Primera novela publicada de Jane Austen.", "en": "The Dashwood sisters, prudent Elinor and passionate Marianne, are left without fortune after their father's death and move to a modest cottage in Devon. There their hearts are tested in opposite ways: one keeps her feelings quiet, the other shows everything. Jane Austen's first published novel."},
      porque: {"es": "Sirve a quien se pregunta cómo querer con hondura sin perder el juicio, y cómo sufrir sin hacer sufrir a los demás. Elinor ofrece un retrato admirable de dominio de sí y de lealtad familiar. Una lectura amable que deja pensando en el valor de la templanza.", "en": "It suits anyone wondering how to love deeply without losing judgment, and how to suffer without making others suffer. Elinor is an admirable portrait of self-command and family loyalty. A gentle read that leaves you thinking about the value of temperance."},
      imagen: {"src": "img/portadas/austen-sense-and-sensibility.jpg", "credito": {"es": "Thomas Lawrence, «Julia, Lady Peel», 1827", "en": "Thomas Lawrence, «Julia, Lady Peel», 1827"}, "url": "https://commons.wikimedia.org/wiki/File:Julia,_Lady_Peel_-_Lawrence_1827.jpg"},
      citas: [
        "The more I know of the world, the more am I convinced that I shall never see a man whom I can really love.",
        "Know your own happiness. You want nothing but patience—or give it a more fascinating name, call it hope.",
        "It is not time or opportunity that is to determine intimacy;—it is disposition alone."
      ],
      archivos: {"epub": "libros/austen-sense-and-sensibility.epub", "pdf": "libros/austen-sense-and-sensibility.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 161 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/161"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/sentido-y-sensibilidad"},
      parecidos: ["austen-pride-and-prejudice", "austen-persuasion", "austen-mansfield-park"],
      versiones: {
        es: {"titulo": "Sentido y sensibilidad", "autor": "Jane Austen", "anio": "1811", "resumen": {"es": "A la muerte de su padre, las hermanas Dashwood quedan casi sin fortuna, porque su medio hermano John, convencido por su mujer, no cumple la promesa de ayudarlas. Con su madre y la pequeña Margaret dejan Norland y se van a vivir a una casita en Devonshire. Elinor, juiciosa y reservada, guarda en silencio su afecto por Edward Ferrars aun cuando se entera de un secreto que lo cambia todo; Marianne, apasionada y sin disimulo, se entrega por entero al encantador Willoughby. Entre visitas, bailes y una temporada en Londres, las dos aprenden lo que vale el juicio y lo que vale el corazón.", "en": "When their father dies, the Dashwood sisters are left almost without fortune, because their half-brother John, persuaded by his wife, breaks his promise to help them. With their mother and young Margaret they leave Norland and move to a cottage in Devonshire. Elinor, sensible and reserved, keeps her affection for Edward Ferrars to herself even after she learns a secret that changes everything; Marianne, passionate and open, gives herself entirely to the charming Willoughby. Through visits, balls and a season in London, both learn what judgment is worth and what the heart is worth."}, "porque": {"es": "Para quien se pregunta cómo querer con hondura sin perder el juicio, y cómo sufrir sin cargar a los demás con el propio dolor. Elinor es un retrato admirable de dominio de sí, de lealtad y de delicadeza con los que quiere, y Marianne enseña, por contraste, lo que cuesta dejarse llevar solo por el sentimiento. Una novela amable, llena de ironía, que deja pensando en la templanza.", "en": "For anyone wondering how to love deeply without losing judgment, and how to suffer without burdening others with one's own grief. Elinor is an admirable portrait of self-command, loyalty and tact with those she loves, and Marianne shows, by contrast, what it costs to be led by feeling alone. A gentle, ironic novel that leaves you thinking about temperance."}, "citas": ["cuanto más conozco el mundo, más me convenzo de que nunca veré a un hombre a quien pueda amar de verdad", "No son el tiempo ni la ocasión los que deciden la intimidad; es solo el carácter.", "Reconozca su propia felicidad. No le falta más que paciencia; o, para darle un nombre más seductor, llámela esperanza.", "Marianne nunca supo amar a medias; y todo su corazón llegó, con el tiempo, a estar tan entregado a su marido como una vez lo había estado a Willoughby."], "fuente": {"texto": "Traducción de Proyecto Fénix desde el inglés de Sense and Sensibility (1811), según el texto de Project Gutenberg, libro n.º 161; licencia CC BY-NC-SA 4.0", "url": "https://www.gutenberg.org/ebooks/161"}, "imagen": {"src": "img/portadas/austen-sense-and-sensibility-es.jpg", "credito": {"es": "Thomas Gainsborough, «Las hijas del pintor con un gato», h. 1760-1761", "en": "Thomas Gainsborough, «The Painter's Daughters with a Cat», c. 1760-1761"}, "url": "https://commons.wikimedia.org/wiki/File:The_Painter%27s_Daughters_with_a_Cat,_by_Thomas_Gainsborough_017.jpg"}, "archivos": {"epub": "libros/austen-sense-and-sensibility-es.epub", "pdf": "libros/austen-sense-and-sensibility-es.pdf"}, "editorial": {"es": "Traducción nueva de Proyecto Fénix, completa, hecha directamente del inglés de la edición de Project Gutenberg, con los diálogos entre comillas.", "en": "New Proyecto Fénix translation, complete, made directly from the English text of the Project Gutenberg edition, with dialogue set in quotation marks."}}
      }
    },
    {
      id: "chesterton-heretics",
      titulo: "Heretics",
      autor: "G. K. Chesterton",
      anio: "1905",
      idioma: "en",
      categoria: "ensayo",
      recomendado: false,
      resumen: {"es": "Una colección de ensayos en que Chesterton examina a los pensadores y escritores célebres de su tiempo (Kipling, Shaw, Wells, Whistler, entre otros) y sostiene que lo más importante de una persona es su visión del universo. Discute las modas del momento con humor y paradojas, y deja ver una filosofía propia que desarrollaría después en «Ortodoxia».", "en": "A collection of essays in which Chesterton examines the celebrated thinkers and writers of his day (Kipling, Shaw, Wells, Whistler and others) and argues that the most important thing about a person is his view of the universe. He takes on the fashions of the moment with humour and paradox, and sketches a philosophy of his own that he would develop later in «Orthodoxy»."},
      porque: {"es": "Para quien disfruta de la polémica de ideas bien escrita y quiere ver cómo se discutía el pensamiento moderno hace más de un siglo. Muchas de las modas que Chesterton critica siguen vivas con otros nombres, así que el libro se lee casi como actualidad. Es también una buena puerta de entrada a su estilo antes de pasar a sus obras mayores.", "en": "For readers who enjoy well-written debate about ideas and want to see how modern thought was argued over more than a century ago. Many of the fashions Chesterton criticizes are still alive under other names, so the book reads almost like current affairs. It is also a good doorway into his style before moving on to his larger works."},
      imagen: {"src": "img/portadas/chesterton-heretics.jpg", "credito": {"es": "James McNeill Whistler, «Arreglo en gris y negro n.º 1» (La madre del artista), 1871", "en": "James McNeill Whistler, «Arrangement in Grey and Black No. 1» (The Artist's Mother), 1871"}, "url": "https://commons.wikimedia.org/wiki/File:Whistlers_Mother_high_res.jpg"},
      citas: [
        "the most practical and important thing about a man is still his view of the universe.",
        "Eternity is the eve of something.",
        "I never look up at the stars without feeling that they are the fires of a schoolboy’s rocket, fixed in their everlasting fall."
      ],
      archivos: {"epub": "libros/chesterton-heretics.epub", "pdf": "libros/chesterton-heretics.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 470 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/470"},
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/herejes"},
      parecidos: ["ortodoxia", "chesterton-whats-wrong-with-the-world", "chesterton-the-everlasting-man"]
    },
    {
      id: "chesterton-st-francis-of-assisi",
      titulo: "St. Francis of Assisi",
      autor: "G. K. Chesterton",
      anio: "1923",
      idioma: "en",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "Una biografía breve y poco convencional de Francisco de Asís, escrita con la mirada de Chesterton: más interesada en comprender por qué Francisco hizo lo que hizo que en acumular datos. El libro presenta su pobreza, su alegría y su relación con la naturaleza como la clave de su vida, y relata su influencia en la Edad Media. Es la visión de un autor católico, sin pretensión de erudición.", "en": "A short and unconventional biography of Francis of Assisi, written through Chesterton's eyes: more interested in understanding why Francis did what he did than in piling up facts. The book presents his poverty, joy and relationship with nature as the key to his life, and tells of his influence on the Middle Ages. It is the view of a Catholic author, with no pretence to scholarship."},
      porque: {"es": "Para quien quiere acercarse a san Francisco sin una biografía académica y prefiere una lectura vivaz, llena de imágenes. Muestra qué veía Chesterton en el santo y por qué le parecía un hombre que miraba el mundo del revés. Sirve a lectores de cualquier edad que busquen un retrato más humano que solemne.", "en": "For those who want to approach Saint Francis without an academic biography and prefer a lively reading full of images. It shows what Chesterton saw in the saint and why he thought of him as a man who looked at the world upside down. It suits readers of any age looking for a portrait that is more human than solemn."},
      imagen: {"src": "img/portadas/chesterton-st-francis-of-assisi.jpg", "credito": {"es": "Giotto, «Estigmatización de san Francisco», h. 1295-1300", "en": "Giotto, «Stigmatization of Saint Francis», c. 1295-1300"}, "url": "https://commons.wikimedia.org/wiki/File:Giotto._Stigmatization_of_St_Francis._1295-1300._314x162cm._Louvre,_Paris.jpg"},
      citas: [
        "Brother Fire, God made you beautiful and strong and useful; I pray you be courteous with me.",
        "any scene such as a landscape can sometimes be more clearly and freshly seen if it is seen upside down.",
        "St. Francis was talking the true language of a troubadour when he said that he also had a most glorious and gracious lady and that her name was Poverty."
      ],
      archivos: {"epub": "libros/chesterton-st-francis-of-assisi.epub", "pdf": "libros/chesterton-st-francis-of-assisi.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 63084 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/63084"},
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/san-francisco-de-asis-0"},
      parecidos: ["ortodoxia", "chesterton-the-everlasting-man", "chesterton-heretics"],
      versiones: {
        es: {"titulo": "San Francisco de Asís", "autor": "G. K. Chesterton", "anio": "1923", "resumen": {"es": "Chesterton cuenta la vida de Francisco de Asís en diez capítulos breves: el hijo del pañero que soñaba con ser caballero, la conversión, la reconstrucción de San Damián, la Dama Pobreza, los primeros frailes, el viaje a los sarracenos, los estigmas y la muerte. Más que acumular datos, quiere explicar a un lector moderno por qué el santo hizo lo que hizo, y sostiene que su alegría y su amor a la naturaleza no se entienden sin su amor a Cristo. Termina con lo que Francisco dejó al mundo.", "en": "Chesterton tells the life of Francis of Assisi in ten short chapters: the cloth merchant's son who dreamed of knighthood, his conversion, the rebuilding of San Damiano, Lady Poverty, the first friars, the journey to the Saracens, the stigmata and his death. Rather than piling up facts, he sets out to explain to a modern reader why the saint did what he did, and argues that his joy and his love of nature cannot be understood apart from his love of Christ. It closes with what Francis left to the world."}, "porque": {"es": "Para quien conoce a san Francisco por las estampas de pájaros y flores y quiere ver al hombre entero, con su penitencia y su alegría juntas. Es una puerta de entrada amable a Chesterton y a la Edad Media, y deja al lector con ganas de mirar el mundo como un regalo.", "en": "For those who know Saint Francis from pictures of birds and flowers and want to see the whole man, with his penance and his joy together. It is a friendly way into Chesterton and the Middle Ages, and leaves the reader wanting to look at the world as a gift."}, "citas": ["En suma, puede intentar contar la historia de un santo sin Dios; lo cual es como si a uno le encargaran escribir la vida de Nansen y le prohibieran mencionar el Polo Norte.", "Pero así como san Francisco no amaba a la humanidad sino a los hombres, tampoco amaba al cristianismo sino a Cristo.", "La manera de construir una iglesia es construirla.", "Todos los bienes parecen mejores cuando parecen regalos.", "Quien ha tenido la visión de su ciudad cabeza abajo la ha visto del derecho."], "fuente": {"texto": "Traducción de Proyecto Fénix desde St. Francis of Assisi (Hodder and Stoughton, Londres, 1923), Project Gutenberg, libro n.º 63084 (dominio público)", "url": "https://www.gutenberg.org/ebooks/63084"}, "imagen": {"src": "img/portadas/chesterton-st-francis-of-assisi-es.jpg", "credito": {"es": "Giovanni Bellini, «San Francisco en el desierto», h. 1475-1480", "en": "Giovanni Bellini, «Saint Francis in the Desert», c. 1475-1480"}, "url": "https://commons.wikimedia.org/wiki/File:Giovanni_Bellini_-_Saint_Francis_in_the_Desert_-_Google_Art_Project.jpg"}, "archivos": {"epub": "libros/chesterton-st-francis-of-assisi-es.epub", "pdf": "libros/chesterton-st-francis-of-assisi-es.pdf"}, "editorial": {"es": "Traducción nueva de Proyecto Fénix, hecha directamente del inglés de St. Francis of Assisi (1923), con los diez capítulos completos; preparada con ayuda de inteligencia artificial y revisada contra el original, con nota de la edición y portada nueva. Edición al cuidado de Benjamín Ormazábal.", "en": "New Proyecto Fénix translation, made directly from the English of St. Francis of Assisi (1923), with all ten chapters; prepared with the help of artificial intelligence and checked against the original, with an edition note and a new cover. Edited by Benjamín Ormazábal."}}
      }
    },
    {
      id: "chesterton-st-thomas-aquinas",
      titulo: "Santo Tomás de Aquino",
      autor: "G. K. Chesterton",
      anio: "1933",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {
        es: "Chesterton cuenta la vida y el pensamiento de santo Tomás de Aquino en ocho capítulos breves: el fraile corpulento y callado al que sus compañeros llamaban el Buey Mudo, su familia, su encierro por querer ser dominico, sus maestros, su lucha contra los errores de su tiempo, su obra y su muerte. No es una biografía erudita sino un bosquejo hecho por un lector que lo admira, que explica con humor por qué Tomás defendió la razón, los sentidos y el mundo creado como camino hacia Dios, y por qué eso sigue importando.",
        en: "Chesterton tells the life and thought of Saint Thomas Aquinas in eight short chapters: the big, silent friar his fellow students called the Dumb Ox, his family, his imprisonment for wanting to be a Dominican, his teachers, his struggle against the errors of his time, his work and his death. It is not a scholarly biography but a sketch by an admiring reader, who explains with humor why Thomas defended reason, the senses and the created world as a road to God, and why that still matters."
      },
      porque: {
        es: "Para quien ha oído hablar de santo Tomás como de un autor imposible de leer y quiere conocerlo primero como persona y después como pensador. Es una puerta de entrada ágil y llena de humor a la filosofía cristiana, escrita para quien no es filósofo, y sirve también a quien no comparte la fe y solo quiere entender qué defendía este hombre.",
        en: "For those who have heard of Saint Thomas as an author too hard to read and want to meet him first as a person and then as a thinker. It is a lively, humorous way into Christian philosophy, written for readers who are not philosophers, and it also serves those who do not share the faith and only want to understand what this man defended."
      },
      imagen: {
        src: "img/portadas/chesterton-st-thomas-aquinas-es.jpg",
        credito: { es: "Diego Velázquez, «Tentación de santo Tomás de Aquino», 1631-1632", en: "Diego Velázquez, «Temptation of Saint Thomas Aquinas», 1631-1632" },
        url: "https://commons.wikimedia.org/wiki/File:Velazquez-Oriola.jpg"
      },
      // Citas copiadas literalmente de editorial/chesterton-st-thomas-aquinas-es/ (archivo entre paréntesis).
      citas: [
        "Que el tomismo sea la filosofía del sentido común es en sí mismo cuestión de sentido común.", // 06_c6.md
        "Pero lo mejor es decir la verdad en su forma más simple: que ambos reafirmaron la Encarnación, trayendo a Dios de vuelta a la tierra.", // 01_c1a.md
        "La existencia existe; pero no es suficientemente autoexistente; y nunca llegaría a serlo con solo seguir existiendo.", // 07_c7b.md
        "Ningún tomista se quejará si el tomismo es el fin de nuestra filosofía, en el sentido en que Dios es el fin de nuestra existencia.", // 03_c3a.md
        "Argumenta a favor de los refranes populares: que ver es creer; que la prueba del pudín está en comerlo; que un hombre no puede saltar por su propia garganta ni negar el hecho de su propia existencia." // 06_c6.md
      ],
      archivos: { epub: "libros/chesterton-st-thomas-aquinas-es.epub", pdf: "libros/chesterton-st-thomas-aquinas-es.pdf" },
      editorial: {
        es: "Traducción nueva de Proyecto Fénix, hecha directamente del inglés de St. Thomas Aquinas (Hodder & Stoughton, Londres, 1933), completa, con la nota introductoria y los ocho capítulos, y con notas de la edición que identifican las citas y alusiones del autor y dan contexto a unos pocos pasajes; preparada con ayuda de inteligencia artificial y revisada contra el original, con nota de la edición y portada nueva. Edición al cuidado de Tomás Alcalde.",
        en: "A new Proyecto Fénix translation, made directly from the English of St. Thomas Aquinas (Hodder & Stoughton, London, 1933), complete, with the introductory note and the eight chapters, and with edition notes that identify the author's quotations and allusions and give context to a few passages; prepared with the help of artificial intelligence and checked against the original, with an edition note and a new cover. Edited by Tomás Alcalde."
      },
      fuente: { texto: "Traducción de Proyecto Fénix desde St. Thomas Aquinas (Hodder & Stoughton, Londres, 1933; Chesterton murió en 1936, obra libre en Chile), texto inglés de Project Gutenberg Australia, eBook n.º 0100331", url: "https://gutenberg.net.au/ebooks01/0100331h.html" },
      delibris: { valor: 6, genero: "Pensamiento", url: "https://www.delibris.org/es/santo-tomas-de-aquino-2" },
      parecidos: ["chesterton-st-francis-of-assisi", "ortodoxia", "chesterton-the-everlasting-man"]
    },
    {
      id: "chesterton-the-ball-and-the-cross",
      titulo: "The Ball and the Cross",
      autor: "G. K. Chesterton",
      anio: "1909",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Evan MacIan, un highlander católico, y Turnbull, un periodista ateo, acuerdan batirse a duelo por una discusión sobre Dios, y la policía y la opinión pública se lo impiden una y otra vez. Perseguidos por toda Inglaterra, descubren que se respetan más entre sí que a los tibios que los rodean. Una novela de aventuras, y a la vez un debate sobre la fe y la libertad con un duelo de espadas de por medio.", "en": "Evan MacIan, a Catholic Highlander, and Turnbull, an atheist journalist, agree to fight a duel over a quarrel about God, and the police and public opinion keep stopping them. Hunted across England, they discover that they respect each other more than the lukewarm people around them. It is an adventure novel and, at the same time, a debate about faith and freedom with a sword fight in the middle."},
      porque: {"es": "Para quien disfruta de una discusión seria narrada con humor y sin rencor, y para quien sospecha que creer o no creer importa de verdad. Chesterton da a cada bando sus mejores argumentos. Se lee casi de un tirón.", "en": "For anyone who enjoys a serious argument told with humour and without rancour, and who suspects that believing or not believing really matters. Chesterton gives each side its best arguments. It reads almost in one breath."},
      imagen: {"src": "img/portadas/chesterton-the-ball-and-the-cross.jpg", "credito": {"es": "Canaletto, «La catedral de San Pablo», h. 1754", "en": "Canaletto, «St Paul's Cathedral», c. 1754"}, "url": "https://commons.wikimedia.org/wiki/File:Canaletto_-_St._Paul%27s_Cathedral_-_Google_Art_Project.jpg"},
      citas: [
        "Man is a contradiction in terms; he is a beast whose superiority to other beasts consists in having fallen.",
        "I would fight for my friend, but if I lost my friend, I should still be there. I would fight for my country, but if I lost my country, I should still exist.",
        "If a man must not fight for this, may he fight for anything?",
        "It is a monstrous thing, for which men die."
      ],
      archivos: {"epub": "libros/chesterton-the-ball-and-the-cross.epub", "pdf": "libros/chesterton-the-ball-and-the-cross.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 5265 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/5265"},
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/la-esfera-y-la-cruz"},
      parecidos: ["chesterton-the-man-who-was-thursday", "chesterton-the-napoleon-of-notting-hill", "ortodoxia"]
    },
    {
      id: "chesterton-manalive",
      titulo: "Hombre vivo",
      autor: "G. K. Chesterton",
      anio: "1912",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Un gran viento sopla sobre Beacon House, una pensión de Londres, y trae a Innocent Smith, un hombre desbordante de vida que en pocas horas saca a todos los huéspedes de su rutina. Cuando llegan acusaciones de asesinato, robo, abandono y poligamia, los residentes arman su propio tribunal en la casa, y cada cargo resulta tener una explicación inesperada. Una novela cómica en que Chesterton defiende la alegría de estar vivo y la fidelidad a lo que uno ya tiene.", "en": "A great wind blows over Beacon House, a London boarding house, and brings Innocent Smith, a man overflowing with life who within hours shakes every lodger out of their routine. When charges of murder, burglary, desertion and polygamy arrive, the residents set up their own court in the house, and each charge turns out to have an unexpected explanation. A comic novel in which Chesterton defends the joy of being alive and faithfulness to what one already has."},
      porque: {"es": "Para quien se ha acostumbrado a su propia vida y necesita volver a mirarla con asombro. Smith asusta a la gente con una pistola para que valore su vida y se va de casa solo para volver a enamorarse de su mujer: Chesterton usa el disparate para defender el matrimonio, el hogar y la gratitud. Es una de sus novelas más luminosas y se lee con una sonrisa.", "en": "For anyone who has grown used to their own life and needs to look at it again with wonder. Smith frightens people with a pistol so they will value their lives, and leaves home only to fall in love with his wife all over again: Chesterton uses nonsense to defend marriage, home and gratitude. It is one of his most luminous novels and is read with a smile."},
      imagen: {"src": "img/portadas/chesterton-manalive.jpg", "credito": {"es": "John Constable, «Vista de Hampstead con tiempo tormentoso», h. 1830", "en": "John Constable, «A View at Hampstead with Stormy Weather», c. 1830"}, "url": "https://commons.wikimedia.org/wiki/File:John_Constable_-_A_View_at_Hampstead_with_Stormy_Weather_-_Google_Art_Project.jpg"},
      citas: [
        "Solo digo que en ciertas épocas extrañas es necesario tener otra clase de sacerdotes, llamados poetas, que recuerden efectivamente a los hombres que todavía no están muertos.",
        "Ustedes son firmes como los árboles porque no creen. Yo soy inconstante como la tempestad porque creo.",
        "Creo en mi propia casa, que volveré a encontrar."
      ],
      archivos: {"epub": "libros/chesterton-manalive.epub", "pdf": "libros/chesterton-manalive.pdf"},
      fuente: {"texto": "Traducción de Proyecto Fénix desde Manalive (1912), Project Gutenberg, libro n.º 1718 (dominio público)", "url": "https://www.gutenberg.org/ebooks/1718"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/manalive-hombre-vivo"},
      editorial: {"es": "Traducción nueva de Proyecto Fénix, hecha directamente del inglés de Manalive (1912), con las dos partes y sus diez capítulos; preparada con ayuda de inteligencia artificial y revisada contra el original, con nota de la edición y portada nueva. Edición al cuidado de Tomás Alcalde.", "en": "A new Proyecto Fénix translation, made directly from the English of Manalive (1912), with both parts and their ten chapters; prepared with the help of artificial intelligence and checked against the original, with an edition note and a new cover. Edited by Tomás Alcalde."},
      parecidos: ["ortodoxia", "saint-exupery-el-principito", "austen-pride-and-prejudice"]
    },
    {
      id: "chesterton-the-everlasting-man",
      titulo: "The Everlasting Man",
      autor: "G. K. Chesterton",
      anio: "1925",
      idioma: "en",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "Chesterton cuenta la historia de la humanidad «desde fuera», como la vería alguien que no diera nada por supuesto: el hombre prehistórico, los mitos paganos, el mundo romano y, al final, el cristianismo. El libro sostiene que la figura de Cristo y la historia de la Iglesia no encajan en el esquema de una religión más entre otras. Es una obra de apologética escrita con ingenio, que expone la tesis del autor sin tratado de por medio.", "en": "Chesterton tells the story of humanity «from the outside», as it might look to someone who took nothing for granted: prehistoric man, pagan myths, the Roman world and, at the end, Christianity. The book argues that the figure of Christ and the history of the Church do not fit the pattern of one religion among others. It is a work of apologetics written with wit, setting out the author's thesis without a formal treatise."},
      porque: {"es": "Para el lector curioso que quiere ver cómo un católico lee la historia universal y por qué cree que el cristianismo es único. También le sirve a quien ha dudado de la fe y busca una defensa hecha con imaginación, no con fórmulas. Se dice que influyó en la conversión de C. S. Lewis, y ayuda a entender por qué tanta gente lo recomienda.", "en": "For the curious reader who wants to see how a Catholic reads world history and why he believes Christianity is unique. It also serves those who have doubted the faith and look for a defence made with imagination rather than formulas. It is said to have influenced C. S. Lewis's conversion, and it helps explain why so many people recommend it."},
      imagen: {"src": "img/portadas/chesterton-the-everlasting-man.jpg", "credito": {"es": "Gerard van Honthorst, «La adoración de los pastores», 1622", "en": "Gerard van Honthorst, «Adoration of the Shepherds», 1622"}, "url": "https://commons.wikimedia.org/wiki/File:Gerard_van_Honthorst_-_Adoration_of_the_Shepherds_(1622).jpg"},
      citas: [
        "Christianity has died many times and risen again; for it had a god who knew the way out of the grave.",
        "Omnipotence and impotence, or divinity and infancy, do definitely make a sort of epigram which a million repetitions cannot turn into a platitude.",
        "Bethlehem is emphatically a place where extremes meet."
      ],
      archivos: {"epub": "libros/chesterton-the-everlasting-man.epub", "pdf": "libros/chesterton-the-everlasting-man.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 65688 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/65688"},
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/el-hombre-eterno-0"},
      parecidos: ["ortodoxia", "chesterton-st-francis-of-assisi", "chesterton-heretics"]
    },
    {
      id: "chesterton-the-innocence-of-father-brown",
      titulo: "The Innocence of Father Brown",
      autor: "G. K. Chesterton",
      anio: "1911",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Doce relatos en que un sacerdote bajito y distraído, el padre Brown, resuelve crímenes que desconciertan a la policía de Londres y de París. No le sirven las huellas ni los instrumentos: le sirve conocer el corazón humano, porque sabe de qué es capaz un hombre y por qué. Cada caso trae una paradoja y un golpe de ingenio, y detrás, la fe sencilla de quien ha escuchado muchas confesiones.", "en": "Twelve stories in which a short, absent-minded priest, Father Brown, solves crimes that baffle the police of London and Paris. He needs no fingerprints or gadgets: he reads the human heart, because he knows what a man is capable of and why. Every case brings a paradox and a stroke of wit, and behind them the plain faith of someone who has heard a great many confessions."},
      porque: {"es": "Para quien disfruta de un buen misterio y quiere, además, que el detective tenga alma. Los relatos son breves, de ritmo ágil y con final sorprendente, así que sirven tanto para una tarde como para leer de a uno antes de dormir. Chesterton enseña a mirar con humildad lo que parece evidente.", "en": "For anyone who enjoys a good mystery and would like the detective to have a soul as well. The stories are short, brisk and end with a surprise, so they suit an afternoon or one a night before sleep. Chesterton teaches the reader to look with humility at what seems obvious."},
      imagen: {"src": "img/portadas/chesterton-the-innocence-of-father-brown.jpg", "credito": {"es": "John Atkinson Grimshaw, «Blackman Street, Londres», 1885", "en": "John Atkinson Grimshaw, «Blackman Street, London», 1885"}, "url": "https://commons.wikimedia.org/wiki/File:Grimshaw_John_Atkinson_Blackman_Street_London_1885_Oil_On_Canvas.jpg"},
      citas: [
        "The criminal is the creative artist; the detective only the critic",
        "Reason and justice grip the remotest and the loneliest star.",
        "Where does a wise man hide a leaf? In the forest. But what does he do if there is no forest?"
      ],
      archivos: {"epub": "libros/chesterton-the-innocence-of-father-brown.epub", "pdf": "libros/chesterton-the-innocence-of-father-brown.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 204 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/204"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-candor-del-padre-brown"},
      parecidos: ["chesterton-the-wisdom-of-father-brown", "chesterton-the-man-who-was-thursday", "ortodoxia"]
    },
    {
      id: "chesterton-the-man-who-was-thursday",
      titulo: "The Man Who Was Thursday: A Nightmare",
      autor: "G. K. Chesterton",
      anio: "1908",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Gabriel Syme, poeta y policía, se infiltra en el consejo secreto de los anarquistas de Europa, cuyos siete miembros llevan por nombre los días de la semana. Lo que empieza como una novela de espías se vuelve una persecución cada vez más extraña, hasta que el presidente, Domingo, y el sentido de todo el enredo salen a la luz. Es una pesadilla que acaba siendo una parábola sobre el orden, el mal y el sufrimiento.", "en": "Gabriel Syme, poet and policeman, infiltrates the secret council of the anarchists of Europe, whose seven members are named after the days of the week. What begins as a spy novel becomes an ever stranger chase, until the president, Sunday, and the meaning of the whole tangle come to light. It is a nightmare that turns out to be a parable about order, evil and suffering."},
      porque: {"es": "Para el lector que busca una aventura vertiginosa con verdadera hondura, y a quien no le importa que el libro lo desconcierte antes de explicarse. Conviene leerlo sin saber el final. Chesterton convierte el vértigo de la duda moderna en una invitación a la gratitud y al valor.", "en": "For the reader who wants a dizzying adventure with real depth, and who does not mind being baffled before the book explains itself. It is best read without knowing the ending. Chesterton turns the vertigo of modern doubt into an invitation to gratitude and courage."},
      imagen: {"src": "img/portadas/chesterton-the-man-who-was-thursday.jpg", "credito": {"es": "James McNeill Whistler, «Nocturno en negro y oro: el cohete que cae», h. 1875", "en": "James McNeill Whistler, «Nocturne in Black and Gold: The Falling Rocket», c. 1875"}, "url": "https://commons.wikimedia.org/wiki/File:Whistler-Nocturne_in_black_and_gold.jpg"},
      citas: [
        "Chaos is dull; because in chaos the train might indeed go anywhere, to Baker Street or to Bagdad. But man is a magician, and his whole magic is in this, that he does say Victoria, and lo! it is Victoria.",
        "Our digestions, for instance, going sacredly and silently right, that is the foundation of all poetry.",
        "His respectability was spontaneous and sudden, a rebellion against rebellion.",
        "“Can ye drink of the cup that I drink of?”"
      ],
      archivos: {"epub": "libros/chesterton-the-man-who-was-thursday.epub", "pdf": "libros/chesterton-the-man-who-was-thursday.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 1695 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/1695"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-hombre-que-fue-jueves"},
      parecidos: ["chesterton-the-ball-and-the-cross", "chesterton-the-napoleon-of-notting-hill", "ortodoxia"]
    },
    {
      id: "chesterton-the-napoleon-of-notting-hill",
      titulo: "The Napoleon of Notting Hill",
      autor: "G. K. Chesterton",
      anio: "1904",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "En un Londres futuro y aburrido, un funcionario bromista es elegido rey por azar y, para divertirse, reparte a cada barrio un estandarte y una alabarda medievales. Solo un joven, Adam Wayne, se toma la broma en serio y defiende su calle como si fuera una patria. Una fantasía cómica sobre el patriotismo, el humor y la importancia de amar lo pequeño.", "en": "In a dull future London, a joking civil servant is chosen king by chance and, for fun, gives every borough a medieval banner and halberd. Only one young man, Adam Wayne, takes the joke seriously and defends his street as if it were a homeland. It is a comic fantasy about patriotism, humour and the importance of loving what is small."},
      porque: {"es": "Para el lector que quiere reír y pensar a la vez, y para quien tiene cariño por su barrio, su ciudad o su pueblo. Es una de las obras más ligeras de Chesterton y también una de las más imaginativas. Deja ganas de mirar la propia calle con ojos nuevos.", "en": "For the reader who wants to laugh and think at once, and for anyone fond of their neighbourhood, city or village. It is one of Chesterton's lightest works and also one of his most imaginative. It leaves you wanting to look at your own street with new eyes."},
      imagen: {"src": "img/portadas/chesterton-the-napoleon-of-notting-hill.jpg", "credito": {"es": "Edmund Blair Leighton, «¡Que Dios te acompañe!», 1900", "en": "Edmund Blair Leighton, «God Speed!», 1900"}, "url": "https://commons.wikimedia.org/wiki/File:Leighton-God_Speed!.jpg"},
      citas: [
        "Humour, my friends, is the one sanctity remaining to mankind. It is the one thing you are thoroughly afraid of.",
        "But whatever is touched with it is never again wholly common; whatever is touched with it takes a magic from outside the world.",
        "the patriot never under any circumstances boasts of the largeness of his country, but always, and of necessity, boasts of the smallness of it."
      ],
      archivos: {"epub": "libros/chesterton-the-napoleon-of-notting-hill.epub", "pdf": "libros/chesterton-the-napoleon-of-notting-hill.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 20058 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/20058"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-napoleon-de-notting-hill"},
      parecidos: ["chesterton-the-man-who-was-thursday", "chesterton-the-wisdom-of-father-brown", "ortodoxia"]
    },
    {
      id: "chesterton-whats-wrong-with-the-world",
      titulo: "What's Wrong with the World",
      autor: "G. K. Chesterton",
      anio: "1910",
      idioma: "en",
      categoria: "ensayo",
      recomendado: false,
      resumen: {"es": "Chesterton pasa revista a los males sociales de comienzos del siglo XX (la pobreza, la educación, el lugar de la mujer, el hogar) y propone que el remedio no es una ingeniería nueva sino devolver a la gente común la propiedad, la familia y la libertad de su casa. Entre bromas y paradojas defiende al ciudadano corriente frente a los reformadores y a los grandes intereses.", "en": "Chesterton surveys the social ills of the early twentieth century (poverty, education, the place of women, the home) and proposes that the remedy is not some new engineering but giving ordinary people back property, family and the freedom of their own house. Through jokes and paradox he defends the common citizen against reformers and big interests alike."},
      porque: {"es": "Para el lector que se pregunta qué falla en la sociedad y desconfía tanto de las soluciones de moda como del simple pesimismo. Sirve a quien se interesa por la familia, la educación o la propiedad, y quiere ver una defensa de la vida corriente hecha con ingenio. Es un libro de ideas, pero se lee con gusto por su humor.", "en": "For the reader who wonders what is going wrong in society and distrusts both fashionable solutions and plain pessimism. It suits those interested in family, education or property who want to see the ordinary life defended with wit. It is a book of ideas, yet it reads with pleasure because of its humour."},
      imagen: {"src": "img/portadas/chesterton-whats-wrong-with-the-world.jpg", "credito": {"es": "Ford Madox Brown, «El trabajo», 1852-1865", "en": "Ford Madox Brown, «Work», 1852-1865"}, "url": "https://commons.wikimedia.org/wiki/File:Ford_Madox_Brown_-_Work_-_Google_Art_Project.jpg"},
      citas: [
        "The Christian ideal has not been tried and found wanting. It has been found difficult; and left untried.",
        "to the moderately poor the home is the only place of liberty. Nay, it is the only place of anarchy.",
        "Coercion is a kind of encouragement; and anarchy (or what some call liberty) is essentially oppressive, because it is essentially discouraging."
      ],
      archivos: {"epub": "libros/chesterton-whats-wrong-with-the-world.epub", "pdf": "libros/chesterton-whats-wrong-with-the-world.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 1717 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/1717"},
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/lo-que-esta-mal-en-el-mundo"},
      parecidos: ["ortodoxia", "chesterton-heretics", "chesterton-the-everlasting-man"],
      versiones: {
        es: {"titulo": "Lo que está mal en el mundo", "autor": "G. K. Chesterton", "anio": "1910", "resumen": {"es": "Chesterton sostiene que el error de la sociología moderna es describir la enfermedad social sin saber qué sería la salud: lo que está mal es que no preguntamos qué está bien. Toma como piedra de toque el hogar, la casa propia de una familia libre, y examina desde ahí el imperialismo, el feminismo de su tiempo y la educación. Denuncia que ricos y reformadores, conservadores y socialistas, coinciden en dejar sin hogar al hombre común, y termina proponiendo repartir la propiedad para salvar la familia.", "en": "Chesterton argues that the mistake of modern sociology is to describe the social disease without knowing what health would be: what is wrong is that we do not ask what is right. He takes the home, the family's own house, as his touchstone, and from there examines imperialism, the feminism of his day and education. He charges that the rich and the reformers, Conservatives and Socialists alike, agree in leaving the common man homeless, and ends by proposing to distribute property in order to save the family."}, "porque": {"es": "Para quien sospecha que muchas reformas sociales tratan a la persona como una pieza que hay que ajustar al sistema, y no al revés. Chesterton defiende con humor y paradojas la familia, la casa propia y el sentido común de la gente sencilla, y obliga a preguntarse primero qué es bueno para el hombre. Algunas de sus opiniones sobre la mujer son de su época, pero la pregunta de fondo sigue siendo actual.", "en": "For readers who suspect that many social reforms treat the person as a part to be fitted to the system, rather than the other way round. With humour and paradox Chesterton defends the family, the home of one's own and the common sense of ordinary people, and forces us to ask first what is good for man. Some of his views on women belong to his time, but the underlying question is still current."}, "citas": ["Lo que está mal es que no preguntamos qué está bien.", "El ideal cristiano no ha sido probado y hallado deficiente. Ha sido hallado difícil, y se ha dejado sin probar.", "para el moderadamente pobre, el hogar es el único lugar de libertad. Más aún: es el único lugar de anarquía.", "La coacción es una especie de aliento; y la anarquía (o lo que algunos llaman libertad) es esencialmente opresiva, porque es esencialmente desalentadora.", "si vale la pena hacer una cosa, vale la pena hacerla mal."], "fuente": {"texto": "Traducción de Proyecto Fénix desde What's Wrong with the World (1910), Project Gutenberg, libro n.º 1717 (dominio público)", "url": "https://www.gutenberg.org/ebooks/1717"}, "imagen": {"src": "img/portadas/chesterton-whats-wrong-with-the-world-es.jpg", "credito": {"es": "Ford Madox Brown, «El trabajo», 1852-1865", "en": "Ford Madox Brown, «Work», 1852-1865"}, "url": "https://commons.wikimedia.org/wiki/File:Ford_Madox_Brown_-_Work_-_Google_Art_Project.jpg"}, "archivos": {"epub": "libros/chesterton-whats-wrong-with-the-world-es.epub", "pdf": "libros/chesterton-whats-wrong-with-the-world-es.pdf"}, "editorial": {"es": "Traducción nueva de Proyecto Fénix, hecha directamente del inglés de What's Wrong with the World (1910), completa, con la dedicatoria, las cinco partes y las tres notas del autor; preparada con ayuda de inteligencia artificial y revisada contra el original, con nota de la edición.", "en": "A new Proyecto Fénix translation, made directly from the English of What's Wrong with the World (1910), complete, with the dedication, the five parts and the author's three notes; prepared with the help of artificial intelligence and checked against the original, with an edition note."}}
      }
    },
    {
      id: "thoreau-walden",
      titulo: "Walden",
      autor: "Henry David Thoreau",
      anio: "1854",
      idioma: "en",
      categoria: "ensayo",
      recomendado: false,
      resumen: {"es": "Durante dos años, desde 1845, Thoreau vivió solo en una cabaña que se construyó junto al estanque de Walden, cerca de Concord, en Massachusetts. El libro condensa esa experiencia en un año de estaciones: cuánto cuesta de verdad el sustento, qué se puede dejar de lado, qué enseñan los animales, el lago y el bosque a quien se queda quieto a mirarlos. Esta edición incluye además el ensayo Civil Disobedience, sobre la conciencia frente al Estado.", "en": "For two years, beginning in 1845, Thoreau lived alone in a cabin he built beside Walden Pond, near Concord, Massachusetts. The book condenses that experience into a single cycle of seasons: what a livelihood really costs, what can be done without, and what the animals, the lake and the woods teach whoever stays still to watch them. This edition also includes the essay Civil Disobedience, on conscience in the face of the State."},
      porque: {"es": "Para quien siente que vive de prisa y quiere preguntarse qué es de verdad necesario. Es un libro repleto de observaciones sencillas y verdades fundamentales: a ratos introspectivo y profundo, a ratos tedioso y lento, como un paseo largo. Une un pensamiento inteligente con una fascinación casi infantil por la belleza del mundo natural. Léelo sin apuro y con lápiz, y cuenta con que no todo lo que dice el autor es para imitarlo al pie de la letra.", "en": "For anyone who feels they live in a hurry and wants to ask what is truly necessary. It is a book full of simple observations and basic truths: at times introspective and deep, at times tedious and slow, like a long walk. It joins clever thinking with an almost childlike fascination with the beauty of the natural world. Read it without haste and with a pencil, and bear in mind that not everything the author says is meant to be copied to the letter."},
      imagen: {"src": "img/portadas/thoreau-walden.jpg", "credito": {"es": "Samuel Lancaster Gerry, «El estanque de May, Roxbury, Massachusetts», 1858", "en": "Samuel Lancaster Gerry, «May's Pond, Roxbury, Massachusetts», 1858"}, "url": "https://commons.wikimedia.org/wiki/File:1858_MaysPond_RoxburyMA_bySLGerry_MFABoston.jpeg"},
      citas: [
        "The mass of men lead lives of quiet desperation.",
        "I went to the woods because I wished to live deliberately, to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived.",
        "Simplify, simplify.",
        "If a man does not keep pace with his companions, perhaps it is because he hears a different drummer.",
        "Time is but the stream I go a-fishing in."
      ],
      archivos: {"epub": "libros/thoreau-walden.epub", "pdf": "libros/thoreau-walden.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 205 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/205"},
      delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/walden"},
      parecidos: ["imitacion-de-cristo", "chesterton-st-francis-of-assisi", "chesterton-whats-wrong-with-the-world"],
      versiones: {
        es: {"titulo": "Walden", "autor": "Henry David Thoreau", "anio": "1854", "resumen": {"es": "Durante dos años, desde 1845, Thoreau vivió solo en una cabaña que construyó con sus manos junto al estanque de Walden, cerca de Concord, en Massachusetts. El libro condensa esa experiencia en un año de estaciones: cuánto cuesta de verdad el sustento, qué se puede dejar de lado, qué enseñan el lago, los animales y el bosque a quien se queda quieto a mirarlos. Esta edición reúne los dieciocho capítulos de Walden.", "en": "For two years, beginning in 1845, Thoreau lived alone in a cabin he built with his own hands beside Walden Pond, near Concord, Massachusetts. The book condenses that experience into a single year of seasons: what a living really costs, what can be done without, and what the pond, the animals and the woods teach those who stay still to watch them. This edition gathers the eighteen chapters of Walden."}, "porque": {"es": "Para ti, si sientes que vives de prisa y quieres preguntarte qué es de verdad necesario. Es un libro de observaciones sencillas y verdades de fondo: a ratos hondo, a ratos lento, como un paseo largo. Léelo sin apuro y con lápiz, y ten presente que no todo lo que dice el autor es para imitarlo al pie de la letra.", "en": "For you, if you feel you live in a hurry and want to ask what is truly necessary. It is a book of simple observations and deep truths: at times profound, at times slow, like a long walk. Read it without haste and with a pencil, and keep in mind that not everything the author says is meant to be imitated to the letter."}, "citas": ["La masa de los hombres lleva vidas de callada desesperación.", "Me fui al bosque porque quería vivir deliberadamente, enfrentar solo los hechos esenciales de la vida, y ver si no podía aprender lo que ella tenía que enseñar, y no descubrir, al llegar la hora de morir, que no había vivido.", "Si un hombre no lleva el paso de sus compañeros, tal vez es porque oye a un tambor distinto.", "El tiempo no es sino el arroyo en que voy a pescar."], "fuente": {"texto": "Traducción de Proyecto Fénix desde Walden; or, Life in the Woods (1854), Project Gutenberg, libro n.º 205 (dominio público)", "url": "https://www.gutenberg.org/ebooks/205"}, "imagen": {"src": "img/portadas/thoreau-walden-es.jpg", "credito": {"es": "George Inness, «El estanque del molino», 1889, Art Institute of Chicago", "en": "George Inness, «The Mill Pond», 1889, Art Institute of Chicago"}, "url": "https://commons.wikimedia.org/wiki/File:George_Inness_-_The_Mill_Pond_-_1911.30_-_Art_Institute_of_Chicago.jpg"}, "archivos": {"epub": "libros/thoreau-walden-es.epub", "pdf": "libros/thoreau-walden-es.pdf"}, "editorial": {"es": "Traducción nueva de Proyecto Fénix, hecha directamente del inglés de Walden; or, Life in the Woods (1854), con los dieciocho capítulos y notas de la edición sobre las citas y alusiones del autor; preparada con ayuda de inteligencia artificial y revisada contra el original, con nota de la edición.", "en": "A new Proyecto Fénix translation, made directly from the English of Walden; or, Life in the Woods (1854), with all eighteen chapters and edition notes on the author's quotations and allusions; prepared with the help of artificial intelligence and checked against the original, with an edition note."}}
      }
    },
    {
      id: "austen-pride-and-prejudice",
      titulo: "Pride and Prejudice",
      autor: "Jane Austen",
      anio: "1813",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Elizabeth Bennet, viva e independiente, y el reservado señor Darcy empiezan mal: él la desdeña y ella se forma de él un juicio rápido. Entre bailes, cartas y visitas en la campiña inglesa, ambos tendrán que reconocer sus errores. La novela más querida de Jane Austen, con una ironía finísima y una familia inolvidable.", "en": "Lively, independent Elizabeth Bennet and the reserved Mr. Darcy get off to a bad start: he slights her, and she quickly makes up her mind about him. Through balls, letters and visits in the English countryside, each has to admit being wrong. Jane Austen's best-loved novel, with a fine irony and an unforgettable family."},
      porque: {"es": "Para quien quiere una historia de amor que se gana despacio, con inteligencia y sin escenas turbias. Enseña, riéndose, lo caro que cuesta juzgar a las personas por las apariencias, y lo bueno que es corregirse a tiempo. Se lee en una tarde de descanso y se vuelve a leer años después.", "en": "For anyone who wants a love story that is earned slowly, with wit and nothing unseemly. It teaches, with a smile, how costly it is to judge people by appearances, and how good it is to correct yourself in time. It reads in a restful afternoon and rewards a second reading years later."},
      imagen: {"src": "img/portadas/austen-pride-and-prejudice.jpg", "credito": {"es": "Thomas Lawrence, «Sarah Barrett Moulton: Pinkie», 1794", "en": "Thomas Lawrence, «Sarah Barrett Moulton: Pinkie», 1794"}, "url": "https://commons.wikimedia.org/wiki/File:Thomas_Lawrence_-_Sarah_Barrett_Moulton,_Pinkie.jpg"},
      citas: [
        "It is a truth universally acknowledged, that a single man in possession of a good fortune must be in want of a wife.",
        "I could easily forgive his pride, if he had not mortified mine.",
        "Till this moment, I never knew myself.",
        "There is a stubbornness about me that never can bear to be frightened at the will of others.",
        "I declare, after all, there is no enjoyment like reading!"
      ],
      archivos: {"epub": "libros/austen-pride-and-prejudice.epub", "pdf": "libros/austen-pride-and-prejudice.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 1342 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/1342"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/orgullo-y-prejuicio"},
      parecidos: ["austen-sense-and-sensibility", "austen-emma", "austen-persuasion"],
      versiones: {
        es: {"titulo": "Orgullo y prejuicio", "autor": "Jane Austen (trad. José Jordán de Urríes y Azara)", "anio": "1813", "resumen": {"es": "La llegada del rico y amable señor Bingley a Netherfield revoluciona a la familia Bennet, que tiene cinco hijas por casar y una madre empeñada en conseguirlo. Elizabeth, la segunda, viva e ingeniosa, se forma un juicio rápido y adverso del orgulloso señor Darcy, amigo de Bingley, y presta oído a las quejas del encantador Wickham. Una carta inesperada la obliga a revisar todo lo que creía saber. Entre bailes, visitas y cartas, los dos protagonistas aprenden a corregir su orgullo y sus prejuicios.", "en": "The arrival of the rich and amiable Mr. Bingley at Netherfield turns the Bennet household upside down: there are five daughters to marry and a mother set on doing it. Elizabeth, the second, lively and witty, quickly forms a poor opinion of proud Mr. Darcy, Bingley's friend, and listens to the grievances of the charming Wickham. An unexpected letter forces her to rethink everything she believed she knew. Through balls, visits and letters, both learn to correct their pride and their prejudices."}, "citas": ["Es verdad universalmente admitida que un soltero poseedor de buena fortuna tiene que necesitar una mujer.", "con facilidad perdonaría su orgullo si no hubiera mortificado el mío", "Pero la vanidad, no el amor, ha sido mi locura.", "Hasta este momento no me he conocido", "Declaro que no hay placer como la lectura."], "fuente": {"texto": "Traducción de José Jordán de Urríes y Azara, Madrid, Calpe, 1924 (Colección Universal, n.os 958 a 963), transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Índice:Orgullo_y_prejuicio_-_Tomo_I_(1924).pdf"}, "imagen": {"src": "img/portadas/austen-pride-and-prejudice-es.jpg", "credito": {"es": "Rprof, «Chatsworth House», fotografía, 2013", "en": "Rprof, «Chatsworth House», photograph, 2013"}, "aviso": {"es": "CC BY-SA 3.0, Wikimedia Commons", "en": "CC BY-SA 3.0, Wikimedia Commons"}, "url": "https://commons.wikimedia.org/wiki/File:Chatsworth_house.jpg"}, "archivos": {"epub": "libros/austen-pride-and-prejudice-es.epub", "pdf": "libros/austen-pride-and-prejudice-es.pdf"}, "editorial": {"es": "Edición digital de Proyecto Fénix sobre la traducción de José Jordán de Urríes y Azara (Calpe, 1924), con el lenguaje puesto al día, erratas corregidas contra el inglés, los nombres como en el original y diálogos entre comillas. Edición al cuidado de Juan Ignacio Alcalde G.", "en": "Proyecto Fénix digital edition of José Jordán de Urríes y Azara's Spanish translation (Calpe, 1924), with its language brought up to date, errors corrected against the English, the original character names and dialogue set in quotation marks. Edited by Juan Ignacio Alcalde G."}}
      }
    },
    {
      id: "chesterton-the-wisdom-of-father-brown",
      titulo: "The Wisdom of Father Brown",
      autor: "G. K. Chesterton",
      anio: "1914",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Segunda colección de casos del padre Brown: una banda de ladrones en los Alpes italianos, un duelo que nunca se celebra, un asesino que no existe, una antigua maldición de familia. Con su paraguas y su cara de no enterarse de nada, el pequeño sacerdote desmonta cada enigma desde dentro, mostrando que el mal rara vez es tan misterioso como parece y que la razón sana descubre lo que la ciencia pomposa no ve.", "en": "A second collection of Father Brown cases: a gang of thieves in the Italian Alps, a duel that never takes place, a murderer who does not exist, an old family curse. With his umbrella and his air of understanding nothing, the little priest takes each riddle apart from the inside, showing that evil is rarely as mysterious as it looks and that sound reason finds what pompous science misses."},
      porque: {"es": "Para quien ya conoce al padre Brown y quiere más, y para quien empieza por aquí sin perder nada, porque cada relato se lee solo. Hay humor, ironía contra los expertos sin sentido común y una compasión muy poco frecuente en la novela policial. Se disfruta a cualquier edad.", "en": "For readers who already know Father Brown and want more, and for newcomers who lose nothing by starting here, since every story stands alone. There is humour, irony at the expense of experts without common sense, and a compassion rare in detective fiction. It can be enjoyed at any age."},
      imagen: {"src": "img/portadas/chesterton-the-wisdom-of-father-brown.jpg", "credito": {"es": "Léon Cogniet, «La mujer del bandido italiano», h. 1825", "en": "Léon Cogniet, «The Italian Brigand's Wife», c. 1825"}, "url": "https://commons.wikimedia.org/wiki/File:Leon_coignet_The_Italian_Brigand_s_Wife.jpg"},
      citas: [
        "“One is never thinking of the real sorrow,” said the strange priest. “One can only be kind when it comes.”",
        "Even in a minute instance, it is best to look first to the main tendencies of Nature. A particular flower may not be dead in early winter, but the flowers are dying; a particular pebble may never be wetted with the tide, but the tide is coming in.",
        "If God Almighty held the truncheon of the lists, if St Michael blew the trumpet for the swords to cross--even then, if one of them stood ready, the other would not come."
      ],
      archivos: {"epub": "libros/chesterton-the-wisdom-of-father-brown.epub", "pdf": "libros/chesterton-the-wisdom-of-father-brown.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 223 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/223"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-sabiduria-del-padre-brown"},
      parecidos: ["chesterton-the-innocence-of-father-brown", "chesterton-the-napoleon-of-notting-hill", "ortodoxia"],
      versiones: {
        es: {"titulo": "La sabiduría del padre Brown", "autor": "G. K. Chesterton (trad. Alfonso Nadal)", "anio": "1914", "resumen": {"es": "Doce relatos reúnen los nuevos casos del padre Brown, que suele investigar en compañía de su amigo Flambeau. Sus pesquisas van de una desaparición en la costa inglesa a un encuentro con bandidos en Italia y un crimen entre los bastidores de un teatro. El sacerdote pone a prueba las explicaciones que todos dan por seguras y presta atención a los motivos que los demás pasan por alto.", "en": "Twelve stories follow Father Brown's new cases, often in the company of his friend Flambeau. His investigations range from a disappearance on the English coast to an encounter with brigands in Italy and a crime backstage at a theatre. The priest tests the explanations everyone takes for granted and pays attention to motives others overlook."}, "porque": {"es": "Para quien disfruta de un misterio que se puede leer de una sentada y que invita a volver sobre sus primeras páginas. El humor de Chesterton y la compasión de su detective dan a los desenlaces un interés que va más allá de descubrir al culpable.", "en": "For readers who enjoy a mystery they can finish in one sitting and that makes them want to turn back to its opening pages. Chesterton's humour and his detective's compassion give the endings an appeal that goes beyond finding the culprit."}, "citas": ["Es posible que una flor no muera en invierno; pero las flores mueren. Una guija quizá no se humedezca con la marea; pero la marea se produce.", "«Nunca piensa uno en la verdadera aflicción», dijo el extraño cura. «Solo puede ser uno amable cuando llega».", "Quisiera saber… quisiera saber si un hombre es menos traidor cuando lo es dos veces"], "fuente": {"texto": "Traducción de Alfonso Nadal, edición de José Janés, Barcelona, 1956. Facsímil de la Biblioteca Digital Hispánica (dominio público en Chile).", "url": "https://commons.wikimedia.org/wiki/File:La_sabidur%C3%ADa_del_Padre_Brown_-_bdh0000289443.pdf"}, "externos": [{"formato": "pdf", "texto": "Facsímil de la Biblioteca Nacional de España (trad. Alfonso Nadal)", "url": "https://upload.wikimedia.org/wikipedia/commons/b/ba/La_sabidur%C3%ADa_del_Padre_Brown_-_bdh0000289443.pdf"}], "imagen": {"src": "img/portadas/chesterton-the-wisdom-of-father-brown-es.jpg", "credito": {"es": "Léon Cogniet, «La mujer del bandido italiano», h. 1825", "en": "Léon Cogniet, «The Italian Brigand's Wife», c. 1825"}, "url": "https://commons.wikimedia.org/wiki/File:Leon_coignet_The_Italian_Brigand_s_Wife.jpg"}}
      }
    },
    {
      id: "saint-exupery-el-principito",
      titulo: "El principito",
      autor: "Antoine de Saint-Exupéry",
      anio: "1943",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {
        es: "Un aviador cae con su avión en el desierto del Sahara, a mil millas de cualquier lugar habitado, y al amanecer lo despierta un niño que le pide que le dibuje un cordero. Es un pequeño príncipe que viene de un asteroide apenas más grande que una casa, donde dejó una rosa orgullosa a la que no supo querer. Mientras el aviador intenta reparar el motor, el principito le cuenta su viaje por otros planetas, habitados por un rey sin súbditos, un vanidoso, un bebedor, un hombre de negocios, un farolero y un geógrafo, y su llegada a la Tierra, donde un zorro le enseña qué significa domesticar y por qué su rosa es única. Escrito e ilustrado por el autor en Nueva York, durante la guerra.",
        en: "An airman crashes his plane in the Sahara, a thousand miles from any inhabited place, and at dawn he is woken by a child who asks him to draw a sheep. He is a little prince from an asteroid barely bigger than a house, where he left a proud rose he did not know how to love. While the airman tries to repair his engine, the little prince tells him of his journey through other planets, inhabited by a king with no subjects, a conceited man, a drunkard, a businessman, a lamplighter and a geographer, and of his arrival on Earth, where a fox teaches him what it means to tame and why his rose is unique. Written and illustrated by the author in New York, during the war."
      },
      porque: {"es":"Se lee en una tarde y sirve a cualquier edad: al niño le cuenta una aventura y al adulto le recuerda lo que olvidó al crecer. Es una buena puerta para hablar en familia o con amigos de la amistad, la fidelidad y el tiempo que se le da a quien se quiere. Conviene releerlo cada tantos años, porque cada vez dice algo distinto.","en":"It can be read in an afternoon and suits any age: it tells the child an adventure and reminds the adult of what was forgotten on growing up. It is a good way into a family or friendly conversation about friendship, faithfulness and the time we give to those we love. It is worth rereading every few years, because it says something different each time."},
      imagen: { src: "img/portadas/saint-exupery-el-principito.jpg", credito: { es: "Antoine de Saint-Exupéry, el principito en el asteroide B 612, dibujo de «Le Petit Prince», 1943", en: "Antoine de Saint-Exupéry, the little prince on asteroid B 612, drawing from «Le Petit Prince», 1943" }, url: "https://archive.org/details/SaintExupryAntoineDeLePetitPrinceGallimard1984" },
      citas: [
        "Todas las personas mayores fueron primero niños. (Pero pocas lo recuerdan).",
        "Solo se ve bien con el corazón. Lo esencial es invisible a los ojos.",
        "Es el tiempo que perdiste por tu rosa lo que hace a tu rosa tan importante.",
        "Te vuelves responsable para siempre de lo que has domesticado.",
        "Lo que embellece el desierto es que esconde un pozo en alguna parte..."
      ],
      editorial: { es: "Traducción nueva de Proyecto Fénix, directa del francés de 1943, con los 47 dibujos del autor y una nota de la edición.", en: "New Proyecto Fénix translation, straight from the 1943 French, with the author's 47 drawings and an edition note." },
      archivos: { epub: "libros/saint-exupery-el-principito.epub", pdf: "libros/saint-exupery-el-principito.pdf" },
      fuente: { texto: "Le Petit Prince, Nueva York, 1943 (dominio público en Chile desde 2015); traducción de Proyecto Fénix, CC BY-NC-SA 4.0", url: "https://openlibrary.org/works/OL10263W" },
      delibris: { valor: 6, genero: "Literatura", url: "https://www.delibris.org/es/el-principito" },
      parecidos: ["dickens-el-cantico-de-navidad", "flaubert-un-corazon-sencillo", "irving-cuentos-de-la-alhambra"]
    },
    {
      id: "unamuno-niebla",
      titulo: "Niebla",
      autor: "Miguel de Unamuno",
      anio: "1914",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Augusto Pérez, un joven rico y ocioso que vive sin rumbo tras la muerte de su madre, se enamora de pronto de Eugenia, una pianista que no lo quiere. Mientras la corteja, conversa con su perro Orfeo y con su amigo Víctor sobre el amor, la vida y la existencia, y su enamoramiento le hace sentir por primera vez que existe. Cuando el desengaño lo lleva a pensar en el suicidio, va a consultar al propio Unamuno, que le revela que no es más que un personaje de su novela. Unamuno la llamó «nivola» para marcar su distancia con la novela tradicional.", "en": "Augusto Pérez, a rich and idle young man drifting through life after his mother's death, suddenly falls in love with Eugenia, a piano teacher who does not love him. While courting her, he talks with his dog Orfeo and his friend Víctor about love, life and existence, and his infatuation makes him feel for the first time that he exists. When disappointment leads him to think of suicide, he goes to consult Unamuno himself, who reveals that he is only a character in his novel. Unamuno called it a «nivola» to set it apart from the traditional novel."},
      porque: {"es": "Para lectores que disfrutan de las preguntas grandes: quién soy, si mi vida tiene sentido, qué lugar ocupa Dios. Es una de las cumbres de la novela española del siglo XX, con mucho humor y un final que no se olvida. Conviene leerla con algo de madurez, porque toca la tentación del suicidio y las dudas de fe de su autor.", "en": "For readers who enjoy the big questions: who am I, does my life have meaning, where does God fit in. It is one of the peaks of the twentieth-century Spanish novel, full of humour and with an unforgettable ending. It is best read with some maturity, since it deals with the temptation of suicide and its author's doubts about faith."},
      imagen: {"src": "img/portadas/unamuno-niebla.jpg", "credito": {"es": "Caspar David Friedrich, «El caminante sobre el mar de nubes», 1818", "en": "Caspar David Friedrich, «Wanderer above the Sea of Fog», 1818"}, "url": "https://commons.wikimedia.org/wiki/File:Caspar_David_Friedrich_-_Wanderer_above_the_sea_of_fog.jpg"},
      citas: [
        "Y la vida es esto, la niebla. La vida es una nebulosa.",
        "Gracias al amor siento al alma de bulto, la toco.",
        "El amor es un éxtasis; nos saca de nosotros mismos",
        "¿No es acaso todo esto un sueño de Dios o de quien sea, que se desvanecerá en cuanto Él despierte"
      ],
      archivos: {"epub": "libros/unamuno-niebla.epub", "pdf": "libros/unamuno-niebla.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 49836 (dominio público), sobre la primera edición: Madrid, Renacimiento, 1914", "url": "https://www.gutenberg.org/ebooks/49836"},
      delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/niebla"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["pardo-bazan-la-sirena-negra", "pardo-bazan-la-quimera", "cervantes-don-quijote"]
    },
    {
      id: "salgari-los-piratas-de-la-malasia",
      titulo: "Los piratas de la Malasia",
      autor: "Emilio Salgari (trad. R. Blanco Belmonte)",
      anio: "1896",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "El indio Kammamuri naufraga en los mares de la Malasia llevando consigo a Ada, la prometida de su amo Tremal-Naik, que perdió la razón en manos de los thugs. Los recogen los piratas de Mompracem, y Sandokan descubre que Ada es prima de su difunta esposa. Para devolverle a su prometido, condenado a la deportación por el rajá James Brooke, Sandokan y su inseparable Yáñez se internan en Sarawack con disfraces, narcóticos y astucias. Entre prisiones, un barco de forzados amotinado y una batalla final, el Tigre de la Malasia se enfrenta al temible «exterminador de los piratas».", "en": "The Indian Kammamuri is shipwrecked in the seas of Malaysia together with Ada, the fiancée of his master Tremal-Naik, who lost her reason in the hands of the Thugs. They are rescued by the pirates of Mompracem, and Sandokan discovers that Ada is a cousin of his late wife. To give her back her fiancé, sentenced to deportation by Rajah James Brooke, Sandokan and his inseparable Yáñez slip into Sarawak with disguises, narcotics and cunning. Through prisons, a mutiny on a convict ship and a final battle, the Tiger of Malaysia faces the fearsome «exterminator of pirates»."},
      porque: {"es": "Para lectores jóvenes y adultos que buscan aventura sin respiro: islas, selvas, abordajes y fugas imposibles. Debajo de la acción hay una lealtad a toda prueba entre amigos y un héroe que perdona a su enemigo vencido. Es la segunda novela de Sandokán, y se entiende bien aunque no se haya leído la primera.", "en": "For young and adult readers who want breathless adventure: islands, jungles, boardings and impossible escapes. Beneath the action lies an unshakable loyalty between friends and a hero who spares his defeated enemy. It is the second Sandokan novel, and it reads well even without the first."},
      imagen: {"src": "img/portadas/salgari-los-piratas-de-la-malasia.jpg", "credito": {"es": "Giuseppe Garuti (Pipein Gamba), ilustración de «I pirati della Malesia», 1902", "en": "Giuseppe Garuti (Pipein Gamba), illustration for «I pirati della Malesia», 1902"}, "url": "https://commons.wikimedia.org/wiki/File:Salgari,_I_pirati_della_Malesia,_illustrazione_(p._241),_1902_-_MuFant.jpg"},
      citas: [
        "No eres un prisionero, James Brooke: eres libre",
        "Me robaste a mi sobrina, pero me devuelves a una mujer tan amada por mí como la otra. Te perdono, ¡abrázame, sobrino, abrázame!...",
        "James Brooke, algún día volveremos a vernos; mi corazón no me engaña",
        "Los tigres de Mompracem no temen a los sabuesos del rajá"
      ],
      archivos: {"epub": "libros/salgari-los-piratas-de-la-malasia.epub", "pdf": "libros/salgari-los-piratas-de-la-malasia.pdf"},
      fuente: {"texto": "Versión española de R. Blanco Belmonte, Barcelona, Casa Editorial Maucci, c. 1910; escaneo de la Biblioteca Nacional de España en Wikimedia Commons (dominio público)", "url": "https://commons.wikimedia.org/wiki/File:Los_piratas_de_la_Malasia_-_bdh0000213076.pdf"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/los-piratas-de-malasia"},
      editorial: {"es": "Edición digital de Proyecto Fénix sobre la versión española de R. Blanco Belmonte (Maucci, c. 1910), con el texto establecido desde el escaneo, ortografía actualizada y diálogos entre comillas. Edición al cuidado de Juan Ignacio Alcalde G.", "en": "Proyecto Fénix digital edition of R. Blanco Belmonte's Spanish version (Maucci, c. 1910), with the text established from the scan, updated spelling and dialogue set in quotation marks. Edited by Juan Ignacio Alcalde G."},
      parecidos: ["salgari-el-rey-del-mar", "stevenson-isla-del-tesoro", "verne-la-vuelta-al-mundo-en-80-dias"]
    },
    {
      id: "ligorio-the-glories-of-mary",
      titulo: "The Glories of Mary",
      autor: "St. Alphonsus Liguori",
      anio: "1750",
      idioma: "en",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "La gran obra mariana de san Alfonso María de Ligorio, Doctor de la Iglesia, publicada por primera vez en 1750. La primera parte comenta la Salve Regina frase por frase: María como Reina de misericordia, nuestra Madre, nuestra vida y nuestra esperanza, abogada de los pecadores, y la dulzura de su nombre. La segunda reúne discursos sobre sus fiestas y sus dolores, y un estudio de sus virtudes. El libro termina con prácticas de devoción, ejemplos y oraciones para cada día de la semana. Esta edición reproduce la traducción inglesa anónima de Nueva York, 1852.", "en": "The great Marian work of Saint Alphonsus Liguori, Doctor of the Church, first published in 1750. The first part comments on the Salve Regina phrase by phrase: Mary as Queen of Mercy, our Mother, our life and our hope, advocate of sinners, and the sweetness of her name. The second gathers discourses on her feasts and her sorrows, and a study of her virtues. The book closes with devotional practices, examples and prayers for each day of the week. This edition reproduces the anonymous English translation printed in New York in 1852."},
      porque: {"es": "Para quien quiere entender a fondo la devoción a la Virgen en la tradición católica: san Alfonso comenta la Salve Regina palabra por palabra y apoya su comentario en la Escritura, los Padres de la Iglesia y los santos. Sirve para el mes de mayo, para preparar las fiestas marianas y como lectura pausada, una sección cada vez. Quien lo lee aprende a rezar la Salve con más atención y se lleva ejemplos y oraciones para volver a ellos.", "en": "For anyone who wants to understand devotion to the Virgin in the Catholic tradition in depth: Saint Alphonsus comments on the Salve Regina word by word and supports his commentary with Scripture, the Fathers of the Church and the saints. It suits the month of May, the preparation of Marian feasts, and slow reading, one section at a time. The reader learns to pray the Salve with more attention and takes away examples and prayers to return to."},
      imagen: {"src": "img/portadas/ligorio-the-glories-of-mary.jpg", "credito": {"es": "Bartolomé Esteban Murillo, «La Inmaculada Concepción de los Venerables», h. 1678", "en": "Bartolomé Esteban Murillo, «The Immaculate Conception of Los Venerables», c. 1678"}, "url": "https://commons.wikimedia.org/wiki/File:Murillo_-_Inmaculada_Concepci%C3%B3n_de_los_Venerables_o_de_Soult_(Museo_del_Prado,_1678).jpg"},
      citas: [
        "Oh, blessed is he who clings with love and confidence to those two anchors of salvation, Jesus and Mary!",
        "Oh, happy those who live under the protection of a mother so loving and so powerful!",
        "Hear, then, our mother who calls us, and says to us: “Whosoever is a little one, let him come to me.”"
      ],
      archivos: {"epub": "libros/ligorio-the-glories-of-mary.epub", "pdf": "libros/ligorio-the-glories-of-mary.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 72411: traducción inglesa anónima, 2.ª edición americana, Nueva York, Edward Dunigan and Brother, 1852 (dominio público); portada de Proyecto Fénix", "url": "https://www.gutenberg.org/ebooks/72411"},
      delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/las-glorias-de-maria"},
      parecidos: ["preparacion-para-la-muerte", "escriva-santo-rosario", "presencia-de-dios"]
    },
    {
      id: "benson-lord-of-the-world",
      titulo: "Lord of the World",
      autor: "Robert Hugh Benson",
      anio: "1907",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "A comienzos del siglo XXI, un humanitarismo sin Dios gobierna el mundo: la eutanasia es rutina, la Iglesia está acorralada y Europa, América y Oriente se encaminan a la guerra. Entonces aparece Julian Felsenburgh, un político norteamericano carismático que trae la paz universal y es aclamado como salvador y luego como dios. Frente a él, el joven sacerdote inglés Percy Franklin, cuyo rostro es idéntico al de Felsenburgh, sostiene la fe de una Iglesia cada vez más pequeña. Una novela de anticipación sobre el Anticristo y el fin de los tiempos.", "en": "Early in the twenty-first century a godless humanitarianism rules the world: euthanasia is routine, the Church is cornered, and Europe, America and the East are heading for war. Then Julian Felsenburgh appears, a charismatic American politician who brings universal peace and is hailed as saviour and then as god. Against him, the young English priest Percy Franklin, whose face is identical to Felsenburgh's, upholds the faith of an ever smaller Church. A novel of anticipation about the Antichrist and the end of time."},
      porque: {"es": "Para lectores adultos que quieren pensar el mundo de hoy con la fe: escrita en 1907, anticipa con asombrosa precisión la religión de la humanidad, la eutanasia y la soledad de los creyentes. Joseph Ratzinger la citó en 1992, antes de ser Benedicto XVI, y el papa Francisco la recomendó más de una vez. Su tono es grave y su final, apocalíptico, pero deja una esperanza firme.", "en": "For adult readers who want to think about today's world in the light of faith: written in 1907, it foresees with astonishing accuracy the religion of humanity, euthanasia and the loneliness of believers. Joseph Ratzinger cited it in 1992, before becoming Benedict XVI, and Pope Francis recommended it more than once. Its tone is grave and its ending apocalyptic, but it leaves a firm hope."},
      imagen: {"src": "img/portadas/benson-lord-of-the-world.jpg", "credito": {"es": "Alberto Durero, «Los cuatro jinetes del Apocalipsis», 1498", "en": "Albrecht Dürer, «The Four Horsemen», 1498"}, "url": "https://commons.wikimedia.org/wiki/File:Albrecht_D%C3%BCrer,_The_Four_Horsemen,_1498,_NGA_142352.jpg"},
      citas: [
        "I am perfectly aware that this is a terribly sensational book",
        "Men do recognise at last that a supernatural Religion involves an absolute authority, and that Private Judgment in matters of faith is nothing else than the beginning of disintegration.",
        "It was, in fact, the Catholic idea with the supernatural left out",
        "Then this world passed, and the glory of it."
      ],
      archivos: {"epub": "libros/benson-lord-of-the-world.epub", "pdf": "libros/benson-lord-of-the-world.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 14021 (dominio público)", "url": "https://www.gutenberg.org/ebooks/14021"},
      delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/senor-del-mundo"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["chesterton-the-ball-and-the-cross", "chesterton-the-napoleon-of-notting-hill", "quo-vadis"]
    },
    {
      id: "wallace-ben-hur",
      titulo: "Ben-Hur: A Tale of the Christ",
      autor: "Lew Wallace",
      anio: "1880",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Judá Ben-Hur, joven príncipe judío de Jerusalén, es traicionado por su amigo de infancia, el romano Mesala: un accidente le basta para condenarlo a galeras y hacer desaparecer a su madre y a su hermana. Sobrevive al remo, salva la vida de un tribuno en una batalla naval y vuelve a Oriente rico y adoptado como romano, decidido a vengarse, lo que culmina en la célebre carrera de cuadrigas de Antioquía. Mientras busca a los suyos, su historia se cruza una y otra vez con la de Jesús de Nazaret, desde la llegada de los Magos hasta el Calvario.", "en": "Judah Ben-Hur, a young Jewish prince of Jerusalem, is betrayed by his childhood friend, the Roman Messala: one accident is enough to send him to the galleys and make his mother and sister disappear. He survives the oar, saves a tribune's life in a sea battle and returns to the East rich and adopted as a Roman, bent on revenge, which climaxes in the famous chariot race at Antioch. As he searches for his family, his story crosses again and again with that of Jesus of Nazareth, from the coming of the Wise Men to Calvary."},
      porque: {"es": "Es una de las grandes novelas de aventuras, y a la vez una historia de conversión: Ben-Hur aprende que el reino que espera no es de este mundo y que el perdón vale más que la venganza. Sirve a lectores jóvenes y adultos, y a quien quiera acercarse a la vida de Cristo desde la mirada de sus contemporáneos. Su prosa es amplia y algo solemne, pero la acción no da respiro.", "en": "It is one of the great adventure novels and, at the same time, a story of conversion: Ben-Hur learns that the kingdom he awaits is not of this world, and that forgiveness is worth more than revenge. It suits young and adult readers, and anyone who wants to approach the life of Christ through the eyes of his contemporaries. Its prose is broad and somewhat solemn, but the action never lets up."},
      imagen: {"src": "img/portadas/wallace-ben-hur.jpg", "credito": {"es": "Jean-Léon Gérôme, «La carrera de cuadrigas», 1876 (detalle)", "en": "Jean-Léon Gérôme, «The Chariot Race», 1876 (detail)"}, "url": "https://commons.wikimedia.org/wiki/File:Chariot_Race_by_Jean-L%C3%A9on_G%C3%A9r%C3%B4me_(Chicago,_Art_Inst_1983.380)_detail_02.jpg"},
      citas: [
        "There is a kingdom on the earth, though it is not of it—a kingdom of wider bounds than the earth",
        "nor shall any man see it until he hath first known his own soul; for the kingdom is not for him, but for his soul.",
        "His habit is to move in mystery, yet sometimes he permits us to think we see and understand him.",
        "Out of that vast tomb Christianity issued to supersede the Cæsars."
      ],
      archivos: {"epub": "libros/wallace-ben-hur.epub", "pdf": "libros/wallace-ben-hur.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 2145 (dominio público)", "url": "https://www.gutenberg.org/ebooks/2145"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/ben-hur"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["quo-vadis", "chesterton-the-ball-and-the-cross", "chesterton-the-innocence-of-father-brown"]
    },
    {
      id: "douay-rheims-bible",
      titulo: "The Holy Bible (Douay-Rheims, Challoner revision)",
      autor: "Douay-Rheims translation, revised by Bishop Richard Challoner",
      anio: "1582-1610; rev. 1749-1752",
      idioma: "en",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "La Biblia católica clásica en lengua inglesa, traducida de la Vulgata latina de san Jerónimo y cotejada con los textos hebreo y griego. El Nuevo Testamento se publicó en Reims en 1582 y el Antiguo en Douai en 1609-1610, obra de los católicos ingleses exiliados del Colegio Inglés; el obispo Richard Challoner la revisó entre 1749 y 1752. Contiene los 73 libros del canon católico, con los argumentos de cada capítulo y las notas de Challoner que explican los pasajes difíciles según la doctrina de la Iglesia.", "en": "The classic Catholic Bible in English, translated from St. Jerome's Latin Vulgate and compared with the Hebrew and Greek texts. The New Testament was published at Rheims in 1582 and the Old at Douai in 1609-1610, the work of English Catholic exiles at the English College; Bishop Richard Challoner revised it between 1749 and 1752. It contains the 73 books of the Catholic canon, with the argument of each chapter and Challoner's notes explaining difficult passages according to the teaching of the Church."},
      porque: {"es": "Para leer y rezar la Sagrada Escritura completa en una traducción católica de lengua inglesa venerable, la que usaron generaciones de católicos de habla inglesa hasta el siglo XX. Sus breves notas ayudan a entender el texto sin salir de la página. Su inglés es antiguo y cercano al latín, pero de una dignidad que se presta a la oración.", "en": "For reading and praying the whole of Sacred Scripture in a venerable Catholic English translation, the one used by generations of English-speaking Catholics into the twentieth century. Its brief notes help one understand the text without leaving the page. Its English is old and close to the Latin, but has a dignity well suited to prayer."},
      imagen: {"src": "img/portadas/douay-rheims-bible.jpg", "credito": {"es": "Antonello da Messina, «San Jerónimo en su estudio», h. 1475", "en": "Antonello da Messina, «Saint Jerome in his Study», c. 1475"}, "url": "https://commons.wikimedia.org/wiki/File:Antonello_da_Messina_-_St_Jerome_in_his_study_-_National_Gallery_London.jpg"},
      citas: [
        "In the beginning God created heaven, and earth.",
        "The Lord ruleth me: and I shall want nothing.",
        "In the beginning was the Word: and the Word was with God: and the Word was God.",
        "For God so loved the world, as to give his only begotten Son: that whosoever believeth in him may not perish, but may have life everlasting.",
        "I am the way, and the truth, and the life."
      ],
      archivos: {"epub": "libros/douay-rheims-bible.epub", "pdf": "libros/douay-rheims-bible.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 1581 (dominio público): Douay-Rheims con la revisión de Challoner", "url": "https://www.gutenberg.org/ebooks/1581"},
      delibris: null,
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["santos-evangelios-navarra", "imitacion-de-cristo", "fray-luis-de-leon-de-los-nombres-de-cristo"]
    },
    {
      id: "newman-loss-and-gain",
      titulo: "Loss and Gain: The Story of a Convert",
      autor: "Saint John Henry Newman",
      anio: "1848",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Charles Reding, hijo de un clérigo anglicano, llega a estudiar a Oxford en plena agitación del Movimiento de Oxford. Entre conversaciones con compañeros, tutores y profesores de todas las tendencias, empieza a preguntarse dónde está la verdadera Iglesia, y sus dudas lo enfrentan a su familia, a sus amigos y a su propio porvenir. La novela sigue paso a paso, con humor y finura, el camino intelectual y espiritual que lo lleva a hacerse católico. Newman la escribió poco después de su propia conversión.", "en": "Charles Reding, son of an Anglican clergyman, goes up to Oxford in the midst of the Oxford Movement. Through conversations with fellow students, tutors and dons of every party, he begins to ask where the true Church is, and his doubts set him against his family, his friends and his own prospects. The novel follows, step by step and with humour and finesse, the intellectual and spiritual path that leads him to become a Catholic. Newman wrote it shortly after his own conversion."},
      porque: {"es": "Para quien busca la verdad con honestidad intelectual y quiere ver cómo razón y fe se encuentran en una vida concreta. Es una ventana a la conversión del propio Newman, contada con ironía sobre las modas religiosas de su tiempo. Los diálogos teológicos piden atención, pero el retrato de un joven que lo arriesga todo por la verdad conmueve a cualquier lector.", "en": "For anyone who seeks the truth with intellectual honesty and wants to see how reason and faith meet in a real life. It is a window onto Newman's own conversion, told with irony about the religious fashions of his day. The theological dialogues ask for attention, but the portrait of a young man who risks everything for the truth moves any reader."},
      imagen: {"src": "img/portadas/newman-loss-and-gain.jpg", "credito": {"es": "William Turner of Oxford, «Oxford desde el río, con Christ Church en primer plano», h. 1820", "en": "William Turner of Oxford, «Oxford from the River with Christ Church in the Foreground», c. 1820"}, "url": "https://commons.wikimedia.org/wiki/File:William_Turner_of_Oxford_-_Oxford_from_the_River_with_Christ_Church_in_the_Foreground_-_Google_Art_Project.jpg"},
      citas: [
        "It is not a mere form of words,--it is a great action, the greatest action that can be on earth.",
        "the Catholic Church is the only true Church. I may be wrong in many things; I cannot be wrong in this.",
        "Too late have I known Thee, O Thou ancient Truth; too late have I found Thee, First and only Fair.",
        "so happy in the Present, that he had no thoughts either for the Past or the Future."
      ],
      archivos: {"epub": "libros/newman-loss-and-gain.epub", "pdf": "libros/newman-loss-and-gain.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 24574 (dominio público), sobre la 8.ª edición: Londres, Burns and Oates, 1881", "url": "https://www.gutenberg.org/ebooks/24574"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/perder-y-ganar"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["chesterton-the-ball-and-the-cross", "quo-vadis", "benson-lord-of-the-world"]
    },
    {
      id: "wiseman-fabiola",
      titulo: "Fabiola, or the Church of the Catacombs",
      autor: "Cardinal Nicholas Wiseman",
      anio: "1854",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Roma, año 302, en vísperas de la gran persecución de Diocleciano. Fabiola, una joven patricia rica, culta y orgullosa, desprecia a los cristianos sin conocerlos, mientras a su alrededor viven en secreto la niña Inés, el soldado Sebastián y el joven Pancracio. A través de su amistad con ellos y del encuentro con una esclava ciega, Fabiola descubre la caridad, el perdón y la fe que los lleva a dar la vida. La novela recorre las catacumbas, los tribunales y el anfiteatro, con los mártires romanos como protagonistas.", "en": "Rome, AD 302, on the eve of Diocletian's great persecution. Fabiola, a young patrician, rich, cultured and proud, despises the Christians without knowing them, while around her the girl Agnes, the soldier Sebastian and the youth Pancratius live their faith in secret. Through her friendship with them and her meeting with a blind slave girl, Fabiola discovers the charity, forgiveness and faith that lead them to give their lives. The novel moves through the catacombs, the courts and the amphitheatre, with the Roman martyrs as its heroes."},
      porque: {"es": "Para lectores jóvenes y adultos que quieran conocer cómo vivían y morían los primeros cristianos: Wiseman, gran arqueólogo de las catacumbas, mezcla la novela con la historia y las actas de los mártires. Muestra con fuerza que la caridad cristiana era una novedad en el mundo antiguo. Es lenta en algunos pasajes de erudición, pero sus escenas de martirio y conversión son inolvidables.", "en": "For young and adult readers who want to know how the first Christians lived and died: Wiseman, a great archaeologist of the catacombs, blends fiction with history and the acts of the martyrs. It shows powerfully that Christian charity was something new in the ancient world. Some learned passages are slow, but its scenes of martyrdom and conversion are unforgettable."},
      imagen: {"src": "img/portadas/wiseman-fabiola.jpg", "credito": {"es": "Jean-Jacques Henner, «Fabiola», 1893", "en": "Jean-Jacques Henner, «Fabiola», 1893"}, "url": "https://commons.wikimedia.org/wiki/File:HENNER_Jean-Jacques_Fabiola_Huile_sur_toile.jpg"},
      citas: [
        "May God forgive you, as I freely and fully do; and may He bless you abundantly.",
        "she had never imagined that there was such a thing as disinterested love on earth between strangers; as to charity, it was a word unknown to Greece or Rome.",
        "a poor slave can only do so by finding some one still poorer, and helpless, like me. That thought makes her food by far the sweetest.",
        "what truth can they possess, and what inducements can they have, to die for any of their vain opinions?"
      ],
      archivos: {"epub": "libros/wiseman-fabiola.epub", "pdf": "libros/wiseman-fabiola.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 62254 (dominio público), sobre la edición ilustrada de Benziger Brothers, Nueva York, 1886", "url": "https://www.gutenberg.org/ebooks/62254"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/fabiola-o-la-iglesia-de-las-catacumbas"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["quo-vadis", "wallace-ben-hur", "chesterton-the-ball-and-the-cross"]
    },
    {
      id: "newman-the-dream-of-gerontius",
      titulo: "The Dream of Gerontius",
      autor: "Saint John Henry Newman",
      anio: "1865",
      idioma: "en",
      categoria: "poesia",
      recomendado: false,
      resumen: {"es": "Poema dramático sobre la muerte de un cristiano y el viaje de su alma. Gerontius agoniza rodeado de amigos que rezan por él y del sacerdote que lo encomienda a Dios; luego despierta, ya sin cuerpo, en manos de su Ángel de la Guarda, que lo conduce ante el juicio entre los gritos de los demonios y los coros de los ángeles. Tras ver un instante a Dios, el alma pide ella misma ir al purgatorio, donde espera en paz su purificación. Esta edición incluye la introducción y las notas de Maurice Francis Egan.", "en": "A dramatic poem on the death of a Christian and the journey of his soul. Gerontius lies dying, surrounded by friends who pray for him and by the priest who commends him to God; then he wakes, now without his body, in the hands of his Guardian Angel, who leads him to judgment amid the cries of demons and the choirs of angels. After a glimpse of God, the soul itself asks to be taken to purgatory, where it awaits its purification in peace. This edition includes Maurice Francis Egan's introduction and notes."},
      porque: {"es": "Es una meditación sobre la muerte, el juicio y el purgatorio llena de esperanza, escrita por un santo y doctor de la Iglesia. Sirve para rezar por los difuntos, para prepararse a la propia muerte y para entender la doctrina católica sobre lo que viene después. Sus himnos, como «Praise to the Holiest», se cantan todavía en las iglesias de habla inglesa.", "en": "It is a meditation on death, judgment and purgatory full of hope, written by a saint and Doctor of the Church. It helps one pray for the dead, prepare for one's own death and understand Catholic teaching on what comes after. Its hymns, such as «Praise to the Holiest», are still sung in English-speaking churches."},
      imagen: {"src": "img/portadas/newman-the-dream-of-gerontius.jpg", "credito": {"es": "El Bosco, «Ascenso al Empíreo», h. 1500-1504", "en": "Hieronymus Bosch, «Ascent of the Blessed», c. 1500-1504"}, "url": "https://commons.wikimedia.org/wiki/File:Hieronymus_Bosch_013.jpg"},
      citas: [
        "Jesu, Maria--I am near to death, / And Thou art calling me; I know it now--",
        "Firmly I believe and truly / God is Three, and God is One; / And I next acknowledge duly / Manhood taken by the Son.",
        "Praise to the Holiest in the height, / And in the depth be praise: / In all His words most wonderful; / Most sure in all His ways!",
        "Take me away, and in the lowest deep / There let me be, / And there in hope the lone night-watches keep, / Told out for me."
      ],
      archivos: {"epub": "libros/newman-the-dream-of-gerontius.epub", "pdf": "libros/newman-the-dream-of-gerontius.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 48927 (dominio público), sobre la edición de Longmans, Green, and Co., Nueva York, 1910, con introducción y notas de Maurice Francis Egan", "url": "https://www.gutenberg.org/ebooks/48927"},
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/el-sueno-de-un-anciano"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["newman-loss-and-gain", "imitacion-de-cristo", "fray-luis-de-leon-de-los-nombres-de-cristo"],
      versiones: {
        es: {"titulo": "El sueño de Geroncio", "autor": "San John Henry Newman", "anio": "1865", "resumen": {"es": "Rodeado de amigos que rezan por él, Geroncio siente que se acerca su muerte. Cuando despierta fuera del cuerpo, un ángel lo lleva al juicio. De camino, el alma oye a los demonios y los coros del Cielo. Lo que descubre ante Dios le hace pedir que lo lleven al purgatorio.", "en": "With his friends praying around him, Gerontius feels death approaching. When he wakes outside his body, an angel carries him to judgment. On the way, the soul hears the demons and the choirs of heaven. What he discovers before God makes him ask to be taken to purgatory."}, "porque": {"es": "El cambio de voces permite seguir el tránsito de Geroncio casi como si estuviera en escena. Vale la pena leerlo en voz alta para oír lo que hacen el miedo y la esperanza con el ritmo de cada intervención.", "en": "Its changing voices bring the journey of Gerontius to life almost as if it were taking place on a stage. Read it aloud to hear how fear and hope shape the rhythm of each voice."}, "citas": ["Jesús, María, estoy cerca de la muerte, / y Tú me llamas. Ahora lo sé,", "Creo con firmeza y de veras / que Dios es tres y Dios es uno, / y reconozco también, como es debido, / la humanidad que asumió el Hijo.", "¡Al Santísimo, alabanza en lo alto, / y en lo hondo, alabanza! / Admirable en todas sus palabras, / firmísimo en todos sus caminos.", "¡Adiós, pero no para siempre, hermano querido! / Sé valiente y paciente en tu lecho de dolor."], "fuente": {"texto": "John Henry Newman, The Dream of Gerontius (1865), en la edición Longmans, Green, and Co. de 1910, pp. 25-67, transcrita por Project Gutenberg (dominio público).", "url": "https://www.gutenberg.org/ebooks/48927"}, "imagen": {"src": "img/portadas/newman-the-dream-of-gerontius-es.jpg", "credito": {"es": "El Bosco, «Ascenso al Empíreo», c. 1490-1516", "en": "Hieronymus Bosch, “Ascent of the Blessed,” c. 1490-1516"}, "url": "https://commons.wikimedia.org/wiki/File:Visions_of_the_Hereafter_-_Ascent_of_the_Blessed.jpg"}, "archivos": {"epub": "libros/newman-the-dream-of-gerontius-es.epub", "pdf": "libros/newman-the-dream-of-gerontius-es.pdf"}, "editorial": {"es": "Traducción íntegra del poema al castellano, en verso libre, cotejada con la edición inglesa de 1910. Edición al cuidado de Benjamín Alcalde G.", "en": "A complete Spanish translation of the poem in free verse, checked against the 1910 English edition. Edited by Benjamín Alcalde G."}}
      }
    },
    {
      id: "quiroga-cuentos-de-la-selva",
      titulo: "Cuentos de la selva",
      autor: "Horacio Quiroga",
      anio: "1918",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Ocho cuentos para niños ambientados en la selva de Misiones, donde los animales hablan y se las arreglan con astucia, valor y lealtad. Una tortuga gigante carga a su amigo enfermo durante trescientas leguas hasta Buenos Aires; los flamencos se ganan sus patas rojas en un baile de víboras; un loro se venga del tigre que le arrancó las plumas; los yacarés defienden su río de un barco de guerra; las rayas cierran el paso del Yabebirí a los tigres para salvar a un hombre. Quiroga los escribió «para los niños», y son hoy un clásico de la literatura infantil hispanoamericana.", "en": "Eight stories for children set in the jungle of Misiones, where animals talk and get by with cunning, courage and loyalty. A giant tortoise carries her sick friend three hundred leagues to Buenos Aires; the flamingos earn their red legs at a snakes' ball; a parrot takes revenge on the tiger who tore out his feathers; the caimans defend their river against a warship; the stingrays block the Yabebirí crossing to the tigers to save a man. Quiroga wrote them «for children», and they are now a classic of Spanish-American children's literature."},
      porque: {"es": "Para leer en voz alta a los niños o para que los lean solos desde los ocho o nueve años: son breves, rápidos, con humor y algo de peligro. Enseñan la gratitud, la amistad entre los débiles y el valor de cumplir con el deber, y muestran la naturaleza con respeto. Algunos cuentos tienen escenas duras de la vida salvaje, contadas con sencillez.", "en": "For reading aloud to children, or for them to read alone from about eight or nine: they are short and fast, with humour and a touch of danger. They teach gratitude, friendship among the weak and the worth of doing one's duty, and they show nature with respect. Some stories have harsh scenes of wild life, told simply."},
      imagen: {"src": "img/portadas/quiroga-cuentos-de-la-selva.jpg", "credito": {"es": "Henri Rousseau, «La jungla ecuatorial», 1909", "en": "Henri Rousseau, «The Equatorial Jungle», 1909"}, "url": "https://commons.wikimedia.org/wiki/File:Henri_Rousseau,_The_Equatorial_Jungle,_1909,_NGA_46688.jpg"},
      citas: [
        "La tortuga, cargada así, caminó, caminó y caminó de día y de noche.",
        "Coaticitos: hay una sola cosa a la cual deben tener un gran miedo. Son los perros.",
        "No es justo que usted me coma porque es más fuerte que yo.",
        "Trabajen, compañeras, pensando que el fin a que tienden nuestros esfuerzos, la felicidad de todos, es muy superior a la fatiga de cada uno."
      ],
      archivos: {"epub": "libros/quiroga-cuentos-de-la-selva.epub", "pdf": "libros/quiroga-cuentos-de-la-selva.pdf"},
      fuente: {"texto": "Primera edición, Buenos Aires, Cooperativa Editorial «Buenos Aires», 1918, transcrita en es.wikisource.org (dominio público)", "url": "https://es.wikisource.org/wiki/Cuentos_de_la_selva"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/cuentos-de-la-selva"},
      editorial: {"es": "Edición digital de Proyecto Fénix sobre la primera edición (Buenos Aires, 1918), con ortografía actualizada, diálogos entre comillas y pasajes dudosos revisados contra el escaneo. Edición al cuidado de Juan Ignacio Alcalde G.", "en": "Proyecto Fénix digital edition based on the first edition (Buenos Aires, 1918), with updated spelling, dialogue in quotation marks and doubtful passages checked against the scan. Edited by Juan Ignacio Alcalde G."},
      parecidos: ["saint-exupery-el-principito", "irving-cuentos-de-la-alhambra", "swift-los-viajes-de-gulliver"]
    },
    {
      id: "thompson-shelley",
      titulo: "Shelley",
      autor: "Francis Thompson",
      anio: "1889",
      idioma: "es",
      categoria: "ensayo",
      recomendado: false,
      resumen: {"es": "El ensayo que el poeta católico Francis Thompson escribió en 1889 para la Dublin Review y que se publicó después de su muerte. Abre con un llamado a la Iglesia para que vuelva a acoger la poesía y sigue con un retrato de Shelley como un niño que nunca dejó de serlo: la persecución en la escuela, su vida desordenada, su ateísmo y una poesía que juega con el universo como con un juguete. Recorre «Prometeo liberado», «Adonais» y la lírica, y cierra con una despedida que se niega a juzgar su destino y prefiere la esperanza. Traducción nueva de Proyecto Fénix, hecha desde el inglés."},
      porque: {"es": "Para quien lee poesía o quiere entender por qué la fe y la belleza se necesitan. Thompson escribe como poeta sobre otro poeta: con imágenes que se encadenan, admiración sin ingenuidad y caridad hacia un hombre que vivió lejos de Dios. Los versos de Shelley van traducidos en el cuerpo, con el original inglés en nota."},
      imagen: {"src": "img/portadas/thompson-shelley.jpg", "credito": {"es": "Louis Édouard Fournier, «El funeral de Shelley», 1889", "en": "Louis Édouard Fournier, «The Funeral of Shelley», 1889"}, "url": "https://commons.wikimedia.org/wiki/File:Louis_Edouard_Fournier_-_The_Funeral_of_Shelley_-_Google_Art_Project.jpg"},
      citas: [
        "La palma y el laurel, Domingo y Dante, la santidad y el canto, crecieron juntos en su suelo: ella ha retenido la palma, pero ha renunciado al laurel.",
        "La separación ha sido mala para la poesía; no ha sido buena para la religión.",
        "No la miren de reojo si rara vez canta directamente a la religión: el ave da gloria a Dios aunque solo cante sus inocentes amores.",
        "Permítanle retozar, permítanle jugar, ¡con tal de que juegue en torno al pie de la Cruz!",
        "El universo es su caja de juguetes. Chapotea con los dedos en el ocaso."
      ],
      archivos: {"epub": "libros/thompson-shelley.epub", "pdf": "libros/thompson-shelley.pdf"},
      fuente: {"texto": "Traducción de Proyecto Fénix desde el inglés: Project Gutenberg, libro n.º 1336, que reproduce la edición de Burns & Oates (1914) (dominio público); licencia CC BY-NC-SA 4.0", "url": "https://www.gutenberg.org/ebooks/1336"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/shelley-postumo"},
      editorial: {"es": "Traducción nueva de Proyecto Fénix, hecha desde el original inglés (Burns & Oates, 1914), con los versos citados traducidos en el cuerpo y su original inglés en nota, las notas del autor y notas del editor que identifican sus citas y alusiones; revisada en sus pasajes doctrinales; preparada con ayuda de inteligencia artificial, con nota de la edición.", "en": "A new Proyecto Fénix translation, made from the English original (Burns & Oates, 1914), with the quoted verse translated in the text and the English original in notes, the author's notes and editor's notes that identify his quotations and allusions; reviewed in its doctrinal passages; prepared with the help of artificial intelligence, with an edition note."},
      parecidos: ["ortodoxia", "lope-de-vega-arte-nuevo-de-hacer-comedias", "chesterton-st-francis-of-assisi"]
    },
    {
      id: "huidobro-mio-cid-campeador",
      titulo: "Mío Cid Campeador. Hazaña",
      autor: "Vicente Huidobro",
      anio: "1929",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "La vida de Rodrigo Díaz de Vivar contada de nuevo por el gran poeta chileno de la vanguardia, desde su concepción en Vivar hasta su victoria después de muerto ante los muros de Valencia. Huidobro llamó a este libro «Hazaña»: una épica en prosa que mezcla la crónica, el Cantar y el romancero con anacronismos, humor y metáforas de vanguardia, donde el joven Rodrigo es «el inventor insuperado del muchacho yankee, del futbolista y del cow-boy» y Babieca es un semidiós. Pasan la afrenta y la venganza, el amor por Jimena, la jura de Santa Gadea, el destierro, la toma de Valencia y la muerte del héroe. La carta del comienzo va dirigida a Douglas Fairbanks, que le había pedido datos sobre el Cid.", "en": "The life of Rodrigo Díaz de Vivar retold by Chile's great avant-garde poet, from his conception in Vivar to his victory after death before the walls of Valencia. Huidobro called this book a «Hazaña» (a «Feat»): a prose epic that blends chronicle, the Cantar and the ballads with anachronisms, humour and avant-garde metaphors, where young Rodrigo is «the unsurpassed inventor of the Yankee boy, the footballer and the cowboy» and Babieca is a demigod. Here are the insult and the revenge, the love for Jimena, the oath at Santa Gadea, the exile, the taking of Valencia and the hero's death. The opening letter is addressed to Douglas Fairbanks, who had asked him for material on the Cid."},
      porque: {"es": "Para quien conoce el Cid de la escuela y quiere verlo con otros ojos: una épica de vanguardia que trata la fe, la guerra y el amor con ironía y desmesura, en una prosa que se lee rápido y sorprende en cada página. Ten en cuenta que hay escenas sexuales explícitas, lenguaje soez y burlas a lo sagrado y a otros pueblos propias de su tiempo.", "en": "For those who know the Cid from school and want to see him with new eyes: an avant-garde epic that treats faith, war and love with irony and excess, in a prose that reads fast and surprises on every page. Bear in mind that it has explicit sexual scenes, coarse language and mockery of sacred things and of other peoples typical of its time."},
      imagen: {"src": "img/portadas/huidobro-mio-cid-campeador.jpg", "credito": {"es": "Marcos Hiráldez Acosta, «La jura de Santa Gadea», 1864", "en": "Marcos Hiráldez Acosta, «The Oath at Santa Gadea», 1864"}, "url": "https://commons.wikimedia.org/wiki/File:Jura_de_Santa_Gadea.jpg"},
      citas: [
        "Babieca es un semidiós. Pastará sobre el Olimpo hasta el fin de los tiempos.",
        "El Cid es la fe. Un minuto de duda y el Cid se acaba, se deshace, se convierte en polvo.",
        "En mi vida entendí de versos, pero ahora que estoy muerto y que paso como entre dos sueños, veo más claro que tú, porque solo entre sueños se ve claro.",
        "Durante largos años el Cid fue España, España fue el Cid."
      ],
      archivos: {"epub": "libros/huidobro-mio-cid-campeador.epub", "pdf": "libros/huidobro-mio-cid-campeador.pdf"},
      fuente: {"texto": "Primera edición, Madrid, Compañía Ibero-Americana de Publicaciones, 1929, escaneada por la Biblioteca Nacional de Chile en Memoria Chilena (dominio público)", "url": "https://www.memoriachilena.gob.cl/602/w3-article-67184.html"},
      delibris: null,
      editorial: {"es": "Edición digital de Proyecto Fénix sobre la primera edición (Madrid, 1929), con ortografía actualizada, diálogos entre comillas y el texto cotejado página por página contra el escaneo. Se omiten las ilustraciones de Ontañón. Edición al cuidado de Tomás Alcalde.", "en": "Proyecto Fénix digital edition based on the first edition (Madrid, 1929), with updated spelling, dialogue in quotation marks and the text checked page by page against the scan. Ontañón's illustrations are omitted. Edited by Tomás Alcalde."},
      parecidos: ["cervantes-don-quijote", "lope-el-caballero-de-olmedo", "irving-cuentos-de-la-alhambra"]
    },
    {
      id: "burnett-el-jardin-secreto",
      titulo: "El jardín secreto",
      autor: "Frances Hodgson Burnett",
      anio: "1911",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Mary Lennox, una niña flaca, malcriada y sola, queda huérfana en la India y la mandan a vivir a una mansión enorme y silenciosa en los páramos de Yorkshire. Allí oye hablar de un jardín cerrado hace diez años, encuentra la llave y, con la ayuda de un petirrojo y de Dickon, un muchacho del páramo que se entiende con los animales, lo devuelve a la vida. En la casa descubre también a Colin, su primo enfermizo, encerrado en su cuarto y convencido de que va a morir. Una novela sobre cómo el aire libre, el trabajo con las manos y la amistad sanan a dos niños que nadie había querido.", "en": "Mary Lennox, a thin, spoiled and lonely girl, is orphaned in India and sent to live in a huge, silent manor on the Yorkshire moors. There she hears of a garden locked up for ten years, finds the key and, with the help of a robin and of Dickon, a moor boy who gets along with animals, brings it back to life. In the house she also discovers Colin, her sickly cousin, shut away in his room and convinced he is going to die. A novel about how fresh air, work with one's hands and friendship heal two children nobody had loved."},
      porque: {"es": "Para quien ha visto a alguien encerrado en sí mismo, en una pena o en una enfermedad, y quiere creer que puede volver a la vida. Mary y Colin empiezan egoístas y amargados, y terminan pensando en los demás, agradecidos y alegres. Lo que Colin llama «Magia», eso que hace crecer las cosas y que lo sana, el lector cristiano puede reconocerlo en el Creador que sostiene todo lo que vive y en la gracia que cambia el corazón; una nota de la edición lo explica. Se lee con gusto a cualquier edad.", "en": "For anyone who has seen someone shut up in themselves, in grief or in illness, and wants to believe they can come back to life. Mary and Colin begin selfish and bitter, and end up thinking of others, grateful and glad. What Colin calls «Magic», the thing that makes things grow and that heals him, the Christian reader can recognize in the Creator who sustains all that lives and in the grace that changes the heart; an edition note explains it. It is a pleasure to read at any age."},
      imagen: {"src": "img/portadas/burnett-el-jardin-secreto.jpg", "credito": {"es": "Maria Louise Kirk, ilustración para «The Secret Garden», 1911", "en": "Maria Louise Kirk, illustration for «The Secret Garden», 1911"}, "url": "https://commons.wikimedia.org/wiki/File:Secret_Garden-Kirk-001.jpg"},
      citas: [
        "Es un jardín secreto, y yo soy la única persona en el mundo que quiere que esté vivo.",
        "Una de las cosas extrañas de vivir en este mundo es que solo de vez en cuando se está del todo seguro de que se va a vivir para siempre, y siempre, y siempre.",
        "Donde cuidas una rosa, muchacho, no puede crecer un cardo."
      ],
      archivos: {"epub": "libros/burnett-el-jardin-secreto.epub", "pdf": "libros/burnett-el-jardin-secreto.pdf"},
      fuente: {"texto": "Traducción de Proyecto Fénix desde The Secret Garden (1911), Project Gutenberg, libro n.º 113 (dominio público)", "url": "https://www.gutenberg.org/ebooks/113"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-jardin-secreto"},
      editorial: {"es": "Traducción nueva de Proyecto Fénix, hecha directamente del inglés de The Secret Garden (1911), con sus veintisiete capítulos; preparada con ayuda de inteligencia artificial y revisada contra el original, con nota de la edición, notas del editor y la ilustración de Maria Louise Kirk para la primera edición norteamericana. Edición al cuidado de Tomás Alcalde.", "en": "A new Proyecto Fénix translation, made directly from the English of The Secret Garden (1911), with its twenty-seven chapters; prepared with the help of artificial intelligence and checked against the original, with an edition note, editor's notes and Maria Louise Kirk's illustration for the first American edition. Edited by Tomás Alcalde."},
      parecidos: ["quiroga-cuentos-de-la-selva", "saint-exupery-el-principito", "burnett-la-princesita"]
    },
    {
      id: "burnett-la-princesita",
      titulo: "La princesita",
      autor: "Frances Hodgson Burnett",
      anio: "1905",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Sara Crewe, la hija rica de un capitán inglés, llega al internado de la señorita Minchin, en Londres, y allí la tratan como a una princesa: tiene la mejor habitación, una doncella propia y muñecas de lujo. Pero el día en que cumple once años muere su padre, arruinado, y la señorita Minchin la deja en un desván, a trabajar como criada para todo, mal comida y peor vestida. Sara sigue portándose como una princesa, con la ayuda de Becky, la pinche de cocina, de Ermengarde, la compañera torpe y buena, de la pequeña Lottie y de la rata Melquisedec que vive en su cuarto. Mientras tanto, en la casa de al lado se instala un caballero venido de la India, con su criado Ram Dass. Una novela sobre la dignidad que no depende del dinero ni de lo que los demás piensen de uno.", "en": "Sara Crewe, the rich daughter of an English captain, arrives at Miss Minchin's boarding school in London, where she is treated like a princess: the best room, a maid of her own and lavish dolls. But on her eleventh birthday her father dies, ruined, and Miss Minchin sends her to live in an attic and work as a general drudge, badly fed and worse dressed. Sara goes on behaving like a princess, helped by Becky, the scullery maid, by Ermengarde, her kind and clumsy schoolmate, by little Lottie and by Melchisedec, the rat who lives in her room. Meanwhile a gentleman from India, with his servant Ram Dass, moves into the house next door. A novel about a dignity that does not depend on money or on what others think of us."},
      porque: {"es": "Para quien ha pasado de tenerlo todo a no tener nada, o ve a alguien pasar por eso, y quiere saber cómo se aguanta con la cabeza en alto. Sara no se venga ni se amarga: decide ser cortés, repartir lo poco que tiene y tratar a la criada como a una igual, y esa fidelidad a sí misma es lo que la sostiene. Sara llama «la Magia» a lo bueno que le llega y se imagina el alma de las cosas y a su mamá mirándola desde el Cielo: son juegos de su imaginación, contados con delicadeza y sin nada contrario a la fe.", "en": "For anyone who has gone from having everything to having nothing, or has seen someone do so, and wants to know how to bear it with head held high. Sara neither takes revenge nor turns bitter: she decides to be courteous, to share the little she has and to treat the scullery maid as an equal, and that faithfulness to herself is what holds her up. Sara calls «the Magic» whatever good comes her way and imagines the soul of things and her mother watching her from Heaven: they are games of her imagination, told with delicacy and with nothing contrary to the faith."},
      imagen: {"src": "img/portadas/burnett-la-princesita.jpg", "credito": {"es": "Harold Piffard, ilustración para «A Little Princess», 1905", "en": "Harold Piffard, illustration for «A Little Princess», 1905"}, "url": "https://commons.wikimedia.org/wiki/File:Illustration_of_Sara_Crewe_(left)_and_Anne_(right)_in_A_Little_Princess_(Frederick_Warne_%26_Co.,_1905).jpg"},
      citas: [
        "Una princesa debe ser cortés",
        "Imagino que soy una princesa para tratar de portarme como una",
        "Le pase lo que le pase, lo que sea, usted sería una princesa igual, y nada podría hacerla otra cosa"
      ],
      archivos: {"epub": "libros/burnett-la-princesita.epub", "pdf": "libros/burnett-la-princesita.pdf"},
      fuente: {"texto": "Traducción de Proyecto Fénix desde A Little Princess (1905), Project Gutenberg, libro n.º 146 (dominio público)", "url": "https://www.gutenberg.org/ebooks/146"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-princesita"},
      editorial: {"es": "Traducción nueva de Proyecto Fénix, hecha directamente del inglés de A Little Princess (1905), con sus diecinueve capítulos; preparada con ayuda de inteligencia artificial y revisada contra el original, con nota de la edición y la ilustración de Harold Piffard para la edición londinense de 1905. Edición al cuidado de Tomás Alcalde.", "en": "A new Proyecto Fénix translation, made directly from the English of A Little Princess (1905), with its nineteen chapters; prepared with the help of artificial intelligence and checked against the original, with an edition note and Harold Piffard's illustration for the 1905 London edition. Edited by Tomás Alcalde."},
      parecidos: ["burnett-el-jardin-secreto", "burnett-el-pequeno-lord-fauntleroy", "alcott-mujercitas"]
    },
    {
      id: "burnett-el-pequeno-lord-fauntleroy",
      titulo: "El pequeño Lord Fauntleroy",
      autor: "Frances Hodgson Burnett",
      anio: "1886",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Cedric Errol tiene entre siete y ocho años, vive con su madre viuda en una calle modesta de Nueva York y sus mejores amigos son un almacenero y un lustrabotas. Un día llega un abogado inglés con una noticia: Cedric es el heredero de su abuelo, el conde de Dorincourt, un anciano rico, amargado y temido por todos, que nunca perdonó a su hijo por casarse con una americana. El niño cruza el mar, se instala en el castillo y, sin saberlo, con su confianza y su cariño, empieza a cambiar al conde y a la vida de sus arrendatarios, hasta que aparece otro pretendiente al título.", "en": "Cedric Errol is between seven and eight years old, lives with his widowed mother on a modest New York street, and his best friends are a grocer and a bootblack. One day an English lawyer arrives with news: Cedric is the heir of his grandfather, the Earl of Dorincourt, a rich, bitter old man feared by everyone, who never forgave his son for marrying an American. The boy crosses the sea, settles in the castle and, without knowing it, through his trust and his affection, begins to change the Earl and the lives of his tenants, until another claimant to the title appears."},
      porque: {"es": "Para quien quiere creer que la bondad sencilla puede ablandar un corazón endurecido. Cedric no sermonea a nadie: cree que su abuelo es bueno, y a fuerza de tratarlo así, el anciano empieza a serlo. Detrás está su madre, que le enseñó a pensar siempre en los demás, y que en el libro es tan protagonista como él. Se lee en voz alta con niños y se disfruta a cualquier edad.", "en": "For anyone who wants to believe that simple goodness can soften a hardened heart. Cedric preaches at no one: he believes his grandfather is good, and by treating him that way, the old man begins to become so. Behind him is his mother, who taught him always to think of others and who is as much the heart of the book as he is. It reads aloud well with children and is a pleasure at any age."},
      imagen: {"src": "img/portadas/burnett-el-pequeno-lord-fauntleroy.jpg", "credito": {"es": "Canaletto, «El castillo de Warwick, fachada sur», 1748", "en": "Canaletto, «Warwick Castle, the South Front», 1748"}, "url": "https://commons.wikimedia.org/wiki/File:Giovanni_Antonio_Canal,_il_Canaletto_-_Warwick_Castle_-_the_South_Front_-_WGA03947.jpg"},
      citas: [
        "Es algo muy pequeño, quizá, pero es lo mejor de todo.",
        "Ser así es como haber nacido rey.",
        "Sí, serás mi niño mientras yo viva; y, ¡caramba!, a veces siento como si fueras el único niño que he tenido."
      ],
      archivos: {"epub": "libros/burnett-el-pequeno-lord-fauntleroy.epub", "pdf": "libros/burnett-el-pequeno-lord-fauntleroy.pdf"},
      fuente: {"texto": "Traducción de Proyecto Fénix desde Little Lord Fauntleroy (1886), Project Gutenberg, libro n.º 479 (dominio público)", "url": "https://www.gutenberg.org/ebooks/479"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-pequeno-lord"},
      editorial: {"es": "Traducción nueva de Proyecto Fénix, hecha directamente del inglés de Little Lord Fauntleroy (1886), con sus quince capítulos; preparada con ayuda de inteligencia artificial y revisada contra el original, con nota de la edición y el castillo de Warwick pintado por Canaletto en la portada. Edición al cuidado de Tomás Alcalde.", "en": "A new Proyecto Fénix translation, made directly from the English of Little Lord Fauntleroy (1886), with its fifteen chapters; prepared with the help of artificial intelligence and checked against the original, with an edition note and Canaletto's painting of Warwick Castle on the cover. Edited by Tomás Alcalde."},
      parecidos: ["burnett-el-jardin-secreto", "dickens-el-cantico-de-navidad", "saint-exupery-el-principito"]
    },
    {
      id: "burroughs-una-princesa-de-marte",
      titulo: "Una princesa de Marte",
      autor: "Edgar Rice Burroughs",
      anio: "1912",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "John Carter, capitán sudista de Virginia, busca oro en los desiertos de Arizona al terminar la guerra civil. Perseguido por apaches, se refugia en una cueva y, sin saber cómo, despierta en Marte, que sus habitantes llaman Barsoom. Allí, con una gravedad menor, sus saltos y su fuerza asombran a los tharks, guerreros verdes de cuatro brazos que lo toman prisionero y acaban por hacerlo uno de sus jefes. Entre ellos conoce a Sola, una marciana verde de corazón distinto, y a Dejah Thoris, princesa de Helium, cautiva de esa horda. Para salvarla tendrá que atravesar un planeta de desiertos, ciudades antiguas y guerras entre dos pueblos, y descubrir qué tiene que ver todo eso con el aire que respiran los marcianos.", "en": "John Carter, a Confederate captain from Virginia, prospects for gold in the Arizona desert after the Civil War. Chased by Apaches, he takes refuge in a cave and, without knowing how, wakes up on Mars, which its inhabitants call Barsoom. There, in lighter gravity, his leaps and strength amaze the Tharks, four-armed green warriors who take him prisoner and end up making him one of their chieftains. Among them he meets Sola, a green Martian with a different heart, and Dejah Thoris, princess of Helium, a captive of that horde. To save her he must cross a planet of deserts, ancient cities and wars between two peoples, and learn what all this has to do with the air the Martians breathe."},
      porque: {"es": "Para quien quiere una novela de aventuras de las de antes: ritmo de película, duelos, fugas y la imaginación que abrió la saga de Barsoom. Carter es un caballero a la antigua, leal a su palabra y a una dama, y el libro lo pone entre un pueblo que desprecia el afecto y otro que lo ensalza, sin tomarse nunca demasiado en serio. Se lee de un tirón y deja ganas de seguir con Barsoom.", "en": "For anyone who wants an adventure novel of the old kind: a cinematic pace, duels, escapes and the imagination that opened the Barsoom saga. Carter is an old-fashioned gentleman, loyal to his word and to a lady, and the book sets him between a people that despises affection and another that exalts it, never taking itself too seriously. It reads in one sitting and leaves you wanting more of Barsoom."},
      imagen: {"src": "img/portadas/burroughs-una-princesa-de-marte.jpg", "credito": {"es": "Thomas Moran, «Acantilados del alto río Colorado, Territorio de Wyoming», 1882", "en": "Thomas Moran, «Cliffs of the Upper Colorado River, Wyoming Territory», 1882"}, "url": "https://commons.wikimedia.org/wiki/File:Cliffs_of_the_Upper_Colorado_River,_Wyoming_Territory-saam_1936.12.4.jpg"},
      citas: [
        "Soy un hombre muy viejo; cuán viejo, no lo sé.",
        "No sé por qué habría de temer a la muerte, yo que he muerto dos veces y sigo vivo",
        "pero en Barsoom nadie miente; si no quiere decir la verdad, calla.",
        "Los hombres de Helium se han enorgullecido de haber mostrado siempre a Barsoom cómo debe vivir una nación de hombres rojos; ahora se nos presenta la ocasión de mostrarles cómo deben morir.",
        "Vayamos a nuestras obligaciones como si aún tuviéramos por delante mil años de provecho."
      ],
      archivos: {"epub": "libros/burroughs-una-princesa-de-marte.epub", "pdf": "libros/burroughs-una-princesa-de-marte.pdf"},
      fuente: {"texto": "Traducción de Proyecto Fénix desde A Princess of Mars (1912), Project Gutenberg, libro n.º 62 (dominio público)", "url": "https://www.gutenberg.org/ebooks/62"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/una-princesa-de-marte"},
      editorial: {"es": "Traducción nueva de Proyecto Fénix, hecha directamente del inglés de A Princess of Mars (1912), con sus veintiocho capítulos; preparada con ayuda de inteligencia artificial y revisada contra el original, con nota de la edición y la pintura de Thomas Moran en la portada. Edición al cuidado de Tomás Alcalde.", "en": "A new Proyecto Fénix translation, made directly from the English of A Princess of Mars (1912), with its twenty-eight chapters; prepared with the help of artificial intelligence and checked against the original, with an edition note and Thomas Moran's painting on the cover. Edited by Tomás Alcalde."},
      parecidos: ["verne-la-vuelta-al-mundo-en-80-dias", "stevenson-isla-del-tesoro", "hope-el-prisionero-de-zenda"]
    },
    {
      id: "coloma-pequeneces",
      titulo: "Pequeñeces",
      autor: "Luis Coloma",
      anio: "1891",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Retrato de la alta sociedad madrileña entre la revolución de 1868 y la Restauración. Currita Albornoz, condesa frívola, hermosa y ambiciosa, vive entre bailes, tertulias e intrigas políticas a favor de la vuelta de Alfonso XII, y en una relación culpable con Jacobo Téllez-Ponce, marido de su prima, la marquesa de Sabadell. Las que el mundo llama «pequeñeces» van dejando a su paso familias rotas y una tragedia. El jesuita padre Cifuentes y la virtuosa Sabadell son el contrapunto de una novela que causó escándalo en su tiempo por lo reconocible de sus personajes.", "en": "A portrait of Madrid high society between the 1868 revolution and the Restoration. Currita Albornoz, a frivolous, beautiful and ambitious countess, lives amid balls, salons and political intrigues for the return of Alfonso XII, and in a guilty affair with Jacobo Téllez-Ponce, husband of her cousin, the Marchioness of Sabadell. What the world calls «trifles» leave broken families and a tragedy in their wake. The Jesuit Father Cifuentes and the virtuous Sabadell are the counterpoint in a novel that caused a scandal in its day because its characters were so recognisable."},
      porque: {"es": "Para lectores adultos que disfrutan de la gran novela realista y quieren ver, con humor e ironía, cómo la vanidad y el egoísmo «pequeños» hacen grandes daños. Su autor, un jesuita, la escribió para lectores de una revista piadosa, y advierte en el prólogo que no ahorra la verdad de las miserias humanas, pero tampoco la presenta como buena. El final, de misericordia y no de condena, es inolvidable.", "en": "For adult readers who enjoy the great realist novel and want to see, with humour and irony, how «small» vanity and selfishness do great harm. Its author, a Jesuit, wrote it for the readers of a devout magazine, and warns in his preface that he does not spare the truth about human wretchedness, though he never presents it as good. The ending, one of mercy rather than condemnation, is unforgettable."},
      imagen: {"src": "img/portadas/coloma-pequeneces.jpg", "credito": {"es": "Federico de Madrazo, «Amalia de Llano y Dotres, condesa de Vilches», 1853", "en": "Federico de Madrazo, «Amalia de Llano y Dotres, Countess of Vilches», 1853"}, "url": "https://commons.wikimedia.org/wiki/File:Amalia_de_Llano_y_Dotres,_condesa_de_Vilches_(Federico_de_Madrazo).jpg"},
      citas: [
        "Lector amigo: Si eres hombre corrido y poco asustadizo, conocedor de las miserias humanas y amante de la verdad, aunque esta amargue, éntrate sin miedo por las páginas de este libro",
        "muy superior a la caridad que consiste en dar es la que consiste en comprender y soportar las humanas flaquezas.",
        "¡Como si la caridad se rebajara alguna vez, por mucho que descienda!...",
        "una mera pequeñez, de esas que asombran a los hombres y regocijan a los ángeles"
      ],
      archivos: {"epub": "libros/coloma-pequeneces.epub", "pdf": "libros/coloma-pequeneces.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 20011 (dominio público), sobre la 6.ª edición: Bilbao, Administración de «El Mensajero del Corazón de Jesús», 1898", "url": "https://www.gutenberg.org/ebooks/20011"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/pequeneces"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["fernan-caballero-la-gaviota", "pardo-bazan-la-quimera", "pereda-pedro-sanchez"]
    },
    {
      id: "salgari-los-pescadores-de-trepang",
      titulo: "Los pescadores de Trépang",
      autor: "Emilio Salgari (trad. anónima)",
      anio: "1896",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "En 1850, el capitán holandés Van-Stael navega en un junco chino por la costa norte de Australia, con sus sobrinos Hans y Cornelio y el viejo piloto Van-Horn, para pescar trépang, el codiciado pepino de mar. Los asaltos de los nativos, la borrachera de su tripulación y un huracán en el golfo de Carpentaria los dejan náufragos. Desde una isla de coral cruzan el estrecho de Torres hasta Nueva Guinea, donde los esperan piratas papúes, cocodrilos, emboscadas y el cautiverio, hasta llegar a la aldea del jefe Uri-Utanate.", "en": "In 1850 the Dutch captain Van-Stael sails a Chinese junk along the north coast of Australia, with his nephews Hans and Cornelius and the old pilot Van-Horn, to fish for trepang, the prized sea cucumber. Attacks by the natives, his crew's drunken revel and a hurricane in the Gulf of Carpentaria leave them shipwrecked. From a coral island they cross the Torres Strait to New Guinea, where Papuan pirates, crocodiles, ambushes and captivity await them, until they reach the village of chief Uri-Utanate."},
      porque: {"es": "Para lectores jóvenes que quieren aventura sin pausa: naufragios, islas, selvas y animales salvajes, con dos muchachos valientes que aprenden de su tío a no rendirse. Los personajes se encomiendan a Dios en el peligro y se cuidan unos a otros. Conviene leerla sabiendo que repite la mirada europea del siglo XIX sobre los pueblos nativos («salvajes», «antropófagos») y que tiene la violencia propia del género.", "en": "For young readers who want nonstop adventure: shipwrecks, islands, jungles and wild animals, with two brave boys who learn from their uncle never to give up. The characters commend themselves to God in danger and look after one another. It is best read knowing that it repeats the nineteenth-century European view of native peoples («savages», «cannibals») and has the violence typical of the genre."},
      imagen: {"src": "img/portadas/salgari-los-pescadores-de-trepang.jpg", "credito": {"es": "Escuela china, siglo XIX, «Un junco mercante en el mar»", "en": "Chinese School, 19th century, «A trading junk at sea»"}, "url": "https://commons.wikimedia.org/wiki/File:A_trading_junk_at_sea_RMG_BHC1181.tiff"},
      citas: [
        "A principios de abril de 1850 iba costeando la región occidental de la tierra de Carpentaria, perteneciente al continente de Australia, una de las esbeltas naves chinas llamadas juncos.",
        "Tenemos la chalupa y nos encomendaremos a Dios y a las olas.",
        "Con ayuda de Dios, esperemos vencer en esta terrible prueba.",
        "Has demostrado demasiado valor para tu edad, pobre muchacho; pero esta es la última prueba."
      ],
      archivos: {"epub": "libros/salgari-los-pescadores-de-trepang.epub", "pdf": "libros/salgari-los-pescadores-de-trepang.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 36546 (dominio público), sobre la «versión directa del italiano» de la Casa Editorial Calleja, Madrid, 1916", "url": "https://www.gutenberg.org/ebooks/36546"},
      delibris: null,
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["salgari-el-rey-del-mar", "salgari-los-piratas-de-la-malasia", "stevenson-isla-del-tesoro"]
    },
    {
      id: "combate-espiritual",
      titulo: "El combate espiritual",
      autor: "Lorenzo Scupoli (trad. Damián González Cueto)",
      anio: "1589",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "Manual de vida espiritual del clérigo teatino Lorenzo Scupoli, el libro que san Francisco de Sales llevó consigo durante años. Parte de una idea sencilla: la perfección cristiana no consiste en las penitencias ni en las prácticas exteriores, que son medios, sino en conocer la bondad de Dios y la propia miseria, amar a Dios y hacerlo todo solo por su gloria. Para alcanzarla propone cuatro armas: desconfiar de uno mismo, confiar en Dios, usar bien el entendimiento y la voluntad, y orar. Después baja a lo concreto: cómo vencer las pasiones, gobernar los sentidos y la lengua, resistir las tentaciones, aprovechar la oración y la Comunión, y prepararse para la hora de la muerte. Esta es la traducción de Damián González Cueto, impresa en Barcelona en 1850.", "en": "A manual of the spiritual life by the Theatine priest Lorenzo Scupoli, the book Saint Francis de Sales carried with him for years. It starts from a simple idea: Christian perfection lies not in penances or outward practices, which are means, but in knowing God's goodness and one's own wretchedness, loving God and doing everything only for His glory. To reach it, it proposes four weapons: distrust of oneself, trust in God, the good use of intellect and will, and prayer. It then comes down to detail: how to overcome the passions, govern the senses and the tongue, resist temptations, make good use of prayer and communion, and prepare for the hour of death. This is the Spanish translation by Damián González Cueto, printed in Barcelona in 1850."},
      porque: {"es": "Para quien quiere pasar de las buenas intenciones a la práctica diaria de la vida interior. Scupoli no se queda en ideas: te enseña a empezar el día, a pelear una pasión a la vez y a no desanimarte cuando caes. Es un libro para leer de a poco, un capítulo por vez, y para volver a él en los días de sequedad, cuando más cuesta seguir.", "en": "For anyone who wants to move from good intentions to the daily practice of the interior life. Scupoli does not stop at ideas: he teaches you how to begin the day, how to fight one passion at a time and how not to lose heart when you fall. It is a book to read slowly, one chapter at a time, and to come back to on days of dryness, when it is hardest to go on."},
      imagen: { src: "img/portadas/combate-espiritual.jpg", credito: { es: "Guido Reni, «San Miguel Arcángel», 1635", en: "Guido Reni, «Saint Michael the Archangel», 1635" }, url: "https://commons.wikimedia.org/wiki/File:GuidoReni_MichaelDefeatsSatan.jpg" },
      citas: [
        "La desconfianza propia, hija mia, nos es tan necesaria en el combate espiritual, que sin esta virtud no solamente no podrémos triunfar de nuestros enemigos, pero ni aun vencer la menor ó la mas leve de nuestras pasiones.",
        "Por esta causa es necesario que á la desconfianza propia añadas una entera confianza en Dios, que es el autor de todo nuestro bien, y de quien solamente debemos esperar la victoria.",
        "Es señal indubitable y cierta de nuestro aprovechamiento, cuando en la sequedad, oscuridad y angustias del alma, y en la privacion de las consolaciones y gustos espirituales, continuamos constantemente los ejercicios de la perfeccion."
      ],
      archivos: {"epub": "libros/scupoli-combate-espiritual.epub", "pdf": "libros/scupoli-combate-espiritual.pdf"},
      fuente: {"texto": "Traducción de Damián González Cueto (Barcelona, Librería Religiosa, 1850, tomo XVII; ya publicada por la misma casa en 1830), en el escaneo de Internet Archive; con nota y portada de Proyecto Fénix", "url": "https://archive.org/details/CombateEspiritual1850"},
      editorial: {"es": "Edición digital de Proyecto Fénix sobre la traducción de González Cueto (1850): texto limpiado del reconocimiento óptico con ayuda de inteligencia artificial, ortografía de la edición conservada, sin los elogios de los editores y con portada nueva.", "en": "Proyecto Fénix digital edition of González Cueto's translation (1850): text cleaned from optical character recognition with the help of artificial intelligence, the edition's spelling kept, without the editors' praises and with a new cover."},
      delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/combate-espiritual"},
      parecidos: ["introduccion-a-la-vida-devota", "imitacion-de-cristo", "preparacion-para-la-muerte", "escriva-camino"]
    },
    {
      id: "alcott-mujercitas",
      titulo: "Mujercitas",
      autor: "Louisa May Alcott (trad. Enriqueta S. Albanella)",
      anio: "1868",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "En una casa de Nueva Inglaterra, durante la guerra civil, las cuatro hermanas March, Meg, Jo, Beth y Amy, crecen con poco dinero y mucho cariño, mientras su padre está en el frente y su madre, a quien llaman Marmee, les enseña a vencer sus defectos. La obra sigue sus juegos, sus penas y sus amores, la amistad con su vecino Laurie, la enfermedad de Beth y los caminos distintos que toma cada una al hacerse mujer, entre ellos el de Jo, que sueña con ser escritora. Esta edición trae las dos partes, con los cuarenta y siete capítulos."},
      porque: {"es": "Para leerla con una hija, una sobrina o una amiga, o para volver a ella de adulto: sigue siendo una de las historias de familia más queridas. Cada hermana tiene su propio defecto y su propia lucha, y los consejos de la madre sobre el genio vivo, la paciencia y el valor del trabajo y del amor sencillo se leen hoy con la misma frescura. Es larga y se disfruta despacio, un capítulo cada noche.", "en": "To read with a daughter, a niece or a friend, or to return to as an adult: it remains one of the best-loved family stories. Each sister has her own fault and her own struggle, and the mother's counsel about quick tempers, patience and the worth of work and of simple love still reads as freshly as ever. It is long and best enjoyed slowly, a chapter each evening."},
      imagen: {"src": "img/portadas/alcott-mujercitas.jpg", "credito": {"es": "Winslow Homer, «Muchacha cogiendo flores de manzano», 1879", "en": "Winslow Homer, «Girl Picking Apple Blossoms», 1879"}, "url": "https://commons.wikimedia.org/wiki/File:Girl_Picking_Apple_Blossoms_by_Winslow_Homer.jpg"},
      citas: [
        "Navidad no será Navidad sin regalos",
        "Me enojo casi todos los días de mi vida, Jo; pero he aprendido a no demostrarlo, y todavía tengo la esperanza de aprender a no sentirlo, aunque necesite otros cuarenta años para conseguirlo.",
        "El dinero es cosa útil y preciosa, y también noble cuando se emplea bien; pero no quiero que lo consideren como el primero o el único premio que ganar.",
        "Preferiría verlas esposas de hombres pobres si fueran felices, amadas y contentas, que reinas en sus tronos sin propia estimación ni paz."
      ],
      archivos: {"epub": "libros/alcott-mujercitas.epub", "pdf": "libros/alcott-mujercitas.pdf"},
      fuente: {"texto": "Traducción de Enriqueta S. Albanella (Editorial Molino, Buenos Aires, 1943), en una edición digital, cotejada con el original de 1868-1869; nota y portada de Proyecto Fénix (dominio público)", "url": "https://datos.bne.es/persona/XX1179488.html"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/mujercitas"},
      parecidos: ["austen-sense-and-sensibility", "burnett-el-jardin-secreto", "austen-pride-and-prejudice"]
    },
    {
      id: "chautard-el-alma-de-todo-apostolado",
      titulo: "El alma de todo apostolado",
      autor: "Jean-Baptiste Chautard",
      anio: "1907",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "Dom Jean-Baptiste Chautard, abad trapense de Sept-Fons, escribe para sacerdotes, religiosos y laicos dedicados a las obras de apostolado. Su tesis es que Dios quiere las obras, pero quiere que Jesús sea su vida: la acción que no brota de la vida interior se vuelve estéril y pone en peligro al mismo apóstol, lo que el autor llama la «herejía de las obras». En cinco partes muestra cómo se unen la vida activa y la contemplativa, por qué la vida interior es la fuente de la fecundidad del apostolado y qué medios la sostienen: la oración de la mañana, la vida litúrgica, la guarda del corazón y la devoción a la Virgen. Apoya su tesis, una y otra vez, en las enseñanzas de san Pío X.", "en":"Dom Jean-Baptiste Chautard, Trappist abbot of Sept-Fons, writes for priests, religious and lay people engaged in the works of the apostolate. His thesis is that God wills our works, but wills that Jesus be their life: action that does not spring from the interior life becomes sterile and endangers the apostle himself, what the author calls «the heresy of works». In five parts he shows how the active and contemplative lives are joined, why the interior life is the source of all apostolic fruitfulness, and which means sustain it: morning mental prayer, the liturgical life, custody of the heart and devotion to Our Lady. Again and again he grounds his thesis in the teaching of Saint Pius X."},
      porque: {"es": "Para quien trabaja mucho por los demás, en una parroquia, un colegio, un movimiento o la propia familia, y siente que el activismo le seca el alma. Chautard no invita a hacer menos, sino a hacerlo desde la oración, y da pautas concretas para examinarse y ordenar el día. Es un libro para leer despacio y volver a él en los retiros.", "en": "For anyone who works hard for others, in a parish, a school, a movement or their own family, and feels that busyness is drying up their soul. Chautard does not ask us to do less, but to act out of prayer, and he gives concrete guidance for examining oneself and ordering the day. It is a book to read slowly and to return to on retreats."},
      imagen: {"src": "img/portadas/chautard-el-alma-de-todo-apostolado.jpg", "credito": {"es": "Juan Bautista Maíno, «Pentecostés», 1612-1614", "en": "Juan Bautista Maíno, «Pentecost», 1612-1614"}, "url": "https://commons.wikimedia.org/wiki/File:Maino_Pentecost%C3%A9s._Lienzo._285_x_163_cm._Museo_del_Prado.jpg"},
      citas: [
        "Los hombres llamados al honor de colaborar con el Salvador para transmitir a las almas esa vida divina deben, pues, considerarse como modestos canales encargados de tomar el agua de esa fuente única.",
        "nunca se ha de abandonar al Dios de las obras por las obras de Dios",
        "La vida interior es un baño de amor en el que el alma se sumerge."
      ],
      archivos: {"epub": "libros/chautard-el-alma-de-todo-apostolado.epub", "pdf": "libros/chautard-el-alma-de-todo-apostolado.pdf"},
      fuente: {"texto": "Traducción de Proyecto Fénix desde la edición francesa de 1927 (Abadía de Sept-Fons; Vitte, Lyon; Téqui, París), en el escaneo de Internet Archive; licencia CC BY-NC-SA 4.0", "url": "https://archive.org/details/lamedetoutaposto0000unse"},
      delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/el-alma-de-todo-apostolado"},
      editorial: {"es": "Traducción nueva y completa de Proyecto Fénix desde el francés de 1927, con las notas del autor, las citas latinas conservadas y su traducción en nota; preparada con ayuda de inteligencia artificial y revisada contra el escaneo de la edición original, con nota de la edición y portada nueva. Edición al cuidado de Benjamín Ormazábal.", "en": "New, complete Proyecto Fénix translation from the 1927 French text, with the author's notes, the Latin quotations kept and translated in notes; prepared with the help of artificial intelligence and checked against the scan of the original edition, with an edition note and a new cover. Edited by Benjamín Ormazábal."},
      parecidos: ["marmion-vida-del-alma", "de-la-eucaristia-a-la-trinidad", "presencia-de-dios"]
    },
    {
      id: "ligorio-visitas-al-santisimo-sacramento-y-a-maria-santisima",
      titulo: "Visitas al Santísimo Sacramento y a María Santísima",
      autor: "San Alfonso María de Ligorio (trad. Sor María de Córdoba y Pacheco)",
      anio: "1745",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "Treinta y una visitas, una para cada día del mes, para hacer ante Jesús en el Santísimo Sacramento y, enseguida, ante la Virgen María. Cada visita trae una breve consideración, apoyada en la Escritura y en dichos de santos, y una oración afectuosa, seguidas de la comunión espiritual y de una visita a María. San Alfonso las escribió en 1745 a partir de su propia costumbre de pasar largos ratos ante el sagrario, y se convirtieron en uno de los libros de devoción más leídos de la Iglesia. Esta edición reproduce la traducción de Sor María de Córdoba y Pacheco, impresa en Madrid en 1803, con los actos para antes y después de la comunión y una práctica en sufragio de las ánimas del purgatorio.", "en": "Thirty-one visits, one for each day of the month, to be made before Jesus in the Blessed Sacrament and then before the Virgin Mary. Each visit offers a short consideration, drawing on Scripture and the sayings of the saints, and an affectionate prayer, followed by spiritual communion and a visit to Mary. Saint Alphonsus wrote them in 1745 out of his own habit of spending long hours before the tabernacle, and they became one of the most widely read devotional books in the Church. This edition reproduces the Spanish translation by Sor María de Córdoba y Pacheco, printed in Madrid in 1803, with the acts before and after communion and a practice offered for the souls in purgatory."},
      porque: {"es": "Para quien quiere acompañar a Jesús en el sagrario y no sabe qué decirle: cada visita se lee en pocos minutos y da palabras para la oración. Sirve como lectura diaria durante un mes, en la adoración eucarística o en una visita breve a una iglesia, y une con naturalidad la devoción a la Eucaristía y a la Virgen.", "en": "For anyone who wants to keep Jesus company in the tabernacle and doesn't know what to say: each visit takes a few minutes to read and offers words for prayer. It works as daily reading for a month, during Eucharistic adoration or on a short visit to a church, and naturally joins devotion to the Eucharist with devotion to the Virgin."},
      imagen: {"src": "img/portadas/ligorio-visitas-al-santisimo-sacramento-y-a-maria-santisima.jpg", "credito": {"es": "Jean-Auguste-Dominique Ingres, «La Virgen adorando la Hostia», 1852", "en": "Jean-Auguste-Dominique Ingres, «The Virgin Adoring the Host», 1852"}, "url": "https://commons.wikimedia.org/wiki/File:Jean_Auguste_Dominique_Ingres_-_The_Virgin_Adoring_the_Host.jpg"},
      citas: [
        "Ciertamente que de todas las devociones, esta de adorar a Jesús sacramentado, es la más agradable a Dios, y la más útil a nosotros después de los sacramentos.",
        "Decía Jesucristo, que donde uno cree tener su tesoro, allí tiene su afecto; por eso los santos que no estiman otro tesoro que a Jesucristo en el Santísimo Sacramento, tienen allí sus corazones y todo su amor.",
        "Los bienes de la tierra dadlos a quien los desea, yo solo deseo y busco el inestimable tesoro de vuestro amor.",
        "Viva el amor de Jesús nuestra vida, nuestro todo, y viva María nuestra esperanza."
      ],
      archivos: {"epub": "libros/ligorio-visitas-al-santisimo-sacramento-y-a-maria-santisima.epub", "pdf": "libros/ligorio-visitas-al-santisimo-sacramento-y-a-maria-santisima.pdf"},
      fuente: {"texto": "Edición de Madrid, Gerónimo Ortega, 1803, traducción de Sor María de Córdoba y Pacheco, escaneada en Internet Archive (dominio público)", "url": "https://archive.org/details/wotb_8690877"},
      delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/visitas-al-santisimo-sacramento-y-maria-santisima-para-todos-los-dias"},
      editorial: {"es": "Edición digital de Proyecto Fénix sobre la impresión de Madrid de 1803: texto transcrito del escaneo y cotejado con las imágenes, ortografía actualizada sin cambiar palabras y portada nueva. Edición al cuidado de Benjamín Ormazábal.", "en": "Proyecto Fénix digital edition of the 1803 Madrid printing: text transcribed from the scan and checked against the page images, modernized spelling without changing any words, and a new cover. Edited by Benjamín Ormazábal."},
      parecidos: ["preparacion-para-la-muerte", "imitacion-de-cristo", "de-la-eucaristia-a-la-trinidad"]
    },
    {
      id: "homero-la-iliada",
      titulo: "La Ilíada",
      autor: "Homero (trad. Luis Segalá y Estalella)",
      anio: "-750",
      idioma: "es",
      categoria: "poesia",
      recomendado: false,
      resumen: {"es": "La Ilíada cuenta cincuenta y un días del décimo año de la guerra de Troya. Agamenón arrebata a Aquiles su cautiva Briseida, y el héroe, ofendido, se retira del combate; sin él, los aqueos sufren derrota tras derrota ante Héctor, el defensor de Troya. Aquiles solo vuelve a las armas cuando muere su amigo Patroclo, mata a Héctor y arrastra su cadáver, hasta que el anciano rey Príamo va a suplicarle la devolución del cuerpo de su hijo. El poema termina con los funerales de Héctor.", "en": "The Iliad tells fifty-one days of the tenth year of the Trojan War. Agamemnon takes Briseis, Achilles' captive, and the offended hero withdraws from battle; without him the Achaeans suffer defeat after defeat against Hector, Troy's defender. Achilles returns to arms only when his friend Patroclus dies; he kills Hector and drags his body, until old King Priam comes to beg for his son's corpse. The poem ends with Hector's funeral."},
      porque: {"es": "Para quien disfruta de las batallas, los héroes y las grandes campañas, desde Salgari hasta Tolkien o Escipión: aquí está la fuente de toda la épica. Más allá del combate, el poema habla de la ira, del honor, de la amistad y de la piedad ante el enemigo caído. Es un libro largo, que se puede leer canto a canto.", "en": "For anyone who enjoys battles, heroes and great campaigns, from Salgari to Tolkien or Scipio: this is the source of all epic. Beyond the fighting, the poem speaks of anger, honour, friendship and mercy toward a fallen enemy. It is a long book that can be read one canto at a time."},
      imagen: {"src": "img/portadas/homero-la-iliada.jpg", "credito": {"es": "Pedro Pablo Rubens, «Aquiles vence a Héctor», hacia 1630", "en": "Peter Paul Rubens, «Achilles Vanquishes Hector», c. 1630"}, "url": "https://commons.wikimedia.org/wiki/File:Peter_Paul_Rubens_-_Achille_vainqueur_d%27Hector_01.jpg"},
      citas: [
        "Canta, oh diosa, la cólera del Pelida Aquiles; cólera funesta que causó infinitos males á los aqueos",
        "Cual la generación de las hojas, así la de los hombres.",
        "Esparce el viento las hojas por el suelo, y la selva, reverdeciendo, produce otras al llegar la primavera: de igual suerte, una generación humana nace y otra perece.",
        "Respeta á los dioses, Aquiles, y apiádate de mí, acordándote de tu padre"
      ],
      archivos: {"epub": "libros/homero-la-iliada.epub", "pdf": "libros/homero-la-iliada.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 57654 (dominio público), traducción de Luis Segalá y Estalella, Barcelona, Montaner y Simón, 1908", "url": "https://www.gutenberg.org/ebooks/57654"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-iliada"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["dante-la-divina-comedia", "ercilla-la-araucana", "cervantes-don-quijote"]
    },
    {
      id: "dario-azul",
      titulo: "Azul...",
      autor: "Rubén Darío",
      anio: "1888",
      idioma: "es",
      categoria: "poesia",
      recomendado: false,
      resumen: {"es": "Azul... reúne los cuentos y poemas en prosa y verso con que Rubén Darío, a los veintiún años, abrió el modernismo en lengua española. Entre los relatos están «El rey burgués», sobre un monarca que aloja a un poeta en su palacio para presumir de mecenas, «El velo de la reina Mab», «La canción del oro» y «El pájaro azul», la historia de un bohemio parisino con un pájaro azul en el cerebro. Siguen estampas de pintor («En busca de cuadros»), «La muerte de la emperatriz de la China» y los versos de «El año lírico», con sus sonetos y medallones. La edición incluye la carta-prólogo de Juan Valera.", "en": "Azul... gathers the tales and the prose and verse poems with which Rubén Darío, aged twenty-one, opened modernism in the Spanish language. Among the stories are «El rey burgués», about a king who lodges a poet in his palace to boast of being a patron, «El velo de la reina Mab», «La canción del oro» and «El pájaro azul», the tale of a Parisian bohemian with a blue bird in his brain. Then come painterly sketches («En busca de cuadros»), «La muerte de la emperatriz de la China» and the verses of «El año lírico», with its sonnets and medallions. The edition includes Juan Valera's prefatory letter."},
      porque: {"es": "Para quien quiere conocer el punto de partida de la poesía moderna en español y disfrutar de una prosa musical, llena de color, que se lee a ratos. Los cuentos son breves y se pueden leer de uno en uno; denuncian el desprecio del mundo por el artista y el poder del dinero. Es un libro de juventud: conviene leerlo con la atención puesta en su belleza y su fantasía.", "en": "For anyone who wants to meet the starting point of modern Spanish poetry and enjoy a musical, colourful prose that can be read in short sittings. The tales are brief and can be read one at a time; they denounce the world's contempt for the artist and the power of money. It is a book of youth: best read with attention to its beauty and fantasy."},
      imagen: {"src": "img/portadas/dario-azul.jpg", "credito": {"es": "Jean-Antoine Watteau, «Pierrot, llamado antes Gilles», c. 1718-1719", "en": "Jean-Antoine Watteau, «Pierrot, formerly called Gilles», c. 1718-1719"}, "url": "https://commons.wikimedia.org/wiki/File:Jean-Antoine_Watteau_-_Pierrot,_dit_autrefois_Gilles.jpg"},
      citas: [
        "¿Era un rey poeta? No, amigo mío: era el Rey Burgués.",
        "París es teatro divertido y terrible.",
        "tengo un pájaro azul en el cerebro",
        "El pájaro azul era el pobre Garcín."
      ],
      archivos: {"epub": "libros/dario-azul.epub", "pdf": "libros/dario-azul.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 52894 (dominio público), edición de Mundo Latino, Madrid (Obras completas, vol. IV)", "url": "https://www.gutenberg.org/ebooks/52894"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/azul-0"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["dario-cantos-de-vida-y-esperanza", "pardo-bazan-la-sirena-negra", "cervantes-novelas-ejemplares"]
    },
    {
      id: "rojas-la-celestina",
      titulo: "La Celestina",
      autor: "Fernando de Rojas",
      anio: "1499",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Tragicomedia escrita casi toda en diálogo, publicada en 1499 y ampliada a veintiún actos en 1514. Calisto, un joven noble, se enamora de Melibea y ella lo rechaza; sus criados Sempronio y Pármeno lo llevan a la alcahueta Celestina, que con engaños y regalos consigue entrar en casa de Melibea y vencer su resistencia. La codicia lo desbarata todo: Celestina muere a manos de los criados que reclaman su parte, los criados son ajusticiados, Calisto se mata al caer de una tapia y Melibea se arroja desde una torre. La obra termina con el lamento de su padre, Pleberio, ante un mundo que le ha quitado a su hija. Esta edición conserva la ortografía de los impresos antiguos, sin tildes, con introducción, notas y glosario de Robert S. Rudder.", "en": "A tragicomedy written almost entirely in dialogue, published in 1499 and expanded to twenty-one acts in 1514. Calisto, a young nobleman, falls in love with Melibea and she rejects him; his servants Sempronio and Pármeno bring him to the go-between Celestina, who by deceit and gifts manages to enter Melibea's house and overcome her resistance. Greed ruins everything: Celestina is killed by the servants who demand their share, the servants are executed, Calisto dies falling from a garden wall, and Melibea throws herself from a tower. The work ends with the lament of her father, Pleberio, before a world that has taken his daughter from him. This edition keeps the spelling of the old printings, without accent marks, with an introduction, notes and glossary by Robert S. Rudder."},
      porque: {"es":"Para quien quiera conocer una de las obras mayores de la literatura española, a caballo entre la Edad Media y el Renacimiento. Conviene leerla con las notas a mano y sin prisa: la ortografía antigua cansa al principio, y después se lee de corrido, como una obra de teatro. Ten en cuenta que hay escenas de sensualidad explícita, lenguaje soez y burlas de lo sagrado.","en":"For anyone who wants to know one of the great works of Spanish literature, standing between the Middle Ages and the Renaissance. It is best read with the notes at hand and without hurry: the old spelling is tiring at first, and afterwards it reads smoothly, like a play. Be aware that it contains scenes of explicit sensuality, coarse language and mockery of sacred things."},
      imagen: {"src": "img/portadas/rojas-la-celestina.jpg", "credito": {"es": "Luis Paret y Alcázar, «La Celestina y los enamorados», 1784", "en": "Luis Paret y Alcázar, «Celestina and the Lovers», 1784"}, "url": "https://commons.wikimedia.org/wiki/File:La_Celestina_y_los_enamorados_(Paret).jpg"},
      citas: [
        "Todas las cosas ser criadas a manera de contienda o batalla dize aquel gran sabio Eraclito en este modo.",
        "que la fortuna ayuda a los osados.",
        "no ay cosa tan dificile de zofrir en sus principios: que el tiempo no la ablande: e faga comportable",
        "nuestro gozo en el pozo. nuestro bien todo es perdido.",
        "O mundo, mundo! muchos mucho de ti dixeron."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/1619.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/1619"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 1619: edición electrónica de Robert S. Rudder, con la ortografía de los impresos de Burgos 1499, Toledo 1500, Sevilla 1501 y Valencia 1514, e introducción y notas (California State University, Los Ángeles, 1998; el archivo de Gutenberg lleva derechos de autor sobre la edición y las notas de Rudder; la obra es de dominio público)", "url": "https://www.gutenberg.org/ebooks/1619"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-celestina-tragicomedia-de-calixto-y-melibea"},
      parecidos: ["juan-de-mena-laberinto-de-fortuna", "lope-el-caballero-de-olmedo", "cervantes-don-quijote"]
    },
    {
      id: "hartzenbusch-los-amantes-de-teruel",
      titulo: "Los amantes de Teruel",
      autor: "Juan Eugenio Hartzenbusch",
      anio: "1837",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Drama romántico en verso, en cuatro actos, sobre la leyenda de los amantes de Teruel, ambientado en el año 1217. Diego Marsilla e Isabel de Segura se aman, pero él no tiene fortuna, y el padre de ella le concede un plazo para volver rico. Marsilla queda cautivo en Valencia, donde la reina mora Zulima, enamorada de él, lo libera y lo colma de riquezas. Cuando regresa a Teruel, Isabel acaba de casarse con don Rodrigo de Azagra, engañada con la noticia de su muerte. Marsilla muere de dolor al creer que ella lo rechaza, e Isabel muere sobre su cuerpo. Esta edición, de G. W. Umphrey (1920), trae introducción, notas y vocabulario en inglés.", "en": "A Romantic verse drama in four acts on the legend of the lovers of Teruel, set in the year 1217. Diego Marsilla and Isabel de Segura love each other, but he has no fortune, and her father grants him a term in which to return rich. Marsilla is held captive in Valencia, where the Moorish queen Zulima, in love with him, frees him and showers him with wealth. When he returns to Teruel, Isabel has just married Don Rodrigo de Azagra, misled by the news of his death. Marsilla dies of grief believing she rejects him, and Isabel dies over his body. This edition, by G. W. Umphrey (1920), has an introduction, notes and vocabulary in English."},
      porque: {"es":"Para quien disfruta del drama romántico y de las historias de amor que acaban en tragedia. Conviene leerlo en voz alta, porque su fuerza está en el verso, y con las notas de la edición, que están en inglés. Es una buena puerta al teatro español del siglo XIX.","en":"For anyone who enjoys Romantic drama and love stories that end in tragedy. It is best read aloud, because its strength lies in the verse, and with the notes of the edition, which are in English. It is a good gateway to nineteenth-century Spanish theatre."},
      imagen: {"src": "img/portadas/hartzenbusch-los-amantes-de-teruel.jpg", "credito": {"es": "Antonio Muñoz Degrain, «Los amantes de Teruel», 1884", "en": "Antonio Muñoz Degrain, «The Lovers of Teruel», 1884"}, "url": "https://commons.wikimedia.org/wiki/File:Los_amantes_de_Teruel_(Mu%C3%B1oz_Degrain).jpg"},
      citas: [
        "El cielo que en la vida nos aparta, / nos unirá en la tumba.",
        "«Para ti (sollozando me decías), / o si no, para Dios.»",
        "Yo con ella, por ella, para ella / viví... Sin ella, sin su amor, me falta / aire que respirar...",
        "Tuya fuí, tuya soy: en pos del tuyo / mi enamorado espíritu se lanza.",
        "Juntos aquí nos desterró la mano / que gozo y pena distribuye sabia: / juntos al fin de la mortal carrera / nos toca ver la celestial morada."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/10909.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/10909"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 10909: edición de G. W. Umphrey, Heath's Modern Language Series, 1920, sobre el texto de Adolf Kressner (Leipzig, 1887) (dominio público)", "url": "https://www.gutenberg.org/ebooks/10909"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/los-amantes-de-teruel"},
      parecidos: ["zorrilla-don-juan-tenorio", "duque-de-rivas-don-alvaro", "lope-el-caballero-de-olmedo"]
    },
    {
      id: "lope-de-vega-la-moza-de-cantaro",
      titulo: "La moza de cántaro",
      autor: "Lope de Vega",
      anio: "c. 1625",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "Comedia escrita hacia 1625 y revisada en 1632. En Ronda, doña María mata en la cárcel a don Diego, que había abofeteado a su padre, don Bernardo, y huye a Madrid disfrazada de criada. Con el nombre de Isabel sirve a un indiano y a una viuda, y se gana el pan acarreando agua como moza de cántaro. Allí la conoce don Juan, un caballero que la ama aunque la cree de humilde cuna y prefiere su amor a la riqueza. Al final María revela quién es y la comedia termina en boda. Esta edición, de Madison Stathers (1913), trae introducción y notas en inglés.", "en": "A comedy written around 1625 and revised in 1632. In Ronda, doña María kills Don Diego in prison, because he had slapped her father, Don Bernardo, and flees to Madrid disguised as a maid. Under the name Isabel she serves a returned colonial and a widow, and earns her bread carrying water as a water-girl. There she meets Don Juan, a gentleman who loves her although he thinks her of humble birth, and who prefers her love to wealth. In the end María reveals who she is and the comedy ends in a wedding. This edition, by Madison Stathers (1913), has an introduction and notes in English."},
      porque: {"es":"Para quien se anime a un primer Lope de Vega: la trama es ágil, con enredo, disfraz y criados graciosos, y el verso se sigue bien en voz alta. Conviene leerla con las notas del editor, que están en inglés, y fijarse en una protagonista que decide por sí misma. Ten en cuenta que hay una venganza con muerte, enredos de amor y algunas bromas picantes de los criados.","en":"For anyone ready for a first Lope de Vega: the plot is brisk, with intrigue, disguise and comic servants, and the verse is easy to follow aloud. It is best read with the editor's notes, which are in English, noticing a heroine who makes her own decisions. Be aware that it contains a revenge killing, love intrigues and some risqué jokes from the servants."},
      imagen: {"src": "img/portadas/lope-de-vega-la-moza-de-cantaro.jpg", "credito": {"es": "Francisco de Goya, «La aguadora», 1808-1812", "en": "Francisco de Goya, «The Water Carrier», 1808-1812"}, "url": "https://commons.wikimedia.org/wiki/File:Francisco_de_Goya_y_Lucientes_-_The_Water_Carrier_-_Google_Art_Project.jpg"},
      citas: [
        "Una moza de cántaro y del río, / Más limpia que la plata que en él lleva, / Recién herrada de chinela nueva, / Honor del devantal, reina del brío;",
        "Que si tienes nobleza y hermosura, / Del cántaro por armas pienso honrarme;",
        "Nací con esta arrogancia. / No me puedo sujetar, / Si es sujetarse el casar.",
        "Herrado traigo, María, / El rostro con cinco letras, / Esclavo soy de la infamia, / Cautivo soy de la afrenta."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/23206.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/23206"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 23206: edición de Madison Stathers, con introducción y notas, sobre el texto de las Comedias escogidas de Hartzenbusch (Henry Holt and Company, 1913) (dominio público)", "url": "https://www.gutenberg.org/ebooks/23206"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-moza-de-cantaro"},
      parecidos: ["lope-de-vega-la-dama-boba", "lope-de-vega-el-perro-del-hortelano", "lope-de-vega-peribanez"]
    },
    {
      id: "palacio-valdes-la-espuma",
      titulo: "La espuma",
      autor: "Armando Palacio Valdés",
      anio: "1890",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Novela de Armando Palacio Valdés sobre la alta sociedad de Madrid en el siglo XIX, con sus salones, bailes y cenas. Clementina, hija natural del rico financiero Salabert, duque de Requena, está casada con Osorio; su amante, el elegante Pepe Castro, se propone casarse con la rica Esperancita Calderón. Raimundo Alcázar, un joven entomólogo tímido y sin fortuna, se enamora de Clementina, que lo atiende cada vez menos, ocupada en sus propias ambiciones. Con ironía, el autor muestra una sociedad que cuida las apariencias, el dinero y el apellido, y en la que quienes aman de verdad, como Raimundo, salen perdiendo.", "en": "A novel by Armando Palacio Valdés about high society in nineteenth-century Madrid, with its drawing rooms, balls and dinners. Clementina, the natural daughter of the wealthy financier Salabert, Duke of Requena, is married to Osorio; her lover, the elegant Pepe Castro, plans to marry the rich Esperancita Calderón. Raimundo Alcázar, a shy and penniless young entomologist, falls in love with Clementina, who pays him less and less attention, busy with her own ambitions. With irony, the author shows a society devoted to appearances, money and family name, in which those who truly love, like Raimundo, end up the losers."},
      porque: {"es": "Para quien disfruta la novela de costumbres, con muchos personajes y mucha ironía, y quiere ver cómo era por dentro la alta sociedad madrileña. Se lee con facilidad, capítulo a capítulo, y conviene fijarse en cómo cada personaje trata el dinero y las apariencias. Ten en cuenta que hay adulterios y una reunión de salón donde el autor retrata con ironía una piedad más de costumbre que de convicción.", "en": "For readers who enjoy novels of manners, with many characters and plenty of irony, and who want to see Madrid's high society from the inside. It reads easily, chapter by chapter, and it pays to notice how each character treats money and appearances. Be aware that there are adulterous affairs and a drawing-room gathering in which the author ironically portrays a piety of habit rather than conviction."},
      imagen: {"src": "img/portadas/palacio-valdes-la-espuma.jpg", "credito": {"es": "Raimundo de Madrazo, «Preparándose para el baile de disfraces», s. f.", "en": "Raimundo de Madrazo, «Preparing for the Costume Ball», n.d."}, "url": "https://commons.wikimedia.org/wiki/File:Raimundo_Madrazo_-_Preparing_for_the_Costume_Ball.jpg"},
      citas: [
        "El caudal de su padre había crecido como la espuma.",
        "Muero satisfecha sabiendo que vas a deberme un poco de felicidad.",
        "Así murió la duquesa de Requena. ¡Dejadla, dejadla partir!"
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/11529.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/11529"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 11529: tomo VII de las Obras completas de Armando Palacio Valdés, 1922 (dominio público)", "url": "https://www.gutenberg.org/ebooks/11529"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-espuma"},
      parecidos: ["coloma-pequeneces", "pardo-bazan-la-quimera", "pereda-pedro-sanchez"]
    },
    {
      id: "valera-juanita-la-larga",
      titulo: "Juanita la Larga",
      autor: "Juan Valera",
      anio: "1895",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Novela de costumbres ambientada en Villalegre, un pueblo vinatero de Andalucía donde manda el cacique don Andrés Rubio y gobierna en la práctica su secretario, don Paco, viudo de cincuenta y tres años. Juanita, hija ilegítima de la trabajadora y austera Juana la Larga, es hermosa y lista, y tiene que defenderse de las hablillas del pueblo y de los pretendientes. Doña Inés, hija de don Paco, quiere verla monja; Juanita, que no tiene vocación, responde con ingenio y buen humor. Valera retrata con humor suave la política de pueblo, las envidias y las diferencias de clase, y la historia termina en boda.", "en": "A novel of manners set in Villalegre, a wine-growing town in Andalusia ruled by the local boss, don Andrés Rubio, and run in practice by his secretary, don Paco, a fifty-three-year-old widower. Juanita, the illegitimate daughter of the hard-working and austere Juana la Larga, is beautiful and clever, and must fend off village gossip and her suitors. Doña Inés, don Paco's daughter, wants to see her become a nun; Juanita, who has no vocation, answers with wit and good humor. Valera portrays with gentle humor small-town politics, envy and class differences, and the story ends in a wedding."},
      porque: {"es": "Para quien busca una novela amable y bien escrita, con un pueblo andaluz lleno de personajes y una protagonista que se las arregla sola. Es lectura de tarde tranquila: la trama avanza despacio y lo mejor está en las conversaciones y en el humor de Valera. Ten en cuenta que el origen ilegítimo de Juanita y las intrigas del pueblo son tema central, y que el autor trata con ironía la idea de que una joven deba hacerse monja por conveniencia de otros.", "en": "For readers who want a pleasant, well-written novel, with an Andalusian town full of characters and a heroine who manages on her own. It suits a quiet afternoon: the plot moves slowly and the best of it lies in the conversations and Valera's humor. Be aware that Juanita's illegitimate birth and the town's intrigues are central themes, and that the author treats with irony the idea that a young woman should become a nun to suit others."},
      imagen: {"src": "img/portadas/valera-juanita-la-larga.jpg", "credito": {"es": "Gonzalo Bilbao, «Modista sevillana», 1904", "en": "Gonzalo Bilbao, «Seville Seamstress», 1904"}, "url": "https://commons.wikimedia.org/wiki/File:Modista_sevillana_-_Gonzalo_Bilbao.jpg"},
      citas: [
        "Reza el refrán, que honra y provecho no caben en un saco",
        "se contentó y se aquietó con ser el cacique, o más bien el César o el emperador de Villalegre, donde ejercía mero y mixto imperio y donde le acataban todos obedeciéndole gustosos.",
        "Dios la ha hecho hermosísima, y casi, casi estoy por decir que no sólo tiene derecho, sino que tiene el deber de acicalarse y de realzar y mostrar la hermosura que Dios le ha dado.",
        "Los dineros son la Tarifa de mi mujer, y no los entregará aunque me degolléis.",
        "Yo no quiero cortarme el pelo y regalárselo a doña Inés. Un esportón de basura será lo que yo le regale."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/16484.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/16484"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 16484: Salvat Editores, Biblioteca Básica Salvat, con prólogo de Paulino Garagorri (Estella, 1982-1983), texto de la obra en dominio público", "url": "https://www.gutenberg.org/ebooks/16484"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/juanita-la-larga"},
      parecidos: ["fernan-caballero-la-gaviota", "fernan-caballero-el-alcazar-de-sevilla", "pereda-pedro-sanchez"]
    },
    {
      id: "quiroga-cuentos-de-amor-de-locura-y-de-muerte",
      titulo: "Cuentos de amor de locura y de muerte",
      autor: "Horacio Quiroga",
      anio: "1917",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Dieciocho cuentos de Horacio Quiroga, publicados en 1917, que giran en torno al amor, la locura y la muerte, con la selva de Misiones y la ciudad rioplatense de fondo. Una joven recién casada se debilita sin que nadie sepa por qué (El almohadón de pluma); un hombre mordido por una víbora intenta llegar a ayuda por el río (A la deriva); cuatro hermanos con grave discapacidad mental y sus padres viven una tragedia doméstica (La gallina degollada); dos peones de obraje vuelven a Posadas tras meses de trabajo en el monte (Los mensú). Otros relatos cuentan noviazgos, rupturas y obsesiones, con un estilo directo y sin adornos.", "en": "Eighteen stories by Horacio Quiroga, published in 1917, about love, madness and death, set against the jungle of Misiones and the cities of the River Plate. A young bride grows weaker for no apparent reason (The Feather Pillow); a man bitten by a snake tries to reach help by river (Adrift); four brothers with severe mental disability and their parents live through a domestic tragedy (The Decapitated Hen); two lumber-camp laborers return to Posadas after months of work in the forest (The Mensú). Other tales tell of courtships, breakups and obsessions, in a direct style without ornament."},
      porque: {"es": "Para quien quiere entrar en Quiroga y en el mejor cuento rioplatense: relatos cortos y tensos, que se leen cada uno en una sentada. Conviene leerlos de a uno, no de corrido, porque varios dejan a propósito un mal sabor. Ten en cuenta que hay muertes violentas, locura, escenas crudas y un cuento sobre la adicción a la cocaína.", "en": "For readers who want to start with Quiroga and the best of River Plate short fiction: short, tense stories, each read in one sitting. They are best read one at a time rather than straight through, because several leave a bad taste on purpose. Be aware that there are violent deaths, madness, raw scenes and one story about cocaine addiction."},
      imagen: {"src": "img/portadas/quiroga-cuentos-de-amor-de-locura-y-de-muerte.jpg", "credito": {"es": "Henri Rousseau, «La encantadora de serpientes», 1907", "en": "Henri Rousseau, «The Snake Charmer», 1907"}, "url": "https://commons.wikimedia.org/wiki/File:Henri_Rousseau,_known_as_le_Douanier_-_The_Snake_Charmer_-_Google_Art_Project.jpg"},
      citas: [
        "Su luna de miel fué un largo escalofrío.",
        "El hombre pisó algo blanduzco, y en seguida sintió la mordedura en el pie.",
        "Tengo en el Salto Oriental dos primos, hoy hombres ya, que a sus doce años, y en consecuencia de profundas lecturas de Julio Verne, dieron en la rica empresa de abandonar su casa para ir a vivir al monte.",
        "Kassim era un hombre enfermizo, joyero de profesión, bien que no tuviera tienda establecida."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/13507.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/13507"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 13507: edición de 1917 (el texto no declara ciudad ni editorial; dominio público)", "url": "https://www.gutenberg.org/ebooks/13507"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/cuentos-de-amor-de-locura-y-de-muerte"},
      parecidos: ["quiroga-cuentos-de-la-selva", "poe-el-gato-negro", "poe-el-barril-de-amontillado"]
    },
    {
      id: "pereda-escenas-montanesas",
      titulo: "Escenas montañesas",
      autor: "José María de Pereda",
      anio: "1864",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Colección de cuadros de costumbres de Santander y de la Montaña cántabra, publicada por primera vez en 1864 y reunida aquí en el tomo V de las Obras completas de Pereda (Madrid, 1919). Reúne dieciocho piezas breves: el raquero que crece entre los barcos del Muelle de las Naos, la costurera, la noche de Navidad en una casa de labradores, la leva que arranca a los pescadores de sus hogares, los bailes del campo y los retratos de marineros. Pereda cuenta con humor y con cariño la vida de los aldeanos y los marinos, y la contrapone a la afectación de la ciudad. El habla de los personajes va escrita tal como suena en la Montaña.", "en": "A collection of sketches of everyday life in Santander and the mountains of Cantabria, first published in 1864 and gathered here in volume V of Pereda's Complete Works (Madrid, 1919). It brings together eighteen short pieces: the raquero who grows up among the ships of the Muelle de las Naos, the seamstress, Christmas Eve in a farming household, the levy that drags fishermen from their homes, village dances and portraits of sailors. Pereda describes the life of villagers and seamen with humour and affection, and sets it against the affectation of the city. The characters' speech is written as it sounds in the Montaña."},
      porque: {"es": "Para quien disfruta de las estampas de pueblo y del castellano de otro tiempo, con su humor y sus palabras de la tierra. No tiene una trama única: conviene leerlo de a un cuadro por vez, y el habla de los aldeanos, escrita como suena, pide un poco de paciencia al principio. Es una buena puerta de entrada a Pereda antes de sus novelas largas.", "en": "For readers who enjoy village sketches and the Spanish of another age, with its humour and local words. There is no single plot: it is best read one sketch at a time, and the villagers' speech, written as it sounds, asks for a little patience at first. It is a good way into Pereda before his long novels."},
      imagen: {"src": "img/portadas/pereda-escenas-montanesas.jpg", "credito": {"es": "Darío de Regoyos, «El aguacero. Bahía de Santoña», h. 1880-1885", "en": "Darío de Regoyos, “The downpour. Santoña Bay”, c. 1880-1885"}, "url": "https://commons.wikimedia.org/wiki/File:(Barcelona)_Darío_de_Regoyos_-_The_downpour._Santoña_Bay_-_Museu_Nacional_d'Art_de_Catalunya.jpg"},
      citas: [
        "Las plantas del Norte se marchitan con el sol de los trópicos.",
        "El sencillo aldeano de nuestros campos, tan risueño y expansivo entre los suyos, enmudece y se apena en medio del bullicio de la ciudad.",
        "Á la desnuda campiña parece que se la ve tiritar de frío; las chimeneas de la barriada lanzan á borbotones el humo que se lleva rápido el helado norte, dejando en cambio algunos copos de nieve.",
        "la casa de una persona acomodada de aldea es más espaciosa, y hasta más cómoda, que la mejor de la ciudad."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/12627.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/12627"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 12627: Obras completas de D. José M. de Pereda, tomo V, Madrid, 1919 (dominio público)", "url": "https://www.gutenberg.org/ebooks/12627"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/escenas-montanesas"},
      parecidos: ["pereda-pedro-sanchez", "fernan-caballero-la-gaviota", "galdos-marianela"]
    },
    {
      id: "pereda-los-hombres-de-pro",
      titulo: "Los hombres de pro",
      autor: "José María de Pereda",
      anio: "1872",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Novela satírica sobre la ambición política en la España del siglo XIX. Simón Cerojo, soldado licenciado casado con una moza vanidosa, abre una tienda en su aldea, se enriquece y se muda a la ciudad. Convertido en don Simón, se deja convencer de que un hombre de su fortuna debe ser diputado, y se lanza a una campaña en la que los caciques de los pueblos le sacan dinero a cambio de votos. Ya en Madrid, su familia se enreda con un joven diplomático que corteja a su hija Julieta, y una quiebra se lleva dos tercios de su fortuna. Esta edición es el tomo I de las Obras completas de Pereda (Madrid, 1921), con prólogo de Menéndez y Pelayo.", "en": "A satirical novel about political ambition in nineteenth-century Spain. Simón Cerojo, a discharged soldier married to a vain young woman, opens a shop in his village, grows rich and moves to the city. Now addressed as don Simón, he lets himself be persuaded that a man of his fortune ought to be a deputy, and launches a campaign in which the local bosses of the villages drain his money in exchange for votes. Once in Madrid, his family gets tangled up with a young diplomat who courts his daughter Julieta, and a bankruptcy takes away two thirds of his fortune. This edition is volume I of Pereda's Complete Works (Madrid, 1921), with a preface by Menéndez y Pelayo."},
      porque: {"es": "Para quien quiere ver la política española del siglo XIX contada con humor y sin solemnidad, por alguien que conoce bien a los aldeanos y a los aspirantes a cargo. Es una novela ágil, de capítulos cortos y mucho diálogo. Conviene leerla pensando cuánto de lo que cuenta sigue pasando en cualquier elección.", "en": "For readers who want to see nineteenth-century Spanish politics told with humour and without solemnity, by someone who knows villagers and office-seekers well. It is a brisk novel, with short chapters and plenty of dialogue. It is worth reading while asking how much of what it describes still happens at any election."},
      imagen: {"src": "img/portadas/pereda-los-hombres-de-pro.jpg", "credito": {"es": "Carl Spitzweg, «El escribiente», h. 1880", "en": "Carl Spitzweg, “The Clerk”, c. 1880"}, "url": "https://commons.wikimedia.org/wiki/File:Carl_Spitzweg_-_Der_Schreiber.jpg"},
      citas: [
        "En el tal pueblo todos los vecinos eran pobres, incluso el señor cura, que se remendaba sus propios calzones y se aderezaba las cuatro patatas y pocas más alubias con que se alimentaba cada día.",
        "Todos dije, y dije mal: todos menos uno.",
        "la vida regalona y el apego a las comodidades del rico Peñascales, habían enervado los bríos y arrugado el corazón del apuesto cortejante de la arisca Juana.",
        "El mal no está en que, por casualidad, salga de un mal tabernero un buen ministro, o un gran alcalde, o un perfecto modelo de hombres de sociedad; la desgracia de España, la del mundo actual, consiste en que quieran ser ministros todos los taberneros"
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/14995.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/14995"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 14995: Obras completas de D. José M. de Pereda, tomo I, sexta edición, Madrid, Librería General de Victoriano Suárez, 1921 (dominio público)", "url": "https://www.gutenberg.org/ebooks/14995"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/los-hombres-de-pro"},
      parecidos: ["pereda-pedro-sanchez", "coloma-pequeneces", "pardo-bazan-la-quimera"]
    },
    {
      id: "pereda-penas-arriba",
      titulo: "Peñas arriba",
      autor: "José María de Pereda",
      anio: "1895",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Marcelo, un joven ocioso de Madrid, recibe cartas de su tío don Celso, que desde su casona de las montañas de Cantabria, ya viejo y enfermo, le pide que vaya a vivir con él. Marcelo acepta y hace el viaje a caballo hasta el valle de Tablanca, donde conoce al cura don Sabas, al médico Neluco y al guía Chisco, y a las gentes de las aldeas. La vida del valle, con su trabajo, sus fiestas y sus peligros, lo va transformando. Decide casarse con Lituca, y un epílogo escrito años después da cuenta de la felicidad de la casa. Pereda dedica el libro a la memoria de su hijo Juan Manuel.", "en": "Marcelo, an idle young man from Madrid, receives letters from his uncle don Celso, who, old and ill in his big house in the mountains of Cantabria, asks him to come and live with him. Marcelo agrees and rides to the valley of Tablanca, where he meets the parish priest don Sabas, the doctor Neluco, the guide Chisco and the people of the villages. Life in the valley, with its work, its feasts and its dangers, gradually changes him. He decides to marry Lituca, and an epilogue written years later tells of the happiness of the household. Pereda dedicates the book to the memory of his son Juan Manuel."},
      porque: {"es": "Para quien siente que la ciudad lo ha dejado sin raíces y quiere ver cómo un hombre se rehace en un lugar pequeño y duro. Es una novela larga y pausada, con descripciones minuciosas de la sierra y un lenguaje montañés que se agradece leer sin prisa. Conviene leerla por tramos, atendiendo más al paisaje y a las personas que a la intriga.", "en": "For readers who feel the city has left them without roots and want to see a man rebuild himself in a small, hard place. It is a long, unhurried novel, with careful descriptions of the mountains and a regional speech that is best read without haste. It is best read in stretches, paying more attention to landscape and people than to plot."},
      imagen: {"src": "img/portadas/pereda-penas-arriba.jpg", "credito": {"es": "Carlos de Haes, «Montañas de Asturias», 1872", "en": "Carlos de Haes, “Mountains in Asturias”, 1872"}, "url": "https://commons.wikimedia.org/wiki/File:Carlos_de_Haes_-_Mountains_in_Asturias_-_Google_Art_Project.jpg"},
      citas: [
        "Las razones en que mi tío fundaba la tenacidad de su empeño eran muy juiciosas, y me las iba enviando por el correo, escritas con mano torpe, pluma de ave, tinta rancia, letras gordas y anticuada ortografía, en papel de barbas comprado en el estanquillo del lugar.",
        "¿qué mejor nido que este vallecito abrigado y recóndito en que tan cercanos se ven, se sienten y se admiran los prodigios de la Naturaleza, y la inmensidad, la omnipotencia y la misericordia de su Creador?",
        "Porque tan cabal, tan intensa, tan continua ha sido mi felicidad en ese tiempo, que a veces me espantan los temores de que no haya sido mi gratitud tan grande como el beneficio recibido"
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/24127.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg", "url": "https://www.gutenberg.org/ebooks/24127"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 24127: el texto no declara la edición impresa que sigue (dominio público)", "url": "https://www.gutenberg.org/ebooks/24127"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/penas-arriba"},
      parecidos: ["pereda-pedro-sanchez", "galdos-marianela", "fernan-caballero-la-gaviota"]
    },
    {
      id: "palma-tradiciones-peruanas",
      titulo: "Tradiciones peruanas (selección)",
      autor: "Ricardo Palma",
      anio: "1872",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Selección de veintisiete tradiciones de Ricardo Palma, relatos breves que mezclan historia, leyenda y humor sobre el Perú del virreinato. Este texto de Project Gutenberg no es la obra completa, que Palma fue publicando en varias series: incluye «Los duendes del Cuzco», «Los polvos de la condesa», «El corregidor de Tinta», «Una excomunión famosa» y «La llorona del Viernes Santo», entre otras. Cada pieza parte de un suceso o rumor de Lima, el Cuzco o el Callao, con virreyes, frailes, corregidores y mujeres de carácter, y lo cuenta con tono de conversación y burla fina. Palma avisa cuánto hay de documento y cuánto de relato del pueblo. El texto no declara de qué edición impresa procede.", "en": "A selection of twenty-seven traditions by Ricardo Palma, short tales that mix history, legend and humour about viceregal Peru. This Project Gutenberg text is not the complete work, which Palma published in several series: it includes “Los duendes del Cuzco”, “Los polvos de la condesa”, “El corregidor de Tinta”, “Una excomunión famosa” and “La llorona del Viernes Santo”, among others. Each piece starts from an event or rumour of Lima, Cuzco or Callao, with viceroys, friars, magistrates and strong-willed women, and tells it in a conversational tone with gentle mockery. Palma points out how much comes from documents and how much from popular storytelling. The text does not state which printed edition it comes from."},
      porque: {"es": "Para quien quiere conocer el Perú virreinal por historias cortas y entretenidas, que se leen sueltas y en cualquier orden. Palma escribe como quien conversa, con refranes, ironía y picardía, y conviene recordar que mezcla documentos reales con relatos populares. Ten en cuenta que hay burlas a frailes y clérigos, chistes sobre las devociones de la época y algún relato de vida licenciosa.", "en": "For readers who want to know viceregal Peru through short, entertaining stories that can be read singly and in any order. Palma writes like someone chatting, with proverbs, irony and mischief, and it is worth remembering that he mixes real documents with popular tales. Keep in mind that there are jibes at friars and clergy, jokes about the devotions of the time and the odd tale of a licentious life."},
      imagen: {"src": "img/portadas/palma-tradiciones-peruanas.jpg", "credito": {"es": "Pancho Fierro, «Yendo a la iglesia: dama y dueña», h. 1850-1860", "en": "Pancho Fierro, “Going to church: lady and duenna”, c. 1850-1860"}, "url": "https://commons.wikimedia.org/wiki/File:Going_to_church_-_Pancho_Fierro-restored.jpg"},
      citas: [
        "Esta tradición no tiene otra fuente de autoridad que el relato del pueblo.",
        "Hechas las salvedades anteriores, en descargo de mi conciencia de cronista, pongo punto redondo y entro en materia.",
        "En verdad que es el más joven de los virreyes que hasta hoy han ido a Indias; pero en Esquilache hay cabeza, y más que cabeza brazo fuerte.",
        "Amigo mío, lo hecho está bien hecho; y mejor andaría el mundo si, en casos dados, no fuesen leguleyos trapisondistas y demás cuervos de Temis, sino duendes, los que administrasen justicia.",
        "El infeliz ignoraba que el dinero no es monje cartujo que gusta de estar guardado y criar moho, y que es un libertino que se desvive por andar al aire libre y de mano en mano."
      ],
      archivos: {},
      externos: [{"formato": "epub", "texto": "Project Gutenberg, selección de 27 tradiciones", "url": "https://www.gutenberg.org/ebooks/21282.epub3.images"}, {"formato": "web", "texto": "Project Gutenberg, selección de 27 tradiciones", "url": "https://www.gutenberg.org/ebooks/21282"}],
      fuente: {"texto": "Project Gutenberg, libro n.º 21282: selección de 27 tradiciones; el texto no declara la edición impresa que sigue (dominio público)", "url": "https://www.gutenberg.org/ebooks/21282"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/tradiciones-peruanas"},
      parecidos: ["irving-cuentos-de-la-alhambra", "cervantes-novelas-ejemplares", "acosta-historia-natural-y-moral-de-las-indias"]
    },
    {
      id: "doyle-las-aventuras-de-sherlock-holmes",
      titulo: "Las aventuras de Sherlock Holmes",
      autor: "Arthur Conan Doyle (trad. anónima, 1909, y Proyecto Fénix)",
      anio: "1892",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Doce casos de Sherlock Holmes contados por su amigo, el doctor Watson, desde el departamento de la calle Baker. Un rey de Bohemia que teme un escándalo, un prestamista pelirrojo contratado para copiar una enciclopedia, una joven aterrada por un silbido nocturno, un ganso de Navidad que esconde una piedra preciosa: cada visita trae un enigma que Holmes resuelve observando lo que los demás solo ven. Son los cuentos que hicieron famoso al detective, publicados en The Strand Magazine entre 1891 y 1892.", "en": "Twelve Sherlock Holmes cases told by his friend Dr. Watson from their rooms in Baker Street. A king of Bohemia who fears a scandal, a red-headed pawnbroker hired to copy out an encyclopedia, a young woman terrified by a whistle in the night, a Christmas goose that hides a precious stone: each visitor brings a puzzle that Holmes solves by observing what others merely see. These are the stories that made the detective famous, first published in The Strand Magazine in 1891 and 1892."},
      porque: {"es": "Cuentos breves que se leen de una sentada y enseñan a mirar con atención, a no conformarse con lo obvio y a razonar paso a paso. Holmes defiende al débil y a veces prefiere la clemencia al castigo. Buena puerta de entrada al relato policial para jóvenes y adultos.", "en": "Short stories that can each be read in one sitting and that teach you to look carefully, distrust the obvious and reason step by step. Holmes stands up for the weak and sometimes prefers mercy to punishment. A good way into detective fiction for young readers and adults alike."},
      imagen: {"src": "img/portadas/doyle-las-aventuras-de-sherlock-holmes.jpg", "credito": {"es": "Sidney Paget, «Adiós, y tenga valor», ilustración de «La banda de lunares», 1892", "en": "Sidney Paget, «Good-bye, and be brave», illustration for «The Speckled Band», 1892"}, "url": "https://commons.wikimedia.org/wiki/File:Sidney_Paget_-_The_Adventure_of_the_Speckled_Band_01.jpg"},
      citas: [
        "Usted ve y no observa: la diferencia está clara.",
        "La vida es infinitamente más extraña de cuanto podía hacerla la inventiva humana.",
        "Nada hay más engañoso que un hecho obvio",
        "Supongo que con esto encubro un delito, pero es muy posible también que salve un alma.",
        "No puedo hacer ladrillos sin arcilla"
      ],
      archivos: {"epub": "libros/doyle-las-aventuras-de-sherlock-holmes.epub", "pdf": "libros/doyle-las-aventuras-de-sherlock-holmes.pdf"},
      fuente: {"texto": "Traducción anónima, Aventuras de Sherlock Holmes, tomo I, Buenos Aires, Biblioteca de La Nación, 1909, en es.wikisource.org (dominio público), y texto inglés de The Adventures of Sherlock Holmes, Londres, 1892 (dominio público)", "url": "https://es.wikisource.org/wiki/Aventuras_de_Sherlock_Holmes_(Tomo_I)"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/aventuras-de-sherlock-holmes"},
      editorial: {"es": "Edición digital de Proyecto Fénix: seis cuentos en la traducción anónima de 1909, cotejada con el original y corregida, y seis traducidos del inglés por Proyecto Fénix. Edición al cuidado de Benjamín Ormazábal.", "en": "Proyecto Fénix digital edition: six stories in the anonymous 1909 translation, checked against the original and corrected, and six translated from English by Proyecto Fénix. Edited by Benjamín Ormazábal."},
      parecidos: ["doyle-el-sabueso-de-los-baskerville", "poe-la-carta-robada", "chesterton-the-innocence-of-father-brown"]
    },
    {
      id: "homero-la-odisea",
      titulo: "La Odisea",
      autor: "Homero (trad. Luis Segalá y Estalella)",
      anio: "-720",
      idioma: "es",
      categoria: "poesia",
      recomendado: false,
      resumen: {"es": "La Odisea narra el regreso de Ulises a Ítaca tras la guerra de Troya. Mientras su hijo Telémaco busca noticias de él y su esposa Penélope resiste a los pretendientes que se han instalado en el palacio, Ulises vaga durante diez años por el mar: el cíclope Polifemo, Circe, las sirenas, Escila y Caribdis, el descenso al país de los muertos y los años en la isla de Calipso. Llega por fin a su patria disfrazado de mendigo, se da a conocer a los suyos y recupera su casa.", "en": "The Odyssey tells of Odysseus' return to Ithaca after the Trojan War. While his son Telemachus looks for news of him and his wife Penelope holds out against the suitors who have settled in the palace, Odysseus wanders the sea for ten years: the Cyclops Polyphemus, Circe, the Sirens, Scylla and Charybdis, the descent to the land of the dead and the years on Calypso's island. He finally reaches his homeland disguised as a beggar, makes himself known to his family and recovers his house."},
      porque: {"es": "Para quien disfruta de las aventuras, los viajes y los monstruos de la mar, desde Salgari hasta Tolkien: es el viaje más antiguo y más contado de la literatura. Detrás de cada peligro hay una virtud que se pone a prueba: la astucia, la paciencia, la fidelidad y el amor al hogar. Se lee por episodios, y los más famosos (el cíclope, las sirenas) se pueden leer solos.", "en": "For anyone who enjoys adventures, journeys and sea monsters, from Salgari to Tolkien: it is the oldest and most retold voyage in literature. Behind every danger a virtue is put to the test: cunning, patience, fidelity and love of home. It is read in episodes, and the most famous ones (the Cyclops, the Sirens) can be read on their own."},
      imagen: {"src": "img/portadas/homero-la-odisea.jpg", "credito": {"es": "John William Waterhouse, «Ulises y las sirenas», 1891", "en": "John William Waterhouse, «Ulysses and the Sirens», 1891"}, "url": "https://commons.wikimedia.org/wiki/File:John_William_Waterhouse_-_Ulysses_and_the_Sirens_-_Google_Art_Project.jpg"},
      citas: [
        "Háblame, Musa, de aquel varón de multiforme ingenio que, después de destruir la sacra ciudad de Troya, anduvo peregrinando larguísimo tiempo",
        "vió las poblaciones y conoció las costumbres de muchos hombres",
        "Tan mal procede con el huésped quien le incita á que se vaya cuando no quiere irse, como el que lo detiene si le urge partir.",
        "más vale usar de moderación en todas las cosas."
      ],
      archivos: {"epub": "libros/homero-la-odisea.epub", "pdf": "libros/homero-la-odisea.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 58221 (dominio público), traducción de Luis Segalá y Estalella, Barcelona, Montaner y Simón, 1910", "url": "https://www.gutenberg.org/ebooks/58221"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-odisea"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["homero-la-iliada", "dante-la-divina-comedia", "ercilla-la-araucana"]
    },
    {
      id: "porter-the-scottish-chiefs",
      titulo: "The Scottish Chiefs",
      autor: "Jane Porter",
      anio: "1810",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "En 1296 Escocia se ha rendido al rey Eduardo I de Inglaterra y sus nobles han jurado vasallaje. William Wallace vive retirado en Ellerslie con su esposa Marion, hasta que un oficial inglés la asesina. Wallace levanta a los escoceses contra el invasor, vence en Stirling y llega a gobernar el reino como regente, pero los celos y la ambición de los grandes señores lo traicionan. La novela, un clásico de la narrativa histórica de aventuras, sigue sus campañas, la lealtad de sus amigos, el amor de lady Helen Mar y su final en Londres.", "en": "In 1296 Scotland has surrendered to King Edward I of England and its nobles have sworn fealty. William Wallace lives in retirement at Ellerslie with his wife Marion, until an English officer murders her. Wallace rouses the Scots against the invader, wins at Stirling and comes to govern the kingdom as regent, but the jealousy and ambition of the great lords betray him. The novel, a classic of historical adventure fiction, follows his campaigns, the loyalty of his friends, the love of Lady Helen Mar and his end in London."},
      porque: {"es": "Para lectores que disfrutan de la épica de un pueblo que se levanta por su libertad, con batallas, traiciones y amistades a prueba de todo. Es la novela que dio a conocer a Wallace al gran público, mucho antes del cine. Es larga y de estilo romántico, y se puede leer por episodios.", "en": "For readers who enjoy the epic of a people rising for their freedom, with battles, betrayals and friendships tested to the limit. It is the novel that made Wallace known to the wider public, long before the cinema. It is long and romantic in style, and can be read in episodes."},
      imagen: {"src": "img/portadas/porter-the-scottish-chiefs.jpg", "credito": {"es": "Daniel Maclise, «El juicio de sir William Wallace», h. 1840", "en": "Daniel Maclise, «The Trial of Sir William Wallace», c. 1840"}, "url": "https://commons.wikimedia.org/wiki/File:Daniel_Maclise,_R.A._-_The_Trial_of_Sir_William_Wallace.jpg"},
      citas: [
        "the spirit of one brave man remained unsubdued.",
        "Scotland seemed proud of her chains.",
        "Too noble to bend his spirit to the usurper, too honest to affect submission",
        "Dearer than life! part of my being! blessed is this union, that mingles thy soul with mine, now, and forever!"
      ],
      archivos: {"epub": "libros/porter-the-scottish-chiefs.epub", "pdf": "libros/porter-the-scottish-chiefs.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 6086 (dominio público), edición de Jane Porter, The Scottish Chiefs (1810)", "url": "https://www.gutenberg.org/ebooks/6086"},
      delibris: null,
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["wallace-ben-hur", "ercilla-la-araucana", "cervantes-don-quijote"]
    },
    {
      id: "cooper-the-pilot",
      titulo: "The Pilot",
      autor: "James Fenimore Cooper",
      anio: "1823",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "The Pilot es una novela de mar ambientada en la guerra de independencia de los Estados Unidos. Un misterioso piloto guía hasta la costa inglesa a una fragata y a una goleta rebeldes, la Ariel, para una misión audaz: rescatar a unos oficiales prisioneros y a las jóvenes que retiene en una abadía un coronel leal a la Corona. Entre combates, persecuciones y tempestades destaca el arponero Tom Coffin, un marino viejo, valiente y fiel hasta el final. Cooper escribió con ella la primera gran novela de mar en inglés.", "en": "The Pilot is a sea novel set in the American War of Independence. A mysterious pilot guides a rebel frigate and a schooner, the Ariel, to the English coast on a daring mission: to rescue captive officers and the young women held in an abbey by a colonel loyal to the Crown. Among fights, chases and storms, the harpooner Tom Coffin stands out, an old sailor, brave and faithful to the end. With it Cooper wrote the first great sea novel in English."},
      porque: {"es": "Para quien disfruta de las aventuras de mar y de las historias de patriotas que arriesgan todo por la libertad de su país, como El patriota o Corazón valiente en el cine. Los combates y los temporales están muy bien contados, y la amistad de los marinos es lo mejor del libro. Es una novela larga de estilo clásico, y no es necesario conocer la historia de la época.", "en": "For anyone who enjoys sea adventures and stories of patriots who risk everything for their country's freedom, like the films The Patriot or Braveheart. The fights and the storms are told superbly, and the sailors' friendship is the best of the book. It is a long novel in a classic style, and no knowledge of the period is needed."},
      imagen: {"src": "img/portadas/cooper-the-pilot.jpg", "credito": {"es": "Richard Paton, «El combate entre el Serapis, el Countess of Scarborough y la escuadra de Paul Jones», h. 1780", "en": "Richard Paton, «The action between the Serapis, the Countess of Scarborough and Paul Jones's Squadron», c. 1780"}, "url": "https://commons.wikimedia.org/wiki/File:The_action_between_the_Serapis,_capt._Pearson,_the_Countess_of_Scarborough,_and_Paul_Jones’s_Squadron._R.Paton_-_K325.jpg"},
      citas: [
        "the English shall never get them while old Tom Coffin can blow.",
        "I have lived to bear the banners of the new republic proudly in sight of the three kingdoms",
        "In such a business as this, I would sooner trust Tom Coffin and his harpoon to back me, than the best broadside that ever rattled out of the three decks of a ninety-gun ship.",
        "Give us elbow-room, and the right canvas, Mr. Pilot, and I'll handle the ship like a gentleman's yacht, in this breeze."
      ],
      archivos: {"epub": "libros/cooper-the-pilot.epub", "pdf": "libros/cooper-the-pilot.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 7974 (dominio público), The Pilot: A Tale of the Sea, de J. Fenimore Cooper (1823)", "url": "https://www.gutenberg.org/ebooks/7974"},
      delibris: null,
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["wallace-ben-hur", "ercilla-la-araucana", "cervantes-don-quijote"]
    },
    {
      id: "melville-moby-dick",
      titulo: "Moby Dick",
      autor: "Herman Melville",
      anio: "1851",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Ismael, un joven marino que busca remedio a su melancolía en el mar, se embarca en Nantucket en el ballenero Pequod, cuyo capitán, Ahab, perdió una pierna en un encuentro con una enorme ballena blanca, Moby Dick. Sin que la tripulación lo sepa al principio, el viaje es una cacería: Ahab ha jurado dar con ella y destruirla. Entre capítulos de aventura y capítulos sobre la vida y la ciencia de la caza de ballenas, la novela avanza hacia un enfrentamiento final de tres días, del que Ismael sale como único testigo.", "en": "Ishmael, a young sailor who seeks a cure for his melancholy at sea, ships out of Nantucket on the whaler Pequod, whose captain, Ahab, lost a leg to a huge white whale, Moby Dick. Unknown at first to the crew, the voyage is a hunt: Ahab has sworn to find the whale and destroy it. Between chapters of adventure and chapters on the life and science of whaling, the novel moves toward a final three-day confrontation, from which Ishmael emerges as the only witness."},
      porque: {"es": "Para quien disfruta de las grandes aventuras de mar y de los libros con un personaje inolvidable, como el capitán Ahab y su obsesión. Es un libro largo y a ratos lento, pero lo que cuenta de la vida de los balleneros y del mar es muy vivo, y el final es de los más impresionantes de la literatura. Se puede leer por capítulos cortos.", "en": "For anyone who enjoys great sea adventures and books with an unforgettable character, like Captain Ahab and his obsession. It is a long book and at times slow, but what it tells of the whalers' life and the sea is very alive, and the ending is one of the most impressive in literature. It can be read in short chapters."},
      imagen: {"src": "img/portadas/melville-moby-dick.jpg", "credito": {"es": "J. M. W. Turner, «Balleneros», h. 1845", "en": "J. M. W. Turner, «Whalers», c. 1845"}, "url": "https://commons.wikimedia.org/wiki/File:Joseph_Mallord_William_Turner_(1775-1851)_-_Whalers_-_N00545_-_National_Gallery.jpg"},
      citas: [
        "Call me Ishmael.",
        "It is a way I have of driving off the spleen and regulating the circulation.",
        "I know not all that may be coming, but be it what it will, I’ll go to it laughing.",
        "to the last I grapple with thee; from hell’s heart I stab at thee; for hate’s sake I spit my last breath at thee."
      ],
      archivos: {"epub": "libros/melville-moby-dick.epub", "pdf": "libros/melville-moby-dick.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 2701 (dominio público), Moby Dick; or, The Whale, de Herman Melville (1851)", "url": "https://www.gutenberg.org/ebooks/2701"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/moby-dick"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["stevenson-isla-del-tesoro", "verne-la-vuelta-al-mundo-en-80-dias", "hope-el-prisionero-de-zenda"]
    },
    {
      id: "thompson-canciones-de-hermanas",
      titulo: "Canciones de hermanas",
      autor: "Francis Thompson",
      anio: "1895",
      idioma: "es",
      categoria: "poesia",
      recomendado: false,
      resumen: {"es": "Francis Thompson dedica este poema en dos partes a las hermanas Madeline y Monica Meynell. La primera celebra a Madeline, llamada Sylvia, entre las fiestas de una primavera poblada de duendes y ninfas. La segunda recuerda el encuentro con Monica, medita sobre cómo nace un poema e imagina la futura voz de la niña. La inscripción final dirige la ofrenda a sus padres, Alice y Wilfrid Meynell.", "en": "Francis Thompson dedicates this two-part poem to the sisters Madeline and Monica Meynell. The first celebrates Madeline, called Sylvia, amid the festivities of a spring peopled with elves and nymphs. The second recalls meeting Monica, reflects on how a poem comes to be, and imagines the girl's future voice. The closing inscription addresses the offering to their parents, Alice and Wilfrid Meynell."},
      porque: {"es": "Para quienes disfrutan de la poesía que merece leerse en voz alta. Los estribillos a Sylvia dejan oír los cambios de una misma música, y la segunda parte explora cuánto puede deberle un poema a la voz de otra persona.", "en": "For readers who enjoy poetry worth reading aloud. The refrains to Sylvia let us hear variations on a single tune, while the second part explores how much a poem can owe to another person's voice."},
      imagen: {"src": "img/portadas/thompson-canciones-de-hermanas.jpg", "credito": {"es": "Pierre-Auguste Renoir, «Dos hermanas (En la terraza)», 1881", "en": "Pierre-Auguste Renoir, “Two Sisters (On the Terrace),” 1881"}, "url": "https://commons.wikimedia.org/wiki/File:Pierre-Auguste_Renoir_-_Two_Sisters_(On_the_Terrace)_-_1933.455_-_Art_Institute_of_Chicago.jpg"},
      citas: [
        "De las cumbres ceñidas de nubes del espíritu secreto se precipita el Canto en torrentes vertiginosos.",
        "Este pobre canto que canta de ti, este canto frágil, es solo una concha en espiral recogida de tu mar que aún murmura el lugar donde nació.",
        "Decimos una lección aprendida sin saber cómo, y lo que de nosotros mana mejor lo conoce quien lo oye que quien lo dice.",
        "tú has hecho de la ausencia una presencia más insistente, y tu voz hace su más dulce súplica cuando está muda."
      ],
      archivos: {"epub": "libros/thompson-canciones-de-hermanas.epub", "pdf": "libros/thompson-canciones-de-hermanas.pdf"},
      fuente: {"texto": "Francis Thompson, Sister Songs: An Offering to Two Sisters, Londres, Burns & Oates, 1908 (dominio público). Transcripción cotejada con la primera edición de 1895.", "url": "https://www.gutenberg.org/ebooks/1731"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/sister-songs"},
      editorial: {"es": "Traducción íntegra del inglés en verso libre, preparada con ayuda de inteligencia artificial y cotejada con el original. Edición al cuidado de Benjamín Alcalde G.", "en": "Complete free-verse translation from the English, prepared with AI assistance and checked against the original. Edited by Benjamín Alcalde G."},
      parecidos: ["thompson-shelley", "newman-the-dream-of-gerontius", "belloc-cuentos-moraleja"]
    },
    {
      id: "defoe-robinson-crusoe",
      titulo: "The Life and Adventures of Robinson Crusoe",
      autor: "Daniel Defoe",
      anio: "1719",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Robinson Crusoe, hijo de un comerciante de York, desoye a su padre y se hace a la mar. Tras ser esclavo de unos piratas moros y colono en Brasil, sufre un naufragio y es el único superviviente: queda solo en una isla desierta. Con lo que rescata del barco construye una casa, cultiva trigo, doma cabras, lleva un diario y aprende a dar gracias a Dios. Después de años de soledad descubre la huella de un pie humano en la arena, salva a un salvaje al que llama Viernes y lo convierte en amigo y compañero.", "en": "Robinson Crusoe, the son of a York merchant, ignores his father and goes to sea. After being a slave of Moorish pirates and a planter in Brazil, he is shipwrecked and is the only survivor: he is left alone on a desert island. With what he salvages from the ship he builds a house, grows corn, tames goats, keeps a journal and learns to give thanks to God. After years of solitude he finds the print of a human foot in the sand, saves a savage whom he calls Friday and makes him his friend and companion."},
      porque: {"es": "Para quien disfruta de las aventuras de supervivencia y de ver cómo un hombre solo se ingenia con muy poco. Tiene mucho de aventura y también de examen de conciencia: Crusoe pasa de la rebeldía a la gratitud y a la confianza en la Providencia. Se lee sin dificultad, y los capítulos son cortos.", "en": "For anyone who enjoys survival adventures and watching a man alone make do with very little. It is both an adventure and an examination of conscience: Crusoe moves from rebellion to gratitude and trust in Providence. It reads easily, and the chapters are short."},
      imagen: {"src": "img/portadas/defoe-robinson-crusoe.jpg", "credito": {"es": "Walter Paget, «Robinson descubre la huella en la arena», edición Cassell, 1891", "en": "Walter Paget, «Crusoe finds the footprint in the sand», Cassell edition, 1891"}, "url": "https://commons.wikimedia.org/wiki/File:Crusoe_2_(by_Paget).jpg"},
      citas: [
        "I was born in the year 1632, in the city of York, of a good family, though not of that country",
        "All our discontents about what we want appeared to me to spring from the want of thankfulness for what we have.",
        "first, I let him know his name should be Friday, which was the day I saved his life"
      ],
      archivos: {"epub": "libros/defoe-robinson-crusoe.epub", "pdf": "libros/defoe-robinson-crusoe.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 521 (dominio público), The Life and Adventures of Robinson Crusoe, de Daniel Defoe (1719), edición de Seeley, Service & Co., Londres", "url": "https://www.gutenberg.org/ebooks/521"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/robinson-crusoe"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["stevenson-isla-del-tesoro", "verne-la-vuelta-al-mundo-en-80-dias", "hope-el-prisionero-de-zenda"]
    },
    {
      id: "belloc-la-iglesia-catolica-y-la-historia",
      titulo: "La Iglesia católica y la historia",
      autor: "Hilaire Belloc",
      anio: "1926",
      idioma: "es",
      categoria: "ensayo",
      recomendado: false,
      resumen: {"es": "Belloc examina las objeciones históricas contra la pretensión de autoridad divina de la Iglesia católica. Dedica la primera parte a tres argumentos de orden moral y analiza, entre otros ejemplos, la Donación de Constantino y el caso Galileo. En la segunda parte distingue entre la tesis protestante de una corrupción de la revelación original y la objeción escéptica que atribuye todo el fenómeno religioso a la acción humana.", "en": "Belloc examines historical objections to the Catholic Church’s claim to divine authority. The first part addresses three moral arguments, taking the Donation of Constantine and the Galileo affair among its examples. The second distinguishes the Protestant charge that an original revelation was corrupted from the sceptical objection that religion is entirely of human origin."},
      porque: {"es": "Para quienes quieran conocer de primera mano la apologética católica de entreguerras. El ensayo distingue con insistencia entre refutar una objeción, aportar pruebas positivas y determinar qué puede establecer un argumento histórico.", "en": "For readers looking for a firsthand account of interwar Catholic apologetics. The essay repeatedly distinguishes answering an objection, making a positive case, and determining what a historical argument can establish."},
      imagen: {"src": "img/portadas/belloc-la-iglesia-catolica-y-la-historia.jpg", "credito": {"es": "El Greco, «Los apóstoles Pedro y Pablo», 1587-1592", "en": "El Greco, “Saints Peter and Paul,” 1587-1592"}, "url": "https://commons.wikimedia.org/wiki/File:Greco,_El_-_Sts_Peter_and_Paul.jpg"},
      citas: [
        "La fe no es una teoría, sino una realidad.",
        "La definición no crea doctrina nueva, como tampoco un nuevo tratado de geometría crea verdades matemáticas nuevas.",
        "Su crecimiento es normal para su naturaleza y, en cuanto el crecimiento entraña cambio, ese cambio es la prueba misma de la identidad.",
        "Ha visto desaparecer todo en Europa salvo ella misma, y su manantial sigue manando copiosamente."
      ],
      archivos: {"epub": "libros/belloc-la-iglesia-catolica-y-la-historia.epub", "pdf": "libros/belloc-la-iglesia-catolica-y-la-historia.pdf"},
      fuente: {"texto": "The Macmillan Company, Nueva York. Publicación original de 1926, reimpresión de 1927 (dominio público). Transcripción de Project Gutenberg n.º 78085.", "url": "https://www.gutenberg.org/ebooks/78085"},
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/catholic-church-and-history"},
      editorial: {"es": "Traducción íntegra del inglés preparada para Proyecto Fénix con ayuda de inteligencia artificial y cotejo por párrafos. Edición al cuidado de Benjamín Alcalde G.", "en": "Complete translation from the English prepared for Proyecto Fénix with AI assistance and checked paragraph by paragraph. Edited by Benjamín Alcalde G."},
      parecidos: ["chesterton-heretics", "chesterton-the-everlasting-man", "newman-loss-and-gain"]
    },
    {
      id: "benson-misterio-de-la-natividad",
      titulo: "Misterio de la Natividad de Nuestro Señor",
      autor: "Robert Hugh Benson",
      anio: "1908",
      idioma: "es",
      categoria: "teatro",
      recomendado: false,
      resumen: {"es": "En el camino nevado hacia Belén, el anciano Zacarías tropieza con tres mercaderes, dos niños y la pareja que busca albergue. Mientras la posada se llena, algunos oyen voces que otros apenas alcanzan a percibir. Las cinco escenas llevan al público del camino y la cocina al encuentro de los pastores y los reyes con el Niño, entre villancicos y momentos de silencio. El autor explica en los apéndices cómo se puso en escena con las alumnas de un convento de Cambridge.", "en": "On a snowy road to Bethlehem, the old shepherd Zachary meets three merchants, two children, and the couple looking for shelter. As the inn fills up, some hear voices that others can barely perceive. Five scenes take the audience from the road and the inn kitchen to the shepherds' and kings' encounter with the Child, with carols and moments of silence. In the appendices, the author describes the production with schoolgirls at a Cambridge convent."},
      porque: {"es": "Puede leerse en familia o en grupo durante el Adviento, repartiendo los papeles y alternando los parlamentos con los villancicos. Los apéndices permiten entender la puesta en escena que Benson imaginó y cómo usó el silencio, el canto y los gestos para darle ritmo.", "en": "Families and groups can read it together during Advent, sharing out the parts and alternating the dialogue with carols. The appendices show how Benson imagined the staging and used silence, song, and movement to give the play its rhythm."},
      imagen: {"src": "img/portadas/benson-misterio-de-la-natividad.jpg", "credito": {"es": "Geertgen tot Sint Jans, «La Natividad de noche», hacia 1490. National Gallery, Londres.", "en": "Geertgen tot Sint Jans, “The Nativity at Night,” possibly about 1490. National Gallery, London."}, "url": "https://commons.wikimedia.org/wiki/File:Geertgen_tot_Sint_Jans,_The_Nativity_at_Night,_c_1490.jpg"},
      citas: [
        "La obra en su conjunto no aspira a que se la considere una producción literaria. Se publica únicamente como una pieza que se puede llevar a escena.",
        "O será que tú tomas por nada los grandes misterios.",
        "Y aun así digo que estaba lleno de gloria.",
        "La obra está concebida como una serie de meditaciones más que como una sucesión de situaciones y desarrollos dramáticos."
      ],
      archivos: {"epub": "libros/benson-misterio-de-la-natividad.epub", "pdf": "libros/benson-misterio-de-la-natividad.pdf"},
      fuente: {"texto": "Robert Hugh Benson, Longmans, Green, and Co., 1908. Texto inglés de dominio público, n.º 61606 de Project Gutenberg, confrontado con el facsímil de 1908.", "url": "https://www.gutenberg.org/ebooks/61606"},
      delibris: null,
      editorial: {"es": "Traducción al castellano del original inglés de 1908, con los villancicos, las acotaciones y los cuatro apéndices. Edición al cuidado de Benjamín Alcalde G.", "en": "Spanish translation of the 1908 English original, including the carols, stage directions, and all four appendices. Edited by Benjamín Alcalde G."},
      parecidos: ["dickens-el-cantico-de-navidad", "calderon-la-vida-es-sueno", "benson-lord-of-the-world"]
    },
    {
      id: "galdos-zaragoza",
      titulo: "Zaragoza",
      autor: "Benito Pérez Galdós",
      anio: "1874",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Gabriel Araceli, ya adulto, cuenta cómo escapó con otros patriotas prisioneros de los franceses y llegó a Zaragoza, en vísperas del segundo sitio (1808-1809). Acogido por la familia Montoria, se alista con su amigo Agustín en el batallón de las Peñas de San Pedro y vive el hambre, las bombas, la peste y el combate casa por casa. Entre tanto conoce a Mariquilla, la hija del avaro tío Candiola. Es el sexto de los Episodios nacionales, y retrata a Palafox, a Agustina de Aragón y a un pueblo que se defiende hasta quedar en ruinas.", "en": "Gabriel Araceli, now grown, tells how he escaped from the French with a band of fellow patriots and reached Zaragoza on the eve of the second siege (1808-1809). Taken in by the Montoria family, he joins the battalion of the Peñas de San Pedro with his friend Agustín and lives through hunger, bombardment, plague and house-to-house fighting. Meanwhile he meets Mariquilla, the daughter of the miser tío Candiola. It is the sixth of the Episodios nacionales, and portrays Palafox, Agustina de Aragón and a people that defends itself until the city lies in ruins."},
      porque: {"es": "Para quien quiere sentir de cerca uno de los grandes sitios de la historia de España, contado sin héroes de cartón: con miedo, humor, hambre y una fe sencilla que sostiene a la gente. Galdós ofrece aventura y emoción sin perder la hondura humana, y su final en ruinas se queda en la memoria.", "en": "For readers who want to live one of the great sieges of Spanish history up close, told without cardboard heroes: with fear, humour, hunger and a simple faith that holds people up. Galdós gives adventure and emotion without losing human depth, and its ending among the ruins stays with the reader."},
      imagen: {"src": "img/portadas/galdos-zaragoza.jpg", "credito": {"es": "Francisco de Goya, «José de Palafox», 1814", "en": "Francisco de Goya, «José de Palafox», 1814"}, "url": "https://commons.wikimedia.org/wiki/File:Jos%C3%A9_de_Palafox_(Goya).jpg"},
      citas: [
        "Me parece que fué al anochecer del 18 cuando avistamos á Zaragoza",
        "á los zaragozanos lo mismo les daba morir que nada",
        "¡Aquí moriremos todos antes que dejarles pasar!",
        "Era la ciudad de la desolación, de la epopeya digna de que la llorara Jeremías y de que la cantara Homero"
      ],
      archivos: {"epub": "libros/galdos-zaragoza.epub", "pdf": "libros/galdos-zaragoza.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 49433 (dominio público), Episodios Nacionales, primera serie, séptima edición, Obras de Pérez Galdós, Madrid, 1901", "url": "https://www.gutenberg.org/ebooks/49433"},
      delibris: null,
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["galdos-batalla-arapiles", "galdos-equipaje-rey-jose", "galdos-luchana"]
    },
    {
      id: "dumas-the-count-of-monte-cristo",
      titulo: "The Count of Monte Cristo",
      autor: "Alexandre Dumas",
      anio: "1844",
      idioma: "en",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Marsella, 1815. Edmond Dantès, joven marino a punto de casarse y de ser nombrado capitán, es denunciado por tres envidiosos y encerrado sin juicio en el castillo de If. Allí conoce al abate Faria, que lo educa y le revela el escondite de un tesoro en la isla de Montecristo. Tras catorce años de cárcel, Dantès huye, recupera el tesoro y vuelve a París como el misterioso conde de Montecristo para recompensar a sus amigos y castigar a quienes lo traicionaron. La novela es una de las grandes obras de aventuras de todos los tiempos.", "en": "Marseilles, 1815. Edmond Dantès, a young sailor about to marry and to be named captain, is denounced by three envious men and locked up without trial in the Château d'If. There he meets the Abbé Faria, who educates him and reveals the hiding place of a treasure on the island of Monte Cristo. After fourteen years in prison, Dantès escapes, recovers the treasure and returns to Paris as the mysterious Count of Monte Cristo to reward his friends and punish those who betrayed him. The novel is one of the great adventure stories of all time."},
      porque: {"es": "Para quien busca una aventura larga y absorbente, con fugas, disfraces, tesoros y un plan que se va cumpliendo capítulo a capítulo. Detrás de la venganza hay una pregunta que el propio libro termina respondiendo: qué hace un hombre con el poder de juzgar a los demás. Es muy extensa, y se lee mejor sin prisa.", "en": "For anyone seeking a long, absorbing adventure, with escapes, disguises, treasure and a plan that unfolds chapter by chapter. Behind the revenge is a question the book itself ends up answering: what does a man do with the power to judge others? It is very long, and best read without hurry."},
      imagen: {"src": "img/portadas/dumas-the-count-of-monte-cristo.jpg", "credito": {"es": "Émile Duchemin, «Marsella: el castillo de If» (fotografía), entre 1890 y 1914", "en": "Émile Duchemin, «Marseille: the Château d'If» (photograph), between 1890 and 1914"}, "url": "https://commons.wikimedia.org/wiki/File:Marseille_-_le_château_d'If_-_btv1b10664668w.jpg"},
      citas: [
        "On the 24th of February, 1815, the look-out at Notre-Dame de la Garde signalled the three-master",
        "made him as much disliked by the crew as Edmond Dantès was beloved by them",
        "until the day when God shall deign to reveal the future to man, all human wisdom is summed up in these two words",
        "I waited a month, or rather I suffered for a month! I did hope (man is a poor wretched creature), I did hope."
      ],
      archivos: {"epub": "libros/dumas-the-count-of-monte-cristo.epub", "pdf": "libros/dumas-the-count-of-monte-cristo.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 1184 (dominio público), The Count of Monte Cristo, traducción inglesa anónima del siglo XIX", "url": "https://www.gutenberg.org/ebooks/1184"},
      delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/el-conde-de-montecristo"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["verne-la-vuelta-al-mundo-en-80-dias", "hope-el-prisionero-de-zenda", "stevenson-isla-del-tesoro"]
    },
    {
      id: "alarcon-el-nino-de-la-bola",
      titulo: "El niño de la bola",
      autor: "Pedro Antonio de Alarcón",
      anio: "1880",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "En una ciudad de la sierra andaluza, Manuel Venegas, a quien llaman el Niño de la Bola por su devoción a la imagen del Niño Jesús con el mundo en la mano, queda huérfano y arruinado por el usurero don Elías, a quien el pueblo llama Caifás. Enamorado desde niño de Soledad, la hija del usurero, se marcha a las Indias para hacer fortuna; vuelve rico y al cabo de ocho años, y la encuentra casada con Antonio Arregui. El buen cura don Trinidad Muley intenta apartarlo de la venganza, pero la pasión de Manuel desemboca en tragedia el día de la fiesta del Niño.", "en": "In a town of the Andalusian sierra, Manuel Venegas, called the Child of the Globe for his devotion to the image of the Christ Child holding the world, is orphaned and ruined by the usurer Don Elías, whom the townsfolk call Caiaphas. In love since childhood with Soledad, the usurer's daughter, he leaves for the Indies to make his fortune; he returns rich eight years later and finds her married to Antonio Arregui. The good priest Don Trinidad Muley tries to turn him from revenge, but Manuel's passion ends in tragedy on the feast day of the Child."},
      porque: {"es": "Para lectores adultos que disfrutan del drama romántico: es una novela de pasiones fuertes en la que la fe del pueblo, la usura y los celos chocan con violencia. Muestra adónde lleva un amor que no se somete a la ley de Dios, y el cura don Trinidad es una figura entrañable de caridad. El final es trágico y sangriento.", "en": "For adult readers who enjoy Romantic drama: it is a novel of strong passions in which popular faith, usury and jealousy collide violently. It shows where a love that will not submit to God's law leads, and the priest Don Trinidad is an endearing figure of charity. The ending is tragic and bloody."},
      imagen: {"src": "img/portadas/alarcon-el-nino-de-la-bola.jpg", "credito": {"es": "Alberto Durero, «El Niño Jesús con el orbe», 1493", "en": "Albrecht Dürer, «The Christ Child with the Globe», 1493"}, "url": "https://commons.wikimedia.org/wiki/File:Albrecht_D%C3%BCrer_045.jpg"},
      citas: [
        "El Niño de la Bola (prosiguió diciendo el sacristan) es el hombre más valiente y más atroz que Dios ha criado.",
        "Lo que digo que no consentiré es que hagas nada contra la Ley de Dios.",
        "Cayeron, pues, juntos los dos amantes, y la sangre de ambos, revuelta y confundida, fué devorada por la sedienta tierra.",
        "Antonio volvió á poner el puñal á los piés del Niño Jesus, y se entregó voluntariamente á la Justicia."
      ],
      archivos: {"epub": "libros/alarcon-el-nino-de-la-bola.epub", "pdf": "libros/alarcon-el-nino-de-la-bola.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 59154 (dominio público), sobre la 2.ª edición: Madrid, Imprenta Central, 1880", "url": "https://www.gutenberg.org/ebooks/59154"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-nino-de-la-bola"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["fernan-caballero-la-gaviota", "coloma-pequeneces", "pereda-sotileza"]
    },
    {
      id: "belloc-europe-and-the-faith",
      titulo: "Europe and the Faith",
      autor: "Hilaire Belloc",
      anio: "1920",
      idioma: "en",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "Un ensayo de historia en el que Belloc recorre Europa desde el Imperio romano hasta la Reforma para sostener una tesis rotunda: la civilización europea nació de la unión de Roma con la Iglesia católica y solo vive gracias a ella. Revisa qué fue realmente la «caída» del Imperio, qué pasó en Britania, la Edad Oscura, la Edad Media y la ruptura protestante, y explica por qué Inglaterra se separó de la Cristiandad.", "en": "A historical essay in which Belloc traces Europe from the Roman Empire to the Reformation in support of a bold thesis: European civilisation was born of the union of Rome and the Catholic Church and lives only through it. He re-examines what the «fall» of the Empire really was, what happened in Britain, the Dark Ages, the Middle Ages and the Protestant break, and explains why England separated from Christendom."},
      porque: {"es": "Para quien quiere entender las raíces cristianas de Europa contadas desde dentro, por un católico y con estilo vigoroso. Es polémico y no pretende ser imparcial: discute la historia escrita desde el punto de vista protestante, y a veces simplifica; leído con criterio, ordena la cabeza y despierta el amor por la herencia común.", "en": "For anyone who wants to understand the Christian roots of Europe told from within, by a Catholic and in a vigorous style. It is polemical and does not aim at impartiality: it argues against history written from a Protestant point of view, and at times it simplifies; read with judgement, it puts things in order and awakens love for our common inheritance."},
      imagen: {"src": "img/portadas/belloc-europe-and-the-faith.jpg", "credito": {"es": "Rafael y su taller, «La coronación de Carlomagno», 1516-1517", "en": "Raphael and workshop, «The Coronation of Charlemagne», 1516-1517"}, "url": "https://commons.wikimedia.org/wiki/File:Raphael_-_Coronation_of_Charlemagne.jpg"},
      citas: [
        "The Faith is Europe and Europe is the Faith.",
        "A Catholic as he reads that story does not grope at it from without, he understands it from within.",
        "Europe is the Church, and the Church is Europe.",
        "Europe will return to the Faith, or she will perish."
      ],
      archivos: {"epub": "libros/belloc-europe-and-the-faith.epub", "pdf": "libros/belloc-europe-and-the-faith.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 8442 (dominio público)", "url": "https://www.gutenberg.org/ebooks/8442"},
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/europe-and-faith"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["ortodoxia", "newman-apologia-pro-vita-sua", "wiseman-fabiola"]
    },
    {
      id: "lazarillo-de-tormes",
      titulo: "La vida de Lazarillo de Tormes y de sus fortunas y adversidades",
      autor: "Anónimo",
      anio: "1554",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Lázaro, hijo de un molinero de Tejares, junto al río Tormes, cuenta su vida a «vuestra merced». Siendo niño su madre lo entrega a un ciego astuto y cruel, y de amo en amo (un clérigo avaro, un escudero hidalgo que pasa más hambre que él, un fraile, un buldero tramposo) aprende a sobrevivir con ingenio en la España del siglo XVI. La primera novela picaresca, breve, divertida y amarga a la vez.", "en": "Lázaro, son of a miller from Tejares on the river Tormes, tells his life to «your worship». As a boy his mother hands him over to a cunning and cruel blind man, and from master to master (a miserly priest, a proud squire hungrier than he is, a friar, a swindling seller of indulgences) he learns to survive by his wits in sixteenth-century Spain. The first picaresque novel: short, funny and bitter at once."},
      porque: {"es": "Es uno de los libros fundamentales de la lengua castellana y abrió el camino a la novela moderna. Se lee en una tarde y hace reír, pero también muestra con agudeza la hipocresía, el hambre y la falsa honra; conviene leerlo con criterio, porque se burla de algunos clérigos y el final es irónico y amoral.", "en": "It is one of the foundational books of the Spanish language and opened the way to the modern novel. It can be read in an afternoon and makes one laugh, but it also sharply exposes hypocrisy, hunger and false honour; it is best read with judgement, since it mocks some clergymen and its ending is ironic and amoral."},
      imagen: {"src": "img/portadas/lazarillo-de-tormes.jpg", "credito": {"es": "Bartolomé Esteban Murillo, «Joven mendigo», h. 1645-1650", "en": "Bartolomé Esteban Murillo, «The Young Beggar», c. 1645-1650"}, "url": "https://commons.wikimedia.org/wiki/File:Bartolom%C3%A9_Esteban_Murillo_-_Joven_mendigo_(1645-50).jpg"},
      citas: [
        "no hay libro, por malo que sea, que no tenga alguna cosa buena",
        "Necio, aprende que el mozo del ciego un punto ha de saber más que el diablo",
        "¡A la casa triste y desdichada, a la casa lóbrega y obscura, a la casa donde nunca comen ni beben!",
        "Pues en este tiempo estaba en mi prosperidad y en la cumbre de toda buena fortuna."
      ],
      archivos: {"epub": "libros/lazarillo-de-tormes.epub", "pdf": "libros/lazarillo-de-tormes.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 320 (dominio público), sobre la edición de Burgos de 1554, con las interpolaciones de la de Alcalá entre llaves", "url": "https://www.gutenberg.org/ebooks/320"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-vida-del-lazarillo-de-tormes"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["cervantes-novelas-ejemplares", "cervantes-don-quijote", "alarcon-el-nino-de-la-bola"]
    },
    {
      id: "newman-apologia-pro-vita-sua",
      titulo: "Apologia pro Vita Sua: Being a History of His Religious Opinions",
      autor: "San John Henry Newman",
      anio: "1864",
      idioma: "en",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "La historia de las opiniones religiosas de Newman, escrita en 1864 para responder a quien lo acusaba de no amar la verdad. Desde su conversión evangélica de adolescente, pasando por los años de Oxford y el Movimiento de Oxford, hasta su entrada en la Iglesia católica en 1845, Newman narra con total franqueza cómo el estudio de los Padres y de la historia lo llevó, paso a paso, a reconocer en Roma a la Iglesia de los apóstoles. Esta es la edición definitiva de 1890, revisada por él mismo.", "en": "The history of Newman's religious opinions, written in 1864 to answer a man who accused him of not loving the truth. From his evangelical conversion as a youth, through the Oxford years and the Oxford Movement, to his reception into the Catholic Church in 1845, Newman tells with complete candour how the study of the Fathers and of history led him, step by step, to recognise in Rome the Church of the apostles. This is the definitive 1890 edition, revised by the author himself."},
      porque: {"es": "Para quien busca la verdad con honestidad intelectual, y para quien quiere entender por qué tantos se hicieron católicos en la Inglaterra del siglo XIX. Es una de las grandes autobiografías de la lengua inglesa, escrita por un santo y doctor de la Iglesia. Pide atención en sus capítulos de controversia, pero su retrato de una conciencia fiel a la luz recibida es inolvidable.", "en": "For anyone who seeks the truth with intellectual honesty, and for anyone who wants to understand why so many became Catholics in nineteenth-century England. It is one of the great autobiographies in the English language, written by a saint and Doctor of the Church. Its controversial chapters ask for attention, but its portrait of a conscience faithful to the light it received is unforgettable."},
      imagen: {"src": "img/portadas/newman-apologia-pro-vita-sua.jpg", "credito": {"es": "Alphonse Legros, «Retrato del cardenal Newman», aguafuerte, h. 1889-1904", "en": "Alphonse Legros, «Portrait of Cardinal Newman», etching, c. 1889-1904"}, "url": "https://commons.wikimedia.org/wiki/File:Portrait_du_Cardinal_Newman_-_(estampe)_(2e_%C3%A9tat)_-_A._Legros_-_btv1b10545675d.jpg"},
      citas: [
        "two and two only absolute and luminously self-evident beings, myself and my Creator",
        "Ten thousand difficulties do not make one doubt, as I understand the subject; difficulty and doubt are incommensurate.",
        "it was like coming into port after a rough sea; and my happiness on that score remains to this day without interruption.",
        "From the time that I became a Catholic, of course I have no further history of my religious opinions to narrate."
      ],
      archivos: {"epub": "libros/newman-apologia-pro-vita-sua.epub", "pdf": "libros/newman-apologia-pro-vita-sua.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 22088 (dominio público), sobre la edición de Longmans, Green, and Co., Londres, 1890", "url": "https://www.gutenberg.org/ebooks/22088"},
      delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/apologia-pro-vita-sua"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["ortodoxia", "confesiones", "newman-loss-and-gain"]
    },
    {
      id: "pereda-sotileza",
      titulo: "Sotileza",
      autor: "José María de Pereda",
      anio: "1885",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "En el Santander marinero de mediados del siglo XIX, la huérfana Silda es recogida por el pescador tío Mechelín y su mujer, tía Sidora, y crece hasta convertirse en Sotileza, la muchacha más admirada del barrio de pescadores. A su alrededor giran el señorito Andrés, el tosco y salvaje Muergo y el callado Cleto, y la vida de la Calle Alta y del Cabildo de Abajo: las riñas de los Mocejón, las travesuras de los chicos, la doctrina del bondadoso padre Apolinar, la pesca de la merluza y la amenaza de la galerna. Pereda la escribió para resucitar un mundo que había conocido de niño.", "en": "In seafaring Santander in the mid-nineteenth century, the orphan Silda is taken in by the fisherman Uncle Mechelín and his wife Aunt Sidora, and grows up to become Sotileza, the most admired girl in the fishermen's quarter. Around her revolve the young gentleman Andrés, the rough, wild Muergo and the quiet Cleto, together with the life of the Calle Alta and the Cabildo de Abajo: the Mocejóns' quarrels, the boys' pranks, the catechism of the kindly Father Apolinar, the hake fishing and the threat of the gale. Pereda wrote it to bring back to life a world he had known as a boy."},
      porque: {"es": "Para lectores que disfrutan de la gran novela regional y del mar: es el retrato más vivo de una comunidad de pescadores en la literatura española, con su fe, su pobreza digna y su valor ante la tormenta. El padre Apolinar es uno de los curas más entrañables de nuestra novela. Su lenguaje, con muchas voces montañesas y marineras, pide paciencia; el libro trae al final un glosario.", "en": "For readers who enjoy the great regional novel and the sea: it is the liveliest portrait of a fishing community in Spanish literature, with its faith, its dignified poverty and its courage in the face of storms. Father Apolinar is one of the most endearing priests in Spanish fiction. Its language, full of local and seafaring words, asks for patience; the book ends with a glossary."},
      imagen: {"src": "img/portadas/pereda-sotileza.jpg", "credito": {"es": "Joaquín Sorolla, «Pescadora con su hijo», 1908", "en": "Joaquín Sorolla, «Fisherwoman with her Son», 1908"}, "url": "https://commons.wikimedia.org/wiki/File:Joaqu%C3%ADn_Sorolla_y_Bastida_-_Fisherwomen_with_her_son_-_Google_Art_Project.jpg"},
      citas: [
        "Así Dios me salve como no he pensado en otros lectores que vosotros al escribir este libro.",
        "lo que en él acontece no es más que un pretexto para resucitar gentes, cosas y lugares que apenas existen ya",
        "descollando sobre todas las cabezas, otra cabeza, gris, medio oculta por unas espaldas encorvadas, y, unido á estas espaldas, un brazo negro que trazaba una cruz en el espacio.",
        "las nobles virtudes, el mísero vivir, las grandes flaquezas, la fe incorruptible y los épicos trabajos del valeroso y pintoresco mareante santanderino."
      ],
      archivos: {"epub": "libros/pereda-sotileza.epub", "pdf": "libros/pereda-sotileza.pdf"},
      fuente: {"texto": "Project Gutenberg, libro n.º 49388 (dominio público), sobre la 4.ª edición: Obras completas, tomo IX, Madrid, Viuda e Hijos de Manuel Tello, 1906", "url": "https://www.gutenberg.org/ebooks/49388"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/sotileza"},
      encuadernador: "Juan Ignacio Alcalde G.",
      parecidos: ["pereda-pedro-sanchez", "fernan-caballero-la-gaviota", "coloma-pequeneces"]
    },
    {
      id: "barrie-peter-pan",
      titulo: "Peter Pan",
      autor: "J. M. Barrie",
      anio: "1911",
      idioma: "es",
      categoria: "novela",
      recomendado: false,
      resumen: {"es": "Una noche, Peter Pan, el niño que no quiere crecer, entra por la ventana del cuarto de los Darling en busca de su sombra perdida. Wendy se la cose y él la convence de ir volando con sus hermanos John y Michael al País de Nunca Jamás, para ser la madre de los Niños Perdidos. En la isla viven el hada Tinker Bell, las sirenas, los pieles rojas de Tiger Lily y los piratas del capitán Garfio, que odia a Peter desde que le cortó la mano y se la echó a un cocodrilo. Entre aventuras y juegos de casa, Wendy empieza a temer que sus padres los estén olvidando.", "en": "One night Peter Pan, the boy who will not grow up, comes in through the Darlings' nursery window looking for his lost shadow. Wendy sews it back on, and he persuades her to fly with her brothers John and Michael to the Neverland, to be mother to the Lost Boys. The island is home to the fairy Tinker Bell, the mermaids, Tiger Lily's redskins and the pirates of Captain Hook, who has hated Peter since the boy cut off his hand and threw it to a crocodile. Between adventures and games of house, Wendy begins to fear that her parents are forgetting them."},
      porque: {"es": "Es un libro para leer en voz alta en familia, con humor para los niños y una tristeza escondida que entienden los grandes. Barrie celebra la imaginación de la infancia sin idealizarla, y muestra que el amor de una madre y la vuelta a casa valen más que la aventura sin fin. Ayuda a conversar sobre crecer, la lealtad y lo que se pierde y se gana con los años.", "en": "It is a book to read aloud as a family, with humour for children and a hidden sadness that grown-ups understand. Barrie celebrates the imagination of childhood without idealising it, and shows that a mother's love and the return home are worth more than endless adventure. It opens conversations about growing up, loyalty and what is lost and gained with the years."},
      imagen: {"src": "img/portadas/barrie-peter-pan.jpg", "credito": {"es": "F. D. Bedford, «Peter entró volando», frontispicio de «Peter and Wendy», 1911", "en": "F. D. Bedford, «Peter flew in», frontispiece of «Peter and Wendy», 1911"}, "url": "https://commons.wikimedia.org/wiki/File:Peter_and_Wendy_(1911),_frontispiece.jpg"},
      citas: [
        "Todos los niños, menos uno, crecen.",
        "La segunda a la derecha, y después todo recto hasta la mañana",
        "cada vez que un niño dice: “No creo en las hadas”, hay un hada en alguna parte que cae muerta",
        "Nadie se repone nunca de la primera injusticia; nadie, salvo Peter.",
        "Morir será una aventura tremendamente grande"
      ],
      archivos: {"epub": "libros/barrie-peter-pan.epub", "pdf": "libros/barrie-peter-pan.pdf"},
      fuente: {"texto": "Traducción de Proyecto Fénix desde Peter and Wendy (1911), Project Gutenberg, libro n.º 16 (dominio público)", "url": "https://www.gutenberg.org/ebooks/16"},
      delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/peter-pan-0"},
      editorial: {"es": "Traducción nueva de Proyecto Fénix, hecha directamente del inglés de Peter and Wendy (1911), con sus diecisiete capítulos; preparada con ayuda de inteligencia artificial y revisada contra el original, con nota de la edición y la ilustración de F. D. Bedford para la primera edición. Edición al cuidado de Benjamín Ormazábal.", "en": "New Proyecto Fénix translation, made directly from the English of Peter and Wendy (1911), with its seventeen chapters; prepared with the help of artificial intelligence and checked against the original, with an edition note and F. D. Bedford's illustration for the first edition. Edited by Benjamín Ormazábal."},
      parecidos: ["burnett-el-jardin-secreto", "stevenson-isla-del-tesoro", "saint-exupery-el-principito"]
    },
    {
      id: "bernardo-amar-a-dios",
      titulo: "Amar a Dios",
      autor: "San Bernardo de Claraval",
      anio: "s. XII",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "Tratado breve que san Bernardo de Claraval escribió en el siglo XII para el cardenal Aimerico, que le había preguntado cómo se ha de amar a Dios. Responde que el motivo para amar a Dios es Dios mismo y que la medida es amarlo sin medida, y muestra cómo crece el amor en cuatro grados: el hombre se ama a sí mismo por sí mismo; ama a Dios por su propio bien; ama a Dios por Él mismo; y, por último, se ama a sí mismo solo por Dios, un grado que no sabe si alguien alcanza del todo en esta vida y que espera para la resurrección. Con su prefacio y quince capítulos, es una de las grandes obras de la espiritualidad medieval.", "en": "A short treatise that Saint Bernard of Clairvaux wrote in the twelfth century for Cardinal Haimeric, who had asked him how God ought to be loved. He answers that the reason for loving God is God Himself and that the measure is to love Him without measure, and shows how love grows in four degrees: man loves himself for his own sake; loves God for his own good; loves God for God's sake; and, finally, loves himself only for God, a degree that he does not know whether anyone fully reaches in this life and that he awaits in the resurrection. With its preface and fifteen chapters, it is one of the great works of medieval spirituality."},
      porque: {"es": "Para quien se pregunta por qué y cómo amar a Dios sin convertirlo en un trato. Bernardo parte de lo que Dios ha hecho por ti y llega a un amor que no pide nada a cambio, y se lee en un par de tardes, capítulo a capítulo. Si quieres ir al centro, los capítulos VIII a X exponen los cuatro grados del amor, y el XV los resume.", "en": "For anyone who asks why and how to love God without turning it into a bargain. Bernard starts from what God has done for you and arrives at a love that asks nothing in return, and it can be read in a couple of afternoons, chapter by chapter. If you want to go straight to the heart of it, chapters VIII to X set out the four degrees of love, and chapter XV sums them up."},
      imagen: {"src": "img/portadas/bernardo-amar-a-dios.jpg", "credito": {"es": "Bartolomé Esteban Murillo, «Aparición de la Virgen a san Bernardo», c. 1655 (Museo del Prado)", "en": "Bartolomé Esteban Murillo, «Apparition of the Virgin to Saint Bernard», c. 1655 (Museo del Prado)"}, "url": "https://commons.wikimedia.org/wiki/File:Aparici%C3%B3n_de_la_Virgen_a_san_Bernardo.jpg"},
      citas: [
        "El motivo para amar a Dios es Dios mismo; la medida, amarlo sin medida.",
        "El verdadero amor no reclama recompensa, pero la merece.",
        "Es afecto, no contrato: ni se adquiere por pacto ni busca adquirir nada. Nace espontáneamente y hace espontáneo al que ama.",
        "Nunca habrá caridad sin temor, pero será casto; nunca sin deseo, pero será ordenado."
      ],
      archivos: {"epub": "libros/bernardo-amar-a-dios.epub", "pdf": "libros/bernardo-amar-a-dios.pdf"},
      delibris: null,
      editorial: {"es": "Traducción nueva de Proyecto Fénix, hecha directamente del latín de De diligendo Deo (siglo XII), con el prefacio, los quince capítulos y los cuarenta números del texto latino; con los pasajes doctrinales cotejados con la Patrologia Latina (t. 182), con las citas bíblicas según la Biblia de Navarra y notas del editor donde Bernardo sigue la Vulgata; preparada con ayuda de inteligencia artificial, con nota de la edición. Edición al cuidado de Tomás Alcalde.", "en": "New Proyecto Fénix translation, made directly from the Latin of De diligendo Deo (twelfth century), with the preface, the fifteen chapters and the forty numbered sections of the Latin text; with its doctrinal passages checked against the Patrologia Latina (vol. 182), with biblical quotations following the Navarre Bible and editor's notes where Bernard follows the Vulgate; prepared with the help of artificial intelligence, with an edition note. Edited by Tomás Alcalde."},
      parecidos: ["imitacion-de-cristo", "confesiones", "introduccion-a-la-vida-devota"]
    },
    {
      id: "teresa-exclamaciones-del-alma-a-dios",
      titulo: "Exclamaciones del alma a Dios",
      autor: "Santa Teresa de Jesús",
      anio: "1569",
      idioma: "es",
      categoria: "lectura",
      recomendado: false,
      resumen: {"es": "Diecisiete meditaciones breves en las que santa Teresa de Jesús habla directamente con Dios, escritas hacia 1569 en forma de exclamaciones. Entre el deseo de ver a Dios y el cansancio de esta vida, pasa de la ansiedad al agradecimiento y a la confianza. Pide perdón por sus faltas, alaba su misericordia y se ofrece a Él sin condiciones. Son textos íntimos, de gran fuerza, pensados para rezar más que para estudiar.", "en": "Seventeen short meditations in which Saint Teresa of Jesus speaks directly to God, written around 1569 as exclamations. Between the longing to see God and the weariness of this life, she moves from anxiety to gratitude and trust. She asks forgiveness for her faults, praises his mercy and offers herself to Him without conditions. They are intimate texts of great force, meant to be prayed rather than studied."},
      porque: {"es": "Para quien busca una oración sincera y sin adornos, con las palabras de una de las grandes maestras de la vida espiritual. Cada capítulo cabe en pocos minutos y sirve como lectura de un rato de oración, para quien ya conoce el Libro de la Vida o el Castillo interior y para quien se acerca a ella por primera vez.", "en": "For anyone seeking a sincere, unadorned prayer in the words of one of the great teachers of the spiritual life. Each chapter takes only a few minutes and works as reading for a time of prayer, both for those who already know her Life or Interior Castle and for those meeting her for the first time."},
      imagen: {"src": "img/portadas/teresa-exclamaciones-del-alma-a-dios.jpg", "credito": {"es": "Seguidor de José de Ribera, «Santa Teresa de Jesús», siglo XVII (Museo del Prado)", "en": "Follower of José de Ribera, «Saint Teresa of Jesus», 17th century (Museo del Prado)"}, "url": "https://commons.wikimedia.org/wiki/File:Santa_Teresa_de_%C3%81vila._(Museo_del_Prado).jpg"},
      citas: [
        "Oh vida, vida, ¿cómo puedes sustentarte estando ausente de tu Vida?",
        "Quered Vos de mí lo que quisiereis querer, que eso quiero, pues está todo mi bien en contentaros.",
        "Muera ya este yo, y viva en mí otro que es más que yo y para mí mejor que yo, para que yo le pueda servir.",
        "Más quiero vivir y morir en pretender y esperar la vida eterna, que poseer todas las criaturas y todos sus bienes, que se han de acabar."
      ],
      archivos: {"epub": "libros/teresa-exclamaciones-del-alma-a-dios.epub", "pdf": "libros/teresa-exclamaciones-del-alma-a-dios.pdf"},
      fuente: {"texto": "Wikisource en español, «Exclamaciones o meditaciones del alma a su Dios», según la edición de Vicente de la Fuente, Escritos de Santa Teresa, Biblioteca de Autores Españoles, Madrid, Rivadeneyra, 1877 (dominio público)", "url": "https://es.wikisource.org/wiki/Exclamaciones_o_meditaciones_del_alma_a_su_Dios"},
      delibris: null,
      editorial: {"es": "Edición digital de Proyecto Fénix sobre el texto de Vicente de la Fuente (Biblioteca de Autores Españoles, Rivadeneyra, 1877), con la ortografía actual. Edición al cuidado de Juan Ignacio Alcalde G.", "en": "Proyecto Fénix digital edition based on the text of Vicente de la Fuente (Biblioteca de Autores Españoles, Rivadeneyra, 1877), with current spelling. Edited by Juan Ignacio Alcalde G."},
      parecidos: ["teresa-de-jesus-libro-de-la-vida", "teresa-castillo-interior", "imitacion-de-cristo"]
    },
    {
      id: "fenelon-carta-a-la-academia",
      titulo: "Carta a la Academia francesa",
      autor: "François de Fénelon",
      anio: "1716",
      idioma: "es",
      categoria: "ensayo",
      recomendado: false,
      resumen: {"es": "Respuesta de Fénelon, escrita en 1714, a la consulta de André Dacier, secretario perpetuo de la Academia francesa, sobre los trabajos que la corporación podía emprender. Recorre en diez secciones el diccionario, la gramática, la retórica, la poética, la tragedia, la comedia y la historia, y termina con la disputa entre los antiguos y los modernos. Pide una lengua más rica y una elocuencia sencilla, puesta al servicio de la verdad y de la virtud antes que del lucimiento del autor. Lee a Homero, Virgilio y Horacio con ojos de lector y critica sin rodeos los excesos de ingenio del teatro y la poesía de su siglo.", "en": "Fénelon's reply, written in 1714, to a request from André Dacier, perpetual secretary of the French Academy, about the work the body could undertake. In ten sections it goes through the dictionary, grammar, rhetoric, poetics, tragedy, comedy and history, and ends with the quarrel between the ancients and the moderns. It asks for a richer language and a simple eloquence, placed at the service of truth and virtue before the author's display of wit. He reads Homer, Virgil and Horace as a reader and criticizes without detour the excesses of wit in the theatre and poetry of his century."},
      porque: {"es": "Para ti, si escribes, enseñas o predicas y quieres saber qué hace buena una página: Fénelon pide claridad, orden y naturalidad, y desconfía del ingenio que se exhibe. Sirve también para leer a los clásicos con otros ojos, los de un arzobispo de Cambrai que fue preceptor del nieto de Luis XIV. Es un libro breve que se lee por secciones, y no hace falta conocer la disputa de los antiguos y los modernos para seguirlo.", "en": "For you, if you write, teach or preach and want to know what makes a page good: Fénelon asks for clarity, order and naturalness, and distrusts wit on display. It also helps you read the classics with different eyes, those of an archbishop of Cambrai who was tutor to Louis XIV's grandson. It is a short book read section by section, and you do not need to know the quarrel of the ancients and the moderns to follow it."},
      imagen: {"src": "img/portadas/fenelon-carta-a-la-academia.jpg", "credito": {"es": "Jean-Auguste-Dominique Ingres, «Virgilio leyendo la Eneida ante Augusto, Livia y Octavia», 1812-1819 (Museo de los Agustinos, Toulouse)", "en": "Jean-Auguste-Dominique Ingres, “Virgil Reading the Aeneid before Augustus, Livia and Octavia,” 1812-1819 (Musée des Augustins, Toulouse)"}, "url": "https://commons.wikimedia.org/wiki/File:Jean-Auguste-Dominique_INGRES_-_Tu_Marcellus_Eris_-_Mus%C3%A9e_des_Augustins_-_RO_124.jpg"},
      citas: [
        "Quiero un hombre que me haga olvidar que es autor y que se ponga, por decirlo así, a conversar conmigo de igual a igual.",
        "El arte se desacredita a sí mismo: se traiciona al mostrarse.",
        "Un gran hombre no declama como un actor: conversa en términos fuertes y precisos.",
        "Nada es más despreciable que un hablador de oficio que hace de sus palabras lo que un charlatán hace de sus remedios."
      ],
      archivos: {"epub": "libros/fenelon-carta-a-la-academia.epub", "pdf": "libros/fenelon-carta-a-la-academia.pdf"},
      fuente: {"texto": "Fénelon, Réflexions sur la grammaire, la rhétorique, la poétique et l’histoire (París, 1716); edición de Eugène Despois (Ch. Delagrave, 1880) y Œuvres complètes, tomo VI (dominio público)"},
      delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/lettre-lacademie-reflexions-sur-la-grammaire"},
      editorial: {"es": "Traducción nueva de Proyecto Fénix, hecha directamente del francés con ayuda de inteligencia artificial y cotejada con la edición de Despois (1880), las Œuvres complètes (tomo VI) y la edición de 1716; con las fuentes de las citas antiguas en notas al pie. Edición al cuidado de Tomás Alcalde.", "en": "New Proyecto Fénix translation, made directly from the French with the help of artificial intelligence and checked against Despois's edition (1880), the Œuvres complètes (volume VI) and the 1716 edition; with the sources of the ancient quotations in footnotes. Edited by Tomás Alcalde."},
      parecidos: ["moratin-la-derrota-de-los-pedantes", "moratin-origenes-teatro-espanol", "platon-criton"]
    }
  ],

  // Libros que Fénix busca (sección Encuadernadores, #encuadernadores): libres en Chile y en EE.UU.
  // (autor, y traductor si lo hay, muerto antes de 1956; obra anterior a 1931) y bien valorados en
  // Delibris (5 o 6). Una línea por obra (recibir_entrega.py la saca así). titulo: en cada idioma que
  // se pide; sin "en", no aparece en el sitio en inglés. delibris como en las fichas, o null con
  // `estimada` { valor, genero } si Delibris no la reseña. El sitio oculta sola la que ya está en ese idioma.
  buscados: [
    // Sin traducción al español hallada (23-nov-2026): se traducen del original (vía D de ENCUADERNAR.md).
    { titulo: {"es": "La mujer sabia", "en": "The Wise Woman"}, autor: "George MacDonald", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/wise-woman-lost-princess"} },
    { titulo: {"en": "Sister Songs"}, autor: "Francis Thompson", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/sister-songs"} },
    { titulo: {"es": "Poemas nuevos", "en": "New Poems"}, autor: "Francis Thompson", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/new-poems"} },
    { titulo: {"es": "Belinda", "en": "Belinda"}, autor: "Hilaire Belloc", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/bellinda"} },
    { titulo: {"en": "The Catholic Church and History"}, autor: "Hilaire Belloc", delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/catholic-church-and-history"} },
    { titulo: {"es": "Las confesiones no católicas", "en": "Non-Catholic Denominations"}, autor: "Robert Hugh Benson", delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/non-catholics-denominations"} },
    { titulo: {"es": "Santo Tomás de Canterbury", "en": "St. Thomas of Canterbury"}, autor: "Robert Hugh Benson", delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/st-thomas-canterbury"} },
    { titulo: {"es": "Un hombre corriente", "en": "An Average Man"}, autor: "Robert Hugh Benson", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/average-man"} },
    { titulo: {"es": "Autobiografía", "en": "An Autobiography"}, autor: "Anthony Trollope", delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/autobiography-2"} },
    { titulo: {"es": "La rectoría de Framley", "en": "Framley Parsonage"}, autor: "Anthony Trollope", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/framley-parsonage"} },
    { titulo: {"es": "Los diamantes Eustace", "en": "The Eustace Diamonds"}, autor: "Anthony Trollope", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/les-diamants-eustace"} },
    { titulo: {"es": "¿Puedes perdonarla?", "en": "Can You Forgive Her?"}, autor: "Anthony Trollope", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/peut-lui-pardonner"} },
    { titulo: {"es": "Sabía que tenía razón", "en": "He Knew He Was Right"}, autor: "Anthony Trollope", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/he-knew-he-was-right"} },
    { titulo: {"es": "La abadía de Northanger"}, autor: "Jane Austen", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-abadia-de-northanger"} },
    { titulo: {"es": "Ortodoxia", "en": "Orthodoxy"}, autor: "G. K. Chesterton", delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/ortodoxia"} },
    { titulo: {"es": "Herejes"}, autor: "G. K. Chesterton", delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/herejes"} },
    { titulo: {"es": "El hombre eterno"}, autor: "G. K. Chesterton", delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/el-hombre-eterno-0"} },
    { titulo: {"es": "El candor del padre Brown"}, autor: "G. K. Chesterton", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-candor-del-padre-brown"} },
    { titulo: {"es": "El hombre que fue jueves"}, autor: "G. K. Chesterton", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-hombre-que-fue-jueves"} },
    { titulo: {"es": "La esfera y la cruz"}, autor: "G. K. Chesterton", delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/la-esfera-y-la-cruz"} },
    { titulo: {"es": "El Napoleón de Notting Hill"}, autor: "G. K. Chesterton", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-napoleon-de-notting-hill"} },
    { titulo: {"es": "Las glorias de María"}, autor: "San Alfonso María de Ligorio", delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/las-glorias-de-maria"} },
    { titulo: {"en": "Visits to the Most Blessed Sacrament and to the Blessed Virgin Mary"}, autor: "San Alfonso María de Ligorio", delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/visitas-al-santisimo-sacramento-y-maria-santisima-para-todos-los-dias"} },
    { titulo: {"es": "Práctica del amor a Jesucristo", "en": "The Practice of the Love of Jesus Christ"}, autor: "San Alfonso María de Ligorio", delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/practica-del-amor-jesucristo"} },
    { titulo: {"es": "Meditaciones sobre la Pasión de Jesucristo", "en": "The Passion and the Death of Jesus Christ"}, autor: "San Alfonso María de Ligorio", delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/meditaciones-sobre-la-pasion-de-jesucristo"} },
    { titulo: {"es": "Del gran medio de la oración", "en": "Prayer, the Great Means of Salvation"}, autor: "San Alfonso María de Ligorio", delibris: null, estimada: {"valor": 6, "genero": "Pensamiento"} },
    { titulo: {"es": "Introducción a la vida devota", "en": "Introduction to the Devout Life"}, autor: "San Francisco de Sales", delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/introduccion-la-vida-devota"} },
    { titulo: {"es": "Tratado del amor de Dios", "en": "Treatise on the Love of God"}, autor: "San Francisco de Sales", delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/tratado-del-amor-de-dios"} },
    { titulo: {"en": "The Spiritual Combat"}, autor: "Lorenzo Scupoli", delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/combate-espiritual"} },
    { titulo: {"es": "El abandono en la Providencia divina", "en": "Abandonment to Divine Providence"}, autor: "Jean-Pierre de Caussade", delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/el-abandono-de-si-mismo-en-la-providencia-divina"} },
    { titulo: {"es": "Tratado de la verdadera devoción a la Santísima Virgen", "en": "True Devotion to Mary"}, autor: "San Luis María Grignion de Montfort", delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/tratado-de-la-verdadera-devocion-la-santisima-virgen"} },
    { titulo: {"es": "Todo por Jesús", "en": "All for Jesus"}, autor: "Frederick William Faber", delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/todo-por-jesus"} },
    { titulo: {"es": "Progreso del alma en la vida espiritual", "en": "Growth in Holiness"}, autor: "Frederick William Faber", delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/progreso-del-alma-en-la-vida-espiritual"} },
    { titulo: {"en": "The Soul of the Apostolate"}, autor: "Jean-Baptiste Chautard", delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/el-alma-de-todo-apostolado"} },
    { titulo: {"es": "El arte de aprovechar nuestras faltas", "en": "The Art of Profiting by Our Faults"}, autor: "Joseph Tissot", delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/el-arte-de-aprovechar-nuestras-faltas"} },
    { titulo: {"es": "Apologia pro vita sua"}, autor: "San John Henry Newman", delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/apologia-pro-vita-sua"} },
    { titulo: {"es": "Perder y ganar"}, autor: "San John Henry Newman", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/perder-y-ganar"} },
    { titulo: {"es": "Señor del mundo"}, autor: "Robert Hugh Benson", delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/senor-del-mundo"} },
    { titulo: {"es": "La amistad de Cristo", "en": "The Friendship of Christ"}, autor: "Robert Hugh Benson", delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/la-amistad-de-cristo"} },
    { titulo: {"es": "¿Con qué autoridad?", "en": "By What Authority?"}, autor: "Robert Hugh Benson", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/con-que-autoridad"} },
    { titulo: {"es": "Confesiones de un converso", "en": "Confessions of a Convert"}, autor: "Robert Hugh Benson", delibris: {"valor": 6, "genero": "Espiritualidad", "url": "https://www.delibris.org/es/confesiones-de-un-converso"} },
    { titulo: {"es": "Europa y la fe"}, autor: "Hilaire Belloc", delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/europe-and-faith"} },
    { titulo: {"es": "Fabiola o la Iglesia de las catacumbas"}, autor: "Cardenal Nicholas Wiseman", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/fabiola-o-la-iglesia-de-las-catacumbas"} },
    { titulo: {"es": "Ben-Hur"}, autor: "Lew Wallace", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/ben-hur"} },
    { titulo: {"es": "Jeromín"}, autor: "Luis Coloma", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/jeromin"} },
    { titulo: {"es": "Boy"}, autor: "Luis Coloma", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/boy"} },
    { titulo: {"es": "Estudio en escarlata"}, autor: "Arthur Conan Doyle", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/estudio-en-escarlata"} },
    { titulo: {"es": "El signo de los cuatro"}, autor: "Arthur Conan Doyle", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-signo-de-los-cuatro"} },
    { titulo: {"es": "Las memorias de Sherlock Holmes"}, autor: "Arthur Conan Doyle", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/las-memorias-de-sherlock-holmes"} },
    { titulo: {"es": "El regreso de Sherlock Holmes"}, autor: "Arthur Conan Doyle", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-regreso-de-sherlock-holmes"} },
    { titulo: {"es": "El valle del terror"}, autor: "Arthur Conan Doyle", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-valle-del-terror"} },
    { titulo: {"es": "El último saludo de Sherlock Holmes"}, autor: "Arthur Conan Doyle", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-ultimo-saludo-de-sherlock-holmes"} },
    { titulo: {"es": "Tarzán de los monos"}, autor: "Edgar Rice Burroughs", delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/tarzan-de-los-monos"} },
    { titulo: {"es": "El libro de la selva"}, autor: "Rudyard Kipling", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-libro-de-la-selva"} },
    { titulo: {"es": "Sobre el problema de la empatía"}, autor: "Santa Teresa Benedicta de la Cruz (Edith Stein)", delibris: null, estimada: {"valor": 6, "genero": "Pensamiento"} },
    { titulo: {"es": "Ofrenda lírica (Gitanjali)"}, autor: "Rabindranath Tagore", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/ofrenda-lirica"} },
    { titulo: {"es": "La luna nueva"}, autor: "Rabindranath Tagore", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-luna-nueva"} },
    { titulo: {"es": "El jardinero"}, autor: "Rabindranath Tagore", delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/el-jardinero"} },
    { titulo: {"es": "La anunciación a María"}, autor: "Paul Claudel", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/la-anunciacion-maria"} },
    { titulo: {"es": "El zapato de raso"}, autor: "Paul Claudel", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/el-zapato-de-raso"} },
    { titulo: {"es": "Cinco grandes odas"}, autor: "Paul Claudel", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/cinco-grandes-odas"} },
    { titulo: {"es": "El rehén"}, autor: "Paul Claudel", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/lotage"} },
    { titulo: {"es": "Conocimiento del Este"}, autor: "Paul Claudel", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/conocimiento-del-este"} },
    { titulo: {"es": "Dublineses"}, autor: "James Joyce", delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/dublineses"} },
    { titulo: {"es": "Al faro"}, autor: "Virginia Woolf", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/al-faro"} },
    { titulo: {"es": "El cuarto de Jacob"}, autor: "Virginia Woolf", delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/el-cuarto-de-jacob"} },
    { titulo: {"es": "Noche y día"}, autor: "Virginia Woolf", delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/noche-y-dia"} },
    { titulo: {"es": "Fouché"}, autor: "Stefan Zweig", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/fouche"} },
    { titulo: {"es": "Tres maestros: Balzac, Dickens, Dostoievski"}, autor: "Stefan Zweig", delibris: {"valor": 6, "genero": "Pensamiento", "url": "https://www.delibris.org/es/tres-maestros-balzac-dickens-dostoievsky"} },
    { titulo: {"es": "Ardiente secreto"}, autor: "Stefan Zweig", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/ardiente-secreto"} },
    { titulo: {"es": "Jeremías"}, autor: "Stefan Zweig", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/jeremias"} },
    { titulo: {"es": "Mendel el de los libros"}, autor: "Stefan Zweig", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/mendel-el-de-los-libros"} },
    { titulo: {"es": "Carta de una desconocida"}, autor: "Stefan Zweig", delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/carta-de-una-desconocida"} },
    { titulo: {"es": "Veinticuatro horas en la vida de una mujer"}, autor: "Stefan Zweig", delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/veinticuatro-horas-en-la-vida-de-una-mujer-y-otros-relatos"} },
    { titulo: {"es": "Crimen y castigo"}, autor: "Fiódor Dostoievski", delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/crimen-y-castigo"} },
    { titulo: {"es": "Los hermanos Karamázov"}, autor: "Fiódor Dostoievski", delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/los-hermanos-karamazov"} },
    { titulo: {"es": "Los miserables"}, autor: "Victor Hugo", delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/los-miserables"} },
    { titulo: {"es": "Fábulas de Esopo"}, autor: "Esopo", delibris: null, estimada: {"valor": 6, "genero": "Literatura"} },
    { titulo: {"es": "El paraíso perdido"}, autor: "John Milton", delibris: null, estimada: {"valor": 6, "genero": "Literatura"} },
    { titulo: {"es": "Jane Eyre"}, autor: "Charlotte Brontë", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/jane-eyre"} },
    { titulo: {"es": "Cumbres borrascosas"}, autor: "Emily Brontë", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/cumbres-borrascosas"} },
    { titulo: {"es": "Moby Dick"}, autor: "Herman Melville", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/moby-dick"} },
    { titulo: {"es": "Canción de Navidad"}, autor: "Charles Dickens", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/cancion-de-navidad"} },
    { titulo: {"es": "El conde de Montecristo"}, autor: "Alexandre Dumas", delibris: {"valor": 5, "genero": "Literatura", "url": "https://www.delibris.org/es/el-conde-de-montecristo"} },
    { titulo: {"es": "Robinson Crusoe"}, autor: "Daniel Defoe", delibris: {"valor": 6, "genero": "Literatura", "url": "https://www.delibris.org/es/robinson-crusoe"} }
  ],

  // Cola interna de obras con derechos (el sitio no la muestra): via "permiso" = pedirlo al titular
  // por escrito (skill buscar-libros, sección 4) y, con el sí, alojar; via "esperar" = libre en Chile
  // pero no en EE.UU. (GitHub Pages), entra a `buscados` el 1 de enero de `libre`. estado:
  // "por pedir" | "pedido dd-mmm-aaaa" | "concedido" | "negado". Fuente de cada dato en `fuente`.
  pendientesDerechos: [
    { obra: "Novelas de Georgette Heyer (Arabella, Frederica, Venetia, Cotillion y otras)", autor: "Georgette Heyer (m. 1974)", via: "permiso", libre: "2045", titular: "The Estate of Georgette Heyer, representado por Peter Buckman (The Ampersand Agency); en español, Ediciones Palabra", contacto: "office@theampersandagency.co.uk", fuente: "https://theampersandagency.co.uk/contact", estado: "pedido 22-oct-2026" },
    { obra: "The Giver (El dador)", autor: "Lois Lowry (viva)", via: "permiso", libre: null, titular: "Lois Lowry; editorial original HMH (Houghton Mifflin), en español Editorial Everest (trad. Luisa Balseiro)", contacto: "formulario de https://loislowry.com/contact/", fuente: "https://loislowry.com/contact/", estado: "por pedir" },
    { obra: "Obras de José Miguel Ibáñez Langlois (Libro de la Pasión, Por qué sufrir, La Virgen María y otras)", autor: "José Miguel Ibáñez Langlois (vivo)", via: "permiso", libre: null, titular: "el autor; editorial Rialp", contacto: "ediciones@rialp.com, +34 913 260 504", fuente: "https://www.rialp.com/autor/jose-miguel-ibanez-langlois/", estado: "pedido 22-oct-2026" },
    { obra: "Obras de Enrique Monasterio (El Belén que puso Dios, Pensar por libre, Relatos a la sombra de la Cruz, Un safari en mi pasillo)", autor: "Enrique Monasterio", via: "permiso", libre: null, titular: "el autor; El Belén que puso Dios, Ediciones Palabra (descatalogado)", contacto: "monasterix@gmail.com (correo del autor en su blog; Palabra: palabra@palabra.es)", fuente: "https://pensarporlibre.blogspot.com/", estado: "pedido 22-oct-2026" },
    { obra: "Edward o el Caballero Verde y Orencio y Eloísa (hoy fichas con enlace: edward-caballero-verde, orencio-y-eloisa)", autor: "Benjamín Franzani (vivo)", via: "permiso", libre: null, titular: "el autor; editorial Vuelo Ártico", contacto: "info@vueloartico.com (contacto de prensa en su sitio)", fuente: "https://www.benjaminfranzani.com/p/para-resenadores-y-prensa.html", estado: "pedido 22-oct-2026" },
    { obra: "Diario de santa Faustina, «La Divina Misericordia en mi alma»", autor: "Santa Faustina Kowalska (m. 1938)", via: "permiso", libre: "2048", titular: "Congregación de las Hermanas de Nuestra Señora de la Misericordia (Cracovia); edición en español de Marian Press, Stockbridge (trad. Eva Bylicka)", contacto: "misericordia@faustyna.pl (Wydawnictwo Misericordia, editorial de la congregación); la traducción al español es © 1993 de los Padres Marianos de Stockbridge, y la congregación la publica gratis en un lector en línea, no en PDF (santafaustina.es/el-diario-2/; hoy ficha con enlace: diario-santa-faustina)", fuente: "https://www.faustyna.pl/zmbm/kontakt/", estado: "pedido 22-oct-2026" },
    { obra: "The Ordinary Princess", autor: "M. M. Kaye (m. 2004)", via: "permiso", libre: "2075", titular: "The Estate of M. M. Kaye, representado por Georgia Glover (David Higham Associates); editorial actual Penguin", contacto: "reception@davidhigham.co.uk (el formulario de permisos de la agencia es solo para extractos)", fuente: "https://davidhigham.co.uk/authors-dh/m-m-kaye/", estado: "pedido 22-oct-2026" },
    { obra: "Catálogo de la Fundación Gratis Date (74 obras: Iraburu, Rivera, Marmion y otras; EPUB y PDF en gratisdate.org/textos.php), incluido el Marmion que Fénix ya aloja", autor: "José María Iraburu (n. 1935), José Rivera (m. 1991) y otros", via: "permiso", libre: null, titular: "Fundación Gratis Date, Pamplona", contacto: "fundacion@gratisdate.org (el sitio no tiene formulario)", fuente: "https://www.gratisdate.org/fundacion.php: «permite la reproducción total o parcial de sus obras [...] con tres condiciones: 1ª Citación de procedencia. 2ª Aviso previo, que permita autorizar la reproducción. 3ª Exclusión de todo fin de lucro» (leído el 22-oct-2026); basta el aviso y guardar su respuesta", estado: "pedido 23-oct-2026" },
    { obra: "Teología espiritual encarnada (San Pablo, 2005; hoy sin ficha)", autor: "Víctor Manuel Fernández (vivo)", via: "permiso", libre: null, titular: "el autor y San Pablo Argentina", contacto: null, fuente: "https://repositorio.uca.edu.ar/handle/123456789/7028: el repositorio UCA le pone CC BY-NC-SA 4.0 en metadatos, pero el PDF dice «La Biblioteca posee la autorización del autor y de la editorial para su divulgación en línea»: el permiso es para la UCA, no para terceros; por ahora solo enlace a esa descarga", estado: "por pedir" },
    { obra: "El principito", autor: "Antoine de Saint-Exupéry (m. 1944)", via: "esperar", libre: "2039", titular: "libre en Chile desde 2015; en EE.UU. protegido hasta el 31-dic-2038 (publicado en 1943)", contacto: null, fuente: "https://www.delibris.org/es/el-principito", estado: "en espera" },
    { obra: "Rebelión en la granja", autor: "George Orwell (m. 1950)", via: "esperar", libre: "2041", titular: "libre en Chile desde 2021; en EE.UU. protegido hasta el 31-dic-2040 (publicado en 1945)", contacto: null, fuente: "https://www.delibris.org/es/rebelion-en-la-granja", estado: "en espera" }
  ],

  // Ids de fichas que se fusionaron en otra: el enlace viejo (libro/<id>/ o #libro/<id>) lleva a la
  // ficha nueva, en la versión del idioma indicado. Leídos y favoritos guardados con el id viejo se conservan.
  alias: {
    "imitacion-de-cristo-granada": { id: "imitacion-de-cristo", idioma: "es" },
    "confesiones-es": { id: "confesiones", idioma: "es" },
    "apology-of-socrates": { id: "apologia-de-socrates", idioma: "en" }
  },

  // Fichas que herramientas/revisar_duplicados.js confunde pero son obras distintas, con el porqué.
  distintos: [
    { ids: ["historia-de-un-alma", "teresa-exclamaciones-del-alma-a-dios"], porque: "dos santas distintas: la autobiografía de santa Teresa de Lisieux y las Exclamaciones de santa Teresa de Jesús" },
    { ids: ["quiroga-cuentos-de-la-selva", "quiroga-cuentos-de-amor-de-locura-y-de-muerte"], porque: "dos libros de cuentos distintos: los de la selva para niños (1918) y los de amor, de locura y de muerte (1917)" },
    { ids: ["apologia-de-socrates", "jenofonte-apologia-de-socrates"], porque: "dos obras: la Apología de Platón y la de Jenofonte" },
    { ids: ["escriva-cartas-1", "escriva-cartas-2"], porque: "volúmenes distintos: cartas 1 a 4 y cartas 5 a 8" },
    { ids: ["escriva-cartas-1", "escriva-carta-29"], porque: "la carta 29 no está en el volumen I" },
    { ids: ["escriva-cartas-2", "escriva-carta-29"], porque: "la carta 29 no está en el volumen II" },
    { ids: ["perez-galdos-la-corte-de-carlos-iv", "galdos-memorias-cortesano-1815"], porque: "dos Episodios nacionales distintos" },
    { ids: ["chesterton-the-everlasting-man", "chesterton-the-man-who-was-thursday"], porque: "dos obras de Chesterton: un ensayo de 1925 y una novela de 1908" },
    { ids: ["chesterton-the-innocence-of-father-brown", "chesterton-the-wisdom-of-father-brown"], porque: "la primera y la segunda colección de relatos del padre Brown" }
  ],

  oraciones: [
    {
      id: "unirse-a-jesus",
      titulo: { es: "Oración para unirse a Jesús", en: "Prayer to Unite Oneself to Jesus" },
      autor: "Paul de Jaegher, S.J. - oración final de «One with Jesus»",
      destacada: true,
      es: [
        "Oh Jesús, mi amante Salvador, tantas veces has dicho que tienes sed de nuestras almas, sed de seguir amando, en nosotros y por medio de nosotros, a tu Padre celestial, por quien moriste en la Cruz. Anhelas tener millones de vidas, millones de corazones con que seguir amándolo hasta el fin de los tiempos.",
        "Vengo, pues, oh Jesús, a darme y consagrarme enteramente a Ti, con todo lo que tengo y soy. Que desde ahora sea plenamente tuyo, que no me pertenezca más a mí mismo, sino del todo a Ti; que no exista ya para mi propio gusto, sino para el tuyo. Haz en mí y por medio de mí todo lo que quieras, y que yo, plenamente identificado contigo, llegue a ser para Ti como otra humanidad, que te permita seguir amando apasionadamente a tu Padre celestial y a tu Madre santísima.",
        "Que mis ojos, hechos tus ojos, miren solo lo que Tú quieres ver; que mis labios pronuncien solo tus palabras: palabras de mansedumbre, de bondad y de caridad amorosa. Que mi mente se llene de tus pensamientos divinos y que mi corazón, muerto al amor propio, arda con tu amor ardiente al Padre y con tu celo incansable por las almas.",
        "Ayúdame, oh divino Maestro, a hacerlo todo contigo y por Ti. Hazme dócil a tus inspiraciones divinas, para que en cada momento cumpla perfectamente tus menores deseos. Ayúdame a olvidarme de mí y lléname hasta el borde de Ti, para que, como el Apóstol de los gentiles, ya no viva yo, sino que vivas Tú solo en mí. En una palabra, sé la vida de mi vida y el alma de mi alma. Que mi único deseo aquí en la tierra sea expresar continuamente tu amor al Padre, y mi única alegría sea tu alegría, dándote a Dios, a la Santísima Virgen María y a las almas en cada uno de mis actos. Amén."
      ],
      en: [
        "O Jesus, my loving Saviour, You have so repeatedly said that You are thirsting for our souls, thirsting to continue loving, within us and through us, Your heavenly Father, for whom You died on the Cross. You long to have millions of lives, millions of hearts to go on loving Him with, to the end of time.",
        "I come then, O Jesus, to give and consecrate myself entirely to You, with all I have and am. May I henceforth be Your full property, not belonging any more to myself, but wholly to You, existing no more for my own enjoyment but for Yours. Do in me and through me all You wish to, and may I, fully identified with You, become like another humanity to You, enabling You still to love passionately Your Heavenly Father and Blessed Mother.",
        "May my eyes, becoming Your eyes, look only at what You wish to see, may my lips utter only Your words - words of meekness, kindness and loving charity. May my mind be filled with Your divine thoughts and may my heart, dead to self-love, be aglow with Your ardent love for the Father and Your untiring zeal for souls.",
        "Help me, O divine Master, to do everything with You and for You. Make me obedient to Your divine inspirations, so that I may at each moment fulfill perfectly Your least desires. Help me to forget myself and fill me to the brim with You, that, like the Apostle of the Gentiles, I may not live any more but You alone live in me. In a word, be the life of my life and the soul of my soul. May my one desire here on earth be to express continually Your love to the Father, and my one joy to be Your joy, by giving You to God, to the Blessed Virgin Mary and to souls, through every act of mine. Amen."
      ],
      nota: {
        es: "Texto inglés de la edición de 1953 de la traducción de 1946. La versión en español es una traducción de Proyecto Fénix.",
        en: "English text from the 1953 printing of the 1946 translation. The Spanish version is a Proyecto Fénix translation."
      }
    },
    {
      id: "trinidad",
      titulo: { es: "Oh Dios mío, Trinidad que adoro", en: "O my God, Trinity whom I adore" },
      autor: "Santa Isabel de la Trinidad, 21 de noviembre de 1904",
      destacada: false,
      es: [
        "Dios mío, Trinidad que adoro, ayúdame a olvidarme enteramente de mí mismo para establecerme en ti, inmóvil y apacible como si mi alma estuviera ya en la eternidad; que nada pueda turbar mi paz, ni hacerme salir de ti, mi inmutable, sino que cada minuto me lleve más lejos en la profundidad de tu Misterio. Pacifica mi alma. Haz de ella tu cielo, tu morada amada y el lugar de tu reposo. Que yo no te deje jamás solo en ella, sino que yo esté allí enteramente, totalmente despierta en mi fe, en adoración, entregada sin reservas a tu acción creadora."
      ],
      en: [],
      nota: {
        es: "Fragmento citado en el Catecismo, n. 260. Más adelante, la misma oración pide al Espíritu Santo ser para Cristo «una humanidad de añadidura» (une humanité de surcroît), de donde viene la expresión «otra humanidad».",
        en: "Excerpt quoted in the Catechism, no. 260 (Spanish edition). Later in the same prayer she asks the Holy Spirit that she may be for Christ «an additional humanity» (une humanité de surcroît), the source of the phrase «another humanity»."
      }
    }
  ]
};
