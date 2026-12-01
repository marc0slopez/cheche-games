# Auditoría de las siluetas de Argentle

La prueba reconstruye cada anillo del GeoJSON de SimpleMaps, proyecta sus vértices al encuadre de juego y compara los pares de coordenadas **en orden** con los trazados versionados. Controla el cierre, el número de puntos y anillos y la cobertura de nombres, incluida CABA. La tolerancia es 0,05 unidades del viewBox debido al redondeo a un decimal.

```sh
git clone https://github.com/amaprieto/ar-geojson.git /tmp/cheche-geometria
git -C /tmp/cheche-geometria checkout --detach a86f68e6687a94881122ffc3b4d3148e11be7391
node tools/verify-cartography.mjs '/tmp/cheche-geometria/provincias (2).geojson'
```

Resultado ejecutado el 1 de diciembre de 2026. Coinciden **24 jurisdicciones, 30 anillos y 10.735 vértices**. SHA-256 del GeoJSON: `091b30a07a85dde53b8cc387a35cbde6173db05f869a83cdacb2a60a29122fb7`.

El encuadre centra cada jurisdicción por separado. La escala entre tarjetas varía. La cobertura territorial es la de esta edición de SimpleMaps. Los puntos empleados para orientar las respuestas son referencias aproximadas independientes del trazado.

[Fuente fijada](https://github.com/amaprieto/ar-geojson/blob/a86f68e6687a94881122ffc3b4d3148e11be7391/provincias%20(2).geojson) · [SimpleMaps](https://simplemaps.com/gis/country/ar) · [Licencia CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
