# Auditoría de producto · Cheche Games

Inspección del 1 de diciembre de 2026. Se abrieron las referencias con Playwright y Chromium a 1280 × 850 y a 360 × 800 con entrada táctil emulada. Las pruebas de las implementaciones y sus capturas están en `docs/qa/`. Las observaciones de otras marcas documentan reglas y decisiones de interfaz. Los bancos argentinos y las adaptaciones son propios.

## Argentle

Worldle enseña una silueta, un buscador, el contador sobre seis y una explicación breve de distancia y dirección. Su FAQ indica puntos centrales, ocho rumbos y una medida de proximidad. Después de jugar ofrece otras rondas y comparte un patrón sin la solución. En la visita, Chromium expuso los controles y la ayuda en ambos tamaños, pero la captura de Worldle quedó blanca y el intento automatizado no produjo una fila verificable. La especificación de feedback procede de las reglas oficiales. [Worldle y sus reglas](https://worldle.teuteuf.fr/)

| Decisión de adaptación | Comprobación de aceptación |
|---|---|
| Cada día argentino selecciona una de las 23 provincias o CABA. Se conserva la geometría local y su atribución. | Las 24 claves producen contornos visibles, incluidos CABA y Tierra del Fuego. El texto alternativo no revela la respuesta. El enlace del portal y la URL anterior conducen a la misma partida. |
| El intento compara puntos de referencia geográfica. | Para un par conocido, el kilometraje es simétrico y el rumbo apunta desde la elección hacia el objetivo. El acierto muestra 0 km y 100 %. Un error nunca llega al 100 %. |
| Se admiten seis jurisdicciones válidas distintas. | Tildes y mayúsculas opcionales. «Buenos Aires» y «CABA» son jurisdicciones diferentes. Un nombre inexistente o repetido deja el contador intacto. El sexto error revela la solución y cierra el formulario. |
| Diario, práctica, capital y resumen ocupan estados distintos. | Recargar recupera la partida diaria y su bonus. Jugar en práctica no cambia la racha. El resultado compartido no contiene nombre, capital ni una URL con la solución. CABA requiere una pregunta adecuada a su condición de capital federal. |
| Móvil y teclado conservan la información que muestra la tabla de escritorio. | Por teclado se puede enviar y volver al campo. La distancia, el rumbo y el porcentaje son legibles a 360 px. Se anuncian errores y cierre. |

El ámbito administrativo se contrastó con el listado nacional. Las distancias del producto son orientativas entre puntos elegidos. [Jurisdicciones argentinas](https://www.argentina.gob.ar/pais/provincias)

## Conexiones

GeoConnections muestra el tablero por encima de los controles. En escritorio muestra el botón para deseleccionar con texto. En móvil conserva cuatro columnas y usa iconos para algunas acciones. La edición observada combinaba topónimos, superficies e imágenes, con cuatro vidas, envío y modalidades fácil e infinita. Algunas imágenes externas siguieron cargando durante la inspección. La FAQ explica que puede haber señuelos pero una única partición completa. [Reglas](https://geoconnections.net/faq) · [Cuatro errores y formatos de ficha](https://geoconnections.net/about)

El comparador argentino Acierta.me documenta la pista de tres sobre cuatro, el control de jugadas repetidas, el cambio de día local y el resumen compartible. Son reglas elegidas para Cheche. Los originales de Boludle aportan ejemplos breves, voseo y un teclado con Ñ. [Comparador argentino](https://juegos.acierta.me/conexiones/) · [Boludle](https://www.boludle.com/) · [Jueguitos Argentinos](https://boludle.sotlucas.dev/)

| Estado | Criterio |
|---|---|
| Inicial | 16 fichas únicas forman cuatro grupos de cuatro, con consigna, contador y acciones que se entienden sin conocer la referencia. |
| Selección | Se puede seleccionar y quitar con toque, espacio o Enter. Las fichas exponen su estado. Con menos de cuatro no se evalúa y una quinta no se incorpora. Mezclar conserva la selección y el conjunto del tablero. |
| Intento incorrecto | Una selección con tres de un grupo informa cercanía. Un error nuevo consume una oportunidad. La misma combinación en otro orden no descuenta otra. |
| Grupo correcto | Las cuatro se retiran del conjunto jugable y quedan visibles con el nombre de su categoría. El feedback además del color identifica el acierto. |
| Cierre | La cuarta solución gana. El cuarto error finaliza y muestra todas las categorías. Compartir reproduce el historial sin títulos ni fichas. La recarga conserva el cierre y el diario queda aislado de la práctica. |
| Móvil | Los nombres largos deben quedar completos, sin superponerse, con las cuatro columnas identificables. En el escritorio, recorrer el tablero y los controles por teclado debe permitir finalizar. |

### Revisión editorial

Revisé las 44 categorías de los 11 tableros heredados leyendo sus 16 fichas en conjunto y probando si un elemento de otra categoría satisfacía el rótulo. Los primeros dependen mucho de listas temáticas, mientras que los últimos introducen prefijos, lunfardo y nombres incompletos. En el quinto conviven topónimos cordobeses y provincias del NOA, pero los rótulos acotan exactamente los dos conjuntos. En el octavo, «Puerto» identifica localidades al combinarse con las fichas, lo que debe quedar explícito en el título de la solución. El undécimo utiliza el mismo mecanismo con «Mar». No encontré otra partición completa defendible bajo los rótulos previstos. La validación programática de unicidad textual no prueba por sí sola la unicidad semántica. [Mar Azul en el nomenclátor](https://snop-ppo.obraspublicas.gob.ar/localities/details/393016a0-dad9-45db-96e7-4cddc9a4ea0e) · [Parques nacionales](https://www.argentina.gob.ar/normativa/nacional/norma-425804/actualizacion)

Se revisaron dos tableros adicionales con desarrollo. En el primero se descartó «Arroz de leche» (en Argentina, «arroz con leche») y se detectó que «Copa», pensada como palo de la baraja, también resolvía «___ de leche». La versión acordada usa Dulce, Pan, Diente y Crema en ese grupo. Los otros tres son animales de billetes argentinos, estaciones de la línea D y cantos del truco. El segundo distingue expresiones que siguen a «boca», títulos de canciones que se completan anteponiendo «La», parques nacionales y danzas. Tras los cambios no identifiqué otra solución completa. [Denominación del postre](https://www.argentina.gob.ar/sites/default/files/anexo_ii_-_postres_lacteos_1.pdf) · [Serie de billetes del BCRA](https://www.bcra.gob.ar/archivos/Pdfs/Prensa_comunicacion/Taruca/Comunicado_Taruca.pdf) · [Estaciones de la línea D](https://buenosaires.gob.ar/subte/nuestra-historia) · [Parques](https://www.argentina.gob.ar/node/439097) · [Discografía de Pedro y Pablo](https://rock.com.ar/discos/la-marcha-de-la-bronca-pedro-y-pablo/)

### Capturas comparativas

Capturas de inspección móvil, sin material incorporado al juego. De izquierda a derecha se ven GeoConnections, Boludle de SotLucas, Boludle.com, Travle y YENDLE. En GeoConnections algunas casillas mostraban el indicador de carga. Las capturas de Cheche se conservan por separado para verificar sus estados contra los criterios anteriores.

![Cinco referencias a 360 px](qa/referencias/recorrido-movil.webp)
