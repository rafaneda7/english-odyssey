# R4.5 · Preparar una situación y volver a la aventura

## Inventario previo

Partimos de [R4.4](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7612734550), `9c4acd06153a84d46397b5ab3983b55145758202`. La comparación usa su distribución preparada. `main.js` resuelve las rutas de la tabla. `world.js` dirige las conversaciones, los movimientos y el duelo. `expeditions.js` decide el acceso a las regiones y los sellos. `academy/expansion.js` consume el modelo de encargos. `store.js` mantiene la única partida. Se conservan `guided-bootstrap`, `guided-session` y el diccionario de [Mi progreso](R4_4_LEARNING_DASHBOARD.md).

| Situación y requisito real | Objetivo comunicativo y recurso de consulta | Relación verificada y modalidad | Regreso |
|---|---|---|---|
| Lina, quest 0 | Decir el nombre, `first-hello` | identity, fase 1. Respuesta del diálogo original | #aventura |
| Milo, quest 1 | Pedir cantidad y color, `market-please` | shopping, fase 2. Elección | #aventura |
| Pozo, quest 2 | Seguir una indicación, `find-the-well` | travel. Escucha con transcripción y elección | #aventura |
| Campanario, quest 3 | Recordar presentación, pedido y agradecimiento. Repaso manual de las tres lecciones anteriores | Tres rondas, dos puntos de energía y una pista. Sin tema único | #aventura, interactuar para retomar |
| Aldea completa, quest 4 | Revisitar los diálogos o explorar el atlas | Epílogo, sin nueva recompensa | #aventura o #atlas |
| A1, campana | Localizar a Rosa por lugar y hora, `kingdom-timetable` | routines, Ben y Ada | #expedicion/A1 |
| A2, campana y A1 | Reconstruir un trayecto, `valley-footprints` | past, Nell y Finn | #expedicion/A2 |
| B1, campana y A2 | Ordenar medidas de protección, `city-floodgate` | argument, Mira y Oren | #expedicion/B1 |
| B1+, campana y B1 | Negociar dos condiciones, `highlands-agreement` | argument, Lea e Ivo. Consolidación | #expedicion/B1+ |
| B2, campana y B1+ | Matizar una conclusión, `citadel-evidence` | Consulta manual sin ancla temática declarada para esta lección, Sel y Tamsin | #expedicion/B2 |

Los recursos históricos abren `#leccion/<id>`. La relación que comprobamos es lección → `R3_THEMATIC_PLAN.themes[].anchors`, nunca diálogo → intento. Los retos de campaña y decisiones del atlas carecen de ID de actividad curricular propio. Los contactos se visitan en cualquier orden. Un sello exige además decisión correcta y `studied(level)`, una lección o examen de esa región con al menos 75 %. La libre consulta de `#academia/<nivel>` sigue disponible aunque falte un sello. Cada misión principal suma los 25 XP históricos. Los sellos y las insignias no añaden XP.

### Encargos independientes

`#expansion/misiones` admite los filtros `lina` y `market`. Se puede leer `#expansion/<id>` antes de elegir `#expansion/<id>/mision`. Sin requisito de campaña. Cada fila especifica los tres IDs exactos mediante el prefijo `village-side-`, el ID de módulo y los sufijos `-1`, `-2`, `-3`, en ese orden. Referencias en `questSpecs`, `questTasks`, `R3_ACTIVITY_MATRIX.reference` y `themes[].catalogueTaskIds`. A indica corrección automática y S rúbrica declarada.

| Módulo | NPC | Objetivo | Tema | Modalidad |
|---|---|---|---|---|
| eo-pre-a1-u01-l02 | Lina | Identificar letras | identity | A A S |
| eo-pre-a1-u01-l03 | Lina | Deletrear nombres | identity | A A A |
| eo-pre-a1-u02-l02 | Milo | Reconocer cantidades | shopping | A A A |
| eo-pre-a1-u02-l03 | Milo | Describir colores | shopping | A A S |
| eo-pre-a1-u03-l01 | Milo | Elegir a/an | shopping | A A A |
| eo-pre-a1-u03-l02 | Lina | Distinguir this/that | shopping | A A A |

`questPolicy` conserva todos los aciertos controlados y la rúbrica cuando corresponde. `questDone` exige `sessions[questSession(id)].passed===true`. Repetir voluntariamente registra nuevos intentos reales y conserva una sola insignia por ID. No hay recompensa por abrir la ficha. Una práctica interrumpida conserva las respuestas registradas y vuelve a comenzar al aceptarla de nuevo. Solo el duelo y la sesión guiada tienen su propia reanudación.

### Reproducción previa del defecto editorial

En la distribución R4.4, reloj 1780000000000 y Luz con 165 XP, el historial agregado de `first-hello` era 4/4. De 18 candidatas de identity/listening/all, 17 tenían evidencia reciente perfecta. Para la restante, `inventory-legacy-first-hello-1`, el motor emitió `new` y `insufficient-item-evidence`. La pantalla decía «Nueva para ti». QA-R44-OBS-001 exige indicar exactamente lo que falta.

## Integración y decisiones de presentación

- `main.js` conserva el menú y las rutas públicas, limita el despacho a propiedades propias e importa `learning/adventure-links.mjs` solo en páginas de consulta compatibles. Verifica generación, nodo, partida y ruta tras la espera. Portada enlaza directamente al plan desde el diario. Sin el módulo opcional sigue funcionando el menú estándar.
- El nuevo consumidor dibuja destinos de una lista cerrada. Usa `expeditionLink` para los estados de la región y `quests` para la misión vigente. No interpreta URLs de retorno externas, datos importados como HTML ni códigos de actividad. Una ida y vuelta voluntaria puede conservar en memoria la ruta y los filtros visibles. Se descartan al cambiar de recorrido, al recargar o si la referencia de partida o las preferencias dejan de coincidir. Revalida la presentación antes de navegar. Ante conflicto entre pestañas ofrece gestionar la partida sin sobrescribirla.
- `guided-view.mjs` y `progress-dashboard.mjs` restauran solo filtros de presentación válidos en la vuelta expresa. El perfil sigue dependiendo de las preferencias. Se abre `#mi-ruta/plan` para que la persona elija el tema. Un enlace forzado a `tema` podría recordar otra elección, y uno directo a `sesion` saltaría la previsualización. En caso de falta de evidencia, `progress-view.mjs` dice «Sin evidencia individual suficiente». Mantiene el motivo, la ordenación y las demás etiquetas.
- `world.js` vuelve a montar la orientación al renovar el diario. El manejador de salida, ocultación o cierre de página evita guardar una plaza inmóvil. El montaje histórico guardaba incluso al consultar sin moverse, lo que podía reserializar partidas v1 abreviadas. Se mantienen los guardados de desplazamiento y acciones, los diálogos, combate y recompensas. No se superpone un enlace a una respuesta, grabación o duelo. Se sale del diálogo con Escape o Cerrar. El retorno a la aldea no interactúa con el personaje.
- `style.css` limita los estilos a estos enlaces. `offline-assets.js`, `tools/r3-reconcile.mjs` y `tools/release-candidate.mjs` recogen el único módulo nuevo y las huellas derivadas. No cambian SW, Store, política, clasificación, rúbricas, contratos ni checkpoint. Sin nuevas claves o servicios.
- `tests/r45-oracle.mjs` compara dos paquetes y 30 combinaciones de misión y sellos, el modelo de seis encargos, sus IDs y el caso editorial. `tests/r45-browser.mjs` recorre ambos juegos, compara los guardados y comprueba la navegación, las barreras asíncronas, el retorno a una sesión, el paquete offline y los controles nuevos. El workflow `academy-regression.yml` incorpora ambos antes de empaquetar y amplía el límite de tiempo para mantener intactas las otras suites.

## Comprobaciones y límites

Pruebas de desarrollo previas a la congelación, 11/12/2026. El test de Luz dio la misma única recomendación y 17/18 con evidencia en ambos paquetes. Cambió solo el rótulo de `new`. Se compararon también último fallo, repaso programado y partida sin historial. En Chromium local los guardados tras campaña, encargos y atlas coincidieron entre versiones. El duelo conservó turno 2, energía 1 y pista utilizada. Se observaron 24 intentos deliberados en 18 actividades, seis insignias, dos producciones de autoevaluación distintas y ninguna recompensa doble. El regreso de una sesión recuperó el mismo ID. Las regiones nuevas se comprobaron a cuatro anchos con axe. No se ha realizado evaluación humana ni certificación de accesibilidad.

Reproducir con el flujo de GitHub Actions sobre el commit probado. Generar `candidate` con `node tools/release-candidate.mjs stage candidate` en ambos árboles. Apuntar `EO_R44_BASELINE` al `candidate/site` de la base aceptada. Ejecutar `node tests/r45-oracle.mjs "$EO_R44_BASELINE" candidate/site r45-oracle.json` y `node tests/r45-browser.mjs` con Playwright 1.65.0 y axe-core 4.10.3. El JSON de navegador y PNG se guardan en `EO_EVIDENCE` o `r42-evidence`.

El ensayo registra tres muestras por versión, red y temperatura a 390 × 844, 165 XP y reloj fijo. Red limitada a 200000 B/s y 150 ms. Caché HTTP y SW deshabilitados en rendimiento. Frío usa documento nuevo y caliente repite rutas en la misma página. En portada fría se cuenta el documento aparte. La medida de academia espera los enlaces nuevos en el candidato. El código de la página se presenta antes de esa descarga opcional. La base usa la ruta hash equivalente para pasos que aún no tenían enlace directo. Se separan academia → plaza → plan → plaza y la apertura directa desde objetivos en otro contexto. El ensayo R4.4 mide sugerencias después del historial. Se informan duración hasta contenido, dos cuadros, red y heap sin forzar GC en el recorrido. Son mediciones de laboratorio.

RISK-001 sigue abierto. La mediana requerida para el cierre de R4 es de 8 s o menos en la apertura directa limitada, salvo mitigación aprobada por PM. Las excepciones de R4.4 caducan con su revisión. QA09 debe repetir las pruebas que permita su entorno. Solo PM01 puede adjudicar la corrección y la aceptación. La evidencia final por SHA, los resultados y las URLs se registran en el comentario R4.5-DEV del PR #1 tras verificar los artefactos.

## Matriz de trazabilidad

Cada fila identifica la operación, su resultado exigido y la evidencia que debe cotejarse con el informe final. O representa el oráculo R4.5 y B el navegador R4.5. Para R4.4 se conservan los 40 criterios del [diccionario](R4_4_LEARNING_DASHBOARD.md) con AC012 sometido a la nueva comparación. Permanecen los 20 criterios de [sincronización](R4_3_1_PREPARATION_SYNC.md), las 14 paridades de siete familias y los 28 controles adversariales de [sesiones](R4_2_GUIDED_SESSIONS.md). La matriz de resultados distingue pruebas de desarrollo, CI y pendientes de QA.

| Criterio | Comprobación | Evidencia |
|---|---|---|
| R45-AC-001 | Inventario de rutas, estados, prerrequisitos, objetivos y relaciones por ID canónico comprobado; faltantes explícitos, no inferidos. | Inventario, O.states, O.sides, O.anchors |
| R45-AC-002 | Integración en app y aventura reales, no sitio paralelo ni reconstrucción. | main, B.navigate |
| R45-AC-003 | Preparación previa voluntaria desde contexto de aldea, acceso a teoría/tema existente o alternativa manual. | B.play, village |
| R45-AC-004 | Desde academia/Mi ruta/Mi progreso, enlace contextual válido a aventura y retorno sin mutaciones. | B.navigate, B.readOnly |
| R45-AC-005 | Desde diario/NPC/encargos pertinentes, regreso a aprendizaje y retorno a contexto de aventura sin iniciar reto. | B.play, side y seals |
| R45-AC-006 | Lina, mercado, pozo y campanario recorren cuatro misiones originales con requisitos, feedback y recompensas intactos. | B.parity.village |
| R45-AC-007 | Duelo parcial, abandonar/retomar/recargar y duelo completado mantienen reglas, recursos y estado sin doble recompensa. | B.parity.village, paused-duel |
| R45-AC-008 | Seis encargos secundarios/18 actividades e insignias conservados; repetir no duplica recompensas/evidencias. | B.parity.side, badge |
| R45-AC-009 | Cinco expediciones preservan bloqueo quest<4, sello previo, visita de contactos y decisión original; navegación no desbloquea. | B.parity.seals, O.states |
| R45-AC-010 | Enlaces distinguen bloqueado/disponible/completado y orientan sin falsa promesa de acceso. | O.states, B.play |
| R45-AC-011 | Acceso libre academia/teoría aunque aventura bloqueada, y aventura disponible conforme reglas aun sin preparación. | B.play, B.navigate |
| R45-AC-012 | XP, quest, examen, sello, badge e historial agregado no son competencia o evidencia individual. | Store, B.parity, O.cases |
| R45-AC-013 | Consulta/lectura/ida-vuelta no escribe Store/XP/quest/attempts/evidencias/history; export/disk idénticos. | B.readOnly, B.resume |
| R45-AC-014 | Acción educativa deliberada usa motor original, exactamente una escritura válida por envío, no doble registro entre rutas. | B.play, R42.parity |
| R45-AC-015 | No ranking nuevo, no auto-promoción, no auto-recovery ni bypass; gate y policy intactos. | r41-contract-regressions, r42-contract |
| R45-AC-016 | 327 self/90 auto formales/nueve restricciones excluidos de selección guiada; acceso manual intacto. | r42-contract, r44-oracle |
| R45-AC-017 | Preferencias/perfil/destreza coherentes; no cambio silencioso por contexto de mundo, XP o nivel histórico. | B.navigate, B.resume, R431 |
| R45-AC-018 | Past initial vacío y all explícito, 320/240/39/40 controles, sin relleno ni falsa consolidación. | r43-coverage, r44-oracle |
| R45-AC-019 | Registros incompatibles/saturados/insuficientes preservados y no elegibles indebidamente; histórico independiente. | r44-oracle, R28, R29 |
| R45-AC-020 | Corregir P3 QA-R44-OBS-001 con RED/GREEN exacto, mismo reason/código/ID/orden/denominador, no alterar retry/review. | O.label y O.cases |
| R45-AC-021 | Sesión existente normal, interrumpida/reanudada, checkpoint/HMAC/pending/locks/no replay y retorno voluntario sin replan silencioso. | B.resume, r42-browser |
| R45-AC-022 | Prerrequisitos y estado se revalidan tras await/import/restore/reset y cambios externos; stale click cancela antes de otra acción. | B.navigate, r44-browser |
| R45-AC-023 | Dos pestañas reales, ambas direcciones de preferencia y cambio de partida, conflicto/cuota/lectura denegada/memoryOnly sin overwrite. | B.navigate, R431, r44-browser |
| R45-AC-024 | Abort/cleanup/listeners de mapa, audio, modal, guided y dashboard; callback abortado no navega. | B.play, B.navigate |
| R45-AC-025 | Rutas desconocidas, parámetros manipulados, ID incorrecto, datos importados maliciosos: allowlist/escape/fallback, sin XSS/open redirect. | B.navigate, r44-browser |
| R45-AC-026 | Gate/identity/pin ausentes/corruptos/mezcla: fail-closed/sticky/retry explícito y alternativas manuales sin bypass. | B.navigate, r41-consumer-regressions |
| R45-AC-027 | Offline preparado con recarga y retorno, offline incompleto con acceso manual según recursos y recuperación. | B.navigate, phase04-browser |
| R45-AC-028 | Partida vacía y fixture 165XP, quest0–4, duelo y progreso histórico conservados; import/export/copias íntegros. | B.play, B.navigate, r44-browser |
| R45-AC-029 | UI 320/390/768/1280, teclado/foco/Escape/táctil y controles mapa/duelo intactos; alternativa textual, axe sin nuevas infracciones en lo probado. | B.axe, B.layout y PNG |
| R45-AC-030 | Privacidad local, no tracking, APIs pagas/login, nuevos recursos externos ni almacenamiento de texto libre/voz. | B.external, B.readOnly |
| R45-AC-031 | Portada/aldea no anticipan currículo/banco/MP3 por enlaces; mediciones de recorrido equivalente, frío/caliente, red normal/limitada, heap y red comparables. | B.samples y B.summary |
| R45-AC-032 | RISK-001 sigue abierto, coste incremental medido, no confundir apertura directa con etapa posterior; regresiones materiales elevadas. | B.summary, r44-browser, r42-browser |
| R45-AC-033 | Cinco huellas, 2400/2073/327/90/24/394, matrices/relaciones, Store v1, política y gate conservados; no rebaseline. | R3, verificador de artefactos |
| R45-AC-034 | 40 criterios R44 incluyendo AC012, 20 R431, 14 paridades, 28 adversariales R42 y suites anteriores conservadas, evidencia exacta y límites. | Suites R41 a R45 y pruebas DEV |
| R45-AC-035 | Dos generaciones limpias reproducibles 22/22; CI exacta push regression/browser/candidate success, sin aserciones eliminadas. | CI y compare-r36-exports |
| R45-AC-036 | Tres artefactos congelados y cotejados con hashes, tamaños, manifest, identidad, offline, gzip y expiración; ZIP verificable. | Manifiestos, logs y comprobación ZIP |
| R45-AC-037 | Documentación de decisiones y cambios mínimos, riesgos y límites, freeze oficial R4.5-DEV, único Markdown QA09 verificable. | Este documento, PR #1 y traspaso QA09 |

### Delimitación de la medición de red

La primera [ejecución de CI](https://github.com/rafaneda7/english-odyssey/actions/runs/48771655396/job/149937040719) detuvo el empaquetado porque Resource Timing atribuyó una finalización al intervalo del filtro. En Chromium local se reprodujo desplazando el comienzo del filtro 95 ms en una sonda de diagnóstico. La solicitud de `adventure-links.mjs` se había iniciado al mostrar el plan. La sonda registró también la llegada tardía de `book.webp`. El ensayo definitivo conserva las marcas de contenido y dos cuadros, registra el tiempo hasta disponer de esos recursos como `settledMs` y contabiliza sus bytes en la etapa del plan. Luego exige **cero** recursos finalizados y **cero** peticiones iniciadas por el filtro, con comprobación adicional de `Network.requestWillBeSent`. La espera se basa en el estado de la interfaz, sin pausa artificial. El cambio de instrumentación no altera la aplicación.
