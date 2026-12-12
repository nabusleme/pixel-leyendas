# Pixel Leyendas en piloto automático: lo que haces tú

Claude ya dejó listo el código. Tú haces solo lo que necesita tus cuentas: crear el canal y el
repositorio, autorizar YouTube y guardar las claves como secretos. **Nunca le pases claves ni
tokens a Claude** (tampoco por chat): van solo en tu PC (`.env`) y en los secretos de GitHub.

| Qué | Para qué | Costo |
|---|---|---|
| Canal de YouTube "Pixel Leyendas" | donde se publican los Shorts | gratis |
| Repositorio en GitHub | correr todo cada día | gratis (si es **público**: minutos ilimitados) |
| Clave de Anthropic (puede ser la misma de Pompón) | planificar, escribir, verificar y armar las tomas | ~0,20–0,40 USD por video |
| Proyecto de Google Cloud (puede ser el mismo de Pompón) | subir los videos | gratis |

---

## Paso 1 — Crear el canal de YouTube (3 min)

1. Entra a YouTube con tu cuenta de Google → tu foto → **Configuración** → **Agregar o administrar
   canales** → **Crear un canal**.
2. Nombre: `Pixel Leyendas`. Así queda como "cuenta de marca", separado de Pompón Curioso.
3. (Opcional) Verifica el canal con tu teléfono en https://www.youtube.com/verify: sin eso no se
   pueden poner carátulas propias.

## Paso 2 — Crear el repositorio en GitHub (2 min)

1. https://github.com/new → **Repository name:** `pixel-leyendas`.
2. **Recomendado: Public.** Los minutos de GitHub Actions son **ilimitados en repos públicos**; en
   privados tu cuenta tiene 2.000 min/mes *compartidos con Pompón Curioso*, y el render 3D sin
   tarjeta de video se come casi todo eso con un solo canal. El código no tiene nada secreto: las
   claves viven en los "secretos" de GitHub, que nadie puede ver aunque el repo sea público.
   (Si prefieres Private, avísale a Claude: habría que bajar a una parte cada 2 días.)
3. **No** marques README, .gitignore ni licencia. **Create repository**.
4. Pásale a Claude la dirección (`https://github.com/TU-USUARIO/pixel-leyendas.git`): él sube el
   código. La primera vez se abre una ventana para que inicies sesión en GitHub (eso lo haces tú).

## Paso 3 — Permiso para subir a YouTube (5 min)

**Lo más fácil es reusar el proyecto de Google Cloud de Pompón Curioso** (mismo `client_secret.json`):
si ese proyecto ya pasó la auditoría de YouTube, los videos de Pixel Leyendas tampoco quedarán
bloqueados. Lo único nuevo es autorizar el *otro* canal.

1. Copia `canal-youtube\automatizacion\client_secret.json` a `pixel-leyendas\automatizacion\client_secret.json`
   (está en `.gitignore`: no se sube a GitHub).
2. En PowerShell:

   ```powershell
   cd "$HOME\Desktop\PROYECTOS\pixel-leyendas\automatizacion"
   ```

   ```powershell
   pip install -r requirements.txt
   ```

   ```powershell
   python youtube.py --autorizar
   ```

3. En el navegador entra con tu cuenta y, **cuando pregunte qué canal, elige "Pixel Leyendas"**
   (no Pompón). Si aparece "Google no ha verificado esta app": **Configuración avanzada** → **Ir a…**
   → **Continuar**.
4. La terminal muestra `YT_CLIENT_ID`, `YT_CLIENT_SECRET` y `YT_REFRESH_TOKEN`. Déjala abierta
   para el paso 5. El `YT_REFRESH_TOKEN` es distinto del de Pompón: es el que da acceso a este canal.

> Si prefieres un proyecto de Google Cloud aparte, sigue el paso 2 de
> `canal-youtube\GUIA-GITHUB-YOUTUBE.md` con el nombre "Pixel Leyendas"; un proyecto nuevo deja los
> videos "Privado (bloqueado)" hasta que Google apruebe su auditoría (paso 6 de esa guía).
> Ojo con la cuota: un proyecto permite ~6 subidas al día; con los dos canales usan 2.

## Paso 4 — Clave de Anthropic en tu PC (1 min, para probar en el PC)

1. Copia `automatizacion\.env.ejemplo` como `automatizacion\.env` (mismo lugar).
2. Pega tu clave después de `ANTHROPIC_API_KEY=` (puede ser la misma que usa Pompón). Guarda.
   El `.env` no se sube a GitHub.

Prueba en el PC (no sube nada): `python producir.py --sin-subir` → el video queda en `salida\`.

## Paso 5 — Secretos en GitHub (3 min)

En el repo: **Settings → Secrets and variables → Actions → New repository secret**. Crea 4:

| Nombre | Valor |
|---|---|
| `ANTHROPIC_API_KEY` | tu clave de Anthropic |
| `YT_CLIENT_ID` | de la terminal del paso 3 |
| `YT_CLIENT_SECRET` | de la terminal del paso 3 |
| `YT_REFRESH_TOKEN` | de la terminal del paso 3 (el de Pixel Leyendas) |

**¿Contenido para niños?** Se sube como "No es contenido para niños" (el canal es de todo público, no
dirigido a niños). Es tu decisión legal: si quisieras lo contrario, pestaña **Variables** →
`YT_PARA_NINOS` = `si`.

## Paso 6 — Primera prueba en GitHub (20–60 min)

1. Pestaña **Actions** → **Video diario** → **Run workflow**. Para probar sin subir, elige
   `subir: no`; el video queda en **Artifacts** de esa ejecución (14 días).
2. Cuando salga verde ✅ con `subir: si`, el video aparece en YouTube Studio como **Privado,
   programado para las 19:00** de Chile.
3. Desde ahí corre solo todos los días (desde las 08:55 de Chile). GitHub te avisa por correo si falla.

## Día a día

- Cada día sale la parte siguiente. Al terminar las 3 partes, Claude elige otro juego y empieza otra
  serie. Para elegir tú el próximo juego: Run workflow → escribe el nombre en "juego" (se usa cuando
  termine la serie en curso).
- **Revisa cada parte en Studio antes de las 19:00**: el verificador de lore es bueno pero no
  infalible. Si algo está mal, cancela la programación y bórralo (la serie sigue con la próxima parte).
- Tip: en YouTube Studio, en cada Short puedes poner la parte anterior como **"Video relacionado"**,
  así aparece el enlace sobre el Short (la API no permite hacerlo solo). La descripción ya trae los
  enlaces a las partes anteriores.
- Pausar: Actions → Video diario → `···` → **Disable workflow**.
