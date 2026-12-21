# Taller de video pixel art

Entorno local con Remotion para generar el piloto de 10 segundos y, en las fases siguientes, los videos de UT1, UT2 y UT3.

## Arranque rápido

```sh
cd videos
npm ci
npm run synth:pilot
npm run render:pilot
```

El piloto se guarda en `videos/.local/piloto-10s.mp4` (ignorado por Git). Para previsualizar en tiempo real:

```sh
npm run studio
```

Para comprobar tipos TypeScript:

```sh
npm run typecheck
```

## Estructura

| Ruta | Contenido |
|---|---|
| `brief.md` | Decisiones acordadas con el usuario y pendientes |
| `estilo.md` | Paleta, rejilla lógica `480x270`, tipografía y mezcla de audio |
| `src/` | Composiciones de Remotion, sprites y utilidades |
| `scripts/synth-chiptune.mjs` | Generador local de música chiptune y efectos WAV |
| `scripts/elevenlabs-tts.mjs` | CLI para listar y generar voces elegidas en ElevenLabs |
| `scripts/pixellab-assets.mjs` | CLI para comprobar y descargar sprites desde PixelLab |
| `ut1-it-ot/`, `ut2-thd-microbit/`, `ut3-cloud-dashboard/` | Carpetas preparadas para guiones, storyboards y escenas de cada UT |
| `.local/` | Credenciales locales, inventario y renders de prueba (ignorado por Git) |
| `refs/` | Capturas o referencias visuales opcionales (ignorado por Git) |

## Conectar ElevenLabs y PixelLab (opcional)

### Opción A: MCP remoto de ElevenLabs solo en este workspace

El plugin local está en `.agents/plugins/elevenlabs/` (ignorado por Git y sin tocar la configuración global) y apunta a `https://api.elevenlabs.io/v1/mcp` mediante OAuth. Al recargar o activar servidores MCP en Antigravity se abrirá el inicio de sesión de ElevenLabs en el navegador; en la Fase 6 se elimina esa carpeta.

### Opción B: Scripts CLI locales con API key

1. Copia `.local/credentials.example.json` como `.local/credentials.json` (el archivo queda ignorado por Git).
2. Rellena `elevenlabsApiKey` y, si vas a generar sprites externos, `pixellabApiKey`.
3. Lista voces disponibles en español para escuchar sus vistas previas y elegir las que encajen:

```sh
node scripts/elevenlabs-tts.mjs --list
```

4. Pega los `voice_id` elegidos en `voices.mouse.voiceId` y `voices.cat.voiceId` dentro de `.local/credentials.json`.
5. Prueba una frase de diálogo:

```sh
node scripts/elevenlabs-tts.mjs --role mouse --text "A más de doce grados el lote se echa a perder." --out .local/test-mouse.mp3
```

Para verificar la conexión de PixelLab:

```sh
node scripts/pixellab-assets.mjs --check
```

## Salidas finales previstas (Fase 3)

Cuando los tres guiones estén aprobados, los renders definitivos se exportarán a `web/public/videos/` como `<ut>.mp4`, `<ut>-poster.webp` y `<ut>.vtt` (1920x1080, H.264, 30 fps).
