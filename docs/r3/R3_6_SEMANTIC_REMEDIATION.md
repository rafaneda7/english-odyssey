# R3.6 — Curriculum Semantic Consistency · Remediation Report

## Scope and authority

Owner authorized only R3.6. Normative [PM-R3.5](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7548362354), [QA-R3.5](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7548004711), [R3.4 delivery](https://github.com/rafaneda7/english-odyssey/pull/1#issuecomment-7546446063). Entry HEAD 4db4db6c6c8d3db0a3dbbfb6a35dbe54a7e0b4d5, CI 48269522403, runtime 16267626568, curriculum 16266458063. Accepted R2.9 ad5ad59f6ad7027c37c002d8bbd43046c11e66de, CI 48208624935, runtime 16240345588. R3 remains open, R4 blocked. Earlier R3 documents are historical: this report and the versioned export supersede their modality counts, recovery suggestions and provisional R4 contract, not the underlying activities. No content proposals implemented, no dist changes.

## R35-QA-001: modality consistency

Historical R3.4 mode function retained solely to identify the original affected population. The exact set of 48 interaction + 11 mediation IDs must equal the explicit decisions in docs/r3/r36-semantic-review.mjs. Every resulting interaction or mediation label requires item-specific assisted editorial inspection. R36_COMMUNICATIVE_REVIEW.jsonl exports 59 original and 51 additional reviews (110 total) with before/after, source prompt, model, rubric, source reference, complementary references, reasons and limits. Source objects and canonical level/skill/ref fields unchanged. Prompt-derived objective explicitly describes the elicited task, not observed performance.

Original 59 -> 41 interaction, 10 mediation, 8 production. The 51 additional cases include 44 interaction, six mediation and one production retained. No inferred live exchange or independent proficiency. The source-prompt meaning is primary; complementary CEFR scales are recorded separately. Examples evidence-briefing-s1, committee-debate-s1, research-interview-s1, shift-briefing-s2 and culture-music-review-w1 are production. A one-way presentation to someone is not by itself interaction. Capstone proposal is production with source synthesis complementary. Simulated requests, explicit replies, conditional follow-up and partner/recording alternatives are differentiated; mediation from prompt perspectives or model-only examples cannot demonstrate faithful processing of an independently supplied source. Review status remains assisted editorial, pending QA.

| Primary task demand | R3.4 | R3.6 |
|---|---:|---:|
| Language support | 1420 | 1420 |
| Reception | 653 | 653 |
| Production | 268 | 226 |
| Interaction (simulated or explicit turn; not observed) | 48 | 85 |
| Mediation task demand (not human validated) | 11 | 16 |
| Total | 2400 | 2400 |

Increased count of interaction reflects additional reviewed prompts, not added tasks or inflated measured learner outcomes. CSV/JSONL, module summary and thematic counts generated after semantic review. The 66 representative references, 938 descriptor-pending, 1396 stand-alone support, 389 null levels and 57 null canonical skills remain unchanged. No exhaustive linguistic/human validation.

## R35-QA-002: recovery consistency

Locally reproduced R3.4 artifact: 11600 old edges, 228 directed to formal assessments, 114 distinct origins and 45 distinct destinations. New generator reconstructs those historical edges only for audit. R36_RECOVERY_RELATIONS.jsonl retains originId, targetId, type, provenance, justification, validationStatus, targetIsAssessment and eligibleForAutomaticRecovery. All former formal destinations are excluded by canonical isAssessment; none are offered as preparation or recovery. Excluded activities also have no suggested links in either direction. Same module alone is pending, thematic anchor alone suggestion-only. No automatic eligibility; row recovery.ids and automaticIds, thematic recoveryIds and automaticRecoveryIds are intentionally empty. Optional preparationIds are not recovery; pendingIds are audit only. One targeted manual relation past-simple-practice-2 -> past-simple-practice-3 shares base form after past auxiliary did/did not. It does not diagnose a learner error or automatically rank remediation. This conservative design avoids manufacturing 2400 plans. All existing direct access and R2 adaptive behavior untouched.

Cases eo-pre-a1-u01-l02-e01: old e02/e03 formal excluded; name/room exercises not specific letter-case remediation. ev-appointments-listen-1: body-part cards are thematic only, same-scene reading not established auditory error recovery. ev-work-writing-production: classroom reading is thematic only, rota comprehension not specific written message remediation. No specific manual link claimed for these three. Thematic preparation modules retained explicitly as preparation, not automatic recovery; formal assessments still available as explicit/manual assessments, not removed from registry. The original thematic source file is historical editorial input, not a consumer contract. R4 uses generated R36 contract and metadata.

## R35-QA-003: PM-R3-EX-003 and new observation

production-personal-card-p7 unchanged. Canonical assessor locally reproduced [0,2] => 2/3 met=false, [0,1,2] => 3/3 met=true. The gratitude criterion is not requested by prompt. The exception is OPEN, not resolved. Row automation.restriction and R36_R4_CONTRACT.json record manual direct access and explicit false reliableComplianceEvidence, eligibleForMastery, eligibleForObjectiveProgress, eligibleForAutomaticSelection and eligibleForAutomaticRecovery. Thematic selection/evidence/recovery arrays exclude ID; catalogue IDs and history remain for traceability. Module maps and grammar-vocabulary projections are catalogue only with policy; no automatic lists permitted. R4 must enforce/test actual filtering before any automated route. Separate authorized correction plus approved rebaseline before pilot/R5 closure/publication, no historical regrading.

**R36-OBS-001 — additional inherited prompt/rubric conflict (severity for QA/PM adjudication, potential P2).** dialogue-hotel-issue-s1 asks to report faulty key and request a check; rubric requires "Número." as third-party room identification, model includes room 214; criterion is not explicitly requested. Local Node assessor reproduced [0,2] => 2/3 met=false; [0,1,2] => 3/3 met=true. Do not silently fix frozen prompt or extend PM-R3-EX-003. Same conservative metadata quarantine pending QA/PM, with exceptionId null, no automatic evidence or selection, manual access unchanged. This is a new finding, not an eighteenth approved proposal or a PM waiver. QA should assess severity and PM decide whether localized specific correction/rebaseline or explicit separate exception is needed. R3/R4 not formally accepted. No claim that all other rubric mismatches were exhaustively audited.

## Proposal decisions

All 17 existing records exported, 1 P2 / 3 P3 / 13 editorial; none applied to frozen content. PM decision source, responsible owners, authorization and specific decision status retained. R3-PROP-001 temporary exception, R3-PROP-002 educational debt; R32-PROP-001/002 review register/referent, 003 deferred rebaseline. R33-PROP-001..009 future cross-references, contextual senses/labels, editorial priority, views, IPA, separability, formal alternative and live annotation per PM. 010 clarification only: pronunciation suggested preparation not obligatory prerequisite/lock. 011 later cloze ambiguity audit, 012 later lexical frequency/POS/variants/register/naturalness with sources. No fabricated frequency or blanket defect.

## Versioned R4 input contract

R36_R4_CONTRACT.json schema R3.6-1 pinned to sourceCommit. Canonical R2 registry/evaluation/evidence/persistence/review/adaptation sole authority. Usable with traceability: IDs, source, coherent explicit goals, evaluation mode, models/examples and valid R2 evidence subject to exclusions. Suggestion only: themes, grammar/lexis/context/surface, preparation, specific manual practice, pronunciation. Never automate unproved prerequisite, pending/contradictory mode, surface-derived lexical necessity, unjustified recovery, CEFR mastery, incompatible/insufficient evidence or exclusions. All catalogues (including module maps, lexical occurrence lists, audio and tense lists) are not automatic selections. No new progress model or gating. R4 must enforce policy, retain manual access/history and use R2 Adaptive Engine alone. No guided route has been built or tested in runtime.

## Regression and determinism

```sh
npm test
npm run curriculum:r3 -- r3-output-a
python3 tools/verify-r34-exports.py r3-output-a
npm run curriculum:r3 -- r3-output-b
python3 tools/verify-r34-exports.py r3-output-b
python3 tools/compare-r36-exports.py r3-output-a r3-output-b
```

CI starts from two absent output directories, verifies both, compares exact file set, sizes, bytes and SHA-256 including complete manifest; only A uploaded. Existing 19-entry R3.4 package becomes 22 entries (three new projections: review, recovery, contract). Existing Python verifier extended; no baseline assertion weakened. Intermediate run 48287682149 on 3453dfe passed all three jobs and two clean generations of 22 identical files; subsequent quarantine and additional tests require exact final CI. Original R2 tests preserved. Locally examined previous runtime ZIP source, original 59 and additional prompts/models/rubrics, reproduced old recovery counts and both rubric cases using actual Node assessment. CI is separate from local author verification, not independent QA. Final freeze requires exact three green jobs, download both new artifacts, CRC, all hashes and sizes, 500 payloads equal to R2.9, 493 offline resources and five frozen hashes. Final SHA and commit registry in PR delivery comment only, no later documentation commit.

Five frozen hashes: IDs 981e55e41ce8d9cdfcb86dab20b281ddf6c1cf41d10faa53d6309fae550efb48; objects 75995931c0af728611568e9b8b62ca6150269ca304c322e4ab7febf6db350670; exams fdbfc97f77aa462cdbdff325fb40e16503da0c41ecd6a7ab40cb199c473a3dd3; keys 05e1fd3a82dfb08cab7f57356e4cc967298cb9e317929fc123788046ec466e3a; bindings 9ba9f30657904bbd0dd821b2559b43f00b6680f096995ef61b58aae5d64f1520. 2400 activities, 2073 auto/327 self, 24 historic questions excluded; runtime label r2-dev, offline sha256-bd73d2afcc14b1348aff8080. No update offline or notices needed. No R1 Issues #2–#4. No changes main, merge, tag/release, Work, deploy or publish.

## Handoff

QA 09 focused reacceptance: verify original two P2 repairs, all 59 and additional reviewed cases, projections, actual recovery filtering and new observation, PM exception remains open. Reproduce determinism if possible and verify exact CI and artifacts. No inherited PM-R2-EX-001 / PM-R3-EX-001/002 automatic transfer. Local Chromium/checkout limitations and human bilingual/acoustic/physical validation remain separate. QA records QA-R3.6 comment, then creates autonomous prompt for PM 01 with actual evidence and constraints. PM decides closure, explicit exceptions or localized remediation; only separate owner authorization allows R4 (07), and no student pilot or publication until mandatory corrections and human/physical/rights gates resolved. Preserve chained continuity protocol through R4–R8: every responsible conversation records real HEAD/CI/artifacts/hashes, results, open defects, limitations and official comment, determines next role, supplies one complete autonomous prompt with exact verified identity, prior references, scope, criteria, deliverables, restrictions and this same protocol. Prompt generation never authorizes execution; owner sends it to authorize each next stage. No automatic QA/PM acceptance, merge or publication.
