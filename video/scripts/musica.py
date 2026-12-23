"""Prepara la música de una parte al mismo volumen que la parte 1.  python scripts/musica.py "public/varnholt/Track....wav" 2   (desde video/)"""
import shutil
import subprocess
import sys
import wave

import numpy as np

NPX = shutil.which("npx")


def leer(archivo: str) -> np.ndarray:
    subprocess.run([NPX, "remotion", "ffmpeg", "-y", "-loglevel", "error", "-i", archivo, "-ac", "1", "-ar", "16000", "out/medir.wav"], check=True)
    with wave.open("out/medir.wav") as w:
        return np.frombuffer(w.readframes(-1), "<i2") / 32768


def db(x: np.ndarray) -> float:
    return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)


pista, parte = sys.argv[1:3]
x, ref = leer(pista), leer("public/varnholt/musica-parte-1.mp3")
corte = 76 * 16000  # solo cuenta lo que suena en el video
ganancia = min(db(ref[:corte]) - db(x[:corte]), -20 * np.log10(abs(x).max()) - 0.5)
print("dura", round(len(x) / 16000, 1), "| nivel", round(db(x[:corte]), 1), "| referencia", round(db(ref[:corte]), 1), "| ganancia", round(ganancia, 1))
print("cada 5 s:", [round(db(x[i:i + 80000])) for i in range(0, len(x) - 40000, 80000)])
subprocess.run([NPX, "remotion", "ffmpeg", "-y", "-loglevel", "error", "-i", pista, "-af", f"volume={ganancia:.2f}dB", "-b:a", "192k", f"public/varnholt/musica-parte-{parte}.mp3"], check=True)
