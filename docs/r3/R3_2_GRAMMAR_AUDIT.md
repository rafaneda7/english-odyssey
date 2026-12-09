# R3.2 — Grammar Academy Audit & Consolidation

2026-12-09 · Entrega editorial, no aceptación final. HEAD de entrada 947e8b976924b2593ebce303b3762d044e20b0c2; baseline R2.9 ad5ad59f6ad7027c37c002d8bbd43046c11e66de. PR #1 draft. R3.2 only. [PM closure](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7537924369), [R3.0–R3.1](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7538304155), R3_HANDOFF.md, LANGUAGE_PREREQUISITES.json. [CI del HEAD de entrada](https://github.com/rafaneda7/english-odyssey/actions/runs/48213907366) completed/success (metadatos, no reejecución).

## 1. Auditoría y límites

Parseo de arrays fuente en HEAD fijado y reconstrucción de IDs con las reglas de las factorías originales. Inspección de 137+117 enunciados/respuestas/feedback de Grammar y Masterclass y doce resúmenes de reglas/contrastes. Labs y Bank revisados estructuralmente y por objetivos, más muestras contextuales. **No revisión lingüística exhaustiva de cada ítem de Bank/Labs, salida del conjugador, traducción o rúbrica; no revisión humana.** Node/Chromium no ejecutados en esta sesión. El inventario es selección de IDs existentes, no nuevas actividades ni certificación MCER.

| Familia | Módulos/modos | Ítems |
|---|---:|---:|
| Grammar | 23 | 137 |
| Masterclass | 12 | 117 |
| Labs | 4 | 87 |
| Bank deep/workshop/contrast/application | 50 | 424 |
| Bank gramática explícita/orden en módulos mixtos | 60 fuentes | 114 |
| Total selección | | 879 |

Bank: 538 de 1823. No se afirma cobertura exhaustiva de gramática incidental en recepción, léxico, diálogo/producción. Referencias de producción contextual en plan no contadas en selección. 2400 objetos canónicos y 24 preguntas históricas congelados.

## 2. Grammar Academy — 23 temas

Stage histórico no es MCER. Todos contienen secciones, ejemplos bilingües, errores y práctica controlada. Reconocer formas no equivale a producirlas.

| Tema | Stage | Ítems | Recomendación |
|---|---:|---|---|
| alphabet-phonics | 1 | alphabet-phonics-g1…g5 (5) | IPA y sonido/letra; apoyo, no evidencia acústica |
| numbers-dates-time | 1 | numbers-dates-time-g1…g6 (6) | Cardinal/ordinal, on + día, hora y fecha |
| parts-of-speech | 2 | parts-of-speech-g1…g6 (6) | Clase vs función; no exigir terminología para comunicar |
| sentence-order | 2 | sentence-order-g1…g6 (6) | SVO, it impersonal, adjetivo atributivo, interrogativas de sujeto |
| to-be | 2 | to-be-g1…g7 (7) | Identidad, edad, estados; am/is/are, was/were, will be |
| pronouns | 2 | pronouns-g1…g6 (6) | Sujeto/objeto, posesivo, reflexivo; precisar g5 |
| articles-determiners | 2 | articles-determiners-g1…g6 (6) | a/an por sonido, referencia, plural genérico, much/many/some |
| nouns-plurals | 2 | nouns-plurals-g1…g6 (6) | Contabilidad, plural irregular, genitivo; proteger g4 |
| adjectives-adverbs | 6 | adjectives-adverbs-g1…g6 (6) | Comparación, superlativo, frecuencia y modo; precisar g3 |
| prepositions | 6 | prepositions-g1…g6 (6) | at/on/in, for/since, by/until, destino; adelantar usos básicos |
| modals | 6 | modals-g1…g6 (6) | Modal + base, permiso/petición, prohibición vs no obligación |
| questions-there-have | 2 | questions-there-have-g1…g6 (6) | WH, existencia, posesión, imperativo |
| connectors-conditionals | 8 | connectors-conditionals-g1…g5 (5) | Causa, secuencia; zero/first básico, second/third extensión |
| advanced-structures | 8 | advanced-structures-g1…g6 (6) | Integración: relativas, pasiva, preguntas indirectas, patrones y phrasals; no requisito inicial |
| writing-basics | 1 | writing-basics-g1…g6 (6) | Mayúsculas, contracciones, puntuación; proteger g1–g5 |
| auxiliaries-short-answers | 2 | auxiliaries-short-answers-g1…g6 (6) | do/be/have/will, 's/'d, respuestas cortas |
| relative-clauses | 8 | relative-clauses-g1…g6 (6) | Defining/non-defining, sujeto/objeto, whose, where, whom formal |
| passive-voice | 8 | passive-voice-g1…g6 (6) | be + V3, proceso/agente, continua/perfecta/modal/futura |
| reported-speech | 8 | reported-speech-g1…g6 (6) | say/tell, whether/if, orden, backshift contextual, órdenes |
| verb-patterns | 8 | verb-patterns-g1…g6 (6) | -ing/to/base, stop/remember según sentido, preposición + -ing |
| phrasal-verbs | 8 | phrasal-verbs-g1…g6 (6) | Partículas, separabilidad y posición del pronombre |
| conditionals-in-depth | 8 | conditionals-in-depth-g1…g6 (6) | Real/hipotético/contrafactual/mixto, unless/as long as |
| modals-deduction | 8 | modals-deduction-g1…g6 (6) | Deducción, modal + have + V3, needn't have; no confundir obligación |

## 3. Doce formas: matriz y secuencia

Convención didáctica de formas/aspectos, no doce tiempos morfológicos. V base, V2 pasado, V3 participio, S sujeto. Niega/invierte primer auxiliar; preguntas neutrales de sujeto son excepción a do-support. Marcadores son pistas, no reglas suficientes. Modelos bilingües ilustrativos, no nuevas actividades. Cada deep tiene 3 choice, 2 write, 1 self-rubric; workshop 12 controladas.

| Forma | Prioridad | Masterclass | Identifier | Selector | Mistakes | Machine destino | Deep | Workshop |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| present-simple | core | 12 | 1 | 6 | 5 | 5 | 6 | 12 |
| past-simple | core | 12 | 1 | 6 | 5 | 4 | 6 | 12 |
| future-simple | core | 12 | 1 | 6 | 5 | 7 | 6 | 12 |
| present-continuous | development | 9 | 1 | 1 | 1 | 1 | 6 | 12 |
| past-continuous | development | 9 | 1 | 1 | 1 | 1 | 6 | 12 |
| future-continuous | extension | 9 | 1 | 1 | 1 | 1 | 6 | 12 |
| present-perfect | development | 9 | 1 | 1 | 1 | 1 | 6 | 12 |
| past-perfect | extension | 9 | 1 | 1 | 1 | 1 | 6 | 12 |
| future-perfect | extension | 9 | 1 | 1 | 1 | 1 | 6 | 12 |
| present-perfect-continuous | extension | 9 | 1 | 1 | 1 | 0 | 6 | 12 |
| past-perfect-continuous | extension | 9 | 1 | 1 | 1 | 1 | 6 | 12 |
| future-perfect-continuous | extension | 9 | 1 | 1 | 1 | 1 | 6 | 12 |

### Present Simple (present-simple)

- Función: Describe hechos, estados y acciones que se repiten; no significa necesariamente que estén ocurriendo ahora. Hábitos y rutinas: I work every day. / Hechos generales: Water boils at 100°C at standard atmospheric pressure. / Gustos, estados y opiniones: She likes tea; I know the answer. / Horarios programados: The train leaves at nine. / Instrucciones: You press this button first.
- Afirmación S + V/V-s; negación S + do/does not + V; interrogación Do/Does + S + V?.
- Modelos EN/ES: She works / doesn't work. Does she work? — Trabaja / no trabaja. ¿Trabaja?
- Auxiliar/respuesta corta: do/does; be am/is/are sin do; Yes, she does. / Yes, she is. Morfología regular/irregular: -s/-es/-ies; have→has; be irregular.
- Marcadores: every day · usually · often · on Mondays · never. Contraste: I work at the inn = trabajo allí habitualmente; I am working at the inn now = estoy trabajando allí ahora.
- Error: She work every day. → She works every day. (Tercera persona del singular.).
- Prerrequisitos sugeridos: to-be, sentence-order, pronouns, auxiliaries-short-answers. Recuperación: present-simple-practice-1…12, deep-present-simple-g1…g3/w1…w2/p1, workshop-present-simple.
- Labs: tl-identifier-001, tl-selector-001, tl-selector-002, tl-selector-003, tl-selector-004, tl-selector-005, tl-selector-006, tl-mistakes-001, tl-mistakes-002, tl-mistakes-003, tl-mistakes-004, tl-mistakes-005, tl-machine-009, tl-machine-010, tl-machine-011, tl-machine-012, tl-machine-016.
- Feedback existente: She ___ every day. → works (She requiere tercera persona -s.). Alternativas: solo las codificadas en evaluación controlada; producción admite modelos alternativos según rúbrica original.

### Past Simple (past-simple)

- Función: Sitúa una acción o estado en un periodo pasado terminado. Acciones finalizadas: I visited Lina yesterday. / Acontecimientos y relatos: The bell rang, then we left. / Hábitos pasados: We walked to school every day when we were children. / Estados pasados: She was tired.
- Afirmación S + V2; negación S + did not + V; interrogación Did + S + V?.
- Modelos EN/ES: She went / didn't go. Did she go? — Se fue / no se fue. ¿Se fue?
- Auxiliar/respuesta corta: did; was/were sin did; Yes, she did. / Yes, she was. Morfología regular/irregular: walk→walked, study→studied, stop→stopped; go→went, write→wrote; no V2 tras did.
- Marcadores: yesterday · last night · last week · two days ago · in 2020. Contraste: I saw her yesterday (momento pasado terminado); I have seen her before (experiencia hasta ahora).
- Error: Yesterday I go to work. → Yesterday I went to work. (Yesterday sitúa la acción en el pasado.).
- Prerrequisitos sugeridos: present-simple, auxiliaries-short-answers. Recuperación: past-simple-practice-1…12, deep-past-simple-g1…g3/w1…w2/p1, workshop-past-simple.
- Labs: tl-identifier-002, tl-selector-007, tl-selector-008, tl-selector-009, tl-selector-010, tl-selector-011, tl-selector-012, tl-mistakes-006, tl-mistakes-007, tl-mistakes-008, tl-mistakes-009, tl-mistakes-010, tl-machine-001, tl-machine-002, tl-machine-003, tl-machine-004.
- Feedback existente: Yesterday I ___ to work. → went (Go es irregular: went.). Alternativas: solo las codificadas en evaluación controlada; producción admite modelos alternativos según rúbrica original.

### Future Simple · will (future-simple)

- Función: La construcción will + base expresa, entre otros usos, predicciones, decisiones espontáneas y compromisos. No es la única forma de futuro. Predicciones y expectativas: I think it will rain. / Decisiones en el momento: I'll open the door. / Promesas y ofrecimientos: I'll help you. / Advertencias: You will hurt yourself if you run there. / Peticiones: Will you help me?
- Afirmación S + will + V; negación S + will not + V; interrogación Will + S + V?.
- Modelos EN/ES: She will help / won't help. Will she help? — Ayudará / no ayudará. ¿Ayudará?
- Auxiliar/respuesta corta: will; Yes, she will.; going to usa be. Morfología regular/irregular: Base sin to ni -s; be y have conservan base; will be able to.
- Marcadores: tomorrow · next week · soon · later · in two days. Contraste: I've decided already: I'm going to study tonight. — The phone is ringing: I'll answer it. Ambos recursos pueden expresar futuro; el contexto guía la elección.
- Error: I will to work. → I will work. (Will va seguido de la base sin to.).
- Prerrequisitos sugeridos: present-simple, auxiliaries-short-answers. Recuperación: future-simple-practice-1…12, deep-future-simple-g1…g3/w1…w2/p1, workshop-future-simple.
- Labs: tl-identifier-003, tl-selector-013, tl-selector-014, tl-selector-015, tl-selector-016, tl-selector-017, tl-selector-018, tl-mistakes-011, tl-mistakes-012, tl-mistakes-013, tl-mistakes-014, tl-mistakes-015, tl-machine-005, tl-machine-006, tl-machine-007, tl-machine-008, tl-machine-013, tl-machine-014, tl-machine-015.
- Feedback existente: I will ___ tomorrow. → work (Will + base sin to.). Alternativas: solo las codificadas en evaluación controlada; producción admite modelos alternativos según rúbrica original.

### Present Continuous (present-continuous)

- Función: Presenta una actividad en curso alrededor del momento actual, o un acuerdo futuro concreto. Acción ahora: I am writing a letter. / Situación temporal: She is staying with a friend this week. / Acuerdo futuro: We are meeting Lina tomorrow.
- Afirmación S + am/is/are + V-ing; negación S + am/is/are not + V-ing; interrogación Am/Is/Are + S + V-ing?.
- Modelos EN/ES: She is working / isn't working. Is she working? — Está trabajando / no está trabajando. ¿Está trabajando?
- Auxiliar/respuesta corta: be concordante; Yes, she is. Morfología regular/irregular: write→writing, lie→lying, run→running; be irregular.
- Marcadores: now · at the moment · this week · today. Contraste: She studies every day; she is studying now.
- Error: She working. → She is working. (Falta el auxiliar be.).
- Prerrequisitos sugeridos: present-simple, to-be. Recuperación: present-continuous-practice-1…9, deep-present-continuous-g1…g3/w1…w2/p1, workshop-present-continuous.
- Labs: tl-identifier-004, tl-selector-019, tl-mistakes-016, tl-machine-019.
- Feedback existente: She ___ studying now. → is (She usa is.). Alternativas: solo las codificadas en evaluación controlada; producción admite modelos alternativos según rúbrica original.

### Past Continuous (past-continuous)

- Función: Describe una actividad en desarrollo en un momento pasado. Contexto: It was raining when I arrived. / Dos acciones simultáneas: She was reading while I was cooking.
- Afirmación S + was/were + V-ing; negación S + was/were not + V-ing; interrogación Was/Were + S + V-ing?.
- Modelos EN/ES: She was cooking / wasn't cooking. Was she cooking? — Estaba cocinando / no estaba cocinando. ¿Estaba cocinando?
- Auxiliar/respuesta corta: was/were; Yes, she was. Morfología regular/irregular: Misma morfología -ing; be pasado irregular; no did.
- Marcadores: at eight yesterday · while · when. Contraste: I was cooking when the bell rang: el proceso estaba en curso cuando sonó la campana.
- Error: She were reading. → She was reading. (She usa was.).
- Prerrequisitos sugeridos: past-simple, present-continuous. Recuperación: past-continuous-practice-1…9, deep-past-continuous-g1…g3/w1…w2/p1, workshop-past-continuous.
- Labs: tl-identifier-005, tl-selector-020, tl-mistakes-017, tl-machine-017.
- Feedback existente: They ___ walking when it rained. → were (They usa were.). Alternativas: solo las codificadas en evaluación controlada; producción admite modelos alternativos según rúbrica original.

### Future Continuous (future-continuous)

- Función: Imagina una actividad que estará en curso en un momento futuro. Proceso futuro: I'll be working at ten tomorrow. / Pregunta por una actividad prevista: Will you be using the room?
- Afirmación S + will be + V-ing; negación S + will not be + V-ing; interrogación Will + S + be + V-ing?.
- Modelos EN/ES: She will be working / won't be working. Will she be working? — Estará trabajando / no estará trabajando. ¿Estará trabajando?
- Auxiliar/respuesta corta: will; Yes, she will. Morfología regular/irregular: be base, -ing con reglas generales; no will is.
- Marcadores: this time tomorrow · at ten tomorrow. Contraste: I'll work tomorrow (hecho); I'll be working at ten (proceso en ese momento).
- Error: He will working. → He will be working. (Falta be.).
- Prerrequisitos sugeridos: future-simple, present-continuous. Recuperación: future-continuous-practice-1…9, deep-future-continuous-g1…g3/w1…w2/p1, workshop-future-continuous.
- Labs: tl-identifier-006, tl-selector-021, tl-mistakes-018, tl-machine-018.
- Feedback existente: At ten tomorrow, I will ___ working. → be (Will be + -ing.). Alternativas: solo las codificadas en evaluación controlada; producción admite modelos alternativos según rúbrica original.

### Present Perfect (present-perfect)

- Función: Conecta una situación anterior con el presente: experiencia, resultado o periodo aún relevante. Experiencia hasta ahora: I've visited London. / Resultado: She has lost her key. / Situación que continúa: We have lived here for two years.
- Afirmación S + have/has + V3; negación S + have/has not + V3; interrogación Have/Has + S + V3?.
- Modelos EN/ES: She has lost her key / hasn't lost her key. Has she lost her key? — Ha perdido / no ha perdido su llave. ¿Ha perdido su llave?
- Auxiliar/respuesta corta: have/has; Yes, she has. Morfología regular/irregular: work→worked, go→gone, write→written; have/has concuerda.
- Marcadores: ever · never · already · yet · just · since · for. Contraste: I went there in 2020 vs I've been there before. El presente perfecto español no equivale automáticamente al inglés.
- Error: I have went there. → I have gone there. (Gone es participio; went es pasado.).
- Prerrequisitos sugeridos: past-simple, auxiliaries-short-answers. Recuperación: present-perfect-practice-1…9, deep-present-perfect-g1…g3/w1…w2/p1, workshop-present-perfect.
- Labs: tl-identifier-007, tl-selector-022, tl-mistakes-019, tl-machine-022.
- Feedback existente: She has ___ her key. → lost (Lost es participio de lose.). Alternativas: solo las codificadas en evaluación controlada; producción admite modelos alternativos según rúbrica original.

### Past Perfect (past-perfect)

- Función: Sitúa una situación anterior a un punto de referencia pasado. Orden temporal: The shop had closed before we arrived. / Explicar un estado pasado: She was tired because she had worked all day.
- Afirmación S + had + V3; negación S + had not + V3; interrogación Had + S + V3?.
- Modelos EN/ES: She had left / hadn't left. Had she left? — Se había marchado / no se había marchado. ¿Se había marchado?
- Auxiliar/respuesta corta: had; Yes, she had. Morfología regular/irregular: had invariable; walk→walked, leave→left, see→seen.
- Marcadores: before · by then · already · by the time. Contraste: When we arrived, she left (después o al llegar); when we arrived, she had left (antes).
- Error: She had went home. → She had gone home. (Had exige participio.).
- Prerrequisitos sugeridos: past-simple, present-perfect. Recuperación: past-perfect-practice-1…9, deep-past-perfect-g1…g3/w1…w2/p1, workshop-past-perfect.
- Labs: tl-identifier-008, tl-selector-023, tl-mistakes-020, tl-machine-021.
- Feedback existente: She had ___ before I arrived. → left (Had + participio.). Alternativas: solo las codificadas en evaluación controlada; producción admite modelos alternativos según rúbrica original.

### Future Perfect (future-perfect)

- Función: Presenta algo como completado antes de un punto de referencia futuro. Plazo: By Friday, I'll have finished the work. / Resultado previsto antes de otra acción futura.
- Afirmación S + will have + V3; negación S + will not have + V3; interrogación Will + S + have + V3?.
- Modelos EN/ES: She will have finished by Friday / won't have finished by Friday. Will she have finished by Friday? — Habrá terminado / no habrá terminado para el viernes. ¿Habrá terminado para el viernes?
- Auxiliar/respuesta corta: will; Yes, she will. Morfología regular/irregular: have base tras will; finish→finished, write→written.
- Marcadores: by Friday · by then · by the time. Contraste: I'll finish on Friday (momento de terminar); I'll have finished by Friday (plazo máximo).
- Error: She will has finished. → She will have finished. (Will exige have en base.).
- Prerrequisitos sugeridos: future-simple, present-perfect. Recuperación: future-perfect-practice-1…9, deep-future-perfect-g1…g3/w1…w2/p1, workshop-future-perfect.
- Labs: tl-identifier-009, tl-selector-024, tl-mistakes-021, tl-machine-020.
- Feedback existente: By Friday, she will have ___ the work. → finished (Future Perfect requiere participio.). Alternativas: solo las codificadas en evaluación controlada; producción admite modelos alternativos según rúbrica original.

### Present Perfect Continuous (present-perfect-continuous)

- Función: Enfatiza la actividad o duración de un proceso que llega hasta ahora o acaba de terminar con efecto presente. Duración: I've been studying for two hours. / Resultado de actividad reciente: You're wet. Have you been walking in the rain?
- Afirmación S + have/has been + V-ing; negación S + have/has not been + V-ing; interrogación Have/Has + S + been + V-ing?.
- Modelos EN/ES: She has been studying / hasn't been studying. Has she been studying? — Ha estado estudiando / no ha estado estudiando. ¿Ha estado estudiando?
- Auxiliar/respuesta corta: have/has; Yes, she has. Morfología regular/irregular: been participio de be; -ing léxico; know normalmente perfecto simple.
- Marcadores: for · since · all morning · lately. Contraste: I've written three pages (cantidad); I've been writing for an hour (proceso).
- Error: She has been study. → She has been studying. (Been exige -ing en esta estructura.).
- Prerrequisitos sugeridos: present-perfect, present-continuous. Recuperación: present-perfect-continuous-practice-1…9, deep-present-perfect-continuous-g1…g3/w1…w2/p1, workshop-present-perfect-continuous.
- Labs: tl-identifier-010, tl-selector-025, tl-mistakes-022.
- Feedback existente: She has been ___ for an hour. → studying (Been + -ing.). Alternativas: solo las codificadas en evaluación controlada; producción admite modelos alternativos según rúbrica original.

### Past Perfect Continuous (past-perfect-continuous)

- Función: Enfatiza el proceso o la duración de una actividad antes de un momento pasado. Duración anterior: They had been walking for hours before the storm. / Causa de un estado pasado: The ground was wet because it had been raining.
- Afirmación S + had been + V-ing; negación S + had not been + V-ing; interrogación Had + S + been + V-ing?.
- Modelos EN/ES: She had been waiting / hadn't been waiting. Had she been waiting? — Había estado esperando / no había estado esperando. ¿Había estado esperando?
- Auxiliar/respuesta corta: had; Yes, she had. Morfología regular/irregular: had + been + -ing; no had being; estado duradero con perfecto simple.
- Marcadores: for hours · since · before · by then. Contraste: She had written the letter (resultado); she had been writing for hours (duración).
- Error: I had been worked. → I had been working. (El proceso requiere -ing.).
- Prerrequisitos sugeridos: past-perfect, past-continuous, present-perfect-continuous. Recuperación: past-perfect-continuous-practice-1…9, deep-past-perfect-continuous-g1…g3/w1…w2/p1, workshop-past-perfect-continuous.
- Labs: tl-identifier-011, tl-selector-026, tl-mistakes-023, tl-machine-024.
- Feedback existente: She had been ___ before the storm. → walking (Been + -ing.). Alternativas: solo las codificadas en evaluación controlada; producción admite modelos alternativos según rúbrica original.

### Future Perfect Continuous (future-perfect-continuous)

- Función: Proyecta la duración acumulada de una actividad hasta un punto futuro. Duración hasta una fecha: By June, I'll have been working here for a year. / Énfasis en proceso acumulado, no en cantidad producida.
- Afirmación S + will have been + V-ing; negación S + will not have been + V-ing; interrogación Will + S + have been + V-ing?.
- Modelos EN/ES: By June she will have been working here for a year / she won't have been working here for a year. Will she have been working here for a year by June? — En junio llevará / aún no llevará un año trabajando aquí. ¿En junio llevará un año trabajando aquí?
- Auxiliar/respuesta corta: will; Yes, she will. Morfología regular/irregular: will + have + been + -ing; have invariable; estados normalmente perfecto simple.
- Marcadores: by June · by then · for a year. Contraste: By noon I'll have written three pages (resultado); I'll have been writing for two hours (duración).
- Error: She will has been working. → She will have been working. (Will + base have.).
- Prerrequisitos sugeridos: future-perfect, future-continuous, present-perfect-continuous. Recuperación: future-perfect-continuous-practice-1…9, deep-future-perfect-continuous-g1…g3/w1…w2/p1, workshop-future-perfect-continuous.
- Labs: tl-identifier-012, tl-selector-027, tl-mistakes-024, tl-machine-023.
- Feedback existente: By noon I will have been ___ for two hours. → studying (Perfect continuous requiere -ing.). Alternativas: solo las codificadas en evaluación controlada; producción admite modelos alternativos según rúbrica original.

## 4. Plan intensivo de simples

Nueve sesiones sugeridas de 20–35 minutos (estimación no probada). R2 due/retry/XP/feedback intactos, sin umbrales o bloqueo.

| Sesión | Objetivo | Anclas existentes | Transferencia (autoevaluada) |
|---|---|---|---|
| 1 | Identidad, be, SVO | to-be-g1/g2/g3/g4/g7; sentence-order-g2 | skills-register-p1 |
| 2 | Present hábitos/estados/3.ª persona | present-simple-practice-1/2/8/9/12; workshop-present-simple-w1/w3; tl-selector-001 | skills-home-routine-p1 |
| 3 | Present negación/preguntas/frecuencia | present-simple-practice-3/4/7/11; workshop-present-simple-w8/c9; tl-selector-006 | deep-present-simple-p1; skills-daily-schedule-p1/p2 |
| 4 | Past hechos, regulares/irregulares | past-simple-practice-1/4/5/6/7/11/12; workshop-past-simple-w1/w2/w3 | skills-weekend-message-p1 |
| 5 | Past preguntas, negativas y narración | past-simple-practice-2/3/9/10; workshop-past-simple-w5/w6/w7/w8; tl-machine-001…004 | deep-past-simple-p1; skills-travel-change-p2 |
| 6 | Past simple vs continuous/perfect | past-continuous-practice-2/4; present-perfect-practice-3/8; tl-selector-007/020/022 | skills-team-message-p2 |
| 7 | Will decisiones/predicciones/ofertas | future-simple-practice-1…5/7/9/11/12; tl-selector-013…018; tl-mistakes-011…015 | deep-future-simple-p1 |
| 8 | Intenciones, acuerdos, horarios | future-simple-practice-6/8/10; present-continuous-practice-6; present-simple-practice-12; workshop-present-simple-c10 | skills-event-invitation-p1/p2 (propósito, no evidencia de tiempo exclusivo) |
| 9 | Repaso de contrastes | tl-identifier-001/002/003; tl-machine-005…016 (consultar destinos) | repetir deep según necesidad |

Present: be vs verbo léxico, sujeto vs objeto en preguntas, estado/dinámico, -s/-es/-ies, has/does, frecuencia antes de léxico/después de be (posición habitual). Past: marco terminado, did + base, was/were, -ed /t d ɪd/ según sonido previo, V2 vs V3; estados/hábitos. Future: will/won't + base; going to (am/is/are going to + base; intención/indicios), presente continuo (acuerdo), simple (horario), shall (especialmente BrE sugerencias), be about to (inminencia). Se solapan; perspectiva/contexto importa. Going to: I'm going to study / I'm not going to study / Are you going to study? Acuerdo: We're meeting / We aren't meeting / Are we meeting? Horario: The train leaves / doesn't leave / Does the train leave? I'll call when I arrive vs I don't know when I'll arrive (pregunta indirecta); If it rains, we'll stay in (will puede aparecer en ciertas condiciones de voluntad, no patrón básico).

## 5. Contrastes

| Contraste | Distinción | Anclas |
|---|---|---|
| Present simple / continuous | hábito/estado vs proceso actual/temporal; think según sentido | present-simple-practice-8, present-continuous-practice-4/8 |
| Past simple / continuous | evento vs fondo | past-continuous-practice-2/4 |
| Past simple / present perfect | periodo cerrado vs experiencia/resultado/continuidad; variación GB/US con just/already/yet | present-perfect-practice-3/8 |
| Present perfect / continuous | cantidad terminada vs actividad/duración, estados | present-perfect-continuous-practice-2/7 |
| Past simple / past perfect | anterioridad a referencia pasada, perfecto no obligatorio si orden claro | past-perfect-practice-8 |
| Past perfect / continuous | resultado previo vs duración/proceso | past-perfect-continuous-practice-9 |
| Will / going to / presente | decisión, intención/indicios, acuerdo, horario (solapamiento) | future-simple-practice-6/7/10, present-continuous-practice-6 |
| Future simple / continuous | evento vs proceso en referencia | future-continuous-practice-7 |
| Future continuous / perfect | proceso a una hora vs finalización antes de plazo | future-perfect-practice-3/8 |
| Future perfect / continuous | cantidad terminada vs duración acumulada | future-perfect-continuous-practice-7/9 |
| for / since / by / until | duración/inicio/plazo/continuación hasta límite | prepositions-g3/g4 |

## 6. Errores de riesgo para hispanohablantes (no frecuencias medidas)

| Error | Corrección | Refuerzo |
|---|---|---|
| Is raining; I have 25 years | It is raining; I am 25 years old | sentence-order-g3, to-be-g7 |
| She work; does she works | She works; Does she work? | present-simple-practice-1/4 |
| I am study; I am knowing | I study / I know (estado) | to-be, present-continuous-practice-2 |
| He don't; yesterday I go; did you went | He doesn't; yesterday I went; did you go | present-simple-practice-3, past-simple-practice-1/2 |
| I have seen her yesterday | I saw her yesterday | present-perfect-practice-3 |
| Since two years | For two years; since 2024 | prepositions-g3, present-perfect-continuous-practice-3 |
| He will can; will to work | He will be able to; will work | future-simple-practice-1/5 |
| I'll call when I'll arrive | I'll call when I arrive (temporal) | future-simple-practice-8 |
| Had wrote / will has finished | Had written / will have finished | past-perfect-practice-1, future-perfect-practice-4 |
| Will have being working | Will have been working | future-perfect-continuous-practice-1/2 |
| an university; an information; much books | a university; some information; many books | articles-determiners-g2/g5, nouns-plurals-g3 |
| This is mine book; more better | This is my book; better | pronouns-g3, adjectives-adverbs-g1 |
| mustn't vs don't have to | prohibición vs ausencia de obligación | modals-g3/g4 |
| She asked where did I live | She asked where I lived | reported-speech-g3, advanced-structures-g3 |
| The letter was wrote | The letter was written | passive-voice-g3, advanced-structures-g2 |
| I enjoy to read; turn off it | I enjoy reading; turn it off | advanced-structures-g4/g5 |
| If I would have known | If I had known (tercera condicional habitual) | conditionals-in-depth-g3 |

## 7. Alternativas y propuestas congeladas

Proteger R2.8: alphabet-phonics-g4, nouns-plurals-g4, writing-basics-g1…g5 (12 deltas de distractores). No cambiar adaptador ni normalizador. Respetar instrucciones de forma completa; contracciones válidas no necesariamente cumplen consigna. Alternativas codificadas: deep-future-perfect-continuous-w1 travelling/traveling. Modelos de producción no exclusivos. No nuevos criterios.

| Propuesta / ID | Antes | Después propuesto (NO aplicado) | Motivo/impacto | Prueba si se autoriza |
|---|---|---|---|---|
| R32-PROP-001 / adjectives-adverbs-g3 | She speaks ___.; slowly / slow / slower than; Adverbio de modo. | Elige el adverbio de modo terminado en -ly propio de un registro formal neutro: She speaks ___.; mismas opciones; Slowly es la forma esperada aquí; slow puede aparecer como adverbio en usos informales. | Precisión de registro; cambia consigna/feedback congelados, no clave/ID/audio/XP ni historia. | slowly correcta; distractores rechazados; revisión de registro y guardado intacto. |
| R32-PROP-002 / pronouns-g5 | The dog hurt ___.; itself / its / it; Reflexivo cuando el sujeto y el objeto coinciden. | The dog hurt ___. (se hizo daño a sí mismo); mismas opciones/feedback. | it puede referir a otro objeto; consigna congelada, no cambio clave/ID/audio/XP/historia. | itself única para referente estipulado, regresión guardado. |
| R32-PROP-003 / past-continuous-practice-8 | Completa el acontecimiento puntual: I was sleeping when the bell ___. / rang / was ring / rings tomorrow / Rang introduce el evento puntual en pasado. | Completa el acontecimiento puntual: I was sleeping when the alarm ___. / went off / was go off / goes off tomorrow / Went off introduce el evento puntual en pasado. | Repetición cercana de practice-2; variar contexto e irregular phrasal. Cambia clave/opciones: rebaseline separado y recomendar repetir sin recalificar; no XP/audio/ID. | Clave y distractores exactos, similitud semántica, rebaseline autorizado e historia/bindings intactos. |

Tres propuestas diferidas; no registro exhaustivo de ambigüedades. Gap confirmado: Time Machine no tiene Present Perfect Continuous como destino. Reusar deep/workshop escritos, no nuevas actividades. Nueve formas no prioritarias tienen solo un selector y una corrección cada una. Carencias familia/rutinas/futuro/mediación de R3.1 pendientes; autoevaluación no es interacción humana.

## 8. Prerrequisitos y entrega a 02/05

Conservar grafo no bloqueante LANGUAGE_PREREQUISITES.json. Recomendación: preposiciones básicas de tiempo/lugar y frecuencia junto con rutinas (stage 6 no es puerta de acceso); peticiones/can antes de deducción. Conectores causa/secuencia antes de narración; zero/first con futuro, second/third/mixed después. Para pasiva/indirecto/condicionales/deducción añadir V3, pasado simple, present perfect y modales según subtema, no bloqueos. Advanced structures como repaso. Dependencias por forma en sección 3.

02: reconciliar IDs del apéndice con matriz canónica, no atribuir demanda por etiqueta de módulo, preservar null MCER y no inferir dominio; registrar falta de PPC machine, diferenciar reconocimiento/control/producción, propuestas por separado; R3.4 requiere autorización. 05: cruzar 110 irregulares existentes (no actividades) go/went/gone, write/wrote/written, see/saw/seen, be/was/were/been, do/did/done, have/had/had; -s /s z ɪz/, -ed /t d ɪd/, contracciones, inteligibilidad, variantes GB/US, separabilidad; no revisión acústica ni R3.3 iniciado. 09: pruebas independientes; 01: aceptación pendiente, R4 bloqueada.

## 9. Pruebas y aceptación

Ejecutado: parseo, 23/12, 137/117/87, 424 bank dedicado (12 deep, 12 workshop, 11 contrast, 15 application), 114 mixtos, 879 IDs seleccionados únicos, campos no vacíos y tres opciones distintas en 254 choices core. Dos primeras aserciones nuevas tenían total esperado incorrecto 440/432: 11 contrastes reales, no 12; corregido cálculo desde fuentes, no datos. CI de entrada SUCCESS por metadatos. Pendiente: resolución de todos los IDs con registro runtime, cinco hashes congelados con tools/r3-curriculum-matrix.mjs, tests/r28-options.mjs (12 deltas), Node/Chromium exactos del nuevo HEAD, 24 preguntas, v1, XP y modos de evaluación, revisión semántica restante Lab/Bank, QA independiente y validación humana. No PASS de lo no ejecutado. Comparación final registrada en PR; no main, merge, despliegue, publicación, R4 ni Work. Excepción PM R2 no transferible.

## Apéndice — inventario exacto

IDs derivados de factorías fuente; cada ID una vez en este apéndice. Deep p1 self-rubric, resto controlados; sin altas.

| Familia | Módulo / objetivo de lab | N | IDs |
|---|---|---:|---|
| grammar | alphabet-phonics | 5 | alphabet-phonics-g1, alphabet-phonics-g2, alphabet-phonics-g3, alphabet-phonics-g4, alphabet-phonics-g5 |
| grammar | numbers-dates-time | 6 | numbers-dates-time-g1, numbers-dates-time-g2, numbers-dates-time-g3, numbers-dates-time-g4, numbers-dates-time-g5, numbers-dates-time-g6 |
| grammar | parts-of-speech | 6 | parts-of-speech-g1, parts-of-speech-g2, parts-of-speech-g3, parts-of-speech-g4, parts-of-speech-g5, parts-of-speech-g6 |
| grammar | sentence-order | 6 | sentence-order-g1, sentence-order-g2, sentence-order-g3, sentence-order-g4, sentence-order-g5, sentence-order-g6 |
| grammar | to-be | 7 | to-be-g1, to-be-g2, to-be-g3, to-be-g4, to-be-g5, to-be-g6, to-be-g7 |
| grammar | pronouns | 6 | pronouns-g1, pronouns-g2, pronouns-g3, pronouns-g4, pronouns-g5, pronouns-g6 |
| grammar | articles-determiners | 6 | articles-determiners-g1, articles-determiners-g2, articles-determiners-g3, articles-determiners-g4, articles-determiners-g5, articles-determiners-g6 |
| grammar | nouns-plurals | 6 | nouns-plurals-g1, nouns-plurals-g2, nouns-plurals-g3, nouns-plurals-g4, nouns-plurals-g5, nouns-plurals-g6 |
| grammar | adjectives-adverbs | 6 | adjectives-adverbs-g1, adjectives-adverbs-g2, adjectives-adverbs-g3, adjectives-adverbs-g4, adjectives-adverbs-g5, adjectives-adverbs-g6 |
| grammar | prepositions | 6 | prepositions-g1, prepositions-g2, prepositions-g3, prepositions-g4, prepositions-g5, prepositions-g6 |
| grammar | modals | 6 | modals-g1, modals-g2, modals-g3, modals-g4, modals-g5, modals-g6 |
| grammar | questions-there-have | 6 | questions-there-have-g1, questions-there-have-g2, questions-there-have-g3, questions-there-have-g4, questions-there-have-g5, questions-there-have-g6 |
| grammar | connectors-conditionals | 5 | connectors-conditionals-g1, connectors-conditionals-g2, connectors-conditionals-g3, connectors-conditionals-g4, connectors-conditionals-g5 |
| grammar | advanced-structures | 6 | advanced-structures-g1, advanced-structures-g2, advanced-structures-g3, advanced-structures-g4, advanced-structures-g5, advanced-structures-g6 |
| grammar | writing-basics | 6 | writing-basics-g1, writing-basics-g2, writing-basics-g3, writing-basics-g4, writing-basics-g5, writing-basics-g6 |
| grammar | auxiliaries-short-answers | 6 | auxiliaries-short-answers-g1, auxiliaries-short-answers-g2, auxiliaries-short-answers-g3, auxiliaries-short-answers-g4, auxiliaries-short-answers-g5, auxiliaries-short-answers-g6 |
| grammar | relative-clauses | 6 | relative-clauses-g1, relative-clauses-g2, relative-clauses-g3, relative-clauses-g4, relative-clauses-g5, relative-clauses-g6 |
| grammar | passive-voice | 6 | passive-voice-g1, passive-voice-g2, passive-voice-g3, passive-voice-g4, passive-voice-g5, passive-voice-g6 |
| grammar | reported-speech | 6 | reported-speech-g1, reported-speech-g2, reported-speech-g3, reported-speech-g4, reported-speech-g5, reported-speech-g6 |
| grammar | verb-patterns | 6 | verb-patterns-g1, verb-patterns-g2, verb-patterns-g3, verb-patterns-g4, verb-patterns-g5, verb-patterns-g6 |
| grammar | phrasal-verbs | 6 | phrasal-verbs-g1, phrasal-verbs-g2, phrasal-verbs-g3, phrasal-verbs-g4, phrasal-verbs-g5, phrasal-verbs-g6 |
| grammar | conditionals-in-depth | 6 | conditionals-in-depth-g1, conditionals-in-depth-g2, conditionals-in-depth-g3, conditionals-in-depth-g4, conditionals-in-depth-g5, conditionals-in-depth-g6 |
| grammar | modals-deduction | 6 | modals-deduction-g1, modals-deduction-g2, modals-deduction-g3, modals-deduction-g4, modals-deduction-g5, modals-deduction-g6 |
| tenses | present-simple | 12 | present-simple-practice-1, present-simple-practice-2, present-simple-practice-3, present-simple-practice-4, present-simple-practice-5, present-simple-practice-6, present-simple-practice-7, present-simple-practice-8, present-simple-practice-9, present-simple-practice-10, present-simple-practice-11, present-simple-practice-12 |
| tenses | past-simple | 12 | past-simple-practice-1, past-simple-practice-2, past-simple-practice-3, past-simple-practice-4, past-simple-practice-5, past-simple-practice-6, past-simple-practice-7, past-simple-practice-8, past-simple-practice-9, past-simple-practice-10, past-simple-practice-11, past-simple-practice-12 |
| tenses | future-simple | 12 | future-simple-practice-1, future-simple-practice-2, future-simple-practice-3, future-simple-practice-4, future-simple-practice-5, future-simple-practice-6, future-simple-practice-7, future-simple-practice-8, future-simple-practice-9, future-simple-practice-10, future-simple-practice-11, future-simple-practice-12 |
| tenses | present-continuous | 9 | present-continuous-practice-1, present-continuous-practice-2, present-continuous-practice-3, present-continuous-practice-4, present-continuous-practice-5, present-continuous-practice-6, present-continuous-practice-7, present-continuous-practice-8, present-continuous-practice-9 |
| tenses | past-continuous | 9 | past-continuous-practice-1, past-continuous-practice-2, past-continuous-practice-3, past-continuous-practice-4, past-continuous-practice-5, past-continuous-practice-6, past-continuous-practice-7, past-continuous-practice-8, past-continuous-practice-9 |
| tenses | future-continuous | 9 | future-continuous-practice-1, future-continuous-practice-2, future-continuous-practice-3, future-continuous-practice-4, future-continuous-practice-5, future-continuous-practice-6, future-continuous-practice-7, future-continuous-practice-8, future-continuous-practice-9 |
| tenses | present-perfect | 9 | present-perfect-practice-1, present-perfect-practice-2, present-perfect-practice-3, present-perfect-practice-4, present-perfect-practice-5, present-perfect-practice-6, present-perfect-practice-7, present-perfect-practice-8, present-perfect-practice-9 |
| tenses | past-perfect | 9 | past-perfect-practice-1, past-perfect-practice-2, past-perfect-practice-3, past-perfect-practice-4, past-perfect-practice-5, past-perfect-practice-6, past-perfect-practice-7, past-perfect-practice-8, past-perfect-practice-9 |
| tenses | future-perfect | 9 | future-perfect-practice-1, future-perfect-practice-2, future-perfect-practice-3, future-perfect-practice-4, future-perfect-practice-5, future-perfect-practice-6, future-perfect-practice-7, future-perfect-practice-8, future-perfect-practice-9 |
| tenses | present-perfect-continuous | 9 | present-perfect-continuous-practice-1, present-perfect-continuous-practice-2, present-perfect-continuous-practice-3, present-perfect-continuous-practice-4, present-perfect-continuous-practice-5, present-perfect-continuous-practice-6, present-perfect-continuous-practice-7, present-perfect-continuous-practice-8, present-perfect-continuous-practice-9 |
| tenses | past-perfect-continuous | 9 | past-perfect-continuous-practice-1, past-perfect-continuous-practice-2, past-perfect-continuous-practice-3, past-perfect-continuous-practice-4, past-perfect-continuous-practice-5, past-perfect-continuous-practice-6, past-perfect-continuous-practice-7, past-perfect-continuous-practice-8, past-perfect-continuous-practice-9 |
| tenses | future-perfect-continuous | 9 | future-perfect-continuous-practice-1, future-perfect-continuous-practice-2, future-perfect-continuous-practice-3, future-perfect-continuous-practice-4, future-perfect-continuous-practice-5, future-perfect-continuous-practice-6, future-perfect-continuous-practice-7, future-perfect-continuous-practice-8, future-perfect-continuous-practice-9 |
| tenseLabs | identifier / present-simple | 1 | tl-identifier-001 |
| tenseLabs | identifier / past-simple | 1 | tl-identifier-002 |
| tenseLabs | identifier / future-simple | 1 | tl-identifier-003 |
| tenseLabs | identifier / present-continuous | 1 | tl-identifier-004 |
| tenseLabs | identifier / past-continuous | 1 | tl-identifier-005 |
| tenseLabs | identifier / future-continuous | 1 | tl-identifier-006 |
| tenseLabs | identifier / present-perfect | 1 | tl-identifier-007 |
| tenseLabs | identifier / past-perfect | 1 | tl-identifier-008 |
| tenseLabs | identifier / future-perfect | 1 | tl-identifier-009 |
| tenseLabs | identifier / present-perfect-continuous | 1 | tl-identifier-010 |
| tenseLabs | identifier / past-perfect-continuous | 1 | tl-identifier-011 |
| tenseLabs | identifier / future-perfect-continuous | 1 | tl-identifier-012 |
| tenseLabs | selector / present-simple | 6 | tl-selector-001, tl-selector-002, tl-selector-003, tl-selector-004, tl-selector-005, tl-selector-006 |
| tenseLabs | selector / past-simple | 6 | tl-selector-007, tl-selector-008, tl-selector-009, tl-selector-010, tl-selector-011, tl-selector-012 |
| tenseLabs | selector / future-simple | 6 | tl-selector-013, tl-selector-014, tl-selector-015, tl-selector-016, tl-selector-017, tl-selector-018 |
| tenseLabs | selector / present-continuous | 1 | tl-selector-019 |
| tenseLabs | selector / past-continuous | 1 | tl-selector-020 |
| tenseLabs | selector / future-continuous | 1 | tl-selector-021 |
| tenseLabs | selector / present-perfect | 1 | tl-selector-022 |
| tenseLabs | selector / past-perfect | 1 | tl-selector-023 |
| tenseLabs | selector / future-perfect | 1 | tl-selector-024 |
| tenseLabs | selector / present-perfect-continuous | 1 | tl-selector-025 |
| tenseLabs | selector / past-perfect-continuous | 1 | tl-selector-026 |
| tenseLabs | selector / future-perfect-continuous | 1 | tl-selector-027 |
| tenseLabs | mistakes / present-simple | 5 | tl-mistakes-001, tl-mistakes-002, tl-mistakes-003, tl-mistakes-004, tl-mistakes-005 |
| tenseLabs | mistakes / past-simple | 5 | tl-mistakes-006, tl-mistakes-007, tl-mistakes-008, tl-mistakes-009, tl-mistakes-010 |
| tenseLabs | mistakes / future-simple | 5 | tl-mistakes-011, tl-mistakes-012, tl-mistakes-013, tl-mistakes-014, tl-mistakes-015 |
| tenseLabs | mistakes / present-continuous | 1 | tl-mistakes-016 |
| tenseLabs | mistakes / past-continuous | 1 | tl-mistakes-017 |
| tenseLabs | mistakes / future-continuous | 1 | tl-mistakes-018 |
| tenseLabs | mistakes / present-perfect | 1 | tl-mistakes-019 |
| tenseLabs | mistakes / past-perfect | 1 | tl-mistakes-020 |
| tenseLabs | mistakes / future-perfect | 1 | tl-mistakes-021 |
| tenseLabs | mistakes / present-perfect-continuous | 1 | tl-mistakes-022 |
| tenseLabs | mistakes / past-perfect-continuous | 1 | tl-mistakes-023 |
| tenseLabs | mistakes / future-perfect-continuous | 1 | tl-mistakes-024 |
| tenseLabs | machine / past-simple | 4 | tl-machine-001, tl-machine-002, tl-machine-003, tl-machine-004 |
| tenseLabs | machine / future-simple | 7 | tl-machine-005, tl-machine-006, tl-machine-007, tl-machine-008, tl-machine-013, tl-machine-014, tl-machine-015 |
| tenseLabs | machine / present-simple | 5 | tl-machine-009, tl-machine-010, tl-machine-011, tl-machine-012, tl-machine-016 |
| tenseLabs | machine / past-continuous | 1 | tl-machine-017 |
| tenseLabs | machine / future-continuous | 1 | tl-machine-018 |
| tenseLabs | machine / present-continuous | 1 | tl-machine-019 |
| tenseLabs | machine / future-perfect | 1 | tl-machine-020 |
| tenseLabs | machine / past-perfect | 1 | tl-machine-021 |
| tenseLabs | machine / present-perfect | 1 | tl-machine-022 |
| tenseLabs | machine / future-perfect-continuous | 1 | tl-machine-023 |
| tenseLabs | machine / past-perfect-continuous | 1 | tl-machine-024 |
| bank | deep-present-simple | 6 | deep-present-simple-g1, deep-present-simple-g2, deep-present-simple-g3, deep-present-simple-w1, deep-present-simple-w2, deep-present-simple-p1 |
| bank | deep-past-simple | 6 | deep-past-simple-g1, deep-past-simple-g2, deep-past-simple-g3, deep-past-simple-w1, deep-past-simple-w2, deep-past-simple-p1 |
| bank | deep-future-simple | 6 | deep-future-simple-g1, deep-future-simple-g2, deep-future-simple-g3, deep-future-simple-w1, deep-future-simple-w2, deep-future-simple-p1 |
| bank | deep-present-continuous | 6 | deep-present-continuous-g1, deep-present-continuous-g2, deep-present-continuous-g3, deep-present-continuous-w1, deep-present-continuous-w2, deep-present-continuous-p1 |
| bank | deep-past-continuous | 6 | deep-past-continuous-g1, deep-past-continuous-g2, deep-past-continuous-g3, deep-past-continuous-w1, deep-past-continuous-w2, deep-past-continuous-p1 |
| bank | deep-future-continuous | 6 | deep-future-continuous-g1, deep-future-continuous-g2, deep-future-continuous-g3, deep-future-continuous-w1, deep-future-continuous-w2, deep-future-continuous-p1 |
| bank | deep-present-perfect | 6 | deep-present-perfect-g1, deep-present-perfect-g2, deep-present-perfect-g3, deep-present-perfect-w1, deep-present-perfect-w2, deep-present-perfect-p1 |
| bank | deep-past-perfect | 6 | deep-past-perfect-g1, deep-past-perfect-g2, deep-past-perfect-g3, deep-past-perfect-w1, deep-past-perfect-w2, deep-past-perfect-p1 |
| bank | deep-future-perfect | 6 | deep-future-perfect-g1, deep-future-perfect-g2, deep-future-perfect-g3, deep-future-perfect-w1, deep-future-perfect-w2, deep-future-perfect-p1 |
| bank | deep-present-perfect-continuous | 6 | deep-present-perfect-continuous-g1, deep-present-perfect-continuous-g2, deep-present-perfect-continuous-g3, deep-present-perfect-continuous-w1, deep-present-perfect-continuous-w2, deep-present-perfect-continuous-p1 |
| bank | deep-past-perfect-continuous | 6 | deep-past-perfect-continuous-g1, deep-past-perfect-continuous-g2, deep-past-perfect-continuous-g3, deep-past-perfect-continuous-w1, deep-past-perfect-continuous-w2, deep-past-perfect-continuous-p1 |
| bank | deep-future-perfect-continuous | 6 | deep-future-perfect-continuous-g1, deep-future-perfect-continuous-g2, deep-future-perfect-continuous-g3, deep-future-perfect-continuous-w1, deep-future-perfect-continuous-w2, deep-future-perfect-continuous-p1 |
| bank | workshop-present-simple | 12 | workshop-present-simple-w1, workshop-present-simple-w2, workshop-present-simple-w3, workshop-present-simple-w4, workshop-present-simple-w5, workshop-present-simple-w6, workshop-present-simple-w7, workshop-present-simple-w8, workshop-present-simple-c9, workshop-present-simple-c10, workshop-present-simple-c11, workshop-present-simple-c12 |
| bank | workshop-past-simple | 12 | workshop-past-simple-w1, workshop-past-simple-w2, workshop-past-simple-w3, workshop-past-simple-w4, workshop-past-simple-w5, workshop-past-simple-w6, workshop-past-simple-w7, workshop-past-simple-w8, workshop-past-simple-c9, workshop-past-simple-c10, workshop-past-simple-c11, workshop-past-simple-c12 |
| bank | workshop-future-simple | 12 | workshop-future-simple-w1, workshop-future-simple-w2, workshop-future-simple-w3, workshop-future-simple-w4, workshop-future-simple-w5, workshop-future-simple-w6, workshop-future-simple-w7, workshop-future-simple-w8, workshop-future-simple-c9, workshop-future-simple-c10, workshop-future-simple-c11, workshop-future-simple-c12 |
| bank | workshop-present-continuous | 12 | workshop-present-continuous-w1, workshop-present-continuous-w2, workshop-present-continuous-w3, workshop-present-continuous-w4, workshop-present-continuous-w5, workshop-present-continuous-w6, workshop-present-continuous-w7, workshop-present-continuous-w8, workshop-present-continuous-c9, workshop-present-continuous-c10, workshop-present-continuous-c11, workshop-present-continuous-c12 |
| bank | workshop-past-continuous | 12 | workshop-past-continuous-w1, workshop-past-continuous-w2, workshop-past-continuous-w3, workshop-past-continuous-w4, workshop-past-continuous-w5, workshop-past-continuous-w6, workshop-past-continuous-w7, workshop-past-continuous-w8, workshop-past-continuous-c9, workshop-past-continuous-c10, workshop-past-continuous-c11, workshop-past-continuous-c12 |
| bank | workshop-future-continuous | 12 | workshop-future-continuous-w1, workshop-future-continuous-w2, workshop-future-continuous-w3, workshop-future-continuous-w4, workshop-future-continuous-w5, workshop-future-continuous-w6, workshop-future-continuous-w7, workshop-future-continuous-w8, workshop-future-continuous-c9, workshop-future-continuous-c10, workshop-future-continuous-c11, workshop-future-continuous-c12 |
| bank | workshop-present-perfect | 12 | workshop-present-perfect-w1, workshop-present-perfect-w2, workshop-present-perfect-w3, workshop-present-perfect-w4, workshop-present-perfect-w5, workshop-present-perfect-w6, workshop-present-perfect-w7, workshop-present-perfect-w8, workshop-present-perfect-c9, workshop-present-perfect-c10, workshop-present-perfect-c11, workshop-present-perfect-c12 |
| bank | workshop-past-perfect | 12 | workshop-past-perfect-w1, workshop-past-perfect-w2, workshop-past-perfect-w3, workshop-past-perfect-w4, workshop-past-perfect-w5, workshop-past-perfect-w6, workshop-past-perfect-w7, workshop-past-perfect-w8, workshop-past-perfect-c9, workshop-past-perfect-c10, workshop-past-perfect-c11, workshop-past-perfect-c12 |
| bank | workshop-future-perfect | 12 | workshop-future-perfect-w1, workshop-future-perfect-w2, workshop-future-perfect-w3, workshop-future-perfect-w4, workshop-future-perfect-w5, workshop-future-perfect-w6, workshop-future-perfect-w7, workshop-future-perfect-w8, workshop-future-perfect-c9, workshop-future-perfect-c10, workshop-future-perfect-c11, workshop-future-perfect-c12 |
| bank | workshop-present-perfect-continuous | 12 | workshop-present-perfect-continuous-w1, workshop-present-perfect-continuous-w2, workshop-present-perfect-continuous-w3, workshop-present-perfect-continuous-w4, workshop-present-perfect-continuous-w5, workshop-present-perfect-continuous-w6, workshop-present-perfect-continuous-w7, workshop-present-perfect-continuous-w8, workshop-present-perfect-continuous-c9, workshop-present-perfect-continuous-c10, workshop-present-perfect-continuous-c11, workshop-present-perfect-continuous-c12 |
| bank | workshop-past-perfect-continuous | 12 | workshop-past-perfect-continuous-w1, workshop-past-perfect-continuous-w2, workshop-past-perfect-continuous-w3, workshop-past-perfect-continuous-w4, workshop-past-perfect-continuous-w5, workshop-past-perfect-continuous-w6, workshop-past-perfect-continuous-w7, workshop-past-perfect-continuous-w8, workshop-past-perfect-continuous-c9, workshop-past-perfect-continuous-c10, workshop-past-perfect-continuous-c11, workshop-past-perfect-continuous-c12 |
| bank | workshop-future-perfect-continuous | 12 | workshop-future-perfect-continuous-w1, workshop-future-perfect-continuous-w2, workshop-future-perfect-continuous-w3, workshop-future-perfect-continuous-w4, workshop-future-perfect-continuous-w5, workshop-future-perfect-continuous-w6, workshop-future-perfect-continuous-w7, workshop-future-perfect-continuous-w8, workshop-future-perfect-continuous-c9, workshop-future-perfect-continuous-c10, workshop-future-perfect-continuous-c11, workshop-future-perfect-continuous-c12 |
| bank | contrast-articles-reference | 8 | contrast-articles-reference-g1, contrast-articles-reference-g2, contrast-articles-reference-g3, contrast-articles-reference-g4, contrast-articles-reference-g5, contrast-articles-reference-g6, contrast-articles-reference-g7, contrast-articles-reference-g8 |
| bank | contrast-pronoun-reference | 8 | contrast-pronoun-reference-g1, contrast-pronoun-reference-g2, contrast-pronoun-reference-g3, contrast-pronoun-reference-g4, contrast-pronoun-reference-g5, contrast-pronoun-reference-g6, contrast-pronoun-reference-g7, contrast-pronoun-reference-g8 |
| bank | contrast-quantities-contrast | 8 | contrast-quantities-contrast-g1, contrast-quantities-contrast-g2, contrast-quantities-contrast-g3, contrast-quantities-contrast-g4, contrast-quantities-contrast-g5, contrast-quantities-contrast-g6, contrast-quantities-contrast-g7, contrast-quantities-contrast-g8 |
| bank | contrast-comparison-degree | 8 | contrast-comparison-degree-g1, contrast-comparison-degree-g2, contrast-comparison-degree-g3, contrast-comparison-degree-g4, contrast-comparison-degree-g5, contrast-comparison-degree-g6, contrast-comparison-degree-g7, contrast-comparison-degree-g8 |
| bank | contrast-relative-clauses | 8 | contrast-relative-clauses-g1, contrast-relative-clauses-g2, contrast-relative-clauses-g3, contrast-relative-clauses-g4, contrast-relative-clauses-g5, contrast-relative-clauses-g6, contrast-relative-clauses-g7, contrast-relative-clauses-g8 |
| bank | contrast-passive-reporting | 8 | contrast-passive-reporting-g1, contrast-passive-reporting-g2, contrast-passive-reporting-g3, contrast-passive-reporting-g4, contrast-passive-reporting-g5, contrast-passive-reporting-g6, contrast-passive-reporting-g7, contrast-passive-reporting-g8 |
| bank | contrast-reported-questions | 8 | contrast-reported-questions-g1, contrast-reported-questions-g2, contrast-reported-questions-g3, contrast-reported-questions-g4, contrast-reported-questions-g5, contrast-reported-questions-g6, contrast-reported-questions-g7, contrast-reported-questions-g8 |
| bank | contrast-conditional-meaning | 8 | contrast-conditional-meaning-g1, contrast-conditional-meaning-g2, contrast-conditional-meaning-g3, contrast-conditional-meaning-g4, contrast-conditional-meaning-g5, contrast-conditional-meaning-g6, contrast-conditional-meaning-g7, contrast-conditional-meaning-g8 |
| bank | contrast-hedging-modality | 8 | contrast-hedging-modality-g1, contrast-hedging-modality-g2, contrast-hedging-modality-g3, contrast-hedging-modality-g4, contrast-hedging-modality-g5, contrast-hedging-modality-g6, contrast-hedging-modality-g7, contrast-hedging-modality-g8 |
| bank | contrast-inversion-emphasis | 8 | contrast-inversion-emphasis-g1, contrast-inversion-emphasis-g2, contrast-inversion-emphasis-g3, contrast-inversion-emphasis-g4, contrast-inversion-emphasis-g5, contrast-inversion-emphasis-g6, contrast-inversion-emphasis-g7, contrast-inversion-emphasis-g8 |
| bank | contrast-cohesion-register | 8 | contrast-cohesion-register-g1, contrast-cohesion-register-g2, contrast-cohesion-register-g3, contrast-cohesion-register-g4, contrast-cohesion-register-g5, contrast-cohesion-register-g6, contrast-cohesion-register-g7, contrast-cohesion-register-g8 |
| bank | application-demonstratives-commands | 8 | application-demonstratives-commands-w1, application-demonstratives-commands-w2, application-demonstratives-commands-w3, application-demonstratives-commands-w4, application-demonstratives-commands-c5, application-demonstratives-commands-c6, application-demonstratives-commands-c7, application-demonstratives-commands-c8 |
| bank | application-basic-questions | 8 | application-basic-questions-w1, application-basic-questions-w2, application-basic-questions-w3, application-basic-questions-w4, application-basic-questions-c5, application-basic-questions-c6, application-basic-questions-c7, application-basic-questions-c8 |
| bank | application-time-place-prepositions | 8 | application-time-place-prepositions-w1, application-time-place-prepositions-w2, application-time-place-prepositions-w3, application-time-place-prepositions-w4, application-time-place-prepositions-c5, application-time-place-prepositions-c6, application-time-place-prepositions-c7, application-time-place-prepositions-c8 |
| bank | application-possessive-reference | 8 | application-possessive-reference-w1, application-possessive-reference-w2, application-possessive-reference-w3, application-possessive-reference-w4, application-possessive-reference-c5, application-possessive-reference-c6, application-possessive-reference-c7, application-possessive-reference-c8 |
| bank | application-requests-ability | 8 | application-requests-ability-w1, application-requests-ability-w2, application-requests-ability-w3, application-requests-ability-w4, application-requests-ability-c5, application-requests-ability-c6, application-requests-ability-c7, application-requests-ability-c8 |
| bank | application-verb-complements | 8 | application-verb-complements-w1, application-verb-complements-w2, application-verb-complements-w3, application-verb-complements-w4, application-verb-complements-c5, application-verb-complements-c6, application-verb-complements-c7, application-verb-complements-c8 |
| bank | application-adverb-position | 8 | application-adverb-position-w1, application-adverb-position-w2, application-adverb-position-w3, application-adverb-position-w4, application-adverb-position-c5, application-adverb-position-c6, application-adverb-position-c7, application-adverb-position-c8 |
| bank | application-object-questions | 8 | application-object-questions-w1, application-object-questions-w2, application-object-questions-w3, application-object-questions-w4, application-object-questions-c5, application-object-questions-c6, application-object-questions-c7, application-object-questions-c8 |
| bank | application-causative-service | 8 | application-causative-service-w1, application-causative-service-w2, application-causative-service-w3, application-causative-service-w4, application-causative-service-c5, application-causative-service-c6, application-causative-service-c7, application-causative-service-c8 |
| bank | application-gerund-meaning | 8 | application-gerund-meaning-w1, application-gerund-meaning-w2, application-gerund-meaning-w3, application-gerund-meaning-w4, application-gerund-meaning-c5, application-gerund-meaning-c6, application-gerund-meaning-c7, application-gerund-meaning-c8 |
| bank | application-modal-past | 8 | application-modal-past-w1, application-modal-past-w2, application-modal-past-w3, application-modal-past-w4, application-modal-past-c5, application-modal-past-c6, application-modal-past-c7, application-modal-past-c8 |
| bank | application-phrasal-syntax | 8 | application-phrasal-syntax-w1, application-phrasal-syntax-w2, application-phrasal-syntax-w3, application-phrasal-syntax-w4, application-phrasal-syntax-c5, application-phrasal-syntax-c6, application-phrasal-syntax-c7, application-phrasal-syntax-c8 |
| bank | application-wish-regret | 8 | application-wish-regret-w1, application-wish-regret-w2, application-wish-regret-w3, application-wish-regret-w4, application-wish-regret-c5, application-wish-regret-c6, application-wish-regret-c7, application-wish-regret-c8 |
| bank | application-participle-clauses | 8 | application-participle-clauses-w1, application-participle-clauses-w2, application-participle-clauses-w3, application-participle-clauses-w4, application-participle-clauses-c5, application-participle-clauses-c6, application-participle-clauses-c7, application-participle-clauses-c8 |
| bank | application-advanced-linking | 8 | application-advanced-linking-w1, application-advanced-linking-w2, application-advanced-linking-w3, application-advanced-linking-w4, application-advanced-linking-c5, application-advanced-linking-c6, application-advanced-linking-c7, application-advanced-linking-c8 |
| bank | skills-register | 3 | skills-register-v1, skills-register-v3, skills-register-o1 |
| bank | skills-home-routine | 3 | skills-home-routine-v1, skills-home-routine-v3, skills-home-routine-o1 |
| bank | skills-travel-change | 3 | skills-travel-change-v1, skills-travel-change-v3, skills-travel-change-o1 |
| bank | skills-team-message | 3 | skills-team-message-v1, skills-team-message-v3, skills-team-message-o1 |
| bank | skills-complaint-resolution | 3 | skills-complaint-resolution-v1, skills-complaint-resolution-v3, skills-complaint-resolution-o1 |
| bank | skills-evidence-opinion | 3 | skills-evidence-opinion-v1, skills-evidence-opinion-v3, skills-evidence-opinion-o1 |
| bank | skills-name-badge | 2 | skills-name-badge-v2, skills-name-badge-o1 |
| bank | skills-classroom-kit | 2 | skills-classroom-kit-v2, skills-classroom-kit-o1 |
| bank | skills-family-card | 2 | skills-family-card-v2, skills-family-card-o1 |
| bank | skills-daily-schedule | 2 | skills-daily-schedule-v2, skills-daily-schedule-o1 |
| bank | skills-new-flat | 2 | skills-new-flat-v2, skills-new-flat-o1 |
| bank | skills-weather-clothes | 2 | skills-weather-clothes-v2, skills-weather-clothes-o1 |
| bank | skills-weekend-message | 2 | skills-weekend-message-v2, skills-weekend-message-o1 |
| bank | skills-event-invitation | 2 | skills-event-invitation-v2, skills-event-invitation-o1 |
| bank | skills-community-services | 2 | skills-community-services-v2, skills-community-services-o1 |
| bank | skills-job-experience | 2 | skills-job-experience-v2, skills-job-experience-o1 |
| bank | skills-volunteer-project | 2 | skills-volunteer-project-v2, skills-volunteer-project-o1 |
| bank | skills-travel-disruption | 2 | skills-travel-disruption-v2, skills-travel-disruption-o1 |
| bank | skills-digital-check | 2 | skills-digital-check-v2, skills-digital-check-o1 |
| bank | skills-team-negotiation | 2 | skills-team-negotiation-v2, skills-team-negotiation-o1 |
| bank | skills-project-status | 2 | skills-project-status-v2, skills-project-status-o1 |
| bank | skills-evidence-argument | 2 | skills-evidence-argument-v2, skills-evidence-argument-o1 |
| bank | skills-public-debate | 2 | skills-public-debate-v2, skills-public-debate-o1 |
| bank | skills-formal-resolution | 2 | skills-formal-resolution-v2, skills-formal-resolution-o1 |
| bank | extended-market-list | 2 | extended-market-list-g2, extended-market-list-g3 |
| bank | extended-signs-building | 2 | extended-signs-building-g2, extended-signs-building-g3 |
| bank | extended-club-notice | 2 | extended-club-notice-g2, extended-club-notice-g3 |
| bank | extended-lost-property | 2 | extended-lost-property-g2, extended-lost-property-g3 |
| bank | extended-recipe-swap | 2 | extended-recipe-swap-g2, extended-recipe-swap-g3 |
| bank | extended-museum-visit | 2 | extended-museum-visit-g2, extended-museum-visit-g3 |
| bank | extended-repair-brief | 2 | extended-repair-brief-g2, extended-repair-brief-g3 |
| bank | extended-school-exchange | 2 | extended-school-exchange-g2, extended-school-exchange-g3 |
| bank | extended-energy-choice | 2 | extended-energy-choice-g2, extended-energy-choice-g3 |
| bank | extended-volunteer-conflict | 2 | extended-volunteer-conflict-g2, extended-volunteer-conflict-g3 |
| bank | extended-data-privacy | 2 | extended-data-privacy-g2, extended-data-privacy-g3 |
| bank | extended-news-framing | 2 | extended-news-framing-g2, extended-news-framing-g3 |
| bank | culture-workshop-board | 1 | culture-workshop-board-g2 |
| bank | culture-pet-tags | 1 | culture-pet-tags-g2 |
| bank | culture-park-map | 1 | culture-park-map-g2 |
| bank | culture-film-programme | 1 | culture-film-programme-g1 |
| bank | culture-sports-centre | 1 | culture-sports-centre-g1 |
| bank | culture-train-options | 1 | culture-train-options-g1 |
| bank | culture-photo-exhibition | 1 | culture-photo-exhibition-g1 |
| bank | culture-bike-hire | 1 | culture-bike-hire-g1 |
| bank | culture-community-garden | 1 | culture-community-garden-g1 |
| bank | culture-oral-history | 1 | culture-oral-history-g1 |
| bank | culture-nature-trail | 1 | culture-nature-trail-g1 |
| bank | culture-apprentice-journey | 1 | culture-apprentice-journey-g1 |
| bank | culture-heritage-display | 1 | culture-heritage-display-g1 |
| bank | culture-repair-cafe | 1 | culture-repair-cafe-g1 |
| bank | culture-music-review | 1 | culture-music-review-g1 |
| bank | culture-unreliable-narrator | 1 | culture-unreliable-narrator-g2 |
| bank | culture-urban-shade | 1 | culture-urban-shade-g2 |
| bank | culture-science-communication | 1 | culture-science-communication-g1 |
| bank | checkpoint-Pre-A1 | 3 | checkpoint-Pre-A1-g1, checkpoint-Pre-A1-g2, checkpoint-Pre-A1-g4 |
| bank | checkpoint-A1 | 3 | checkpoint-A1-g1, checkpoint-A1-g2, checkpoint-A1-g4 |
| bank | checkpoint-A2 | 3 | checkpoint-A2-g1, checkpoint-A2-g2, checkpoint-A2-g3 |
| bank | checkpoint-B1 | 3 | checkpoint-B1-g1, checkpoint-B1-g2, checkpoint-B1-g3 |
| bank | checkpoint-B1+ | 3 | checkpoint-B1+-g1, checkpoint-B1+-g2, checkpoint-B1+-g4 |
| bank | checkpoint-B2 | 3 | checkpoint-B2-g1, checkpoint-B2-g2, checkpoint-B2-g3 |
