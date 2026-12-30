# UT1 Lab — copia experimental de producción audiovisual

Este directorio contiene la versión experimental `UT1Lab`, creada para mejorar visualmente el vídeo de UT1 sin modificar ningún archivo original (`src/Root.tsx`, `ut1-it-ot/CompositionUT1.tsx`, `src/timings.ts`, `src/subtitles.ts`, componentes de `src/components/`, audios, diagramas ni documentación existente).

## Comandos

Ejecutar desde `videos/`:

```sh
# Comprobación estricta de TypeScript (incluye src/lab/)
npx tsc --noEmit

# Ver composiciones registradas (UT1 original y UT1Lab)
npx remotion compositions src/lab/index.ts

# Abrir el laboratorio en Remotion Studio
npx remotion studio src/lab/index.ts

# Renderizar el vídeo experimental a .local/lab/ (sin tocar ../web/)
npx remotion render src/lab/index.ts UT1Lab .local/lab/ut1-lab-v2.mp4 --codec=h264 --crf=22 --pixel-format=yuv420p

# Generar comparativas lado a lado (PNG 1920x540 con nearest-neighbor)
node .local/lab/make-compare.mjs v2
```

Nota: el render con Remotion requiere acceso de red para cargar las fuentes de Google Fonts (`Chakra Petch`, `Press Start 2P` y `JetBrains Mono`) desde `fonts.gstatic.com`, igual que la producción original.

## Archivos creados

| Archivo | Función |
|---|---|
| `src/lab/index.ts` | Punto de entrada independiente para Remotion |
| `src/lab/LabRoot.tsx` | Registra `UT1` (original sin cambios) y `UT1Lab` (1725 frames, 30 fps, 1920x1080) |
| `src/lab/ut1/CompositionUT1Lab.tsx` | Copia de `CompositionUT1.tsx` con las mejoras visuales y el mismo audio/subtítulos |
| `src/lab/components/ChisteraBoardLab.tsx` | Salida de la pizarra desde la chistera con máscara vertical alineada, arco parabólico y chispas pixeladas |
| `src/lab/components/PixelCamera.tsx` | Transformación de cámara ajustada a múltiplos de 3 px con punch-in 4/3 y sacudida breve en la alerta |
| `src/lab/components/ChapterStamp.tsx` | Sello breve de capítulo centrado entre la pizarra y la barra de diálogo |
| `src/lab/components/FlowStrip.tsx` | Tira de flujo `micro:bit local → ordenador → UT3` en el cierre |

## Mejoras aplicadas (con frames)

1. **Salida de la chistera (`696–718`)**: máscara vertical alineada con la abertura del sombrero de Paquito, arco parabólico limpio y ráfaga de 10 chispas doradas cuadradas (`#e8c872` / `#f7e3a3`) ajustadas a la rejilla de 3 px.
2. **Reacción de Jorgito (`410–470`)**: pequeño salto vertical de hasta 18 px en pasos de 3 px (`410–422`) y burbuja `!` roja (`#e05a47`).
3. **Cámara viva (`410–457`)**: zoom `4/3` y sacudida leve de ±3 px durante la alerta `12,8 °C`, manteniendo el fondo, la puerta, la micro:bit y ambos personajes sincronizados sin dejar bordes vacíos; identidad estricta a partir del frame `718`.
4. **Tarjetas KPI sincronizadas (`950`, `1086`, `1216`)**: cada tarjeta aparece al nombrarla Paquito y el puntero se coloca debajo del borde inferior para no tapar los textos.
5. **Tarjeta `ANTES` (`256–717`)**: ancho ampliado de `520` a `600 px` para que `S.L.` no quede huérfano en una segunda línea.
6. **Sellos de capítulo** (`~45 frames` cada uno): `GANCHO` (`14`), `ANTES` (`256`), `IT / OT` (`718`), `UMBRALES` (`930`), `EVOLUCIÓN` (`1364`), `CIERRE` (`1525`).
7. **Tira de flujo en cierre (`1533–1725`)**: `micro:bit local → ordenador → UT3` con los colores de paleta (`#497a5e`, `#3e667a`, `#7a5a8c`), bordes de 4 px sin radios y nodos equilibrados (`minWidth: 230`).

## Iteraciones visuales

Comparativas lado a lado (`UT1` original a la izquierda, `UT1Lab` a la derecha) en:
- `.local/lab/compare/v1/` (12 frames: `0120`, `0412`, `0430`, `0630`, `0705`, `0712`, `0730`, `1000`, `1100`, `1250`, `1400`, `1600`)
- `.local/lab/compare/v2/` (mismos 12 frames)

**Problemas detectados en v1 y corregidos en v2:**
- `0430`: el foco `x=1380` en el zoom `4/3` empujaba a Jorgito al borde izquierdo y recortaba su burbuja `!`. Se ajustó el foco a `x=990, y=420` para encuadrar tanto a Jorgito como a la micro:bit en alerta.
- `0705`: el origen `paquito.x + 88` hacía que la pizarra emergente pasara por detrás de la cara de Paquito. Se ajustó a `paquito.x + 36, y + 174` para alinearla con la boca real del sombrero.
- `1000`, `1100`, `1250`: la retícula del puntero (`y=575`) tapaba los textos descriptivos de las tarjetas KPI. Se bajó a `y=638`, en el borde inferior despejado.
- `1600`: los bloques de `FlowStrip` tenían anchos desiguales; se igualaron con `minWidth: 230`.

## Nota de entorno (ffmpeg en sandbox)

En Windows dentro del sandbox, `npx remotion ffmpeg` terminó con código `-1073741819` al generar las hojas comparativas. Para no depender de binarios nativos en la comparativa, se creó `.local/lab/make-compare.mjs` usando `pngjs` (ya presente en `dependencies`).

## Integridad y costes

- **Audio, tiempos y subtítulos**: idénticos a `UT1` (`src/timings.ts`, `src/subtitles.ts`, `57,5 s / 1725 frames`).
- **Texto educativo**: sin cambios. `Luz > 50` se mantiene sin la marca `(provisional)` pendiente de decisión final (coherente con la locución grabada).
- **Gasto externo**: `0 €`.
- **Integración**: no se modificó ni se subió ningún archivo original. Integrar `UT1Lab` en `UT1` requiere aprobación explícita aparte.

## Herramientas externas (pendiente de aprobación)

- **Nano Banana (`image-generator`)**: podría generar un lote pequeño de referencias visuales fuera de `web/public/content/` (por ejemplo, una pose `cat-surprised` para Jorgito), previa comprobación de coste/cuota (`desconocido` hasta consultarlo) y aprobación explícita.
- **Blender**: no es necesario para UT1; Three.js (`@remotion/three`) ya cubre la micro:bit 3D pixelada del proyecto.
