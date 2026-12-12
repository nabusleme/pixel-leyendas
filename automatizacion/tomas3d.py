"""
Claude escribe la lista de tomas 3D del Short a partir del guion ya aprobado.

Recibe las frases del guion (tal como las dice la voz) y devuelve qué escenario del catálogo se ve
durante cada una, con qué personajes, objeto, luz, efecto y rótulos. Después se valida y corrige en
Python, así un error del modelo nunca rompe el render.
"""
from __future__ import annotations

import re

import anthropic

from ia import _pedir_json

ESCENARIOS = ["reino", "aldea", "bosque", "mazmorra", "ruinas", "volcan", "desierto", "nieve", "mar", "espacio",
              "ciudad", "templo", "abismo", "trono"]
FIGURAS = ["heroe", "heroina", "caballero", "mago", "rey", "villano", "aldeano", "robot", "fantasma", "monstruo", "dragon"]
OBJETOS = ["espada", "cristal", "corona", "llave", "cofre", "orbe", "libro", "mascara"]
LUCES = ["dia", "atardecer", "noche"]
EFECTOS = ["destello", "temblor", "lluvia", "nieve", "brasas", "magia"]

SISTEMA_TOMAS = """Eres el director de arte de "Pixel Leyendas", un canal de YouTube Shorts que cuenta
historias de videojuegos con animación 3D ORIGINAL estilo maqueta de juguete (low-poly). Recibes el
guion de una parte dividido en frases numeradas y decides qué se ve durante cada frase, eligiendo
SOLO del catálogo. No se puede mostrar nada de los juegos reales: los personajes del juego se
representan con las figuras genéricas que mejor les queden.

ESCENARIOS
- reino: castillo sobre una colina con camino. aldea: casitas con chimeneas que humean y cerco.
- bosque: bosque oscuro con hongos que brillan y luciérnagas. mazmorra: pasillo de piedra con
  antorchas y cadenas. ruinas: columnas rotas y una cabeza de estatua gigante con ojos que brillan.
- volcan: volcán en erupción, río de lava, brasas. desierto: dunas, pirámide y columnas.
- nieve: montañas nevadas, pinos, nieve cayendo. mar: océano con islas y un velero que navega.
- espacio: estrellas, un planeta gigante y una nave. ciudad: ciudad futurista de noche con neones.
- templo: interior con columnas, un altar y un rayo de luz mágica. abismo: vacío oscuro con islas
  de roca flotando (sueños, otros mundos, el más allá, lo desconocido).
- trono: sala del trono con alfombra roja, estandartes y antorchas.

FIGURAS (personaje protagonista de la toma; figura2 = otro personaje enfrentado al primero)
heroe (aventurero con espada y capa roja), heroina (aventurera con arco), caballero (armadura y
escudo), mago (túnica y bastón que brilla), rey (corona y cetro), villano (armadura oscura, cuernos,
ojos rojos), aldeano, robot, fantasma, monstruo (criatura grande y redonda), dragon.

OBJETOS (objeto clave que flota y brilla al centro): espada, cristal, corona, llave, cofre (se
abre), orbe, libro, mascara.

LUZ (solo exteriores): dia | atardecer | noche.
EFECTO: destello (fogonazo blanco: revelaciones, magia, golpes), temblor (sacudida: batallas,
derrumbes, sustos), lluvia, nieve, brasas, magia (chispas que suben), o "".

TEXTOS
- texto: titular cortísimo en MAYÚSCULAS (máx. 3 palabras, 18 letras) que refuerza la frase: un
  nombre propio, un lugar o la idea clave ("HALLOWNEST", "LA TRAICIÓN"). Deja "" si la toma se
  entiende sola. Nunca repitas la frase completa.
- texto2: segundo dato corto en amarillo. Casi siempre "".
- contador: solo si la frase dice un número importante (años, cantidades): contador_hasta = el
  número y contador_sufijo = la unidad corta ("AÑOS", "REYES"). 0 = sin contador. Un año (ej. 1998)
  va sin sufijo.

REGLAS
- Cada toma cubre 1 frase (a veces 2 si son muy cortas). La suma de "frases" debe ser exactamente
  el total de frases.
- La primera toma es el gancho: la imagen más impactante de esta parte.
- Cambia de escenario o de personajes en cada toma: el video dura 60 a 90 segundos y necesita ritmo
  (una toma nueva cada 3 a 6 segundos). No repitas la misma combinación más de dos veces.
- Sé coherente: el mismo personaje del juego se representa siempre con la misma figura, y el mismo
  lugar con el mismo escenario.
- El cliffhanger (penúltima frase) lleva una toma dramática: efecto destello o temblor y el villano o
  el misterio de la historia.
- La ÚLTIMA frase (el cierre "¿Qué pasará?..." o "¡Sígueme...!") va en su propia toma, tranquila,
  sin texto (encima aparece la tarjeta CONTINUARÁ).
- Los campos que no apliquen van vacíos: "" en textos y opciones, 0 en contador.
"""

_OPC = lambda valores: {"type": "string", "enum": [""] + valores}  # noqa: E731

ESQUEMA_TOMAS = {
    "type": "object",
    "properties": {
        "tomas": {
            "type": "array",
            "items": {
                "type": "object",
                "properties": {
                    "frases": {"type": "integer"},
                    "escena": {"type": "string", "enum": ESCENARIOS},
                    "figura": _OPC(FIGURAS),
                    "figura2": _OPC(FIGURAS),
                    "objeto": _OPC(OBJETOS),
                    "luz": _OPC(LUCES),
                    "efecto": _OPC(EFECTOS),
                    "texto": {"type": "string"},
                    "texto2": {"type": "string"},
                    "contador_hasta": {"type": "number"},
                    "contador_sufijo": {"type": "string"},
                },
                "required": ["frases", "escena", "figura", "figura2", "objeto", "luz", "efecto", "texto", "texto2",
                             "contador_hasta", "contador_sufijo"],
                "additionalProperties": False,
            },
        },
    },
    "required": ["tomas"],
    "additionalProperties": False,
}

COLA = 1.6  # segundos de video después de la voz (igual que en video/src/guion.ts)


def tramos_frases(palabras: list[dict]) -> list[tuple[float, float]]:
    """Inicio y fin (segundos) de cada frase de la voz (termina en . ! ?)."""
    res, inicio = [], None
    for p in palabras:
        if inicio is None:
            inicio = p["inicio"]
        if re.search(r"[.!?]$", p["texto"]):
            res.append((inicio, p["fin"]))
            inicio = None
    if inicio is not None:
        res.append((inicio, palabras[-1]["fin"]))
    return res


def textos_frases(palabras: list[dict]) -> list[str]:
    """Las frases tal como las agrupa la voz (termina en . ! ?)."""
    res, actual = [], []
    for p in palabras:
        actual.append(p["texto"])
        if re.search(r"[.!?]$", p["texto"]):
            res.append(" ".join(actual))
            actual = []
    if actual:
        res.append(" ".join(actual))
    return res


def con_tiempos(lista: list[dict], datos: dict) -> list[dict]:
    """Pasa de "n frases por toma" a segundos (desde/hasta) usando los tiempos de la voz."""
    tramos = tramos_frases(datos["palabras"])
    tomas, i = [], 0
    for n, toma in enumerate(lista):
        desde = 0 if n == 0 else tramos[min(i, len(tramos) - 1)][0]
        i += toma["n"]
        tomas.append({k: v for k, v in toma.items() if k != "n"} | {"desde": round(desde, 3)})
    for a, b in zip(tomas, tomas[1:] + [None]):
        a["hasta"] = b["desde"] if b else round(datos["finVoz"] + COLA, 3)
    return tomas


_SUELTAS = {"EN", "LA", "EL", "LOS", "LAS", "DE", "DEL", "Y", "O", "A", "AL", "CON", "POR", "PARA", "UN", "UNA", "SU", "QUE", "SE"}


def _corto(texto: str, maximo: int) -> str:
    """Acorta sin dejar frases cojas ni signos ¡ ¿ sin cerrar."""
    texto = " ".join(texto.upper().split())
    palabras = texto.split() if len(texto) <= maximo else (texto[:maximo].rsplit(" ", 1)[0].split() or [texto[:maximo]])
    while len(palabras) > 1 and palabras[-1].strip("¡!¿?.,") in _SUELTAS:
        palabras.pop()
    corto = " ".join(palabras).rstrip(",.")
    for abre, cierra in (("¡", "!"), ("¿", "?")):
        if abre in corto and cierra not in corto:
            corto += cierra
    return corto


def limpiar(crudas: list[dict], total: int, n_cierre: int = 1) -> list[dict]:
    """Convierte la respuesta del modelo en tomas válidas que cubren exactamente `total` frases.

    n_cierre: cuántas frases tiene el cierre ("¿Qué pasará? ¡Sígueme...!" son 2): van en la última toma."""
    tomas: list[dict] = []
    for c in crudas:
        t: dict = {"n": max(1, int(c.get("frases") or 1)), "escena": c["escena"] if c.get("escena") in ESCENARIOS else "reino"}
        for campo, validos in (("figura", FIGURAS), ("figura2", FIGURAS), ("objeto", OBJETOS), ("luz", LUCES), ("efecto", EFECTOS)):
            if c.get(campo) in validos:
                t[campo] = c[campo]
        if t.get("figura2") and not t.get("figura"):
            t["figura"] = t.pop("figura2")
        if t.get("figura2") and t.get("objeto"):  # tres cosas no caben en el cuadro vertical
            t.pop("objeto")
        for campo in ("texto", "texto2"):
            if (c.get(campo) or "").strip():
                t[campo] = _corto(c[campo], 22)
        if (c.get("contador_hasta") or 0) > 0:
            t["contador"] = {"hasta": c["contador_hasta"], "sufijo": _corto(c.get("contador_sufijo") or "", 18)}
        tomas.append(t)

    # el cierre siempre es su propia toma (sin textos: encima va la tarjeta), y el resto cubre las frases anteriores
    cuerpo = max(0, total - n_cierre)
    res, usadas = [], 0
    for t in tomas:
        if usadas >= cuerpo:
            break
        t["n"] = min(t["n"], cuerpo - usadas)
        usadas += t["n"]
        res.append(t)
    if usadas < cuerpo:
        if res:
            res[-1]["n"] += cuerpo - usadas
        else:
            res.append({"n": cuerpo, "escena": "reino", "figura": "heroe"})
    ultima = next((t for t in tomas[len(res):] if t), None) or {"escena": "abismo", "figura": "heroe"}
    fin = {"n": total - cuerpo, "escena": ultima["escena"], **{k: ultima[k] for k in ("figura", "luz") if k in ultima}}
    return res + [fin]


def escribir_tomas(g: dict, frases: list[str], log=print) -> list[dict]:
    """Pide a Claude la lista de tomas para un guion ya aprobado. Devuelve tomas con "n" (frases que cubre)."""
    numeradas = "\n".join(f"{i}. {f}" for i, f in enumerate(frases, 1))
    mensaje = (f"Juego: {g.get('juego', '')} — parte {g.get('parte', 1)} de {g.get('total', 3)}\n\n"
               f"Guion en {len(frases)} frases:\n{numeradas}\n\n"
               f"Arma la lista de tomas (la suma de \"frases\" debe dar {len(frases)}).")
    log("Claude arma la lista de tomas 3D...")
    respuesta = _pedir_json(anthropic.Anthropic(), SISTEMA_TOMAS, mensaje, ESQUEMA_TOMAS, effort="medium")
    n_cierre = max(1, len(re.findall(r"[.!?]+(?:\s|$)", g.get("cierre", ""))))
    tomas = limpiar(respuesta["tomas"], len(frases), n_cierre)
    log(f"{len(tomas)} tomas: " + ", ".join(t["escena"] for t in tomas))
    return tomas
