# R3 — Handoff to Product Management (01), Grammar Academy (03) and Vocabulary (05)

## Decision boundary

R3.0 and R3.1 were explicitly authorized. Deliver them for review; do not approve R3 on behalf of PM and do not start R3.2, R3.3, R3.4, R3.5 or R4. The accepted engine and runtime objects remain frozen. No R1 Issues #2–#4, merge, deployment, tags or publication.

## 03 — Requirements for R3.2 Grammar Academy (proposal; separate authorization)

Input: [R3 curriculum audit](R3_CURRICULUM_AUDIT.md), [thematic map](THEMATIC_PLAN.json), [language prerequisites](LANGUAGE_PREREQUISITES.json), canonical matrix, current registry, and PM accepted baseline. Owner: 03. Do not edit shared overlay concurrently with 02/05; use separate grammar-specific draft metadata and reviewable proposals.

1. Audit exactly 23 grammar-course modules (137 tasks), 12 Verb Tenses Masterclass modules (117 tasks) and four Tense Labs modes (87 tasks); cross-reference Practice Library deep/workshop/contrast/application items by exact ID. These counts are subsets of 2400, not additional exercises. Keep existing grammar stages separate from CEFR. Confirm that each recommended grammar link in the matrix addresses the task's actual demand; replace suggestions in a separate overlay only when justified, leave pending where uncertain.
2. First priority Present Simple, Past Simple, Future Simple; use the other nine forms in progressive contrast and extension. For each of twelve rows document function, form, affirmative/negative/interrogative, short answers where applicable, auxiliary and agreement, regular/irregular forms, time reference, common error, contrast, current stable task IDs and explanation/model quality. For simple forms specifically:
   - Present: be vs lexical verb, third-person -s, do/does + base, subject vs object questions, frequency adverbs, state verbs, habits vs temporary activity. Anchor identity/routines/work/shopping.
   - Past: was/were vs lexical verbs; -ed/irregular past, did/didn't + base, question formation, dated completed events, sequence and contrast with present perfect. Anchor past/travel/work experience.
   - Future: will/won't + base, inversion, short answers, offers/predictions/decisions; distinguish going to intentions, present continuous arrangements and present simple timetable, future time clauses; do not claim will expresses all future meanings. Anchor future/travel/work, not rote transformations alone.
3. All nine additional forms: present/past/future continuous, present/past/future perfect and present/past/future perfect continuous. Explain form/use/aspect, time reference and contrasts without implying rigid CEFR levels. Keep progressive/perfect forms and future alternatives in scope; do not make B2-level form lists prerequisites for basic daily communication.
4. Review the 23 foundational/extension topics including pronouns, articles, plurals, order, questions, modals, prepositions, comparison, connectors, conditionals, passive, reported speech, relative clauses, verb patterns, phrasal verbs, spelling and phonology. Follow proposed acyclic dependency map; flag conflicts or unsupported assumed prerequisites. No access locks.
5. For each target identify existing recognition/control/production/interaction where actually evidenced, expected response and recovery path. Distinguish isolated morphology, choice, contextual response and open production. Review written normalization, accepted alternatives and R2.8 option fixes; do not undo the 12 accepted distractor deltas, alter rubric, correct answer, task, binding or exam without specific approval. Check explicit instruction vs evaluation criterion, possible alternative readings, GB/US forms, semantics and naturalness.
6. Deliver a 23/23 topic audit and 12/12 form comparison matrix, exact task links, targeted recovery, proposal register (ID, frozen before, proposed after, justification, evaluation/history/audio/XP impact, tests and decision), gaps and updated prerequisite recommendations. Acceptance: IDs resolve, all 12 forms represented with 3 core priorities, no invented CEFR, baseline hashes unchanged unless a distinct approved rebaseline, no additional activities. Do not declare human or independent QA pass before evidence.

## 05 — Requirements for R3.3 Vocabulary, Dictionary and Pronunciation (proposal; separate authorization)

Input: same read-only matrix and thematic objectives. Owner: 05. Work in a separate lexical overlay; 02 consolidates after review.

1. Audit 491 distinct bilingual pairs: original 42, batch 65, library 384; 110 irregular verb entries separate. Preserve IDs and original positional review keys, vocabulary namespace, review intervals and evidence compatibility. Cards are not additional task records. Verify against `tests/vocabulary.mjs`, `tests/irregular.mjs` and R2 tests; do not duplicate or silently replace entries.
2. Link entries to ten communicative themes and actual module/task IDs. Prioritize introductions and family, home/daily habits, food/restaurant and quantities, work/study, directions/transport, symptoms/appointments, past events, future arrangements, opinions/argument. For each entry retain source, exact EN/ES pair, contextual example, word class when justified, collocation/register and applicable GB/US spelling or usage. Distinguish polysemy, legitimate regional alternatives, false friends and homographs; do not force one translation.
3. Review phrasal verbs (meaning, separability, particle position), idioms (register/context), collocations, irregular base/past/participle and contrasts. Explicitly connect retrieval to grammar targets without counting cards as new activities. Prioritize family and future lexical gaps identified in R3.1; use existing content before proposing expansion, which is not authorized here.
4. Pronunciation: 394 recorded MP3 files and their indexes remain unchanged; system TTS and recorder are distinct from acoustic validation. Record actual audio reference where present, locale and fallback, distinguish spelling from sound, lexical stress, intelligibility and phonological contrast; validate GB/US variants without falsely labeling generated voices as authentic. No automatic pronunciation certification. Human acoustic review and physical devices later.
5. Deliver item-level lexical inventory, theme/module crosswalk, exact stable target vocabulary proposals, GB/US/register notes, irregular review, audio references and gap/proposal register. Explicitly flag unknowns, no invented pronunciation or verified acoustic scores. Acceptance: 491/491 pairs, 110/110 irregulars, all existing keys and intervals retained, no changes to frozen objects without approval, no mandatory paid API or learner recording collection.

## 01 — Product Management delivery and decision requested

Review R3.0 matrix completeness/provenance and R3.1 thematic and prerequisite plan. Confirm 2400/2400, 24 historical excluded, five accepted hashes, unchanged runtime, full CI status and artifact, zero new tasks. Decide whether to approve two frozen-content proposals or keep deferred (do not bundle approval into next phase). Assess risks: module-level classification is not exhaustive item-level linguistic review, 389 CEFR-level-null, 57 external skill classifications, 938 pending individual direct descriptor review and 1396 language-support items without direct communicative descriptor assignment; no human learning evidence. Confirm family/future reception-production gaps and the need for human interaction/mediation.

Proposed sequence after acceptance of this delivery (each stage needs owner authorization as required):
- R3.2 (03): grammar audit and proposal metadata only until explicit content approval.
- R3.3 (05): lexical/pronunciation audit; same frozen safeguards.
- R3.4 (02): reconcile crosswalks, resolve conflicts, audit exact item-level links and document residual gaps; integrate additive curriculum metadata only with approval. 06/08 assist technical integration only if authorized. No runtime guided experience.
- R3.5 (09/01): independent QA of matrix, hashes, link validity, thematic selection, grading/save invariants and exact CI/artifact; human review limits disclosed. PM decision. Prior PM-R2-EX-001 does not automatically transfer.
- R4 (07/06): blocked until R3 accepted and specifically authorized; plan experience separately, not implemented by R3.0/1.

Recovery approach throughout: reuse R2 review policies and existing task routes, distinguish automatic vs self-rubric evidence, nonblocking recommendations, no historical regrading or XP changes. R1 issues remain separate. R5 human/device/acoustic/accessibility checks and separate R1 remediations, R6 rights/HTTPS/release approval remain pending; no public pilot.

## Delivery acceptance checklist

- [x] Baseline and PM/QA references consulted.
- [x] Canonical matrix generator and 2400-row artifact, five frozen hashes, 24 excluded exams.
- [x] Ten themes with goals, anchors, dependencies, recovery; 23 grammar/12 form graph validated.
- [x] 389 unbanded explicitly retained and 57 individually classified as additive metadata.
- [x] Coverage/gaps and two frozen proposals recorded; no implementation of proposals.
- [ ] Exact final HEAD CI status and artifact recorded in PR delivery comment.
- [ ] Independent R3 QA and PM acceptance (not this role).
- [ ] Separate owner authorization for subsequent increments.
