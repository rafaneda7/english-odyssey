# English Odyssey — Release candidate rc.1

**Status: technical candidate for owner review, not a published release.** This candidate identifier is a packaging label, not a Git tag or a change to the historic in-app v1.0.0 label. The exact source commit and resource hashes are recorded in the generated RELEASE_MANIFEST.json. The public site's deployment status is not inferred from this branch.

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
