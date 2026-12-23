"""Sube a YouTube las partes de una leyenda, siempre PRIVADAS y sin fecha: tú las publicas en Studio.

  python subir_leyenda.py varnholt --revisar     → muestra canal, títulos y descripciones; no sube nada
  python subir_leyenda.py varnholt 1 2 3         → sube esas partes (las ya subidas se saltan)

Título y descripción salen de ../leyendas/<leyenda>/publicar-N.md; video y portada, de ../salida/<leyenda>-parte-N/.
"""
import re
import sys
from pathlib import Path

import youtube

RAIZ = Path(__file__).resolve().parent.parent
CANAL = "Pixel Leyendas"
TAGS = ["Pixel Leyendas", "leyendas", "fantasía oscura", "historias", "historia animada", "animación", "cuento de terror", "shorts en español"]
youtube.CATEGORIA = "1"  # Cine y animación


def servicio():
    from googleapiclient.discovery import build
    return build("youtube", "v3", credentials=youtube.credenciales(), cache_discovery=False)


def textos(leyenda: str, n: str) -> tuple[str, str]:
    md = (RAIZ / "leyendas" / leyenda / f"publicar-{n}.md").read_text(encoding="utf-8")
    yt = md.split("## YouTube Shorts")[1].split("\n## ")[0]
    titulo = re.search(r"\*\*Título:\*\*\s*(.+)", yt)[1].strip()
    descripcion = re.search(r"\*\*Descripción:\*\*\s*\n(.+?)\n\*\*Comentario", yt, re.S)[1].strip()
    assert len(titulo) <= 100, f"Título de {len(titulo)} caracteres"
    return titulo, descripcion


def main(leyenda: str, partes: list[str]) -> None:
    canal = servicio().channels().list(part="snippet,statistics", mine=True).execute()["items"][0]
    print("Canal:", canal["snippet"]["title"], "| videos públicos:", canal["statistics"].get("videoCount"))
    if canal["snippet"]["title"].strip().lower() != CANAL.lower():
        sys.exit("La autorización es de otro canal: no subo nada.")
    revisar = partes == ["--revisar"]
    for n in ["1", "2", "3"] if revisar else partes:
        d = RAIZ / "salida" / f"{leyenda}-parte-{n}"
        video, portada, marca = d / f"{leyenda}-parte-{n}.mp4", d / f"portada-parte-{n}.png", d / "youtube.txt"
        titulo, descripcion = textos(leyenda, n)
        if revisar:
            print(f"\n[{n}] {titulo} ({len(titulo)})\n{descripcion}\n→ {video.stat().st_size / 1e6:.0f} MB, portada {portada.stat().st_size / 1e6:.2f} MB, subido: {marca.exists()}")
            continue
        if marca.exists():
            print(f"Parte {n}: ya estaba subida: {marca.read_text(encoding='utf-8').strip()}")
            continue
        url = youtube.subir_video(video, titulo, descripcion, TAGS, publicar=None)
        marca.write_text(url + "\n", encoding="utf-8")
        print(f"Parte {n}: {url} (privado)")
        youtube.poner_miniatura(url, portada)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2:] or ["--revisar"])
