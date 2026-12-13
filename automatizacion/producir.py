"""Produce la parte de hoy de Pixel Leyendas, de punta a punta.

  python producir.py                    → la parte siguiente de la serie en curso (o planifica una nueva)
  python producir.py --juego "Nombre"   → si toca serie nueva, que sea sobre ese juego
  python producir.py --cantidad 3       → varias partes seguidas
  python producir.py --sin-subir        → no lo sube a YouTube aunque haya credenciales
  python producir.py --rehacer CARPETA  → rehace el video de esa carpeta con su guion.json, sin IA de guion
  python producir.py --ejemplo          → rehace el episodio de ejemplo de Remotion (sin IA)

La serie en curso queda en ../series.json (qué juego, qué parte toca, guiones ya publicados) y cada
video en ../salida/<fecha>_<juego>-parte-N/ con video.mp4, miniatura.jpg, publicar.txt y guion.json.
"""
import argparse
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
import traceback
import unicodedata
from pathlib import Path

AQUI = Path(__file__).resolve().parent
BASE = AQUI.parent
VIDEO = BASE / "video"
SALIDA = BASE / "salida"
EPISODIOS = VIDEO / "public" / "episodios"
SERIES = BASE / "series.json"  # va en el repo: la serie en curso y los juegos ya contados
HISTORIAL = BASE / "historial.json"  # va en el repo: un registro por video
GUIONES = BASE / "guiones"  # va en el repo: para poder rehacer videos
REGISTRO = SALIDA / "registro.log"
NPX = "npx.cmd" if os.name == "nt" else "npx"

sys.path.insert(0, str(VIDEO / "scripts"))
from voz import generar_voz  # noqa: E402
import episodio as ep_mod  # noqa: E402
import youtube  # noqa: E402


def log(msg: str) -> None:
    linea = f"[{dt.datetime.now():%Y-%m-%d %H:%M:%S}] {msg}"
    print(linea, flush=True)
    SALIDA.mkdir(parents=True, exist_ok=True)
    with open(REGISTRO, "a", encoding="utf-8") as f:
        f.write(linea + "\n")


def cargar_env() -> None:
    """Lee automatizacion/.env (ANTHROPIC_API_KEY=...) si existe, sin pisar el entorno."""
    env = AQUI / ".env"
    if env.exists():
        for linea in env.read_text(encoding="utf-8").splitlines():
            if "=" in linea and not linea.lstrip().startswith("#"):
                k, v = linea.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"'))


def slug(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower())
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:40] or "video"


def correr(cmd: list[str]) -> None:
    r = subprocess.run(cmd, cwd=VIDEO, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        raise RuntimeError(f"Falló: {' '.join(cmd[:3])}...\n{(r.stderr or r.stdout)[-2000:]}")


def gl_3d() -> str:
    """Con tarjeta de video en Windows; por software (CPU) en GitHub. GL_3D lo fuerza."""
    return f"--gl={os.environ.get('GL_3D') or ('angle' if os.name == 'nt' else 'swangle')}"


def leer(ruta: Path, defecto):
    return json.loads(ruta.read_text(encoding="utf-8")) if ruta.exists() else defecto


def escribir(ruta: Path, datos) -> None:
    ruta.write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")


# ---------------------------------------------------------------- video

def hacer_video(g: dict, id_: str, destino: Path) -> None:
    """Voz + datos del episodio + tomas 3D (Claude, la primera vez) + render a destino/video.mp4."""
    from tomas3d import con_tiempos, escribir_tomas, textos_frases
    carpeta = EPISODIOS / id_
    carpeta.mkdir(parents=True, exist_ok=True)
    try:
        log("Generando voz...")
        palabras = generar_voz(g["guion"], str(carpeta / "voz.mp3"))
        datos = ep_mod.construir(g, palabras, f"episodios/{id_}/voz.mp3")
        log(f"Voz de {datos['finVoz']:.1f} s")
        if not g.get("tomas3d"):
            g["tomas3d"] = escribir_tomas(g, textos_frases(datos["palabras"]), log)
        datos["tomas"] = con_tiempos(g["tomas3d"], datos)
        datos["gancho"] = (g.get("miniatura") or "").strip()
        props = carpeta / "episodio.json"
        escribir(props, datos)
        log("Renderizando video 3D...")
        correr([NPX, "remotion", "render", "Short3D", str(destino / "video.mp4"), f"--props={props}", "--log=error", gl_3d()])
    finally:
        shutil.rmtree(carpeta, ignore_errors=True)  # public/ liviano: Remotion lo copia en cada render


def caratula(g: dict, destino: Path) -> None:
    """Carátula: la primera toma congelada + el sello de la parte + el titular (JPG: YouTube acepta hasta 2 MB)."""
    primera = {k: v for k, v in g["tomas3d"][0].items() if k != "n"} | {"desde": 0, "hasta": 4}
    props = destino / "miniatura.props.json"
    escribir(props, {"texto": g.get("miniatura") or g["titulo"], "toma": primera, "serie": g["serie"],
                     "parte": g["parte"], "total": g["total"]})
    try:
        correr([NPX, "remotion", "still", "Miniatura3D", str(destino / "miniatura.jpg"), f"--props={props}",
                "--image-format=jpeg", "--jpeg-quality=88", "--log=error", gl_3d()])
    except RuntimeError as ex:  # sin carátula, YouTube elige un cuadro del video
        log(f"No se pudo hacer la carátula: {str(ex)[:200]}")
    finally:
        props.unlink(missing_ok=True)


# ---------------------------------------------------------------- series

def producir_uno(juego: str | None, subir: bool) -> Path:
    from ia import escribir_parte, planificar_serie

    series = leer(SERIES, {"actual": None, "terminadas": []})
    actual = series.get("actual")
    if not actual or actual["siguiente"] > len(actual["partes"]):
        if actual:  # la anterior ya terminó
            series["terminadas"].append(actual["juego"])
        actual = planificar_serie(series["terminadas"], juego, log=log)
        actual |= {"siguiente": 1, "guiones": [], "urls": [], "inicio": f"{dt.date.today()}"}
        series["actual"] = actual
        escribir(SERIES, series)
        log(f"Serie nueva: {actual['juego']} ({actual['titulo_serie']})")
    parte = actual["siguiente"]

    g = escribir_parte(actual, parte, actual["guiones"], log=log)
    g["anteriores_urls"] = list(actual["urls"])
    log(f"Guion aprobado: {g['titulo']} (parte {parte}/{g['total']})")

    id_ = f"{dt.datetime.now():%Y-%m-%d_%H%M}_{slug(g['juego'])}-parte-{parte}"
    destino = SALIDA / id_
    destino.mkdir(parents=True, exist_ok=True)
    hacer_video(g, id_, destino)
    caratula(g, destino)

    escribir(destino / "guion.json", g)
    GUIONES.mkdir(exist_ok=True)
    escribir(GUIONES / f"{id_}.json", g)
    (destino / "publicar.txt").write_text(
        f"TÍTULO\n{youtube.titulo_completo(g)}\n\n"
        f"DESCRIPCIÓN\n{youtube.descripcion_completa(g, g['anteriores_urls'])}\n\n"
        f"ETIQUETAS (pegar en 'Etiquetas')\n{', '.join(g['tags'])}\n\n"
        f"GUION\n{g['guion']}\n", encoding="utf-8")

    # la parte queda hecha: la serie avanza aunque la subida falle (el video queda en la carpeta)
    actual["guiones"].append(g["guion"])
    actual["urls"].append(None)
    actual["siguiente"] = parte + 1
    escribir(SERIES, series)
    historial = leer(HISTORIAL, [])
    entrada = {"fecha": f"{dt.date.today()}", "juego": g["juego"], "parte": parte, "titulo": youtube.titulo_completo(g),
               "carpeta": id_}
    historial.append(entrada)
    escribir(HISTORIAL, historial)
    log(f"Listo: {destino}")

    if subir and youtube.hay_credenciales():
        for h in historial:  # un video por día: no repetir un día que ya tiene uno programado
            if h.get("publica"):
                youtube.DIAS_OCUPADOS.add(dt.date.fromisoformat(h["publica"][:10]))
        url = youtube.subir_carpeta(destino, log=log)
        if url:
            entrada["youtube"] = url
            if youtube.ultima_publicacion:
                entrada["publica"] = youtube.ultima_publicacion.isoformat()
            actual["urls"][-1] = url
            escribir(HISTORIAL, historial)
            escribir(SERIES, series)
    return destino


def rehacer(carpeta: str) -> None:
    destino = Path(carpeta).resolve()  # absoluta: Remotion corre dentro de video/
    if not (destino / "guion.json").exists():
        destino = SALIDA / Path(carpeta).name
    g = json.loads((destino / "guion.json").read_text(encoding="utf-8"))
    log(f"Rehaciendo: {g['titulo']}")
    hacer_video(g, destino.name, destino)
    caratula(g, destino)
    escribir(destino / "guion.json", g)
    log(f"Listo: {destino}")


# Episodio de ejemplo para Remotion Studio: una leyenda inventada (no es de ningún juego), sin IA.
EJEMPLO = {
    "serie": "LA LEYENDA DE PRUEBA", "parte": 1, "total": 3, "miniatura": "EL REINO DORMIDO",
    "guion": ("¡Un reino entero se quedó dormido en una sola noche! Esta es una leyenda inventada para probar "
              "el canal. El viejo rey guardaba un cristal que brillaba como una estrella. Un mago oscuro lo "
              "robó desde las ruinas del norte. ¿Qué pasará? ¡Sígueme para ver la parte 2!"),
    "enfasis": ["dormido", "cristal", "mago"],
    "tomas3d": [
        {"n": 1, "escena": "reino", "luz": "noche", "efecto": "magia"},
        {"n": 1, "escena": "aldea", "figura": "aldeano", "luz": "atardecer", "texto": "SOLO UNA PRUEBA"},
        {"n": 1, "escena": "trono", "figura": "rey", "objeto": "cristal", "texto": "EL CRISTAL"},
        {"n": 1, "escena": "ruinas", "figura": "mago", "figura2": "villano", "efecto": "destello", "texto": "¡ROBADO!"},
        {"n": 2, "escena": "abismo", "figura": "heroe"},
    ],
}


def rehacer_ejemplo() -> None:
    g = {**EJEMPLO, "cierre": "¿Qué pasará? ¡Sígueme para ver la parte 2!"}
    carpeta = EPISODIOS / "ejemplo"
    carpeta.mkdir(parents=True, exist_ok=True)
    from tomas3d import con_tiempos
    palabras = generar_voz(g["guion"], str(carpeta / "voz.mp3"))
    datos = ep_mod.construir(g, palabras, "episodios/ejemplo/voz.mp3")
    datos["tomas"] = con_tiempos(g["tomas3d"], datos)
    datos["gancho"] = g["miniatura"]
    escribir(carpeta / "episodio.json", datos)
    log(f"Ejemplo listo: {datos['finVoz']:.1f} s, {len(datos['tomas'])} tomas")


def main() -> int:
    ap = argparse.ArgumentParser(description="Produce la parte de hoy de Pixel Leyendas")
    ap.add_argument("--juego", help="juego de la próxima serie (solo si toca empezar una nueva)")
    ap.add_argument("--cantidad", type=int, default=1)
    ap.add_argument("--sin-subir", action="store_true", help="no subir a YouTube")
    ap.add_argument("--rehacer", metavar="CARPETA")
    ap.add_argument("--ejemplo", action="store_true")
    args = ap.parse_args()

    if args.ejemplo:
        rehacer_ejemplo()
        return 0
    cargar_env()
    if not (os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("ANTHROPIC_AUTH_TOKEN")):
        log("ERROR: falta la clave de Anthropic. Pégala en automatizacion/.env (ANTHROPIC_API_KEY=...).")
        return 2
    if args.rehacer:
        rehacer(args.rehacer)
        return 0
    errores = 0
    for _ in range(args.cantidad):
        try:
            producir_uno(args.juego, subir=not args.sin_subir)
        except Exception as e:  # noqa: BLE001 — registra y sigue
            errores += 1
            log(f"ERROR ({type(e).__name__}): {e}")
            with open(REGISTRO, "a", encoding="utf-8") as f:
                traceback.print_exc(file=f)
            break  # una parte que falla no se salta: la siguiente ejecución la reintenta
    return 1 if errores else 0


if __name__ == "__main__":
    sys.exit(main())
