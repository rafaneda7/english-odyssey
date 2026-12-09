# English Odyssey — technical development candidate r2-dev (R2.9)

**Status: R2.9 remediation candidate, not independently accepted and not a published release.** QA-R2.8 and PM-R2.8-20261209 rejected definitive acceptance of R2.8, while accepting its demonstrated corrections. This increment addresses one residual P2 and three P3; exact CI, independent QA and PM decision remain necessary. This candidate identifier is a packaging label, not a Git tag or a change to the historic in-app v1.0.0 label. The exact source commit and resource hashes are recorded in the generated RELEASE_MANIFEST.json. The public site's deployment status is not inferred from this branch.

## Current R2.9 distribution

493 offline resources; 495 site files, 5 notices plus RELEASE_MANIFEST.json. The offline fingerprint is `sha256-bd73d2afcc14b1348aff8080`. The generated manifest identifies the exact commit, inventory and hashes; use the corresponding Actions run and R2.9-DEV PR comment for actual conclusions, artifact IDs, expiry and ZIP hashes. The technical label remains r2-dev; no release or deployment is authorized. Historical R2.8 HEAD 7887badc5c3de2b8691e3daa58786c45d1567660 (CI 48200419868; artifact 16236425965) and original r2-dev HEAD ce6759690b4d9ad58094aa54632ca39dbdf5684c (CI 48192642263; artifact 16230549721) are not this remediation candidate. Original rc.2 is the historical R1 baseline. Save v1 and 2,400 activities/24 separate exams are retained. R1 issues #2–#4 remain outside R2.8. No CEFR certification or human/physical testing is claimed.

## Scope and known boundaries

- 2,400 inventoried activities (2,073 controlled and 327 self-rubric at baseline), 201 Practice Library modules / 1,823 tasks, 491 dictionary pairs, 110 irregular verb entries, 394 recorded MP3 files.
- Six learning stages Pre-A1 to B2; B1+ is internal consolidation. 66 representative task-to-scale references, not exhaustive descriptor mapping or an accredited exam. Original 14 lessons and 24 original regional exam questions retain their historical accounting; the original exam questions are not added to the 2,400.
- Playable village chapter and five regional atlas expeditions, not a claim of six full JRPG campaigns. Guided interactions and self-rubrics do not independently assess conversational proficiency.
- Local save schema v1, no account required. Export JSON to retain progress across different origins, browser profiles or devices. No guarantee against browser storage eviction. Offline pack requires initial connection and HTTPS or localhost; system voice synthesis may need connectivity.

## Release gate

| Gate | Required evidence | Status at preparation |
|---|---|---|
| Inventory and IDs | Node inventory, exact signatures, historical save tests | Prior full CI passed; rerun exact candidate |
| Runtime integrity | Per-file SHA-256 and exact committed source bytes, no QA/private/rescue files | Candidate build and verify in CI |
| Browser regression | Both suites against the staged runtime, isolated legacy fixture removed before packaging | Candidate CI required |
| Offline lifecycle | Interrupted download/update, hash mismatch, subpath, old/new cache isolation, save recovery | Prior full CI passed; rerun candidate |
| Accessibility | 40 sampled states, zero automated violations, contrast review and keyboard/reflow | Prior CI passed; physical/manual checks remain |
| Performance | Recorded cold throttled sample, no eager audio or bank | Prior CI passed; field measurements pending |
| Human and device acceptance | Independent linguistic/pedagogical, screen reader, physical audio/mobile and real zoom | Open |
| Deployment and rights | Owner verifies destination, HTTPS scope, access, resource rights and licensing | Open |
| Publication | Explicit owner authorization and protected branch workflow | NOT authorized |

The project does not have a root LICENSE file verified at preparation. Existing provenance reports and Flite notices are retained; they are not a blanket grant of rights or a legal clearance for all materials. The owner must confirm intended code/content distribution terms and asset rights before a public release. No license is invented or applied by this candidate.

## Build and verification

From a clean checkout of the candidate commit with Node 22, Git and Python 3:

```sh
npm test
node tools/release-candidate.mjs stage candidate
node tools/release-candidate.mjs verify candidate
python tools/package-candidate.py candidate release-output
```

The staging tool refuses an existing output directory and checks committed bytes, runtime manifest, hashes and exact file set. The CI browser job tests the staged site with disposable fixtures, then removes the fixtures and verifies it again. The packaging job runs only after regression and browser jobs succeed; it produces a ZIP and a SHA-256 checksum. Download from the Actions run artifacts; this is not a GitHub Release. Extract the ZIP and serve **site/**, not the enclosing directory. Notices and manifest stay outside the deployed site. The ZIP does not contain learner data, the full recovery archive, Git history or test runners. Full source and recovery evidence remain in GitHub.

## Owner-controlled release and rollback

1. Read the exact successful Actions run, manifest and checksums. Retain the previous deployed bytes and hosting configuration as a rollback snapshot. Do not rely on a moving branch or a tag alone.
2. Run the independent acceptance protocols in [PHASE04_MANUAL_QA.md](PHASE04_MANUAL_QA.md) and [CEFR_HUMAN_VALIDATION.md](CEFR_HUMAN_VALIDATION.md). Record findings, approvals and any explicitly accepted limitations. Do not claim certification. Obtain rights confirmation and explicit owner approval.
3. Deploy the site directory to an isolated HTTPS candidate URL (only after owner authorizes that action). Confirm scope, paths, audio MIME types and absence of QA files. Use disposable profiles. Verify new and historic saves, offline setup, updates and real devices. A different origin does not automatically inherit existing localStorage; export/import JSON.
4. Only after owner approval, follow the protected PR process and publish the exact verified distribution to the intended hosting. Confirm the final deployed asset bytes and worker version match the candidate, then smoke-test. Do not tag, merge or deploy during preparation.
5. For a serious regression, halt rollout and restore the previous complete distribution (not selected files). Confirm its cache version and service worker update behavior; users may need to close all tabs while the previous complete release installs. Before changing storage or origin, export the latest save. Never clear localStorage to fix a cache issue. If data recovery is needed, import a compatible JSON via Mi progreso; inspect historical copies, preserve originals and do not silently reset progress. Re-test a disposable profile first.

**Go/no-go:** eligible for technical review if exact candidate CI and artifact integrity pass; **no-go for unconditional public release** until the independent and deployment gates are satisfied or a limited pilot is explicitly authorized by the owner with limitations disclosed.


## Historical record — R1 remediation rc.2 (2026-12-09)

Baseline: `b1cb47c285950d104997a942bfb638959f73d495`, [rc.1 CI 48176465620](https://github.com/rafaneda7/english-odyssey/actions/runs/48176465620) and artifact 16226001091. R1 found a P1 in previously cached bytes and two P2 coverage gaps. rc.1 is not eligible for public release.

- R1-DEF-001: `5fcf71c8b2473166cb4f9413deab1d70a55eee1b` verifies SHA-256 for cached bodies; explicit status/prepare scan in batches of 12, fetch validates only the requested body, downloads validated once, prepare avoids a second full scan. Corrupt or missing bytes are repaired only with the exact version; otherwise HTTP 503. Cache Storage has no trustworthy mutation notification; a persisted or in-memory validity flag alone would conceal later corruption. No save schema or curriculum runtime changes. Offline version `sha256-e53664a9632e534b1d3fc4d1`. [CI for correction](https://github.com/rafaneda7/english-odyssey/actions/runs/48185012098) completed successfully.
- R1-QA-002: `044513510091bf2dd2a796c8bb07980deb73af29` freezes exactly 2,400 sorted IDs via SHA-256 of canonical JSON, baseline extracted from the verified rc.1 ZIP; `npm run curriculum:inventory -- --ids` emits the set. Historical lesson/level/review/challenge/skill keys and positional word/task bindings also frozen. No additions or removals. [CI](https://github.com/rafaneda7/english-odyssey/actions/runs/48185178005).
- R1-QA-003: `bd670eed824a05cee1f1c263a379dbc0956cbf7e` adds real Chromium Cache Storage corruption, online/offline and old/new version checks, save comparison and a generous hot-cache timing bound while retaining previous scenarios. `305e7246ad1a61b33481ced1ab3b5a689751b87c` adds Node VM regression to npm test; focused local Node 22 test PASS with 485 assets and exactly 20 reads/hashes, no network fetch for 20 valid hot-cache requests (16 ms including audio range check, not a physical-device benchmark). [Browser CI](https://github.com/rafaneda7/english-odyssey/actions/runs/48185246596), [VM CI](https://github.com/rafaneda7/english-odyssey/actions/runs/48185463791). Check actual conclusions, not merely links.
- R1-OPS-004: keep existing action versions until compatibility of replacements is established; Node runtime for application tests remains 22. No controls weakened.

**Historical acceptance text for rc.2 (superseded by PM-R1-20261209):** rc.2 was a technical candidate under remediation, not approved. Exact final HEAD, CI, manifest and ZIP SHA-256 must be checked together in Actions before independent R1 re-acceptance. Human linguistic/pedagogical, acoustic, accessibility/manual, physical device, deployment and rights gates remain open. No Work, merge, tag or public deployment. PM subsequently accepted R1 with CONDITIONAL GO and residual issues #2–#4; the owner authorized R2, then R2.8. The historical tests and numbers above refer to rc.2 only.
