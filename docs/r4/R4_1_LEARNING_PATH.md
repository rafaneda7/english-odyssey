# R4.1 · Mi ruta de inglés

## Entrega y alcance

El candidato técnico `r2-dev` integra una entrada opcional desde la portada, siete preferencias prácticas, una vista previa que se puede confirmar y diez temas del mapa curricular. El estudiante puede empezar por presentaciones, familia, rutinas, compras, trabajo, viajes, salud, experiencias pasadas, planes u opiniones. Puede abrir todos los temas independientemente del orden de estudio. El mapa enlaza teoría, ejemplos, gramática y material original. Present Simple, Past Simple y Future Simple conviven con las otras formas y con la oferta completa Pre-A1–B2. B1+ sigue siendo una etapa de consolidación. Las preferencias expresan intereses. Las cifras de aciertos corresponden a actividades individuales elegibles del historial.

La referencia aceptada es `d6cbbb58a6c02bf122a406e58dd6b09bd1763594`, contrato `R4.0-1`, CI `48317693949`. En el cotejo anterior al desarrollo coincidieron las referencias de rama y main, los cinco hashes curriculares, la huella offline, ambos ZIP y sus manifiestos. El inventario de partida fue de 501 payloads de distribución, 494 recursos offline, 394 MP3, 21 payloads curriculares, 11.600 pares, 2.400 actividades y 24 preguntas históricas. El registro de congelación en el PR identifica la revisión y las mediciones definitivas. [Decisión PM-R4.0.1](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7557026414)

## Componentes y decisiones

| Componente existente | Uso en R4.1 |
| --- | --- |
| Portada, enrutador hash, migas, enlaces, pie, estilos e ilustraciones del JRPG | Entrada, salidas accesibles y regreso al último tema confirmado. Los controles del selector funcionan antes de cargar el currículo. |
| `R3_THEMATIC_PLAN` y `R3_MODULE_MAP` verificados | Títulos, propósitos, fases, ámbitos de actividades y referencias a teoría. Las preferencias eligen el tema de entrada y todos los temas siguen disponibles. |
| Unified Activity Registry | Objetos, consignas, identificadores y referencias canónicas de las ocho familias. |
| Adaptive Engine, Learning Records, Mastery Model y Review Scheduler | Orden original, repaso y evidencia compatible a través de `openEntryGate`. El ámbito y las exclusiones se aplican antes del límite de tres vistas. |
| Assessment Engine y Learning Analytics | Las evaluaciones y el resumen completo permanecen en sus pantallas originales. La ruta solo lee una vista aislada del historial. |
| Lecciones, expansión, Grammar Academy, Tense Masterclass, Interactive Tense Labs, Everyday English, Practice Library y encargos | El enlace de cada vista abre la ficha del material original. La práctica se inicia mediante una acción del estudiante en esa ficha. |
| Diccionario, verbos irregulares, ejercicios y JRPG | Accesos históricos desde las academias y la aldea. Los recursos y el audio mantienen su carga original. |
| Store v1 y exportación/importación | Lectura del estado existente, continuación de la lección anterior, restauración mediante el flujo existente. |
| Service worker y manifiesto offline | La preparación explícita descarga y verifica el candidato completo. La instalación o actualización incompleta conserva el aislamiento entre revisiones del worker original. |

La única clave adicional es `englishOdyssey.guidance.ui.v1`. Guarda objetivos confirmados, borrador, confirmación y tema de presentación. La exportación histórica contiene la partida v1. Las preferencias se conservan en el navegador y quedan fuera de ese archivo. Una cuota agotada o un almacenamiento denegado usan memoria durante la visita y muestran un aviso. Volver a elegir objetivos conserva la partida.

### Raíz de confianza y distribución

1. La autoridad es el checkout revisado del commit exacto y el flujo autorizado de Actions. Para consumir el ZIP se contrasta el digest exterior con el artefacto de ese run obtenido por GitHub autenticado. Una distribución futura necesitará un canal autenticado y autorización separada. El código ejecutable inicial y su origen forman parte de la raíz de confianza.
2. `regression` genera dos exportaciones en directorios vacíos, verifica los 21 payloads y compara nombres, tamaños, bytes, SHA-256 y manifiestos. Expone el digest del manifiesto mediante una salida de Actions. `browser` construye otra copia, ensaya la interfaz sobre el sitio empaquetado y entrega el digest de todo su manifiesto de distribución.
3. `candidate` genera su propio currículo desde el checkout limpio. Comprueba el digest curricular contra la salida independiente de `regression` y el manifiesto completo contra el ensayado por `browser`. En el build local, la autoridad de desarrollo es el checkout local y su generación verificada. La congelación oficial exige los tres jobs en GitHub.
4. El ensamblador genera `identity.json` con HEAD, esquema y digest curricular. Inyecta el par HEAD + SHA-256 del descriptor en el HTML y en el módulo de composición. Una pareja HTML/módulo de distinta revisión cierra la ruta. El descriptor, el manifiesto y los 21 archivos comprimidos residen en un directorio identificado por commit dentro del **runtime** distribuido. La aplicación funciona con esos bytes una vez extraído el ZIP.
5. En el navegador se verifica el pin común, el digest del descriptor, la versión, el HEAD y el digest del manifiesto antes de seguir sus referencias. Tres descargas concurrentes como máximo recuperan los 21 miembros. La descompresión respeta el tamaño manifestado. El gate original comprueba los 21 cuerpos completos, sus hashes, el registro y las relaciones. La interfaz descarta las respuestas tardías al navegar, retira las vistas ante una identidad invalidada y permite reabrir explícitamente. Las URL, preferencias y partidas importadas carecen de autoridad sobre estos valores.
6. El orden de construcción es **commit → exportaciones → digest curricular → descriptor → pines en HTML y módulo → huella offline de distribución → manifiesto de distribución → ZIP**. La reconciliación curricular menciona la huella del árbol fuente. La huella posterior del sitio empaquetado incluye los pines y el currículo. Ambas quedan identificadas en `RELEASE_MANIFEST.json`. El manifiesto de distribución se mantiene fuera de su propio inventario de hashes.

Este modelo cubre sustitución de archivos de datos, corrupción de caché, mezcla de HTML, ejecutable o currículo de revisiones distintas e interrupción de descargas. La garantía depende de la integridad del checkout, Actions, el navegador y el código inicial recibido. El digest es una comprobación de integridad. No existe firma de autor ni protección frente a una autoridad de entrega comprometida o un origen que sirva **todo** un candidato antiguo válido como actual. La frescura global requiere comprobar el HEAD aprobado por el canal de distribución. Un cliente offline conserva su versión completa. Un fallo de `crypto.subtle`, de descompresión, de recursos o de identidad deja disponibles la navegación manual y el reintento.

### Reproducción

Desde un checkout limpio del candidato, con Node 22, Python 3 y Git, ejecutar `npm test` y `node tools/release-candidate.mjs stage candidate`. Servir `candidate/site` bajo localhost o HTTPS. El árbol fuente `dist` contiene los marcadores vacíos y el acceso manual. La generación de la identidad necesita el SHA del commit y por eso la entrada integrada para probar la entrega es el HTML empaquetado. Servir `.gz` como archivos de datos (`application/octet-stream`) y conservar sus bytes como en el ZIP. El navegador recibe gzip de aplicación y reconstruye los 21 miembros originales para validarlos.

Para comprobar los bytes ejecutar `node tools/release-candidate.mjs verify candidate` y `python3 tools/package-candidate.py candidate release-output`. La prueba Playwright `tests/r41-browser.mjs` usa `EO_DIST=candidate/site`. Requiere Chromium, axe-core 4.10.3, Playwright 1.65.0 y el commit base disponible en Git. La prueba de regresión de 09 está adaptada en `tests/r41-contract-regressions.mjs`; recibe directorio de sitio, exportación completa, HEAD y digest esperado. Su ejecución por desarrollo o en CI conserva esa procedencia. `r41-browser.json` y cinco PNG se guardan aparte de los dos artefactos de distribución. El JSON contiene muestras de arranque, navegación, transferencia, memoria JS, veinte vistas por perfil, controles de accesibilidad y geometría. La velocidad emulada es de 200.000 bytes/s y 150 ms de latencia. La memoria JS es una muestra puntual, sin medición de memoria nativa ni pico de dispositivo físico.

## Matriz de los 41 criterios

El comentario de congelación debe enlazar el resultado efectivo para este HEAD. Esta matriz especifica la prueba o inspección que sustenta cada resultado. La aceptación corresponde a 01 después de la auditoría de 09.

| Criterio | Condición observable y fuente de evidencia |
| --- | --- |
| R41-AC-001 | Desde la portada real se abre el formulario. E2E primera visita. |
| R41-AC-002 | Seleccionar varios objetivos, conservar el primero y editar tras confirmar. E2E. |
| R41-AC-003 | Saltar desde el selector y abrir la academia. E2E. |
| R41-AC-004 | Diez temas del mapa aprobado, objetivos y primer paso visibles. E2E y captura del itinerario. |
| R41-AC-005 | La vista usa la consigna canónica y enlaces de las familias a su módulo existente. E2E y cotejo de rutas. |
| R41-AC-006 | Recarga de borrador, tema y continuación desde Inicio. E2E. |
| R41-AC-007 | Formulario, confirmación, filtro, material, salida y reintento responden. E2E. |
| R41-AC-008 | Volver del material y salir durante una descarga recuperan el contexto. E2E. |
| R41-AC-009 | El sitio empaquetado abre el gate original con los tres servicios R2. E2E de candidato válido. |
| R41-AC-010 | Dos pines de runtime, digest del job independiente y cotejo del runtime ensayado. Build y E2E. |
| R41-AC-011 | Rechazo de descriptor, HEAD, digest o registro alterados. E2E y pruebas de contrato. |
| R41-AC-012 | Fichero ausente, datos corruptos, perfil incompleto. E2E y negativos. |
| R41-AC-013 | Mezcla de ejecutable, manifiesto o caché de otra revisión. E2E. |
| R41-AC-014 | Ante errores se puede abrir la academia o entrar en la aldea. E2E y rutas históricas. |
| R41-AC-015 | Una identidad restaurada no reactiva la instancia invalidada. E2E y ocho alteraciones. |
| R41-AC-016 | Generaciones limpias y comparación de todos los miembros y del sitio ensayado. CI. |
| R41-AC-017 | Nueve restricciones, seis flags y 18 comprobaciones del evaluador original. Regresión de contrato. |
| R41-AC-018 | 327 self-rubric con denegación por defecto y adjudicaciones vacías. Regresión de contrato. |
| R41-AC-019 | 1.983 elegibles de 2.073 automáticas en estado vacío. Las 90 formales quedan fuera. Regresión de contrato. |
| R41-AC-020 | Evidencia mixta y cinco contenedores incompatibles. E2E de vista vacía y regresión de contrato. |
| R41-AC-021 | Orden R2, 112 filtros y 300 ámbitos con verificación de deduplicación. Regresión de contrato. |
| R41-AC-022 | `automationEnabled=false`, selección y recuperación vacías, avance falso. Regresión original y ampliada. |
| R41-AC-023 | Revisión de copy y de los campos usados. Los intereses se guardan como preferencias. |
| R41-AC-024 | Partida antigua puede continuar lección, recorrer temas y regresar. E2E. |
| R41-AC-025 | Importación mediante diálogo original, recarga y reanudación. E2E. |
| R41-AC-026 | Comparación de exportación, XP, evidencia anidada y bytes de almacenamiento. E2E y Store. |
| R41-AC-027 | Esquema 1 en ambos manifiestos, Store original y verificación de importación. |
| R41-AC-028 | Clave de UI acotada y versionada, edición, cuota y acceso denegado. E2E. |
| R41-AC-029 | Grafos de resultados disjuntos, mutación profunda y Store save/reload. Regresión de contrato. |
| R41-AC-030 | 320, 390, 768 y 1.280 px, foco, destinos táctiles y desbordamiento. E2E. |
| R41-AC-031 | Axe en selector, ruta, tema, móvil, carga, error y vacío. Resultados e incompletos en JSON. |
| R41-AC-032 | Cero cargas de contrato, Practice Library o MP3 desde portada y selector. E2E y recursos transferidos. |
| R41-AC-033 | Tres arranques fríos por versión y mediciones de apertura, vista, navegación y heap. JSON de rendimiento. |
| R41-AC-034 | Preparación explícita, recarga offline, corrupción, acceso manual y reparación. E2E y actualización histórica del worker. |
| R41-AC-035 | Primera visita y uso de la ruta sin autenticación. E2E. |
| R41-AC-036 | Todos los recursos de la ruta viajan en el candidato. Inventario y E2E offline. |
| R41-AC-037 | Cinco huellas, ocho familias, 2.400 actividades, 24 preguntas y 394 MP3. Matriz e inventarios. |
| R41-AC-038 | Suites R2 y R4.0.1 conservadas, 42 negativos y casos externos reproducibles añadidos. Logs de CI. |
| R41-AC-039 | `regression`, `browser`, `candidate` verdes sobre el mismo SHA de push. Registro del PR. |
| R41-AC-040 | CRC, SHA de exterior, interior, manifiestos, adaptador y descriptor, caducidad e inventario. Registro del PR. |
| R41-AC-041 | Comentario R4.1-DEV con referencias definitivas y traspaso a 09 independiente. |

## Responsabilidades que siguen abiertas

Siguen vigentes PM-R3-EX-003–006 y el carácter preventivo de las tres restricciones de EX-006. Las nueve pertenecen a las 327 autoevaluaciones. Las 17 propuestas editoriales siguen pendientes de autorización. Antes del piloto/R5 quedan la revisión de rúbricas y las validaciones humanas bilingües, pedagógicas, acústicas y de accesibilidad. Las emulaciones no acreditan dispositivos físicos, lector de pantalla o WCAG. Las excepciones técnicas de candidatos anteriores necesitan decisión específica. Esta entrega termina en vistas previas y acceso manual. El dictamen de QA, la aceptación de PM y cualquier sesión R4.2 corresponden a intervenciones posteriores autorizadas. [Referencias y decisión](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7557026414)
