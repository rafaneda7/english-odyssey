import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {buildActivityRegistry} from '../dist/learning/activity-registry.mjs';
import {recommendActivities} from '../dist/learning/adaptive-engine.mjs';
import {activityEvidence} from '../dist/learning/mastery-model.mjs';
import {assessActivity} from '../dist/learning/assessment-engine.mjs';
import {openEntryGate,excludedIds} from '../dist/learning/r4-entry-gate.mjs';
const [root,expectedCommit,expectedManifestSha256]=process.argv.slice(2);
assert.ok(root&&expectedCommit&&expectedManifestSha256);
const json=p=>JSON.parse(readFileSync(new URL('../dist/curriculum/expansion/batch-01/'+p,import.meta.url),'utf8'));
const registry=await buildActivityRegistry(json);
const hash=b=>createHash('sha256').update(b).digest('hex');
const manifestBytes=readFileSync(join(root,'R34_EXPORT_MANIFEST.json'));
const files=new Map(readdirSync(root).filter(p=>p!=='R34_EXPORT_MANIFEST.json').map(p=>[p,readFileSync(join(root,p))]));
const read=name=>JSON.parse(files.get(name).toString('utf8'));
const lines=name=>files.get(name).toString('utf8').trimEnd().split('\n').map(JSON.parse);
const rows=lines('R3_ACTIVITY_MATRIX.jsonl'),byId=new Map(rows.map(r=>[r.id,r]));
const args={registry,expectedCommit,expectedManifestSha256,manifestBytes,files,recommendActivities,activityEvidence};
const gate=await openEntryGate(args);
assert.equal(gate.ready,true,gate.reason);assert.equal(gate.automationEnabled,false);
const manual=registry.entries.filter(e=>e.assessmentMode==='self-rubric');
assert.equal(manual.length,327);assert.equal(excludedIds.length,9);
assert.ok(excludedIds.every(id=>registry.get(id)?.assessmentMode==='self-rubric'));
const good=registry.entries.find(e=>e.source==='bank'&&!e.isAssessment&&byId.get(e.id).automation.eligibility.eligibleForAutomaticSelection);
const bad=registry.entries.find(e=>e.source==='bank'&&e.id!==good.id&&byId.get(e.id).automation.eligibility.eligibleForAutomaticSelection);
assert.ok(good&&bad);
const valid={attempts:3,correct:3,last:true,mode:'auto',at:100};
const manualRecord={...valid,mode:'self'};
const state={version:1,xp:165,level:'A1',learning:{curriculumBank:{tasks:{[good.id]:valid,[bad.id]:manualRecord,...Object.fromEntries(excludedIds.map(id=>[id,manualRecord]))}}},unknown:{preserve:true}};
const before=JSON.stringify(state);
const empty={version:1,level:'A1',xp:165};
const options={level:'all',skill:'all',now:Date.UTC(2026,11,9),limit:2400};
const candidates=gate.previewRecommendations(empty,options);
assert.ok(candidates.length>0&&candidates.some(x=>x.id===good.id));
const blocked=new Set(manual.map(e=>e.id));
assert.ok(candidates.every(x=>!blocked.has(x.id)&&!registry.get(x.id).isAssessment));
assert.deepEqual(candidates,recommendActivities(registry,empty,options).recommendations.filter(x=>byId.get(x.id).automation.eligibility.eligibleForAutomaticSelection));
assert.deepEqual(gate.previewRecommendations(empty,{...options,limit:1}),candidates.slice(0,1));
assert.deepEqual(gate.previewRecommendations(empty,options,[...excludedIds,good.id,'unknown-id']),candidates.filter(x=>x.id===good.id));
assert.deepEqual(gate.previewRecommendations(state,options,[bad.id]),[]);
const mixed=[...excludedIds,...manual.map(e=>e.id),good.id,bad.id,'unknown-id',good.id];
assert.deepEqual(gate.previewEvidence(state,mixed).map(e=>e.id),[good.id]);
assert.equal(gate.previewEvidence(state,[good.id])[0].estimatedConsolidation,true);
assert.deepEqual(gate.previewEvidence(empty,[good.id]),[]);
assert.deepEqual(gate.previewEvidence(state,[bad.id]),[]);
for(const id of excludedIds){
 const entry=registry.get(id);assert.ok(entry.task.prompt&&entry.reference.path);
 assert.equal(assessActivity(entry.task,[0,1,2],'self-rubric').met,true);
 assert.equal(assessActivity(entry.task,[0,2],'self-rubric').met,false);
 assert.equal(activityEvidence(state,entry).recordStatus,'valid');
 assert.deepEqual(gate.previewEvidence(state,[id]),[]);
 assert.deepEqual(gate.previewRecommendations(empty,options,[id]),[]);
}
const themes=read('R3_THEMATIC_PLAN.json').themes;
const sessions=read('R34_TENSE_PLAN.json').sessions;
for(const ids of [...themes.map(t=>t.catalogueTaskIds),...sessions.map(s=>[...s.practiceIds,...s.transferIds]),...read('R3_MODULE_MAP.json').map(m=>m.taskIds)]){
 const recommendations=gate.previewRecommendations(empty,options,ids);
 assert.ok(recommendations.every(x=>!blocked.has(x.id)&&ids.includes(x.id)));
}
assert.deepEqual(gate.previewRecovery(state,good.id,excludedIds),[]);
assert.deepEqual(gate.previewRecovery(state,good.id,registry.entries.filter(e=>e.isAssessment).map(e=>e.id)),[]);
assert.deepEqual(gate.select(candidates),[]);assert.equal(gate.advance(state,mixed),false);
assert.equal(JSON.stringify(state),before);
const reload=JSON.parse(before);
const reopened=await openEntryGate(args);assert.equal(reopened.ready,true,reopened.reason);
assert.deepEqual(reopened.previewEvidence(reload,mixed),gate.previewEvidence(state,mixed));
assert.equal(JSON.stringify(reload),before);
function repackage(name,change){
 const f=new Map(files);f.set(name,Buffer.from(change(f.get(name).toString('utf8'))));
 const m=JSON.parse(manifestBytes);m.files=m.files.map(x=>x.path===name?{...x,bytes:f.get(name).length,sha256:hash(f.get(name))}:x);
 const b=Buffer.from(JSON.stringify(m));
 return {...args,files:f,manifestBytes:b,expectedManifestSha256:hash(b)};
}
const changeJson=(name,fn)=>repackage(name,s=>JSON.stringify(fn(JSON.parse(s))));
const changeRows=(name,fn)=>repackage(name,s=>{const a=s.trimEnd().split('\n').map(JSON.parse);fn(a);return a.map(x=>JSON.stringify(x)).join('\n')+'\n';});
const corrupt=new Map(files);corrupt.set('R36_R4_CONTRACT.json',Buffer.from('{}'));
const missing=new Map(files);missing.delete('R36_R4_CONTRACT.json');
const cases=[
 ['missing',{}],['null',null],['corrupt',{...args,files:corrupt}],['absent contract',{...args,files:missing}],
 ['stale commit',{...args,expectedCommit:'0'.repeat(40)}],['manifest hash',{...args,expectedManifestSha256:'0'.repeat(64)}],
 ['old schema',changeJson('R36_R4_CONTRACT.json',x=>({...x,schemaVersion:'R3.6-1'}))],
 ['missing exclusions',changeJson('R36_R4_CONTRACT.json',x=>({...x,exclusions:x.exclusions.slice(1)}))],
 ['self allowlist',changeJson('R36_R4_CONTRACT.json',x=>({...x,selfRubricPolicy:{...x.selfRubricPolicy,adjudicatedIds:[excludedIds[0]]}}))],
 ['unknown ID',changeRows('R3_ACTIVITY_MATRIX.jsonl',a=>{a[0].id='unknown';})],
 ['missing eligibility',changeRows('R3_ACTIVITY_MATRIX.jsonl',a=>{delete a[0].automation.eligibility;})],
 ['forged policy',changeRows('R3_ACTIVITY_MATRIX.jsonl',a=>{a.find(x=>x.id===excludedIds[0]).automation.eligibility.eligibleForAutomaticSelection=true;})],
 ['wrong canonical ref',changeRows('R3_ACTIVITY_MATRIX.jsonl',a=>{a[0].reference.path='wrong';})],
 ['promoted recovery',changeRows('R36_RECOVERY_RELATIONS.jsonl',a=>{a[0].eligibleForAutomaticRecovery=true;})]
];
for(const [label,input] of cases){
 const result=await openEntryGate(input);assert.equal(result.ready,false,label);assert.equal(result.manualAccessUnaffected,true,label);
 assert.deepEqual(result.previewRecommendations(state,options),[],label);
 assert.deepEqual(result.previewEvidence(state,mixed),[],label);assert.deepEqual(result.previewRecovery(),[],label);assert.equal(result.advance(),false,label);
}
console.log('PASS R4.0 entry gate source tests '+JSON.stringify({nine:excludedIds.length,self:manual.length,validPreview:candidates.length,negativeContracts:cases.length,manualRegistryAndAssessor:true,mixedEvidence:true,historyUnchanged:true,automationEnabled:false}));

// R4.0.1: deep isolation and real persistence, lifecycle integrity, exact producer profile.
const fixture=structuredClone(state);
fixture.completed={'first-hello':100};
fixture.learning.curriculumBank.tasks[good.id].foreign={nested:{keep:7},array:[{keep:'historical'}]};
const fixtureBefore=JSON.stringify(fixture);
const detached=gate.previewEvidence(fixture,[good.id])[0];
const original=fixture.learning.curriculumBank.tasks[good.id];
function assertDetached(a,b){
 if(a!==null&&typeof a==='object'){
  assert.notEqual(a,b);for(const k of Object.keys(a))assertDetached(a[k],b[k]);
 }
}
assert.deepEqual(detached.record,original);assertDetached(original,detached.record);
detached.id='edited';detached.record.attempts=4;detached.record.foreign.nested.keep=8;detached.record.foreign.array[0].keep='edited';detached.record.foreign.array.push('extra');detached.record.extra=true;
assert.equal(JSON.stringify(fixture),fixtureBefore);assert.deepEqual(gate.previewEvidence(fixture,mixed)[0].record,original);
assert.equal(Object.isFrozen(original),false);assert.equal(Object.isFrozen(original.foreign),false);
const recommendations=gate.previewRecommendations(fixture,options);
const recommendationCopy=structuredClone(recommendations);
recommendations[0].prerequisites.push({id:'invalid',met:false});recommendations[0].id='changed';
assert.deepEqual(gate.previewRecommendations(fixture,options),recommendationCopy);
const disk=new Map();
globalThis.localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
globalThis.window={addEventListener(){}};
const store=await import('../dist/store.js');
store.importSave(fixture);
const savedBefore=store.exportSave(),savedText=JSON.stringify(savedBefore),xpBefore=store.xp();
const fromStore=gate.previewEvidence(store.state,mixed)[0];
assertDetached(store.state.learning.curriculumBank.tasks[good.id],fromStore.record);
fromStore.record.attempts=4;fromStore.record.foreign.nested.keep=0;fromStore.record.foreign.array.push('mutated');fromStore.id='mutated';
assert.equal(JSON.stringify(store.exportSave()),savedText);assert.equal(store.xp(),xpBefore);
assert.equal(store.save(),true);
assert.equal(JSON.stringify(JSON.parse(disk.get('englishOdyssey.save.v1'))),savedText);
const restoredStore=await import('../dist/store.js?r401-reload');
assert.deepEqual(restoredStore.exportSave(),savedBefore);assert.equal(restoredStore.xp(),xpBefore);
assert.deepEqual(gate.previewEvidence(restoredStore.state,mixed),gate.previewEvidence(store.state,mixed));
assert.equal(Object.isFrozen(store.state.learning.curriculumBank.tasks[good.id]),false);
const target=registry.get(good.id),rubricTask=registry.get(excludedIds[0]).task;
const alterations=[
 ['prompt',()=>{const v=target.task.prompt;target.task.prompt='temporary';return()=>{target.task.prompt=v}}],
 ['answer',()=>{const v=target.task.answers[0];target.task.answers[0]='temporary';return()=>{target.task.answers[0]=v}}],
 ['rubric outside requested scope',()=>{const v=rubricTask.rubric[0].points;rubricTask.rubric[0].points=v+1;return()=>{rubricTask.rubric[0].points=v}}],
 ['nested task metadata',()=>{target.task.r401Fixture={nested:['temporary']};return()=>{delete target.task.r401Fixture}}]
];
for(const [label,alter] of alterations){
 const g=await openEntryGate(args);assert.equal(g.ready,true,label);
 const restore=alter();try{
  assert.deepEqual(g.previewRecommendations(empty,options,[good.id]),[],label);
  assert.deepEqual(g.previewEvidence(fixture,mixed),[],label);
  assert.equal(g.ready,false,label);assert.match(g.reason,/canonical identity changed/);
 }finally{restore()}
 assert.equal(g.ready,false,label+' sticky invalidation');assert.deepEqual(g.previewRecommendations(empty,options),[]);
}
let replacement=null;
const wrapped={...registry,get:id=>id===good.id&&replacement?replacement:registry.get(id)};
const referenceGate=await openEntryGate({...args,registry:wrapped});assert.equal(referenceGate.ready,true);
replacement={...target,reference:{...target.reference,path:'changed'}};
assert.deepEqual(referenceGate.previewEvidence(fixture,mixed),[]);assert.equal(referenceGate.ready,false);assert.match(referenceGate.reason,/identity changed/);replacement=null;assert.equal(referenceGate.ready,false);
const opening=openEntryGate(args);const originalPrompt=target.task.prompt;target.task.prompt='changed during digest await';
try{const result=await opening;assert.equal(result.ready,false);assert.match(result.reason,/identity changed/);}finally{target.task.prompt=originalPrompt}
assert.equal((await openEntryGate(args)).ready,true);
const reduced=new Map([...files].filter(([p])=>['R3_ACTIVITY_MATRIX.jsonl','R36_R4_CONTRACT.json','R36_RECOVERY_RELATIONS.jsonl'].includes(p)));
const reducedManifest=JSON.parse(manifestBytes);reducedManifest.files=reducedManifest.files.filter(x=>reduced.has(x.path));
const reducedBytes=Buffer.from(JSON.stringify(reducedManifest));
const wrongProfile=new Map(files);wrongProfile.set('unexpected.json',wrongProfile.get('R34_AUDIO.json'));wrongProfile.delete('R34_AUDIO.json');
const wrongManifest=JSON.parse(manifestBytes);wrongManifest.files=wrongManifest.files.map(x=>x.path==='R34_AUDIO.json'?{...x,path:'unexpected.json'}:x);
const wrongBytes=Buffer.from(JSON.stringify(wrongManifest));
const extraCases=[
 ['reduced exact digest',{...args,files:reduced,manifestBytes:reducedBytes,expectedManifestSha256:hash(reducedBytes)}],
 ['wrong filename same count',{...args,files:wrongProfile,manifestBytes:wrongBytes,expectedManifestSha256:hash(wrongBytes)}],
 ['extra duplicate',changeRows('R36_RECOVERY_RELATIONS.jsonl',a=>a.push(a[0]))],
 ['duplicate same cardinality',changeRows('R36_RECOVERY_RELATIONS.jsonl',a=>{a[1]=a[0]})],
 ['self-reference',changeRows('R36_RECOVERY_RELATIONS.jsonl',a=>{a[0].targetId=a[0].originId})],
 ['invalid reference',changeRows('R36_RECOVERY_RELATIONS.jsonl',a=>{a[0].targetId='unknown'})],
 ['invalid provenance',changeRows('R36_RECOVERY_RELATIONS.jsonl',a=>{a[0].provenance=[]})],
 ['invalid relation type',changeRows('R36_RECOVERY_RELATIONS.jsonl',a=>{a[0].relationType='unknown'})],
 ['wrong formal flag',changeRows('R36_RECOVERY_RELATIONS.jsonl',a=>{a.find(x=>x.targetIsAssessment).targetIsAssessment=false})],
 ['formal status promotion',changeRows('R36_RECOVERY_RELATIONS.jsonl',a=>{a.find(x=>x.targetIsAssessment).validationStatus='suggestion-only'})]
];
for(const [label,input] of extraCases){
 const g=await openEntryGate(input);assert.equal(g.ready,false,label);assert.equal(g.manualAccessUnaffected,true);assert.deepEqual(g.previewRecommendations(fixture,options),[]);assert.deepEqual(g.previewEvidence(fixture,mixed),[]);assert.deepEqual(g.previewRecovery(),[]);assert.equal(g.advance(),false);
}
assert.equal(gate.automationEnabled,false);assert.deepEqual(gate.select(),[]);assert.equal(gate.advance(),false);assert.deepEqual(gate.previewRecovery(),[]);
console.log('PASS R4.0.1 hardening '+JSON.stringify({deepIsolation:true,storeSaveReload:true,identityAlterations:alterations.length+2,stickyInvalidation:true,asyncOpening:true,negativeProfiles:extraCases.length,automationEnabled:false}));
