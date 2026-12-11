# R3.0–R3.1 — Curriculum Audit and educational consolidation

Status: technical/editorial delivery for PM and independent QA review; not a formal acceptance of R3. The owner authorized only R3.0 and R3.1 on 2026-12-09. R3.2–R3.5 and R4 are not executed here. R1 Issues #2–#4 remain outside scope.

## 1. Accepted baseline and invariant contract

- Source: `ad5ad59f6ad7027c37c002d8bbd43046c11e66de`, PR #1, feature/basic-english-academy.
- [PM decision](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7537924369), [QA-R2.9](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7537809288), [accepted CI](https://github.com/rafaneda7/english-odyssey/actions/runs/48208624935), artifact 16240345588 (metadata checked).
- The R2.9 exception for independent Chromium is not automatically transferred to R3. No independent browser execution or human validation is claimed here.
- Use canonical registry read-only. No frozen task, answer, rubric, exam, positional binding, runtime, XP, v1 persistence, audio or JRPG modification. No new activities, no historical regrading.

| Family | Rows |
|---|---:|
| legacy | 56 |
| batch01 | 114 |
| grammar | 137 |
| tenses | 117 |
| tenseLabs | 87 |
| everyday | 48 |
| bank | 1823 |
| sideQuests | 18 |
| Total | 2400 |

24 historical exams stay separately counted. 2073 automatic and 327 self-rubric tasks, 66 representative references retained. The ID, full task-object, historical-exam, save-key and positional-binding SHA-256 checks match the accepted R2.9 values.

## 2. Deliverables and regeneration

Source of truth: `tools/r3-curriculum-matrix.mjs`, `docs/r3/editorial-overlay.mjs`, `THEMATIC_PLAN.json`, `LANGUAGE_PREREQUISITES.json`. These files are outside dist and not consumed by runtime. Generate with Node 22:

```sh
npm run curriculum:r3 -- r3-output
npm test
```

[Matrix generation CI 48213376633](https://github.com/rafaneda7/english-odyssey/actions/runs/48213376633), commit b1379e4, regression SUCCESS, [download artifact 16242193141](https://github.com/rafaneda7/english-odyssey/actions/runs/48213376633/artifacts/16242193141). Artifacts are temporary (30 days); regenerate from committed source for permanence. CI outputs the following actual files:
- R3_ACTIVITY_MATRIX.jsonl: 2400 complete rows with exact stable ID, source, module/title, source reference/index, legacy key, task hash, objective, original prompt, topic, canonical and editorial skill, communication mode, CEFR reference status, suggested grammar and vocabulary with provenance, declared and proposed prerequisites, assessment/grading, editorial difficulty, stimulus/rubric/feedback availability, review notes and proposal references.
- R3_ACTIVITY_MATRIX.csv: flattened spreadsheet-compatible projection, JSON values for arrays, no extra activities.
- R3_UNBANDED.jsonl: 446 rows (389 without level + 57 without canonical skill; sets disjoint). The 57 are individually reviewed for their actual response format and prompt; no canonical changes.
- R3_MODULE_MAP.json: source/module to actual task IDs; covers 2400 rows.
- R3_COVERAGE_SUMMARY.json, R3_THEMATIC_PLAN.json, R3_LANGUAGE_PREREQUISITES.json, R3_CORRECTION_PROPOSALS.json.

The JSONL roundtrip is tested. The CSV is a convenient view, not a new task registry. Preserve all IDs. Row objectives distinguish pre-existing representative references, targeted source inspection, and derived response objectives with original prompt and module goal. Grammar and vocabulary at module/theme scope are suggested preparation, NOT a claim of exact item-specific necessity. Missing fields are explicitly pending or not applicable as a primary target. A null level is not a failed learner. A controlled written response is not free writing. No student evidence is collected.

## 3. Coverage and evidence

Counts from CI of the generated editorial overlay (not calibrated proficiency or exhaustive descriptor alignment).

| Topic (primary classification) | Total | Language support | Reception | Production | Guided interaction | Mediation |
|---|---:|---:|---:|---:|---:|---:|
| Presentaciones personales | 93 | 39 | 31 | 19 | 4 | 0 |
| Familia y relaciones | 37 | 30 | 5 | 2 | 0 | 0 |
| Rutinas y hábitos | 193 | 155 | 20 | 18 | 0 | 0 |
| Compras y restauración | 200 | 91 | 76 | 22 | 11 | 0 |
| Trabajo y estudios | 195 | 86 | 69 | 27 | 12 | 1 |
| Viajes y transporte | 185 | 73 | 80 | 23 | 7 | 2 |
| Salud y vida cotidiana | 145 | 79 | 44 | 19 | 3 | 0 |
| Experiencias pasadas | 253 | 207 | 26 | 18 | 0 | 2 |
| Planes futuros | 167 | 149 | 4 | 13 | 1 | 0 |
| Opiniones, problemas y argumentación | 379 | 143 | 155 | 65 | 10 | 6 |
| Cross-cutting grammar/lexis | 337 | 337 | 0 | 0 | 0 | 0 |
| Culture and leisure | 36 | 7 | 23 | 6 | 0 | 0 |
| Integrated assessment | 60 | 24 | 24 | 12 | 0 | 0 |
| Phonology | 120 | 0 | 96 | 24 | 0 | 0 |
| Total | 2400 | 1420 | 653 | 268 | 48 | 11 |

All modules classified with one primary theme or complementary category. These are editorial categories, not mutually exclusive real communicative abilities; the table uses one per item to avoid double counting. Tense-form practice may be grouped with a theme even when its task is not a scenario, so topic totals must not be interpreted as the number of authentic situations. Zero means no identified evidence in this conservative overlay, not proof of absence. 48 guided interactions are not live conversations; 11 mediation records are identified by available references/declared skill, not exhaustive. 268 production records are rubric-based practice; the remaining self-rubric records are interaction or mediation. No calibrated difficulty or evidence of learner outcomes.

66 existing representative CEFR references; 938 pending individual descriptor review; 1396 language-support rows not assigned a direct communicative descriptor as stand-alone items. The last category can support communication and does not waive linguistic review. All 2400 remain pending independent bilingual/human review; 66 references and 57 targeted skill inspections are not exhaustive linguistic review. Official references: [Council of Europe descriptors](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors), [key concepts](https://www.coe.int/en/web/common-european-framework-reference-languages/key-concepts/), [mediation](https://www.coe.int/en/web/common-european-framework-reference-languages/mediation). B1+ is consolidation of B1.

### 389 without level; 57 without skill
Level-null remains for grammar 137 (local stages: 66 foundational, 18 developing, 53 extension), tenses 117 + labs 87 (88 core simple-form practices, 116 extension/contrast), everyday 48 (situational practice, unbanded). Do not convert these groupings into CEFR labels. 57 missing canonical skills: 42 legacy and 15 side quests; reviewed prompts and response demands, 21 grammar, 12 reading, 12 controlled recognition, 7 vocabulary, 3 controlled written form, 2 speaking. Canonical field stays null, proposal separate. No content replacement.

### Priority gaps
- Basic family/relations has only 7 identified reception/production rows and no identified interaction/mediation: revisit family-card, personal-card and existing guided greeting tasks, without claiming their coverage extends to all relational situations.
- Future has 149 form/support rows and only 18 identified reception, production or interaction rows; use event-invitation and daily-messages with existing travel/work plans. Do not equate mastering will with making plans.
- Past has 207 support rows; reuse weekend-message, social-stories and city-witness as communicative consolidation. Contrast past simple with perfect and narrative forms.
- Health and everyday contexts: lexical symptom identification and appointment exchanges exist. Need verify naturalness, duration of symptoms, confirmation of appointment/instructions and appropriateness; no medical advice. No identified mediation.
- Routines and basic shopping: integrate actual source notices, requests and transfer of information where an existing task genuinely supports it. Do not reclassify a gap-fill as interaction.
- Oral reception includes recognition of sound contrasts and synthetic speech; not spontaneous comprehension. Oral/written production self-ratings require independent human observations; no ASR score. Interaction/mediation lack real interlocutors, unpredictable turns, group coordination, online collaboration and broad pluricultural evidence.
- R3.2/R3.3 must review exact grammar/lexical requirements and naturalness item-by-item where fields are only suggested; R3.4 reconcile overlap and missing evidence before R4 design. No activities added as gap-filling in this authorization.

## 4. R3.1 progression and remediation

See [THEMATIC_PLAN.json](THEMATIC_PLAN.json) for ten themes, concrete objectives, ordered existing module anchors, proposed grammar and vocabulary, suggested dependencies and recovery anchors. Foundation: identity; basic: relations, routines and shopping; everyday independence: work/study, travel and health; extended basic: past experiences and future plans; intermediate to B2: negotiation, evidence and argument. Revisit topics in increasing complexity; do not make B1+ a separate certificate. Themed progression is a proposal, not a new runtime route or an access lock.

For each theme use a context/goal, comprehensible reading or listening, explicit form and lexical support, retrieval, appropriate controlled response, existing open or simulated interaction where available, feedback, and a later varied attempt. Where a mode is missing, record the gap rather than generate an exercise or mislabel the existing one. Recovery: return to designated existing module, consult explanation, repeat controlled item, use existing independent practice and report self-rubric separately. Existing R2 adaptive/persistence rules remain authoritative. Do not unlock by a newly invented threshold, change XP, or silently reinterpret historical evidence.

[LANGUAGE_PREREQUISITES.json](LANGUAGE_PREREQUISITES.json) defines a proposed acyclic dependency graph for all 23 grammar modules and all 12 tense forms. Existing batch prerequisites are preserved separately from suggested thematic and language links. Tests resolve IDs and ensure no cycles; editorial dependencies do not enforce locks.

## 5. Frozen-content proposal register

Full machine-readable proposals in editorial-overlay.mjs and artifact. Both source-before values checked against actual frozen objects in CI.

| ID | Stable task | Proposal | Status |
|---|---|---|---|
| R3-PROP-001 | production-personal-card-p7 | Add explicit thanks to prompt, since current rubric asks for it. Keep model/rubric/points; no historical regrading. | Pending specific approval |
| R3-PROP-002 | skills-family-card-p1 | Reconcile three-sentence instruction with rubric. Proposed criterion includes three sentences; PM should consider whether length is genuinely essential versus relaxing the prompt instead. | Pending specific approval |

No frozen object changed; no new baseline approved. Before/after, reason, evaluation/history/audio impact and test recorded per proposal. Do not implement as part of this delivery.

## 6. Integration and acceptance

See [R3_HANDOFF.md](R3_HANDOFF.md) for requirements for 03 and 05, PM decision and later integration. R3.0–R3.1 deliverables complete for review subject to exact HEAD CI and independent QA; do not declare full R3 accepted. R3.2 and R3.3 require separate authorization; R3.4 reconciliation and R3.5 QA/PM, then R4 if expressly authorized. Existing R1 issues remain open and separate; no pilot/publication.

Acceptance checks: (1) exact 2400 unique IDs and eight family totals; 24 exams excluded; five accepted hashes; (2) matrix JSONL roundtrip and resolvable canonical references, CSV projection, module map, explicit 389 unbanded/57 skill-null classifications; (3) 10 theme goals/ordered anchors/recovery and acyclic language graph 23/12, 3 core forms; (4) no runtime diff vs R2.9; (5) 491 combined lexical pairs (42+65+384), 110 irregulars, unchanged audio/persistence; (6) proposal old values verified; none applied; (7) complete CI status recorded, independent bilingual/QA not claimed; (8) PM accepts scope before next authorized increment. All these technical validations are distinct from pedagogical effectiveness, acoustic testing, accessibility manual and physical pilot, which remain open.
