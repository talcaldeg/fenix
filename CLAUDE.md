# Proyecto Fénix

Biblioteca gratuita en https://talcaldeg.github.io/fenix/ (GitHub Pages desde `main`). Cómo
agregar un libro y la estructura: `README.md`. Criterios editoriales: memoria `proyecto_fenix`.

**Regla dura:** cada corrección que él haga a un libro se escribe en el mismo turno como criterio
en `proyecto_fenix` (la clase de error, no solo el caso) y se le recomienda auditar los demás
libros publicados por ese mismo error, nombrándolos. Memoria `feedback_correccion_actualiza_memoria`.

## Varias sesiones a la vez (regla dura)

Nunca se edita la carpeta principal `fenix\`: cada sesión trabaja en su propia copia y publica
desde ahí, así no se pisa con las demás.

```bash
python herramientas/sesion.py nueva <tema>                 # crea .sesiones/<tema> e imprime la ruta
python herramientas/sesion.py publicar <tema> -m "mensaje" # commit, revisa sus libros, entra a la cola y espera a verlo en internet
python herramientas/sesion.py estado                       # cómo va la cola; si quedó a medias, la retoma
python herramientas/sesion.py cerrar <tema>                # al terminar
```

- Todo se edita y se prueba dentro de `.sesiones/<tema>` (rutas absolutas a esa copia).
- Un solo publicador junta todo lo que haya en la cola y lo sube de una vez (páginas, guardia,
  Cloudflare y `main`). Corre aparte de la sesión y termina solo; trabaja en `.sesiones/_publicador`,
  que no se toca ni se edita. Registro: `.git/fenix_cola/publicador.log`.
- Solo está publicado cuando dice «EN LÍNEA». «Guardado en GitHub» no basta: GitHub puede tardar en subirlo
  (30-dic-2026), y a él no se le avisa que salió hasta entonces.
- `publicar` va en segundo plano. Si se corta (falta de memoria), el libro sigue en la cola y sale igual:
  no se relanza, se mira `estado`.
- Lo que choca o falla queda fuera con su motivo y lo demás sale. Las páginas generadas nunca chocan;
  si choca una fuente (`datos.js`, `index.html`), se resuelve en la copia (`git rebase origin/main`) y
  se vuelve a publicar. Prueba: `herramientas/test_sesion.py`.
- No se borra `.git/index.lock` ni se hace `git add -A` en la carpeta principal.
- Vista previa de una copia: `python -m http.server <puerto> -d .sesiones/<tema>`.

## Guardia de libros (regla dura)

`publicar` corre `herramientas/revisar_libros.py` sobre los EPUB y PDF que cambiaron: portada y
láminas sin deformar, índice del PDF que no lleve a la portada, fondo parejo, notas sin cursiva y
ex libris como segunda página. Si falla, se rehace el libro; la guardia no se afloja.

## Guardia de diseño (regla dura)

`publicar` corre `herramientas/revisar_diseno.py` (Chromium en 7 ventanas, de 360 px a 1920 px):
el hero completo, cifras incluidas, cabe en la primera pantalla; ninguna vista tiene scroll
horizontal ni errores de JavaScript; el menú cabe en una línea. Si falla, no sube.

- Se arregla el diseño, nunca se afloja la guardia ni se saca una ventana.
- Lo nuevo que tenga que verse sí o sí (una sección, un botón, un bloque arriba) se suma como
  revisión a `revisar_diseno.py` en el mismo cambio, así el siguiente cambio no lo rompe.
- Para mirar: `python herramientas/revisar_diseno.py --capturas <carpeta>`.
