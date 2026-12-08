# R2 — Unified Learning Engine

## R2.0 — baseline architecture and migration constraints

Authorized by the owner on 2026-12-09; baseline rc.2 `29ac23da89ee40f56c147114b016ce03c9d46cc8`, PR #1 draft, CI 48185652601. PM-R1-20261209 grants conditional technical closure of R1, not a release. Issues #2–#4 remain out of scope. The candidate ZIP SHA-256 was independently reproduced in this development session. No main, merge, deployment, R3/R4 or public release.

| Family | Canonical content | Runtime scoring | Persistence (v1) |
|---|---|---|---|
| Original lessons (56), historical exams (24 excluded) | curriculum.js / curriculum-pre-a1.mjs, lesson and position | academy.js exercise, common.normalize plus written spelling variants; reading lab exact includes | completed, attempts, exam, skills, challenges, learning.challenges; review lesson@index; store.js |
| Batch 01 (114) | batch catalog + lesson and assessment JSON | expansion.js / expansion-model.mjs controlled and rubric | learning.curriculumBatch01.tasks/sessions/words |
| Grammar (137) | grammar-courses.mjs grammarTasks | academy.js exercise | learning.grammarTopics, aggregate skills |
| Tenses (117) | tense-courses.mjs practiceFor | academy.js exercise | learning.tenseCourses, aggregate skills |
| Tense labs (87) | tense-lab-model.mjs labTasks | academy.js exercise | learning.tenseLabs, filter-specific sessions, aggregate skills |
| Everyday (48) | everyday-data/model | academy.js exercise and evaluateProduction/scoreRubric | learning.everyday.sessions/rubrics, aggregate skills |
| Practice Library (1823) | bank-model.mjs + authored data | expansion.js run, expansion-model.mjs | learning.curriculumBank.tasks/sessions/words |
| Side quests (18) | village-quest-model/data | expansion.js run and questPolicy | learning.curriculumBatch01.tasks/sessions; badges derived from sessions |

Campaign and expeditions have distinct rules in world.js and expeditions.js; do not replace them with rich-task scoring. The historic examinations are not registry activities. Vocabulary mergeVocabulary groups bilingual pairs but preserves review keys across three namespaces; irregular verb cards have a separate store. Legacy markCard and rich nextReview have different intervals (failure: ten minutes versus one day); bank recoveryPlan uses task attempts and timestamps, not flashcard boxes. Preserve these semantics. Bank adaptive evidenceSummary only reads task records; do not sum overlapping filtered sessions. Aggregate legacy skills, lesson results and runs cannot identify past per-item responses; no invented historic attempts or accuracy. A completed lesson is not demonstrated item mastery. Production is self-assessed, not automatic linguistic evaluation.

Store.js is the authoritative persistence boundary: version 1, live state, retained foreign keys, backup journal, import/export, storage conflict detection and quota warnings. Avoid new stores and schema migrations. Unknown nested fields must not be overwritten. Existing save behavior includes normalization of known fields; do not imply arbitrary malformed input is retained unchanged. Never store free text or audio. Do not retry failed saves silently. Existing offline manifest is explicit, SHA-256 per resource and fingerprint over ordered resource paths/bytes plus sw.js; any runtime change requires regeneration and closure checks. Main lazy-loads bank.js; expansion JSON is fetched and cached on demand. A registry must be loaded on demand, not eager from main or assessment code. Use stable IDs (legacy inventory ID differs from lesson@index key) and source references, no copies of authored data.

## Proposed contracts (not yet implemented at this baseline)

Registry: ID, source, module, declared level/stage, declared skill/competence, kind, scoring mode, representative evidence and existing prerequisites; original task reference, not a parallel bank. Unknown fields null; 66 representative references not full CEFR mapping. Registry loading must fail rather than report a partial inventory as complete. Assessment: route by existing grading policy, never replace normalization, exact option or rubric semantics. Persistence: existing store plus adapters, derive evidence without inventing legacy records. Analytics: unique IDs and known item attempts only; session summaries separate. Adaptive: preserve legacy/bank policies and make source/reason/time explicit. No guided UI (R4).

## Characterization and gates

`tests/r2-characterization.mjs` captures old normalization, rich grading, rubric deduplication, thresholds, record/review changes, aggregate scores, historical counts and recommendation ordering. Existing Node/browser/packaging tests remain intact; characterize each runtime family before migrating it. Freeze hashes in CURRICULUM_ID_FREEZE.json are independent gates. R2 is not accepted until QA independently checks exact HEAD, new and historic saves, offline manifest, effective integrations, 22 historic scenarios, Node/Chromium and performance/accessibility regression. Human, acoustic, physical and CEFR gates remain pending. R3 is educational consolidation; R4 is guided experience, neither is started here.

## R2.1 — activity registry (implemented, integration and CI pending)

`dist/learning/activity-registry.mjs` exposes buildActivityRegistry(readJson), loadActivityRegistry(), immutable entry metadata, get(id), fromLegacyKey(key), source counts and a separate legacyExams reference. Data remains in existing modules; generated tasks use the same original generators. Batch JSON now uses a shared lazy loader in expansion.js and registry, with failed requests evicted. Registry is not eagerly imported from main. R2 registry test passed locally against the exact rc.2 runtime with the new files, verifying 2400 IDs/hash, 327 self-rubric, 2011 declared levels, 389 unknown, 66 representative references and all 24 excluded exam items. Existing runtime grading and persistence unchanged in this commit. Offline fingerprint regenerated to sha256-6a2816b385d8fe3244f8e0f0 (487 resources). Full browser/Node CI remains to be verified; no claim of UI integration of registry yet.
