# R4.6 · Uso móvil, accesibilidad y espera del plan

R4.6 parte de la decisión PM-R4.5 del [PR #1](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7637394939). El control histórico es la distribución de `d8fc5bb443523ddcc00183cf8516213720428273`, manifest `d6076689198f89a7740957cf9002d1c0c034e00143b901445ec4b97fbbaca0b9`. El comentario de congelación en ese PR identifica el candidato, los binarios y las mediciones de su push.

## Superficies y estados

| Acceso desde la aplicación | Componente | Barrera o control comprobable |
|---|---|---|
| Inicio, menú móvil, perfil | main.js, common.js, accessibility.css | Nombre del viajero, navegación, Escape, retorno del foco y elemento visible bajo el puntero. |
| Academia, lección, examen, repaso | academias existentes, store.js | Acceso manual y selección deliberada, razones de los bloqueos, lectura sin alterar la partida. |
| Banco, escucha, escritura, producción y pronunciación | Practice Library, speaking-recorder.js | Alternativa escrita, transcripción, grabación voluntaria, denegación, reproducción, abandono, límite de un minuto. |
| Gramática, fundamentos, tiempos, pilares, conjugador, tense-labs | academia de gramática y tiempos | Etiquetas y teclado en campos, exposición del resultado, separación entre estudiar y responder. |
| Everyday, diccionario e irregulares | academia léxica, irregular.js | Una explicación larga junto a botones de audio quedaba comprimida en móvil. |
| Expansión y encargos | expansion.js, adventure-links.mjs | Lectura, inicio deliberado, elección, regreso, filtros y desbloqueos originales. |
| Mi ruta, objetivos, plan, tema y sesión | guided-view.mjs, guided-bootstrap.mjs, guided-session.mjs | Descarga, verificación, cancelación, rechazo, reintento explícito, sesión y checkpoint. |
| Mi progreso, perfil, exportación, restauración y offline | progress-view.mjs, progress-dashboard.mjs, offline.js, sw.js | Historia inmediata, abrir/cancelar guía, preparación voluntaria, paquete incompleto y copia previa. |
| Aventura, aldea y duelo | world.js, adventure-links.mjs | Mapa, lista textual, teclado, interacciones voluntarias y paridad de recompensas. |
| Atlas y cinco expediciones | main.js, expeditions.js | Etiquetas de nivel, explicación de bloqueo, acceso por enlace y vuelta. |

## Grabadora, lectura y contraste

A 320 × 640 y DPR 1, Chromium 158.0.8127.0 reprodujo un resumen nativo de 254 × 22 CSS px y un incumplimiento de target-size. El selector histórico para los resúmenes de pistas no alcanzaba el de la grabadora. El control conserva la semántica nativa de details/summary. El candidato reserva 44 px de altura y espacio para el foco. La prueba mide su caja real en el documento, el objetivo más cercano, el árbol accesible y la respuesta a toque, Enter y Espacio. Guarda captura abierta en los dos productos. La alternativa de producción escrita sigue visible. Los ensayos de permiso y codificación emplean dobles, reproducción nativa de PCM, revocación de URL y cierre de pistas. Un micrófono físico y la inteligibilidad de la voz requieren evaluación humana.

En Irregulares la nota extensa de la ficha 79 ocupaba 19,25 px de ancho en el control local. El flujo móvil reserva una línea a la explicación y permite que los botones pasen a la siguiente. La nota pasa a 254 px. El color de texto 85/94/102 sobre 255/252/245 tiene una relación 6,45:1. En Atlas, 49/88/73 sobre 228/235/220 da 6,56:1. Ambos elementos son etiquetas estáticas. El informe registra las capas, los estados normal y hover y los valores del resumen en foco y pulsación. La grabadora alcanza 13,74:1. El informe de Phase 04 conserva sus resultados incompletos de axe; las comprobaciones dirigidas miden los elementos concretos. Los ensayos de alto contraste, movimiento reducido, texto raíz al 200 % y viewport de 320 × 256 equivalen a escenarios distintos. El zoom nativo al 400 %, los dispositivos físicos y el lector de pantalla siguen pendientes de comprobación humana.

## Qué consume los segundos de espera

Abrir directamente el plan exigía importar el árbol del registro antes de que el consumidor pudiera empezar la verificación de identidad. La traza local situaba el inicio de la identidad en torno a 3,5 s. Ahora el registro empieza a importarse de forma diferida al abrir la guía, mientras el consumidor valida y descarga la entrega curricular. Los cuatro trabajadores priorizan los cuerpos grandes. El empaquetado elimina espacios externos a cadenas en literales JSON completos del banco y comprueba su igualdad estructural. Las cadenas, datos de autoría y reglas educativas proceden de las fuentes canónicas.

La UI comunica descarga y verificación. Solo el éxito del gate permite mostrar el plan. El usuario puede cancelar, volver a sus objetivos o seguir estudiando manualmente. El historial permanece consultable desde Mi progreso. Se mantiene la comprobación de identidad, manifest, ambos pines y los 21 cuerpos, además de la política de rechazo y reintento del consumidor. Preparar previamente el paquete offline es optativo.

## Reproducción

Construir cada distribución en su checkout con `node tools/release-candidate.mjs stage candidate`. Fuera de CI se utiliza el commit del checkout. Durante la reconstrucción de un control histórico en Actions se quita GITHUB_SHA del proceso. Definir EO_DIST para el directorio site del candidato, EO_R45_BASELINE para el site R4.5 y EO_EVIDENCE para un directorio de resultados. Instalar las mismas versiones de Playwright y axe declaradas en el workflow. Las pruebas nuevas utilizan loopback y una partida sintética.

```sh
node tests/r46-accessibility.mjs
node tests/r45-browser.mjs --compare-r45
node tests/r44-browser.mjs --compare-r45
node tests/r46-profile.mjs
```

Las suites R4.4 y R4.5 mantienen sus modos originales con EO_R431_BASELINE y EO_R44_BASELINE. La comparación adicional usa tres muestras por condición y lado, frío/caliente, red normal/limitada, 390 × 844. Un recurso terminado después del cambio de vista pertenece a la navegación que lo inició. Se distinguen contenido, dos cuadros y enriquecimiento completo. Para el panel se suman historia y guía dentro de cada muestra antes de tomar la mediana. Se conservan las métricas por tramo, IDs, solicitudes, bytes y heap. La segunda traza instrumenta digest, descompresión, parseo, render y tareas largas. Operaciones solapadas no se pueden sumar para atribuir tiempo exclusivo. La variante con HTTP Brotli es un experimento de servidor. La medición offline se hace tras preparación explícita y con recarga documental.

El informe de memoria toma instantáneas antes/después de GC cada 20 filtros hasta 80, con nodos, documentos y listeners. Es una observación acotada. Los ensayos de laboratorio cubren teclado, toque simulado y DOM. Se mantienen pendientes lector real, zoom del navegador en dispositivo, móviles físicos, necesidades de usuarios, validación acústica, piloto R1 y revisión humana R5. RISK-001 y RISK-002 requieren decisión posterior del propietario y PM con QA independiente. Las tolerancias R4.5 no se trasladan al candidato.
