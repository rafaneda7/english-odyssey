# Basic English Academy — increment 01

Base: db678d3f50e00d6fa28a37c801a8f8e426570b6b. The existing curriculum, store, world, expeditions and audio are not replaced. Thematic mapping is a many-to-many view, not a save migration. The old explicit regional routes remain supported, and state.level remains internal for the old workshops. Existing lesson IDs and task/word array positions remain unchanged.

## Mapping

| Legacy ID | Stage | Topics |
|---|---:|---|
| first-hello | 1 | foundations, everyday, speaking |
| colours-and-numbers | 1 | foundations, vocabulary |
| find-the-well | 7 | everyday, grammar, listening |
| market-please | 7 | everyday, vocabulary, speaking |
| kingdom-neighbours | 2 | foundations, grammar, present-simple |
| kingdom-timetable | 3 | present-simple, everyday, listening |
| valley-footprints | 4 | past-simple, reading |
| valley-crossing | 5 | future-simple, everyday |
| city-witness | 6 | grammar, past-simple, speaking |
| city-floodgate | 8 | grammar, writing |
| highlands-accounts | 8 | grammar, reading |
| highlands-agreement | 8 | grammar, speaking |
| citadel-evidence | 8 | grammar, reading |
| citadel-council | 8 | grammar, writing |

## Batch 01 audit (local execution, 2026-12-08)
132 files; 6 new lessons; 60 practice tasks + 30 lesson-check items + 24 unit assessment items; 65 vocabulary entries; 3 unit assessments; 6 quest proposals; 100 MP3. ZIP CRC, original Python validator, JSON schema, unique IDs, prerequisites, SHA-256 and positive durations passed. Human pronunciation and semantic review not established. The native projection contains only 42 practice tasks and is not full integration. Batch files not yet imported into the branch; preserve the rich original and use a dedicated activity adapter. Container cannot resolve github.com, so no full checkout/browser test was executed at this stage.

## Status
Implemented: topic navigation, recommended path, continuation, progress by topic, practice/assessment hubs with legacy routes. The map is a first classification, not a certification of skill. Pending: full batch integration, tense courses and labs, detailed mastery model, new quests, responsive/browser QA, expanded bank. No merge or deployment.

## Increment 02 — Tenses

12 introductory courses with examples, explanations, practice and conjugation tables; 63 original multiple-choice practice questions (36 simple, 27 remaining), 15 curated verbs and 3 interactive routes (tense course, pillars comparison, guided conjugator). Actual executed checks in the authoring environment: 15 expected conjugations, stative guard, 3528 generated non-blocked combinations checked structurally, course count and option uniqueness. Node/browser regression suite has not been run. The bank is not the final 2,400 target; per-tense mastery and 100 irregular verbs, advanced labs, full rubrics and content import remain pending. No new paid service.

## Increment 03 — verified batch integration

The branch contains 116 files in dist/curriculum/expansion/batch-01: 6 modular lessons, 3 unit assessment files, 100 MP3, vocabulary, original historical map and manifest, schemas and generated catalog. Git blob hashes were compared with local byte hashes before adding the tree. The aggregate file is not a second runtime source. The UI loads modular lessons on demand, supports exact choice/listening/reading, controlled writing, token order, matching, and explicit self-rubric for writing/speaking/dialogue. No automatic grading of free production. Task attempts and session results are stored under learning.curriculumBatch01; old keys and game XP are unchanged. Vocabulary has a separate linked view with stable-ID review and excludes exact duplicates of legacy pairs. Proposals of 6 quests are shown as inactive, not connected to the game. Existing unit and lesson arrays are untouched. Full browser/audio playback/old-save QA remains pending. Authoring checks exercised 90 controlled and 24 rubric tasks, 9 assessment policies, normalization and review examples. Original ZIP validator passed separately.

## Increment 04 — Foundations and Grammar

14 shared foundation/grammar topic pages, 83 original controlled practice activities, bilingual examples and explanations, essential vs enrichment grouping, sentence component labels and separate persisted topic practice results. Home emphasizes learning first. These are first substantive units, not an exhaustive grammar syllabus. Audio uses the original resolver/native speech fallback. Content QA: structural uniqueness and options checked in authoring; full Node and browser suite pending.


### Biblioteca de verbos irregulares
107 fichas con base, pasado, participio, significado, IPA británico de la base, ejemplos bilingües y audio del navegador. Búsqueda, filtro por patrones y práctica escrita con repetición espaciada en `learning.irregularVerbs`. No contiene MP3 nuevos ni IPA completo de todas las formas. Pruebas unitarias añadidas; pendiente ejecución integral en navegador.


## Estado de entrega — revisión del 8 de diciembre de 2026

- La rama contiene navegación temática, 12 introducciones a tiempos verbales, 14 unidades de gramática, 146 preguntas nuevas, 107 fichas de verbos y el lote 01 con 114 actividades/preguntas y 100 MP3. Las seis propuestas de misiones aún no son jugables.
- Se comprobaron los módulos publicados de temas, tiempos, gramática y verbos mediante ejecución de sus pruebas lógicas en un entorno JavaScript V8 con adaptador de módulos y aserciones; pasaron. También pasó una simulación de persistencia, recarga y conservación de XP usando el código publicado de store.js con almacenamiento en memoria.
- Se ejecutaron comprobaciones Node del adaptador del lote 01 en la copia de trabajo local, incluidos los hashes de los 100 MP3, y la validación original del ZIP. Los archivos importados se verificaron por hash Git.
- Se añadieron tests reproducibles de Node y rutas de navegador. La ejecución integral de npm test y las pruebas reales de navegador no se han realizado contra un checkout de la rama: el entorno no puede resolver github.com para clonar. Tampoco se verificaron por audición humana todos los audios ni la calidad lingüística mediante un revisor independiente.
- No se ha modificado main ni publicado una release. No se recomienda fusionar sin revisar las limitaciones. El objetivo de 2.400 ejercicios, los laboratorios avanzados, las nuevas misiones jugables, la expansión de las cuatro destrezas y la evaluación comunicativa exhaustiva siguen pendientes.

## Incremento: Interactive Tense Labs

Cuatro rutas funcionales nuevas, reutilizando el motor de prácticas y el conjugador. 87 ítems distintos (12 identificación, 27 selección contextual, 24 corrección escrita y 24 transformaciones guiadas). Las variantes de una respuesta no se cuentan como ítems. Se añaden cuatro secciones de profundización a cada uno de los tres tiempos simples. El filtro por tiempo conserva resultados separados en learning.tenseLabs; no modifica IDs históricos, XP ni versión de guardado. No se certifica producción comunicativa. Suite nueva de Node y comprobaciones de navegador pendientes de ejecución CI.

## Incremento: Everyday English

Seis escenas ficticias originales (cafetería, orientaciones, citas, trabajo, viaje en tren y devoluciones). 36 preguntas controladas: 12 reading, 12 listening y 12 escritura breve; 12 producciones abiertas (6 escritura y 6 oral) con rúbricas de tres criterios. Diálogos y expresiones bilingües, acceso por escena y por competencia. No se guarda el texto del alumno; no se califica semántica ni fonética automáticamente. Reutiliza el motor histórico y síntesis de voz para los audios nuevos. Resultados independientes en learning.everyday; no modifica misiones, XP, ni versión de partida. La política de devolución es ficticia, no normativa comercial. Las escenas son un primer bloque, no un currículo comunicativo completo.

## Browser CI

A separate GitHub Actions browser job installs a pinned Playwright version only for CI and runs Chromium against a local static server. It covers actual tense-lab/Everyday interactions, persisted scores, privacy of written attempts, old-save fields, multiple viewport widths and existing disposable JRPG regression fixture. Desktop/mobile widths simulate layout, not physical devices; TTS audio quality and pronunciation remain human-review tasks. No runtime dependency or deployment is introduced. Results must be read from Actions, not inferred from the presence of the workflow.

## Vocabulary Academy: unified search

The primary dictionary derives one index from the 42 historical and 65 Batch 01 source records. Exact normalized English/Spanish pairs are grouped without deleting source records or changing any review ID. Search covers both spellings and translations; optional source filter. Existing review schedules remain independent; if a grouped expression already has a card in either deck, no additional duplicate is scheduled. If the batch cannot be loaded, the original dictionary remains usable. Existing complementary and review routes remain accessible. Everyday model phrases are not yet added to the review index.

## Village side quests
Six original Batch 01 quest proposals are implemented as optional, three-step mission sessions accessible from the world board and the two NPC dialogs. Source JSON remains unchanged (design provenance). 18 new tasks, including two speaking self-rubrics. Existing expansion grading/session machinery is reused. Badges derive from passed session IDs; no new XP or main quest counter changes. Recorded M audio is reused; other new listening prompts use browser speech synthesis. Progress is saved on completion (not mid-session); retry starts the mission again. The original four quests remain unchanged. Actual browser acceptance must be confirmed from CI.

## Masterclass: deeper aspect courses
All nine continuous/perfect/perfect-continuous course pages now have four further teaching sections each and six additional authored controlled activities each. Together with the three deeper simple courses this covers all twelve structures. Existing practice IDs are preserved by appending only. 117 course activities (previous 63 + 54); the 87 separate lab activities are unchanged. Coverage is still introductory/intermediate rather than exhaustive, and independent pedagogical review remains pending.

## Practice Library — tense deepening

12 applied tense units, six distinct tasks each (72 items). Extended contrasts, bilingual examples, written controlled practice and separate speaking/writing self-rubric. The same rich activity runner is reused with a separate learning.curriculumBank namespace; original Batch 01 and quest records remain in their namespace. This increment is a pedagogical extension, not a certified level syllabus. The level tags are approximate.

## Practice Library — communicative skills
Six new units spanning approximate Pre-A1 to B2 bands (including B1+ consolidation). Each offers three reading, three listening, three lexical/grammatical questions, one ordering task, and separate writing and speaking rubrics. Total: 72 original activities. Fictional texts are authored for this project; listening uses available browser TTS, not reviewed human recordings. No mandatory level gate. All sessions reuse existing rich-practice and persistent IDs.

## Practice Library — integrated communication

18 original modules, three per instructional band (Pre-A1, A1, A2, B1, B1+ consolidation, B2). Each has theory, bilingual models, a short reading, two separate listening passages, grammar/vocabulary practice, a token-order activity and two production tasks. 162 tasks (126 controlled, 36 rubric); alongside the 72 tense-deepening tasks, 234 library tasks. These are authored contexts, not combinatorial variants. Reading/listening transcripts are not disclosed before the response except in the reading passage. TTS depends on the available browser voice; no new audio files. Production self-rubrics do not certify communicative competence. Added regression, save roundtrip and real-browser checks; CI status must be verified for the commit.

## Grammar Academy: foundation and advanced modules
Nine new dedicated units (two foundation units plus relative clauses, passive, reported speech, verb patterns, phrasal verbs, conditionals and modal deduction). Four sections, four bilingual examples and six original activities per new unit. Total grammar inventory: 23 units, 137 controlled tasks; original topic/task IDs preserved. These are thematic resources, not formal CEFR placement or certification. Independent language review still pending.

## Consolidation of concurrent curriculum increments

Restores all six earlier communicative units from fb37a4d without changing their source rows, IDs or activity ordering. The library now has 36 modules (12 tense deepening, 24 communication) and 306 tasks (72 tense + 72 first six skill units + 162 next eighteen units). Four communication units per band. B2 writing reference texts expanded to meet their specified word ranges. The failed count assertion from the intermediate commit is addressed by preserving both inventories, not by deleting the earlier requirement. Canonical project activity count must include the 18 village quest tasks and 54 appended tense course tasks; do not sum course subtotals twice.

## Vocabulary Academy — contextual lexicon

15 thematic modules with 120 original bilingual cloze tasks and 120 separate cards. Cards are derived from the same authored sentences, not counted as additional activities. The dictionary now indexes 42 historical + 65 Batch 01 + 120 new source records. Exact bilingual pair deduplication remains in place. The same expansion spaced-review renderer is reused with learning.curriculumBank.words, preserving both previous stores. Browser review and save regression tests added. These tasks are controlled translation-supported clozes, not independent comprehension assessment; B1+ is consolidation. Audio is browser TTS, not new recordings.

## Canonical curriculum inventory

`npm run curriculum:inventory` derives totals from the actual runtime course sources and imported curriculum JSON. It checks global stable task IDs and retained source floors; it reports exact-content signatures separately from task records. The baseline at 5247f83 is 1,003 comparable task records (56 historic lessons + 114 Batch 01 + 117 tense courses + 137 grammar + 87 tense labs + 48 Everyday + 18 village quests + 426 Practice Library). No historical unit exam questions, vocabulary/irregular cards, alternate accepted answers, shuffled choices, review attempts or conjugator combinations are counted toward this comparable target. Exact-content detection is not a semantic similarity or human linguistic audit.

## Extended comprehension modules

12 units (two per instructional band) with 144 authored activities: 48 reading, 36 listening, 36 grammar/vocabulary and 24 open production rubrics. Separate reading and listening passages. B2 readings exceed 180 words; listening texts exceed 90 words. Existing runner and stable save namespace reused. TTS remains browser-dependent; no new MP3. Tests verify grading, inventory and real browser response flow, not actual listening quality. Existing units and IDs unchanged.

## Grammar contrast modules

11 additional modules and 88 original controlled questions. A1 reference and pronouns; A2 quantities/comparatives; B1 relatives/passive; B1+ reported questions and conditionals; B2 deduction, inversion, cohesion/register. These are additional contextual contrasts, not a replacement for Grammar Academy or certification of level. Stable IDs and existing rich runner preserved.

## Adaptive recovery

The Practice Library now recommends up to twelve existing activities per session. Filters by band, skill and retry/review/unseen. Failed tasks are prioritised, correct items become eligible for review after 3–14 days based on recorded correct attempts; recent correct results are excluded. This is a transparent heuristic, not a validated mastery model. Evidence separates controlled results from self-rated production. The existing stable task record namespace is reused; no activity count increases from adaptive repetitions. Corrected two malformed cloze stems and a relative-clause instruction while retaining IDs. Added unit and Chromium flow checks.

## Transfer checkpoints

Six formative checkpoints (one per instructional band) with 60 separate original tasks: 48 controlled items and 12 open-production rubrics. Independent reading/listening stimuli avoid transcript carryover between questions; no hints, immediate feedback. Reference criterion 6/8 controlled and both self-rated productions meeting their declared criteria. Results in the existing curriculumBank sessions namespace, no legacy save migration, no certified CEFR claim. Checkpoint items are excluded from adaptive practice recommendations, preserving their distinct role. The historical assessments remain available.

## Expanded contextual vocabulary

18 more thematic modules, eight authored expressions each (144 new contextual cloze tasks and cards). Basic classroom and descriptions, calendar and weather, kitchen, accommodation and shopping, digital routines, work and study, transport phrasals, service/environment/risk, argument/policy/formal writing/research. Previous 120 source rows retain IDs and order. The dictionary and review consume the combined lexicon automatically. Cards are not additional task counts. All meanings are context-specific; CEFR assignments remain instructional estimates.

## Production labs

12 dedicated writing/speaking modules (two per instructional band), 96 original open-production activities: 48 writing and 48 speaking. Each has a reference response and three context-specific criteria. Beginner tasks emphasise functional messages; intermediate tasks include practical problems, handovers, negotiation and cautious reporting; B2 tasks include extended argumentation and formal correspondence. Uses the existing rubric runner and stable progress namespace. These are guided role-play and self-assessment tasks, not live conversations with an AI or automatically scored speech.

## Guided dialogues

18 scenarios, three per band, 144 original tasks (108 independent listening/response decisions, 36 oral self-rubric tasks). From village gate, supplies and directions through service exchanges to negotiation, research discussion and formal dispute. The existing runner supplies the spoken interlocutor turn using browser TTS, hides its transcript until feedback, and saves stable task IDs. Learner selects a response or speaks aloud and self-assesses; these are scripted turn exercises, not a branching or live speech-recognition conversation. No new paid service. Added grading/inventory and browser response checks.

## Pronunciation and sound contrasts

12 modules, 120 activities (96 perception items and 24 oral self-rubric tasks). Covers frequent vowel/consonant contrasts, regular plural/third-person and past endings, clusters, and lexical precision. Contextual stimuli differentiate repeated target words in different modules. Accent labels are teaching references, not claims that one accent is uniquely correct. Browser TTS or available audio is used; voice availability and acoustic accuracy are not certified. No automatic phoneme or accent scores.

## Twelve tense workshops

144 new tasks across all twelve tense/aspect teaching categories: 96 controlled written forms and transformations, 48 context-specific decisions. Includes auxiliary selection, subject and object questions, spelling, irregular participles, temporal clauses, reference points, result/duration and modality. No exact answer is treated as the only possible wording outside the constrained instruction. Links from the existing Masterclass and themed library; previous IDs retained. Levels are instructional estimates, not mandatory CEFR grammar prescriptions.

## Optional local speaking recorder

All guided speaking tasks in the rich runner now offer an opt-in MediaRecorder control with start/stop, local preview, deletion and a 60-second limit. No upload or persistence; tracks are released, blob URL revoked and pending requests invalidated on navigation/next task. Requires a secure context, microphone permission and browser support; fallback is oral practice without recording. Chromium test uses a synthetic microphone, not human audio or acoustic scoring. No new activity count.

## Culture and daily-life comprehension

18 modules and 216 additional authored tasks: 72 reading, 72 listening, 36 language-in-context, 36 open productions. Fictional notices, timetables, animal shelter, events, travel and community activities, oral history, music, heritage, literary interpretation, urban design and scientific communication. Independent listening passages, explicit textual evidence and reference productions. Reuses the existing runner, unchanged old IDs and saves. No synthetic question multiplication.

## Expanded thematic lexicon

15 additional packs, 120 original context-based activities and cards: animals, personal belongings, position words, urban services, clothing, ingredients, sports, household repairs, landmarks, creative arts, nature, emotional nuance, collaboration idioms, literary analysis and media literacy. Previous cards and review IDs remain unchanged. The dictionary incorporates the additional records through its existing merge function. Cards are not separately counted toward the activity target.

## Grammar application and integrative capstone

15 modules and 120 additional tasks (60 controlled written forms, 60 contextual choices) covering foundational demonstratives, questions, time/place, possession, requests, verb patterns, adverbs, causatives, past modality, multi-word verb syntax, wishes, participle clauses and argument linking. One additional B2 capstone uses two fictional Citadel sources, a 180–230 word proposal and a three-criterion self-assessment rubric. The capstone is a library task, not a new JRPG boss or certified level exam. Final curriculum inventory target enforced at 2,400 distinct exact-content records; prior IDs preserved.

## Curriculum target reached

The verified baseline c12f8f1 contains 2,400 distinct exact-content task records. See [Curriculum acceptance checkpoint](CURRICULUM_ACCEPTANCE.md) for the measured inventory and remaining release acceptance criteria. The numerical target alone does not establish full CEFR coverage or release readiness.
