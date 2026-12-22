# Taller de video pixel art

Entorno local con Remotion que genera los videos de UT1, UT2 y UT3 y los publica en `web/public/videos/`.

## Arranque rápido

```sh
cd videos
npm ci
npm run typecheck
npm run studio
```

Los renders definitivos se lanzan por unidad y escriben `<ut>.mp4` en `../web/public/videos/`:

```sh
npm run render:ut1
npm run render:ut2
npm run render:ut3
```

Las portadas propias se regeneran con `npm run posters` (Remotion still + ffmpeg).

El piloto de 10 s (`npm run synth:pilot` y `npm run render:pilot`) se guarda en `videos/.local/piloto-10s.mp4`, ignorado por Git.

## Estructura

| Ruta | Contenido |
|---|---|
| `brief.md` | Decisiones acordadas con el usuario y pendientes |
| `estilo.md` | Paleta, rejilla lógica `480x270`, tipografía, subtítulos y reglas de puesta en escena |
| `src/` | Composiciones de Remotion, sprites, utilidades y `timings.ts` |
| `src/subtitles.ts` | Cues de subtítulos literales de la voz con cortes medidos en las pausas de los WAV |
| `src/components/CellarDoor.tsx` | Puerta azul de la cava desde la hoja de sprites pixel art |
| `src/components/microbitSprite.ts` | Sprite pixel art nativo `64x48` de la micro:bit v2 con soporte, botones, matriz y LEDs |
| `src/PosterUT1.tsx`, `PosterUT2.tsx`, `PosterUT3.tsx` | Composiciones de un fotograma para las portadas de cada unidad |
| `src/components/PosterKit.tsx` | Fondo, titulares, chips, footer y tipografía compartidos por las portadas |
| `scripts/door-frames.mjs` | Genera `public/sprites/cellar-door-open.png` a partir de `cellar-bg.png` |
| `scripts/render-posters.mjs` | Renderiza las portadas `PosterUT*` a WebP en `../web/public/videos/` |
| `scripts/synth-chiptune.mjs` | Generador local de música chiptune y efectos WAV |
| `scripts/elevenlabs-tts.mjs` | CLI para listar y generar voces elegidas en ElevenLabs |
| `scripts/pixellab-assets.mjs` | CLI para comprobar y descargar sprites desde PixelLab |
| `scripts/prepare-audio.mjs` | Regenera los WAV normalizados, `bgm-*.wav`, `src/timings.ts` y los `.vtt` |
| `ut1-it-ot/`, `ut2-thd-microbit/`, `ut3-cloud-dashboard/` | Guiones, storyboards y composiciones de cada UT |
| `.local/` | Credenciales locales, inventario y renders de prueba (ignorado por Git) |
| `refs/` | Capturas o referencias visuales opcionales (ignorado por Git) |

## Puerta de la cava, narrativa y subtítulos (Fase 1, 2026-12-22)

### Puerta

`scripts/door-frames.mjs` lee `public/sprites/cellar-bg.png` y recorta la zona nativa `x 18..108, y 98..328`. El vano pintado de la puerta es un trapecio entre `x 27..103`, con techo de `y 112` a `y 125` y suelo de `y 318` a `y 287`. El script genera `public/sprites/cellar-door-open.png` con 17 fotogramas de `90x230` píxeles: el fotograma 0 repite la puerta cerrada del fondo y los siguientes giran la hoja sobre la bisagra izquierda, muestran el pasillo iluminado y añaden un haz desde el hueco.

`src/components/CellarDoor.tsx` coloca la hoja a x3 en `left 54, top 294, 270x690` y elige el fotograma con `round(openProgress * 16)`. Cerrada devuelve `null` porque el fotograma 0 ya está pintado en el fondo. No quedan gradientes CSS, bisagras dibujadas a mano ni recortes 3D.

### Micro:bit 2D nativa

`src/components/microbitSprite.ts` dibuja la micro:bit v2 completa en una rejilla nativa de `64x48`: soporte de madera con tornillos, puerto USB, logo táctil, LED de micrófono, botones A/B, matriz 5×5, conector dorado con anillo P0 y LED P0 lateral. `WallMicrobit2D.tsx` la pinta a ×3 (`192x144`, `viewBox` nativo y `shapeRendering="crispEdges"`) para que cada píxel mida 3 px, en línea con los ~2,8 px del gato y el ratón. El cable y el paquete JSON usan bloques de 3 px y bordes de 4 px. Ya no quedan el SVG de `164x126` ni las sombras y radios CSS del soporte.

```sh
npx remotion still src/index.ts UT2 .local/check-ut2-180.png --frame=180
npx remotion still src/index.ts UT3 .local/check-ut3-300.png --frame=300
```

En UT2 (180) la placa muestra la X roja con el anillo y el LED P0 rojos. En UT3 (300) muestra la matriz verde y la trama JSON sobre el cable.

### Sincronía y subtítulos

`src/subtitles.ts` contiene los cues literales de la locución grabada (mismo texto que `src/timings.ts`) con desplazamientos de segundos medidos sobre las pausas de `public/audio/*.wav`. `DialogueBar` reduce el cuerpo entre 32 y 40 px según la longitud del texto para mantener como máximo 2 líneas.

- UT1: la puerta sigue cerrada durante el gancho. Se abre entre 20,0 y 21,9 s, cuando Paquito habla del entorno OT y la cámara física. La alerta de `12,8 °C` salta en 13,7 s, la chistera en 23,2 s, la pizarra en 23,9 s, los umbrales en 31,0 s, la evolución en 45,5 s y el cierre en 50,8 s.
- UT2: Jorgito empuja la puerta entre 1,3 y 2,6 s y la hoja se abre entre 1,73 y 3,07 s. La alerta de `13,2 °C` con salto, `!` y `X` roja llega a los 5,1 s y la reacción dura unos 2,5 s. La chistera y la pizarra salen a los 15,0 y 15,8 s.
- En UT1 y UT2, la puerta, la micro:bit de pared y los HUD de la cava se desvanecen en 16 fotogramas al abrirse la pizarra.
- UT3 deja la puerta cerrada porque la locución no menciona abrir la cámara. Sus escenas se ajustaron a las frases: Supabase a los 48,3 s, costes a los 60,7 s y cierre a los 67,0 s.

### Cómo comprobarlo

```sh
npm run typecheck
npx remotion still src/index.ts UT1 .local/check-ut1-630.png --frame=630
npx remotion still src/index.ts UT2 .local/check-ut2-180.png --frame=180
npx remotion still src/index.ts UT3 .local/check-ut3-1500.png --frame=1500
```

En el still de UT1 (fotograma 630) la puerta aparece abierta con el pasillo iluminado y el subtítulo de la frase OT/IT. En UT2 (180) se ven la puerta abierta, la alerta `13,2 °C` y la `X` roja en la micro:bit. En UT3 (1500) el panel de Supabase y RLS coincide con el subtítulo de la voz. Tras `npm run render:ut1`, `render:ut2` y `render:ut3`, los MP4 de `../web/public/videos/` deben conservar las duraciones de `src/timings.ts`: 57,5 s, 76,8 s y 72 s.

## Portadas propias (2026-12-22)

Los posters dejan de ser fotogramas del video. Cada unidad tiene una composición de Remotion de un fotograma (`PosterUT1`, `PosterUT2`, `PosterUT3`) pensada como portada 16:9: fondo de la cava, personajes en pose distinta a la del video, titular grande y una imagen clave por unidad.

- UT1: puerta abierta con luz fría, Jorgito frente al vano, Paquito con la chistera y los tres umbrales (`> 12 °C`, `> 50`, `±1500 mg`) bajo la pregunta «¿Qué vigila la cámara?».
- UT2: micro:bit v2 gigante con la X roja y el pin P0 encendido, Jorgito sorprendido, HUD `13,2 °C` y la línea JSON `{"temp":13.2,"alert":1}`; titular «Alerta en 2 segundos».
- UT3: micro:bit enviando telemetría a una tarjeta Monitor UT3 con gráfica de doble eje, sello `Supabase · eu-west-1`, insignia `Piloto 0 € · sin servidor` y titular «Del sensor a la nube».

`scripts/render-posters.mjs` recorre las tres composiciones con `npx remotion still`, guarda los PNG intermedios en `.local/posters/` y los convierte a `../web/public/videos/ut*-poster.webp` con ffmpeg (calidad 88, 1920x1080). Para regenerarlas:

```sh
npm run typecheck
npm run posters
```

Abrí los tres WebP de `../web/public/videos/` para revisar que el titular se lea a tamaño miniatura y que el encuadre no corte personajes.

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

## Salidas

Los renders publicados viven en `web/public/videos/` como `<ut>.mp4`, `<ut>-poster.webp` y `<ut>.vtt` (1920x1080, H.264, 30 fps). Los MP4 se regeneran con los scripts `render:*`, los posters propios con `npm run posters` y los `.vtt` con `scripts/prepare-audio.mjs`.
