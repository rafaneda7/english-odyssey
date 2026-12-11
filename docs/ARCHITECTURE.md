# Arquitectura

Aplicación estática en HTML, CSS y módulos JavaScript ES. El servidor entrega la carpeta `dist/` tal cual. Las rutas por fragmento permiten abrir una lección o volver de la aventura sin reconfigurar el servidor. El manifiesto de alojamiento declara exclusivamente el directorio de distribución.

| Componente | Responsabilidad |
| --- | --- |
| `main.js`, `common.js` | Rutas, navegación, perfil, inicio, atlas, progreso, diálogos accesibles y controles compartidos. |
| `curriculum.js`, `curriculum-pre-a1.mjs` | Niveles, lecciones y exámenes. Se conservan las tres primeras lecciones y su orden de vocabulario. |
| `academy.js`, `labs.js`, `transfer.js` | Práctica guiada, calificación, tarjetas, escucha, escritura, entrenamiento oral y actividades adicionales. |
| `world.js` | Mapa, grafo de caminos, desplazamiento y orientación por fotograma, interacción, cuatro misiones, duelo y recompensas. |
| `expeditions.js` | Encargos regionales del atlas y sus sellos. |
| `store.js` | Persistencia local, importación/exportación, validación, repaso, resultados y cálculo de XP. |
| `sound.js`, `audio/index.json` | Selección de una voz por variante y clave normalizada, parámetro de velocidad, cancelación y alternativa del dispositivo. |
| `art/`, `audio/` | Recursos del juego ya preparados para el navegador. |

El contrato de una actividad consta de `kind`, `prompt`, `answers`, `hint` y `why`; una actividad de escucha incluye `audio` y las preguntas de elección incluyen `options`. En el guardado, las fichas usan el ID de la lección seguido de `@` y su índice. Los identificadores y el orden de las palabras son parte de la compatibilidad pública del juego.

Las recompensas del capítulo y la XP histórica se derivan de las misiones, lecciones y evaluaciones superadas. Una segunda visita al campanario conserva el resultado. La autoevaluación de una producción oral o escrita se distingue del porcentaje de respuestas calificadas.


## R2 — Unified Learning Engine

The existing routes, content, assessors and store remain authoritative. The common layer in `dist/learning/` adds activity-registry (lazy references), assessment-engine (legacy/rich adapters), learning-records (canonical reads and additive v1 evidence), mastery-model, review-scheduler, adaptive-engine and learning-analytics. No second database or content copy. Legacy aggregate and positional records remain intact. Mi progreso invokes analytics on demand; the original practice library uses shared retrieval policy and all existing routes remain freely accessible. See [R2_LEARNING_ENGINE.md](R2_LEARNING_ENGINE.md) for contracts, decisions, risks and tests.
