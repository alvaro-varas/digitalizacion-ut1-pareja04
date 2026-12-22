# Guion UT1: Análisis del entorno IT/OT

> La locución grabada y sus subtítulos son los de `scripts/prepare-audio.mjs` (copiados a `src/timings.ts` y troceados en `src/subtitles.ts`). Este documento conserva el borrador de guion; las duraciones reales son 57,5 s / `1725` fotogramas.

- Duración objetivo: ~55 s (aprox. 138 palabras, ~860 caracteres de voz).
- Voces: Jorgito (`Toribio`, `iQXWnPwmu2KxbSS9c8R6`) y Paquito (`Dani`, `JbrH2BtbUMVi3ngghEHo`).
- Fuentes verificadas: `README.md` y `ut1-it-ot/README.md`.

## Texto hablado por bloque

### 1. Gancho (0 a 5 s)

**Jorgito:** `[curious]` Oye, si en esta quesería de Zamora todo huele tan bien, ¿qué problema hay con revisar la cámara a ojo de vez en cuando?

### 2. Qué había antes (5 a 13 s)

**Paquito:** `[warmly]` ¡Ahí está el lío! En Quesería Artesanal Montes de Zamora, la supervisión manual dificulta detectar rápido condiciones desfavorables y pone en riesgo lotes enteros de queso.

### 3. Qué agregamos (13 a 21 s)

**Paquito:** `[warmly]` Por eso en la UT1 hicimos un análisis IT y OT de la cámara de maduración y curado, para decidir qué medir antes de escribir código.

### 4. Cómo funciona (21 a 43 s)

**Paquito:** *(saca la pizarra de la chistera)* `[warmly]` Mira la pizarra. Primero separamos dos mundos: el entorno OT es la cámara física y sus equipos; el entorno IT recibe, almacena y presenta los datos.

**Jorgito:** `[curious]` ¿Y qué números vigilamos ahí dentro?

**Paquito:** `[warmly]` Tres umbrales iniciales: temperatura por encima de 12 grados, nivel de luz mayor que 50 por posibles aperturas de puerta, y aceleración en el eje Z más allá de más o menos 1500 miligravedad por golpes o movimientos raros. Con eso, la micro:bit decidirá en local y el ordenador recibirá los datos rumbo a la UT3.

### 5. Por qué importa (43 a 50 s)

**Paquito:** `[warmly]` Así pasamos de llegar tarde cuando el queso ya sufre, a vigilar la cámara con criterio técnico y proteger cada lote artesanal.

### 6. Cierre (50 a 55 s)

**Paquito:** `[warmly]` Tienes el análisis completo y el diagrama IT/OT en la web del proyecto, apartado UT1.

## Puntos para confirmar

- `[VERIFICAR]` En el texto de UT1 no aparece la marca "provisional" para el umbral de luz (sí aparece en el `README.md` raíz y en UT2). Se recomienda dejar "umbral inicial" en UT1 y marcar "provisional" en UT2; dime si prefieres mencionarlo ya en UT1.
- `[VERIFICAR]` Créditos finales: "Quesería Artesanal Montes de Zamora S.L. · Pareja 04: Álvaro Varas y Camila Yomaira" + enlace `alvaro-varas.github.io/digitalizacion-ut1-pareja04/#/docs/ut1-it-ot`.
