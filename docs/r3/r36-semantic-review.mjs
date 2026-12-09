// R3.6 editorial decisions only; no runtime imports or mutation.
// One reason per reviewed task. Mode is primary task demand, not observed learner competence.
const decisions={
 'eo-pre-a1-u01-l03-a09':['interaction','explicit-turn','Name, spell and repair the stated misheard letter in successive scripted turns.'],
 'eo-pre-a1-u02-l02-a10':['interaction','explicit-turn','Correct the explicitly supplied eight keys misunderstanding after giving both quantities.'],
 'eo-pre-a1-u03-l02-a09':['interaction','explicit-turn','Answer questions about near/far objects and correct the stated ticket confusion.'],
 'eo-pre-a1-u01-assessment-a08':['interaction','partner-or-recording-conditional','Obtain an unseen spelling, confirm it and request repair if needed; partner or hidden recording required, not observed.'],
 'eo-pre-a1-u03-assessment-a07':['interaction','simulated-turn','Identify objects, order and thank on receipt in a scripted market scene.'],
 'skills-job-experience-p2':['interaction','explicit-turn','Respond to quoted interview question with situation, action and result; one prepared reply, not a live interview.'],
 'skills-digital-check-p1':['mediation','source-processing','Summarize source claim, check figures and preserve its limitation in a written comment.'],
 'production-objects-places-p6':['interaction','simulated-turn','Request a pencil and thank when offered; no actual offer is observed.'],
 'production-daily-messages-p4':['interaction','explicit-turn','Reply to supplied Friday invitation, decline and propose Sunday.'],
 'production-travel-problems-p1':['interaction','explicit-turn','Reply to accommodation asking arrival time; explain delay and ask for access.'],
 'production-team-handover-p2':['interaction','explicit-turn','Respond to supplier delivery thread with status, confirmation request and rationale.'],
 'production-team-handover-p6':['interaction','simulated-turn','Request clarification of responsibility and date after an unclear decision; no live follow-up.'],
 'production-community-solutions-p3':['mediation','prompt-perspectives','Summarize two stated interests and propose compromise; reasons in model go beyond supplied prompt, not observed group facilitation.'],
 'production-negotiation-brief-p3':['interaction','explicit-turn','Respond to supplied client request, distinguish scope and propose agreement process.'],
 'production-formal-resolution-p3':['interaction','explicit-turn','Respond to supplied meeting thread, confirm agreements and request deadline confirmation.'],
 'dialogue-gate-check-s1':['interaction','simulated-turn','Address guard with greeting, fictional name and country, one simulated reply.'],
 'dialogue-gate-check-s2':['interaction','simulated-turn','Ask for repetition and confirm room six; repair formula, no actual second speaker.'],
 'dialogue-guild-supplies-s1':['interaction','simulated-turn','Make a specific goods request: three blue pencils and folder.'],
 'dialogue-guild-supplies-s2':['interaction','explicit-turn','Correct receipt of a red book by requesting green instead.'],
 'dialogue-hall-locations-s1':['interaction','simulated-turn','Ask entrance location and repeat left as confirmation.'],
 'dialogue-hall-locations-s2':['interaction','simulated-turn','Address companion with an intelligible placement instruction; single simulated directive.'],
 'dialogue-bakery-order-s1':['interaction','simulated-turn','Order sandwich without tomato and ask price; one transaction initiation.'],
 'dialogue-bakery-order-s2':['interaction','simulated-turn','Confirm takeaway and ask for receipt.'],
 'dialogue-bus-help-s1':['interaction','simulated-turn','Ask bus destination and single fare.'],
 'dialogue-bus-help-s2':['interaction','explicit-turn','Confirm supplied before-square instruction with a check question.'],
 'dialogue-library-help-s1':['interaction','simulated-turn','Request two books and return date.'],
 'dialogue-library-help-s2':['interaction','simulated-turn','Ask reading room location and confirm floor.'],
 'dialogue-appointment-change-s1':['interaction','simulated-turn','Request weekday change, ask time and confirm requirements.'],
 'dialogue-appointment-change-s2':['interaction','simulated-turn','Notify lateness and ask whether appointment can be kept.'],
 'dialogue-hotel-issue-s1':['interaction','simulated-turn','Report faulty key and request check; rubric asks room number, prompt does not specify it.'],
 'dialogue-hotel-issue-s2':['interaction','simulated-turn','Explain early departure and ask breakfast alternative.'],
 'dialogue-parcel-counter-s1':['interaction','simulated-turn','Report colour mismatch and ask exchange process.'],
 'dialogue-parcel-counter-s2':['interaction','simulated-turn','Ask about authorized collection and required documents.'],
 'dialogue-shift-briefing-s1':['interaction','simulated-turn','Clarify send-versus-review instruction with an indirect question.'],
 'dialogue-shift-briefing-s2':['production','individual-monologue','Give a three-task handover; rubric measures states, dependency and priority, not a reply.'],
 'dialogue-feedback-meeting-s1':['production','individual-monologue','Give structured feedback with strength, issue and improvement; no received turn or negotiated outcome required.'],
 'dialogue-feedback-meeting-s2':['interaction','simulated-turn','Respond to unclear feedback, request example and propose next step.'],
 'dialogue-service-complaint-s1':['interaction','explicit-turn','Respond to stated damaged-item complaint, request reference and avoid unconfirmed promise.'],
 'dialogue-service-complaint-s2':['production','individual-monologue','Communicate delay, temporary option and update deadline; no response or exchange required.'],
 'dialogue-scope-meeting-s1':['interaction','simulated-turn','Negotiate phased delivery, preserve validation and seek agreement; outcome not observed.'],
 'dialogue-scope-meeting-s2':['interaction','simulated-turn','Summarize agreed limits and ask confirmation; summary complementary, no actual reply.'],
 'dialogue-group-disagreement-s1':['mediation','simulated-facilitation','Bring two stated interests together and propose a temporary compromise/review; not observed collaborative mediation.'],
 'dialogue-group-disagreement-s2':['interaction','explicit-turn','Respond to administrative burden objection with measure and revisable decision.'],
 'dialogue-evidence-briefing-s1':['production','individual-monologue','Present figures, distinguish attendance from registration and propose verification; no interlocutor turn. Source processing is complementary.'],
 'dialogue-evidence-briefing-s2':['interaction','explicit-turn','Respond to manager asking premature conclusion with caution and follow-up.'],
 'dialogue-committee-debate-s1':['production','individual-monologue','Deliver one-minute defence with concession and two indicators; formal discussion scale is complementary, no response required.'],
 'dialogue-committee-debate-s2':['interaction','explicit-turn','Respond to stated objection equating user growth with educational success.'],
 'dialogue-research-interview-s1':['production','individual-monologue','Explain association versus cause and methodological improvement; no interviewer question or reply required.'],
 'dialogue-research-interview-s2':['interaction','explicit-turn','Reply to interviewer claim that uncertainty invalidates study.'],
 'dialogue-formal-escalation-s1':['interaction','simulated-turn','Explain discrepancy and ask counterpart to review two documents before agreement.'],
 'dialogue-formal-escalation-s2':['production','individual-monologue','Communicate provisional review and update, without required reciprocal turn.'],
 'culture-workshop-board-w1':['mediation','source-relay','Relay two workshop days, times and rooms from notice to Lina.'],
 'culture-train-options-w1':['mediation','source-relay','Relay updated delay, platform and departure to companion using corrected notice.'],
 'culture-community-garden-w1':['mediation','source-relay','Relay updated time, ordered tasks and optional gloves to absent volunteer.'],
 'culture-oral-history-w1':['mediation','source-processing','Summarize interview, separate recollection and documented evidence, preserve uncertainty.'],
 'culture-nature-trail-w1':['mediation','source-relay','Communicate changed route, precautions, alternative and conditional confirmation to group.'],
 'culture-heritage-display-w1':['mediation','source-processing','Synthesize contributions of three sources with limit and open question.'],
 'culture-science-communication-w1':['mediation','source-processing','Reformulate study result and limitations for a general audience without overstatement.'],
 'capstone-citadel-w1':['production','individual-written-argument','Primary task is a proposal comparing options, counterargument and decision criteria; synthesis of both supplied sources is complementary mediation.']
};
// Further inspected cases: explicit turns and source processing missed by the old blanket rule.
const additional={
 'culture-music-review-w1':['production','individual-written-review','Review with two strengths, limitation and improvement; personal response to creative text scale is complementary, not primary mediation.'],
 'eo-pre-a1-u01-l03-a10':['interaction','partner-or-recording-conditional','Obtain unheard spelling, transcribe and confirm; partner or recording alternative.'],
 'eo-pre-a1-u01-l03-e05':['interaction','simulated-turn','Role-play registration, request spelling and confirm it with repair if needed.'],
 'eo-pre-a1-u03-l02-e05':['interaction','explicit-turn','Describe near/far objects and answer quoted Is that a book?'],
 'eo-pre-a1-u02-assessment-a08':['interaction','explicit-turn','Give inventory and correct stated four white keys misunderstanding.'],
 'ev-cafe-speaking-production':['interaction','simulated-turn','Order takeaway coffee, ask about soy milk and thank.'],
 'ev-appointments-speaking-production':['interaction','simulated-turn','Request appointment and confirm offered time; no observed offer.'],
 'ev-travel-speaking-production':['interaction','simulated-turn','Request return ticket, fare and platform.'],
 'skills-travel-change-p2':['interaction','simulated-turn','Ask agent for ticket change, alternative and condition.'],
 'skills-complaint-resolution-p2':['interaction','simulated-turn','Simulate negotiation with solution, preference, alternative and condition.'],
 'skills-weekend-message-p2':['interaction','simulated-turn','Narrate past outing and answer imagined question; no actual exchange.'],
 'skills-event-invitation-p2':['interaction','simulated-turn','Propose, decline and confirm appointment in simulated negotiation.'],
 'skills-travel-disruption-p2':['interaction','simulated-turn','Ask customer service about alternative, validity and departure location.'],
 'skills-team-negotiation-p2':['interaction','explicit-turn','Respond to stated two-day extension, propose alternative and ask confirmation.'],
 'skills-public-debate-p2':['interaction','explicit-turn','Reply to specified merchant objection while defending conditional position.'],
 'skills-formal-resolution-p2':['interaction','simulated-turn','Simulated follow-up call requesting solution and written confirmation.'],
 'extended-market-list-s1':['interaction','simulated-turn','Request products and price.'],
 'extended-school-exchange-s1':['interaction','simulated-turn','Negotiate examples, allocation and review date.'],
 'extended-energy-choice-s1':['interaction','explicit-turn','Respond to given energy saving objection.'],
 'extended-data-privacy-s1':['interaction','explicit-turn','Respond to stated claim that more data improves support.'],
 'extended-news-framing-s1':['interaction','explicit-turn','Respond to specified 40% occupancy inference; explanation complementary.'],
 'checkpoint-A1-s1':['interaction','simulated-turn','Ask destination, time and fare in bus context.'],
 'checkpoint-A2-s1':['interaction','simulated-turn','Ask employee to correct booking and clarify extra cost.'],
 'checkpoint-B1+-s1':['interaction','simulated-turn','Negotiate earlier delivery with essential checks.'],
 'checkpoint-B2-s1':['interaction','explicit-turn','Reply to council member proposal from source, with limit and conditional decision.'],
 'production-personal-card-p6':['interaction','explicit-turn','Answer two quoted personal questions orally.'],
 'production-daily-messages-p5':['interaction','simulated-turn','Request table and confirm outdoor seating.'],
 'production-daily-messages-p6':['interaction','simulated-turn','Ask opening hours and confirm Saturday opening.'],
 'production-travel-problems-p5':['interaction','explicit-turn','Respond to wrong room offer by requesting change and asking cost.'],
 'production-travel-problems-p8':['interaction','explicit-turn','Repair failed understanding by reformulating supplied route.'],
 'production-social-stories-p5':['interaction','conditional-follow-up','Ask experience question and conditional follow-up; no actual partner evidence or recording required by the source.'],
 'production-community-solutions-p6':['interaction','explicit-turn','Acknowledge stated neighbour disagreement and ask open question.'],
 'production-negotiation-brief-p1':['interaction','explicit-turn','Respond to client asking shorter deadline; written negotiation practice only.'],
 'production-negotiation-brief-p5':['interaction','simulated-turn','Negotiate price while retaining agreed quality.'],
 'production-negotiation-brief-p6':['mediation','simulated-facilitation','Reformulate two positions and seek temporary compromise; model supplies detail absent from prompt, no independently supplied positions or observed collaboration.'],
 'production-team-handover-p3':['mediation','prompt-perspectives','Relay three supplied meeting outcomes; no original meeting transcript.'],
 'production-negotiation-brief-p2':['mediation','prompt-perspectives','Summarize two given budget perspectives; no original extended source.'],
 'production-evidence-summary-p1':['mediation','prompt-perspectives','Summarize supplied counts and changed timetable without inferring causation.'],
 'production-evidence-summary-p6':['mediation','prompt-perspectives','Reformulate supplied causal claim with caution.'],
 'production-argument-lab-p7':['interaction','explicit-turn','Respond to specified objection about consulting users.'],
 'production-formal-resolution-p5':['interaction','simulated-turn','Address disagreement and request document review before decision.'],
 'production-formal-resolution-p7':['mediation','simulated-facilitation','Summarize negotiation and check shared understanding; no independent source record of the negotiation, so fidelity is not independently assessed.'],
 'production-formal-resolution-p8':['interaction','explicit-turn','Respond to stated accusation while avoiding unsupported cause.'],
 'culture-workshop-board-s1':['interaction','simulated-turn','Ask music room and confirm room five.'],
 'culture-film-programme-s1':['interaction','simulated-turn','Request two tickets and ask about adjacent seats.'],
 'culture-oral-history-s1':['interaction','simulated-turn','Simulate interviewing for memory, approximate date and permission.'],
 'culture-unreliable-narrator-s1':['interaction','explicit-turn','Respond to stated interpretation after presenting own; single scripted response.'],
 'culture-urban-shade-s1':['interaction','explicit-turn','Respond to specified pedestrian-count-only proposal.'],
 'culture-science-communication-s1':['interaction','explicit-turn','Respond to journalist asking universal energy-saving guarantee.'],
 'village-side-eo-pre-a1-u02-l03-3':['interaction','explicit-turn','Reply to Milo What colour? using visible brown label.'],
 'production-personal-card-p7':['interaction','simulated-turn','Request name and say goodbye; rubric additionally requires thanks, PM exception excludes automation.']
};
export const restrictedId='production-personal-card-p7';
export const observedConflictId='dialogue-hotel-issue-s1';
export const excludedIds=[restrictedId,observedConflictId];
export const isExcluded=id=>excludedIds.includes(id);
export function restriction(id){return id===restrictedId?{exceptionId:'PM-R3-EX-003',finding:'R35-QA-003',status:'open-temporary-exception',reason:'Prompt does not request thanks, but all three rubric criteria are necessary.',manualDirectAccess:true,reliableComplianceEvidence:false,eligibleForMastery:false,eligibleForObjectiveProgress:false,eligibleForAutomaticSelection:false,eligibleForAutomaticRecovery:false,implementation:'R4 must enforce and test before automated routes; runtime R2 unchanged',deadline:'separate authorized correction before student pilot/R5 closure/publication'}:id===observedConflictId?{exceptionId:null,finding:'R36-OBS-001',status:'new-inherited-conflict-pending-QA-PM-not-an-exception',reason:'Prompt asks report faulty key and request check; rubric requires room number. Literal criteria [0,2] score 2/3 and fail.',manualDirectAccess:true,reliableComplianceEvidence:false,eligibleForMastery:false,eligibleForObjectiveProgress:false,eligibleForAutomaticSelection:false,eligibleForAutomaticRecovery:false,implementation:'Conservative metadata quarantine pending QA/PM decision; no runtime filter or approved exception',deadline:'QA severity and PM decision required before relying on this item in R4'}:null;}
export function reviewModes(registry,rows){
 const oldIds=rows.filter(r=>['interaction','mediation'].includes(r.communicativeMode.mode)).map(r=>r.id).sort();
 if(JSON.stringify(oldIds)!==JSON.stringify(Object.keys(decisions).sort()))throw Error('R3.4 reviewed population mismatch');
 const records=[];
 for(const r of rows){
  const e=registry.get(r.id),prior=r.communicativeMode,choice=decisions[r.id]??additional[r.id];
  r.automation={restriction:restriction(r.id),catalogueOnly:true,automaticGuidedSelection:false,automaticRecovery:false,objectiveEvidence:isExcluded(r.id)?'excluded-unreliable-compliance-evidence':'requires-valid-R2-evidence-and-R4-policy'};
  if(!choice)continue;
  const [mode,subtype,reason]=choice,t=e.task,ref=e.pedagogicalReference;
  const complementary=[];
  if(ref)complementary.push({type:'existing-CEFR-reference',scale:ref.scale,description:ref.description,provenance:'canonical pedagogical reference; not primary mode evidence'});
  if(['dialogue-evidence-briefing-s1','capstone-citadel-w1','dialogue-scope-meeting-s2'].includes(r.id))complementary.push({type:'mediation',provenance:'explicit source synthesis or agreed-limit summary; secondary demand'});
  if(r.id==='culture-music-review-w1')complementary.push({type:'personal-response-to-creative-text',provenance:'existing CEFR scale; not automatic primary mediation'});
  const limit=e.assessmentMode==='self-rubric'?'self-rubric only; no independently observed interaction or performance':'controlled response only';
  r.communicativeMode={mode,subtype,basis:'R3.6-item-specific-source-inspection',limit,complementaryReferences:complementary,validationStatus:'assisted-editorial-review-pending-independent-QA'};
  r.review={...r.review,semanticReview:'R3.6-item-specific-source-inspection',notes:[...r.review.notes,'Primary modality reviewed against prompt/model/rubric; not an observed learner outcome.']};
  if(isExcluded(r.id))r.review.notes.push('Excluded from automated guided selection, recovery and evidence of compliance/mastery/objective progress; direct manual access remains. '+restriction(r.id).finding+'; '+restriction(r.id).status);
  r.objective={...r.objective,text:'Demanda observable de la consigna: '+t.prompt,scope:'R3.6-explicit-prompt-not-certified-competence'};
  records.push({id:r.id,originalPopulation:!!decisions[r.id],previous:prior,proposed:r.communicativeMode,prompt:t.prompt,reference:e.reference,rubric:t.rubric??null,models:t.answers??(typeof t.model==='string'?[t.model]:null),sourceStimulus:t.passage??t.audio??null,reason,limit,status:'assisted-editorial-review-pending-QA',restriction:restriction(r.id)});
 }
 if(records.filter(r=>r.originalPopulation).length!==59)throw Error('59 reviews required');
 if(records.length!==Object.keys(decisions).length+Object.keys(additional).length)throw Error('Missing reviewed ID');
 // The old branch is used solely to characterize the historical R3.4 population; it is not an authoritative rule.
 // Every row outside the reviewed set has a conservative skill/response-format classification, never a dialogue-prefix or scale inference.
 return records;
}
