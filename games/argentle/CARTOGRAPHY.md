# Cartografía local
Fuente: SimpleMaps https://simplemaps.com/gis/country/ar (CC BY 4.0), copia obtenida de https://github.com/amaprieto/ar-geojson/blob/main/provincias%20(2).geojson. Transformada a trazados SVG centrados, corrección longitudinal por latitud media y redondeo a 0.1 píxel. 24 jurisdicciones; no es cartografía oficial argentina ni incluye todas sus reivindicaciones territoriales. Validación de esta entrega: coincidencia exacta de 24 nombres con el motor, coordenadas finitas y dentro de viewBox, anillos con al menos 4 puntos. Sin peticiones externas durante el juego. La [auditoría reproducible](../../docs/qa/cartografia.md) cotejó cada vértice con la fuente fijada. La [suite en Chromium](../../docs/qa/acceptance.md) verificó el renderizado de las 24 jurisdicciones en escritorio y móvil.

## Ronda extra de límites

El grafo se obtiene de segmentos con los dos extremos iguales en dos polígonos del GeoJSON original, independientemente del sentido del anillo. Incluye límites sobre ríos. Los contactos puntuales y los límites internacionales quedan fuera. CABA comparte segmentos con la provincia de Buenos Aires. Tierra del Fuego carece de aristas con otras jurisdicciones argentinas en esta geometría.

Para verificar todas las adyacencias, usá la [misma fuente y versión fijada en la auditoría](../../docs/qa/cartografia.md) con `node tools/verify-neighbors.mjs '/tmp/cheche-geometria/provincias (2).geojson'`. Las representaciones y simplificaciones territoriales son las de la fuente de la cartografía.
