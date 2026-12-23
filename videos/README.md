# Taller de vídeo pixel art

Vídeos pixel art de UT1, UT2 y UT3 hechos con Remotion. Los renders se publican en `web/public/videos/` y la web los muestra en `/videos/`, usando el poster de cada unidad como miniatura.

## Portadas

| UT1: IT/OT | UT2: micro:bit | UT3: nube |
| --- | --- | --- |
| ![Portada de UT1](../web/public/videos/ut1-it-ot-poster.webp) | ![Portada de UT2](../web/public/videos/ut2-thd-microbit-poster.webp) | ![Portada de UT3](../web/public/videos/ut3-cloud-dashboard-poster.webp) |

Las portadas se generan con `PosterUT1`, `PosterUT2` y `PosterUT3` y se exportan a 1920x1080.

## Arranque rápido

```sh
cd videos
npm ci
npm run typecheck
npm run studio
```

Renders finales, que escriben `<ut>.mp4` en `../web/public/videos/`:

```sh
npm run render:ut1
npm run render:ut2
npm run render:ut3
```

`npm run render:all` encadena la sincronización de diagramas, el audio y los 3 renders. Las portadas se regeneran con `npm run posters` (Remotion still + ffmpeg).

## Estructura

| Ruta | Contenido |
|---|---|
| `brief.md` | Decisiones y pendientes |
| `estilo.md` | Paleta, rejilla `480x270`, tipografía, subtítulos y puesta en escena |
| `src/` | Composiciones, sprites, utilidades, `timings.ts` y `subtitles.ts` |
| `src/components/` | Puerta de la cava, micro:bit 2D, chistera, pizarra y piezas de las portadas |
| `src/PosterUT*.tsx` | Composición de un fotograma para cada portada |
| `scripts/` | Animación de la puerta, posters, audio, chiptune, TTS y sprites |
| `ut1-it-ot/`, `ut2-thd-microbit/`, `ut3-cloud-dashboard/` | Guion, storyboard y composición de cada UT |
| `.local/` | Credenciales, inventario y pruebas (ignorado por Git) |

La puerta de la cava usa 17 fotogramas generados por `scripts/door-frames.mjs`; la micro:bit es un sprite nativo de `64x48` pintado a ×3; los subtítulos de `src/subtitles.ts` siguen las pausas de los WAV y `DialogueBar` limita el texto a 2 líneas.

## Salidas y comprobación

`web/public/videos/` contiene `<ut>.mp4` (1920x1080, H.264, 30 fps), `<ut>-poster.webp` y `<ut>.vtt`. Duraciones: UT1 57,5 s, UT2 76,8 s y UT3 72 s.

```sh
npm run typecheck
npx remotion still src/index.ts UT1 .local/check-ut1-630.png --frame=630
npx remotion still src/index.ts UT2 .local/check-ut2-180.png --frame=180
npx remotion still src/index.ts UT3 .local/check-ut3-1500.png --frame=1500
```

UT1 (630) muestra la puerta abierta y el subtítulo de OT/IT. UT2 (180) muestra la puerta abierta, la alerta de `13,2 °C` y la X roja en la micro:bit. UT3 (1500) muestra el panel de Supabase y RLS.

`scripts/prepare-audio.mjs` regenera los WAV normalizados, `src/timings.ts` y los `.vtt`.

## ElevenLabs y PixelLab (opcional)

Copia `.local/credentials.example.json` a `.local/credentials.json` y rellena `elevenlabsApiKey` y, si hace falta, `pixellabApiKey`.

```sh
node scripts/elevenlabs-tts.mjs --list
node scripts/elevenlabs-tts.mjs --role mouse --text "A más de doce grados el lote se echa a perder." --out .local/test-mouse.mp3
node scripts/pixellab-assets.mjs --check
```

Los `voice_id` elegidos van en `voices.mouse.voiceId` y `voices.cat.voiceId` dentro de `.local/credentials.json`.
