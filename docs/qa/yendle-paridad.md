# Paridad de la integración local de YENDLE

Se contrastó el juego de Marcos con la copia integrada en Cheche Games. Como referencia se usó la revisión [ff7bf532](https://github.com/marc0slopez/YENDLE/tree/ff7bf532d189e108a1d62f2de00015c854b8dd27/web) del repositorio original. El motor, los archivos de pistas y las adyacencias proceden de esa revisión. El manifiesto del pack CABA atribuye su cartografía a BA Data y el del GBA a Georef Argentina. El árbol de esa revisión carece de una licencia general explícita. El crédito a Marcos se conserva en el portal. [Pack CABA](https://github.com/marc0slopez/YENDLE/blob/ff7bf532d189e108a1d62f2de00015c854b8dd27/web/data/packs/caba-barrios/pack.json) · [Pack GBA](https://github.com/marc0slopez/YENDLE/blob/ff7bf532d189e108a1d62f2de00015c854b8dd27/web/data/packs/gba-partidos/pack.json)

| Comportamiento | Criterio de comparación |
|---|---|
| Datos | CABA contiene 48 barrios. GBA contiene 34 partidos, con Gran La Plata y sin CABA. Se compararon los registros de ambos mapas, relaciones y pistas contra los archivos del original. El valor 24 del README histórico no describe el pack publicado. |
| Reto diario | Igual fecha en Buenos Aires, pack y dificultad dan los mismos extremos y la misma ruta en ambas versiones. La diaria busca entre 3 y 6 intermedios. |
| Adivinar | El motor original admite cualquier intermedio de la ruta elegida, incluso en orden inverso. Un lugar fuera de esa ruta se marca como error. El origen y destino están revelados. Una entrada desconocida cuenta como intento; un acierto repetido, una entrada vacía o ambigua no suman. |
| Pistas | Texto y silueta comparten tres usos por ronda. Pedir dos veces la silueta del mismo tramo no consume otra ayuda. Las ayudas de texto previas pueden releerse. |
| Final | Ganar exige descubrir todos los intermedios. Rendirse revela la ruta. El resumen compartido identifica el pack, el día, los extremos y los intentos; las estadísticas agregadas registran la edición una vez. |
| Integración | La tarjeta y el enlace histórico del catálogo abren el juego en Cheche. El enlace compartido conserva el pack y vuelve a la integración. El nuevo guardado recupera la partida diaria, las ayudas y el cierre. |

## Verificación independiente

Comparé directamente el motor original y el integrado para ocho fechas entre el 31/12/2025 y el 01/01/2027, en ambos packs. Los 16 casos coincidieron en el recorrido completo, los resultados de entradas desconocidas y reveladas, el límite de pistas, el tratamiento de la silueta repetida y la victoria al ingresar los intermedios en orden inverso.

Con Chromium y Playwright fijé el reloj al 3/12/2026. En CABA a 360 px y en GBA a 1366 px solicité una pista y escribí un nombre inexistente y un intermedio correcto. En ambas partidas, recargar conservó las dos filas y la segunda pista marcó 2/3. Terminé CABA con victoria y GBA por rendición. Una nueva recarga restauró el respectivo cierre y las estadísticas continuaron en una partida por contexto. Cada ruta tenía cuatro intermedios.

La prueba de recuperación se repite con:

```sh
node games/yendle/tests/round-save.test.mjs
```

Los navegadores que ya jugaron la versión original pueden conservar sus estadísticas si comparten origen. La nueva clave diaria incorpora fecha, pack y dificultad. La versión anterior no almacenaba una secuencia de movimientos que se pudiera recuperar retrospectivamente. Este control acredita paridad con el conjunto de datos de referencia; determinar la exactitud catastral de cada límite necesitaría una verificación adicional.
