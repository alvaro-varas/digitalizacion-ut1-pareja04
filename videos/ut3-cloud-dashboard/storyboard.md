# Storyboard UT3: Del sensor a la nube

Resolución interna `640x360` escalada x3 a `1920x1080` (`30 fps`, ~62 s / `1860` fotogramas).

| Tiempo | Escena y plano | Acción de personajes | Audio y SFX | Texto en pantalla |
|---|---|---|---|---|
| 0 a 5 s | Cava zamorana HD-2D con paquetes JSON viajando por el cable USB desde el sprite 2D de la micro:bit v2 | Jorgito sigue los paquetes con la mirada y globo `?` | Música suave + voz Jorgito | `{"temp":10,"lux":20,"acc":350,"alert":0}` |
| 5 a 13 s | Líneas JSON se apilan sin gráfica ni historial | Paquito entra junto al cable USB | Voz Paquito | `ANTES: datos sin histórico ni gráfica` |
| 13 a 21 s | Paquito inclina la chistera y aparece la pizarra con arco y chispas | Transición limpia hacia la pizarra técnica | `sfx-hat-pop` + voz Paquito | `UT3: Web Serial · Chart.js · Supabase` |
| 21 a 31 s | Pizarra con diagrama horizontal de 4 capas: `Mist -> Edge -> Fog -> Cloud (eu-west-1)` | Paquito señala `Fog` (navegador) con puntero | `sfx-chalk` + voz Paquito | `Chrome / Edge / Brave · 115200 baudios · o Modo simulación` |
| 31 a 39 s | Filtro visual `validarTrama`: trama válida pasa en verde, trama rota cae tachada en rojo | Jorgito observa sorprendido cómo se descarta la línea corrupta | `sfx-chalk` + voz Paquito | `temp finita · lux 0-255 int · acc int · alert 0|1` |
| 39 a 45 s | Mini gráfica doble eje estilo Chart.js (temperatura roja, luz ocre) avanzando hasta 30 puntos + 4 KPIs | Paquito apunta a la curva en movimiento | `sfx-chalk` + voz Paquito | `Chart.js 4 local · ventana 30 puntos` |
| 45 a 50 s | Esquema `public.telemetria` con candado RLS (`INSERT / SELECT` para `anon`, `created_at` del servidor) y `config.js` fuera de Git | Jorgito asiente al ver el candado RLS | `sfx-chalk` + voz Paquito | `POST /rest/v1/telemetria · RLS activo` |
| 50 a 56 s | Tarjeta comparativa de costes a 3 años (`Supabase piloto 0 EUR` / `Pro ~900 EUR` vs `On-premise ~1500 EUR+`) | Paquito resume junto a la pizarra | Voz Paquito | `CapEx 0 EUR · 500 MB gratis · RGPD eu-west-1` |
| 56 a 62 s | Cierre sobre cava cálida con enlaces al Monitor UT3 y documentación | Ambos personajes despiden | Música sube suave | `.../docs/ut3-cloud-dashboard` · `/monitor` |
