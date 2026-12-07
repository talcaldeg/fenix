"""Citas cortadas a la mitad de la frase.

Una cita de la ficha se muestra sola (cita del día, sección Citas, página del libro): tiene que
leerse completa. Él (7-dic-2026) vio en la portada «...antes que dejarme pasar una noche a la»
(Poe) y «que Cortesía había plantado» (Dante): el agente que armó la ficha cortó la frase a un
largo fijo o tomó un trozo de verso. Las usan revisar_entrega.py (al recibir) y revisar_diseno.py
(al publicar, sobre todo datos.js).
"""
import re

# Palabras con las que una frase no puede terminar: si la cita acaba en una, se cortó.
FUNCIONALES = set("""
a al de del la las el los lo un una unos unas y e o u ni que en con por para sin sobre entre
se su sus mi mis tu tus le les me te nos os cuando como donde pues porque mas pero muy tan
cual cuyo cuya qué cuál
the of and to an in on for with from his her its their our your my which whose that
when where as but or nor than into upon
""".split()) - {"me"}  # «at», «by», «me» cierran bien en inglés: «looked at», «gone by», «brought it me»

# Si la cita empieza en minúscula con una de estas, es la cola de otra frase.
ARRANQUES = set("que y e pero porque pues para como cuando donde sin con de and but for of the where whose when which".split())

CIERRE = tuple('.!?…»"”’)')


def cita_cortada(t: str) -> str:
    """Devuelve por qué la cita está cortada, o '' si se lee completa."""
    t = (t or "").strip()
    if not t:
        return "vacía"
    palabras = t.split()
    ultima = re.sub(r"^[¡¿«“\"(]+", "", palabras[-1]).lower()
    if ultima in FUNCIONALES:
        return f"termina en «{palabras[-1]}»"
    primera = re.sub(r"^[¡¿«“\"(]+", "", palabras[0])
    if primera[:1].islower() and primera.lower() in ARRANQUES and not t.endswith(CIERRE):
        return f"empieza en «{palabras[0]}» y no cierra la frase"
    return ""


def cortadas(datos_js) -> list:
    """(línea, id, motivo, cita) de cada cita cortada de datos.js, versiones incluidas."""
    from pathlib import Path
    idact, dentro, out = None, False, []
    for i, l in enumerate(Path(datos_js).read_text(encoding="utf-8").split("\n"), 1):
        m = re.match(r'\s*id:\s*"([^"]+)"', l)
        if m:
            idact = m.group(1)
        if re.search(r'"?citas"?:\s*\[', l):
            dentro = True
            l = l.split("citas", 1)[1].split("[", 1)[1]
        if dentro:
            for s in re.findall(r'"((?:[^"\\]|\\.)*)"', l.split("]")[0] if "]" in l else l):
                por = cita_cortada(s)
                if por:
                    out.append((i, idact, por, s))
            if "]" in l:
                dentro = False
    return out


if __name__ == "__main__":
    # python herramientas/citas.py [datos.js]: lista las citas cortadas del catálogo.
    import sys
    from pathlib import Path
    sys.stdout.reconfigure(encoding="utf-8")
    malas = cortadas(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / "datos.js")
    for f in malas:
        print("\t".join(map(str, f)))
    print(f"{len(malas)} citas cortadas", file=sys.stderr)
    sys.exit(1 if malas else 0)
