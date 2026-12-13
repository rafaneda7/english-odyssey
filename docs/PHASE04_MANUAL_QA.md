# Phase 04 — manual and deployed acceptance checklist

This checklist complements automated Chromium, axe-core and Node tests. Do not mark checks complete without executing them. Keep test profiles separate from real learner data; export the learner's JSON before any destructive storage or cache test.

| Area | Manual scenario | Expected result | Status |
|---|---|---|---|
| Keyboard and focus | Desktop browser, Tab/Shift+Tab through header, skip link, filters, radio choices, feedback, modal, game destinations. Escape closes dialogue; focus returns to logical trigger. | No unreachable controls, obscured focus, unexpected route change or keyboard-only trap. | Pending manual |
| Screen reader | NVDA with Firefox/Chrome, VoiceOver with Safari, TalkBack with Android Chrome. Start a Reading, Listening, Writing and Speaking task; activate feedback, rubric and checkpoint. | Clear landmarks/headings, language switching, control labels, focus order and announcements; listening answer not prematurely revealed. | Pending physical/assistive |
| Contrast | Inspect hero, atlas, game map, badges, verb cards, forms, feedback, hover/focus/selected/disabled states. Use browser contrast tools and screenshot inspection where backgrounds overlap. | 4.5:1 normal text, 3:1 large text; relevant active UI boundaries and focus 3:1 against adjacent colors. Decorative content and inactive controls treated according to WCAG exceptions. | Pending manual |
| Browser zoom | Desktop browser actual 200% and 400% zoom from 1280 CSS px, plus text-only enlargement to 200% where supported. Try normal and large default fonts. | No lost content/function or two-dimensional page scroll; necessary data tables/maps may scroll within their region. | Pending actual browser |
| Orientation/touch | Physical small Android and iPhone portrait/landscape; open menu, scroll, select options, close dialog, travel by accessible destination list. | Touch targets reachable, no clipping, stable navigation and keyboard layout; orientation not locked. | Pending physical |
| Audio and microphone | Real voices, British/American, normal/slow, no internet, permission accepted/denied; listen to recordings. | Included recordings audible; network-dependent synthesis reported as unavailable; no forced microphone or network. | Pending physical/acoustic |
| Deployment | Candidate served from intended HTTPS URL/subpath. First visit, explicit offline preparation, close/reopen without network. | Correct scope; no external resource requirement for cached app; JSON export separate. | Pending deployment |
| Update | Keep a v1 tab open, deploy distinct v2, interrupt download, retry; close every v1 tab and reopen v2. | V1 remains functional while v2 waits; no mixed assets, cache isolation, preserved save. Check the actual production hosting cache/redirect behavior. | Pending deployment |
| Storage | On disposable profile, deny storage, exhaust quota, remove cache, interrupt import; export before clearing local data. | Clear warning, no silent overwrite, JSON restoration and offline re-preparation possible online. | Pending physical/deployment |
| Slow network | Physical device on limited network, cold start and explicit download; compare repeated measurements. | No frozen UI, clear failure/retry, no eager audio pack on home. Record distribution, not single timing. | Pending physical |

## Recording

Record date, commit, OS/device/browser/version, route or task ID, accessibility settings, expected and actual result, evidence, and severity. A failure is not waived by an automated pass. Do not put personal learner data in the repository.

Automated 640/320 CSS px reflow tests approximate 200%/400% layout from a 1280 CSS px reference; they do not activate actual desktop zoom or verify physical magnification. Local HTTP on localhost is a secure-context test environment, not evidence that the final hosting serves a correct HTTPS scope.

Reference: [WCAG 2.2](https://www.w3.org/TR/WCAG22/), [reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow), [contrast minimum](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum), [non-text contrast](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast). Independent learner and CEFR acceptance remain in CEFR_HUMAN_VALIDATION.md.
