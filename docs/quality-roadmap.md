# Cheche Games — plan de calidad por juego

> Registro de una iteración anterior. Los [criterios de producto revisados](especificaciones-catalogo.md) y los [resultados de la auditoría en navegador](qa/catalogo.md) documentan la versión propuesta en las pull requests.

Fuente de referencia: https://teuteuf.fr/ y reglas Statele https://statele.teuteuf.fr/rules.
## Criterio
No confundir cantidad de juegos con calidad. Público argentino general; departamentos y partidos por silueta quedan fuera del modo diario general. Cada juego debe contar con instrucciones, mecánica propia, feedback, contenido revisado, persistencia y pruebas móviles.
## Entrega actual
Argentle: 24 jurisdicciones, seis intentos, distancia geodésica entre puntos aproximados, rumbo, proximidad propia (4000 km), capital; geometría de Georef v2.0 cargada en navegador. LocalidARG sustituye Departamentle con 12 ciudades y pistas progresivas. DibujARG usa provincias, comparación visual experimental.
## Backlog por juego
- YENDLE: preservar motor, auditar aristas por borde compartido antes de ampliar a provincias.
- Argentle: fijar snapshot de Georef, verificar CORS y nombres, revisar representación de jurisdicciones insulares, agregar práctica y rondas capital/vecinos.
- LocalidARG: ampliar banco a 100 ciudades reconocibles; revisar pistas para evitar ambigüedad.
- Provinciale: diferenciar con rondas sobre capital, región, monumentos y población con datos INDEC.
- Banderale / Flagle: imágenes reales con licencias verificadas, seis fragmentos y seis intentos; no publicar como versión final con pistas textuales.
- Conexiones / GeoConnections: tablero 4x4, banco editorial de grupos, cuatro errores, validar unicidad y evitar repetir tableros.
- HistoriARG / Historicale: inserción en línea temporal con años revelados, fuentes por evento, variedad temática.
- CineARG / Emovi: tres intentos y dos pistas, títulos alternativos, banco editorial.
- Trivia / Thursday Thirty: 30 preguntas semanales, categorías, fuentes y explicaciones.
- Angulito / Angle: cuatro intentos, feedback mayor/menor y tolerancia explícita.
- Grilla / GeoGrid: atributos reales, 3x3, nueve cruces resolubles, no repetir provincias y validar asignación completa.
- GeoARG / Geozee: asignar provincias a categorías con cupos y restricciones; usar datos oficiales, no cuestionario de opción múltiple.
- DibujARG / Mapster: dibujo sobre mapa de referencia, comparación de máscara IoU y pruebas de escala/traslación.
## Validación pendiente
No se ejecutó navegador ni pruebas end-to-end en esta entrega. El endpoint documentado de Georef requiere comprobación real desde GitHub Pages. Datos de ciudades y puntos de referencia son selección inicial manual; no constituyen catálogo nacional completo. No se han usado agentes independientes.
