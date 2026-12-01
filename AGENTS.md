# Cheche Games — instrucciones permanentes para Codex

## Objetivo
Construir una plataforma argentina de juegos diarios de calidad comparable a Teuteuf. YENDLE es el estándar mínimo. No confundir prototipos con juegos terminados.

## Orquestación obligatoria
Cuando el entorno permita subagentes, el coordinador debe lanzar tres subagentes con contextos independientes:
1. Investigación y UX/UI: inspeccionar las referencias reales en navegador (escritorio y móvil), documentar reglas, controles, estados, feedback, accesibilidad, contenido y diferencias con Cheche.
2. Implementación: trabajar a partir de la especificación, con motor, UI, datos y tests separados. No editar archivos simultáneamente con otro agente sin coordinación.
3. QA: preparar criterios en paralelo con investigación, luego ejecutar pruebas independientes sobre la implementación. Comparar con la especificación y devolver defectos al desarrollador. Repetir hasta superar los controles.
El coordinador integra resultados y verifica el diff. Si no hay subagentes, declararlo expresamente; no simularlos.

## Referencias
- https://teuteuf.fr/
- https://travle.earth/
- https://worldle.teuteuf.fr/
- https://geoconnections.net/
- https://www.flagle.io/
- https://historicale.com/
- https://boludle.sotlucas.dev/
- https://www.boludle.com/
- YENDLE: https://github.com/marc0slopez/YENDLE
Verificar reglas actuales, no asumir que las versiones anteriores son correctas. No copiar código, marcas, bancos ni imágenes sin permiso/licencia. Registrar fuente y licencia de datos.

## Plan
Primero auditar y consolidar Argentle y Conexiones existentes. Después Banderale, HistoriARG, CineARG, LocalidARG, Grilla Argentina, GeoARG, Provinciale, DibujARG, Trivia y Angulito. Trabajar en paralelo solo en módulos independientes. Preservar el repositorio YENDLE original. No usar polígonos de departamentos desconocidos como desafío general. Priorizar contenido argentino reconocible, variedad editorial y pistas útiles.

## Puertas de calidad por juego
- Especificación con evidencia de investigación y decisiones de adaptación.
- Recursos locales versionados; sin dependencia externa innecesaria.
- Pruebas unitarias y de datos ejecutadas; validación editorial y de ambigüedades.
- Playwright u otro navegador real: escritorio y móvil, carga sin errores de consola, partida ganada/perdida, entradas inválidas, recarga y persistencia, práctica, navegación, teclado y compartir.
- Capturas de estados clave y comparación contra referencia; registrar comandos, resultados, defectos y correcciones en docs/qa/.
- No declarar aprobado si una prueba no se pudo ejecutar. No usar al usuario como sustituto de QA.
- Trabajar en ramas y abrir PR con resultados y limitaciones. No fusionar ni desplegar cambios no validados; solicitar revisión antes de merge a main. No publicar secretos.

## Primera misión
Inspeccionar código, documentación y web pública actual. Ejecutar pruebas existentes. Configurar suite reproducible de navegador si falta. Verificar las 24 siluetas de Argentle y partidas de Conexiones, corregir fallos, ampliar datos cuando estén revisados. Entregar PR con evidencia. Solo entonces iniciar rediseños siguientes. No limitarse a producir un plan.
