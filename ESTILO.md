# Estilo visual de Pixel Leyendas — investigación (2026-12-13)

## Opciones comparadas

| Estilo | Calidad percibida | ¿Automático y diario? | Riesgo de copyright | Riesgo de monetización | Costo por video |
|---|---|---|---|---|---|
| A. Gameplay real del juego + narración | Muy alta: el fan reconoce el juego | No: hay que grabar o conseguir clips | Medio: Content ID marca sobre todo cinemáticas, música y tráilers; cada editora tiene su política | Bajo si hay comentario propio | Tu tiempo |
| B. Ilustraciones IA con movimiento (zoom, paneo, profundidad) | Alta | Sí, por API | Bajo si no copia el arte del juego | Medio: YouTube castiga lo "genérico o repetitivo", no el uso de IA | ~0,60–1,30 USD |
| C. 2D estilizado (siluetas, mapas, íconos) | Media-alta | Sí, pero mucho trabajo inicial | Muy bajo | Bajo | ~0 |
| D. 3D low-poly actual | Baja-media | Sí | Muy bajo | Medio: figuras genéricas que se repiten | ~0 |

## Hallazgos clave
- En los Shorts de lore pesan el gancho de los primeros segundos y una identidad visual que se repite (marco, tipografía, tarjeta final). Las cifras de retención que circulan vienen de blogs comerciales y no están verificadas.
- YouTube (política de julio de 2025, reordenada en julio de 2026) no prohíbe la IA. Lo que no se puede monetizar es el contenido producido en masa, genérico o repetitivo, y la revisión se hace por canal. Las imágenes IA ilustradas (no realistas) no necesitan la etiqueta de contenido alterado.
- La IA no reproduce bien el arte de un juego concreto, y los fans notan cuando "está mal". Lo mejor es no intentar copiarlo: contar la historia como una "leyenda ilustrada" con un estilo propio.
- Gemini Image (Nano Banana) mantiene al mismo personaje usando imágenes de referencia. Precio reportado: 0,02–0,07 USD por imagen; cada referencia también cuesta. Confirmar en ai.google.dev.
- Nintendo permite monetizar gameplay con comentario en la mayoría de sus juegos (directrices de 2024), pero excluye algunos y puede reclamar ingresos.

## Recomendación
B, con una firma visual: "libro de leyendas pintado" (ilustración tipo óleo o acuarela, paleta cálida, marco de pergamino, misma tipografía y tarjeta "CONTINUARÁ").
- Una hoja de referencia del protagonista por serie, generada una vez y usada en todas las tomas.
- Movimiento en Remotion: capas con profundidad, zoom lento, partículas. No mostrar la misma imagen fija todo el rato.
- Variedad real entre series: paleta y encuadres distintos según el juego, para no parecer "plantilla".
- Gameplay real (A) solo para videos largos hechos a mano, si algún día se hacen.

## Cómo validarlo
1. Prototipo: la misma parte 1 en el estilo B, comparada lado a lado con el 3D.
2. Publicar 6–9 partes (2–3 series) y mirar en YouTube Studio la proporción "Vieron / Deslizaron" y la retención a los 3 s, comparando contra los primeros videos.
3. Si a la tercera serie la gente desliza menos y se suscribe más, dejarlo fijo.

## Fuentes
- https://growcreator.pro/blog/gaming-shorts-retention-tips
- https://gyre.pro/blog/youtube-gaming-channel-ways-to-increase-the-number-of-subscribers-in-
- https://milesinsights.com/youtube-inauthentic-content-policy/
- https://www.revid.ai/youtube-ai-monetization-policy
- https://air.io/en/monetization/youtube-monetization-policy-changes-2026-a-complete-dated-timeline
- https://support.google.com/youtube/answer/9783148
- https://gamedeveloper.com/business/how-to-beat-a-youtube-contentid-copyright-claim-what-every-gamer-and-mcn-should-know
- https://www.shortfast.com/niches/gaming
- https://www.nintendo.co.jp/networkservice_guideline/en/index.html
- https://developers.googleblog.com/en/introducing-gemini-2-5-flash-image/
- https://www.activepieces.com/blog/nano-banana-api-pricing-cost-per-image-in-2026.md

---

# Referencia elegida por el usuario (2026-12-22): siluetas con luz de borde

https://www.instagram.com/reel/DhBTsYmte4T/ (losecosdeazeroth, "La historia de Tirion Fordring", 54 s, vertical 1080×1920). Visto por cuadros, sin escuchar el audio. Reemplaza la recomendación B de arriba.

## Qué hace
- 2D por capas, tipo teatro de sombras: personajes como siluetas oscuras casi sin cara, con textura de humo y una línea de luz en el borde (naranja = fuego, celeste = hielo/luna, dorado = luz sagrada).
- Cada personaje se reconoce por su contorno (corona de púas, capa, hombreras, cresta) y por un objeto que brilla.
- Fondo simple en 2 o 3 planos (bosque, torre, agujas, cementerio), con niebla, partículas, nieve o lluvia.
- Un color por emoción: azul noche de base; rojo = traición; dorado = verdad o triunfo; atardecer = duelo. El color cambia dentro de la misma escena en la palabra clave.
- Unos 10 escenarios en 54 s. Dentro de cada uno la cámara se acerca o se aleja y entran elementos.
- Abre con un impacto: espada en primer plano que estalla en fragmentos, con onda circular. El mismo golpe vuelve en el clímax, y el final repite la pose inicial.
- Texto arriba, chico y limpio: frase en gris, palabra actual en blanco y negrita; la palabra clave va en un recuadro azul de selección.

## Qué tomar y qué no
- Tomar: técnica (siluetas, luz de borde, capas, color por emoción, impacto inicial, cierre circular).
- No copiar: sus personajes, composiciones, el recuadro azul de selección ni su música. Firma propia de Pixel Leyendas: violeta y amarillo de la marca, y transiciones de píxeles en vez de fragmentos de cristal.

## Implementación
SVG + Remotion, sin IA de imágenes ni costo por video. Siluetas articuladas por piezas (cabeza, torso, brazos, capa, arma), con luz de borde por máscara desplazada. Animaciones con curva, nada lineal.
