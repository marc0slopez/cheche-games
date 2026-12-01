# Angulito

Un ciclo de 359 días recorre una vez cada ángulo entero entre 1° y 359°. La orientación del primer rayo también cambia. La región sombreada representa el ángulo medido en sentido antihorario desde el primer rayo; la descripción textual indica direcciones agrupadas en ocho rumbos y clase de ángulo. No se revela el valor hasta terminar la partida.

Se admiten estimaciones enteras de 0° a 359°. Un intento válido y nuevo ocupa uno de los cuatro turnos. El objetivo es acertar el grado exacto. Cada error indica si hay que subir o bajar, y al cerrar se muestra la menor diferencia absoluta. Una victoria vale de cuatro a un punto según el intento. La práctica usa un desafío diferente al diario y conserva la partida diaria.

El motor y la interfaz se prueban con `node --test tests/visual.test.mjs` y `python tests/browser_visual.py`. Las [especificaciones](../../docs/especificaciones-catalogo.md) registran la comparación con Angle.
