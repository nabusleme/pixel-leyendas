# Pixel Leyendas

Canal de YouTube Shorts 100 % automático que cuenta **las historias (el lore) de videojuegos en
series de 3 partes**, una parte por día, cada una con suspenso al final para que la gente siga al
canal. Animación 3D original hecha por código (sin imágenes, música ni logos de los juegos), voz
gratis de edge-tts, guion escrito y verificado por Claude, y subida a YouTube como privado
programado.

| Qué | Dónde |
|---|---|
| Serie en curso (juego, parte que toca, guiones ya hechos) y juegos ya contados | `series.json` |
| Registro de cada video | `historial.json`, `guiones/` |
| Claude planifica la serie, escribe cada parte y verifica el lore | `automatizacion/ia.py` |
| Claude elige las tomas 3D de cada frase | `automatizacion/tomas3d.py` |
| Voz, render, carátula, publicar.txt | `automatizacion/producir.py` |
| Subida a YouTube (título "… \| Parte 1/3", enlaces a las partes anteriores) | `automatizacion/youtube.py` |
| Escenarios 3D (reino, mazmorra, bosque, volcán, espacio, ciudad…) | `video/src/tres/escenas.tsx` |
| Personajes y objetos genéricos (héroe, villano, mago, dragón, cristal…) | `video/src/tres/figuras.tsx` |
| Video: sello PARTE 1/3, titular, rótulos, subtítulos, CONTINUARÁ… | `video/src/tres/Short3D.tsx` |
| Todo cada día en GitHub Actions | `.github/workflows/video-diario.yml` |

Puesta en marcha: **[GUIA.md](GUIA.md)** (los pasos que haces tú).

## En tu PC

```powershell
cd "$HOME\Desktop\PROYECTOS\pixel-leyendas\automatizacion"
pip install -r requirements.txt
cd ..\video; npm ci; cd ..\automatizacion
python producir.py --sin-subir          # la parte siguiente, sin subirla
python producir.py --juego "Nombre"     # si toca serie nueva, sobre ese juego
python producir.py --rehacer CARPETA    # rehace el video de una carpeta de salida
```

Ver todos los escenarios de una vez: `cd video; npx remotion still Catalogo out/catalogo.jpg --gl=angle --scale=0.5`.
