# Storyboard UT3: Del sensor a la nube

Resolución interna `640x360` escalada x3 a `1920x1080` (`30 fps`, 72 s / `2160` fotogramas).

| Tiempo | Escena y plano | Acción de personajes | Audio y SFX | Texto en pantalla |
|---|---|---|---|---|
| 0 a 10 s | Cava zamorana con la puerta azul cerrada (en UT3 no se abre), micro:bit 2D en la pared y trama JSON viajando por el cable USB | Jorgito sigue los paquetes y pregunta por el histórico | Música acústica + voz Jorgito | `UT3 · CLOUD & WEB` · `{"temp":11,"lux":20,"alert":0}` |
| 10,5 a 16,3 s | Cava con tarjeta `Del USB serie a la nube` | Paquito entra desde la derecha | Voz Paquito | `UT3: Web Serial + Chart.js + Supabase (eu-west-1)` |
| 16,3 a 33,7 s | Chistera a los 16,3 s y pizarra a los 17,1 s con `07-arquitectura-capas-ut3.svg` | Paquito explica las cuatro capas y el arranque del puerto | `sfx-hat-pop` + voz Paquito | `Mist → Edge → Fog → Cloud` · `115200 baudios · Modo simulación` |
| 33,7 a 48,3 s | Pizarra `validarTrama() + CHART.JS` con `app.js` y gráfica de doble eje que avanza hasta 30 puntos | Paquito repasa validación, `MAX_PUNTOS = 30` y el filtro de seguridad | Voz Paquito + `sfx-chalk` | `temp finita · lux 0-255 · acc int · alert 0|1` |
| 48,3 a 60,7 s | Pizarra `SUPABASE (eu-west-1) Y RLS` con `08-flujo-telemetria-ut3.svg` y `supabase.sql` | Paquito explica HTTPS, `created_at` y permisos de `anon` | Voz Paquito + `sfx-chalk` | `POST /rest/v1/telemetria · RLS activo` |
| 60,7 a 67 s | Comparativa de costes a 3 años y tarjeta de RGPD | Paquito cierra con el coste del piloto | Voz Paquito | `0 EUR (piloto)` · `~1500 EUR+` · `eu-west-1 (Irlanda)` |
| 67 a 72 s | Cierre sobre cava cálida con créditos y URL al Monitor UT3 | Ambos personajes a los lados | Voz "Pruébalo en el Monitor UT3." + música | `.../docs/ut3-cloud-dashboard` · `/monitor` |
