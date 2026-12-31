"""Los PDF de Fénix viven en otro sitio de GitHub Pages: el repo `fenix-pdf`.

Por qué: GitHub Pages publica como máximo 1 GB por sitio y `fenix` llegó a 912 MB el 4-dic-2026,
con los PDF como casi la mitad. Las Releases no sirven: GitHub entrega sus archivos como descarga
obligada y el PDF dejaba de abrirse en el visor del navegador. Un segundo sitio del mismo dominio
(talcaldeg.github.io/fenix-pdf/) suma otro GB y el PDF se abre igual que antes.

Cómo queda:
- Desde el 25-dic-2026 el sitio enlaza los libros en Cloudflare (nube.py); este repo es el original y el
  respaldo de los PDF; su sitio de Pages publica solo los de más de 25 MiB y redirige los enlaces anteriores.
- En `fenix`, `libros/*.pdf` está en .gitignore: las herramientas siguen escribiendo el PDF en
  `libros/` de la copia, y `sesion.py publicar` copia los nuevos o cambiados a la carpeta local
  de `fenix-pdf` (hermana de `fenix`), los sube y recién después sube el sitio.

Uso a mano:
    python herramientas/pdfs.py pendientes <copia>   PDF de la copia que faltan o difieren en fenix-pdf
    python herramientas/pdfs.py subir <copia>        los copia a fenix-pdf, commit y push
"""
import filecmp
import os
import shutil
import subprocess
import sys
from pathlib import Path

REPO_URL = "https://github.com/talcaldeg/fenix-pdf.git"
SITIO_PDF = "https://talcaldeg.github.io/fenix-pdf/"


def carpeta_pdf() -> Path:
    """La copia local de fenix-pdf: hermana de la carpeta principal de fenix (se busca hacia arriba,
    para que sirva igual desde fenix/ o desde fenix/.sesiones/<tema>/). Si no está, se clona."""
    aqui = Path(__file__).resolve().parent.parent
    for p in [aqui, *aqui.parents]:
        if (p / "fenix-pdf" / ".git").is_dir():
            return p / "fenix-pdf"
    principal = next((p for p in [aqui, *aqui.parents] if p.name == "fenix" and (p / ".git").exists()), None)
    if principal is None:
        sys.exit("No se encontró la carpeta principal de fenix para clonar fenix-pdf a su lado.")
    destino = principal.parent / "fenix-pdf"
    subprocess.run(["git", "clone", "-q", REPO_URL, str(destino)], check=True)
    return destino


def git(*args, cwd):
    r = subprocess.run(["git", *args], cwd=cwd, capture_output=True, text=True, encoding="utf-8")
    if r.returncode != 0:
        sys.exit(f"git {' '.join(args)} falló en {cwd}:\n{r.stdout}{r.stderr}")
    return r


def pendientes(copia) -> list:
    """PDF de libros/ de la copia que no están en fenix-pdf o cuyo contenido cambió."""
    origen = Path(copia) / "libros"
    destino = carpeta_pdf() / "libros"
    return [p for p in sorted(origen.glob("*.pdf"))
            if not (destino / p.name).exists() or not filecmp.cmp(p, destino / p.name, shallow=False)]


def subir(copia) -> list:
    """Copia los PDF pendientes a fenix-pdf y los sube. Devuelve los nombres subidos."""
    lista = pendientes(copia)
    if not lista:
        return []
    repo = carpeta_pdf()
    git("pull", "-q", "--rebase", "origin", "main", cwd=repo)
    for p in lista:
        shutil.copy2(p, repo / "libros" / p.name)
    git("add", "libros", cwd=repo)
    git("commit", "-q", "-m", "PDF: " + ", ".join(p.stem for p in lista)
        + "\n\nCo-Authored-By: Claude <noreply@anthropic.com>", cwd=repo)
    for _ in range(3):
        r = subprocess.run(["git", "push", "-q", "origin", "HEAD:main"], cwd=repo, capture_output=True, text=True)
        if r.returncode == 0:
            return [p.name for p in lista]
        git("pull", "-q", "--rebase", "origin", "main", cwd=repo)
    sys.exit("No se pudieron subir los PDF a fenix-pdf tras 3 intentos.")


def ruta_local(nombre: str) -> Path:
    """Dónde leer un PDF publicado (para revisarlo o cotejarlo): la copia de fenix-pdf."""
    return carpeta_pdf() / "libros" / Path(nombre).name


if __name__ == "__main__":
    if len(sys.argv) != 3 or sys.argv[1] not in ("pendientes", "subir"):
        sys.exit(__doc__)
    if sys.argv[1] == "pendientes":
        for p in pendientes(sys.argv[2]):
            print(p.name)
    else:
        print("Subidos:", ", ".join(subir(sys.argv[2])) or "ninguno")
