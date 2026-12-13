# English Odyssey — human pedagogical validation protocol

Status: prepared for a future independent pilot. No learner results, ratings, interviews, acoustic measurements or calibrated difficulty are claimed. This is not an accredited CEFR exam.

## 1. Review register and sampling

Run `npm run curriculum:inventory -- --cefr` to print the complete task register, including declared level (null where absent), primary skill if available, support/controlled/self-rubric role, scale reference where reviewed, and explicit pending descriptor review. Use stable IDs to identify items, never copy or invent a new task solely for scoring. `dist/academy/cefr-coverage.mjs` and `dist/academy/cefr-path.mjs` provide representative references. Check the official [CEFR descriptor search](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors-search) and [Companion Volume (2020)](https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-companion-volume-and-its-language-versions) when making individual judgments.

Suggested formative pilot: recruit consenting learners with independently estimated level from Pre-A1 through B2, including B1 consolidation learners. Start with a manageable 3–5 per project stage to identify usability and item wording problems; this is a qualitative pilot, not a sufficient psychometric calibration sample. Recruit more diverse learners for later quantitative analysis. Ask a second bilingual teacher to review representative items and borderline responses independently. Use pseudonymous participant IDs, no personal details in the repository. Do not retain recordings without separate informed consent and a defined retention/deletion policy.

For each stage sample a checkpoint (all 10 tasks), at least one separate reading/listening text, one production item, one guided dialogue, one mediation task, and a game transfer task. Rotate themes and items between participants; avoid showing models before their attempts. Do not use the same practice item as independent post-test evidence. Note support, repetitions, reading aids and voice/device conditions. Keep level and task version/commit recorded; historic results refer to historic content.

## 2. Observable rubric for independent review

Use the task's specific criteria first. For writing and speaking, add the following analytical observations as independent reviewer notes; do not silently change automated thresholds or convert these ratings into the game's XP.

| Dimension | 0 — not demonstrated | 1 — partly demonstrated | 2 — demonstrated in this task |
|---|---|---|---|
| Communicative purpose | Essential purpose not achieved | Some requested information/intent conveyed | Intended purpose and essential information conveyed |
| Comprehensibility | Meaning frequently unclear | Understandable with effort/support | Meaning clear for the target situation and support conditions |
| Linguistic resources | Available forms insufficient for purpose | Some appropriate forms with limitations | Resources appropriate to task; errors do not prevent intended meaning |
| Organisation/register (where relevant) | Sequence or register obstructs purpose | Some organisation or appropriate tone | Coherent for the level and intended recipient |
| Fidelity to source (mediation only) | Important facts altered or omitted | Partial transfer, minor ambiguity | Relevant facts preserved, appropriate selection/adaptation |
| Responsiveness (interaction only) | Does not respond to interlocutor's turn | Responds partly or with assistance | Responds appropriately, checks understanding when needed |

Mark N/A rather than zero for dimensions not elicited. At Pre-A1/A1, isolated words, phrases and support can be appropriate; do not demand extended discourse or penalise an intelligible accent. At A2 expect simple connected language in familiar contexts; B1 connected and relevant messages; B1+ is consolidation with increasing precision; B2 requires coherent argumentation and nuanced response where appropriate. These are local observations, not official CEFR score bands.

## 3. Human interaction and transfer

Use existing prompts and an independent partner rather than claiming scripted turns are real dialogue.

| Stage | Existing task / scene | Human follow-up (outside the app) |
|---|---|---|
| Pre-A1 | dialogue-gate-check-s1 | Partner asks name and repeats one detail slowly; learner confirms. |
| A1 | dialogue-bakery-order-s1 | Partner says the requested product is unavailable; learner asks for another and checks price. |
| A2 | dialogue-appointment-change-s1 | Partner rejects proposed time, offers two times; learner negotiates and confirms. |
| B1 | dialogue-shift-briefing-s1 | Partner supplies an ambiguous priority; learner requests clarification and recaps responsibilities. |
| B1+ | dialogue-scope-meeting-s1 | Partner introduces an unexpected deadline constraint; learner proposes a compromise retaining checks. |
| B2 | dialogue-committee-debate-s1 | Partner raises an objection not in the model; learner responds, justifies conditions and summarises the agreement. |

For online interaction, use the five simulated messages in the register as starting points and, with consent, have a human partner send a follow-up in an appropriate external environment. Do not share participant contact details or messages in GitHub. For mediation, have a partner unfamiliar with the source check whether the message gives them enough accurate information to act. For game transfer, observe actual task completion, then a different but equivalent real-life situation with no memorised answer. Record assistance and any mismatch between the game's controlled response and open communicative goal.

## 4. Difficulty and revision procedure

1. Record declared level, task demands, input length/complexity, required output, cognitive demands unrelated to English, support and genre. Do not equate difficult subject knowledge with linguistic difficulty.
2. Collect controlled-item accuracy (number correct/attempted), common distractor selections, time on task and requested help. Record omissions and reasons. For self-rubric tasks, compare self-rating with independent judgments; do not treat them as equivalent.
3. Flag items with two defensible answers, poor source visibility, misleading distractors, excessive background knowledge, unclear rubric or poor accessibility. Review individual evidence before changing any level label. Small samples and repeated attempts cannot establish calibrated difficulty. With larger, independently sampled data, plan item analysis, uncertainty and inter-rater agreement; avoid claiming calibrated cutoffs without appropriate validation.
4. Record reviewer disagreement before reconciliation, evidence from the learner's response and rationale for edits. Preserve task IDs and report material changes in scoring/demand to learners. Re-run Node and browser regression; compare original and revised versions with new evidence.
5. For acoustic validation test actual voices and devices, normal/slow playback, intelligibility, and microphone permission/denial. Keep ratings local and do not require uploads.

## 5. Recording template (empty, no invented observations)

| Participant ID | Declared/independent level | Task ID | Commit | First attempt / repeat | Help/replay | Controlled correct or N/A | Reviewer 1 criteria | Reviewer 2 criteria | Self-rating | Time | Issue and evidence | Decision |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| | | | | | | | | | | | | |

## Acceptance boundaries

Technical execution, editorial review, independent human validation and release approval are separate. The curriculum may have a useful internal sequence without exhaustive official descriptor coverage or calibrated level tests. Do not mark the independent bilingual, human interaction, acoustic, device or release checkboxes complete merely because the automated inventory or this protocol exists. No paid service, new game activity, or additional personal-data persistence is required to follow this protocol.
