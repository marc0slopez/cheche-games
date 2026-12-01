# Protocolo de calidad Cheche Games

> Registro de una iteración anterior. Los [criterios de producto revisados](especificaciones-catalogo.md) y los [resultados de la auditoría en navegador](qa/catalogo.md) documentan la versión propuesta en las pull requests.

## Roles y puertas de entrega
1. Investigación: revisar reglas oficiales, flujo inicial, intentos, estados, feedback, accesibilidad y móvil. Registrar evidencia y distinguir observaciones de propuestas propias.
2. Implementación: motor, interfaz y datos separados; recursos locales; dificultad argentina; pruebas repetibles. No modificar YENDLE sin aprobación específica.
3. QA: contrastar con criterios de investigación; comprobar carga, victoria, derrota, recarga, práctica, móvil, teclado y publicación. Devolver defectos al desarrollo; repetir hasta cumplir. No declarar listo un juego con una puerta pendiente.
Los roles son responsabilidades, no agentes independientes ejecutados en esta sesión.
## Referencias y criterios iniciales
| Juego | Referencia | Criterio específico |
|---|---|---|
| Argentle | https://worldle.teuteuf.fr/ | Silueta visible, seis intentos, distancia, rumbo, cercanía, bonus y práctica |
| Conexiones | https://geoconnections.net/ | 16 fichas, cuatro grupos, selección y errores, tableros revisados |
| Banderale | https://www.flagle.io/ | Bandera real, seis intentos, revelado progresivo |
| HistoriARG | https://historicale.com/ | Inserción cronológica, feedback y fechas |
| CineARG | https://emovi.teuteuf.fr/ | Tres intentos, dos pistas |
| Grilla | https://www.geogridgame.com/ | Cruces de categorías, solución sin repetición |
| GeoARG | https://geozee.earth/ | Asignación estratégica a categorías |
| DibujARG | https://mapster.teuteuf.fr/ | Dibujo y evaluación geométrica |
| Angulito | https://angle.wtf/ | Cuatro intentos |
| Trivia | https://t30.teuteuf.fr/ | 30 preguntas semanales |
| Provinciale | https://statele.teuteuf.fr/ | Rondas de conocimiento provincial, diferenciadas de Argentle |
| LocalidARG | adaptación propia | Ciudades reconocibles, pistas progresivas |
| YENDLE | https://travle.earth/ | Ruta válida, adyacencias auditadas |
Fuente de catálogo consultada: https://teuteuf.fr/. No se ha inspeccionado visualmente cada juego; estos criterios son iniciales, no una auditoría UX terminada.
## Revisión Argentle
Worldle confirma seis intentos, distancia entre centros, ocho direcciones, cercanía, práctica y rondas de vecinos/capital/bandera. Cheche tiene siluetas locales, seis intentos, feedback, práctica y capital; quedan vecinos, bandera, revisión de centros, comparación visual y prueba en navegador.
Control ejecutado sobre archivos de GitHub: 81 comprobaciones de cobertura de siluetas, formato básico de SVG, ausencia de fetch cartográfico y correspondencia de selectores con HTML. No equivale a ejecución de navegador.
