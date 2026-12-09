# R2.8 remediation — development, not acceptance

Baseline: ce6759690b4d9ad58094aa54632ca39dbdf5684c, r2-dev, CI 48192642263, artifact 16230549721. Owner authorized R2.8 only. PM-R2-20261209 and QA-R2-20261209 require three P2 remedies and two P3 clarifications. R1 issues #2–#4 excluded. No main/merge/publication/R3/R4.

## R2.8.0 characterization
Node 22.16 on the original verified inner ZIP reproduced DEF-001 (3/3 with last=false yields accuracy=1) and DEF-002 (nextTenseResult drops foreign). Original tests/fixtures retained. Frozen ID, keys and bindings tests stay unchanged. Read/write routes: learning-records, mastery, adaptive, analytics, bank UI, store, expansion, Everyday, grammar/tenses/labs and rich sessions. Existing rich task records remain canonical, historical aggregates are not backfilled.

## R2.8.1 evidence
Status absent/valid/incompatible; count relations checked in both directions, mode and canonical source checked, timestamp is a nonnegative safe integer within JS Date range. Incompatible values remain in v1 JSON, excluded from item counts and derived recommendations. An independent historical legacy challenge can still motivate reinforcement. Later attempts preserve the incompatible record; historical aggregates and session calculation retain their policies. Saturated counters are not overwritten. Store warning derived from preserved data, recovery through existing export/import and backups. Bank runtime excludes invalid evidence; no new store. Full registry check identifies source/mode mismatches. Local focused assertions passed; full CI required.