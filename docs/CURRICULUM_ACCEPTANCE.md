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
