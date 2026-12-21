# Brief de videos pixel art (v2, tras Piloto v3)

Decisiones acordadas para producir los videos de UT1, UT2 y UT3 de Quesería Artesanal Montes de Zamora S.L.

## Decisiones cerradas

- Protagonistas: Paquito (ratón profesor con traje, chistera y puntero que explica el sistema y protege los lotes) y Jorgito (gato curioso y despistado que no conoce el proceso y provoca las alertas).
- Estilo visual: lienzo lógico HD-2D de `640x360` escalado x3 (`nearest-neighbor`) a `1920x1080` (16:9, 30 fps), sprites de personaje de `x64` a `x96+` píxeles reales (`cat-curious.png` `104x104`, `mouse-professor.png` y `mouse-hat-magic.png` `116x116`), paleta cálida de los diagramas del repo y pizarra verde-pizarra para los esquemas técnicos.
- Hardware en escena: BBC micro:bit v2 mostrada como sprite pixel art 2D detallado en la pared de la cava y como pieza 3D pixel art giratoria (`@remotion/three`) dentro de la pizarra de Paquito.
- Voces y audio aprobados en Piloto v3 (100 % en plan gratuito): ElevenLabs `es-ES` con Toribio (`iQXWnPwmu2KxbSS9c8R6`) para Jorgito y Dani (`JbrH2BtbUMVi3ngghEHo`) para Paquito. Banda sonora acústica instrumental de 150 s (`eleven_music_v2_5`) reutilizable entre las tres UTs y 3 efectos reales (`alert`, `hat-pop`, `chalk`). Cuota gratuita verificada: `2.588 / 10.000` usados (`7.412` disponibles, `0 USD` de sobrecoste).
- Alcance local: las skills (`remotion-dev/skills`, `xikhar/pixelcore`, `Gamezxz/pixel-art-studio`) y el plugin temporal del MCP de ElevenLabs viven únicamente dentro de `.agents/`, ignorado por Git.

## Mejoras visuales a aplicar en Fase 3

1. Reemplazar la micro:bit 2D de pared (actualmente una caja CSS simple) por un sprite pixel art 2D detallado con bordes redondeados, botones A/B, logotipo táctil, matriz LED 5x5 real y peine dorado inferior.
2. Animar la apertura física de la puerta azul de la cava (hoja girando sobre sus bisagras, hueco real iluminado detrás y haz de luz saliendo desde ese hueco en lugar de dibujarse encima de la puerta cerrada).
3. Refinar la salida de la pizarra desde la boca de la chistera (máscara vertical alineada al sombrero, arco parabólico limpio y ráfaga de chispas) para que la transición sea más creíble y menos abrupta.

## Pendientes de validación

| Tema | Estado | Qué hace falta |
|---|---|---|
| Guiones y storyboards UT1, UT2 y UT3 | Pendiente | Revisar y aprobar los tres juntos antes de generar voces de Fase 3 |
| Nombres de mascotas | Cerrado | Jorgito (gato) y Paquito (ratón) |
| Pose extra `cat-surprised` | Opcional | Regenerar cuando vuelva capacidad en Nano Banana o usar PixelLab |
| Carcasa micro:bit v2 | Fase 5 | Confirmar material (PLA o PETG), tolerancia FDM, tipo de cierre y orejetas |
