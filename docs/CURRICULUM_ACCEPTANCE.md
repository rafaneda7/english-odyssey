# Curriculum acceptance checkpoint — 8 December 2026

## Verified baseline

Commit `c12f8f1396e915e08c68c87e6708dcf99276ce3f`, [CI run 48150900472](https://github.com/rafaneda7/english-odyssey/actions/runs/48150900472): Node regression and Chromium completed successfully. 2,400 task records, 2,400 exact-content signatures, zero exact duplicate pairs; 2,073 controlled and 327 self-rubric tasks. Practice Library: 201 modules, 1,823 tasks. Dictionary: 491 distinct bilingual pairs. 110 irregular verb entries, 100 original batch audio hashes verified.

| Source | Tasks |
|---|---:|
| Original lessons | 56 |
| Batch 01 | 114 |
| Tense Masterclass | 117 |
| Grammar Academy | 137 |
| Interactive Tense Labs | 87 |
| Everyday English | 48 |
| Village quests | 18 |
| Practice Library | 1823 |
| Total | 2400 |

## Release acceptance — separate from inventory

- [x] Inventory target and stable IDs checked by npm run curriculum:inventory.
- [x] Regression suite and Chromium smoke routes at widths 320, 390, 768 and 1280 on the baseline above.
- [x] Historical save compatibility and isolated JRPG regression tests.
- [ ] Independent bilingual editorial review: check naturalness, translations, distractor ambiguity, explanations, accepted alternatives and model response word limits.
- [ ] Map specific module IDs to relevant CEFR descriptors for reception, production, interaction and mediation; verify coverage through representative tasks, not just level labels or grammar categories. Treat B1+ as consolidation.
- [ ] Review listening on actual devices and multiple English voices; check pronunciation contrasts acoustically. Browser TTS and simulated microphone tests do not establish acoustic quality.
- [ ] Evaluate spoken interaction and written production with human feedback; scripted dialogues and self-rubrics do not certify proficiency.
- [ ] Manual accessibility checks: keyboard, focus order, screen reader, contrast, zoom and reduced motion.
- [ ] Test real mobile devices, offline access where promised, import/export and interrupted sessions; record browser/device versions and outcomes.
- [ ] Verify deployment candidate and obtain explicit owner approval before any merge or publication.

## Review procedure

Use existing module and task IDs. Record issue, level, skill, observed defect, expected correction, reviewer and verification evidence. Preserve task IDs when editing; flag any material change to scoring and assess its effect on saved evidence. Do not remove historical activities or count cards, retries, conjugations or alternate answers as new tasks. Automated exact-signature matching does not detect every semantic duplicate.

This checkpoint documents the existing branch and a proposed acceptance process, not a completed independent audit or a certified CEFR curriculum.

## Audit increment 01 — 8 December 2026

Scope: initial technical/editorial audit, not completion of the independent acceptance checklist. No merge, no deployment, no change to main.

### CEFR evidence matrix (representative, not exhaustive)
Reference: Council of Europe, [CEFR Companion Volume (2020)](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-companion-volume) and [CEFR descriptors](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors). The functions below paraphrase relevant scales; they are not claims of formal alignment or learner attainment. B1+ is an internal consolidation stage, not a separate certification target.

| Stage | Reception evidence | Production evidence | Interaction evidence (guided only) | Mediation evidence / gap |
|---|---|---|---|---|
| Pre-A1 | skills-register-r1/l1: extract name from card/speech | skills-register-p1/p2: simple identity statements | dialogue-gate-check-l1/s1: greeting and personal details | No verified explicit mediation task in this sample; avoid assigning unavailable descriptor levels |
| A1 | skills-home-routine-r1/l1: room and object location | skills-home-routine-p1/p2: home and routine | dialogue-bakery-order-l1/s1: simple purchase | culture-train-options-w1: short practical message, but not a verified source-based mediation task |
| A2 | skills-travel-change-r1/l1: cancellation reason and travel change | skills-travel-change-p1/p2: describe disrupted journey | dialogue-appointment-change-l1/s1: negotiate appointment | culture-community-garden-w1: reminder, limited evidence of relaying information; add explicit source-to-recipient task |
| B1 | skills-team-message-r1/l1: completed work and pending action | skills-team-message-p1/p2: connected workplace message and explanation | dialogue-shift-briefing-l1/s1: seek clarification | culture-oral-history-w1: summarize source, attribute memories and distinguish documented facts |
| B1+ | skills-complaint-resolution-r1/l1: request and condition | skills-complaint-resolution-p1/p2: reasoned complaint | dialogue-scope-meeting-l1/s1: negotiate scope | culture-heritage-display-w1: synthesize three sources and limitations |
| B2 | skills-evidence-opinion-r1/l1: observation vs inference | skills-evidence-opinion-p1/p2: reasoned argument and oral recommendation | dialogue-committee-debate-l1/s1: respond to objection in simulation | culture-science-communication-w1 and capstone-citadel-w1: synthesize sources, contextualize evidence and communicate limitations |

Reception, production, interaction and mediation are communicative activities, not a list of grammar points. Tasks with prerecorded/synthesized speech and fixed responses are guided practice, not observed live interaction. Written models and self-rubrics do not demonstrate independent proficiency. Mediation at lower levels, online interaction, sustained spontaneous speaking, phonological intelligibility, diverse text/audio genres and human rating remain acceptance gaps. Map further descriptors at task level and validate with learner samples before release.

### Findings and corrections

| ID / scope | Defect | Correction / verification |
|---|---|---|
| skills-evidence-opinion-p1 (B2 writing) | 74-word model violates 80–120 instruction | 86-word model; alternative proposal added; regression for explicit word ranges |
| highlands-accounts, task 1 (B1+ reading) | Shared perception of bell inferred from chronology alone | Both witnesses now state that they heard the bell; same answer and ID/order |
| workshop-future-continuous-w1 (B1) | Near-duplicate auxiliary gap of deep-future-continuous-w1 | Full verb phrase in meeting context |
| workshop-future-perfect-w4 (B1+) | Near-duplicate of deep-future-perfect-w1, same participle build | New take/photos deadline transformation |
| workshop-future-perfect-w6 (B1+) | Near-duplicate by/until gap of deep-future-perfect-w2 | Full transformation placing already after have |
| workshop-future-perfect-continuous-w1 (B2) | Near-duplicate auxiliary gap of deep-future-perfect-continuous-w2 | Full verb phrase from a timeline with duration |

The near-duplicate screening used normalized token overlap and shared answers on 796 source rows, with four high-similarity pairs manually reviewed. This is a candidate heuristic, not exhaustive semantic deduplication. Repetition with a distinct communicative purpose is legitimate. A separate raw source scan extracted 1,318 tasks from selected library packs and checked stated writing word ranges; this did not constitute full bilingual editorial review. The inventory target remains unchanged by construction; CI must independently confirm it.

The four workshop replacements preserve their task IDs, record keys, grading type and count; their correct answers and learning demands changed. Existing scores are historical evidence for the earlier wording, not evidence of mastery of the replacement. No save keys are removed or migrated. Recommend repeating these four activities; do not silently reset learner progress.

### Accessibility and regression
- Curriculum practice: focus reference model before rubric, expose rubric heading as accessible name, mark English model/input language, retain focus when token buttons disable, announce ordered tokens, focus feedback before Continue and results heading on completion.
- Node regression additions: word ranges of all library rubric models where an explicit numeric range is stated, four workshop responses, explicit witness evidence.
- Chromium regression addition: actual focus and keyboard Tab/Enter through reference model, rubric, feedback and results. Existing persistence and responsive/JRPG tests remain in place.
- Execution: GitHub Actions triggered by feature branch commits; use the PR checks for the exact final commit. This document does not declare CI success until its corresponding run completes. No local clone/browser execution in this session. Physical-device, screen-reader, contrast/zoom, audio quality and human evaluation remain open.

Reviewer: ChatGPT assisted audit; independent bilingual/human acceptance pending.

## Audit increment 02 — 8 December 2026

Scope: second incremental editorial, semantic-candidate and functional audit on feature/basic-english-academy, starting from a6ffe6d. No additional activities, no main changes or release authorization. Prior acceptance checklist remains open.

### Production validity and linguistic findings

| Stable ID / scope | Defect | Correction |
|---|---|---|
| 23 source-dependent modules (46 production tasks) | Direct writing/speaking routes did not show the source required by the task | Attach relevant reading text to both production tasks; include written updates where needed. Listening routes do not show transcripts before response. |
| skills-register-p2, skills-home-routine-p1/p2, skills-travel-change-p2, skills-complaint-resolution-p2, skills-daily-schedule-p2, skills-weekend-message-p1, skills-volunteer-project-p1, skills-team-negotiation-p1, skills-project-status-p2 | Instructions did not explicitly disclose all substantive rubric criteria | Align prompts with the existing rubric; no rubric scoring changes. |
| application-phrasal-syntax-w3 | Valid fill out rejected | Accept in and out, explain both. |
| application-participle-clauses-w1 | Valid Realizing rejected | Accept Realising and Realizing, explain spelling. |
| workshop-future-simple-w7 | Unnatural positive-polarity use of anyone without context | Transform I will tell Lina to I will not tell Lina. |
| pronunciation-ch-sh-l4 | Same audio stimulus and answer as pronunciation-s-sh-l4, different intended contrast | Use sheep in a new sentence and contrast with cheap; retain the s/sh ship example. |
| past-perfect-continuous-practice-9, future-perfect-continuous-practice-9 | Repetitive short-answer drills with little advanced aspect demand | Assess preceding process vs completed result, and accumulated future duration vs result, respectively. |
| contrast-reported-questions-g1 | Near-duplicate of reported-speech-g2 | Transform a complete yes/no question to reported form with explicit time context. |
| village-side-eo-pre-a1-u01-l03-2 | Same spelling stimulus and name answer as eo-pre-a1-u01-l03-a02 | Identify the wrong letter in a traveller's card before correcting the full spelling; preserve the alias, audio and mission identity. |

Source modules: skills-evidence-opinion, skills-digital-check, skills-evidence-argument, skills-public-debate, skills-formal-resolution; extended-repair-brief, extended-school-exchange, extended-energy-choice, extended-volunteer-conflict, extended-data-privacy, extended-news-framing; culture-sports-centre, culture-train-options, culture-photo-exhibition, culture-community-garden, culture-oral-history, culture-nature-trail, culture-heritage-display, culture-repair-cafe, culture-music-review, culture-unreliable-narrator, culture-urban-shade, culture-science-communication.

The source-dependent tasks improve validity of existing reception-to-production and mediation practice. They do not establish exhaustive CEFR coverage or independent learner proficiency. Dialogue and oral production remain guided/self-assessed. The new reference region has an accessible heading and English language marking; empty alternative lists now explain that other rubric-compliant responses are valid.

### Reproducible candidate screening

Run `npm run curriculum:inventory -- --audit` for all candidates. Default CI output includes counts and up to 20 candidates. The tool considers the entire inventory, normalizes Unicode/case/punctuation for candidate retrieval only, checks comparable modality, shared answer and stimulus, and flags identical question or high token overlap (Jaccard >= .60 and >= 4 shared tokens), or identical listening audio and answer. Only known module display headings are stripped; preserve meaningful dialogue turns. Includes synthetic regression fixtures, option normalization collisions and numeric word-range checks for rubric models. These flags are not automatic deletion or grading rules.

- Initial run [48163551988](https://github.com/rafaneda7/english-odyssey/actions/runs/48163551988): 2,400 records, 2,878,800 possible pairs considered, 4 candidates, 6 normalized-option collisions, 0 explicit numeric word-range issues.
- Corrected heading/mode logic [48163947307](https://github.com/rafaneda7/english-odyssey/actions/runs/48163947307): 2 candidates (reported questions and spelling mission), same 6 collision flags and zero word-range flags; all four initial pairs reviewed. The repeated short-answer patterns were not identical questions; two were nevertheless replaced to increase aspect-specific practice. The basic future short answer and separate grammar exercise remain intentional reinforcement with different distractors/learning contexts.
- Six normalized-option collisions are legitimate distinctions in apostrophe, capitalization, question punctuation or defining vs non-defining punctuation: nouns-plurals-g4, writing-basics-g1/g2/g5, skills-register-v3, contrast-relative-clauses-g6. Do not normalize these exact-choice distractors into identical accepted responses.
- After the corrected scan, both remaining candidates were rewritten as documented above. See final CI for candidate counts. Shared source with different questions is not itself a duplicate. This lexical heuristic misses paraphrases, changed answers and different stimulus wording; a low count does not establish semantic uniqueness.

### Verification and saved evidence
- CI [48163473227](https://github.com/rafaneda7/english-odyssey/actions/runs/48163473227), commit 97f1eb7: Node and Chromium successful; logs show 46 source-based production tasks, direct routes, listening isolation, reviewed answer variants, inventory 2400/2400/0 exact duplicates, keyboard and JRPG regression.
- Node tests now cover the new source mapping, accepted and rejected alternatives, stable activity IDs, revised aspect, reported speech and mission transfer, and representative rubric prompts. Chromium tests cover direct writing routes, hidden listening transcript, capstone source, labelled reference region, alternative guidance, and existing focus/persistence regressions. Use CI for the exact final commit to confirm all tests.
- No save keys, IDs, count or rubric thresholds removed. Changed answer/learning demand at workshop-future-simple-w7, pronunciation-ch-sh-l4, past-perfect-continuous-practice-9, future-perfect-continuous-practice-9, contrast-reported-questions-g1 and village-side-eo-pre-a1-u01-l03-2 means earlier results remain historical, not proof of mastery of the replacement; recommend repeating affected tasks/courses/mission. Existing badge and progress retained. Changed prompts and source availability likewise improve later attempts without retroactively validating previous ones.
- Still open: independent bilingual review, complete descriptor mapping, deeper paraphrase/semantic screening, production/interaction assessed by people, real audio and device validation, manual WCAG checks, offline and release acceptance. No human, physical-device, screen-reader or acoustic tests claimed.

Reviewer: ChatGPT assisted audit; no independent human acceptance.

## Audit increment 03 — 8 December 2026

Scope: pedagogical progression and representative CEFR alignment, starting at `265d6fa`. Existing inventory retained; no main changes or release authorization.

### Implemented
- New recommended itinerary in `dist/academy/cefr-path.mjs`, exposed from the academy and Practice Library (`#banco/itinerario`). Six stages with 36 explicit task-to-scale references, existing module sequence, evidence status from existing records, recommended prior stage (not a lock), checkpoints and existing game/lesson transfer links. B1+ is consolidation. No new activities or save namespace.
- Adaptive practice defaults to the saved stage instead of mixing every level; the learner can still select any stage.
- Source-based mediation improved: `culture-workshop-board-w1` (Pre-A1) relays workshop information to Lina; `culture-train-options-w1` (A1) relays the updated train announcement; `culture-community-garden-w1` (A2) relays instructions to a new volunteer. Models and criteria now require accurate transfer to a recipient. Pre-A1 is preliminary written mediation practice; the text-only stimulus is not a full match for the illustrated-text condition of the official descriptor.
- B1 speaking and both B2 checkpoint production tasks now have separate explicit source texts; A1/A2 checkpoint instructions disclose required information. Revised nine checkpoint items' distractors across A2, B1+ and B2 to reduce obvious answers while keeping correct answer and task ID. Difficulty estimates are editorial, not calibrated psychometrically.
- Checkpoint result screen shows Reading, Listening, Grammar, Vocabulary, Writing and Speaking results separately for that session. A learner may meet the historical 6/8 controlled plus two self-rubric threshold while missing an entire reception skill; the UI now calls it a global threshold and explicitly marks zero-evidence areas for reinforcement. Existing pass policy and stored results remain unchanged. No separate skill score is persisted in session history by this increment.
- References: Council of Europe, [CEFR descriptor search](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search), [global scale](https://www.coe.int/en/web/common-European-framework-reference-languages/table-1-cefr-3.3-common-reference-levels-global-scale), [CEFR Companion Volume (2020)](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-companion-volume-and-its-language-versions), relaying information pp. 93–95. Mapping is representative, not accreditation; the detailed task IDs, scale labels and paraphrased objectives are in cefr-path.mjs.

### Distribution verified by Node
Practice Library only: 201 modules, 1823 tasks. Other curriculum sources are included in global 2400 inventory but not assigned a CEFR skill count here.

| Stage | Modules | Reading | Listening | Writing | Speaking | Grammar | Vocabulary | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Pre-A1 | 26 | 31 | 63 | 18 | 28 | 35 | 66 | 241 |
| A1 | 36 | 31 | 71 | 19 | 31 | 93 | 82 | 327 |
| A2 | 39 | 31 | 71 | 21 | 31 | 127 | 74 | 355 |
| B1 | 36 | 31 | 63 | 18 | 31 | 110 | 74 | 327 |
| B1+ | 31 | 31 | 55 | 20 | 26 | 85 | 66 | 283 |
| B2 | 33 | 31 | 55 | 19 | 27 | 76 | 82 | 290 |
| Total | 201 | 186 | 378 | 115 | 174 | 526 | 444 | 1823 |

289 self-rubric tasks in this library (115 writing and 174 speaking); interaction and mediation overlap these primary labels and are not additive. Item counts are not study time or proficiency evidence. Grammar/vocabulary dominate by count (970/1823). Route emphasizes communicative modules and does not add items for numerical balance. Full task-to-descriptor mapping, calibrated difficulty, broader genre coverage, online interaction, authentic partner interaction and human ratings remain pending.

### Regression and evidence
- Node [48166033330](https://github.com/rafaneda7/english-odyssey/actions/runs/48166033330), commit `e3dfe79`: PASS 36 representative mappings, stage recommendations, mediation and independent checkpoint production stimuli. Global 2400 records / 2400 exact-content signatures, 0 exact duplicates, 0 candidates under existing heuristic, 0 explicit model word-range issues. Browser status to be checked in the same run.
- Chromium additions cover itinerary and saved-stage default, full Pre-A1 checkpoint with both reading answers wrong while other criteria met, per-skill diagnostic and responsive itinerary routes. Existing regression retained. See CI for execution result.
- Task IDs, counts, grading modes and original pass threshold retained. Revised stimuli, instructions, models and distractors improve future attempts but old scores remain historical. Repeat modified tasks/checkpoints if updated evidence is needed. No independent bilingual review, acoustic testing, screen reader or physical-device testing claimed.
- Transfer links point to existing lesson/quest routes only, not a new game integration or proof of transfer. Genuine communicative performance still requires observation and feedback.

Reviewer: ChatGPT assisted editorial and technical audit. Full CEFR acceptance checklist remains open.

### Browser regression follow-up
The first new browser scenario failed in CI 48166033330: the test navigated to the same already-answered checkpoint hash, leaving its submit button disabled. Commit `1b60512` explicitly restarts the scenario via the checkpoint entry screen. Node regression passes in [48166470109](https://github.com/rafaneda7/english-odyssey/actions/runs/48166470109); consult that run for the Chromium outcome. This was a test navigation issue, not a confirmed scoring defect. No browser success is claimed before the job completes.

## Audit increment 03 — follow-up and technical closure

Starting HEAD `e000e5e`. Prior browser correction confirmed: [CI 48166470109](https://github.com/rafaneda7/english-odyssey/actions/runs/48166470109), commit `1b60512`, Node and Chromium successful, including the complete checkpoint missing-reading scenario, responsive routes, persistence and JRPG regression.

### Extended evidence register and traceability
- `dist/academy/cefr-coverage.mjs`: 30 further editorial evidence references (five per project stage), in addition to the prior 36; total 66 distinct task IDs, 11 per stage. Explicit evidence modes distinguish controlled response, guided simulation, self-rubric and partial practice. The scale names are reference/search targets, not certification or proof of full descriptor satisfaction.
- `npm run curriculum:inventory -- --cefr`: machine-readable register for all 2400 IDs, source, declared level or null, instructional stage where present, primary skill where known, task role, review status, mapped scale and evidence mode. No inference of official level from a tense or a local course stage.
- Verified by Node: 2011 records with declared level; 389 without (117 Masterclass, 137 Grammar Academy, 87 Tense Labs, 48 Everyday English). 66 reviewed examples and 2334 tasks explicitly marked descriptor-review-pending. These are counts of tasks, not the percentage of applicable CEFR descriptors covered. A declared level is editorial metadata, not calibration.
- Documented gaps: actual interlocutors, phonological control, illustrated Pre-A1 mediation, live online interaction/collaboration, interpreting data in diverse formats, group mediation, plurilingual/pluricultural competence, difficulty calibration and full descriptor-by-descriptor review. Reference: Council of Europe, [descriptor search](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search), [online interaction](https://www.coe.int/en/web/common-european-framework-reference-languages/online-interaction), [mediation](https://www.coe.int/en/web/common-european-framework-reference-languages/mediation). B1+ is treated as internal consolidation.

### Corrections
- Stable tasks `production-daily-messages-p4`, `production-travel-problems-p1`, `production-team-handover-p2`, `production-negotiation-brief-p3`, `production-formal-resolution-p3`: add an explicit incoming message or thread and recipient-focused reply (A1, A2, B1, B1+, B2). Keep models and grading mode; no real chat, no network service or automatic semantic rating. Pre-A1 remains foundational; do not infer an online interaction descriptor.
- `dialogue-evidence-briefing-s1`: attach actual figures and source context needed for standalone oral evidence briefing (80 to 120 registrations, actual attendance unknown). Listening tasks retain hidden transcripts.
- Checkpoint summaries now persist per-skill numeric aggregates within the existing session record; no written response, recording or new namespace. Validate the structure and totals before displaying it. Historical sessions without the field still show their original global result and explicitly lack a session-specific diagnosis; never reconstruct from later attempts.
- The itinerary checks all tasks in its recommended modules, including errors outside the representative evidence list. It recommends reinforcement before further practice or a checkpoint; when the route has been practiced and the latest valid checkpoint contains a zero-score skill, recommend an existing module/skill route for reinforcement. No automatic advancement, no locked content, no change to the historical threshold or badge rules.
- Independent human and difficulty evaluation plan: [CEFR_HUMAN_VALIDATION.md](CEFR_HUMAN_VALIDATION.md). Includes sampling, task-specific and analytic reviewer observations, partner follow-ups by stage, game-to-real-life transfer, privacy, qualitative pilot and later calibration, empty recording template. Not executed with human learners.

### Verified regression
[CI 48167940122](https://github.com/rafaneda7/english-odyssey/actions/runs/48167940122), commit `ad6770d`: both Node and Chromium completed successfully. Logs confirm 66 distinct evidence references, five online simulations, validation of checkpoint history, 2400 records / 2400 exact-content signatures, zero exact duplicate pairs, zero candidates under the existing lexical heuristic, old save/XP/reload. Browser confirms zero-reading diagnostic despite global threshold, persisted diagnostic after reload, private text not stored, simulated chat and standalone briefing sources, responsive 320/390/768/1280 and isolated JRPG regression. See current HEAD checks for documentation-only follow-up.

### Acceptance boundary
Phase 03 technical/editorial iteration can close; the full independent CEFR acceptance checklist cannot. A human pilot and full descriptor-level review, especially the 389 unbanded supporting tasks, remain open. No psychometric or acoustic evidence has been produced. No activity IDs removed, count unchanged; historical results for revised prompts remain historical and learners may repeat them. No Work, main change, merge or deployment.

## Audit increment 04 — accessibility, performance, offline and recovery

Starting HEAD `4db28cb`. Scope is technical quality, not completion of the independent pedagogy or release checklists. Reference: [WCAG 2.2](https://www.w3.org/TR/WCAG22/), especially 1.4.10 reflow, 2.1.1 keyboard, 2.4.7 focus visible, 2.4.11 focus not obscured, 2.5.8 target size (minimum) and 4.1.3 status messages. Automated tests cannot certify conformance.

### Implemented and evidence
- Mobile menu now opens with focus in navigation, closes on Escape and returns focus, uses in-flow layout to avoid covering content, closes on navigation, and preserves focus on same-route selection. Skip link focuses/scrolls main. Larger touch controls, radio/checkbox layout, dialog viewport constraints, and reduced-motion CSS. Reduced-motion game destinations open without walking animation; clear stuck movement keys on blur and visibility changes, save position when hidden, clamp frame delta, avoid repeated stationary DOM writes.
- axe-core 4.10.3 installed only in CI. Six routes sampled at 320 x 640 (home, learning path, CEFR itinerary, Reading, Writing, progress). [Initial audit 48170177587](https://github.com/rafaneda7/english-odyssey/actions/runs/48170177587) flagged 27 itinerary target-size nodes. Corrected with 44 px minimum targets and spacing. [Reaudit 48170699902](https://github.com/rafaneda7/english-odyssey/actions/runs/48170699902), commit `deb5b8d`: zero automated violations on all six sampled routes; gate fails if these scans find violations. 60 color-contrast incomplete node observations across routes (11+21+6+7+8+7, may repeat). Manual contrast checks still required, not zero contrast issues or full compliance.
- Performance: secondary images lazy/async; bank model dynamically imported only when needed, async route token prevents stale library rendering over newer routes. Same CI test configuration (fresh 320x640 Chromium, local HTTP, no throttling), one sample before lazy bank: 69 resource entries, 3,010,951 decoded resource bytes, DOMContentLoaded 73 ms, load 89 ms; after lazy bank: 54 resources, 2,469,711 decoded bytes, DOMContentLoaded 64 ms, load 79 ms. 15 fewer resources (21.7%) and 541,240 fewer decoded bytes (18.0%); timing variation is not a controlled benchmark. Zero initial MP3 and bank-model/bank.js requests in the latter sample. No Core Web Vitals or real-device claims.
- Offline: user explicitly prepares pack from Mi progreso; no first-visit full download. Scoped Cache Storage and service worker, 485 manifest resources including 294 original indexed audio files and 100 expansion MP3 files; 7,911,204 bytes in the last integrity scan. Static/dynamic module import closure and indexed lesson/audio assets verified. Serve cached app, audio single-byte ranges and hash navigation; repair missing resources; no arbitrary cross-origin caching, no save records in caches. Require secure context (HTTPS/localhost), storage capacity and initial connection. Browser TTS may require network. Browser eviction and persistence are not guaranteed. No claim of PWA installation or background sync.
- Initial offline browser attempt failed on reload because hash routing excluded the cached shell; strip URL fragment before lookup. [CI 48170058425](https://github.com/rafaneda7/english-odyssey/actions/runs/48170058425) and 48170699902 verified actual offline reload, reading task and local save, batch curriculum, audio HTTP 206 with expected byte range, game route and export. Content-derived cache version `sha256-67a43da99f05294ea748995b` verified by Node. For every future asset or SW change run `npm run offline:version` and commit updated manifest; CI enforces fingerprint. Add new runtime assets to explicit list first. No skipWaiting; old open clients keep their cache until new worker activates after closing tabs. Upgrade lifecycle has not yet been end-to-end tested.
- Recovery: retain unsaved in-memory progress in backup journal before import replacement, in addition to original on-disk data. No change to save key/version or IDs. Persistent storage warning with recovery link and storage event for concurrent tab changes; no auto-overwrite of current memory; interrupted file reads do not open modal on another route. Node recovery regression confirms unsaved snapshot roundtrip, XP retained. Additional browser tests exercise actual two-tab conflict, export of local unsaved state, offline export/import with invalid JSON rejection and missing-cache repair. See final CI for their execution result.
- Existing Node inventory and browser regressions continue to cover 2400 activities, historic saves, keyboard feedback, widths 320/390/768/1280, JRPG. No learner writing/audio content is newly persisted.

### Pending manual and deployment acceptance
- Screen readers (NVDA/Firefox or Chrome, VoiceOver/Safari, TalkBack/Chrome), manual focus sequence and visibility including dialogs, zoom/reflow 200%/400%, forced colors, text spacing, manual contrast over imagery and all game/exercise states; review axe incomplete results and test remaining routes.
- Physical iOS/Android devices, touch and orientation, real voice/audio quality and permissions, cold/slow network, storage denial/eviction and interrupted pack installation, deployed HTTPS/subpath and two-release update lifecycle. Cache integrity is not a substitute for exporting the save.
- Validate on deployed candidate, with learner and owner approval; no merge or publication. Prior independent CEFR/bilingual/acoustic acceptance remains open.

### Recovery regression follow-up
[CI 48170912974](https://github.com/rafaneda7/english-odyssey/actions/runs/48170912974) logs verify the new real multi-tab conflict scenario (persistent warning, newest save preserved, unsaved memory exported), offline export/import roundtrip, invalid JSON preservation and missing resource repair. The same run failed the original isolated fixture (21/22 checks) because it accessed the import field before the lazy progress view loaded. Commit `72ce1ae` changes the fixture to wait for the real control, retaining the original import/export assertions. [CI 48171332548](https://github.com/rafaneda7/english-odyssey/actions/runs/48171332548): Node and Chromium PASS, confirmed from completed job logs: 2400 exact-content signatures, fingerprint, zero automated violations across six sampled routes, 54 initial resource entries / 2,469,711 decoded bytes, real two-tab conflict and offline recovery, and original fixture 22 correct / 0 failures. No waiver of the historical test. Last changes after the verified code/test commit are documentation only.

## Audit increment 04 — follow-up and technical closure

Starting HEAD `d89c08b`; [prior documentation HEAD CI 48171744750](https://github.com/rafaneda7/english-odyssey/actions/runs/48171744750) Node and Chromium successful. No new curriculum records, save keys, deployment or merge.

### Contrast and extended WCAG checks
- Solid text surfaces over hero/atlas imagery, plain paper background, opaque map labels, stronger field/control borders and focus outlines, explicit badge/verb-card/textarea colors, decorative hero marker hidden from assistive technology, forced-colors styling. Keyboard scrollable named table regions, labelled timeline and level groups; profile focus restored after rerender and existing dialog focus reset when content changes.
- [First extended run 48173339254](https://github.com/rafaneda7/english-odyssey/actions/runs/48173339254) scanned 38 routes; three scrollable-region-focusable violations in tense detail, pillars and conjugator, two ARIA group observations, 18 remaining contrast observations in the original six routes (previously 60). Native modal keyboard test originally failed on focus moving to browser chrome/body; corrected the test to ensure no underlying page control receives focus, next Tab returns to dialog and Escape restores trigger. Table and group issues corrected.
- [Verified full run 48174200563](https://github.com/rafaneda7/english-odyssey/actions/runs/48174200563), `7090616`: 38 routes plus profile and game dialog, zero automated violations, 141 incomplete observations across the enlarged sample (all contrast). Original six: 60 -> 18 incomplete (70% fewer), all remaining original target colors measured separately in Chromium: numbered badges 6.56:1, atlas text 12.90:1, decorative hero marker 9.03:1, writing field 13.95:1. Verb-card foreground/background 13.74:1. Explicit solid-pair tests gate at 4.5:1. This is measured CSS color evidence, not proof of contrast under every visual overlap/state. Additional incomplete nodes in irregular verb translations and dialog text require review; follow-up test `1bdf855` extends measured ancestry to these targets and explicitly reports unresolved cases. See [CI 48174787246](https://github.com/rafaneda7/english-odyssey/actions/runs/48174787246) for that test-only change.
- Browser actual Tab/Escape, focus restoration after profile submit, game dialog, forced-colors focus, and reflow at 640x400, 320x256, 844x390 and 320x640. Six routes and dialog bounds per dimension, plus all 38 initial routes at 320px. Widths approximate 200% and 400% reflow from a 1280px reference; actual browser zoom and text magnification remain manual. No screen-reader/physical-device certification.

### Offline and recovery
- Settle each batch of concurrent requests before deleting incomplete installation cache. Per-resource SHA-256 verification prevents mixing bytes from different releases when old cached resources are missing. Failed install cannot replace current worker/cache. Explicit preparation distinguishes waiting update from active version and allows up to 300s for slow downloads. Missing resource can be repaired only if expected bytes match; otherwise return explicit unavailable response, not an incompatible resource. Cache eviction may still require online repair.
- `npm run offline:version` now generates both release fingerprint and 485 full resource hashes; Node checks them. Current runtime fingerprint `sha256-1450d20150c17cd575ea2b85`, manifest 485 files, 7,913,942 bytes, 394 recorded audio files. Intermediate stale-manifest CI failures were expected until regenerating from the matching build; no integrity gate disabled.
- In verified CI 48174200563, actual Chromium on localhost under /qa/english-odyssey/ tested initial failed download (HTTP 503), clean retry, full cache loss followed by online repair and offline reload; synthetic v1/v2 deployment with failed update, corrupted asset hash rejection, old clients isolated, old-version missing shell refuses new bytes, waiting activation after closing old tabs, unchanged save bytes, second-version offline reload. Test-only follow-up `e605a99` observes activation from an out-of-scope page and checks waiting update UI, see [CI 48174574706](https://github.com/rafaneda7/english-odyssey/actions/runs/48174574706).
- Browser injected QuotaExceededError on primary save, verified persistent warning and downloadable memory progress. Existing full regression covers invalid JSON, export/import, conflicts, historical saves, XP and isolated JRPG fixture. Node inventory: 2400 IDs/2400 exact-content signatures, zero exact duplicates; 66 representative CEFR mappings unchanged. 
- Cold load in CDP with cache disabled, 390x844, latency 150 ms, down 200000 bytes/s (1.6 Mbps), up 93750 bytes/s (0.75 Mbps): DOMContentLoaded 3862 ms, load 13434 ms, 54 resources, 2472449 decoded bytes, zero eager MP3 and main bank-model requests. One local sample, not field Core Web Vitals or guaranteed timing.

### Acceptance boundary
[PHASE04_MANUAL_QA.md](PHASE04_MANUAL_QA.md) records independent manual/physical/deployed checks. Remaining: visual contrast under overlap, all hover/selected/feedback states, screen-reader semantics, actual 200/400% browser zoom, text-only enlargement, real device and acoustic/permission checks, real HTTPS hosting and two-production-release update, independent learning validation. Full WCAG conformance is not claimed. Technical iteration has a verified full run, test-only refinements have their own CI. No Work, no main modifications, no merge or publication.

## Audit increment 05 — release candidate preparation

Starting HEAD `a9ccca3`. Both previously pending jobs completed: [48174787246](https://github.com/rafaneda7/english-odyssey/actions/runs/48174787246) and [48175027492](https://github.com/rafaneda7/english-odyssey/actions/runs/48175027492), Node and Chromium PASS. Logs at the exact starting HEAD confirm 2400 IDs / 2400 exact-content signatures, zero exact duplicates and zero heuristic candidates; 66 representative descriptor references; 485 offline resources (7,913,942 bytes) with fingerprint `sha256-1450d20150c17cd575ea2b85`; 22/22 legacy checks; 40 sampled states, zero automated accessibility violations, 141 incomplete contrast observations all measured by the complementary solid-color procedure, zero unmatched targets. Actual visual overlap, screen readers and physical-device checks remain open. Throttled sample 54 resources, 2472449 decoded bytes, DCL 3858 ms, load 13431 ms, zero eager MP3/bank requests. Offline lifecycle, cache recovery, quota warning/export and reflow verified.

### Candidate distribution
- `rc.1` is an artifact label, not a published release or runtime version bump. No runtime bytes changed during preparation; the original save schema and fingerprint remain.
- `tools/release-candidate.mjs` stages 485 runtime assets plus worker and manifest (487 site files), verifies hashes against the offline manifest and the exact Git commit, stages provenance/Flite notices separately, and emits RELEASE_MANIFEST.json. Refuses unexpected files and existing staging directory. No source rescue, QA fixture, learner save or Git history in the delivery.
- Both browser suites now run against the staged runtime; temporary historical fixture installed only there and removed before final verification. Node suite remains unchanged. Candidate job depends on both successful regressions, packages exact committed bytes with deterministic ZIP entry metadata, re-reads all entries, verifies archive checksum and uploads an Actions artifact (30-day retention). It does not publish or deploy.
- Historical docs/README now distinguish the original 56 activities from current 2400. [RELEASE_CANDIDATE.md](RELEASE_CANDIDATE.md) records gate, scope, package instructions, rollback and explicit authorization. Root LICENSE was not found; owner confirmation of distribution terms and resource rights is required. Existing provenance and Flite notices are preserved, not treated as blanket permission.
- Exact candidate status is determined by the corresponding CI run and artifact metadata on PR #1. Candidate preparation does not mark independent human acceptance, rights clearance or production hosting as completed. No merge, tag, public release, main change or ChatGPT Work.


## R1 remediation — rc.2 (2026-12-09)

Baseline: `b1cb47c285950d104997a942bfb638959f73d495`, [rc.1 CI 48176465620](https://github.com/rafaneda7/english-odyssey/actions/runs/48176465620) and artifact 16226001091. R1 found a P1 in previously cached bytes and two P2 coverage gaps. rc.1 is not eligible for public release.

- R1-DEF-001: `5fcf71c8b2473166cb4f9413deab1d70a55eee1b` verifies SHA-256 for cached bodies; explicit status/prepare scan in batches of 12, fetch validates only the requested body, downloads validated once, prepare avoids a second full scan. Corrupt or missing bytes are repaired only with the exact version; otherwise HTTP 503. Cache Storage has no trustworthy mutation notification; a persisted or in-memory validity flag alone would conceal later corruption. No save schema or curriculum runtime changes. Offline version `sha256-e53664a9632e534b1d3fc4d1`. [CI for correction](https://github.com/rafaneda7/english-odyssey/actions/runs/48185012098) completed successfully.
- R1-QA-002: `044513510091bf2dd2a796c8bb07980deb73af29` freezes exactly 2,400 sorted IDs via SHA-256 of canonical JSON, baseline extracted from the verified rc.1 ZIP; `npm run curriculum:inventory -- --ids` emits the set. Historical lesson/level/review/challenge/skill keys and positional word/task bindings also frozen. No additions or removals. [CI](https://github.com/rafaneda7/english-odyssey/actions/runs/48185178005).
- R1-QA-003: `bd670eed824a05cee1f1c263a379dbc0956cbf7e` adds real Chromium Cache Storage corruption, online/offline and old/new version checks, save comparison and a generous hot-cache timing bound while retaining previous scenarios. `305e7246ad1a61b33481ced1ab3b5a689751b87c` adds Node VM regression to npm test; focused local Node 22 test PASS with 485 assets and exactly 20 reads/hashes, no network fetch for 20 valid hot-cache requests (16 ms including audio range check, not a physical-device benchmark). [Browser CI](https://github.com/rafaneda7/english-odyssey/actions/runs/48185246596), [VM CI](https://github.com/rafaneda7/english-odyssey/actions/runs/48185463791). Check actual conclusions, not merely links.
- R1-OPS-004: keep existing action versions until compatibility of replacements is established; Node runtime for application tests remains 22. No controls weakened.

**Acceptance:** rc.2 is a technical candidate under remediation, not approved. Exact final HEAD, CI, manifest and ZIP SHA-256 must be checked together in Actions before independent R1 re-acceptance. Human linguistic/pedagogical, acoustic, accessibility/manual, physical device, deployment and rights gates remain open. No Work, merge, tag or public deployment. Do not start R2 until independent QA accepts R1.


## R2 — infraestructura, no ampliación curricular

R2 conserva el inventario congelado de 2.400 actividades y las 24 preguntas históricas excluidas. Las 66 referencias revisadas no constituyen una validación MCER global. El nuevo modelo separa evidencia automática, autoevaluación e insuficiencia de datos; no acredita niveles. Ver [R2_LEARNING_ENGINE.md](R2_LEARNING_ENGINE.md). Pendientes QA independiente, aceptación PM y todas las comprobaciones humanas, acústicas y físicas no realizadas.


## R2.8 — acceptance hardening
No curriculum changes. The two verified original candidate ZIPs and the remediated local runtime have identical 2400 authored/generated task objects and 24 historical exam objects; original freeze hashes retained, plus whole-object and exam tests. R2-DEF-001/002 remediated in development, broader E2E suite added, P3 labels/notice clarified. Exact CI and artifact verification in the PR delivery comment. No independent acceptance, language certification, physical/audio/human validation or release.

## R2.9 evidence consistency
No curricular objects or historical exam changes; R2.8 frozen hashes, distractor fix, E2E and historical regression gates retained. Additional canonical-bank/warnings/irregular/overflow gates and 326 written comparisons; results in R2.9-DEV. No CEFR certification or human/physical/acoustic validation. Independent QA and PM acceptance pending.

## R3.0–R3.1 — educational consolidation (2026-12-09)

Normative baseline: R2.9 `ad5ad59f6ad7027c37c002d8bbd43046c11e66de`, [PM formal acceptance](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7537924369) and [QA-R2.9](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7537809288). The owner explicitly authorized only these two increments. Earlier historical release/phase reports do not override the R0–R8 roadmap.

- [R3 curriculum audit](r3/R3_CURRICULUM_AUDIT.md), [thematic progression](r3/THEMATIC_PLAN.json), [language prerequisites](r3/LANGUAGE_PREREQUISITES.json), [handoff 01/03/05](r3/R3_HANDOFF.md), [editorial overlay](r3/editorial-overlay.mjs).
- Read-only canonical registry matrix 2400/2400, eight families, 24 historic exam questions separate; five frozen hashes verified in Node. No modification to `dist/`, frozen tasks, scoring, answers, rubrics, bindings, save v1, XP, audio or JRPG. Existing 66 representative references retained. 389 null levels remain null with editorial difficulty context; 57 missing canonical skills inspected and classified in the external overlay only.
- Ten primary themes with goals, ordered existing anchors, nonblocking dependencies and recovery; four complementary categories. Proposed graph for all 23 grammar modules and 12 tense forms, simple forms prioritized. Two frozen-object proposals only, both pending specific approval. 491 unified dictionary pairs (42+65+384), 110 irregulars. No new activities.
- [CI 48213376633](https://github.com/rafaneda7/english-odyssey/actions/runs/48213376633), commit b1379e4, regression SUCCESS, complete matrix CSV/JSONL and related exports uploaded in [artifact 16242193141](https://github.com/rafaneda7/english-odyssey/actions/runs/48213376633/artifacts/16242193141). Earlier new assertion failed because it confused 384 library cards with 491 combined dictionary pairs; corrected using existing mergeVocabulary contract, not by changing content. Matrix regenerates with `npm run curriculum:r3 -- r3-output`. Exact final CI status and artifact are recorded in the PR delivery comment.
- Not exhaustive bilingual review, item-specific grammar/lexical requirement validation, calibrated difficulty or MCER certification. 938 rows pending individual descriptor review and 1396 stand-alone language-support rows not assigned direct communicative descriptors; remaining independent linguistic review applies to all. Guided interactions and self-rubric tasks do not establish human performance. No R2 exception inherited, independent R3 QA/PM acceptance pending.
- R3.2 grammar and R3.3 vocabulary require separate authorization; then R3.4 reconciliation and R3.5 QA/PM. R4 blocked. Issues #2–#4 R1 excluded; no main changes, merge, Work, tags, release or deployment.

## R3.4 — consolidated curriculum map (2026-12-09)

Owner-authorized R3.4 only. [Report / gap backlog / R4 input contract / QA handoff](r3/R3_4_CURRICULUM_RECONCILIATION.md). Entry e9f06cf30b1a091bcf0502e9aea8b43e42a72812. R3.0/1, R3.2 and R3.3 definitive CI 48213907366, 48216340777, 48221161492 SUCCESS; not formal educational acceptance.

- Same canonical registry, existing generator extended via read-only join of R3.2/3 source tables. 2400 IDs/objects, eight families, 24 historic questions excluded, 2073 auto/327 self, five frozen hashes unchanged. No runtime, save, XP, badges, reviews, audio or JRPG changes. No offline manifest update. r2-dev packaging identifier retained.
- 879 grammar IDs (137+117+87+538), 23 topics, 12 forms and nine simple sessions; zero PPC Time Machine destinations, 6 deep/12 workshop alternatives. 491 cards, 110 irregulars (75/35), 167 expression references and 18 scene references, no exact normalized overlap of scene expressions with the expression subset, six irregular/card same-base associations kept separate. Three dictionary homograph groups kept separate; no merge.
- 394 MP3 byte hashes checked against offline manifest; 294 main/100 batch; 299 main keys, five aliases; all 48 batch task audio references match task paths and declared text, 52 alphabet references verified. No acoustic claim. 43 canonical card words index-matched, zero of 330 irregular button texts/96 perception stimuli/18 scene phrases. Device-dependent TTS distinguished.
- 10 theme bundles, 817-node acyclic dependency graph, 29 source-declared module edges, zero unclassified modules, all rows have suggested recovery. No lock or second adaptive engine. 389 null levels, 57 null skills unchanged, 66 representative references, 938 descriptor pending, 1396 stand-alone support without direct descriptor. 1420 support, 653 reception, 268 production, 48 guided interaction, 11 identified mediation.
- 17 targeted grammar-demand annotations and 384 explicit lexical answer targets; other item-specific necessity remains pending (2383 / 2016 respectively). 1613 surface matches by row, 892 non-lexical Bank rows; 2208 incidental candidate tokens, 14 focused contextual links. Associations not necessity, sense validation or new vocabulary cards. Complementary skills not inferred. 17 proposals consolidated, none applied. No human bilingual exhaustive review, acoustic testing, validated learner proficiency, independent R3 QA, or MCER certification.
- Node generator plus Python export cross-check and manifest gate added without weakening existing regression. [Intermediate CI 48268740132](https://github.com/rafaneda7/english-odyssey/actions/runs/48268740132) SUCCESS all three jobs; subsequent code resolves ninth session transfer IDs and has passed Node/Chromium in 48268962701 at verification. Exact final HEAD CI, commit register, artifact digests/identity and QA 09 handoff will be recorded on PR #1 (no document commit after freeze). No transfer of PM-R2-EX-001 automatically. R3.5 and PM decision pending; R4 blocked. Issues #2–#4 excluded; no main/merge/publication/deployment/Work.

## R3.6 — semantic consistency remediation (2026-12-09)

Normative [PM-R3.5](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7548362354), [QA-R3.5](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7548004711). Entry 4db4db6c6c8d3db0a3dbbfb6a35dbe54a7e0b4d5. Owner authorized R3.6 only. [Remediation report and contract](r3/R3_6_SEMANTIC_REMEDIATION.md) supersede earlier mode/recovery counts and provisional R4 contract.
- R35-QA-001: 59/59 historical affected IDs individually reviewed plus 51 additional prompts; 41/10/8 primary modes in original population (interaction/mediation/production). Global 1420 support, 653 reception, 226 production, 85 simulated/explicit-turn interaction, 16 mediation demand. All interaction/mediation labels have item-specific provenance. 66 references and canonical level/skill fields unchanged. No human performance claim.
- R35-QA-002: 11600 old edges reconstructed, 228 formal targets excluded from any suggested recovery/preparation (114 origins, 45 destinations). 7379 thematic preparation-only, 3982 pending, one specifically justified manual did/did-not base-form link, 238 excluded (228 formal plus 10 restricted-origin links). Zero automatic eligibility; empty automatic lists are intentional. All projections verify exclusions; R2 Adaptive Engine remains sole ranking authority.
- R35-QA-003 remains open under PM-R3-EX-003; no canonical changes. R36-OBS-001 new inherited hotel rubric conflict independently characterized by developer using original Node evaluator; 2/3 fails vs 3/3 passes, same pattern as p7. Separate conservative metadata quarantine pending QA/PM, no PM exception granted. No automatic selection, recovery, compliance, mastery or progress inference for both IDs; manual access/history unchanged. 17 proposals 1 P2/3 P3/13 editorial, no frozen edits. 
- R36_R4_CONTRACT.json schema R3.6-1 pinned to sourceCommit. Input only; R4 must enforce/test policy; no runtime filter implemented. 22 generated files including manifest, new 110-review JSONL, recovery relation JSONL and contract JSON. Intermediate CI 48287682149 three jobs PASS, later f305067 regression PASS with quarantine and two clean generations of 22 byte-identical files; exact final HEAD CI and both artifact digests recorded in PR comment after freeze. No later commit after candidate identity is recorded.
- Preserve 2400 IDs/objects, 2073/327, 24 historic, five frozen SHA, v1, XP, badges, keys, bindings, intervals, 394 audio, JRPG, 500 runtime payloads, 493 offline resources and fingerprint sha256-bd73d2afcc14b1348aff8080. No dist modifications. No main/merge/tag/release/Work/deploy/publish, R1 #2–#4 untouched. No R3 acceptance or R4 execution. QA 09 focused reacceptance then PM 01 decision, including new observation and renewed exceptions if justified. Preserve chained next-prompt protocol.
