# Conexiones

Encontrá cuatro grupos en un tablero de 16 fichas. Cuatro errores cierran la partida. Una selección con tres integrantes del mismo grupo avisa que falta una ficha. La misma combinación reordenada cuenta una sola vez. El historial registra grupos y errores aun si se recarga la página.

El modo diario usa la fecha de Buenos Aires. La práctica no modifica el diario ni sus estadísticas. El resultado compartido muestra únicamente la secuencia de colores. La migración de estadísticas puede recuperar resultados a partir de las jugadas aún almacenadas en el dispositivo.

El banco contiene 13 tableros escritos para Cheche Games. La rotación de los 11 originales se conserva hasta el 1 de diciembre de 2026 inclusive. Desde el 2 de diciembre se incorporan los dos nuevos. Si una versión previa ya abrió el desafío diario de esa fecha, el orden guardado permite continuar ese tablero.

## Contenido

Los tableros 12 y 13 combinan expresiones de uso local, fauna, transporte, parques, cartas, música y danzas. La relación «de leche» incluye «diente de leche» junto a tres expresiones de cocina. La relación «boca» usa cuatro expresiones completas. Las canciones se identifican por títulos, sin reproducir letras. La selección y las agrupaciones son originales. Los enlaces documentan hechos y nombres.

- [BCRA, familia Animales autóctonos](https://www.bcra.gob.ar/noticias/el-bcra-lanzo-el-nuevo-billete-de-100/)
- [GCBA, historia de la línea D](https://buenosaires.gob.ar/subte/nuestra-historia)
- [Administración de Parques Nacionales](https://www.argentina.gob.ar/parquesnacionales)
- [Danzas tradicionales argentinas](https://www.argentina.gob.ar/node/481812)

Motor y datos en `engine.mjs` y `boards.mjs`. Calendario y recuperación histórica en `schedule.mjs` y `scores.mjs`. Pruebas desde la raíz con `node --test tests/*.test.mjs`. Para las pruebas de navegador y capturas consultá `docs/qa/`.
