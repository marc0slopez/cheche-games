# Cheche Games

Juegos diarios argentinos y una trivia semanal. El portal y sus doce juegos propios se sirven como archivos estáticos. Las partidas se guardan en el navegador. La tarjeta de YENDLE abre el juego de rutas original, con CABA y GBA.

## Jugar en desarrollo

Ejecutar `python -m http.server 8000` en la raíz del repositorio y abrir <http://localhost:8000/>. Cada juego tiene una entrada propia en `games/`. Las direcciones anteriores con `?g=` redirigen al juego correspondiente.

## Revisión de producto y pruebas

- [Argentle y Conexiones, criterios y revisión editorial](docs/auditoria-ux.md)
- [Especificaciones individuales del catálogo](docs/especificaciones-catalogo.md)
- [Pruebas de Argentle y Conexiones](docs/qa/acceptance.md)
- [Comparación de diseño con YENDLE y Teuteuf](docs/qa/diseno.md)
- [Comparación visual antes y después](docs/qa/redisenio-visual.md)
- [Pruebas del catálogo y capturas](docs/qa/catalogo.md)
- [Regresión de YENDLE, CABA y GBA](docs/qa/yendle.md)
- [Verificación cartográfica](docs/qa/cartografia.md)

Para ejecutar los motores y las comprobaciones de datos, usar `node --test tests/*.mjs`. Las suites de navegador utilizan Python, Playwright y Chromium. Los informes detallan tamaños, comandos y limitaciones.

[Sitio público](https://marc0slopez.github.io/cheche-games/) · [YENDLE de Marcos](https://marc0slopez.github.io/YENDLE/web/)
