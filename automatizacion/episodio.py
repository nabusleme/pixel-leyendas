"""Convierte un guion + la voz en los datos (props) que usa el video de Remotion."""
import unicodedata

PUNTUACION = "¿?¡!.,:;\"'()«»…—-"


def normalizar(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower().strip(PUNTUACION + " "))
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return s.strip(PUNTUACION)


def palabras_para_subtitulos(guion: str, palabras_tts: list[dict]) -> list[dict]:
    """Usa las palabras del guion (con signos ¿? ¡!) si coinciden una a una con las de la voz."""
    # La voz a veces junta varias palabras en una ("unos 385 millones"): se separan repartiendo el tiempo
    separadas = []
    for w in palabras_tts:
        partes = w["texto"].split()
        paso = (w["fin"] - w["inicio"]) / max(len(partes), 1)
        separadas += [{"texto": p, "inicio": w["inicio"] + k * paso, "fin": w["inicio"] + (k + 1) * paso}
                      for k, p in enumerate(partes)]
    tokens = guion.split()
    if len(tokens) == len(separadas):
        return [{**w, "texto": t} for w, t in zip(separadas, tokens)]
    return separadas


def buscar(palabras: list[dict], ref: str, desde: int = 0) -> int | None:
    """Índice de la primera palabra (desde `desde`) que coincide con la primera palabra de `ref`."""
    partes = ref.split()
    r = normalizar(partes[0]) if partes else ""
    if not r:
        return None
    norm = [normalizar(w["texto"]) for w in palabras]
    for i in range(desde, len(palabras)):
        if norm[i] == r:
            return i
    for i in range(desde, len(palabras)):  # coincidencia parcial (plurales, etc.)
        if len(r) >= 4 and (norm[i].startswith(r) or r.startswith(norm[i]) and len(norm[i]) >= 4):
            return i
    return None


def inicio_cierre(palabras: list[dict], cierre: str) -> float:
    """Segundo en que empieza la frase de cierre (las últimas palabras de la voz)."""
    n = len(cierre.split())
    i = max(0, len(palabras) - n)
    return palabras[i]["inicio"]


def construir(g: dict, palabras_tts: list[dict], audio: str) -> dict:
    """g: parte con 'guion', 'enfasis', 'cierre', 'serie', 'parte', 'total'."""
    palabras = palabras_para_subtitulos(g["guion"], palabras_tts)
    enfasis = sorted({palabras[i]["inicio"] for w in g.get("enfasis", [])
                      if (i := buscar(palabras, w, 1)) is not None})
    return {
        "audio": audio,
        "palabras": palabras,
        "finVoz": palabras[-1]["fin"],
        "enfasis": enfasis,
        "serie": g["serie"],
        "parte": g["parte"],
        "total": g["total"],
        "cierre": inicio_cierre(palabras, g["cierre"]),
    }
