# Argentle

Identificá una de las 23 provincias o la Ciudad Autónoma de Buenos Aires en seis intentos. Cada respuesta válida muestra kilómetros aproximados entre dos puntos de referencia, rumbo hacia la respuesta y cercanía en una escala de 4000 km. El 100% se reserva para el acierto. La provincia de Buenos Aires y CABA son respuestas distintas.

Los 24 trazados SVG simplificados están incluidos en el juego. El origen, la atribución y el alcance territorial están en [CARTOGRAPHY.md](CARTOGRAPHY.md). Los puntos de referencia de juego son aproximados. La ronda extra pregunta por la capital provincial o, para CABA, la capital del país.

La fecha diaria cambia a medianoche de Buenos Aires. Las jugadas, el bonus y las estadísticas diarias se conservan en el navegador. La práctica elige otra jurisdicción y no modifica el resultado diario. El resumen para compartir solo contiene el puntaje y una fila de símbolos por intento.

Datos y motor en `jurisdictions.js`, `silhouettes.js` y `engine.js`. Ejecutá `node --test tests/*.test.mjs` desde la raíz. Las instrucciones de navegador y capturas están en `docs/qa/`.

Después de terminar también podés abrir las rondas opcionales de bandera y límites. Cada pregunta ofrece cuatro opciones. Los resultados de estas dos rondas se almacenan aparte del historial principal. El informe de cartografía describe cómo se validan los límites compartidos.
