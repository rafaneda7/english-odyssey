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
