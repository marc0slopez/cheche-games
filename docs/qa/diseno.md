# Auditoría visual de producción · 2 de diciembre de 2026

Playwright abrió las portadas públicas de Cheche Games, YENDLE y Teuteuf, además de Argentle, Conexiones y GeoConnections en Chromium. Se usaron ventanas de 1366 × 900 y 360 × 800 con tacto emulado. Las coordenadas siguientes expresan píxeles CSS desde el borde superior de la ventana, sin desplazamiento. Son una línea base anterior al rediseño.

| Pantalla | Observación | Criterio para revisar el rediseño |
|---|---|---|
| Portada de Cheche | La primera tarjeta empieza a 464 px en escritorio y a 388 px en móvil. «Un desafío. Todos los días.» domina la primera pantalla. Con 360 px la segunda fila empieza en 672 px. | A 360 × 800 se leen nombre y mecánica de al menos cuatro juegos en la primera pantalla. En escritorio entran dos filas completas. La cabecera explica qué se puede jugar y deja el protagonismo al catálogo. |
| Identidad de los juegos | Cheche dedica una franja pastel a cada ícono de 56 px. La brújula de Argentle podría identificar varios juegos. En Teuteuf los emblemas individualizan títulos; en YENDLE el título, las imágenes argentinas y el botón de ruta forman una escena reconocible. | Cada portada usa algo que aparece en su propia partida. Argentle muestra un contorno; Conexiones, fichas formando un grupo; HistoriARG, hechos colocados en el tiempo. Los nombres y verbos breves permiten elegir aun sin interpretar el color. |
| Argentle | El contorno comienza a 424 px en móvil y el campo de respuesta a 716 px. Las acciones de ayuda y el resumen desplegable ocupan dos renglones antes de la silueta. El primer intento entra justo sobre el borde inferior. | Sin desplazarse se ven silueta, campo, botón y primera devolución a 360 × 800. Una sola entrada a la ayuda. En escritorio el espacio disponible puede alojar el historial al lado del contorno. |
| Conexiones | La primera ficha aparece en 350 px en móvil y 365 px en escritorio. En GeoConnections aparece en 52 y 68 px respectivamente. Las acciones de Cheche quedan parcialmente cortadas en el primer alto móvil. GeoConnections mostró indicadores de carga en varias fichas; la comparación se limita a su disposición. | Título, contador, 16 fichas y comprobación entran juntos a 360 × 800. Deben leerse nombres largos con tamaño real de móvil. La selección tiene forma o borde, además del color. El botón de confirmar se distingue de mezclar y quitar. |
| YENDLE y navegación | YENDLE muestra dos ámbitos y una acción principal identificable. A 360 px, ambos selectores miden 58 px de alto y «Jugar» empieza a 631 px. Al entrar en la ruta Boedo–Villa Ortúzar, el mapa ocupa la parte superior y los extremos rosa y celeste reaparecen en el marcador bajo el mapa. Esta repetición vincula la acción con el territorio. | Mantener la navegación existente y el crédito. En juegos de Cheche, encabezado, regreso al catálogo, estado de modo y foco se reconocen en el mismo lugar en ambas dimensiones. La información diaria y la práctica no compiten con la acción principal. |

**Verificación de la propuesta.** Comparar capturas antes/después a ambas anchuras. Revisar por teclado y tacto el catálogo, inicio, error y cierre, con zoom de texto y nombres largos. Medir el desbordamiento horizontal y la posición de los controles, además de inspeccionar capturas. En el relevamiento inicial ninguna de las seis páginas tuvo desbordamiento horizontal en las dos ventanas. Los criterios son verificables en la rama candidata antes de publicar.

**Escritorio**, de izquierda a derecha, Cheche, YENDLE y Teuteuf.

![Comparación de tres portadas públicas en escritorio](referencias/diseno-produccion-escritorio.webp)

**Móvil**, arriba Cheche, YENDLE y Teuteuf. Abajo Argentle, Conexiones y GeoConnections.

![Portadas y tableros públicos en móvil](referencias/diseno-produccion-movil.webp)

[Cheche Games](https://marc0slopez.github.io/cheche-games/) · [YENDLE](https://marc0slopez.github.io/YENDLE/web/) · [Teuteuf](https://teuteuf.fr/) · [GeoConnections](https://geoconnections.net/)
