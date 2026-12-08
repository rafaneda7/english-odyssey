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
assert.equal(integrated.length,18);assert.equal(integrated.flatMap(u=>u.tasks).length,162);assert.equal(bankTasks.length,426);
for(const level of levelsBank){const units=skillUnits.filter(u=>u.level===level);assert.equal(units.length,4);for(const skill of ['reading','listening','writing','speaking','grammar','vocabulary'])assert.ok(units.flatMap(u=>bankSelection(u,skill)).length>0,level+':'+skill);}
for(const u of integrated){assert.equal(u.tasks.filter(t=>t.skill==='reading').length,2);assert.equal(u.tasks.filter(t=>t.skill==='listening').length,2);assert.equal(u.tasks.filter(t=>t.grading==='human_or_self_rubric').length,2);assert.ok(u.tasks.filter(t=>t.skill==='reading').every(t=>t.passage));}
for(const [id,min,max] of [['skills-evidence-argument',90,130],['skills-public-debate',100,150],['skills-formal-resolution',110,160]]){const t=bankUnits.find(u=>u.id===id).tasks.find(t=>t.skill==='writing'&&t.grading==='human_or_self_rubric');const n=t.answers[0].trim().split(/\s+/).length;assert.ok(n>=min&&n<=max,id);}
console.log('PASS 24 integrated units, 234 communication tasks, 306 library tasks; all six earlier modules preserved');

const lexical=bankUnits.filter(u=>u.id.startsWith('lex-'));assert.equal(lexical.length,15);assert.equal(lexical.flatMap(u=>u.tasks).length,120);
assert.ok(lexical.every(u=>u.tasks.length===8&&u.tasks.every(t=>t.skill==='vocabulary'&&t.supportEs&&t.grading==='exact_option')));
console.log('PASS 15 contextual vocabulary modules and 120 additional unique cloze activities; 426 library tasks');
