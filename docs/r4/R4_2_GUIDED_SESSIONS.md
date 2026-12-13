# R4.2 · Sesiones guiadas

## Recorrido del estudiante

Desde un tema de «Mi ruta», **Comenzar sesión** abre la preparación. El estudiante puede desplegar teoría y ejemplos bilingües de los materiales del tema, ver las consignas previstas, escuchar los modelos cuando existen y entrar en la práctica. Puede resolver de una a cinco actividades, recibir la corrección original, continuar tras un error, pausar o abandonar. Cada envío es voluntario. El resumen cuenta las presentaciones, respuestas, aciertos, intentos guardados, incidencias y recursos consultados durante la visita. Mi progreso mantiene la consulta del historial canónico.

La referencia de partida es `e21624154a8d3a7191d78eec16486444ca144bc9`, contrato `R4.0-1` y candidato técnico `r2-dev`. Desarrollo cotejó rama, main, CI, archivos, tamaños, CRC, los dos pines, 21 miembros, 394 MP3, cinco huellas y el JSON de Chromium antes de intervenir. Los identificadores y medidas definitivos de R4.2 se registran en el comentario **R4.2-DEV — Guided Learning Sessions** del PR #1 después de validar la entrega. [Decisión PM-R4.1](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7567041101) · [Auditoría de partida](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7566811546) · [PR #1](https://github.com/rafaneda7/english-odyssey/pull/1)

## Contrato de ejecución y reutilización

| Momento | Componente y operación |
| --- | --- |
| Entrada y orientación | El enrutador de `main.js` y `guided-view.mjs` reutilizan la portada, los temas y las preferencias de R4.1. La URL propone un tema y una destreza. |
| Apertura del currículo | El HTML y `guided-bootstrap.mjs` concuerdan en commit y digest del descriptor. El descriptor verifica el manifiesto. El gate coteja los 21 cuerpos, relaciones y referencias del registro. La identidad se vuelve a comprobar al planificar, presentar, evaluar, consumir el resultado y reanudar. Una instancia invalidada permanece cerrada. |
| Plan R4.2 | `session-curriculum.mjs` utiliza la vista acotada del gate con el orden del Adaptive Engine. Descarta evidencia incompatible y registros o contadores saturados antes del límite de cinco. El plan de presentación conserva solo IDs, orden, ámbito e identidad. Una selección vacía ofrece práctica manual. Un plan breve conserva su longitud. |
| Preparación | Los diez objetivos y sus referencias proceden de `R3_THEMATIC_PLAN` y `R3_MODULE_MAP`. La teoría se lee de las lecciones, el banco, los cursos de tiempos, Everyday English o la expansión según los módulos citados. Se conservan su texto original, pares bilingües, reproductores y enlaces. El estudiante decide qué material consultar. |
| Envío | Los dos renderers existentes reciben un callback opcional para un único ejercicio. Conservan opciones, texto libre, emparejamientos, fichas, estímulos de lectura y audio, lenguas, corrección y feedback originales. El callback valida el contexto, registra una intención de envío y revalida la identidad entre la corrección y la escritura. |
| Persistencia educativa | La función original de la familia escribe el intento y llama a Store. El controlador de R4 no escribe en áreas educativas ni ejecuta operaciones de cierre de unidad. La XP sigue su fórmula histórica. |
| Avance | El botón de continuación actualiza el cursor después de la corrección y de un guardado confirmado. La vista del gate conserva `automationEnabled=false`, `select()=[]`, `advance()=false` y `previewRecovery()=[]`. La sesión tiene una operación de presentación propia. |
| Resumen | Los contadores de la visita viven en memoria. Tras recrear la página se informa del alcance de lo que puede mostrarse y se enlaza Mi progreso. Las preferencias y la preparación carecen de efectos sobre el dominio o una acreditación MCER. |

## Matriz de integración por familia

| Familia | Dentro de los diez temas | Renderer y evaluación | Escritura individual y límites |
| --- | ---: | --- | --- |
| Lecciones históricas | 56 | `exercise`, política `legacy-exact` para opciones y `legacy-normalized` para texto | `recordAnswer` actualiza la destreza, la dificultad de la tarea histórica y su evidencia individual. El cierre de la lección, el repaso global y su XP requieren el flujo histórico completo. |
| Expansión batch01 | 48 | `run` de `academy/expansion.js`, política `controlled` | `mergeTaskRecord` y la escritura original en `curriculumBatch01.tasks`. Las sesiones de módulo y las comprobaciones formales conservan sus propios caminos. |
| Grammar Academy | 0 | Su práctica histórica usa `exercise` y la política original de opciones. | Las 137 actividades elegibles de esta familia están fuera de los ámbitos aceptados. Sus fichas y prácticas históricas permanecen accesibles y su cómputo en sesiones temáticas es cero. |
| Tense Masterclass | 117 | `exercise`, opciones exactas | `recordAnswer` registra destreza y evidencia `tenses`. La estadística de curso requiere completar la práctica original. |
| Interactive Tense Labs | 87 | `exercise`, opción exacta o normalización histórica para escritura | `recordAnswer` registra una respuesta de `tenseLabs`. El resumen del laboratorio sigue en su flujo completo. |
| Everyday English | 36 | `exercise` para comprensión y escritura controladas, con escena, pasaje o audio de origen | `recordAnswer` registra la destreza y evidencia `everyday`. La producción autoevaluada queda disponible por acceso manual. |
| Practice Library | 1.160 | `run` y `assessActivity(..., 'controlled')`, incluyendo las políticas propias de la tarea | El callback original comprueba el estado de la evidencia y escribe en `curriculumBank.tasks`. Las sesiones, diagnósticos y evaluaciones formales usan sus rutas históricas. Otras 326 elegibles quedan fuera de estos diez temas. |
| Encargos de aldea | 16 | `run`, política `controlled` | Se usa el registro de tarea de `curriculumBatch01`. El cierre del encargo, aprobación y recompensa solo corresponden a su recorrido completo. |

En las familias de evidencia agregada, un intento legítimo también actualiza la estadística original de destreza. En las de registro individual enriquecido, la respuesta usa la fusión histórica de metadatos. Los contenedores incompatibles y los registros saturados dejan de ser candidatos. Un error de cuota o de concurrencia deja vigente la política de exportación del avance en memoria de Store. El estudiante recibe el estado real de guardado y la reanudación detiene un envío ambiguo.

## Cobertura efectiva en estado vacío

El registro contiene 2.400 actividades. De las 2.073 automáticas, 90 son formales. Las 327 autoevaluaciones permanecen bajo denegación por defecto y las adjudicaciones siguen vacías. Hay 1.983 automáticas elegibles globales y 1.520 dentro de los 1.847 IDs únicos del mapa temático. Las nueve restricciones pertenecen a las 327. EX-006 conserva sus tres casos preventivos. Se mantienen los 11.600 pares históricos, incluidos 228 destinos formales, y las 24 preguntas históricas. Las preferencias de R4.1 siguen limitadas a elegir una presentación inicial.

| Tema | Elegibles | Legacy | Batch01 | Grammar | Tenses | Tense Labs | Everyday | Banco | Encargos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Presentaciones | 56 | 4 | 16 | 0 | 0 | 0 | 0 | 31 | 5 |
| Relaciones | 35 | 4 | 0 | 0 | 0 | 0 | 0 | 31 | 0 |
| Rutinas | 175 | 4 | 0 | 0 | 21 | 21 | 0 | 129 | 0 |
| Compras | 139 | 8 | 32 | 0 | 0 | 0 | 12 | 76 | 11 |
| Trabajo | 155 | 0 | 0 | 0 | 0 | 0 | 6 | 149 | 0 |
| Viajes | 153 | 8 | 0 | 0 | 0 | 0 | 12 | 133 | 0 |
| Salud | 123 | 0 | 0 | 0 | 0 | 0 | 6 | 117 | 0 |
| Experiencias pasadas | 233 | 12 | 0 | 0 | 57 | 35 | 0 | 129 | 0 |
| Planes | 153 | 0 | 0 | 0 | 39 | 31 | 0 | 83 | 0 |
| Opinión y argumentación | 298 | 16 | 0 | 0 | 0 | 0 | 0 | 282 | 0 |

| Tema | Comprensión oral | Lectura | Gramática | Vocabulario | Escritura | Otras etiquetas o sin etiqueta |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Presentaciones | 18 | 7 | 13 | 2 | 0 | 16 |
| Relaciones | 3 | 2 | 10 | 17 | 0 | 3 |
| Rutinas | 10 | 9 | 85 | 68 | 0 | 3 |
| Compras | 45 | 16 | 4 | 34 | 4 | 36 |
| Trabajo | 46 | 23 | 13 | 71 | 2 | 0 |
| Viajes | 48 | 29 | 11 | 55 | 4 | 6 |
| Salud | 24 | 20 | 8 | 69 | 2 | 0 |
| Experiencias pasadas | 13 | 10 | 198 | 3 | 0 | 9 |
| Planes | 2 | 2 | 140 | 9 | 0 | 0 |
| Opinión y argumentación | 91 | 62 | 34 | 99 | 0 | 12 |

Las etiquetas de destreza son las del registro original. La opción «Todas» incluye también reconocimiento, estructura, escritura controlada y las actividades sin etiqueta específica. La evidencia JSON desglosa cada etiqueta sin reclasificarla. La elegibilidad disminuye cuando el historial contiene respuestas recientes, incompatibles o saturadas.

## Pausa, reanudación e interrupciones

La clave `englishOdyssey.guidance.ui.v1` de R4.1 descarta campos ajenos a preferencias. Se usa `englishOdyssey.guidance.session.v1` para un único punto de presentación por origen y navegador. Contiene versión, candidato, tema, destreza, IDs, fase, cursor, identificadores aleatorios de sesión y revisión y una huella de la partida. Se autentica con una clave HMAC no exportable conservada en IndexedDB. Una huella del estado en memoria y del guardado en disco permite detectar cambios de partida y de pestaña. La puntuación, respuestas, XP y registros educativos solo se exportan mediante la partida original. La exportación v1 excluye preferencias, clave y checkpoint.

Antes de un envío, Web Locks coordina las operaciones guiadas entre pestañas. El formulario impide reentrada, el controlador comprueba la revisión vigente y guarda `pending`. Solo entonces se hace la evaluación original y la escritura canónica. Un guardado confirmado permite escribir `feedback`; el estudiante avanza con otro clic. Si falla el primer checkpoint, la respuesta sigue sin registrar. Si falla el último, al volver se informa de la incertidumbre y se ofrecen Mi progreso, práctica manual y descarte explícito. Una interrupción durante `pending` jamás sirve para deducir desde un total anterior que se deba reenviar. Una respuesta incorrecta guardada también permite avanzar.

Una pestaña que navega fuera invalida el callback pendiente. Una partida importada, una versión distinta, otro checkpoint o un fallo de integridad requieren revisar el contexto antes de reanudar. Los dos almacenamientos carecen de una transacción conjunta. Web Locks coordina envíos entre participantes del flujo guiado y Store aplica su propia comprobación de conflicto a la partida. El navegador, el código de arranque y el origen distribuido siguen formando parte de la confianza. La clave UI detecta alteraciones del registro de presentación dentro de ese modelo. Un origen comprometido o la limpieza completa de datos del navegador requieren análisis distinto. Si falta almacenamiento, Web Crypto o Web Locks, el acceso manual sigue disponible.

## Candidato, mediciones y reproducción

Desde el checkout exacto, ejecutar `npm test`, generar el currículo en dos directorios vacíos con `npm run curriculum:r3 -- DIRECTORIO`, verificar ambos con `python3 tools/verify-r34-exports.py DIRECTORIO` y cotejar con `tools/compare-r36-exports.py`. Ensamblar con `node tools/release-candidate.mjs stage candidate`, verificar con `node tools/release-candidate.mjs verify candidate` y comprimir con `python3 tools/package-candidate.py candidate release-output`. El sitio de prueba integrado es `candidate/site`. Sirve los archivos gzip como bytes de aplicación.

CI recompila la baseline R4.1 en otro checkout y verifica su manifiesto aceptado. Repite el ensayo con ambos candidatos en el mismo Chromium y runner a 390 × 844, con red ordinaria y con 200.000 B/s y 150 ms de latencia. Por candidato y perfil se abren tres contextos limpios y se repite la apertura con el currículo en memoria. El JSON conserva muestras individuales de portada, puerta curricular, transferencia, solicitudes, heap JS, preparación de sesión, presentación de actividad, evaluación original, renderizado de feedback y envío completo. El tiempo de evaluación termina al volver de Assessment Engine y la escritura ocurre después. Los tiempos de UI incluyen la interacción del navegador. Las medidas de heap son puntuales. Los resultados y la investigación de una subida superior al 20 % frente a la nueva medición comparable se registran con el SHA en el PR. PM-R4-RISK-001 continúa bajo responsabilidad de PM, con objetivo propuesto de ocho segundos en red limitada para R4.6/R4.7.

Se conservan los tres jobs. El candidato coteja el manifiesto curricular de regresión y el SHA del runtime ensayado por Chromium antes de empaquetar. El artefacto de evidencia incluye la cobertura, las capturas y resultados R4.1 y los específicos de R4.2. Los enlaces a cada artefacto, sus caducidades, hashes y la equivalencia del ZIP reconstruido pertenecen al comentario de congelación.

## Matriz de los 66 criterios

Resultados efectivos, hallazgos y limitaciones se registran en el comentario del candidato. Las siguientes referencias indican cómo reproducir cada observación. En `tests/r42-browser.mjs`, los nombres corresponden a funciones del ensayo, no a intervenciones humanas.

| Criterio | Condición observable | Evidencia para cotejar |
| --- | --- | --- |
| R42-AC-001 | Inicio voluntario desde Mi ruta. | lifecycle, modalities, parity y las referencias de preparación |
| R42-AC-002 | Objetivo explícito y trazable. | lifecycle, modalities, parity y las referencias de preparación |
| R42-AC-003 | Teoría y ejemplos originales. | lifecycle, modalities, parity y las referencias de preparación |
| R42-AC-004 | Preparación temática opcional. | lifecycle, modalities, parity y las referencias de preparación |
| R42-AC-005 | Práctica real integrada. | lifecycle, modalities, parity y las referencias de preparación |
| R42-AC-006 | Actividades originales, sin objetos duplicados. | lifecycle, modalities, parity y las referencias de preparación |
| R42-AC-007 | Máximo inicial de cinco actividades. | r42-contract y edgeStates |
| R42-AC-008 | Sesiones cortas cuando existan menos candidatas. | r42-contract y edgeStates |
| R42-AC-009 | Estado vacío funcional. | r42-contract y edgeStates |
| R42-AC-010 | Resumen comprensible. | lifecycle, resumen tras recarga |
| R42-AC-011 | Orden canónico R2 conservado. | r42-contract y r42-coverage.json |
| R42-AC-012 | Filtro antes del límite. | r42-contract y r42-coverage.json |
| R42-AC-013 | Deduplicación. | r42-contract y r42-coverage.json |
| R42-AC-014 | Cobertura temática real documentada. | r42-contract y r42-coverage.json |
| R42-AC-015 | Nueve restricciones respetadas. | r41-contract-regressions, r41-consumer-regressions y r42-contract |
| R42-AC-016 | 327 autoevaluaciones fuera de selección. | r41-contract-regressions, r41-consumer-regressions y r42-contract |
| R42-AC-017 | 90 formales fuera de selección. | r41-contract-regressions, r41-consumer-regressions y r42-contract |
| R42-AC-018 | Evidencias incompatibles excluidas. | r41-contract-regressions, r41-consumer-regressions y r42-contract |
| R42-AC-019 | Ausencia de recuperación automática. | r41-contract-regressions, r41-consumer-regressions y r42-contract |
| R42-AC-020 | Ausencia de acreditación automática de dominio. | r41-contract-regressions, r41-consumer-regressions y r42-contract |
| R42-AC-021 | Assessment Engine original. | parity, modalities, lifecycle y validación de exportaciones completas |
| R42-AC-022 | Paridad de evaluación por familia soportada. | parity, modalities, lifecycle y validación de exportaciones completas |
| R42-AC-023 | Feedback original. | parity, modalities, lifecycle y validación de exportaciones completas |
| R42-AC-024 | Respuesta correcta persistida según política original. | parity, modalities, lifecycle y validación de exportaciones completas |
| R42-AC-025 | Respuesta incorrecta persistida según política original. | parity, modalities, lifecycle y validación de exportaciones completas |
| R42-AC-026 | Protección frente a doble envío. | parity, modalities, lifecycle y validación de exportaciones completas |
| R42-AC-027 | Ausencia de duplicación de XP. | parity, modalities, lifecycle y validación de exportaciones completas |
| R42-AC-028 | Guardado v1 conservado. | journalFaults, Store original y contraste del guardado v1 |
| R42-AC-029 | Exportación e importación compatibles. | journalFaults, Store original y contraste del guardado v1 |
| R42-AC-030 | Ausencia de segundo historial. | journalFaults, Store original y contraste del guardado v1 |
| R42-AC-031 | Errores de guardado correctamente comunicados. | journalFaults, Store original y contraste del guardado v1 |
| R42-AC-032 | Cuota y conflicto tratados sin sobrescritura indebida. | journalFaults, Store original y contraste del guardado v1 |
| R42-AC-033 | Pausa funcional. | lifecycle y journalFaults, con partidas sintéticas |
| R42-AC-034 | Abandono previo al envío sin intento ficticio. | lifecycle y journalFaults, con partidas sintéticas |
| R42-AC-035 | Abandono posterior al envío conserva el resultado legítimo. | lifecycle y journalFaults, con partidas sintéticas |
| R42-AC-036 | Reanudación segura. | lifecycle y journalFaults, con partidas sintéticas |
| R42-AC-037 | Recarga antes del envío. | lifecycle y journalFaults, con partidas sintéticas |
| R42-AC-038 | Recarga después del envío. | lifecycle y journalFaults, con partidas sintéticas |
| R42-AC-039 | Interrupción entre escritura y checkpoint tratada conservadoramente. | lifecycle y journalFaults, con partidas sintéticas |
| R42-AC-040 | Importación o cambio de partida invalida o revalida el plan. | lifecycle y journalFaults, con partidas sintéticas |
| R42-AC-041 | Ausencia de reenvío automático. | lifecycle y journalFaults, con partidas sintéticas |
| R42-AC-042 | Distinción entre sesión finalizada y dominio. | lifecycle y journalFaults, con partidas sintéticas |
| R42-AC-043 | Bootstrap auténticamente vinculado al candidato según modelo aceptado. | integrity, journalFaults, r41-browser y r42-contract |
| R42-AC-044 | Identidad revalidada antes de ejecución. | integrity, journalFaults, r41-browser y r42-contract |
| R42-AC-045 | Fail-closed ante contrato incorrecto. | integrity, journalFaults, r41-browser y r42-contract |
| R42-AC-046 | Aislamiento de referencias. | integrity, journalFaults, r41-browser y r42-contract |
| R42-AC-047 | Invalidación persistente. | integrity, journalFaults, r41-browser y r42-contract |
| R42-AC-048 | Ausencia de bypass mediante URL, filtros o recarga. | integrity, journalFaults, r41-browser y r42-contract |
| R42-AC-049 | Acceso manual preservado. | integrity, journalFaults, r41-browser y r42-contract |
| R42-AC-050 | Offline preparado. | offline e integrity, caché del worker real |
| R42-AC-051 | Recuperación de recursos corruptos según política existente. | offline e integrity, caché del worker real |
| R42-AC-052 | Responsive 320–1.280 px. | edgeStates y lifecycle, axe, foco y geometría |
| R42-AC-053 | Accesibilidad automatizada. | edgeStates y lifecycle, axe, foco y geometría |
| R42-AC-054 | Navegación y foco. | edgeStates y lifecycle, axe, foco y geometría |
| R42-AC-055 | Carga diferida. | risk y muestras de r42-browser.json |
| R42-AC-056 | Nuevas mediciones de PM-R4-RISK-001. | risk y muestras de r42-browser.json |
| R42-AC-057 | Ausencia de login obligatorio. | primera visita, distribución y offline |
| R42-AC-058 | Ausencia de API de pago obligatoria. | primera visita, distribución y offline |
| R42-AC-059 | Cinco huellas intactas. | r42-contract, matriz curricular y cotejo de los dos ZIP |
| R42-AC-060 | 2.400 actividades intactas. | r42-contract, matriz curricular y cotejo de los dos ZIP |
| R42-AC-061 | 24 preguntas históricas intactas. | r42-contract, matriz curricular y cotejo de los dos ZIP |
| R42-AC-062 | Regresiones R2, R4.0.1 y R4.1. | npm test, suites históricas de navegador y regresiones R4.0.1/R4.1 |
| R42-AC-063 | Dos generaciones reproducibles. | workflow, build local, CRC e identidad de artefactos |
| R42-AC-064 | CI exacta 3/3. | workflow, build local, CRC e identidad de artefactos |
| R42-AC-065 | Runtime, currículo y evidencia Chromium verificables. | workflow, build local, CRC e identidad de artefactos |
| R42-AC-066 | Entrega formal a QA 09. | comentario R4.2-DEV y traspaso a QA 09 |

## Responsabilidades pendientes

09 audita el producto visible en una conversación separada y 01 resuelve la aceptación. PM-R4-EX-001–007 corresponden a otros candidatos. La revisión sistemática de 327 rúbricas, las nueve restricciones PM-R3-EX-003–006, 17 propuestas editoriales y las revisiones humanas de pedagogía, accesibilidad y acústica conservan sus responsables. Los ensayos de navegador emulan anchuras y red. La experiencia en dispositivos físicos, lector de pantalla y zoom necesita pruebas específicas. Los issues R1 #2 y #3 corresponden a antes del piloto/R5 y #4 a antes de R6 o a una decisión expresa. R4.3, el piloto, el merge y la publicación requieren sus propias autorizaciones.
