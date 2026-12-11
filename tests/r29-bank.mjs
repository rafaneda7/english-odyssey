import assert from 'node:assert/strict';
import {bankUnits,bankTasks} from '../dist/academy/bank-model.mjs';
import {bankEvidenceView,recoveryCandidates,recoveryPlan,evidenceSummary} from '../dist/academy/bank-adaptive.mjs';
import {stageEvidence,recommendStage,cefrPath} from '../dist/academy/cefr-path.mjs';
import {buildActivityRegistry} from '../dist/learning/activity-registry.mjs';
import {learningAnalytics} from '../dist/learning/learning-analytics.mjs';
import {readFileSync} from 'node:fs';
const disk=new Map();globalThis.localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)};
const store=await import('../dist/store.js'),r=await buildActivityRegistry(p=>JSON.parse(readFileSync(new URL('../dist/curriculum/expansion/batch-01/'+p,import.meta.url))));
const now=1698272000000,valid={attempts:1,correct:1,last:true,mode:'auto',at:now,foreign:{keep:1}};
for(const ns of [null,7,[],{tasks:null},{tasks:7},{tasks:[]}]){
 store.importSave({version:1,level:'Pre-A1',learning:{curriculumBank:ns}});
 const view=bankEvidenceView(store.state,bankUnits);
 assert.equal(view.incompatible,1823);assert.equal(recoveryCandidates(bankUnits,view.records,'Pre-A1','all',now,view.classify).length,0);
 assert.equal(recoveryPlan(bankUnits,view.records,'all','all','mixed',12,now,view.classify).length,0);
 assert.equal(learningAnalytics(r,store.state,now).bySource.bank.incompatible,1823);
 assert.equal(stageEvidence(cefrPath[0],bankUnits,view.records,view.classify).every(e=>e.status==='incompatible'),true);
 assert.deepEqual(recommendStage(cefrPath[0],bankUnits,view.records,{},view.classify),{id:null,reason:'incompatible'});
 assert.deepEqual(store.exportSave().learning.curriculumBank,ns);
}
for(const ns of [undefined,{}, {tasks:{}}]){
 const state={learning:ns===undefined?{}:{curriculumBank:ns}},v=bankEvidenceView(state,bankUnits);
 assert.equal(v.incompatible,0);assert.equal(recoveryCandidates(bankUnits,v.records,'Pre-A1','all',now,v.classify).length,231);
}
const tasks={'skills-register-r1':{...valid,mode:'self'},'skills-register-l1':{...valid,correct:0,last:false},'deep-present-simple-g1':valid};
const state={learning:{curriculumBank:{tasks}}},v=bankEvidenceView(state,bankUnits);
assert.equal(v.incompatible,1);assert.equal(v.classify(bankTasks.find(t=>t.id==='skills-register-r1')),'incompatible');
const candidates=recoveryCandidates(bankUnits,v.records,'Pre-A1','all',now,v.classify);
assert.ok(!candidates.some(c=>c.task.id==='skills-register-r1'));assert.ok(candidates.some(c=>c.task.id==='skills-register-l1'&&c.status==='retry'));
assert.equal(stageEvidence(cefrPath[0],bankUnits,v.records,v.classify)[0].status,'incompatible');
assert.equal(recommendStage(cefrPath[0],bankUnits,v.records,{},v.classify).reason,'review');
assert.equal(evidenceSummary(bankUnits,v.records,'Pre-A1',v.classify).reading.incompatible,1);
// Compare the existing policy API with the real canonical projection on ordinary complete records.
const complete=Object.fromEntries(bankTasks.filter((t,i)=>i%3===0).map((t,i)=>[t.id,{...valid,mode:t.grading==='human_or_self_rubric'?'self':'auto',correct:i%2,last:!!(i%2),at:now-(i%10)*86400000}]));
const cv=bankEvidenceView({learning:{curriculumBank:{tasks:complete}}},bankUnits);assert.equal(cv.incompatible,0);
let comparisons=0;for(const level of ['all','Pre-A1','A1','A2','B1','B1+','B2'])for(const skill of ['all','grammar','reading','speaking'])for(const mode of ['mixed','retry','review','new']){
 assert.deepEqual(recoveryPlan(bankUnits,cv.records,level,skill,mode,12,now,cv.classify),recoveryPlan(bankUnits,complete,level,skill,mode,12,now));comparisons++;
}assert.equal(comparisons,112);
console.log('PASS R28-DEF-006 canonical bank: 6 incompatible containers, absent/empty/mixed, stage/progress classification, 112 valid plan equivalences');
