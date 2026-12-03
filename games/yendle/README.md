# YENDLE en Cheche Games

Juego de rutas de Marcos López, integrado directamente desde [YENDLE, revisión ff7bf53](https://github.com/marc0slopez/YENDLE/tree/ff7bf532d189e108a1d62f2de00015c854b8dd27/web). Cada fecha de Buenos Aires genera un recorrido para los 48 barrios de CABA y otro para los 34 partidos del mapa ampliado del GBA. Los puntos de inicio y llegada se unen mediante la cadena mínima del motor original.

## Datos y recursos

Se conservaron los dos paquetes completos del original con geometrías, adyacencias, pistas y reglas de selección. La fuente declarada de CABA es Buenos Aires Data; el paquete GBA deriva de Georef Argentina. El mapa corre localmente en SVG. Las ilustraciones originales de portada están optimizadas para el navegador como WebP, junto con las estampas y la navegación de Cheche Games. Las preferencias y estadísticas usan las mismas claves de almacenamiento que la versión original en el mismo origen web.

## Pruebas

Desde la raíz, ejecutá `node --test games/yendle/tests/*.mjs`. Las dos suites provenientes del proyecto original prueban rutas, pistas, normalización, vecindad y contigüidad geométrica. Las pruebas de integración cubren reanudación por fecha y mapa, recuperación de estados inválidos, estadísticas idempotentes, preferencias heredadas y la URL de cada mapa al compartir.
