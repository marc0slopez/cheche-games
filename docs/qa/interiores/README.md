# Interiores ilustrados y YENDLE local

Se jugaron los dos mapas desde la tarjeta de YENDLE en el catálogo de Cheche y se volvió al catálogo desde la partida. Las imágenes y las peticiones de los juegos se sirvieron desde la misma copia del sitio, montada bajo un subdirectorio como en GitHub Pages. La referencia para las rutas originales y los datos es la [auditoría de paridad](../yendle-paridad.md).

| Evidencia visual | Escritorio · 1366 × 900 | Móvil táctil emulado · 360 × 800 |
|---|---|---|
| Los trece juegos | [Lámina](juegos-desktop.webp) | [Lámina](juegos-mobile.webp) |
| YENDLE, elección de mapa, pista y victoria en CABA/GBA | [Lámina](yendle-desktop.webp) | [Lámina](yendle-mobile.webp) |
| Capturas en la resolución de prueba | [17 imágenes](desktop/) | [17 imágenes](mobile/) |

## Qué se comprobó

- **YENDLE.** La entrada comienza con los dos mapas y el botón Jugar. La ayuda de portada se abre y cierra manualmente. El tutorial está disponible al entrar en una ruta. El mapa tiene 48 polígonos jugables en CABA y 34 en GBA. El arte cambia con el mapa y se reutiliza al jugar.
- **Aciertos y errores.** La prueba comprueba ambos extremos del recorrido diario, un lugar desconocido, un extremo ya revelado, un acierto duplicado y una victoria al ingresar los intermedios en orden inverso. Texto y silueta comparten tres pistas. Pedir dos veces la misma silueta conserva el presupuesto restante.
- **Persistencia y compartir.** Se recargaron partidas en curso, ganadas y abandonadas. Se conservaron los intentos y las pistas gastadas. El mensaje compartido descubre los extremos y conserva en el enlace el mapa y el modo diario. Un visitante nuevo abrió ese enlace y recibió los mismos extremos el mismo día. Los nombres de los intermedios quedaron fuera del texto copiado.
- **Arte en partida.** Se verificaron doce WebP diferentes en las cabeceras, decodificados con dimensiones positivas, visibles en la primera pantalla y servidos por el sitio. Playwright también comprobó su uso como fondo de la superficie de cada juego y en los márgenes del escritorio. En Provinciale se comprobó la primera pista, antes de revelar la provincia.
- **Regresiones detectadas.** El enlace compartido perdía el mapa y la barra de herramientas móvil cubría el campo de respuesta. Tras las correcciones, el enlace abrió el mapa esperado en una sesión limpia y el centro del campo recibió el toque en CABA y GBA sin desplazar la página. El cambio de día tampoco revela la nueva solución diaria desde una práctica guardada de CineARG o LocalidARG.

## Ejecución

**35/35 pruebas Node y 86/86 casos Playwright en la integración**, además de cuatro partidas ganadas contra la revisión original de YENDLE. Los 34 análisis de axe en las pantallas iniciales, el diálogo y la partida devolvieron cero infracciones para las reglas seleccionadas.

Se usaron Chromium 158.0.8127.0, Playwright 1.62.0, Pillow y axe-core 4.14.1. En cada tamaño se ejecutaron 43 casos Playwright. En la restauración de victorias y rendiciones se verificó que el estado final reemplazara el mensaje de carga. La prueba de accesibilidad incluyó la portada en los dos temas, los trece juegos, el diálogo de ayuda de YENDLE y su pantalla de partida. Alcance de axe: reglas automáticas WCAG 2 A/AA y 2.1 A/AA. El control de letra al 200 % corresponde a las entradas móviles. No se ensayaron lectores de pantalla, Safari en iPhone físico ni el teclado virtual de un teléfono.

Desde la raíz del repositorio, con Playwright y Chromium instalados:

```sh
node --test tests/*.test.mjs games/yendle/tests/*.test.mjs

npm install --prefix /tmp/cheche-a11y --no-save axe-core@4.14.1
export AXE_BUNDLE=/tmp/cheche-a11y/node_modules/axe-core/axe.min.js
export QA_INTERIORES=docs/qa/interiores
for QA_VIEWPORT in desktop mobile; do
  export QA_VIEWPORT
  for suite in browser browser_flag_history browser_cine_localidad browser_geografia \
      browser_visual browser_weekly browser_practice_rollover browser_yendle \
      browser_interiores catalogue_browser accessibility_browser; do
    python "tests/$suite.py" || exit 1
  done
done
```

Se puede indicar el ejecutable de Chromium con `CHROMIUM_PATH`. Los contextos de prueba usan es-AR, zona America/Argentina/Buenos_Aires y una edición fija del 1/12/2026. Las capturas conservan la ventana del navegador. En YENDLE se encuadra el estado de pista o la acción Compartir al ganar. Para los otros doce juegos se conservó la primera pantalla.
