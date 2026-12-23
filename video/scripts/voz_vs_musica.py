"""Cuántos dB queda la voz sobre la música mientras se habla, escena por escena.  python scripts/voz_vs_musica.py varnholt 1 2 3"""
import json
import shutil
import subprocess
import sys
import wave

import numpy as np

HZ = 16000


def leer(a: str) -> np.ndarray:
    subprocess.run([shutil.which("npx"), "remotion", "ffmpeg", "-y", "-loglevel", "error", "-i", a, "-ac", "1", "-ar", str(HZ), "out/vm.wav"], check=True)
    with wave.open("out/vm.wav") as w:
        return np.frombuffer(w.readframes(-1), "<i2") / 32768


db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-6)
for parte in sys.argv[2:]:
    d = json.load(open(f"public/{sys.argv[1]}/parte-{parte}.json", encoding="utf-8"))
    v, m, fila = leer("public/" + d["voz"]), leer("public/" + d["musica"]), []
    for e in d["escenas"]:
        a, b = e["palabras"][0]["inicio"], e["palabras"][-1]["fin"]
        fila.append((e["id"], round(float(db(v[int((a - d["inicioVoz"]) * HZ):int((b - d["inicioVoz"]) * HZ)]) - db(m[int(a * HZ):int(b * HZ)] * 0.32)), 1)))
    print("parte", parte, fila)
