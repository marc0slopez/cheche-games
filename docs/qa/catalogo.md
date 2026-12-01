# Pruebas del catálogo argentino

La primera entrega tiene su propio [informe de Argentle y Conexiones](acceptance.md). Esta auditoría compara el resto del catálogo con las [especificaciones individuales](../especificaciones-catalogo.md).

## Resultado de la entrega

**Pasaron 27 pruebas Node y 74 ejecuciones Playwright del catálogo** (37 por tamaño). El YENDLE original pasó cuatro recorridos adicionales (CABA y GBA, móvil y escritorio). Las 70 imágenes se distribuyen en 64 capturas de Cheche, cuatro de YENDLE y dos comparativas de referencias. Cubren el catálogo, estados de progreso, feedback y cierres de partida. La suite de accesibilidad evaluó 14 pantallas iniciales por tamaño, incluida la portada clara y oscura. No encontró infracciones en las reglas automatizadas ejecutadas.

| Suite Playwright | Casos en cada tamaño |
|---|---:|
| Argentle y Conexiones | 8 |
| Banderale, HistoriARG y extras de Argentle | 7 |
| Grilla Argentina, GeoARG y Provinciale | 6 |
| CineARG y LocalidARG | 6 |
| Angulito y DibujARG | 5 |
| Trivia Argentina | 3 |
| Integración de las tarjetas y las rutas anteriores | 1 |
| Escaneo de accesibilidad del catálogo | 1 |

Se probaron las 13 tarjetas del catálogo, los 12 enlaces locales canónicos y sus 12 marcadores anteriores. El destino de YENDLE conserva la URL pública original. [Portada de escritorio](evidence/portal-desktop-catalogo.png) · [Portada móvil](evidence/portal-mobile-catalogo.png)

**Reproducción de las partidas.** Ejecutar `node --test tests/*.mjs` y luego, desde la raíz, usar el entorno Python de la [primera auditoría](acceptance.md#reproducir). El escaneo de accesibilidad y la prueba de YENDLE tienen instrucciones separadas más abajo.

```sh
for size in desktop mobile; do
  for suite in browser browser_flag_history browser_geografia browser_cine_localidad browser_visual browser_weekly catalogue_browser; do
    QA_VIEWPORT="$size" python "tests/$suite.py" || exit 1
  done
done
```

## Auditoría de los prototipos

En el sitio inicial, las diez tarjetas pendientes llevaban a un mismo controlador. Se abrió cada juego a 1366 × 900 y a 360 × 800. Banderale mostraba una frase sin bandera, GeoARG se limitaba a elegir una región y DibujARG terminaba sin controles cuando no respondía el servicio de cartografía externo. Este recorrido de carga sirvió de base para probar las nuevas partidas completas.

## Banderale e HistoriARG

| Puerta | Evidencia de la reejecución independiente |
|---|---|
| Banderas locales | Se cargaron las 24 imágenes en 24 diarios consecutivos y en ambos tamaños. Se midieron posición y tamaño de la máscara frente a la caja de imagen, con tolerancia de dos píxeles. Cada primer panel contiene al menos dos colores cuantizados con presencia visible. |
| Revelado progresivo | Por cada error válido se destapa un sector y se agrega la orientación a la lista. Inválidos y repetidos no gastan intentos. Se jugaron victoria, derrota en seis, recarga, práctica y portapapeles sin respuestas. |
| Orden histórico | Se jugaron seis acontecimientos con flechas de teclado y toque. El orden se conserva tras recargar. Una solución ascendente da 6/6 y el orden inverso da 0/6. Cada tarjeta final muestra el año y una fuente. Se verificaron el puesto elegido, bloqueo tras la confirmación y la independencia de la práctica. |
| Comparación y corrección | En cuatro jurisdicciones el primer fragmento era de un solo color. Se seleccionó un primer sector informativo por bandera. En escritorio la máscara podía desbordar la imagen unos 14 px. Se ajustó el contenedor y se repitió la medición de sus cuatro lados para todas las imágenes. |

| Estado | Escritorio | Móvil |
|---|---|---|
| Banderale con pista | [Captura](evidence/banderale-desktop-pista.png) | [Captura](evidence/banderale-mobile-pista.png) |
| Banderale ganado | [Captura](evidence/banderale-desktop-victoria.png) | [Captura](evidence/banderale-mobile-victoria.png) |
| HistoriARG en juego | [Captura](evidence/historiarg-desktop-orden.png) | [Captura](evidence/historiarg-mobile-orden.png) |
| HistoriARG resuelto | [Captura](evidence/historiarg-desktop-victoria.png) | [Captura](evidence/historiarg-mobile-victoria.png) |

Pruebas de esta pareja: `node --test tests/flags-timeline.test.mjs`, `QA_VIEWPORT=desktop python tests/browser_flag_history.py` y `QA_VIEWPORT=mobile python tests/browser_flag_history.py`. Los seis casos de navegador pasaron en ambos tamaños. Las partidas probaron el portapapeles de Chromium. El diálogo nativo de compartir y un lector de pantalla físico quedan fuera de esta prueba.

## Rondas de bandera y límites de Argentle

Se resolvieron ambos extras para CABA (una sola vecina, Buenos Aires) y Tierra del Fuego (ninguna jurisdicción argentina con tramo limítrofe compartido). Las cuatro imágenes se cargaron con descripción textual, las respuestas persistieron tras recargar y el resultado principal se conservó. Esta cobertura eleva a siete los casos de `browser_flag_history.py` por tamaño. [Captura de escritorio](evidence/argentle-desktop-extras.png) · [Captura móvil](evidence/argentle-mobile-extras.png)

## Angulito y DibujARG

Los cinco casos de `tests/browser_visual.py` por tamaño verifican victoria, derrota, recarga y práctica. En Angulito se probaron un valor fuera de rango, una estimación repetida y el cierre al cuarto error. DibujARG se jugó con ratón, con eventos táctiles de Chromium y con el teclado. Un toque sin trazo no habilitó el puntaje; un contorno de 181 puntos se pudo deshacer sin que el gesto desplazara la página. Se contrastaron la superposición de una silueta correcta y el resultado de una figura distinta. En Node, la geometría controla proporción, islas, huecos, traslado y escala.

| Juego y estado | Escritorio | Móvil |
|---|---|---|
| Angulito, acierto | [Captura](evidence/angulito-desktop-victoria.png) | [Captura](evidence/angulito-mobile-victoria.png) |
| Angulito, cuatro errores | [Captura](evidence/angulito-desktop-derrota.png) | [Captura](evidence/angulito-mobile-derrota.png) |
| DibujARG, trazo | [Captura](evidence/dibujarg-desktop-trazo.png) | [Captura](evidence/dibujarg-mobile-trazo.png) |
| DibujARG, superposición | [Captura](evidence/dibujarg-desktop-superposicion.png) | [Captura](evidence/dibujarg-mobile-superposicion.png) |

## Grilla Argentina, GeoARG y Provinciale

Los motores de geografía se contrastaron con cifras totales del INDEC y las reglas específicas de cada partida. Se validó la existencia de nueve respuestas distintas para 365 ediciones de Grilla. El juego acepta respuestas alternativas, informa qué criterio falla y permite liberar la casilla. GeoARG utiliza nueve magnitudes distintas, incluidas viviendas, población y valores de referencia geográficos; se reemplazaron las categorías que duplicaban una misma magnitud en sentidos opuestos. En la edición del 1 de diciembre, dos asignaciones completas dieron 29 puntos (mínimo) y 138. En Provinciale se verificaron el cierre 3/3 y el 0/3 y el tratamiento de CABA como capital federal. Los seis casos por tamaño están en `tests/browser_geografia.py`.

| Juego y estado | Escritorio | Móvil |
|---|---|---|
| Grilla, solución | [Captura](evidence/grilla-desktop-victoria.png) | [Captura](evidence/grilla-mobile-victoria.png) |
| Grilla, intentos agotados | [Captura](evidence/grilla-desktop-derrota.png) | [Captura](evidence/grilla-mobile-derrota.png) |
| GeoARG, asignación | [Captura](evidence/geoarg-desktop-asignacion.png) | [Captura](evidence/geoarg-mobile-asignacion.png) |
| GeoARG, mínimo | [Captura](evidence/geoarg-desktop-optimo.png) | [Captura](evidence/geoarg-mobile-optimo.png) |
| Provinciale, acierto | [Captura](evidence/provinciale-desktop-victoria.png) | [Captura](evidence/provinciale-mobile-victoria.png) |
| Provinciale, derrota | [Captura](evidence/provinciale-desktop-derrota.png) | [Captura](evidence/provinciale-mobile-derrota.png) |

## YENDLE

Los dos paquetes del repositorio original se probaron por separado. Las cuatro sesiones completaron la ruta diaria y pidieron una pista. Se conservaron los resultados y las dos rutas exactas en el [informe de YENDLE](yendle.md).

## CineARG y LocalidARG

Los seis casos de `tests/browser_cine_localidad.py` se ejecutaron en ambos tamaños. Las veinte películas cargaron sus cuatro pictogramas y sus descripciones; se jugaron las dos pistas opcionales y los tres intentos. LocalidARG utiliza cien localidades. La prueba verifica la pista añadida después de cada uno de los primeros dos errores, el cierre en el sexto, el rechazo de entradas inválidas o duplicadas y la victoria. Se corrigieron pistas que incluían literalmente la respuesta en capitales homónimas y en tres descripciones de lugares. Se comprobaron los 100 textos de referencia y se jugaron dos errores en cada una de las 11 capitales homónimas y CABA para verificar la pista mostrada. Ambos juegos restituyen el historial y las pistas al recargar, preservan el diario después de ganar en práctica y comparten el resultado sin incluir el nombre correcto.

| Juego y estado | Escritorio | Móvil |
|---|---|---|
| CineARG, pistas | [Captura](evidence/cinearg-desktop-pistas.png) | [Captura](evidence/cinearg-mobile-pistas.png) |
| CineARG, partida cerrada | [Captura](evidence/cinearg-desktop-victoria.png) | [Captura](evidence/cinearg-mobile-victoria.png) |
| LocalidARG, pistas | [Captura](evidence/localidarg-desktop-pistas.png) | [Captura](evidence/localidarg-mobile-pistas.png) |
| LocalidARG, partida cerrada | [Captura](evidence/localidarg-desktop-derrota.png) | [Captura](evidence/localidarg-mobile-derrota.png) |

## Trivia Argentina

Se jugaron dos ediciones completas de prueba con puntajes extremos, 30/30 y 0/30, en cada tamaño de pantalla. Ante cada respuesta se verificaron explicación y referencia; la elección queda bloqueada hasta avanzar. Una recarga restituye ese punto de la partida. Se observa el cambio a una edición nueva el jueves a medianoche de Buenos Aires con la pestaña abierta. Los 75 ítems del banco cubren seis categorías; cada edición tiene cinco preguntas por categoría. Se corrigieron 15 referencias geográficas que en la primera prueba resolvían a una URL indefinida.

| Estado | Escritorio | Móvil |
|---|---|---|
| Respuesta y explicación | [Captura](evidence/trivia-desktop-explicacion.png) | [Captura](evidence/trivia-mobile-explicacion.png) |
| Puntaje perfecto | [Captura](evidence/trivia-desktop-perfecta.png) | [Captura](evidence/trivia-mobile-perfecta.png) |
| Cero aciertos | [Captura](evidence/trivia-desktop-sin-aciertos.png) | [Captura](evidence/trivia-mobile-sin-aciertos.png) |

## Accesibilidad automática y entorno

Se ejecutó axe-core 4.14.1 sobre el contenido renderizado de cada pantalla inicial. La portada se inspeccionó en sus dos temas. Se corrigieron contrastes insuficientes en los enlaces de tarjetas, los textos pequeños del portal y el encabezado de Conexiones. Los controles incluyen las reglas automatizables WCAG 2 A, 2 AA, 2.1 A y 2.1 AA, y se ejecutan con Chromium 158.0.8127.0 y Playwright 1.62.0. La conformidad integral, Safari, Firefox y lectores de pantalla físicos requieren pruebas específicas.

Tras instalar la dependencia de pruebas en un directorio temporal, el siguiente comando permite repetir la comprobación sin incorporar JavaScript de terceros al sitio. Los detalles para instalar Python Playwright y escoger un Chromium existente figuran en la [guía de reproducción](acceptance.md#reproducir).

```sh
npm install --prefix /tmp/cheche-a11y --no-save axe-core@4.14.1
for size in desktop mobile; do
  QA_VIEWPORT="$size" AXE_BUNDLE=/tmp/cheche-a11y/node_modules/axe-core/axe.min.js python tests/accessibility_browser.py
done
```
