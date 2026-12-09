import assert from 'node:assert/strict';
import {nextTenseResult,updateAggregateSession} from '../dist/academy/tense-progress.mjs';
import {mergeRichSession,mergeTaskRecord,mergeReviewRecord,writeScopedRecord} from '../dist/learning/learning-records.mjs';
const foreign={keep:[1,{x:'unchanged'},null]},aggregate={best:100,last:75,runs:2,foreign};
assert.deepEqual(nextTenseResult(aggregate,3,4),{...aggregate,runs:3});
const rich={autoTotal:2,autoCorrect:1,manualTotal:1,manualMet:1,passed:true,lastPassed:false,runs:2,at:20,foreign};
const diag={grammar:{total:2,met:1,manual:false,foreign},speaking:{total:1,met:1,manual:true}};
const fixture={version:1,completed:{'first-hello':100},attempts:{'first-hello':{right:3,total:4,foreign}},review:{'first-hello@0':{box:2,due:123,foreign}},learning:{challenges:{},grammarTopics:{x:aggregate},tenseCourses:{x:aggregate},tenseLabs:{x:aggregate},everyday:{sessions:{x:aggregate},rubrics:{r:{attempts:2,correct:1,last:false,mode:'self',at:10,foreign}}},curriculumBatch01:{sessions:{x:rich,quest:rich}},curriculumBank:{sessions:{'checkpoint-X:all':{...rich,skillResults:diag}}}}};
const disk=new Map();let quota=false;
globalThis.localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>{if(quota)throw Error('quota');disk.set(k,v);}};
const store=await import('../dist/store.js');store.importSave(fixture);const xp=store.xp();
for(const scope of ['grammarTopics','tenseCourses','tenseLabs','everyday']){
 const area=scope==='everyday'?'sessions':null;
 const a=updateAggregateSession(store.state,scope,'x',0,4,area),b=updateAggregateSession(store.state,scope,'x',4,4,area);
 assert.equal(a.last,0);assert.equal(b.last,100);assert.equal(b.runs,4);assert.deepEqual(b.foreign,foreign);
}
const totals={autoTotal:2,autoCorrect:2,manualTotal:1,manualMet:1};
for(const [scope,id] of [['curriculumBatch01','x'],['curriculumBatch01','quest'],['curriculumBank','checkpoint-X:all']]){
 const old=store.state.learning[scope].sessions[id],newDiag=scope==='curriculumBank'?{grammar:{total:2,met:2,manual:false},speaking:{total:1,met:1,manual:true}}:undefined;
 const next=mergeRichSession(old,totals,true,newDiag,100);
 assert.deepEqual(next.foreign,foreign);assert.equal(next.runs,3);assert.equal(next.lastPassed,true);
 if(newDiag)assert.deepEqual(next.skillResults.grammar.foreign,foreign);
 writeScopedRecord(store.state,scope,'sessions',id,next);
 const failed=mergeRichSession(next,{...totals,autoCorrect:0},false,newDiag?{...newDiag,grammar:{total:2,met:0,manual:false}}:undefined,110);
 assert.equal(failed.passed,true);assert.equal(failed.lastPassed,false);assert.deepEqual(failed.foreign,foreign);writeScopedRecord(store.state,scope,'sessions',id,failed);
}
const rubric=mergeTaskRecord(store.state.learning.everyday.rubrics.r,true,true,100);assert.deepEqual(rubric.foreign,foreign);writeScopedRecord(store.state,'everyday','rubrics','r',rubric);
assert.deepEqual(mergeReviewRecord({box:1,due:0,foreign},{box:2,due:10}),{box:2,due:10,foreign});
assert.throws(()=>mergeReviewRecord({foreign},{box:2,due:10}),/incompatible/);
assert.throws(()=>nextTenseResult({...aggregate,runs:0},3,4),/incompatible/);
assert.throws(()=>mergeRichSession({...rich,lastPassed:true,passed:false},totals,true,undefined,100),/incompatible/);
for(const bad of [null,7,[],{x:null},{x:{best:100,last:101,runs:1,foreign}}]){
 const s={learning:{grammarTopics:bad}},before=JSON.stringify(s);assert.throws(()=>updateAggregateSession(s,'grammarTopics','x',3,4),/incompatible/);assert.equal(JSON.stringify(s),before);
}
assert.equal(store.save(),true);const saved=store.exportSave();
assert.deepEqual(saved.attempts['first-hello'].foreign,foreign);assert.deepEqual(saved.review['first-hello@0'].foreign,foreign);assert.equal(store.xp(),xp);
const reload=await import('../dist/store.js?r28-sessions');assert.deepEqual(reload.exportSave(),saved);
quota=true;updateAggregateSession(reload.state,'grammarTopics','x',3,4);assert.equal(reload.save(),false);assert.match(reload.saveIssue(),/guardar/);const memory=reload.exportSave();quota=false;
const latest=JSON.parse(disk.get('englishOdyssey.save.v1'));latest.name='Other tab';disk.set('englishOdyssey.save.v1',JSON.stringify(latest));
assert.equal(reload.save(),false);assert.match(reload.saveIssue(),/otra pestaña/);assert.equal(JSON.parse(disk.get('englishOdyssey.save.v1')).name,'Other tab');
reload.importSave(memory);assert.deepEqual(reload.exportSave(),memory);assert.equal(reload.xp(),xp);
reload.importSave({...memory,learning:{...memory.learning,tenseCourses:{x:{best:10,last:100,runs:1,foreign}}}});assert.match(reload.saveIssue(),/incompatibles/);
assert.throws(()=>updateAggregateSession(reload.state,'tenseCourses','x',3,4),/incompatible/);assert.deepEqual(reload.exportSave().learning.tenseCourses.x.foreign,foreign);
console.log('PASS R2-DEF-002: lossless aggregates, rich sessions, nested diagnostics, rubrics, cards, v1 reload, quota, conflict, recovery');
