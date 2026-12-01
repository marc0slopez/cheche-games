# Regresión de YENDLE

El portal enlaza al YENDLE original de Marcos. Probamos su interfaz sobre una copia independiente de la revisión [ff7bf53](https://github.com/marc0slopez/YENDLE/tree/ff7bf532d189e108a1d62f2de00015c854b8dd27) con el reloj del navegador fijado al 1 de diciembre de 2026. También pasaron las dos suites originales (`game.test.mjs` y `functional.test.mjs`). El test del catálogo verifica por separado el destino público del enlace.

En las cuatro sesiones, Chromium abrió la portada, cerró la ayuda, eligió el pack, cargó los polígonos del mapa, mostró una pista y aceptó cada barrio o partido intermedio al ingresarlo en el formulario. El cierre mostró «Ruta diaria completada». El recorrido esperado se obtuvo del motor original con la misma semilla. Este ensayo comprueba la integración entre el motor y su interfaz. Una auditoría catastral de todas las adyacencias excede esa comprobación.

| Pack | Ruta completada | Capturas |
|---|---|---|
| CABA | Palermo → Chacarita → Paternal → Villa del Parque → Monte Castro → Villa Luro | [Escritorio](yendle/yendle-caba-barrios-1366.png) · [Móvil](yendle/yendle-caba-barrios-360.png) |
| GBA | Florencio Varela → Almirante Brown → Lomas de Zamora → La Matanza → Merlo | [Escritorio](yendle/yendle-gba-partidos-1366.png) · [Móvil](yendle/yendle-gba-partidos-360.png) |

Desde la raíz de Cheche Games, con Python Playwright y su Chromium instalados:

```sh
git clone https://github.com/marc0slopez/YENDLE.git /tmp/cheche-yendle
git -C /tmp/cheche-yendle checkout --detach ff7bf532d189e108a1d62f2de00015c854b8dd27
npm --prefix /tmp/cheche-yendle test
YENDLE_ROOT=/tmp/cheche-yendle python tests/yendle_integration.py
```

Las capturas se regeneran definiendo `QA_SCREENSHOTS=docs/qa/yendle`. Para usar un Chromium local, definir también `CHROMIUM_PATH`.
