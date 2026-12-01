# DibujARG

Se juega con las 24 jurisdicciones de [la cartografía local de Argentle](../argentle/CARTOGRAPHY.md). Se puede arrastrar un perímetro con el mouse o el dedo, o colocar vértices con el teclado. Cada trazo se cierra al levantar el puntero o pulsar Enter. Los trazos adicionales sirven para islas o huecos. El diario conserva los trazos cerrados y el resultado al recargar.

## Cómo se calcula la coincidencia

1. Se obtiene el rectángulo que contiene todos los anillos de cada figura.
2. Se centra cada rectángulo en una cuadrícula de 100 por 100. Su lado más largo ocupa 100 unidades y el otro conserva la proporción original.
3. Se rellena cada máscara mediante la regla par-impar evaluada en los centros de las celdas. Se cuentan las celdas que pertenecen a ambas máscaras y las que pertenecen a cualquiera de las dos.
4. El porcentaje es la intersección dividida por la unión, multiplicada por cien y redondeada al entero más cercano.

El puntaje es independiente del tamaño y de la posición del dibujo, y sí depende de la orientación. Dos anillos superpuestos se interpretan según la misma regla par-impar que usa el SVG. Se rechazan trazos sin superficie apreciable. El umbral del 60 % es una decisión de juego. La cuadrícula finita limita el detalle que puede reflejar el puntaje, especialmente en costas e islas pequeñas.

La suite de motor prueba las 24 siluetas, traslación, cambio de tamaño, orientación, huecos, trazos degenerados y estados dañados. Playwright completa pruebas con mouse, eventos táctiles de Chromium y teclado.

```sh
node --test tests/visual.test.mjs
QA_VIEWPORT=desktop python tests/browser_visual.py
QA_VIEWPORT=mobile python tests/browser_visual.py
```
