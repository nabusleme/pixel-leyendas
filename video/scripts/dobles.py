"""Frases dichas por un personaje: reemplaza la voz del narrador en lo marcado como <madre>...</madre>.

  python scripts/dobles.py varnholt 2   (desde video/; usa parte-N-narrador.mp3/json y escribe parte-N.mp3/json)
"""
import json
import re
import shutil
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

import voz

HZ = 44100
PERSONAJES = {"madre": ("es-ES-ElviraNeural", "-20%", "-6Hz")}  # más lenta y grave: cansada, no alegre
ANTES, DESPUES, DUDA = 0.45, 0.75, 0.35  # aire alrededor de la frase y en sus comas
NPX = shutil.which("npx")


def ffmpeg(*a: str) -> None:
    subprocess.run([NPX, "remotion", "ffmpeg", "-y", "-loglevel", "error", *a], check=True)


def leer(mp3: Path) -> np.ndarray:
    ffmpeg("-i", str(mp3), "-ac", "1", "-ar", str(HZ), "out/dobles.wav")
    with wave.open("out/dobles.wav") as w:
        return np.frombuffer(w.readframes(-1), "<i2") / 32768


def nivel(x: np.ndarray) -> float:  # solo donde hay voz
    return float(np.sqrt((x[abs(x) > 0.02] ** 2).mean()))


def corte(x: np.ndarray, a: float, b: float) -> int:
    """Punto más silencioso entre dos momentos: ahí se corta sin que se note."""
    a, b, v = int(a * HZ), int(b * HZ), HZ // 100
    return a + v * int(np.argmin([(x[i:i + v] ** 2).sum() for i in range(a, max(b, a + v), v)])) + v // 2


def sala(x: np.ndarray) -> np.ndarray:
    """Un poco de eco corto, para que la frase se sienta cerca pero en el aire frío de la noche."""
    n = int(HZ * 0.9)
    cola = np.random.default_rng(5).normal(size=n) * np.exp(-6.5 * np.arange(n) / HZ)
    cola = np.convolve(cola, np.ones(9) / 9, "same")
    largo = len(x) + n
    eco = np.fft.irfft(np.fft.rfft(x, largo) * np.fft.rfft(cola, largo), largo)
    return np.pad(x, (0, n)) + eco / abs(eco).max() * abs(x).max() * 0.16


def marcas(leyenda: str, parte: str) -> list[tuple[str, int, int]]:
    texto = " ".join(re.sub(r"^\[\w+\]\s+", "", s) for s in Path(f"../leyendas/{leyenda}/parte-{parte}.txt").read_text(encoding="utf-8").splitlines() if s.strip())
    return [(m[1], len(re.sub(r"</?\w+>", "", texto[:m.start()]).split()), len(m[2].split())) for m in re.finditer(r"<(\w+)>(.+?)</\1>", texto)]


def main(leyenda: str, parte: str) -> None:
    d = Path("public") / leyenda
    datos = json.loads((d / f"parte-{parte}-narrador.json").read_text(encoding="utf-8"))
    x, base = leer(d / f"parte-{parte}-narrador.mp3"), datos["inicioVoz"]
    ps = [p for e in datos["escenas"] for p in e["palabras"]]
    for quien, i, n in marcas(leyenda, parte):
        frase = ps[i:i + n]
        a = corte(x, ps[i - 1]["fin"] - base - 0.02, frase[0]["inicio"] - base + 0.04)
        b = corte(x, frase[-1]["fin"] - base, ps[i + n]["inicio"] - base) if i + n < len(ps) else len(x)
        voz.VOZ, voz.VELOCIDAD, voz.TONO = PERSONAJES[quien]
        # cada coma es una duda: los trozos se graban aparte y se separan con silencio
        nuevas, trozos, reloj = [], [], 0.0
        for trozo in " ".join(p["texto"] for p in frase).split(", "):
            w = voz.generar_voz(trozo, "out/doble.mp3")
            ini0 = max(0, w[0]["inicio"] - 0.05)
            y = leer(Path("out/doble.mp3"))[int(ini0 * HZ):int((w[-1]["fin"] + 0.12) * HZ)]
            nuevas += [{"inicio": reloj + q["inicio"] - ini0, "fin": reloj + q["fin"] - ini0} for q in w]
            trozos += [y, np.zeros(int(HZ * DUDA))]
            reloj += len(y) / HZ + DUDA
        y = np.concatenate(trozos[:-1])
        r = int(HZ * 0.02)
        y[:r] *= np.linspace(0, 1, r); y[-r:] *= np.linspace(1, 0, r)
        y = sala(y * nivel(x) / nivel(y))
        ini = a / HZ + ANTES
        corre = max(0.0, ini + nuevas[-1]["fin"] - nuevas[0]["inicio"] + DESPUES - (ps[i + n]["inicio"] - base if i + n < len(ps) else 0))
        izq, der = x[:a].copy(), x[b:].copy()
        izq[-r:] *= np.linspace(1, 0, r); der[:r] *= np.linspace(0, 1, r)
        z = np.zeros(b + int(corre * HZ) + len(der) + HZ)
        z[:a] = izq
        z[b + int(corre * HZ):][:len(der)] += der
        s = int(ini * HZ); z[s:s + len(y)] += y
        for p, q in zip(frase, nuevas):
            p["inicio"], p["fin"] = (round(base + ini + 0.05 + q[k] - nuevas[0]["inicio"], 3) for k in ("inicio", "fin"))
        for p in ps[i + n:]:
            p["inicio"], p["fin"] = round(p["inicio"] + corre, 3), round(p["fin"] + corre, 3)
        x = z
        print(quien, [(p["texto"], p["inicio"], p["fin"]) for p in frase], "| corre", round(corre, 2), "s")
    x = x[:int((ps[-1]["fin"] - base + 0.6) * HZ)]
    with wave.open("out/dobles-final.wav", "wb") as w:
        w.setnchannels(1), w.setsampwidth(2), w.setframerate(HZ)
        w.writeframes((np.clip(x, -0.99, 0.99) * 32767).astype("<i2").tobytes())
    ffmpeg("-i", "out/dobles-final.wav", "-b:a", "160k", str(d / f"parte-{parte}.mp3"))
    (d / f"parte-{parte}.json").write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")
    print("termina en", ps[-1]["fin"])


if __name__ == "__main__":
    main(*sys.argv[1:3])
