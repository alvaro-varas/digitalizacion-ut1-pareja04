# Guion UT3: Del sensor a la nube

> La locución grabada y sus subtítulos son los de `scripts/prepare-audio.mjs` (copiados a `src/timings.ts` y troceados en `src/subtitles.ts`). Este documento conserva el borrador de guion; la duración real es 72 s / `2160` fotogramas.

- Duración objetivo: ~62 s (aprox. 156 palabras, ~990 caracteres de voz).
- Voces: Jorgito (`Toribio`, `iQXWnPwmu2KxbSS9c8R6`) y Paquito (`Dani`, `JbrH2BtbUMVi3ngghEHo`).
- Fuentes verificadas: `ut3-cloud-dashboard/README.md`, `ut3-cloud-dashboard/app.js` y `ut3-cloud-dashboard/supabase.sql`.

## Texto hablado por bloque

### 1. Gancho (0 a 5 s)

**Jorgito:** `[curious]` Muy bien, la micro:bit manda un montón de líneas JSON por USB, pero ¿quién guarda todo eso si nadie está mirando la pantalla?

### 2. Qué había antes (5 a 13 s)

**Paquito:** `[warmly]` En la UT2 teníamos alertas locales en la cámara y salida serie, pero nos faltaba histórico y gráficas para revisar la evolución de los lotes.

### 3. Qué agregamos (13 a 21 s)

**Paquito:** `[warmly]` Por eso en la UT3 construimos un panel web con Web Serial, Chart.js y Supabase alojado en Irlanda, dentro de la Unión Europea.

### 4. Cómo funciona (21 a 49 s)

**Paquito:** *(saca la pizarra de la chistera)* `[warmly]` El flujo cruza cuatro capas: Mist, Edge, Fog y Cloud. En Chrome, Edge o Brave de escritorio, el navegador abre el puerto por Web Serial a 115200 baudios, o usa el modo simulación.

**Paquito:** `[warmly]` Antes de pintar nada, la función `validarTrama` comprueba cada campo: temperatura finita, luz entera entre 0 y 255, aceleración entera y alerta en 0 o 1. Si una línea llega mal, se descarta.

**Paquito:** `[warmly]` Con tramas válidas, actualiza los cuatro indicadores y la gráfica de doble eje en Chart.js local, manteniendo hasta 30 puntos recientes.

**Paquito:** `[warmly]` Luego envía cada lectura por HTTPS a la tabla `telemetria` en Supabase, con `created_at` del servidor y políticas RLS para que el rol anónimo solo pueda insertar y leer.

### 5. Por qué importa (49 a 56 s)

**Paquito:** `[warmly]` Frente a montar un servidor propio de unos 1500 euros en tres años, Supabase arranca con cero euros en piloto, hasta 500 megas, y sin guardar datos personales.

### 6. Cierre (56 a 62 s)

**Paquito:** `[warmly]` Puedes probarlo en vivo en el Monitor UT3 y consultar el esquema SQL en la web del proyecto.

## Puntos para confirmar

- `[VERIFICAR]` ¿Incluimos también en pantalla la comparativa de plan Pro (~900 EUR en 3 años) junto a 0 EUR piloto vs ~1500 EUR+ on-premise? En la voz se mantiene breve para no saturar.
- `[VERIFICAR]` En el audio se dice "cero euros en piloto" (coincide con el `README.md` de UT3). Confirmar si prefieres mencionar explícitamente `eu-west-1` en voz o solo en el texto de la pizarra.
- `[VERIFICAR]` Enlace final: `alvaro-varas.github.io/digitalizacion-ut1-pareja04/#/docs/ut3-cloud-dashboard` y ruta `/monitor`.
