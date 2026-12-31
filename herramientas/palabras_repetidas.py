# -*- coding: utf-8 -*-
"""Palabras que se repiten en un mismo párrafo de una edición propia (él, 31-dic-2026: «meternos más en serio...
tomar en serio... tomamos en serio», *Ir con Jesús*; GUIA.md, error 45).

    python herramientas/palabras_repetidas.py editorial/<id>            las nuevas, sin revisar (sale con 1 si hay)
    python herramientas/palabras_repetidas.py editorial/<id> --todas    también las ya anotadas
    python herramientas/palabras_repetidas.py editorial/<id> --vistas   anota las que quedan como buscadas

`md_a_epub.py` no arma una edición de PROPIAS con repeticiones nuevas: una regla escrita no bastó (ENCARGO.md de
medita-sada ya la tenía). Se lee cada una: el descuido se reescribe; la buscada (la anáfora de un sermón, el tema
del párrafo) se anota con --vistas. Si después se toca ese párrafo, vuelve a salir. Lo escrito antes del 31-dic-2026
quedó anotado de entrada, sin leerse una por una. No mira citas «...», bloques `> ` ni notas: ahí el texto es ajeno.

Marca, en cada párrafo:
- la misma palabra (o su familia: «serio», «seria») dos veces a menos de CERCA palabras;
- la misma palabra tres o más veces en el párrafo.
Quedan fuera las palabras de función, los nombres propios y las que son tema del capítulo (TEMA por mil o más).
"""
import hashlib
import json
import re
import sys
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

PROPIAS = re.compile(r"^(sada-|otro-cristo$)")  # prosa editada o escrita por Fénix; se suma cada edición nueva
VISTAS = Path(__file__).resolve().parent / "repeticiones_vistas.json"
CERCA = 14
TEMA = 4.0
COMUNES = set("""ante bajo cabe cada como contra cual cuales cualquier cuando cuanto cuantas cuantos cuyo desde donde
durante ella ellas ello ellos entre esas esos esta estas este esto estos fuera hacia hasta incluso luego menos
mientras mismo misma mismos mismas mucho mucha muchos muchas nada nadie nosotros nuestra nuestro nuestras nuestros
nunca otra otro otras otros para pero poco poca pocos pocas porque pues quien quienes segun sido siempre sino sobre
solo tambien tampoco tanto tanta tantos tantas tener tengo tiene tienen tenemos tenia tuvo todas todos toda todo
unas unos ustedes vosotros antes despues entonces ahora aunque algo alguien alguna alguno algunos algunas
estar estaba estan estamos esta estoy haber habia habian hemos hace hacer hacen hizo hecho hacia puede pueden puedo
podemos poder podria podia quiere quiero querer decir dice dicen dijo deja sera seria sean eran fueron somos eres
tener vamos esas aquel aquella aquellos aquellas parte cosa cosas vez veces manera asi aqui alli mejor mayor""".split())


def llano(s):
    return "".join(c for c in unicodedata.normalize("NFD", s.lower()) if unicodedata.category(c) != "Mn")


def raiz(p):
    """Familia aproximada: sin plural ni género; basta para «serio/seria», «nuevas/nuevo»."""
    p = re.sub(r"(es|s)$", "", p) if len(p) > 5 else p
    return re.sub(r"[aeo]$", "", p) if len(p) > 4 else p


def parrafos(texto):
    """(línea, párrafo sin citas, llamadas ni marcas) de la prosa propia."""
    for n, l in enumerate(texto.splitlines(), 1):
        if l.strip() and not re.match(r"\s*(#|>|\[\^|!\[|\{|\|)", l):
            l = re.sub(r"\[\^[^\]]+\]", "", l)
            yield n, re.sub(r"[*_]", "", re.sub(r"«[^»]*»", " § ", l))


def palabras(p):
    """(posición, palabra, raíz) de las que cuentan: ni de función ni con mayúscula a media frase."""
    for i, m in enumerate(re.finditer(r"[^\W\d_]+|§", p)):
        w = m.group(0)
        ll = llano(w)
        propio = w[0].isupper() and not re.search(r"(^|[.?!:¿¡]\s*)$", p[:m.start()].rstrip() + " " if m.start() else "")
        if len(ll) >= 5 and ll not in COMUNES and not propio:
            yield i, w, raiz(ll)


def revisar(archivo):
    """[(línea, palabra, veces, contexto, huella del párrafo y la palabra)] de un .md."""
    ps = [(n, p, list(palabras(p))) for n, p in parrafos(Path(archivo).read_text(encoding="utf-8"))]
    total = sum(len(re.findall(r"\w+", p)) for _, p, _ in ps) or 1
    cuenta = Counter(r for _, _, w in ps for _, _, r in w)
    out = []
    for n, p, ws in ps:
        por = defaultdict(list)
        for i, w, r in ws:
            por[r].append((i, w))
        for r, us in por.items():
            if len(us) < 2 or (cuenta[r] >= 6 and cuenta[r] * 1000 / total >= TEMA):
                continue
            cerca = any(b[0] - a[0] <= CERCA for a, b in zip(us, us[1:]))
            if cerca or len(us) >= 3:
                m = re.search(r"\b" + re.escape(us[0][1]) + r"\b", p)
                out.append((n, us[0][1], len(us), " ".join(p[max(0, m.start() - 30):m.start() + 110].split()),
                            hashlib.sha1(f"{r}|{p}".encode("utf-8")).hexdigest()[:12]))
    return out


def leer_vistas():
    return json.loads(VISTAS.read_text(encoding="utf-8")) if VISTAS.exists() else {}


def pendientes(carpeta, todas=False):
    """[(archivo, línea, palabra, veces, contexto, huella)] de la edición; sin las anotadas, salvo `todas`."""
    carpeta = Path(carpeta).resolve()
    vistas = set() if todas else set(leer_vistas().get(carpeta.name, []))
    return [(md.name, *r) for md in sorted(carpeta.glob("*.md")) if md.name != "nota.md"
            for r in revisar(md) if r[4] not in vistas]


def exigir(carpeta):
    """La llama md_a_epub.py: corta si una edición propia trae repeticiones sin revisar."""
    if not PROPIAS.match(Path(carpeta).resolve().name):
        return
    ps = pendientes(carpeta)
    if ps:
        mostrar(ps)
        sys.exit(f"{len(ps)} palabras repetidas en un mismo párrafo: reescribe las que sean descuido y anota las buscadas "
                 f"con «python herramientas/palabras_repetidas.py {carpeta} --vistas».")


def mostrar(ps):
    for a, n, w, k, ctx, _ in ps:
        print(f"  {a}:{n} «{w}» x{k}: ...{ctx}...")


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if len(args) != 1 or not Path(args[0]).is_dir():
        sys.exit(__doc__)
    if "--vistas" in sys.argv:
        v = leer_vistas()
        v[Path(args[0]).resolve().name] = sorted({p[5] for p in pendientes(args[0], todas=True)})
        VISTAS.write_text(json.dumps(v, ensure_ascii=False, indent=0, sort_keys=True) + "\n", encoding="utf-8", newline="\n")
        print("Anotadas.")
        return
    ps = pendientes(args[0], "--todas" in sys.argv)
    mostrar(ps)
    print(f"{len(ps)} repeticiones por mirar.")
    sys.exit(1 if ps else 0)


if __name__ == "__main__":
    main()
