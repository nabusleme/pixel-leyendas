"""Voz, tiempos y efectos de una parte.   python scripts/leyenda.py varnholt 1   (desde video/)

El guion está en ../leyendas/<leyenda>/parte-N.txt: una línea por escena, "[escena] texto".
"""
import json
import re
import sys
from pathlib import Path

import numpy as np

import dobles
import prueba_varnholt as base
import voz

INICIO = 0.35  # la voz entra casi de inmediato: el gancho no puede esperar
HZ = base.HZ


def efectos(salida: Path) -> None:
    base.SALIDA = salida
    azar = np.random.default_rng(11)
    t = np.arange(int(HZ * .5)) / HZ  # farol que se apaga: soplido corto
    base.guardar("apaga.wav", np.convolve(azar.normal(size=t.size), np.ones(14) / 14, "same") * np.exp(-11 * t) * np.minimum(1, t / .02))
    t = np.arange(int(HZ * 3)) / HZ  # aparición: golpe grave
    base.guardar("golpe.wav", np.sin(2 * np.pi * (38 * t + 22 * (1 - np.exp(-7 * t)) / 7)) * np.exp(-1.7 * t) + azar.normal(size=t.size) * np.exp(-40 * t) * .3)
    t = np.arange(int(HZ * .22)) / HZ  # letra que se raspa en el diente
    r = azar.normal(size=t.size)
    base.guardar("raspa.wav", (r - np.convolve(r, np.ones(6) / 6, "same")) * np.exp(-16 * t) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 70 * t))))
    base.guardar("viento.wav", base.viento(90))


def main(leyenda: str, parte: str) -> None:
    voz.VOZ, voz.VELOCIDAD, voz.TONO = "es-ES-AlvaroNeural", "-2%", "-8Hz"
    salida = Path("public") / leyenda
    lineas = [re.match(r"\[(\w+)\]\s+(.+)", x).groups() for x in Path(f"../leyendas/{leyenda}/parte-{parte}.txt").read_text(encoding="utf-8").splitlines() if x.strip()]
    lineas = [(n, re.sub(r"</?\w+>", "", x)) for n, x in lineas]  # lo que dicen los personajes se dobla después
    base.TEXTO, base.INICIO = " ".join(x for _, x in lineas), INICIO
    palabras = base.con_signos(voz.generar_voz(base.TEXTO, str(salida / f"parte-{parte}-narrador.mp3")))
    escenas, i = [], 0
    for nombre, texto in lineas:
        n = len(texto.split())
        escenas.append({"id": nombre, "palabras": palabras[i:i + n]})
        i += n
    musica = f"{leyenda}/musica-parte-{parte}.mp3"
    datos = {"voz": f"{leyenda}/parte-{parte}.mp3", "inicioVoz": INICIO, "escenas": escenas, "musica": musica if (Path("public") / musica).exists() else None}
    (salida / f"parte-{parte}-narrador.json").write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")
    efectos(salida)
    dobles.main(leyenda, parte)
    for e in escenas:
        print(e["id"], e["palabras"][0]["inicio"], e["palabras"][-1]["fin"])


if __name__ == "__main__":
    main(*sys.argv[1:3])
