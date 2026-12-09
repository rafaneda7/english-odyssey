import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {runInNewContext} from 'node:vm';
import {buildActivityRegistry} from '../dist/learning/activity-registry.mjs';
import {recommendActivities} from '../dist/learning/adaptive-engine.mjs';
import {activityEvidence} from '../dist/learning/mastery-model.mjs';
import {assessActivity} from '../dist/learning/assessment-engine.mjs';
import {openEntryGate,excludedIds} from '../tools/r4/entry-gate.mjs';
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
// Calculate the prospective offline fingerprint for packaging the identical dormant module.
// Read all original bytes in CI; never guess a digest in a connector-only environment.
const dist=new URL('../dist/',import.meta.url),sandbox={self:{}};
runInNewContext(readFileSync(new URL('offline-assets.js',dist),'utf8'),sandbox);
const h=createHash('sha256'),sep=String.fromCharCode(92)+'0';
for(const path of sandbox.self.EO_OFFLINE_ASSETS)h.update(path+sep).update(readFileSync(new URL(path,dist))).update(sep);
const adapter=readFileSync(new URL('../tools/r4/entry-gate.mjs',import.meta.url)),path='learning/r4-entry-gate.mjs';
h.update(path+sep).update(adapter).update(sep).update('sw.js'+sep).update(readFileSync(new URL('sw.js',dist)));
console.log('R4.0 PROSPECTIVE OFFLINE '+JSON.stringify({path,sha256:hash(adapter),fingerprint:'sha256-'+h.digest('hex').slice(0,24)}));
