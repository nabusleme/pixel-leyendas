"""Sube el audio a un nivel dado y frena solo los picos.  python scripts/nivelar.py entrada.wav salida.wav [-15.7]"""
import sys
import wave

import numpy as np

entrada, salida = sys.argv[1:3]
meta = float(sys.argv[3]) if len(sys.argv) > 3 else -15.7  # nivel de la parte 1
with wave.open(entrada) as w:
    p = w.getparams()
    x = np.frombuffer(w.readframes(-1), "<i2").reshape(-1, p.nchannels) / 32768
db = lambda v: 20 * np.log10(np.sqrt((v ** 2).mean()))
bloque, techo, g = p.framerate // 200, 0.93, 10 ** ((meta - db(x)) / 20)
for _ in range(4):  # el freno baja un poco el promedio: se compensa
    pico = np.array([abs(x[i:i + bloque]).max() for i in range(0, len(x), bloque)]) * g
    freno = np.minimum(1, techo / np.maximum(pico, 1e-6))
    freno = np.array([freno[max(0, i - 4):i + 5].min() for i in range(len(freno))])  # anticipa el golpe
    freno = np.convolve(np.pad(freno, 4, "edge"), np.hanning(11)[1:-1] / np.hanning(11).sum(), "valid")
    curva = np.interp(np.arange(len(x)), np.arange(len(freno)) * bloque + bloque / 2, freno)
    y = x * g * curva[:, None]
    g *= 10 ** ((meta - db(y)) / 20)
print("nivel", round(db(y), 1), "| pico", round(abs(y).max(), 3), "| tiempo frenado %", round((curva < 0.97).mean() * 100, 1), "| freno máximo dB", round(20 * np.log10(curva.min()), 1))
with wave.open(salida, "w") as w:
    w.setparams(p)
    w.writeframes((np.clip(y, -0.999, 0.999) * 32767).astype("<i2").tobytes())
