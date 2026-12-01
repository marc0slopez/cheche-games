# Especificaciones del catálogo argentino

Investigación realizada el 1 de diciembre de 2026. Las pruebas de aceptación describen comportamientos observables. La aprobación de cada implementación depende del informe de QA de su PR. Para Argentle y Conexiones, ver [auditoría inicial](auditoria-ux.md).

## Reglas comunes

El modo diario usa la fecha de Buenos Aires, y el semanal indica cuándo cambia. Al volver desde la portada o actualizar la página se recuperan elecciones, intentos y cierre del desafío. La práctica tiene su propio estado. La ayuda se puede consultar sin perder la partida. Con teclado, toque y pantalla angosta se puede alcanzar la acción principal, leer los errores y volver al catálogo. Compartir incluye juego, edición y resultado, con una alternativa visible si la copia no está disponible. Los nombres del resultado y las pistas que resolverían el desafío quedan fuera del texto compartido.

## Banderale

Flagle documenta seis intentos con distancia, rumbo y cercanía; los resúmenes del juego describen un panel nuevo por intento. La visita al dominio oficial cargó el encabezado, pero el tablero interactivo no fue verificable. [Reglas oficiales](https://www.flagle.io/rules) · [Descripción del revelado](https://everydle.net/games/flagle/)

**Adaptación.** Identificar la jurisdicción de una bandera argentina con seis paneles. Proponemos comenzar con un panel visible, para que incluso el primer intento responda a una observación. Cada error válido revela otro sector distinto y deja feedback geográfico. La figura completa aparece al acertar o agotar los seis. El archivo debe reproducir formas, colores y orientación de la enseña oficial, preservando su relación de aspecto. Indicar origen y licencia por archivo. Un símbolo simplificado de autoría propia necesita comparación con la bandera documentada. [Ejemplo oficial de Buenos Aires](https://www.argentina.gob.ar/buenosaires/simbolos)

**Aceptación.** Verificar para cada bandera un inicio con señal distinguible, progresión monótona, seis intentos y revelado terminal. Rechazar repetidos e inválidos sin destapar paneles. Revisar visualmente emblemas complejos y que ningún nombre en el texto alternativo revele el reto. El banco debe identificar su cobertura geográfica real.

## HistoriARG

Historicale presentó seis sucesos con tema y año oculto. El jugador reordena y confirma. En móvil enviamos un orden incorrecto y el juego terminó, reveló los años y rotuló cada tarjeta con la posición elegida. El menú ofrece también un modo antes/después independiente. [Historicale](https://historicale.com/)

**Adaptación.** Una cronología argentina con hechos de diferentes ámbitos y años inequívocos. Permitir arrastre y controles «subir/bajar» o colocación por teclado y toque. La primera posición corresponde al hecho más antiguo. Se puede corregir el orden hasta confirmarlo. El cierre muestra año y orden correcto, junto con el puesto elegido. Cada ficha tiene referencia histórica. [Ejemplo museográfico](https://www.argentina.gob.ar/node/412295)

**Aceptación.** El inicio nunca presenta siempre la solución ya ordenada. La lista conserva seis identificadores distintos tras cualquier movimiento. Un orden invertido y uno exacto producen puntuaciones explicables. Confirmar dos veces no suma resultados. Recargar antes y después de confirmar reproduce ambos estados.

## CineARG

Emovi mostró un enigma visual, un selector de películas, tres envíos disponibles y un botón de pista. El catálogo especifica dos ayudas. [Emovi](https://emovi.teuteuf.fr/) · [Catálogo oficial](https://teuteuf.fr/)

**Adaptación.** Crear secuencias de emojis originales para películas argentinas que sugieran elementos concretos de la trama, dos pistas editoriales de general a específica y un dato final sobre la obra. Las opciones contienen distractores del mismo universo. Normalizar mayúsculas, tildes y títulos alternativos documentados. En el modo accesible describir cada emoji, sin escribir la película.

**Aceptación.** Tres intentos distintos, dos ayudas como máximo, sin penalidad por invalidar texto o repetir. La última ayuda sigue dejando algo que deducir. Al cerrar, mostrar película y explicar la asociación imagen por imagen. Validar cada dato contra el crédito o catálogo de la obra. Los títulos con números, artículos y puntuación deben poder elegirse.

## LocalidARG

La modalidad de pistas es propia. WhereTaken enseña a deducir lugares a partir de señales observables. Su portada guía al jugador con ejemplos y ofrece un mapa para señalar la ubicación. En Cheche la respuesta es el nombre de una ciudad. [WhereTaken](https://wheretaken.com/) · [Nombres y tipos de localidades](https://www.argentina.gob.ar/georef/localidades-y-asentamientos)

**Adaptación.** Empezar con un rasgo geográfico amplio, sumar otro cultural o histórico y terminar con un indicio distintivo; rotular de forma inequívoca ciudad, sitio turístico y provincia. Guardar nombre canónico, provincia, alias y fuentes. Diversificar región y tamaño de ciudad. Una pista sobre una atracción fuera de la ciudad debe describir su relación real (p. ej., punto de partida).

**Aceptación.** Enviar una ciudad válida distinta agrega feedback y deja visibles las pistas acumuladas. La interfaz indica si ya se mostraron todas. Distinguir homónimos y validar alias como Bariloche/San Carlos de Bariloche. La última pista y las opciones deben permitir determinar una sola ciudad.

## Grilla Argentina

En GeoGrid cada respuesta satisface los dos encabezados y cada país se usa una sola vez. La rareza del original usa frecuencia de respuestas de jugadores reales. [FAQ de GeoGrid](https://www.geogridgame.com/faq)

**Adaptación.** Una cuadrícula 3 × 3 con hechos geográficos argentinos documentados, celdas que admiten respuestas múltiples y uso único por jurisdicción. En móvil, al elegir una celda mostrar ambos criterios y el buscador. Puntuar las celdas completadas. Las estadísticas de rareza requerirían mediciones reales.

**Aceptación.** Comprobar con un algoritmo de asignación que los nueve cruces poseen una solución simultánea usando nueve respuestas diferentes. Además de una solución de referencia, aceptar cualquier alternativa documentada. Los fallos deben señalar si incumple la fila, columna o regla de repetición. Tras terminar se muestran ejemplos válidos por celda.

## GeoARG

Geozee ofrece nueve países en cola y nueve categorías. A cada paso se escoge una categoría libre y la decisión es irreversible. La calidad de la asignación determina la puntuación. El portal móvil mostró el estado de carga. La mecánica se verificó en su explicación oficial. [Geozee](https://geozee.earth/about)

**Adaptación.** Asignar jurisdicciones sucesivas a criterios mensurables con unidad, fecha y población de referencia. Anunciar antes de confirmar si conviene un valor grande o chico (por ejemplo, mayor superficie). Mostrar valor, puntaje y la categoría que se consumió. Las categorías deben ser distintas en lo que miden.

**Aceptación.** Nueve confirmaciones o el número explícito de la variante, cada jurisdicción y cada categoría como máximo una vez. Empates en el dato se puntúan igual y una decisión cerrada no se repite al recargar. Explicar el puntaje individual y reproducir el total con los datos locales.

## Provinciale

Statele abre con un contorno, buscador y seis intentos, y las reglas documentan geografía direccional; su catálogo complementa la silueta con conocimientos del territorio. Ese primer mecanismo ya está cubierto por Argentle. [Statele](https://statele.teuteuf.fr/rules) · [Jurisdicciones argentinas](https://www.argentina.gob.ar/pais/provincias)

**Adaptación.** Identificar una provincia mediante pistas de cultura, geografía y patrimonio y cerrar con conocimiento sobre ella. Dar primero un rasgo amplio y después referencias inequívocas. Definir la regionalización usada si se preguntan regiones; no atribuir capital provincial a CABA. Indicar el universo jugable si se opta por las 23 provincias.

**Aceptación.** Probar que se conservan pistas e historial tras cada error y que la pista decisiva distingue a la jurisdicción. Evitar usar como único indicio un río, costumbre o parque interprovincial. Cualquier bonus debe explicar si suma al juego principal.

## DibujARG

Mapster propone reconstruir contornos y ofrece ayuda antes del desafío. La adaptación argentina se basa en las siluetas locales ya auditadas para Argentle. [Mapster](https://mapster.teuteuf.fr/) · [Origen y transformación de contornos](../games/argentle/CARTOGRAPHY.md)

**Adaptación.** Dibujar una provincia conocida de antemano. Definir una regla geométrica que pueda explicarse, por ejemplo comparar máscaras tras centrar y ajustar la escala conservando proporción. El resultado muestra trazo, contorno y superposición mediante límites distinguibles. La prueba debe separar precisión de esfuerzo motor: borrar, reiniciar y comparar tienen acciones distintas. Ofrecer una forma de trazar usando teclado.

**Aceptación.** Un toque suelto y el lienzo vacío no puntúan. Para máscaras idénticas se obtiene el máximo, y dos formas diferentes obtienen puntuaciones distintas. Si se declara independencia de tamaño y ubicación, verificarla con imágenes trasladadas y escaladas. Touch no desplaza el documento mientras se traza y soltar el puntero finaliza el trazo. Verificar restauración y prueba en móvil tanto con dibujo corto como largo.

## Trivia Argentina

Thursday Thirty identifica la edición, anuncia treinta preguntas cada jueves y especifica opción múltiple. [Thursday Thirty](https://t30.teuteuf.fr/)

**Adaptación.** Publicar una edición semanal de treinta preguntas con distribución editorial por geografía, historia, cultura, ciencia y deporte. Anunciar duración, progreso y edición. Responder una pregunta muestra la solución y su explicación antes de avanzar. Cada pregunta tiene una referencia verificable y opciones plausibles. Las cifras variables llevan período y unidad.

**Aceptación.** Treinta preguntas distintas por edición, exactamente una respuesta correcta por pregunta. Una doble pulsación no responde la pregunta siguiente. Recargar en medio conserva respuestas y etapa de feedback. Revisar cierre con puntaje perfecto y cero, y que otra semana se resuelva independientemente.

## Angulito

Angle muestra cuatro oportunidades y una representación gráfica del ángulo. En escritorio se puede ajustar un valor. En móvil aparecen rueda y dígitos, además de controles incrementales. La rueda de referencia incluye valores superiores a 180°. [Angle](https://angle.wtf/)

**Adaptación.** Mostrar dos semirrectas, vértice y un arco que identifique qué ángulo estimar. Definir dominio y tolerancia. Si se admiten reflejos, el arco distingue 270° de 90°. Los errores orientan a subir o bajar el valor. El input numérico funciona con Enter y sin requerir un gesto fino.

**Aceptación.** Cuatro envíos válidos; rechazar vacíos, fuera de rango y números no permitidos. Probar valores a ambos lados de la tolerancia y cerca de límites. Al acertar o agotar los intentos, mostrar medida real, diferencia y puntaje; soportar recarga y práctica.

## YENDLE

Travle presenta mapa, extremos, historial plegable y tres tipos de pistas. Su algoritmo oficial de puntuación toma en cuenta el progreso ya hecho sobre el grafo. El YENDLE publicado muestra rutas CABA y GBA, una ruta diaria, ayuda inicial, origen rosa y destino celeste. Indica avance paso a paso por lugares vecinos y solución mínima. Se debe preservar ese contrato argentino, el enlace desde la portada y el crédito. [Travle](https://travle.earth/) · [Puntuación y caminos equivalentes](https://travle.earth/extra_info) · [YENDLE](https://marc0slopez.github.io/YENDLE/web/)

**Aceptación de integración.** El enlace lleva a la aplicación existente con los dos paquetes disponibles. La partida requiere continuidad y respeta soluciones mínimas alternativas del grafo. Auditar cambios internos en el repositorio de YENDLE por separado si se solicitan.

## Registro de las referencias y del alcance visual

Se inspeccionó el catálogo público de Teuteuf y se recorrieron sus 20 títulos con Chromium. Las visitas de escritorio y móvil se hicieron en contextos independientes. HTTP 200 no se tomó como evidencia de que cargaran los datos de una partida. [Catálogo de Teuteuf](https://teuteuf.fr/)

| Referencia | Lo observable y su aplicación |
|---|---|
| Worldle, Statele y Francele | Familia de siluetas y seis oportunidades, con buscador de territorios. La adaptación argentina necesita cubrir jurisdicciones que el público reconoce y mostrar pistas geográficas comprensibles. Los controles de Statele y Francele cargaron en ambos tamaños. El límite visual de Worldle figura en la auditoría inicial. |
| GeoConnections y GeoGrid | El primero agrupa fichas a partir de asociaciones; el segundo exige un elemento que satisfaga dos condiciones. Para GeoGrid, la navegación inicial agotó el tiempo en ambos formatos; las reglas oficiales y un tablero público respaldan sus mecánicas. [Tablero público](https://www.geogridgame.com/board/391) |
| Flagle y Geozee | Aparecieron el encabezado de Flagle y la pantalla de carga de Geozee. Las especificaciones citan las reglas oficiales y señalan qué pertenece a la adaptación. |
| Travle y Mapster | En Travle el móvil conserva mapa, entrada e historial y compacta el selector de modos. Mapster plantea dibujar un lugar y permite reiniciar, entregar y pedir ayudas de borde o visualización temporal. [Mapster](https://mapster.teuteuf.fr/) |
| Historicale | Se compararon una ronda inicial y la misma ronda tras confirmar, a 360 px. El estado final conserva el orden elegido e identifica el año. |
| Thursday Thirty, Angle y Emovi | La portada semanal indica 30 preguntas de opción múltiple; Angle cambia los controles al pasar a móvil; Emovi conserva la pista visual y permite buscar una respuesta de película. Su sola presencia en pantalla no acredita haber completado los desafíos de estos sitios externos. |
| WhenTaken y WhenTaken Movies | El primero permite ubicar una foto en un mapa e indicar año con teclado o deslizador. La adaptación cinematográfica pregunta cuándo y dónde se sitúa una escena. El menú de cine cargó en escritorio; en móvil agotó el tiempo de navegación. Estas referencias requieren fotografías con derechos y procedencia antes de plantear juegos equivalentes. [WhenTaken](https://whentaken.com/) · [Movies](https://movies.whentaken.com/) |
| WhereTaken, WhereTaken Classic y WhereTaken US | WhereTaken explica la ubicación mediante detalles visibles de una foto. Classic conserva la pregunta por país, y la versión estadounidense la acota a un estado/territorio. La lección para LocalidARG es hacer que las pistas señalen información observable y que el ámbito sea explícito. [WhereTaken](https://wheretaken.com/) · [Classic](https://wheretaken.teuteuf.fr/) · [US](https://wheretakenusa.teuteuf.fr/) |
| HexHunt y Searchle | HexHunt presentó ubicación, puntaje y contador de siete lugares en escritorio; en móvil la carga del mapa quedó en 0 % al registrar el estado. Searchle mostró la consulta incompleta y un teclado; el catálogo fija cinco intentos. No tienen contraparte directa en el catálogo local. [HexHunt](https://thehexhunt.com/) · [Searchle](https://searchle.net/) |
| Boludle.com | En ambos tamaños abrió la ayuda sobre la cuadrícula y el teclado. Explica seis intentos con ejemplos de cinco letras y usa texto además del color. El teclado contiene Ñ, Enviar y Eliminar. La ayuda clásica aparece como ventana centrada. [Boludle.com](https://www.boludle.com/) |
| Boludle de SotLucas y Boluxiones | La portada presenta dos juegos, racha y modo oscuro. El Boludle ofrece ayuda, estadísticas, regreso al portal, teclado y seis intentos, con ayuda que aparece como panel inferior en móvil. El enlace directo de Boluxiones devolvió HTTP 404 y un cascarón con el título en la prueba; no se verificó una partida por ese acceso. [Jueguitos Argentinos](https://boludle.sotlucas.dev/) |
| Cheche y YENDLE | La portada publicada de Cheche abrió en ambos tamaños. La de YENDLE mostró ayuda inicial, elección CABA/GBA y ruta diaria. Las comprobaciones de código y de las nuevas partidas de Cheche están en el informe de QA de cada entrega. [Cheche Games](https://marc0slopez.github.io/cheche-games/) · [YENDLE](https://marc0slopez.github.io/YENDLE/web/) |

![Historicale móvil antes y después de confirmar un orden](qa/referencias/historicale-antes-despues.webp)

## Contraste editorial con los primeros bancos implementados

- **CineARG.** Se consultaron las 20 fichas individuales de Cine Nacional enlazadas desde `games/cinearg/films.json`. Los veinte años coinciden con el campo «Estreno en Argentina». En *Pizza, birra, faso* y *Argentina, 1985* el año del encabezado de producción difiere del estreno local. Por eso la ayuda debe decir qué año informa. [Pizza, birra, faso](https://cinenacional.com/pelicula/pizza-birra-faso) · [Argentina, 1985](https://cinenacional.com/pelicula/argentina-1985)
- **HistoriARG.** El muestreo cotejó el inicio de la Primera Junta, las reformas electorales, el oro en remo de 1952 y el de básquet de 2004, ambos SAOCOM, el Nobel de Houssay y su presidencia del CONICET. Para el suceso de 1810 se señaló una fuente dedicada a la Primera Junta. [Revolución de Mayo](https://www.argentina.gob.ar/node/431366) · [Historia electoral](https://www.argentina.gob.ar/node/389602) · [Remo y básquet](https://www.argentina.gob.ar/noticias/las-doradas-que-rompieron-la-sequia-olimpica) · [SAOCOM](https://www.argentina.gob.ar/node/60496) · [Houssay](https://www.argentina.gob.ar/node/421460)
- **Banderale.** Se contrastaron por muestreo las fichas de Buenos Aires, Catamarca y Mendoza con los créditos del proyecto. Las tres fichas de archivo ofrecen CC BY 4.0, aunque algunos originales históricos llevan además otra marca de dominio público. [Buenos Aires](https://commons.wikimedia.org/wiki/File:Bandera_de_la_Provincia_de_Buenos_Aires.svg) · [Catamarca](https://commons.wikimedia.org/wiki/File:Bandera_de_la_Provincia_de_Catamarca.svg) · [Mendoza](https://commons.wikimedia.org/wiki/File:Bandera_de_la_Provincia_de_Mendoza.svg)
