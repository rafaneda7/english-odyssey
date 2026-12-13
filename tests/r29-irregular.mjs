import assert from 'node:assert/strict';
import {irregularCardStatus,updateIrregularCard} from '../dist/learning/learning-records.mjs';
import {nextReview} from '../dist/academy/expansion-model.mjs';
import {reviewAnalytics} from '../dist/learning/learning-analytics.mjs';
const disk=new Map();let quota=false;globalThis.localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>{if(quota)throw Error('quota');disk.set(k,v);}};
const s=await import('../dist/store.js'),now=100;
for(const bad of [null,7,[],{go:null},{go:{box:1,due:0,attempts:2,correct:2,last:false,mode:'auto',at:10}}]){
 s.importSave({version:1,learning:{irregularVerbs:bad}});
 assert.equal(irregularCardStatus(s.state,'go').status,'incompatible');
 const before=s.exportSave();assert.throws(()=>updateIrregularCard(s.state,'go',true,nextReview(undefined,true,now),now),/incompatible/);
 assert.deepEqual(s.exportSave(),before);
 const a=reviewAnalytics(s.state,[],now);assert.equal(a.irregularIncompatible,Array.isArray(bad)||bad===null||typeof bad!=='object'?110:1);assert.equal(a.newByStore.irregular,110-a.irregularIncompatible);assert.equal(a.byStore.irregular,0);
 const reload=await import('../dist/store.js?r29-irregular-'+encodeURIComponent(JSON.stringify(bad)));assert.deepEqual(reload.exportSave(),before);
}
s.importSave({version:1});assert.equal(irregularCardStatus(s.state,'go').status,'absent');
const first=updateIrregularCard(s.state,'go',true,nextReview(undefined,true,now),now);assert.equal(first.attempts,1);assert.equal(first.correct,1);assert.equal(s.save(),true);
const historic={box:2,due:0,foreign:{keep:[1,{x:2}]}};
s.importSave({version:1,learning:{irregularVerbs:{go:historic}}});assert.equal(irregularCardStatus(s.state,'go').status,'valid');
const next=updateIrregularCard(s.state,'go',true,nextReview(historic,true,now),now);assert.equal(next.box,3);assert.equal(next.attempts,1);assert.deepEqual(next.foreign,historic.foreign);assert.equal(s.save(),true);
const restored=await import('../dist/store.js?r29-irregular-valid');assert.deepEqual(restored.exportSave(),s.exportSave());
quota=true;updateIrregularCard(restored.state,'go',false,nextReview(next,false,now),now);assert.equal(restored.save(),false);assert.match(restored.saveIssue(),/guardar/);quota=false;
restored.importSave(restored.exportSave());assert.equal(irregularCardStatus(restored.state,'go').record.attempts,2);assert.deepEqual(irregularCardStatus(restored.state,'go').record.foreign,historic.foreign);
console.log('PASS R28-PERSIST-008 absent/valid/review-only/malformed maps and cards, exact preservation, new/due counters, reload/import/quota recovery');
