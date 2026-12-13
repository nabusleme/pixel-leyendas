"""Subida de videos a YouTube como privados, programados para hacerse públicos solos a una hora fija.

Hora de publicación (hora de Chile): variable HORA_PUBLICAR, por defecto 19:00. Con "no" quedan
privados y tú los pasas a públicos en YouTube Studio. Mientras estén programados puedes cambiar la
hora o cancelarla en Studio.

  python youtube.py --autorizar            → una sola vez: inicia sesión con la cuenta del canal
  python youtube.py --subir CARPETA ...    → sube carpetas de ../salida (las ya subidas se saltan)
  python youtube.py --pendientes           → sube todo lo de ../salida que aún no se haya subido

Credenciales (en este orden):
  1. Variables de entorno YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN (GitHub Actions).
  2. automatizacion/token.json, creado por --autorizar (tu PC).
"""
import argparse
import datetime as dt
import json
import os
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
SALIDA = AQUI.parent / "salida"
CLIENT_SECRET = AQUI / "client_secret.json"
TOKEN = AQUI / "token.json"
# Subir videos + leer (sin poder cambiar nada) la lista de videos y sus estadísticas
SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
]

HASHTAGS = "#Shorts #PixelLeyendas #Videojuegos #Lore #Gaming"
CATEGORIA = "20"  # Videojuegos
# ¿Contenido dirigido a niños? Es una declaración legal que decides tú (ver la guía). Por defecto: no.
PARA_NINOS = os.environ.get("YT_PARA_NINOS", "no").lower() in ("si", "sí", "true", "1")
HORA_PUBLICAR = os.environ.get("HORA_PUBLICAR", "19:00").strip()
ZONA = "America/Santiago"
MARGEN = dt.timedelta(minutes=30)  # si la hora de hoy está más cerca que esto, se pasa a mañana
SEPARACION = dt.timedelta(hours=3)  # entre videos subidos en la misma tanda
_programados: list[dt.datetime] = []
# Días (hora de Chile) que ya tienen un video programado: producir.py los llena desde historial.json,
# para que un video lanzado a mano no salga el mismo día que el del día siguiente.
DIAS_OCUPADOS: set[dt.date] = set()
ultima_publicacion: dt.datetime | None = None


def hora_publicacion(ahora: dt.datetime | None = None, ocupadas: list[dt.datetime] | None = None) -> dt.datetime | None:
    """Próxima HORA_PUBLICAR (hora de Chile) con margen, sin chocar con otro video de la misma tanda."""
    if HORA_PUBLICAR.lower() in ("", "no", "nunca", "privado"):
        return None
    from zoneinfo import ZoneInfo
    zona = ZoneInfo(ZONA)
    h, m = (int(x) for x in HORA_PUBLICAR.split(":"))
    ahora = (ahora or dt.datetime.now(zona)).astimezone(zona)
    cuando = ahora.replace(hour=h, minute=m, second=0, microsecond=0)
    if cuando < ahora + MARGEN:
        cuando += dt.timedelta(days=1)
    ocupadas = _programados if ocupadas is None else ocupadas
    while cuando.date() in DIAS_OCUPADOS:
        cuando += dt.timedelta(days=1)
    while any(abs(cuando - o) < SEPARACION for o in ocupadas):
        cuando += SEPARACION
    return cuando


def credenciales():
    from google.auth.transport.requests import Request
    from google.oauth2.credentials import Credentials

    # Sin pedir permisos al renovar: así sigue funcionando un token autorizado antes de agregar
    # el permiso de estadísticas (solo tendrá los permisos con que se autorizó).
    cid, csec, rt = (os.environ.get(k) for k in ("YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN"))
    if cid and csec and rt:
        creds = Credentials(None, refresh_token=rt, client_id=cid, client_secret=csec,
                            token_uri="https://oauth2.googleapis.com/token")
    elif TOKEN.exists():
        creds = Credentials.from_authorized_user_file(str(TOKEN))
    else:
        return None
    creds.refresh(Request())
    return creds


def hay_credenciales() -> bool:
    return bool(os.environ.get("YT_REFRESH_TOKEN") or TOKEN.exists())


def titulo_completo(g: dict) -> str:
    """Título de YouTube: el de Claude + "| Parte 1/3" (máx. 100 caracteres)."""
    sufijo = f" | Parte {g['parte']}/{g['total']}"
    return g["titulo"][: 100 - len(sufijo)].rstrip() + sufijo


def descripcion_completa(g: dict, anteriores: list[str] | None = None) -> str:
    """Descripción + enlaces a las partes anteriores (si ya se subieron) + aviso de spoilers + hashtags."""
    lineas = [g["descripcion"], ""]
    for n, url in enumerate(anteriores or [], 1):
        if url:
            lineas.append(f"▶ Parte {n}: {url}")
    if any(anteriores or []):
        lineas.append("")
    lineas.append(f"Serie: {g['titulo_serie']} ({g['total']} partes, una por día). Contiene spoilers.")
    lineas.append("Animación original: no usa imágenes, música ni material de los juegos.")
    juego = "#" + "".join(c for c in g["juego"].title() if c.isalnum())
    lineas += ["", f"{HASHTAGS} {juego}"]
    return "\n".join(lineas)


def subir_video(video: Path, titulo: str, descripcion: str, tags: list[str],
                publicar: dt.datetime | None = None) -> str:
    """Sube como privado (programado para hacerse público en `publicar`, si viene) y devuelve el enlace."""
    from googleapiclient.discovery import build
    from googleapiclient.http import MediaFileUpload

    limpiar = lambda s: s.replace("<", "").replace(">", "")  # noqa: E731  (YouTube los rechaza)
    etiquetas, largo = [], 0
    from ia import etiquetas_publico_general
    for t in etiquetas_publico_general(tags):  # YouTube admite ~500 caracteres de etiquetas en total
        largo += len(t) + 3
        if largo > 450:
            break
        etiquetas.append(limpiar(t))

    yt = build("youtube", "v3", credentials=credenciales(), cache_discovery=False)
    cuerpo = {
        "snippet": {
            "title": limpiar(titulo)[:100],
            "description": limpiar(descripcion)[:4900],
            "tags": etiquetas,
            "categoryId": CATEGORIA,
            "defaultLanguage": "es",
            "defaultAudioLanguage": "es",
        },
        "status": {"privacyStatus": "private", "selfDeclaredMadeForKids": PARA_NINOS},
    }
    if publicar:  # YouTube exige "private" + publishAt (UTC) para programar
        cuerpo["status"]["publishAt"] = publicar.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S.000Z")
    media = MediaFileUpload(str(video), mimetype="video/mp4", chunksize=-1, resumable=True)
    pedido = yt.videos().insert(part="snippet,status", body=cuerpo, media_body=media)
    respuesta = None
    while respuesta is None:
        _, respuesta = pedido.next_chunk()
    return f"https://youtu.be/{respuesta['id']}"


def poner_miniatura(url: str, imagen: Path, log=print) -> None:
    """Carátula propia. Exige un canal verificado con teléfono; si falla, YouTube usa una suya."""
    if not imagen.exists():
        return
    try:
        from googleapiclient.discovery import build
        from googleapiclient.http import MediaFileUpload
        yt = build("youtube", "v3", credentials=credenciales(), cache_discovery=False)
        tipo = "image/jpeg" if imagen.suffix.lower() in (".jpg", ".jpeg") else "image/png"
        yt.thumbnails().set(videoId=url.rsplit("/", 1)[-1],
                            media_body=MediaFileUpload(str(imagen), mimetype=tipo)).execute()
        log("Carátula puesta.")
    except Exception as ex:  # noqa: BLE001
        log(f"No se pudo poner la carátula (se puede subir a mano en Studio): {str(ex)[:200]}")


def subir_carpeta(carpeta: Path, log=print) -> str | None:
    """Sube el video de una carpeta de salida. Deja el enlace en youtube.txt para no subirlo dos veces."""
    marca = carpeta / "youtube.txt"
    if marca.exists():
        log(f"Ya estaba subido: {marca.read_text(encoding='utf-8').strip()}")
        return None
    g = json.loads((carpeta / "guion.json").read_text(encoding="utf-8"))
    anteriores = g.get("anteriores_urls", [])
    try:
        publicar = hora_publicacion()
    except Exception as ex:  # noqa: BLE001  (hora mal escrita o sin zona horaria: queda privado)
        log(f"No se pudo calcular la hora de publicación ({ex}); queda privado.")
        publicar = None
    log(f"Subiendo a YouTube (privado): {titulo_completo(g)}")
    url = subir_video(carpeta / "video.mp4", titulo_completo(g), descripcion_completa(g, anteriores), g["tags"], publicar)
    marca.write_text(url + "\n", encoding="utf-8")
    global ultima_publicacion
    ultima_publicacion = publicar
    if publicar:
        _programados.append(publicar)
        log(f"Subido: {url} — se hace público solo el {publicar:%d-%m a las %H:%M} (hora de Chile)")
    else:
        log(f"Subido: {url} (privado: pásalo a público en YouTube Studio)")
    poner_miniatura(url, carpeta / "miniatura.jpg", log=log)
    return url


def autorizar() -> None:
    from google_auth_oauthlib.flow import InstalledAppFlow

    if not CLIENT_SECRET.exists():
        sys.exit(f"Falta {CLIENT_SECRET.name}: descárgalo de Google Cloud (ver la guía, paso 2).")
    flujo = InstalledAppFlow.from_client_secrets_file(str(CLIENT_SECRET), SCOPES)
    creds = flujo.run_local_server(port=0, prompt="consent", access_type="offline",
                                   success_message="Listo. Ya puedes cerrar esta pestaña y volver a la terminal.")
    TOKEN.write_text(creds.to_json(), encoding="utf-8")
    print(f"\nAutorizado. Guardado en {TOKEN.name} (no se sube a GitHub).\n")
    print("Para GitHub, crea estos 3 secretos (Settings > Secrets and variables > Actions):\n")
    print(f"  YT_CLIENT_ID      = {creds.client_id}")
    print(f"  YT_CLIENT_SECRET  = {creds.client_secret}")
    print(f"  YT_REFRESH_TOKEN  = {creds.refresh_token}\n")
    print("No compartas estos valores con nadie.")


def main() -> int:
    ap = argparse.ArgumentParser(description="Sube videos de Pixel Leyendas a YouTube como privados")
    ap.add_argument("--autorizar", action="store_true")
    ap.add_argument("--subir", nargs="+", metavar="CARPETA")
    ap.add_argument("--pendientes", action="store_true")
    a = ap.parse_args()

    if a.autorizar:
        autorizar()
        return 0
    if not hay_credenciales():
        print("Primero corre: python youtube.py --autorizar")
        return 2
    if a.pendientes:
        carpetas = sorted(p for p in SALIDA.iterdir() if (p / "video.mp4").exists() and not (p / "youtube.txt").exists())
    else:
        carpetas = [Path(c) if (Path(c) / "guion.json").exists() else SALIDA / c for c in (a.subir or [])]
    if not carpetas:
        print("No hay nada que subir.")
    for c in carpetas:
        subir_carpeta(c)
    return 0


if __name__ == "__main__":
    sys.exit(main())
