# Storyboard UT2: Control inteligente con BBC micro:bit v2

Resolución interna `640x360` escalada x3 a `1920x1080` (`30 fps`, ~62 s / `1860` fotogramas).

| Tiempo | Escena y plano | Acción de personajes | Audio y SFX | Texto en pantalla |
|---|---|---|---|---|
| 0 a 5 s | Cava zamorana HD-2D; la puerta azul gira sobre sus bisagras dejando pasar luz real; sprite 2D detallado de micro:bit v2 en pared pasa a `X` roja | Jorgito junto a la puerta da un salto hacia atrás con `!` | `sfx-alert` + música suave + voz Jorgito | `TEMP > 12 °C` · `ALERTA LOCAL` |
| 5 a 12 s | Transición rápida con resumen de UT1 (tabla en papel) | Paquito entra en escena negando suavemente con la cabeza | Voz Paquito | `ANTES: diagnóstico en papel` |
| 12 a 20 s | Pequeña tarjeta de `main.ts` y `carcasa-base.stl` + `carcasa-tapa.stl` en PLA | Paquito inclina la chistera y despliega la pizarra con arco limpio y chispas | `sfx-hat-pop` + voz Paquito | `UT2: Edge Computing con BBC micro:bit v2` |
| 20 a 30 s | Pizarra con **micro:bit v2 3D pixel art girando 360°** (frente LEDs y dorso con nRF52833, altavoz piezo y JST) + paso 1 en tiza | Jorgito izquierda; Paquito derecha señalando con puntero | `sfx-chalk` + voz Paquito | `115200 baudios · melodía x2 al inicio · ciclo 2000 ms` |
| 30 a 41 s | Pizarra muestra tabla de 3 sensores mientras la matriz 5x5 3D recorre `Ghost` -> `Tortoise` -> `Sad` | Paquito apunta al centro de la matriz | `sfx-chalk` + voz Paquito | `Temp > 12: Ghost` · `Luz > 50 (prov.): Tortoise` · `Z ±1500 mg: Sad` |
| 41 a 49 s | Matriz 3D fija `No` (`X`), anillo dorado `0` (`P0`) se ilumina en rojo y cable USB emite trama JSON | Jorgito pregunta curioso; Paquito señala el anillo `P0` y el USB | `sfx-chalk` + voces Jorgito y Paquito | `estado=1 · P0=1 · {"temp":10,"lux":20,"acc":350,"alert":0}` |
| 49 a 56 s | Diagrama local sin nube (`Sensor -> micro:bit -> P0`) con icono de Wi-Fi tachado | Paquito explica con tono cercano | Voz Paquito | `Respuesta inmediata sin Internet` |
| 56 a 62 s | Cierre sobre cava cálida con enlaces a `main.ts`, STL y documentación UT2 | Ambos personajes despiden | Música sube suave | `.../docs/ut2-thd-microbit` · `Pareja 04` |
