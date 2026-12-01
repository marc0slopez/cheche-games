# Auditoría de Argentle y Conexiones

QA independiente sobre el sitio estático servido bajo un subdirectorio, como en GitHub Pages. El escenario fija el reloj en Buenos Aires y abre un contexto de navegador limpio por prueba. La fecha inicial de las partidas es el 1 de diciembre de 2026.

## Resultado del 1 de diciembre de 2026

Pasaron las nueve pruebas Node y los ocho casos de navegador en cada tamaño de pantalla (16 ejecuciones). Los dos tableros nuevos, correspondientes al 2 y 3 de diciembre, se resolvieron por completo en ambas pantallas. La enumeración de combinaciones abarcó 23.660 selecciones en los trece tableros. Las doce imágenes de abajo registran los resultados de la última ejecución.

## Cobertura de aceptación

| Flujo | Verificación |
|---|---|
| Portal | Entrada desde la tarjeta, vuelta al catálogo, URL directa y enlaces históricos con `?g=`. El enlace YENDLE conserva su destino original. |
| Argentle | Las 24 siluetas se renderizan en días distintos, con áreas visibles y límites dentro del SVG. La grilla muestra seis filas y entrega distancia, rumbo y cercanía. Una entrada inválida y un duplicado conservan los intentos. |
| Argentle completo | Victoria en dos intentos con alias y tildes omitidas, bonus capital, derrota tras seis respuestas, bloqueo del envío y restauración. Una victoria en práctica conserva las estadísticas diarias. |
| Conexiones | 16 fichas, límite de selección, operación por teclado, error de tres aciertos, repetición de la misma combinación en orden inverso sin penalidad, mezcla y orden guardado. |
| Conexiones completo | Un acierto retira cuatro fichas. Cuatro grupos completan la partida. Cuatro errores distintos revelan las categorías. La práctica puede completarse sin contaminar el diario. Dos victorias diarias en fechas sucesivas se acumulan. |
| Estado y uso compartido | El portapapeles real contiene el resultado y ninguna de las respuestas comprobadas. Los dos diarios cambian al cruzar las 03:00 UTC con la pestaña abierta. Un guardado con estructura inválida permite volver a jugar. |
| Consola y red | Los escenarios fallan por errores de JavaScript o consola, recursos externos, respuestas HTTP de error o peticiones fallidas. Se comprueba el ancho del documento en ambos juegos. |
| Motores y datos | Alias y orientaciones conocidas, estados de victoria/derrota, recuperación de partidas, conservación del orden y 24 contornos distintos. Para cada tablero se ensayan las 1.820 selecciones de cuatro fichas. Exactamente cuatro ganan y 192 quedan a una ficha. |

## Reproducir

Desde la raíz, con Node moderno (versión probada 24.22.3) y Python 3.12:

```sh
node --test tests/*.mjs
python -m pip install playwright==1.62.0
python -m playwright install chromium
QA_VIEWPORT=desktop python tests/browser.py
QA_VIEWPORT=mobile python tests/browser.py
```

El script pone en marcha un servidor HTTP temporal, selecciona un puerto libre y lo cierra al terminar. Para usar un Chromium ya instalado, definir `CHROMIUM_PATH`. Para regenerar imágenes, indicar `QA_SCREENSHOTS=docs/qa/evidence`. Se usó Chromium Headless Shell 158.0.8127.0 con Playwright 1.62.0. El ejecutable predeterminado del sistema faltaba y la descarga del CDN de Playwright fue rechazada, por lo que se empleó el paquete de Chromium de npm. El repositorio no depende de ese paquete.

## Hallazgos y comparación

| Hallazgo o referencia | Comprobación y resultado |
|---|---|
| En la revisión de partida `7d40124`, Conexiones sobrescribía el total anterior. | Ganar dos días mostraba un diario jugado y una victoria. El flujo corregido muestra dos jugados y dos victorias. |
| Una pestaña podía seguir jugando el diario de ayer. Los motores confiaban en la estructura de localStorage. | Pruebas con reloj controlado y estados malformados en ambos juegos. Se reinicia el desafío correspondiente y los controles continúan respondiendo. |
| Worldle da retroalimentación geográfica por intento. | Argentle presenta una jurisdicción argentina, seis intentos y tres mediciones. Se ensayaron provincias distintas, CABA y la capital de Córdoba. El catálogo cartográfico cuenta con [auditoría independiente](cartografia.md). |
| La especificación de Conexiones requiere cuatro grupos, pista de tres y cuatro oportunidades. | Los grupos resueltos salen de la cuadrícula. Una repetición permutada mantiene los errores restantes y las soluciones aparecen al agotar las oportunidades. |

## Evidencia visual

| Juego y estado | Escritorio 1366 × 900 | Móvil táctil emulado 360 × 800 |
|---|---|---|
| Argentle, intento | [Captura](evidence/argentle-desktop-intento.png) | [Captura](evidence/argentle-mobile-intento.png) |
| Argentle, victoria | [Captura](evidence/argentle-desktop-victoria.png) | [Captura](evidence/argentle-mobile-victoria.png) |
| Argentle, derrota | [Captura](evidence/argentle-desktop-derrota.png) | [Captura](evidence/argentle-mobile-derrota.png) |
| Conexiones, grupo resuelto | [Captura](evidence/conexiones-desktop-grupo.png) | [Captura](evidence/conexiones-mobile-grupo.png) |
| Conexiones, victoria | [Captura](evidence/conexiones-desktop-victoria.png) | [Captura](evidence/conexiones-mobile-victoria.png) |
| Conexiones, derrota | [Captura](evidence/conexiones-desktop-derrota.png) | [Captura](evidence/conexiones-mobile-derrota.png) |

Se probó el enlace de salida a YENDLE en la interfaz de Cheche. Esta suite no abre ni modifica el juego externo. Tampoco cubre Safari/iOS físico, Firefox, lector de pantalla humano ni el diálogo de compartir del sistema operativo. La inspección de contornos comprueba su funcionamiento como recurso gráfico. El cotejo geográfico y la revisión semántica requieren evaluación editorial.
