# R3.4 — Curriculum Reconciliation & Integration

2026-12-09 · Technical/editorial delivery for QA 09 (R3.5) and PM 01, not a formal acceptance of R3. Scope: owner-authorized R3.4 only. R4 is NOT implemented. Do not edit frozen activities or accept the candidate solely because CI passes.

## 1. Sources and conservation

Entry HEAD e9f06cf30b1a091bcf0502e9aea8b43e42a72812. Accepted R2.9 ad5ad59f6ad7027c37c002d8bbd43046c11e66de, CI 48208624935, artifact 16240345588, offline sha256-bd73d2afcc14b1348aff8080. [PM closure](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7537924369), [QA-R2.9](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7537809288), [R3.0/1](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7538304155), [R3.2](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7538626919), [R3.3](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7539304834). Their final CI runs 48213907366, 48216340777, 48221161492 each completed/success with regression/browser/candidate success. Earlier partial reports remain historical; passing CI is not evidence of exhaustive linguistic or human review.

Read-only canonical Unified Activity Registry, existing thematic and language plans, existing R3.2 and R3.3 tables, and R3.0 generator. R3.4 joins by canonical IDs and exact source references; it does not maintain a second handwritten activity catalog. Strict table widths, counts, source fields and referenced IDs are checked; a changed document schema must be reconciled explicitly. `dist/`, scoring, XP, badges, v1, review intervals, positions, exams, audio, JRPG and adaptive engine stay frozen. No offline manifest update is necessary when runtime assets do not change. The existing packaging label r2-dev remains a technical label, not a phase acceptance.

| Family | Activities |
|---|---:|
| legacy | 56 |
| batch01 | 114 |
| tenses | 117 |
| grammar | 137 |
| tenseLabs | 87 |
| everyday | 48 |
| sideQuests | 18 |
| bank | 1823 |
| Total | 2400 |

24 historical exam questions remain separate. 2073 controlled/automatic and 327 self-rubric. Five baseline SHA-256 checks remain in the original generator and tests, unchanged:
- IDs: 981e55e41ce8d9cdfcb86dab20b281ddf6c1cf41d10faa53d6309fae550efb48
- Objects: 75995931c0af728611568e9b8b62ca6150269ca304c322e4ab7febf6db350670
- Exams: fdbfc97f77aa462cdbdff325fb40e16503da0c41ecd6a7ab40cb199c473a3dd3
- Keys: 05e1fd3a82dfb08cab7f57356e4cc967298cb9e317929fc123788046ec466e3a
- Bindings: 9ba9f30657904bbd0dd821b2559b43f00b6680f096995ef61b58aae5d64f1520

## 2. Unified map and reproducible exports

```sh
npm test
npm run curriculum:r3 -- r3-output
python3 tools/verify-r34-exports.py r3-output
```

Use a fresh output directory. Node builds one canonical matrix and reconciles it through tools/r3-reconcile.mjs; Python independently parses exported CSV/JSONL, verifies ID digest, exact row joins, graph and links, and seals SHA-256/size manifest. These scripts run in GitHub CI, not browser runtime. All exports are generated from the same commit, not a second registry. The original matrix filename is retained for compatibility; R3.4 is the `reconciliation` extension. Existing base fields are descriptive suggestions; do not treat them as required knowledge.

| Deliverable | Generated file |
|---|---|
| Unified Curriculum Map and 2400-row trace | R3_ACTIVITY_MATRIX.jsonl + .csv |
| Grammar–Vocabulary crosswalk | R34_GRAMMAR_VOCABULARY.jsonl (projection of same rows) |
| Module-to-task links | R3_MODULE_MAP.json |
| Objectives and consolidated ten learning bundles | R3_THEMATIC_PLAN.json |
| Prerequisites | R34_PREREQUISITES.json + original R3_LANGUAGE_PREREQUISITES.json |
| 12 forms and nine simple sessions | R34_TENSE_PLAN.json |
| 491 lexical entries + surface occurrences | R34_LEXICAL_COVERAGE.jsonl |
| 110 irregulars | R34_IRREGULAR.json |
| 167 dictionary expressions + 18 scene references | R34_EXPRESSIONS.json |
| 394 MP3 and task references | R34_AUDIO.json |
| Incidental vocabulary candidates / focused examples | R34_INCIDENTAL_CANDIDATES.jsonl / R34_FOCUSED_INCIDENTAL.json |
| All 17 proposals | R3_CORRECTION_PROPOSALS.json |
| Coverage, gaps, invariants | R3_COVERAGE_SUMMARY.json / R34_RECONCILIATION.json |
| Canonical missing level/skill subset | R3_UNBANDED.jsonl |
| Export identity and hashes | R34_EXPORT_MANIFEST.json |

Every row retains original source/module/index/task SHA, objective, original prompt, canonical level/skill and assessment mode. New fields distinguish selected grammar audit coverage, related construction, direct sample demand, suggested preparation, lexical answer target, module preparation, surface occurrence with fields, expressions, secondary theme association (not objective), complementary skill unknown, context, pronunciation references, explicit recorded paths and indexed matches, device-dependent TTS, recovery IDs and review limitations. An empty necessary field is unknown/not established, not proof no knowledge is needed. A correct answer target does not prove a prerequisite must be mastered first. Never infer secondary skills from response format. R4 must use these provenance/status distinctions.

## 3. Reconciliation results and limitations

Verified intermediate Node/Python run 48268527036, HEAD ecd6599, regression SUCCESS, export 16265794759; downloaded and re-read CRC, 19 entries, 18/18 sizes/hashes, manifest and outer digest. Later refinements expand the thematic bundles and resolve ninth session's existing core deep anchors; exact freeze evidence will be posted on PR #1 after final HEAD CI, not by a post-freeze commit. This is a pre-freeze report; only PR evidence identifies final artifact.

- 389 canonical level-null (preserved); 57 canonical skill-null (42 legacy + 15 side quests), external focused classification retained. 66 representative MCER references, 938 descriptor review pending, 1396 stand-alone support items without direct communicative descriptor assignment. B1+ is internal consolidation. No new CEFR claims.
- Grammar selection resolved 879 unique IDs: 137 Grammar/23 topics, 117 Masterclass/12 forms, 87 Labs/4 modes, 538 Bank (424 dedicated + 114 mixed). No extra activities. This includes some open production; not every selected item is a controlled grammar test. 17 specifically annotated item grammar demands from targeted inspection; 2383 without a confirmed specific necessary grammar link. Module/tense tags and reviewed selection are not item-level necessity claims. R3.2 inspected core 254 prompt/answer/feedback rows and sampled others; R3.4 does not certify every explanation or alternative.
- 491 bilingual pairs/keys (42 legacy, 65 batch, 384 bank); exact lexical answer target for 384 bank practices, 2016 without confirmed dictionary-target necessity. 1613 task rows contain at least one normalized card term, including 892 non-lexical Bank rows; 787 rows lack such a surface match. Matching strings in prompt, passage, audio or answer/model is only a candidate, may be Spanish/homographic/inflected or incidental, never validated sense or sufficient lexicon. 2208 candidate surface tokens from non-lexical Bank source stimuli/answers (length >=5, excluding dictionary single terms), not a list of new cards or vocabulary gaps; no lemmatization/corpus ranking. 14 focused incidental links include sister/mother/brother/aunt, weekdays, make it, before Thursday, if it rains, assuming and an agreement formula. Distinguish target, context and model. Lexical necessity for other tasks remains pending. Lexical POS, register, naturalness, empirical frequency and exact sense review remain open; priorities are editorial, not corpus.
- 110 irregulars = 75 core + 35 extension. Keep canonical filters; write priority suggestion pending PM. 167 expression references reuse dictionary keys; 18 scene references are not save keys or cards. Exact normalized overlaps and irregular base overlaps reported, no merge. Harbour candidate overlap; orange color vs fruit, light color vs weight and irregular verb separate. Preserve source-specific review keys. 
- 12 phonology modules = 96 perception + 24 guided production. 394 MP3 byte hashes verified against offline manifest, 294 principal and 100 batch; 299 principal index references (152 US, 147 GB), 5 additional US aliases; 48 task audio + 52 alphabet references verified against batch index/audit and SHA. All 48 task references match declared task text and path; this is metadata correspondence, not an acoustic transcript check. 43/491 canonical words have a principal index match; remaining 448 not matched on canonical text. 0/330 irregular button texts, 0/96 phonology stimuli and 0/18 scene phrases matched principal index. Locale/variant choice and fallback matter. Audio available is not quality or guarantee of device TTS. No acoustic/physical listening test, no generation.
- All 2400 rows assigned primary theme/complementary category; 817 graph nodes (10 themes + 35 language nodes + 281 source-qualified modules + 491 lexical cards); 29 source-declared module edges, no cycles or invalid links, no unclassified modules. Recovery suggestions exist for every row (same-module controlled tasks and/or existing theme anchors), not necessarily remediation of each error. No access locks or adaptive rankings added. Exact difficulty/required knowledge and whether remediation transfers remain uncalibrated.
- Nine sessions reuse R3.2 exact expanded anchors; session 9's repeat-deep instruction resolved to existing three core deep production models, a nonblocking editorial choice. No new exercise. Time Machine PPC destination count zero; deep PPC 6 and workshop PPC 12 existing alternatives. Every form has 12/12 audit links, rules, uses, examples, marker and contrast text inherited, forms not twelve morphological tenses. Present/Past/Future Simple core. Will, going to, present continuous arrangements and present simple timetable must be taught as contextual alternatives, not synonym substitution. Other nine forms remain.

## 4. Educational sequence and gap analysis

Do not create a duplicate theme for first contact: alphabet and greetings belong to identity; preserve health as separate theme. R3.1 ten IDs, objectives and phase order retained. Each generated bundle contains module/theory anchors, essential and complementary grammar, core/extension forms, lexical keys, expression references, pronunciation suggestions, controlled and self-rubric IDs, reception/production/interaction/mediation selections, recovery, evidence and gap. These are preparation and association, not a mandatory itinerary. See R3.2 nine sessions for intensive simple forms and R3.3 thematic lexical distribution. JRPG transfer uses existing original module and village quest contexts; no new route or reward. Do not assume isolated form exercises validate real-life transfer.

| Theme | Support | Reception | Production | Guided interaction | Identified mediation |
|---|---:|---:|---:|---:|---:|
| identity | 39 | 31 | 19 | 4 | 0 |
| relations | 30 | 5 | 2 | 0 | 0 |
| routines | 155 | 20 | 18 | 0 | 0 |
| shopping | 91 | 76 | 22 | 11 | 0 |
| work | 86 | 69 | 27 | 12 | 1 |
| travel | 73 | 80 | 23 | 7 | 2 |
| health | 79 | 44 | 19 | 3 | 0 |
| past | 207 | 26 | 18 | 0 | 2 |
| future | 149 | 4 | 13 | 1 | 0 |
| argument | 143 | 155 | 65 | 10 | 6 |
| complementary categories | 368 | 143 | 42 | 0 | 0 |
| total | 1420 | 653 | 268 | 48 | 11 |

One primary mode per row; zero means unidentified in conservative classification, not demonstrated absence. Controlled written answers not free writing; listening perception not spontaneous comprehension. Open self-rubric tasks do not prove accuracy, intelligibility or spontaneous production. Guided interactions not observed human conversation; mediation does not establish independent real-life collaboration. Family/future/routines most pressing, shopping/travel/work and argument relatively well represented in inventory, not demonstrated mastery. Past/future support-heavy. Audio synthesis, limited genuine interlocutor and lexical incidental coverage constrain real-life evidence. Redundancy candidate past-continuous-practice-8, no removal. No new activities allowed.

### Backlog (not implemented; owner authorization/PM decision required)

| Priority | Work | Evidence / owner |
|---|---|---|
| P2 validation gate | Independent R3.5 reproduce map, frozen hashes, artifact and regressions, assess editorial claims | 09/01; no prior PM R2 exception transferred |
| P3 | Review four prompt/rubric/ambiguity proposals and decide separate changes/rebaseline | 02/03/01; 17 total proposals all unapplied |
| High educational | Validate exact item grammar/lexical necessity, complementary skills, incidental sense and prerequisite coherence, especially family/future/routines | 02/03/05; 2383 grammar and 2016 dictionary-target links not confirmed |
| High educational | Human oral/written production, real interaction/mediation, acoustic and physical devices; check transfer via existing JRPG contexts | 09/01, R5, no fabricated learner results |
| Medium | Audit exact options/accepted alternatives and cloze ambiguity, explanation completeness, semantic redundancy and difficulty | 03/05/02; frozen objects require separate authorization |
| Medium | Review corpus frequency, variant/register, incidental lexical candidates; prioritize usefulness without empirical claims | 05; no automatic new cards |
| Medium | PPC machine destination, other non-core selectors/corrections and gaps in family/future/mediation; assess need for future expansion only after approval | 03/01; use existing deep/workshop now |
| Separate R1 | Issues #2–#4 remain outside R3.4 | 08/09/10/01 separate authorization |

All 17 proposals consolidated in export with source IDs, old/new values or resolved source-scope links, evidence, test, severity, owner, authorization and impact. R3-PROP-001/002 and R32-PROP-001/002 categorized P3 (potential consistency/ambiguity, no reproduced critical failure). R32-PROP-003 and 12 R33 proposals editorial improvements/review; no automatic defect escalation. R32-PROP-003 changes key if approved, requires explicit rebaseline. Bulk R33-PROP-011/012 refer to exact 384 activity / 491 lexical IDs for later review, not confirmed defects. No old scores regraded.

## 5. R4 input contract (proposal only)

Use immutable canonical registry as content authority. Input is exact candidate matrix and export manifest; validate commit, ID hash, five accepted invariants and all references before consuming. Resolve by ID/source/module, never duplicate task objects or index by text. Treat `reconciliation.grammar.necessary` as sampled explicit demand with evidence; source-module/form association and `suggested` are preparatory. Treat lexical targets as practice targets; `surfaceMatches` and focused contextual terms are not verified prerequisites. Unknown/pending remain visible; no automatic gating. `reconciliation.recovery.ids` are optional anchors only, not a recommendation engine. Use accepted R2 evidence, recoveryPlan and review-scheduler as sole authority for attempts, due, retry, mastery estimates, XP and progress; no new persistence namespace unless separately approved. Retain distinction self-rubric vs automatic, historical-only vs canonical, incompatible records not treated as new. Do not compute CEFR proficiency, speech scores or inferred competence.

For later guided flow, R4 may propose goal -> existing theory/example -> recommended grammar/lexis -> existing activity -> existing evaluation -> feedback/recovery -> optional application in existing JRPG; UI design, routing, gating and runtime integration require separate authorization. Resolve source-qualified module IDs, use existing routes, keep free access and no paid API requirement. Audio fields distinguish explicit MP3, index match/aliases and conditional TTS; no automatic claim of playback or acoustic quality. Do not expose internal proposal register as learner-certified material. R4 remains blocked until R3.5/PM and owner authorization.

## 6. QA 09 handoff, acceptance and freeze

- Validate exact current HEAD, run IDs/job IDs, both artifacts, outer archive digests, inner release ZIP and manifest digests, all sizes/hashes and sourceCommit. Verify runtime compare vs R2.9 zero dist changes and accepted offline fingerprint, five frozen hashes. Use existing candidate stage/verify and Python packager; do not change r2-dev label.
- Independently regenerate matrix and verify 2400/2400/24/2073/327, 879 IDs, 491/110, 167/18, 12 forms/nine sessions, 817 graph nodes, 394 audio, 17 proposals, no invalid references/cycles and row/CSV parity. Review scope and unresolved item-level fields; audit focused incidental and target annotations, samples of remaining modules. Verify no history regrading.
- Review all existing R2.9 regressions (21184 evaluation comparisons, 377 questions/1131 options, 12 deltas, 326 written, 28 intervals, 112 plans, 8 families/17 routes/35 sessions/192 submissions/87 IDs, four R2.9 scenarios, 22 historic tests, 40 accessibility states/141 complementary measurements). Do not weaken tests. Browser CI is not independently reproduced Chromium; R2 exception does not transfer. 
- Prior intermediate run 48268527036 demonstrated Node plus Python export integrity; exact HEAD CI and artifact identity to be reported in PR comment only after freeze (no later document-only commit). Technical preparation can be delivered for review even if exact-head job incomplete, but must be labeled pending and not accepted as frozen.
- Human bilingual/acoustic/physical validation, calibrated difficulty, individual necessity, authentic oral/written interaction and mediation, independent QA and PM decision remain open. No MCER certification. No R4, main, merge, issue remediation, tag, release, publication, deployment or Work.
