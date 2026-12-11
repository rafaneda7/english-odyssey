import assert from 'node:assert/strict';
import {bankUnits,bankTasks,bankStats,bankSelection,bankSession,levelsBank} from '../dist/academy/bank-model.mjs';
import {gradeControlled,scoreRubric} from '../dist/academy/expansion-model.mjs';
import {courses} from '../dist/academy/tense-courses.mjs';
const tense=bankUnits.filter(u=>u.id.startsWith('deep-'));assert.equal(tense.length,12);assert.deepEqual(tense.map(u=>u.id.slice(5)).sort(),courses.map(c=>c.id).sort());
assert.equal(tense.flatMap(u=>u.tasks).length,72);
assert.equal(new Set(bankUnits.map(u=>u.id)).size,bankUnits.length);assert.equal(new Set(bankTasks.map(t=>t.id)).size,bankTasks.length);assert.equal(new Set(bankTasks.map(t=>t.prompt)).size,bankTasks.length);
for(const u of bankUnits){assert.ok(levelsBank.includes(u.level)&&u.goal&&u.theory.length>=2&&u.examples.length>=2);assert.equal(bankSelection(u).length,u.tasks.length);assert.notEqual(bankSession(u.id),bankSession(u.id,'grammar'));for(const t of u.tasks){assert.ok(t.prompt&&t.why&&t.feedback&&t.hint&&t.answers.length,t.id);if(t.grading==='human_or_self_rubric'){assert.ok(t.rubric.length>=3);assert.ok(scoreRubric(t,t.rubric.map((_,i)=>i)).met);assert.equal(scoreRubric(t,[]).met,false);}else{assert.ok(gradeControlled(t,t.answers[0]),t.id);assert.equal(gradeControlled(t,'__invalid__'),false,t.id);if(t.options.length){assert.equal(new Set(t.options).size,3);assert.ok(t.options.includes(t.answers[0]));}if(t.grading==='token_sequence'){assert.deepEqual([...t.tokens].sort(),[...t.answers[0]].sort());assert.notDeepEqual(t.tokens,t.answers[0]);}if(t.skill==='listening'){assert.ok(t.audio&&!t.prompt.includes(t.audio),t.id);}}}}
const first=bankTasks[0];assert.deepEqual(bankStats({[first.id]:{attempts:1,last:true}}),{total:bankTasks.length,attempted:1,controlledCorrect:1,selfMet:0});assert.equal(bankStats({'unknown':{attempts:3,last:true}}).attempted,0);
console.log('PASS practice library: '+bankUnits.length+' modules, '+bankTasks.length+' unique tasks, all grading and rubric cases');


const skillUnits=bankUnits.filter(u=>u.id.startsWith('skills-'));assert.equal(skillUnits.length,24);
const firstBatch=["skills-register","skills-home-routine","skills-travel-change","skills-team-message","skills-complaint-resolution","skills-evidence-opinion"];
const preserved=skillUnits.filter(u=>firstBatch.includes(u.id)),integrated=skillUnits.filter(u=>!firstBatch.includes(u.id));
assert.equal(preserved.length,6);assert.deepEqual(preserved.map(u=>u.level),levelsBank);assert.equal(preserved.flatMap(u=>u.tasks).length,72);
for(const u of preserved){assert.equal(u.tasks.length,12);assert.ok(['reading','listening','writing','speaking','vocabulary','grammar'].every(skill=>bankSelection(u,skill).length>0));}
assert.equal(integrated.length,18);assert.equal(integrated.flatMap(u=>u.tasks).length,162);assert.equal(bankTasks.length,1823);
for(const level of levelsBank){const units=skillUnits.filter(u=>u.level===level);assert.equal(units.length,4);for(const skill of ['reading','listening','writing','speaking','grammar','vocabulary'])assert.ok(units.flatMap(u=>bankSelection(u,skill)).length>0,level+':'+skill);}
for(const u of integrated){assert.equal(u.tasks.filter(t=>t.skill==='reading').length,2);assert.equal(u.tasks.filter(t=>t.skill==='listening').length,2);assert.equal(u.tasks.filter(t=>t.grading==='human_or_self_rubric').length,2);assert.ok(u.tasks.filter(t=>t.skill==='reading').every(t=>t.passage));}
for(const [id,min,max] of [['skills-evidence-argument',90,130],['skills-public-debate',100,150],['skills-formal-resolution',110,160]]){const t=bankUnits.find(u=>u.id===id).tasks.find(t=>t.skill==='writing'&&t.grading==='human_or_self_rubric');const n=t.answers[0].trim().split(/\s+/).length;assert.ok(n>=min&&n<=max,id);}
console.log('PASS 24 integrated units, 234 communication tasks, 306 library tasks; all six earlier modules preserved');

const lexical=bankUnits.filter(u=>u.id.startsWith('lex-'));assert.equal(lexical.length,48);assert.equal(lexical.flatMap(u=>u.tasks).length,384);
assert.ok(lexical.every(u=>u.tasks.length===8&&u.tasks.every(t=>t.skill==='vocabulary'&&t.supportEs&&t.grading==='exact_option')));
console.log('PASS 48 contextual vocabulary modules and 384 unique cloze activities');

const extended=bankUnits.filter(u=>u.id.startsWith('extended-'));
assert.equal(extended.length,12);assert.equal(extended.flatMap(u=>u.tasks).length,144);
for(const level of levelsBank)assert.equal(extended.filter(u=>u.level===level).length,2);
for(const u of extended){
 const read=bankSelection(u,'reading'),listen=bankSelection(u,'listening');
 assert.equal(read.length,4);assert.equal(listen.length,3);assert.equal(new Set(read.map(t=>t.passage)).size,1);assert.equal(new Set(listen.map(t=>t.audio)).size,1);
 assert.ok(read.every(t=>t.passage&&t.passage!==listen[0].audio));assert.equal(bankSelection(u,'writing').length,1);assert.equal(bankSelection(u,'speaking').length,1);
 if(u.level==='B2'){assert.ok(read[0].passage.split(/\s+/).length>=180);assert.ok(listen[0].audio.split(/\s+/).length>=90);}
}
console.log('PASS 12 extended units, 144 tasks, 48 reading and 36 listening comprehension questions');

const contrast=bankUnits.filter(u=>u.id.startsWith('contrast-'));assert.equal(contrast.length,11);assert.equal(contrast.flatMap(u=>u.tasks).length,88);assert.ok(contrast.every(u=>u.tasks.every(t=>t.skill==='grammar'&&t.grading==='exact_option')));console.log('PASS 11 grammar contrast modules, 88 authored tasks');

import {recoveryPlan,recoveryCandidates,evidenceSummary} from '../dist/academy/bank-adaptive.mjs';
const day=86400000,now=20*day, fixture=[{id:'one',level:'A1',tasks:[{id:'failed',skill:'grammar'},{id:'correct',skill:'grammar'},{id:'recent',skill:'grammar'},{id:'unseen',skill:'grammar'}]},{id:'two',level:'A1',tasks:[{id:'other',skill:'grammar'},{id:'open',skill:'speaking',grading:'human_or_self_rubric'}]},{id:'three',level:'B2',tasks:[{id:'advanced',skill:'reading'}]}];
const history={failed:{attempts:1,correct:0,last:false,at:now},correct:{attempts:1,correct:1,last:true,at:now-5*day},recent:{attempts:1,correct:1,last:true,at:now-1},open:{attempts:1,correct:1,last:true,at:now-1}};
const plan=recoveryPlan(fixture,history,'A1','grammar','mixed',12,now);
assert.deepEqual(plan.map(x=>x.task.id),['failed','correct','other','unseen']);
assert.deepEqual(recoveryPlan(fixture,history,'A1','grammar','retry',12,now).map(x=>x.task.id),['failed']);
assert.equal(recoveryPlan(fixture,history,'A1','grammar','review',12,now).length,1);
assert.equal(recoveryCandidates(fixture,history,'B2','all',now).length,1);
assert.equal(recoveryPlan(fixture,history,'B2','grammar','mixed',12,now).length,0);
assert.deepEqual(evidenceSummary(fixture,history,'A1').speaking,{total:1,attempted:1,controlledTotal:0,controlledCorrect:0,selfTotal:1,selfMet:1});
assert.ok(recoveryPlan(bankUnits,{},'all','all','new',12,now).length===12);
assert.equal(new Set(recoveryPlan(bankUnits,{},'all','all','new',12,now).map(x=>x.task.id)).size,12);
console.log('PASS adaptive recovery, deterministic priorities, filters, evidence separation and stable IDs');

import {passAssessment} from '../dist/academy/expansion-model.mjs';
const checkpoints=bankUnits.filter(u=>u.assessment);
assert.equal(checkpoints.length,6);assert.deepEqual(checkpoints.map(u=>u.level),levelsBank);assert.equal(checkpoints.flatMap(u=>u.tasks).length,60);
for(const u of checkpoints){assert.equal(u.tasks.filter(t=>t.grading!=='human_or_self_rubric').length,8);assert.equal(u.tasks.filter(t=>t.grading==='human_or_self_rubric').length,2);assert.equal(new Set(bankSelection(u,'reading').map(t=>t.passage)).size,2);assert.equal(new Set(bankSelection(u,'listening').map(t=>t.audio)).size,2);assert.equal(passAssessment(u.policy,{autoTotal:8,autoCorrect:6,manualTotal:2,manualMet:2},2),true);assert.equal(passAssessment(u.policy,{autoTotal:8,autoCorrect:5,manualTotal:2,manualMet:2},2),false);assert.equal(passAssessment(u.policy,{autoTotal:8,autoCorrect:8,manualTotal:2,manualMet:1},2),false);}
assert.equal(recoveryPlan(checkpoints,{},'all','all','new',12,now).length,0);
console.log('PASS six transfer checkpoints, 60 distinct tasks, independent stimuli and grading policy');

const productionModules=bankUnits.filter(u=>u.id.startsWith('production-'));assert.equal(productionModules.length,12);assert.equal(productionModules.flatMap(u=>u.tasks).length,96);for(const level of levelsBank)assert.equal(productionModules.filter(u=>u.level===level).length,2);for(const u of productionModules){assert.equal(bankSelection(u,'writing').length,4);assert.equal(bankSelection(u,'speaking').length,4);for(const t of u.tasks){assert.equal(t.grading,'human_or_self_rubric');assert.equal(t.rubric.length,3);assert.ok(t.answers[0].length>15);}}console.log('PASS 12 production labs, 48 writing and 48 speaking tasks with distinct rubrics');

const dialogueUnits=bankUnits.filter(u=>u.id.startsWith('dialogue-'));assert.equal(dialogueUnits.length,18);assert.equal(dialogueUnits.flatMap(u=>u.tasks).length,144);for(const l of levelsBank)assert.equal(dialogueUnits.filter(u=>u.level===l).length,3);for(const u of dialogueUnits){assert.equal(bankSelection(u,'listening').length,6);assert.equal(bankSelection(u,'speaking').length,2);assert.equal(new Set(bankSelection(u,'listening').map(t=>t.audio)).size,6);}console.log('PASS 18 guided dialogues, 108 listening decisions and 36 oral production tasks');

const pronunciationUnits=bankUnits.filter(u=>u.id.startsWith('pronunciation-'));assert.equal(pronunciationUnits.length,12);assert.equal(pronunciationUnits.flatMap(u=>u.tasks).length,120);for(const u of pronunciationUnits){assert.equal(bankSelection(u,'listening').length,8);assert.equal(bankSelection(u,'speaking').length,2);assert.ok(bankSelection(u,'listening').every(t=>t.audio&&t.answers[0]));}console.log('PASS 12 pronunciation modules, 96 perception tasks and 24 guided oral tasks');

const workshops=bankUnits.filter(u=>u.id.startsWith('workshop-'));assert.equal(workshops.length,12);assert.deepEqual(workshops.map(u=>u.id.slice(9)).sort(),courses.map(c=>c.id).sort());assert.equal(workshops.flatMap(u=>u.tasks).length,144);for(const u of workshops){assert.equal(u.tasks.filter(t=>t.grading==='normalized_exact').length,8);assert.equal(u.tasks.filter(t=>t.grading==='exact_option').length,4);}console.log('PASS 12 tense workshops, 96 controlled written forms and 48 contextual choices');

const cultural=bankUnits.filter(u=>u.id.startsWith('culture-'));assert.equal(cultural.length,18);assert.equal(cultural.flatMap(u=>u.tasks).length,216);for(const l of levelsBank)assert.equal(cultural.filter(u=>u.level===l).length,3);for(const u of cultural){assert.equal(bankSelection(u,'reading').length,4);assert.equal(bankSelection(u,'listening').length,4);assert.equal(bankSelection(u,'writing').length,1);assert.equal(bankSelection(u,'speaking').length,1);assert.notEqual(bankSelection(u,'reading')[0].passage,bankSelection(u,'listening')[0].audio);}console.log('PASS 18 culture and daily-life comprehension modules, 216 distinct tasks');

const application=bankUnits.filter(u=>u.id.startsWith('application-'));assert.equal(application.length,15);assert.equal(application.flatMap(u=>u.tasks).length,120);for(const u of application){assert.equal(u.tasks.filter(t=>t.grading==='normalized_exact').length,4);assert.equal(u.tasks.filter(t=>t.grading==='exact_option').length,4);}const finalTask=bankUnits.find(u=>u.id==='capstone-citadel');assert.equal(finalTask.tasks.length,1);assert.ok(finalTask.tasks[0].passage.includes('Guild representative:'));assert.ok(finalTask.tasks[0].answers[0].split(/\s+/).length>=180);assert.equal(finalTask.tasks[0].grading,'human_or_self_rubric');console.log('PASS 120 grammar applications and final integrative B2 writing task');

/* Editorial regression: all explicit word ranges, and revised near-duplicates. */
for(const t of bankTasks.filter(t=>t.grading==='human_or_self_rubric')){
 const range=t.prompt.match(/(\d+)\s*[–-]\s*(\d+)\s*(?:palabras|words)/i);
 if(range){
  const n=t.answers[0].trim().split(/\s+/).length;
  assert.ok(n>=Number(range[1])&&n<=Number(range[2]),t.id+': model '+n+' words; expected '+range[1]+'–'+range[2]);
 }
}
for(const [id,answer] of [
 ['workshop-future-continuous-w1','will be discussing'],
 ['workshop-future-perfect-w4','will have taken'],
 ['workshop-future-perfect-w6','By the time the guests arrive, we will have already set the tables.'],
 ['workshop-future-perfect-continuous-w1','will have been repairing']
]){
 const t=bankTasks.find(t=>t.id===id);assert.ok(t,id);
 assert.equal(t.answers[0],answer,id);assert.ok(gradeControlled(t,answer),id);
}
import {lessons as originalLessons} from '../dist/curriculum.js';
const witness=originalLessons.find(l=>l.id==='highlands-accounts').tasks[0];
assert.ok(witness.prompt.includes('I heard the bell, then I saw a rider'));
assert.equal(witness.answers[0],'Ambas oyeron una campana');
console.log('PASS editorial regressions: explicit model word limits, four revised tense tasks and unambiguous witness evidence');

/* Audit 02: sources on standalone production routes and accepted alternatives. */
const byTaskId=id=>{const task=bankTasks.find(t=>t.id===id);assert.ok(task,id);return task;};
const sourceModules=[
 ['skills-evidence-opinion','18%'],['skills-digital-check','200 households'],
 ['skills-evidence-argument','previous achievement'],['skills-public-debate','car-free'],
 ['skills-formal-resolution','twelve desk lamps'],
 ['extended-repair-brief','Update / additional information:'],
 ['extended-school-exchange','library'],['extended-energy-choice','£2,000'],
 ['extended-volunteer-conflict','reserve list'],['extended-data-privacy','device identifiers'],
 ['extended-news-framing','40 percent'],
 ['culture-sports-centre','court two'],['culture-train-options','platform six'],
 ['culture-photo-exhibition','Update / additional information:'],
 ['culture-community-garden','Please come at ten'],
 ['culture-oral-history','1974'],['culture-nature-trail','woodland trail'],
 ['culture-heritage-display','shopkeeper'],['culture-repair-cafe','52 were repaired'],
 ['culture-music-review','percussion'],['culture-unreliable-narrator','If you still wish to go'],
 ['culture-urban-shade','footfall'],['culture-science-communication','Covering A']
];
for(const [id,fragment] of sourceModules){
 const unit=bankUnits.find(u=>u.id===id);assert.ok(unit,id);
 for(const skill of ['writing','speaking']){
  const t=bankSelection(unit,skill)[0];assert.ok(t?.passage?.includes(fragment),id+' '+skill);
  assert.equal(t.grading,'human_or_self_rubric');
 }
 for(const t of bankSelection(unit,'listening'))assert.equal(t.passage,undefined,t.id+' should not reveal a transcript');
}
assert.equal(byTaskId('skills-register-p1').passage,undefined);
for(const [id,answers,rejected] of [
 ['application-phrasal-syntax-w3',['in','out'],'up'],
 ['application-participle-clauses-w1',['Realising','Realizing'],'Realised'],
 ['workshop-future-simple-w7',['I will not tell Lina.'],'I will tell Lina.']
]){
 const t=byTaskId(id);
 for(const a of answers)assert.ok(gradeControlled(t,a),id+' '+a);
 assert.equal(gradeControlled(t,rejected),false,id);
}
const sh=byTaskId('pronunciation-s-sh-l4'),ch=byTaskId('pronunciation-ch-sh-l4');
assert.notEqual(sh.audio,ch.audio);
assert.equal(ch.answers[0],'sheep');
assert.ok(ch.audio.includes('sheep'));
console.log('PASS audit 02: 46 source-based production tasks, listening source isolation, reviewed answer variants and distinct pronunciation stimulus');

/* Audit 02: stable IDs, distinct aspect questions and mission transfer. */
import {practiceFor as auditPracticeFor} from '../dist/academy/tense-courses.mjs';
import {questTasks as auditQuestTasks} from '../dist/academy/village-quest-model.mjs';
const auditTenseTasks=courses.flatMap(auditPracticeFor);
assert.equal(auditTenseTasks.length,117);
for(const [id,expected] of [
 ['past-perfect-continuous-practice-9','He had been painting the shelves.'],
 ['future-perfect-continuous-practice-9','How long will they have been inspecting the building by noon?']
]){
 const t=auditTenseTasks.find(x=>x.id===id);assert.ok(t,id);
 assert.equal(t.answers[0],expected);assert.ok(t.options.includes(expected));
}
const spellingTask=auditQuestTasks('eo-pre-a1-u01-l03')[1];
assert.equal(spellingTask.id,'village-side-eo-pre-a1-u01-l03-2');
assert.equal(spellingTask.audio,'M. I. R. A.');
assert.ok(gradeControlled(spellingTask,'R'));
assert.equal(gradeControlled(spellingTask,'L'),false);
const reported=byTaskId('contrast-reported-questions-g1');
assert.ok(gradeControlled(reported,'She asked whether the gates were open.'));
assert.equal(gradeControlled(reported,'She asked whether were the gates open.'),false);
assert.match(byTaskId('skills-register-p2').prompt,/país de origen/);
assert.match(byTaskId('skills-home-routine-p2').prompt,/incluye una hora/);
console.log('PASS audit 02 revised aspect, spelling transfer, reported speech and rubric instructions');

/* Audit 03: representative CEFR coverage, non-blocking route and formative checkpoints. */
import {cefrPath,stageEvidence,recommendStage} from '../dist/academy/cefr-path.mjs';
assert.deepEqual(cefrPath.map(s=>s.level),levelsBank);
const mappingIds=new Set(),coverage=[];
for(const stage of cefrPath){
 const expected=['reading','listening','writing','speaking','interaction','mediation'];
 assert.deepEqual(stage.evidence.map(e=>e[0]),expected);
 const units=bankUnits.filter(u=>u.level===stage.level);
 for(const id of stage.modules)assert.ok(units.some(u=>u.id===id&&!u.assessment),id);
 assert.equal(new Set(stage.modules).size,stage.modules.length);
 const mapped=stageEvidence(stage,bankUnits);
 for(const e of mapped){
  assert.ok(!mappingIds.has(e.id),e.id);mappingIds.add(e.id);
  assert.ok(stage.modules.includes(e.unitId),e.id);
  const t=byTaskId(e.id);
  assert.ok(e.scale&&e.description,e.id);
  assert.equal(e.status,'new');
  if(['interaction','mediation','writing','speaking'].includes(e.skill))assert.equal(e.manual,true,e.id);
  if(e.skill==='mediation')assert.ok(t.passage,e.id+' missing source');
  if(e.skill==='interaction')assert.ok(e.unitId.startsWith('dialogue-'),e.id);
 }
 assert.equal(recommendStage(stage,bankUnits).id,stage.modules[0]);
 const completed=Object.fromEntries(units.flatMap(u=>u.tasks.map(t=>[t.id,{attempts:1,last:true}])));
 assert.equal(recommendStage(stage,bankUnits,completed).id,'checkpoint-'+stage.level);
 assert.equal(stageEvidence(stage,bankUnits,completed).find(e=>e.skill==='mediation').status,'self');
 const weak=mapped[0];completed[weak.id].last=false;
 assert.equal(recommendStage(stage,bankUnits,completed).id,weak.unitId);
 const counts={};
 for(const t of units.flatMap(u=>u.tasks))counts[t.skill]=(counts[t.skill]||0)+1;
 coverage.push({level:stage.level,modules:units.length,total:units.reduce((n,u)=>n+u.tasks.length,0),skills:counts,manual:units.flatMap(u=>u.tasks).filter(t=>t.grading==='human_or_self_rubric').length});
}
assert.equal(mappingIds.size,36);
assert.equal(coverage.reduce((n,r)=>n+r.total,0),bankTasks.length);
for(const [id,fragment] of [['checkpoint-B1-s1','six-week trial'],['checkpoint-B2-w1','Mentoring review'],['checkpoint-B2-s1','At the board meeting']]){
 const t=byTaskId(id);assert.ok(t.passage?.includes(fragment),id);
 const unit=bankUnits.find(u=>u.tasks.includes(t));
 assert.ok(!unit.tasks.filter(x=>x.skill==='reading').some(x=>x.passage===t.passage),id);
}
for(const [id,fragment] of [['culture-workshop-board-w1','Lina'],['culture-train-options-w1','compañero'],['culture-community-garden-w1','voluntario']]){
 const t=byTaskId(id);assert.ok(t.prompt.includes(fragment)&&t.passage,id);
}
assert.ok(!byTaskId('checkpoint-B2-r2').options.some(x=>x.includes('furniture')));
assert.ok(!byTaskId('checkpoint-B2-l2').options.some(x=>x.includes('font')));
console.log('CEFR LIBRARY DISTRIBUTION '+JSON.stringify(coverage));
console.log('PASS audit 03: 36 representative task mappings, stage recommendations, mediation and independent checkpoint production stimuli');

/* Audit 03 follow-up: traceability, simulated online exchanges and durable skill diagnosis. */
import {checkpointDiagnostic} from '../dist/academy/cefr-path.mjs';
import {evidenceRegister,coverageGaps,supplementaryEvidence} from '../dist/academy/cefr-coverage.mjs';
const expandedEvidence=evidenceRegister(cefrPath,bankUnits);
assert.equal(expandedEvidence.length,66);
assert.equal(new Set(expandedEvidence.map(e=>e.id)).size,66);
for(const stage of cefrPath)assert.equal(expandedEvidence.filter(e=>e.level===stage.level).length,11);
assert.equal(supplementaryEvidence.length,30);
assert.ok(coverageGaps.some(g=>g[1]==='Authentic interaction'));
const onlineIds=['production-daily-messages-p4','production-travel-problems-p1','production-team-handover-p2','production-negotiation-brief-p3','production-formal-resolution-p3'];
for(const id of onlineIds){
 const t=byTaskId(id);
 assert.ok(t.passage&&/simulad[oa]/.test(t.prompt),id);
 assert.equal(t.grading,'human_or_self_rubric');
 assert.equal(expandedEvidence.find(e=>e.id===id).mode,'guided');
}
assert.ok(byTaskId('dialogue-evidence-briefing-s1').passage.includes('120 registrations'));
assert.equal(byTaskId('dialogue-evidence-briefing-l1').passage,undefined);
const stage03=cefrPath[0],cp03=bankUnits.find(u=>u.id==='checkpoint-Pre-A1');
const done03=Object.fromEntries(bankUnits.filter(u=>u.level===stage03.level).flatMap(u=>u.tasks.map(t=>[t.id,{attempts:1,last:true}])));
const session03={autoTotal:8,autoCorrect:6,manualTotal:2,manualMet:2,lastPassed:true,passed:true,skillResults:{reading:{total:2,met:0,manual:false},listening:{total:2,met:2,manual:false},grammar:{total:3,met:3,manual:false},vocabulary:{total:1,met:1,manual:false},writing:{total:1,met:1,manual:true},speaking:{total:1,met:1,manual:true}}};
assert.deepEqual(checkpointDiagnostic(session03,cp03),session03.skillResults);
const old03={...session03};delete old03.skillResults;
assert.equal(checkpointDiagnostic(old03,cp03),null);
assert.equal(checkpointDiagnostic({...session03,autoCorrect:7},cp03),null);
assert.equal(checkpointDiagnostic({...session03,skillResults:{...session03.skillResults,reading:{total:2,met:3,manual:false}}},cp03),null);
const sessions03={'checkpoint-Pre-A1:all':session03};
assert.deepEqual(recommendStage(stage03,bankUnits,done03,sessions03),{id:'skills-register',skill:'reading',reason:'checkpoint-review'});
const extraTask=bankUnits.find(u=>u.id===stage03.modules[0]).tasks.find(t=>!stage03.evidence.some(e=>e[1]===t.id));
done03[extraTask.id].last=false;
assert.deepEqual(recommendStage(stage03,bankUnits,done03,sessions03),{id:stage03.modules[0],reason:'review'});
done03[extraTask.id].last=true;
const improved03={...session03,autoCorrect:8,skillResults:{...session03.skillResults,reading:{total:2,met:2,manual:false}}};
assert.equal(recommendStage(stage03,bankUnits,done03,{'checkpoint-Pre-A1:all':improved03}).reason,'checkpoint-met');
assert.equal(recommendStage(stage03,bankUnits,done03,{'checkpoint-Pre-A1:all':old03}).reason,'checkpoint');
console.log('PASS audit 03 follow-up: 66 distinct evidence references, five online simulations, complete remediation and validated checkpoint history');
