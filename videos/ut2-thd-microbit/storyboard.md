# Storyboard UT2: Control inteligente con BBC micro:bit v2

Resolución interna `640x360` escalada x3 a `1920x1080` (`30 fps`, 76,8 s / `2303` fotogramas).

| Tiempo | Escena y plano | Acción de personajes | Audio y SFX | Texto en pantalla |
|---|---|---|---|---|
| 0 a 8,1 s | Cava con la puerta azul cerrada y HUD `11,6 °C` | Jorgito avanza hacia la puerta, la empuja (1,3-2,6 s) y la hoja se abre entre 1,73 y 3,07 s; a los 5,1 s salta la alerta con salto, `!` y `X` roja en la micro:bit | Voz Jorgito + `sfx-alert` | `UT2 · micro:bit v2` · `ALERTA > 12 °C` · `13,2 °C` |
| 8,6 a 15 s | Cava con la puerta abierta, pasillo iluminado y tarjeta `Qué añadimos en UT2` | Paquito entra desde la derecha | Voz Paquito | Subtítulo literal de la voz |
| 15 a 35,3 s | Chistera a los 15,0 s y pizarra a los 15,8 s con micro:bit v2 3D girando 360° y `06-ciclo-programa.svg`; los elementos de la cava se desvanecen en 16 fotogramas | Paquito explica USB 115200, melodía x2 y ciclo de 2000 ms | `sfx-hat-pop` + `sfx-chalk` + voz Paquito | `USB 115200 · Melodía x2 · Ciclo 2000 ms` |
| 35,3 a 48,6 s | Pizarra `LÓGICA REAL DE main.ts`: la matriz 3D muestra `Ghost` (35,3 s), `Tortoise` (39,8 s), `Sad` (44,4 s) y `No` con P0 activo (48,6 s) | Paquito señala la matriz; Jorgito observa | Voz Paquito + `sfx-chalk` | `> 12 °C → Ghost` · `Luz > 50 (prov.) → Tortoise` · `Z ±1500 mg → Sad` · `estado = 1 → P0 = 1 + No` |
| 56,7 a 59,3 s | Cava atenuada por la pizarra | Jorgito pregunta | Voz Jorgito | `¿Y manda un mensaje al ordenador?` |
| 59,3 a 69,5 s | Pizarra `ARQUITECTURA EDGE + JSON` con `05-arquitectura-detallada-ut2.svg` y trama JSON | Paquito explica el envío cada 2 s sin Internet | Voz Paquito + `sfx-chalk` | `{"temp":10,"lux":20,"acc":350,"alert":0}` |
| 69,5 a 76,8 s | Cierre sobre cava cálida con créditos y URL | Ambos personajes a los lados | Música sube suave | `.../docs/ut2-thd-microbit` · `Pareja 04` |
