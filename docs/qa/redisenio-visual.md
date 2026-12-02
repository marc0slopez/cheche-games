# Cheche Games · Auditoría del rediseño visual

El catálogo pasó de dos a seis tarjetas completas en la primera pantalla de un móvil de 360 × 800. En escritorio pasó de cuatro a ocho. Las 13 tarjetas cargaron ilustraciones locales distintas y abrieron la ruta prevista. En Conexiones ahora se puede seleccionar y comprobar un grupo sin desplazar la página. En Argentle se ven el mensaje y la primera fila completa de un intento incorrecto en móvil. Al probar CABA, la fila termina a 739 px de los 800 disponibles, frente a 970 px en la versión anterior.

## Capturas comparables

El antes corresponde a `240646ebdf2594fd6f8ad429d47d739c0b2ab6d1`, la versión publicada con los doce juegos completos. El después corresponde a este cambio. Playwright abrió cada portada bajo un prefijo de servidor, con la misma edición del 1 de diciembre de 2026 a las 12:00 de Buenos Aires, idioma es-AR y movimiento reducido. Cada imagen muestra la ventana inicial sin desplazamiento, después de cargar fuentes e imágenes.

| Tamaño y pantallas | Antes | Después |
|---|---|---|
| Móvil · portada, Argentle, Conexiones, Banderale, HistoriARG, CineARG, LocalidARG | [Lámina 1](redisenio/antes-movil-1.webp) | [Lámina 1](redisenio/despues-movil-1.webp) |
| Móvil · Grilla, GeoARG, Provinciale, DibujARG, Trivia, Angulito | [Lámina 2](redisenio/antes-movil-2.webp) | [Lámina 2](redisenio/despues-movil-2.webp) |
| Escritorio · portada y primer grupo | [Lámina 1](redisenio/antes-escritorio-1.webp) | [Lámina 1](redisenio/despues-escritorio-1.webp) |
| Escritorio · segundo grupo | [Lámina 2](redisenio/antes-escritorio-2.webp) | [Lámina 2](redisenio/despues-escritorio-2.webp) |

Las 52 capturas iniciales y las cuatro capturas adicionales del primer intento de Argentle conservan la resolución de origen. [Intento móvil anterior](redisenio/antes/movil/argentle-intento.webp) · [Intento móvil actual](redisenio/despues/movil/argentle-intento.webp). [Antes móvil](redisenio/antes/movil/) · [Después móvil](redisenio/despues/movil/) · [Antes escritorio](redisenio/antes/escritorio/) · [Después escritorio](redisenio/despues/escritorio/).

## Inspección por pantalla

La coordenada indica dónde comienza el primer control de la mecánica, medida en píxeles CSS desde la parte superior. Una cifra menor deja más espacio debajo para el resultado o el próximo paso. La altura del control por sí sola no mide la facilidad de uso.

| Pantalla y control | Móvil, antes → después | Escritorio, antes → después | Qué se observa en la partida |
|---|---:|---:|---|
| Catálogo · primera tarjeta | 388 → 268 | 464 → 381 | Se ven seis juegos completos en móvil y ocho en escritorio, con su nombre, mecánica e ilustración. |
| Argentle · respuesta | 716 → 508 | 724 → 367 | El contorno y los intentos comparten la pantalla en escritorio. En móvil la primera fila vacía termina a 666 px. Con un intento de CABA, se leen la jurisdicción, la distancia, el rumbo y el porcentaje en una fila que termina a 739 px. |
| Conexiones · primera ficha | 350 → 305 | 365 → 352 | Las 16 fichas y el botón de comprobar entran en móvil. El botón termina a 690 px, frente a 824 px antes. |
| Banderale · respuesta | 596 → 605 | 654 → 741 | La bandera y sus sectores revelados ganan espacio en escritorio. El campo sigue dentro de los 900 px de alto. |
| HistoriARG · primer botón de reordenar | 410 → 381 | 376 → 362 | La línea temporal tiene extremos y controles para cambiar el orden. Los seis hechos requieren desplazamiento en móvil. |
| CineARG · búsqueda | 578 → 530 | 633 → 649 | Los fotogramas separan los cuatro emojis y sitúan la pista por encima del campo de película. |
| LocalidARG · búsqueda | 474 → 480 | 469 → 554 | El mapa y la tarjeta de pistas ocupan más espacio antes de la respuesta en escritorio. |
| Grilla Argentina · primera casilla | 418 → 360 | 437 → 401 | Las cabeceras de fila y columna quedan alineadas con sus nueve cruces seleccionables. |
| GeoARG · primera categoría | 446 → 469 | 454 → 561 | El boleto muestra la silueta de la jurisdicción y la consigna antes de las nueve categorías. |
| Provinciale · respuesta | 513 → 491 | 521 → 516 | La pista ocupa una tarjeta separada del campo en que se ingresa la jurisdicción. |
| DibujARG · superficie de dibujo | 410 → 305 | 401 → 350 | La cuadrícula aparece antes y deja espacio para las herramientas de edición. |
| Trivia Argentina · primera opción | 519 → 424 | 477 → 473 | Pregunta y progreso se distinguen de las opciones. La primera respuesta sube 95 px en móvil. |
| Angulito · estimación | 688 → 628 | 750 → 355 | Arco, transportador y estimación comparten espacio en escritorio. En móvil el campo sube 60 px. |

No se observó desbordamiento horizontal ni fallos de JavaScript o de carga en las 26 pantallas del después. Las mediciones se conservan junto a cada captura. [Móvil](redisenio/despues/movil/metricas.json) · [Escritorio](redisenio/despues/escritorio/metricas.json).

## Contraste con las referencias

**Teuteuf.** En las portadas públicas, los emblemas ayudan a distinguir juegos sin leer toda la tarjeta. En su móvil una tarjeta grande concentra la atención. Cheche usa dos columnas y ahora muestra seis alternativas completas. La silueta, las fichas de colores y el transportador identifican en el catálogo objetos que vuelven a aparecer dentro de Argentle, Conexiones y Angulito. El nombre y la descripción siguen disponibles para elegir por texto. [Comparativa de portadas en móvil](referencias/diseno-produccion-movil.webp).

**YENDLE.** Su portada separa las opciones CABA y GBA de la acción Jugar. Dentro de la partida, los colores de los extremos reaparecen en el mapa y el marcador. En Cheche, el ejemplo más claro de esa relación es Argentle, donde el contorno de la tarjeta anticipa la acción de reconocer la jurisdicción. DibujARG y Angulito también usan directamente el objeto de juego en la pantalla inicial. La misma cabecera permite regresar desde los doce juegos. Se validó el destino público de YENDLE en el catálogo. [Producción en escritorio](referencias/diseno-produccion-escritorio.webp) · [Relevamiento de referencias](diseno.md).

## Correcciones comprobadas y alcance

- En el catálogo, la flecha de salida y el símbolo de marca dependían de glifos que podían aparecer como rectángulos. La revisión final usa SVG. La prueba del catálogo comprueba la carga de 13 imágenes con ancho intrínseco y fuentes distintas.
- La marca de Angulito y DibujARG tenía un nombre accesible que discrepaba del texto visible. La revisión final pasó la misma regla de axe que había detectado el problema.
- Diez juegos excedían los 360 px cuando se duplicaba el tamaño de letra raíz. Tras permitir el salto de línea de títulos y controles, Playwright volvió a medir exactamente 360 px de contenido en las 13 pantallas a 200 %. El catálogo cuenta con una regresión automática para esta prueba de texto ampliado.
- **27/27 pruebas unitarias con Node** y **74/74 casos Playwright en Chromium**, 37 por tamaño. Cada grupo de 37 incluye 8 casos de Argentle/Conexiones, 7 de Banderale/HistoriARG, 6 de CineARG/LocalidARG, 6 de juegos geográficos, 5 de juegos visuales, 3 de Trivia, 1 de catálogo y 1 de accesibilidad. Se ejercitaron partidas, teclado, tacto emulado, resultados, guardados, práctica y navegación según la mecánica. [Pruebas ejecutables](../../tests/).
- **28 inspecciones de axe-core 4.14.1 sin infracciones detectadas** en las reglas automáticas WCAG 2 y 2.1 A/AA seleccionadas. Se inspeccionaron las doce entradas y la portada clara y oscura en cada tamaño. La auditoría visual corresponde a Chromium con tacto emulado. No se ensayaron Safari/iOS físicos, lectores de pantalla ni sesiones con participantes.
- El informe incluye 52 capturas iniciales y cuatro del primer intento de Argentle. Las pruebas funcionales ejercitan también interacciones posteriores. En móvil, confirmar la secuencia completa al pie de HistoriARG requiere desplazamiento.

Para reproducir las capturas, extraer la revisión anterior en un directorio independiente y correr `python tests/redesign_capture.py RUTA_ANTERIOR docs/qa/redisenio/antes` y `python tests/redesign_capture.py . docs/qa/redisenio/despues`. El script usa Playwright, Pillow y Chromium. Se puede indicar el ejecutable en `CHROMIUM_PATH`. [Comandos de las pruebas funcionales](catalogo.md).
