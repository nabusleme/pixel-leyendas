"""Prueba del estilo de siluetas: voz de España (dos opciones), campana y viento sintetizados.

  python scripts/prueba_varnholt.py      (desde video/)
"""
import json
import re
import wave
from pathlib import Path

import numpy as np

import voz

TEXTO = ("Bajo la abadía de Varnholt hay una campana que nadie debe tocar. Una noche, sonó sola. "
         "Y quien la oyó, olvidó el nombre de alguien a quien amaba. "
         "Solo Ysra los recordaba a todos. Porque Ysra no podía oír.")
VOCES = {"alvaro": ("es-ES-AlvaroNeural", "-4%", "-8Hz"), "ximena": ("es-ES-XimenaNeural", "-4%", "-4Hz")}
INICIO = 0.7  # la voz entra después del primer golpe de campana
SALIDA = Path("public/varnholt")
HZ = 44100


def guardar(nombre: str, x: np.ndarray) -> None:
    x = x / np.abs(x).max() * 0.9
    with wave.open(str(SALIDA / nombre), "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(HZ)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def campana(base: float, dura: float) -> np.ndarray:
    t = np.arange(int(HZ * dura)) / HZ
    # parciales inarmónicos típicos de una campana: (proporción, volumen, caída)
    parciales = [(0.5, .9, .45), (1, 1, .7), (1.19, .7, .9), (1.5, .45, 1.2), (2, .6, 1.5), (2.52, .3, 2.4), (3.01, .25, 3), (4.1, .18, 4.5), (5.4, .1, 7)]
    x = sum(v * np.exp(-c * t) * np.sin(2 * np.pi * base * p * t * (1 + .0006 * i)) for i, (p, v, c) in enumerate(parciales))
    golpe = np.random.default_rng(3).normal(size=t.size) * np.exp(-60 * t) * .5
    return (x + golpe) * np.minimum(1, t / .003) * np.minimum(1, (dura - t) / .3)


def viento(dura: float) -> np.ndarray:
    n = int(HZ * dura)
    f = np.fft.rfftfreq(n, 1 / HZ)
    esp = np.fft.rfft(np.random.default_rng(7).normal(size=n)) * np.exp(-((f - 260) / 190) ** 2)
    t = np.arange(n) / HZ
    return np.fft.irfft(esp, n) * (.6 + .4 * np.sin(2 * np.pi * t / 5.3)) * np.minimum(1, t / .5) * np.minimum(1, (dura - t) / .5)


def con_signos(palabras: list[dict]) -> list[dict]:
    """La voz devuelve las palabras sin signos: los recupera del texto, en el mismo orden."""
    originales = TEXTO.split()
    assert [re.sub(r"\W", "", o) for o in originales] == [re.sub(r"\W", "", p["texto"]) for p in palabras]
    return [{"texto": o, "inicio": round(p["inicio"] + INICIO, 3), "fin": round(p["fin"] + INICIO, 3)} for o, p in zip(originales, palabras)]


if __name__ == "__main__":
    for nombre, (voz.VOZ, voz.VELOCIDAD, voz.TONO) in VOCES.items():
        palabras = con_signos(voz.generar_voz(TEXTO, str(SALIDA / f"{nombre}.mp3")))
        datos = {"voz": f"varnholt/{nombre}.mp3", "inicioVoz": INICIO, "palabras": palabras, "musica": "varnholt/musica.mp3" if (SALIDA / "musica.mp3").exists() else None}
        (SALIDA / f"{nombre}.json").write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")
        print(nombre, [(p["texto"], p["inicio"]) for p in palabras], palabras[-1]["fin"])
    guardar("campana.wav", campana(98, 5))
    guardar("viento.wav", viento(24))
