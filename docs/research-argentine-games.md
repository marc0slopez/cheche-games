# Investigación — juegos argentinos, 1 diciembre 2026

> Registro de una iteración anterior. Los [criterios de producto revisados](especificaciones-catalogo.md) y los [resultados de la auditoría en navegador](qa/catalogo.md) documentan la versión propuesta en las pull requests.

## Evidencia
- https://boludle.sotlucas.dev/ entrega únicamente aviso de JavaScript a la lectura web; no se pudo observar UI ni reglas.
- https://www.boludle.com/ presenta la misma limitación.
- https://tn.com.ar/tecno/juegos/2022/02/17/boludle-un-nuevo-wordle-pero-con-palabras-tipicas-argentinas-o-en-lunfardo/ documenta cinco letras, seis intentos, colores y vocabulario local. Es evidencia histórica, no verificación de la versión actual.
- https://teuteuf.fr/ confirma que GeoConnections organiza elementos geográficos en cuatro categorías. https://geoconnections.net/ no expuso texto de su interfaz.
## Decisiones propias
Priorizar cultura reconocible, categorías de asociación lingüística, dificultad variada y evitar que todos los grupos sean meras listas temáticas. No copiar bancos de terceros. Incorporar un juego de palabras solo tras disponer de diccionario revisado.
## Entrega
Conexiones: 11 tableros propios; se corrigió el grupo de meriendas y se añadieron asociaciones de nombres, lunfardo y cultura. 132 comprobaciones ejecutadas sobre el motor real en JavaScript. Se agrega suite reproducible con node tests/conexiones.test.mjs. Nueva clave de almacenamiento para evitar mezclar partidas con tableros modificados; resultados anteriores no aparecen en v3. Pendientes revisión semántica independiente, prueba visual y móvil, comparación de UX en navegador. No se usaron agentes independientes.
