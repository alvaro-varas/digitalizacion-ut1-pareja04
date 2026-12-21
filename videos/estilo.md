# Guía visual y sonora

Especificación técnica para mantener coherencia visual y auditiva en el piloto y en los tres videos de UT.

## Resolución y rejilla

- Lienzo lógico interno HD-2D: `640x360` píxeles (16:9).
- Salida de video: `1920x1080` a `30 fps`, escalado entero `x3` con `image-rendering: pixelated` (sin suavizado bilinear).
- Sprites de personajes: mínimo `x64` a `x96+` píxeles reales (`cat-curious.png` `104x104`, `mouse-professor.png` y `mouse-hat-magic.png` `116x116`, procesados con limpieza de croma y contorno duro mediante `scripts/pixel-clean.mjs`).
- Hardware 3D pixelado: BBC micro:bit v2 modelada en Three.js (`@remotion/three`) con sombreado toon por bandas (`NearestFilter`), renderizada a baja resolución y escalada `x3` dentro de la pizarra del ratón profesor.
- Margen seguro: dejar `14 px` laterales libres; la barra de subtítulos RPG ocupa la banda inferior.

## Paleta cálida 16-bit (Quesería Artesanal)

Base derivada de los diagramas en `assets/diagrams/`.

| Rol | Nombre | Hex | Uso principal |
|---|---|---|---|
| Contorno y sombra profunda | Tinta cacao | `#241a12` | Contornos selectivos, texto sobre crema, fondo de cava |
| Madera oscura | Corteza | `#3a2a1c` | Vigas, sombras de estantería, marco de diálogo |
| Madera media | Nogal | `#63503f` | Muros en segundo plano, paneles secundarios |
| Madera cálida | Roble | `#8b4513` | Baldas de curado, mesa de trabajo, delantal |
| Piedra media | Piedra cava | `#524438` | Bloques de pared de la cámara OT |
| Piedra clara | Cal fría | `#73604d` | Relieves y reflejos suaves de piedra |
| Pergamino | Crema | `#f2ead8` | Fondo de diálogo RPG, etiquetas técnicas |
| Luz máxima | Marfil | `#fbf7ee` | Brillos, texto sobre oscuro, núcleo del farol |
| Queso sombra | Ocre curado | `#c9963b` | Sombra y corteza del queso |
| Queso medio | Queso Zamora | `#e8c872` | Cuerpo principal de las ruedas de queso |
| Queso luz | Corte tierno | `#f7e3a3` | Cara superior iluminada del queso |
| Alerta oscura | Terracota | `#b23a2e` | Borde de alarma, matriz LED micro:bit, estado crítico |
| Alerta viva | Rojo brasa | `#e05a47` | Pulso de alerta `> 12 °C`, indicador `!` |
| Entorno OT | Salvia | `#497a5e` | Estado normal (`<= 12 °C`), sensores OT |
| Entorno IT | Pizarra | `#3e667a` | Flujo serie, cliente web, cables IT |
| Capa Cloud | Violeta | `#7a5a8c` | Supabase, nube europea, distintivos UT3 |
| Pelaje ratón | Gris topo | `#8d8882` | Cuerpo del ratón guía (sombra `#5e5954`, luz `#bfb9b2`) |
| Pelaje gato | Canela atigrado | `#d4823c` | Cuerpo del gato curioso (sombra `#9c5321`, luz `#efb068`) |

## Tipografía

- Títulos y etiquetas cortas: `Press Start 2P` (`latin`).
- Subtítulos RPG, datos técnicos y cifras (`12 °C`, `2000 ms`, `115200 baudios`): `Chakra Petch` (600 y 700, legible y sin deformar dígitos ni tildes).
- Tramas JSON: `JetBrains Mono` (700).

## Audio

- Voces narradas: ElevenLabs (`eleven_v4`), primer plano, normalizadas alrededor de `-16 LUFS`.
- Música de fondo: banda sonora instrumental acústica generada con `eleven_music_v2_5` (150 s reutilizables entre UT1, UT2 y UT3), normalizada a `-24 LUFS` y atenuada suavemente bajo las voces.
- Efectos de sonido (`eleven_text_to_sound_v3`): aviso breve de dos tonos en la alerta `> 12 °C`, pop mágico con destello al abrir la pizarra desde la chistera y tiza breve al aparecer cada paso del diagrama.

## Reglas de puesta en escena (Fase 3)

- Micro:bit 2D de pared: usar siempre un sprite pixel art 2D con botones A/B, logotipo táctil dorado, matriz 5x5 y conector de borde visible (nunca un recuadro plano con CSS). En la pizarra se mantiene el modelo 3D pixel art giratorio.
- Puerta de la cava: cuando el gato provoca entrada de aire o luz, la hoja azul debe abrirse físicamente sobre sus bisagras dejando ver el vano interior iluminado; el haz de luz nace desde ese hueco.
- Salida de la pizarra desde la chistera: usar recorte vertical y arco corto alineados con la abertura real del sombrero del Ratón Profesor, acompañado de un breve soplo de partículas doradas, o bien un despliegue limpio tipo pergamino/pizarra si resulta más natural en cada escena.
