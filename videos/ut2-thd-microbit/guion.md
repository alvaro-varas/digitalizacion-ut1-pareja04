# Guion UT2: Control inteligente con BBC micro:bit v2

> La locución grabada y sus subtítulos son los de `scripts/prepare-audio.mjs` (copiados a `src/timings.ts` y troceados en `src/subtitles.ts`). Este documento conserva el borrador de guion; las duraciones reales son 76,8 s / `2303` fotogramas.

- Duración objetivo: ~62 s (aprox. 158 palabras, ~980 caracteres de voz).
- Voces: Jorgito (`Toribio`, `iQXWnPwmu2KxbSS9c8R6`) y Paquito (`Dani`, `JbrH2BtbUMVi3ngghEHo`).
- Fuentes verificadas: `README.md`, `ut2-thd-microbit/README.md` y `main.ts`.

## Texto hablado por bloque

### 1. Gancho (0 a 5 s)

**Jorgito:** `[surprised]` ¡Uy! Empujé la puerta azul un segundo y la plaquita de la pared se puso roja con una equis. ¿Qué acaba de pasar?

### 2. Qué había antes (5 a 12 s)

**Paquito:** `[warmly]` En la UT1 teníamos los umbrales en papel, pero nos faltaba un nodo físico capaz de vigilar la cámara por su cuenta.

### 3. Qué agregamos (12 a 20 s)

**Paquito:** `[warmly]` En la UT2 sumamos una BBC micro:bit v2 programada en MakeCode como nodo de Edge Computing, protegida dentro de su carcasa impresa en PLA.

### 4. Cómo funciona (20 a 49 s)

**Paquito:** *(saca la pizarra con la micro:bit v2 girando en 3D pixel art)* `[warmly]` Al arrancar, abre USB serie a 115200 baudios, toca dos veces una melodía de bienvenida y entra en un ciclo cada 2000 milisegundos leyendo temperatura, luz y aceleración en el eje Z.

**Paquito:** `[warmly]` Luego evalúa las tres alertas por separado: temperatura mayor de 12 grados muestra el icono Ghost; luz mayor que 50, un umbral provisional por calibrar, muestra Tortoise; y más de 1500 o menos de menos 1500 miligravedad en el eje Z muestra Sad.

**Paquito:** `[warmly]` Si cualquiera salta, estado pasa a 1, activa el pin P0 y la matriz 5 por 5 termina mostrando el icono general No. Si todo está en calma, apaga P0 y limpia la pantalla.

**Jorgito:** `[curious]` ¿Y manda un mensaje al ordenador?

**Paquito:** `[warmly]` Sí: cada dos segundos escribe una línea JSON con temp, lux, acc y alert en 0 o 1.

### 5. Por qué importa (49 a 56 s)

**Paquito:** `[warmly]` Como decide en el borde, la cámara reacciona al instante aunque no haya conexión a Internet.

### 6. Cierre (56 a 62 s)

**Paquito:** `[warmly]` Tienes el código `main.ts`, las piezas STL y la guía completa en la sección UT2 de la web.

## Puntos para confirmar

- `[VERIFICAR]` En `main.ts`, la melodía suena dos veces al encender la placa (señal de arranque), no al saltar cada alerta dentro de `basic.forever`. El guion respeta exactamente el código real; ¿te parece bien así o quieres mencionar que el pin P0 puede alimentar un aviso/zumbador externo?
- `[VERIFICAR]` En el JSON real (`{"temp":10,"lux":20,"acc":350,"alert":0}`), `alert` solo vale `0` o `1` y no detalla qué sensor disparó. Confirmar si mantenemos esa aclaración en texto dentro de la pizarra.
- `[VERIFICAR]` Enlace final: `alvaro-varas.github.io/digitalizacion-ut1-pareja04/#/docs/ut2-thd-microbit`.
