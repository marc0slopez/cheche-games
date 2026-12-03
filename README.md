# Cheche Games

Juegos diarios argentinos y una trivia semanal. Los trece juegos se abren dentro de Cheche Games. YENDLE permite unir barrios de CABA y partidos del GBA usando los mapas y grafos del juego de Marcos. El portal sirve los juegos como archivos estáticos.

## Jugar en desarrollo

Ejecutar `python -m http.server 8000` en la raíz del repositorio y abrir <http://localhost:8000/>. Cada juego tiene una entrada propia en `games/`. Las direcciones anteriores con `?g=` redirigen al juego correspondiente.

## Revisión de producto y pruebas

- [Interiores ilustrados y pruebas de los trece juegos](docs/qa/interiores/README.md)
- [Paridad de las rutas de YENDLE con el original](docs/qa/yendle-paridad.md)
- [Argentle y Conexiones, criterios y revisión editorial](docs/auditoria-ux.md)
- [Especificaciones individuales del catálogo](docs/especificaciones-catalogo.md)
- [Pruebas de Argentle y Conexiones](docs/qa/acceptance.md)
- [Comparación de diseño con YENDLE y Teuteuf](docs/qa/diseno.md)
- [Comparación visual antes y después](docs/qa/redisenio-visual.md)
- [Pruebas del catálogo y capturas](docs/qa/catalogo.md)
- [Regresión de YENDLE, CABA y GBA](docs/qa/yendle.md)
- [Verificación cartográfica](docs/qa/cartografia.md)

Para ejecutar los motores y las comprobaciones de datos, usar `node --test tests/*.mjs`. Las suites de navegador utilizan Python, Playwright y Chromium. Los informes detallan tamaños, comandos y limitaciones.

[Sitio público](https://marc0slopez.github.io/cheche-games/) · [Jugar a YENDLE](https://marc0slopez.github.io/cheche-games/games/yendle/) · [Sitio original de Marcos](https://marc0slopez.github.io/YENDLE/web/)
