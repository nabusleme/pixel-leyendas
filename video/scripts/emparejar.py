"""Acerca los pasajes muy fuertes y muy suaves de una pista (cambios lentos, sin bombeo).  python scripts/emparejar.py entrada.mp3 salida.mp3"""
import shutil
import subprocess
import sys
import wave

import numpy as np

CENTRO, PROPORCION, SUBE_MAX = -22.0, 0.35, 5.0
ff = lambda *a: subprocess.run([shutil.which("npx"), "remotion", "ffmpeg", "-y", "-loglevel", "error", *a], check=True)
ff("-i", sys.argv[1], "-ac", "2", "-ar", "44100", "out/emp.wav")
with wave.open("out/emp.wav") as w:
    x = np.frombuffer(w.readframes(-1), "<i2").reshape(-1, 2) / 32768
paso = 4410
e = np.array([(x[i:i + paso] ** 2).mean() for i in range(0, len(x), paso)])
suave = lambda v, n: np.convolve(np.pad(v, n // 2, "edge"), np.hanning(n + 2)[1:-1] / np.hanning(n + 2).sum(), "valid")[:len(v)]
nivel = 10 * np.log10(suave(e, 25) + 1e-7)
g = np.clip(CENTRO + PROPORCION * (nivel - CENTRO) - nivel, -12, SUBE_MAX)
g[nivel < -45] = np.minimum(g[nivel < -45], 0)  # no subir el silencio del final
g = suave(g, 15)
y = x * 10 ** (np.interp(np.arange(len(x)), np.arange(len(g)) * paso + paso / 2, g) / 20)[:, None]
y *= min(1, 0.95 / abs(y).max())
with wave.open("out/emp.wav", "wb") as w:
    w.setnchannels(2), w.setsampwidth(2), w.setframerate(44100)
    w.writeframes((y * 32767).astype("<i2").tobytes())
ff("-i", "out/emp.wav", "-b:a", "192k", sys.argv[2])
print("ganancia cada 5 s:", [round(float(v), 1) for v in g[::50]])
