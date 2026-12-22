# Brief de videos pixel art (v2, tras Piloto v3)

Decisiones acordadas para producir los videos de UT1, UT2 y UT3 de Quesería Artesanal Montes de Zamora S.L.

## Decisiones cerradas

- Protagonistas: Paquito (ratón profesor con traje, chistera y puntero que explica el sistema y protege los lotes) y Jorgito (gato curioso y despistado que no conoce el proceso y provoca las alertas).
- Estilo visual: lienzo lógico HD-2D de `640x360` escalado x3 (`nearest-neighbor`) a `1920x1080` (16:9, 30 fps), sprites de personaje de `x64` a `x96+` píxeles reales (`cat-curious.png` `104x104`, `mouse-professor.png` y `mouse-hat-magic.png` `116x116`), paleta cálida de los diagramas del repo y pizarra verde-pizarra para los esquemas técnicos.
- Hardware en escena: BBC micro:bit v2 mostrada como sprite pixel art 2D detallado en la pared de la cava y como pieza 3D pixel art giratoria (`@remotion/three`) dentro de la pizarra de Paquito.
- Voces y audio aprobados en Piloto v3 (100 % en plan gratuito): ElevenLabs `es-ES` con Toribio (`iQXWnPwmu2KxbSS9c8R6`) para Jorgito y Dani (`JbrH2BtbUMVi3ngghEHo`) para Paquito. Banda sonora acústica instrumental de 150 s (`eleven_music_v2_5`) reutilizable entre las tres UTs y 3 efectos reales (`alert`, `hat-pop`, `chalk`). Cuota gratuita verificada: `2.588 / 10.000` usados (`7.412` disponibles, `0 USD` de sobrecoste).
- Alcance local: las skills (`remotion-dev/skills`, `xikhar/pixelcore`, `Gamezxz/pixel-art-studio`) y el plugin temporal del MCP de ElevenLabs viven únicamente dentro de `.agents/`, ignorado por Git.
- Portadas propias (2026-12-22): cada unidad tiene una composición de Remotion de un fotograma (`src/PosterUT1.tsx`, `PosterUT2.tsx`, `PosterUT3.tsx`) registrada como `PosterUT1`, `PosterUT2` y `PosterUT3`. `scripts/render-posters.mjs` (`npm run posters`) las pasa a `../web/public/videos/ut*-poster.webp` en 1920x1080 con WebP calidad 88 y reemplaza los posters que eran fotogramas del video. UT1 usa la puerta abierta, a Jorgito y a Paquito con la chistera bajo «¿Qué vigila la cámara?» y los umbrales `> 12 °C`, `> 50` y `±1500 mg`. UT2 usa la micro:bit gigante con la X roja, a Jorgito, el HUD `13,2 °C` y el JSON `{"temp":13.2,"alert":1}` bajo «Alerta en 2 segundos». UT3 usa la micro:bit, un monitor con gráfica de temperatura y luz, el sello de Supabase, la insignia `Piloto 0 € · sin servidor` y el titular «Del sensor a la nube».

## Fase 1 aplicada (2026-12-22): puerta, narrativa y subtítulos

- La puerta azul de la cava usa ahora `public/sprites/cellar-door-open.png`, una hoja de 17 fotogramas generada desde `public/sprites/cellar-bg.png` por `scripts/door-frames.mjs`. Cada fotograma mide `90x230` píxeles nativos y se pinta a x3 en `left 54, top 294, 270x690`, sobre el vano real de la puerta. `CellarDoor.tsx` ya no usa CSS 3D ni recortes.
- `src/subtitles.ts` guarda los subtítulos literales de la locución grabada (mismo texto que `src/timings.ts`), con cortes por frase medidos sobre las pausas de `public/audio/ut*.wav`. `DialogueBar` ajusta el cuerpo entre 32 y 40 px para que cada cue ocupe como máximo 2 líneas.
- UT1: la puerta permanece cerrada durante el gancho y se abre entre 20,0 y 21,9 s, mientras Paquito habla del entorno OT y la cámara física. La alerta salta en 13,7 s; la chistera en 23,2 s, la pizarra en 23,9 s, la escena de umbrales en 31,0 s, la evolución en 45,5 s y el cierre en 50,8 s.
- UT2: Jorgito empuja la puerta entre 1,3 y 2,6 s, la hoja se abre entre 1,73 y 3,07 s y la alerta con `13,2 °C`, salto, `!` y `X` roja llega a los 5,1 s. La reacción dura unos 2,5 s. La chistera sale a los 15,0 s y la pizarra se abre a los 15,8 s.
- En UT1 y UT2, la puerta, la micro:bit de pared y los HUD de la cava se desvanecen en 16 fotogramas cuando se abre la pizarra, en lugar de desaparecer de golpe.
- UT3 mantiene la puerta cerrada porque la locución no menciona abrir la cámara. Las escenas se ajustaron a las frases: Supabase a los 48,3 s, costes a los 60,7 s y cierre a los 67,0 s.
- La micro:bit v2 de pared (`WallMicrobit2D`) pasó de un SVG generado de `164x126` escalado 1,44 a un sprite pixel art nativo de `64x48` en `src/components/microbitSprite.ts`, pintado a ×3 (`192x144`). Sus píxeles coinciden con el gato y el ratón; el soporte de madera, los tornillos, el cable, el LED P0 y la matriz salen del sprite o de bloques de 3 px. La matriz se ve verde en `ok` y con X roja en `no`; el anillo y el LED P0 se encienden en rojo con parpadeo.

## Pendientes de fases siguientes

- Refinar la salida de la pizarra desde la boca de la chistera (máscara vertical alineada al sombrero, arco parabólico limpio y ráfaga de chispas).
- Fase 2 (propuesta): cámara viva, pizarra sincronizada con la voz, animación de personajes, capítulos, SFX locales y gancho visual, sin tocar voces ni dependencias.

La micro:bit 2D detallada, la puerta azul sobre bisagras reales y los subtítulos literales ya están aplicados en Fase 1.

## Pendientes de validación

| Tema | Estado | Qué hace falta |
|---|---|---|
| Guiones y storyboards UT1, UT2 y UT3 | Pendiente | Revisar y aprobar los tres juntos antes de generar voces de Fase 3 |
| Nombres de mascotas | Cerrado | Jorgito (gato) y Paquito (ratón) |
| Pose extra `cat-surprised` | Opcional | Regenerar cuando vuelva capacidad en Nano Banana o usar PixelLab |
| Carcasa micro:bit v2 | Fase 5 | Confirmar material (PLA o PETG), tolerancia FDM, tipo de cierre y orejetas |
