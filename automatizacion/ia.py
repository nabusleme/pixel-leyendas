"""Claude planifica las series (un videojuego contado en 3 partes), escribe cada parte y la verifica."""
import json
import re

import anthropic

MODELO = "claude-opus-5-5"
BETAS = ["server-side-fallback-2026-07-01"]  # si un filtro de seguridad rechaza, reintenta con otro modelo
PARTES = 3  # partes por serie (una por día)

PREGUNTA_FINAL = "¿Qué videojuego quieres que cuente ahora?"
CIERRE_FINAL = "¡Sígueme: mañana empieza una nueva leyenda!"


def cierre(parte: int, total: int = PARTES) -> str:
    """Frase fija con que termina cada parte (la voz la dice y entra la tarjeta CONTINUARÁ / FIN)."""
    if parte >= total:
        return CIERRE_FINAL
    return f"¿Qué pasará? ¡Sígueme para ver la parte {parte + 1}!"


CANAL = """"Pixel Leyendas" es un canal de YouTube Shorts en español latino neutro que cuenta las
historias (el lore, la trama) de videojuegos, como si fueran leyendas, en series de 3 partes de 60 a
90 segundos: una parte por día, cada una termina en suspenso para que el público siga al canal.
El video es animación 3D original y genérica (castillos, mazmorras, héroes, dragones): nunca se
muestran imágenes, música ni logos de los juegos. Público: todo público (adolescentes, adultos y
familias), muchos no jugaron el juego: se cuenta para que cualquiera lo entienda."""

# ---------------------------------------------------------------- 1. planificar la serie

SISTEMA_SERIE = f"""{CANAL}

Eres el editor del canal. Eliges el videojuego de la próxima serie y planificas sus {PARTES} partes.

ELEGIR EL JUEGO
- Un videojuego conocido, con una historia (lore) rica y BIEN DOCUMENTADA por el propio juego, sus
  textos oficiales o material oficial de la empresa. Mezcla épocas, géneros y plataformas.
- Apto para todo público: clasificación ESRB E, E10+ o T (PEGI 3 a 16). NADA de juegos M / PEGI 18,
  ni de terror explícito o gore.
- Que la historia se pueda contar en {PARTES} partes con suspenso entre ellas.
- No repitas un juego ya contado (ni otra entrega de la misma saga muy seguida).

PLANIFICAR LAS {PARTES} PARTES
- Parte 1: el mundo, el misterio y el comienzo. Parte 2: el giro o la revelación. Parte {PARTES}: el
  desenlace y lo más impactante del final.
- Cada parte (menos la última) termina en un "cliffhanger": una pregunta abierta o un giro a medias
  que solo la parte siguiente responde.
- "resumen": qué hechos de la historia cuenta esa parte (3 a 5 frases, con nombres de personajes,
  lugares y objetos tal como aparecen en el juego, en su nombre oficial en español si lo tiene).

CAMPOS
- "juego": nombre oficial del juego. "anio": año de lanzamiento. "clasificacion": p. ej. "ESRB E10+".
- "serie": rótulo corto en MAYÚSCULAS para el video, máx. 30 caracteres (ej.: "LA LEYENDA DE <JUEGO>",
  "EL SECRETO DE <JUEGO>").
- "titulo_serie": para YouTube, máx. 55 caracteres (ej.: "La historia completa de <Juego>").
"""

ESQUEMA_SERIE = {
    "type": "object",
    "properties": {
        "juego": {"type": "string"},
        "anio": {"type": "integer"},
        "clasificacion": {"type": "string"},
        "serie": {"type": "string"},
        "titulo_serie": {"type": "string"},
        "partes": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "titulo": {"type": "string"},
                    "resumen": {"type": "string"},
                    "cliffhanger": {"type": "string"},
                },
                "required": ["titulo", "resumen", "cliffhanger"],
                "additionalProperties": False,
            },
        },
    },
    "required": ["juego", "anio", "clasificacion", "serie", "titulo_serie", "partes"],
    "additionalProperties": False,
}

# ---------------------------------------------------------------- 2. escribir una parte

SISTEMA_PARTE = f"""{CANAL}

Eres el guionista. Escribes UNA parte de la serie, narrada en tercera persona por un narrador con
voz de cuentacuentos épico (cercano, con energía, como contando una leyenda alrededor del fuego).

GUION (de 60 a 90 segundos)
- Entre 150 y 190 palabras. Frases cortas. Sin emojis, hashtags, listas ni abreviaturas.
- Cuenta SOLO lo que el plan asigna a esta parte, como una historia con escenas: qué pasó, a quién,
  dónde. Nombra a los personajes, lugares y objetos por su nombre en el juego.
- Que cada frase muestre algo que se pueda ver (un lugar, un personaje, un objeto, una batalla):
  el video se arma con una escena 3D por frase.
- La PRIMERA frase es el gancho: lo más sorprendente de esta parte, máximo 10 palabras, con
  exclamación o como pregunta intrigante, nombrando la cosa concreta. PROHIBIDO empezar con "Hola",
  "Hoy", "Bienvenidos", "En este video" o "¿Sabías que".
- Si es la parte 2 o 3: la SEGUNDA frase es un recordatorio de máximo 14 palabras de lo anterior
  (ej.: "En la parte anterior, el príncipe despertó sin recordar nada.").
- Si es la parte 1: la segunda frase dice de qué juego es la historia (nombre del juego y año).
- La PENÚLTIMA frase: en las partes que no son la última, el cliffhanger del plan dicho con
  suspenso; en la última parte, exactamente: "{PREGUNTA_FINAL}"
- La ÚLTIMA frase es exactamente el cierre que se indica en el pedido. Nada después.

EXACTITUD DEL LORE (lo más importante)
- Solo hechos que ocurren en el juego o en material oficial. Nada inventado: ni nombres, ni
  diálogos, ni fechas, ni motivos que el juego no dice.
- Si algo es una teoría de los fans o queda abierto en el juego, dilo así ("muchos creen que...",
  "el juego nunca lo confirma").
- Violencia contada sin detalles gráficos (apto para todo público).
- En "afirmaciones" lista CADA hecho de la historia que el guion afirma, uno por línea.

OTROS CAMPOS
- "enfasis": 4 a 6 palabras clave del guion (tal cual aparecen) que se resaltan en amarillo.
- "titulo": máximo 65 caracteres, con gancho y con el nombre del juego. Sin hashtags ni "Parte N"
  (se agrega después).
- "descripcion": 2 o 3 frases que inviten a ver la serie, sin hashtags.
- "tags": 8 a 12 etiquetas en minúsculas (incluye el juego, "lore", "historia de videojuegos").
- "miniatura": 2 a 4 palabras (máx. 22 caracteres) que se lean de un vistazo y den ganas de ver:
  lo más impactante de esta parte. Sin emojis.
"""

ESQUEMA_PARTE = {
    "type": "object",
    "properties": {
        "titulo": {"type": "string"},
        "descripcion": {"type": "string"},
        "tags": {"type": "array", "items": {"type": "string"}},
        "miniatura": {"type": "string"},
        "ganchos_candidatos": {"type": "array", "items": {"type": "string"}},
        "guion": {"type": "string"},
        "afirmaciones": {"type": "array", "items": {"type": "string"}},
        "enfasis": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["titulo", "descripcion", "tags", "miniatura", "ganchos_candidatos", "guion", "afirmaciones", "enfasis"],
    "additionalProperties": False,
}

SISTEMA_VERIFICADOR = """Eres un verificador estricto del lore de videojuegos, para un canal de todo público.
Revisas el guion de una parte de una serie antes de publicarla. Para cada hecho (los listados y
cualquier otro del guion, el título o la descripción) decide si es fiel a lo que ocurre en el juego
o en su material oficial.

Rechaza: personajes, lugares, objetos o hechos inventados o mal nombrados; acontecimientos en el
orden equivocado si eso cambia la historia; motivos o diálogos que el juego no da; teorías de fans
presentadas como hechos; datos del lanzamiento equivocados. Una simplificación está bien si sigue
siendo cierta. Si dudas razonablemente de un hecho, recházalo.
Rechaza también violencia gráfica o cualquier cosa inapropiada para todo público.

En "problemas" explica en español cada error y cómo corregirlo. Vacío si se aprueba."""

ESQUEMA_VERIFICACION = {
    "type": "object",
    "properties": {
        "aprobado": {"type": "boolean"},
        "problemas": {"type": "array", "items": {"type": "string"}},
    },
    "required": ["aprobado", "problemas"],
    "additionalProperties": False,
}


class ErrorIA(RuntimeError):
    pass


def _pedir_json(client: anthropic.Anthropic, sistema: str, mensaje: str, esquema: dict, effort: str) -> dict:
    respuesta = client.beta.messages.create(
        model=MODELO,
        max_tokens=16000,
        betas=BETAS,
        fallbacks="default",
        output_config={"effort": effort, "format": {"type": "json_schema", "schema": esquema}},
        system=sistema,
        messages=[{"role": "user", "content": mensaje}],
    )
    if respuesta.stop_reason == "refusal":
        raise ErrorIA(f"El modelo rechazó la solicitud ({respuesta.stop_details})")
    if respuesta.stop_reason == "max_tokens":
        raise ErrorIA("La respuesta se cortó por largo (max_tokens)")
    texto = next((b.text for b in respuesta.content if b.type == "text"), None)
    if texto is None:
        raise ErrorIA("La respuesta no trajo texto")
    return json.loads(texto)


INFANTIL = re.compile(r"niñ|nin[oa]s|infantil|kids?\b|child|peques|preescolar", re.I)


def etiquetas_publico_general(tags: list[str]) -> list[str]:
    """Saca etiquetas que dirigen el video a niños (el canal se declara de público general)."""
    return [t for t in tags if not INFANTIL.search(t)]


def planificar_serie(juegos_usados: list[str], juego: str | None = None, log=print) -> dict:
    """Elige el juego (o usa el dado) y planifica las partes de la serie."""
    pedido = (f"Planifica la serie sobre este videojuego: {juego}." if juego
              else "Elige el videojuego de la próxima serie y planifícala.")
    if juegos_usados:
        pedido += "\n\nJuegos ya contados (no los repitas):\n- " + "\n- ".join(juegos_usados[-200:])
    for intento in range(1, 4):
        log(f"Planificando la serie (intento {intento})...")
        s = _pedir_json(anthropic.Anthropic(), SISTEMA_SERIE, pedido, ESQUEMA_SERIE, effort="high")
        probs = []
        if len(s["partes"]) != PARTES:
            probs.append(f"Debe tener exactamente {PARTES} partes.")
        if len(s["serie"]) > 34:
            probs.append('"serie" debe tener como máximo 30 caracteres.')
        if not juego and any(s["juego"].strip().lower() == u.strip().lower() for u in juegos_usados):
            probs.append("Ese juego ya se contó: elige otro.")
        if not probs:
            s["serie"] = s["serie"].upper()
            return s
        log("Plan rechazado: " + " | ".join(probs))
        pedido += "\n\nUn intento anterior fue rechazado por esto:\n- " + "\n- ".join(probs)
    raise ErrorIA("No se logró planificar la serie")


def problemas_de_forma(g: dict, parte: int, total: int) -> list[str]:
    probs = []
    guion = g["guion"].strip()
    n = len(guion.split())
    if not 135 <= n <= 205:
        probs.append(f"El guion tiene {n} palabras; debe tener entre 150 y 190.")
    fin = cierre(parte, total)
    if not guion.endswith(fin):
        probs.append(f'El guion debe terminar exactamente con "{fin}".')
    elif parte >= total and not guion[: -len(fin)].strip().endswith(PREGUNTA_FINAL):
        probs.append(f'En la última parte, la penúltima frase debe ser exactamente "{PREGUNTA_FINAL}".')
    if guion.lower().startswith(("hola", "hoy ", "bienvenid", "en este video", "¿sabías que", "sabías que")):
        probs.append("El guion debe empezar directo con el gancho, sin saludos ni rodeos.")
    primera = re.split(r"(?<=[.!?])\s", guion, maxsplit=1)[0]
    if len(primera.split()) > 13:
        probs.append(f"La primera frase (el gancho) tiene {len(primera.split())} palabras; máximo 10.")
    if len(g["titulo"]) > 75:
        probs.append("El título debe tener como máximo 65 caracteres.")
    return probs


def escribir_parte(serie: dict, parte: int, anteriores: list[str], intentos: int = 3, log=print) -> dict:
    """Escribe la parte `parte` (1..N) de la serie y la hace verificar. Reintenta con las correcciones."""
    client = anthropic.Anthropic()
    total = len(serie["partes"])
    fin = cierre(parte, total)
    plan = {k: serie[k] for k in ("juego", "anio", "clasificacion", "titulo_serie", "partes")}
    pedido = (f"Plan de la serie:\n{json.dumps(plan, ensure_ascii=False, indent=1)}\n\n"
              f"Escribe la PARTE {parte} de {total}. Su cierre exacto (última frase) es: \"{fin}\"")
    if anteriores:
        pedido += "\n\nGuiones de las partes ya publicadas (para no repetir y mantener la continuidad):\n" + \
                  "\n\n".join(f"Parte {i}: {g}" for i, g in enumerate(anteriores, 1))
    mensaje = pedido
    for intento in range(1, intentos + 1):
        log(f"Escribiendo la parte {parte}/{total} (intento {intento})...")
        g = _pedir_json(client, SISTEMA_PARTE, mensaje, ESQUEMA_PARTE, effort="high")
        probs = problemas_de_forma(g, parte, total)
        if not probs:
            log("Verificando el lore...")
            datos = {k: g[k] for k in ("titulo", "descripcion", "guion", "afirmaciones")}
            datos["juego"] = f"{serie['juego']} ({serie['anio']})"
            v = _pedir_json(client, SISTEMA_VERIFICADOR, json.dumps(datos, ensure_ascii=False, indent=1),
                            ESQUEMA_VERIFICACION, effort="high")
            if v["aprobado"]:
                g["tags"] = etiquetas_publico_general(g["tags"])
                g.update({"juego": serie["juego"], "serie": serie["serie"], "titulo_serie": serie["titulo_serie"],
                          "parte": parte, "total": total, "cierre": fin, "tema": f"{serie['juego']} — parte {parte}"})
                return g
            probs = v["problemas"]
        log("No pasó la revisión: " + " | ".join(probs))
        mensaje = (pedido + "\n\nUn intento anterior fue rechazado por esto:\n- " + "\n- ".join(probs)
                   + "\n\nCorrige esos problemas.")
    raise ErrorIA(f"No se logró un guion aprobado en {intentos} intentos")
