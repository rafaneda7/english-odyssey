// Checks the presentation against the packaged curriculum, per-ID evidence and R2 order.
// Only the shell pin and file transport stand in for browser APIs. No training data.
import assert from 'node:assert/strict';
import {readFileSync as read, writeFileSync as write} from 'node:fs';
import {resolve, join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';

const root=resolve(process.argv[2]), out=process.argv[3];
const hash=b=>createHash('sha256').update(b).digest('hex');
const manifest=read(join(root,'../RELEASE_MANIFEST.json'));
const head=JSON.parse(manifest).sourceCommit;
const pin=read(join(root,'index.html'),'utf8').match(/name="eo-guided-candidate" content="([^"]+)"/)[1];
assert.equal(pin.split('.')[0],head);
globalThis.document={querySelector:()=>({content:pin})};
globalThis.fetch=async (url,opt={})=>{opt.signal?.throwIfAborted();return new Response(read(new URL(url)));};
const imp=p=>import(pathToFileURL(join(root,p)).href);
const [{getGuidance},{loadActivityRegistry},{activityEvidence,summarizeMastery},{recommendActivities},{loadLearningAnalytics},{historyPanels,selection},{irregularVerbs},{bankLexicon},{loadBatchJson}]=await Promise.all([
  'learning/guided-bootstrap.mjs','learning/activity-registry.mjs','learning/mastery-model.mjs','learning/adaptive-engine.mjs',
  'learning/learning-analytics.mjs','learning/progress-view.mjs','academy/irregular-verbs.mjs','academy/bank-lexicon.mjs','academy/batch-data.mjs'
].map(imp));
const now=1780000000000, max=Number.MAX_SAFE_INTEGER, day=86400000;
const [view,registry,words]=await Promise.all([getGuidance(new AbortController().signal),loadActivityRegistry(),loadBatchJson('vocabulary.json')]);
const get=name=>gunzipSync(read(join(root,'learning/delivery',head,name+'.gz'))).toString();
const {themes}=JSON.parse(get('R3_THEMATIC_PLAN.json'));
const matrix=get('R3_ACTIVITY_MATRIX.jsonl').trim().split('\n').map(x=>JSON.parse(x));
const globalIds=new Set(matrix.filter(m=>m.assessment.mode==='automatic'&&!m.assessment.isAssessment).map(m=>m.id));
const allMap=new Set(themes.flatMap(t=>t.catalogueTaskIds)), map=new Set([...allMap].filter(id=>globalIds.has(id)));
const restricted=matrix.filter(m=>m.automation.restriction);
assert.deepEqual([new Set(matrix.map(m=>m.id)).size,globalIds.size,allMap.size,map.size,restricted.length],[2400,1983,1847,1520,9]);
for(const m of matrix) {
  assert.equal(globalIds.has(m.id),m.automation.eligibility.eligibleForAutomaticSelection);
  // Historical formal evidence may be traceable. Only the intersection with selection is shown as guided.
  assert.equal(m.assessment.mode==='automatic',m.automation.eligibility.eligibleForObjectiveProgress);
}
const counts=ids=>Object.fromEntries([...new Set([...ids].map(id=>registry.get(id).source))].map(key=>[key,[...ids].filter(id=>registry.get(id).source===key).length]));
const outside=counts([...globalIds].filter(id=>!map.has(id)));
assert.deepEqual(outside,{grammar:137,bank:326});
assert.deepEqual(counts(map),{legacy:56,batch01:48,bank:1160,sideQuests:16,tenses:117,tenseLabs:87,everyday:36});
const report={head,manifest:hash(manifest),now,global:globalIds.size,scope:allMap.size,unique:map.size,outside,families:counts(map),fixtures:{},controls:[]};
function put(state,id,n,c,ok,ago=0) {
  const e=registry.get(id), self=e.assessmentMode==='self-rubric';
  const scope=e.source==='bank'?'curriculumBank':['batch01','sideQuests'].includes(e.source)?'curriculumBatch01':self?'everyday':'unifiedEvidence';
  const ns=(state.learning??={})[scope]??={};
  (ns[scope==='everyday'?'rubrics':'tasks']??={})[id]={attempts:n,correct:c,last:ok,at:now-ago*day,mode:self?'self':'auto',source:e.source,nested:{keep:true}};
}
const levels=['Pre-A1','A1','A2','B1','B1+','B2'], profiles=['initial',...levels,'all'], skills=['all','grammar','listening','reading'];
const empty={}, aggregate={level:'B2',attempts:{'first-hello':{right:4,total:4}},completed:{'first-hello':100}};
const adventure={...aggregate,version:1,quest:3,exam:{B1:90}};
const mixed={...adventure,review:{'first-hello@0':{box:1,due:now},'first-hello@1':{box:2,due:now+1}},
  learning:{curriculumBatch01:{words:{[words[0].id]:{box:0,due:now-1}}},curriculumBank:{words:{[bankLexicon[0].id]:{box:1,due:now+1}}},
    irregularVerbs:{[irregularVerbs[0].id]:{box:0,due:now},[irregularVerbs[1].id]:{box:-1,due:0}}}};
const ids=themes[0].catalogueTaskIds.filter(id=>map.has(id)&&levels.slice(0,2).includes(registry.get(id).level));
put(mixed,ids[0],5,4,true,15);
put(mixed,ids[1],5,4,false);
put(mixed,ids[2],3,3,true);
put(mixed,ids[3],1,2,true);
put(mixed,ids[4],max,1,false);
put(mixed,ids[5],4,3,true);
put(mixed,[...map].find(id=>!levels.includes(registry.get(id).level)),1,1,true);
put(mixed,matrix.find(m=>m.assessment.isAssessment&&m.assessment.mode==='automatic').id,2,1,false);
for(const m of restricted)put(mixed,m.id,3,3,true);
const big={}, zero={};
for(const [a,b] of [['deep-present-simple-g1','deep-present-simple-g2'],['deep-present-simple-p1','deep-past-simple-p1']]){
  put(big,a,max,max,true);put(big,b,2,2,true);put(zero,a,1,0,false);
}
const ordinary={};
put(ordinary,ids[0],5,4,true,15);put(ordinary,ids[1],1,0,false);
put(ordinary,restricted[0].id,2,1,true);
const excluded={};
for(const m of matrix.filter(m=>!globalIds.has(m.id)))put(excluded,m.id,4,4,true);
function checkTotals(rows,actual) {
  const recorded=rows.filter(r=>r.record), a=recorded.filter(r=>r.mode==='automatic'), s=recorded.filter(r=>r.mode==='self-rubric');
  const total=(list,k)=>list.reduce((x,r)=>x+BigInt(r.record[k]),0n);
  const sums={attempts:total(recorded,'attempts'),automaticAttempts:total(a,'attempts'),automaticCorrect:total(a,'correct'),selfAttempts:total(s,'attempts'),selfMet:total(s,'correct')};
  for(const [k,n] of Object.entries(sums))assert.equal(actual[k],n>BigInt(max)?String(n):Number(n));
  assert.deepEqual(actual.overflowFields,Object.keys(sums).filter(k=>sums[k]>BigInt(max)));
  for(const [key,attempts,correct] of [['precision',sums.automaticAttempts,sums.automaticCorrect],['selfMetRate',sums.selfAttempts,sums.selfMet]]){
    assert.equal(actual[key+'Unavailable'],attempts>BigInt(max));
    assert.equal(actual[key],!attempts||attempts>BigInt(max)?null:Number(correct)/Number(attempts));
  }
  const complete=list=>list.filter(r=>r.record.correct>0).length;
  const expected={activities:rows.length,practiced:recorded.length,completed:complete(recorded),automaticPracticed:a.length,selfPracticed:s.length,
    incompatible:rows.filter(r=>r.recordStatus==='incompatible').length,insufficient:rows.length-recorded.length,
    reinforcement:rows.filter(r=>r.historicalError||r.record?.last===false).length,
    consolidated:a.filter(({record:r})=>r.last&&r.attempts>=3&&r.correct/r.attempts>=.8).length};
  for(const [key,n] of Object.entries(expected))assert.equal(actual[key],n,key);
  return [complete(a),complete(s)];
}
for(const [name,state] of Object.entries({empty,aggregate,adventure,mixed,big,zero,ordinary,excluded})){
  const before=structuredClone(state);
  const rows=registry.entries.map(e=>activityEvidence(state,e));
  const data=await loadLearningAnalytics(state,now), mastery=summarizeMastery(registry,state).overall;
  const g=data.overall;
  assert.deepEqual(checkTotals(rows,g),[mastery.automaticCompleted,mastery.selfCompleted]);
  for(const [axis,field] of [['bySkill','skill'],['bySource','source']]){
    const groups=Object.groupBy(rows,r=>r[field]??'unclassified');
    assert.deepEqual(Object.keys(groups),Object.keys(data[axis]));
    for(const [k,group] of Object.entries(groups))checkTotals(group,data[axis][k]);
  }
  const html=historyPanels(data,mastery,now);
  assert.ok(html.includes(g.practiced+' / 2400')&&html.includes(g.attempts+' intentos registrados.'));
  assert.doesNotMatch(html,/NaN|Infinity|undefined/);
  if(name==='big'){
    assert.equal(g.attempts,'18014398509481986');assert.equal(g.selfMet,'9007199254740993');
    assert.equal(g.automaticCorrect,'9007199254740993');assert.equal(g.overflowFields.length,5);
    assert.match(html,/Autoevaluación: No disponible/);assert.match(html,/Precisión automática: No disponible/);
  }
  if(name==='zero')assert.equal((html.match(/: 0\s%/g)??[]).length,2);
  if(['empty','adventure','aggregate'].includes(name)){assert.equal(g.practiced,0);assert.match(html,/Precisión automática: Sin evidencia/);}
  if(name==='ordinary')assert.deepEqual([g.precision,g.selfMetRate],[4/6,.5]);
  if(name==='mixed'){
    assert.deepEqual([g.incompatible,g.consolidated,g.reinforcement,data.reinforcementActivities,data.pendingActivities],[1,2,3,2,1]);
    assert.deepEqual(data.reviews.byStore,{legacy:1,batch01:1,bank:0,irregular:1});
    assert.deepEqual([data.reviews.pendingCards,data.reviews.irregularIncompatible],[3,1]);
  }
  if(name==='excluded')assert.deepEqual([g.practiced,g.selfPracticed,g.automaticPracticed],[417,327,90]);
  assert.deepEqual(before,state);
  report.fixtures[name]={overall:g,review:data.pendingActivities,retry:data.reinforcementActivities,cards:data.reviews.byStore};
}
// Select via independent matrix membership and an explicit ceiling. Preserve R2's list order.
function expected(state,theme,skill,profile,ranking) {
  const ceiling=profile==='initial'?1:levels.indexOf(profile);
  const scope=[...new Set(theme.catalogueTaskIds)].filter(id=>globalIds.has(id));
  const chosen=new Set(scope.filter(id=>{
    const e=registry.get(id), i=levels.indexOf(e.level);
    return (skill==='all'||e.skill===skill)&&(profile==='all'||(i>=0&&i<=ceiling));
  }));
  const evidence=[...chosen].map(id=>activityEvidence(state,registry.get(id))).filter(e=>e.record?.correct>0);
  const list=ranking.filter(r=>{
    if(!chosen.has(r.id))return false;
    const e=registry.get(r.id), ev=activityEvidence(state,e);
    return ev.recordStatus!=='incompatible'&&ev.record?.attempts!==max;
  });
  return {chosen,scope,evidence,list};
}
const ranked=state=>recommendActivities(registry,state,{level:'all',limit:2400,now}).recommendations;
function compare(state,theme,skill,profile,ranking) {
  const {chosen,scope,evidence,list}=expected(state,theme,skill,profile,ranking);
  const result=view.progress(theme.id,state,skill,profile,now);
  assert.deepEqual([result.theme,result.selected,result.available,result.completed,result.consolidated,result.mapSize,result.global,result.thematic,result.profile],
    [scope.length,chosen.size,list.length,evidence.length,evidence.filter(e=>e.estimatedConsolidation).length,1847,1983,1520,profile]);
  assert.deepEqual(result.recommendations.map(r=>[r.id,r.reason,r.reasonCode]),list.slice(0,3).map(r=>[r.id,r.status,r.reason]));
  const html=selection(result,false);
  assert.ok(html.includes(list.length+' disponibles ahora'));
  assert.equal(html.includes('La cobertura no aplica'),!chosen.size);
  assert.equal(html.includes('Preparar sesión'),!!list.length);
  return {chosen,result};
}
const controls=ranked(empty), unions=[], invalid=[null,'B2+',{},'ALL',false,3];
let bad=0;
for(const profile of profiles){
  const union=new Set();
  for(const theme of themes)for(const skill of skills){
    const {chosen,result}=compare(empty,theme,skill,profile,controls);
    if(skill==='all')for(const id of chosen)union.add(id);
    report.controls.push({profile,theme:theme.id,skill,n:chosen.size,top:result.recommendations.map(r=>r.id)});
    if(profile==='initial'){
      for(const value of invalid){assert.deepEqual(view.progress(theme.id,empty,skill,value,now),result);bad++;}
      if(['past','future','argument'].includes(theme.id))assert.equal(result.available,0);
    }
  }
  unions.push(union.size);
}
assert.deepEqual(unions,[454,243,454,673,895,1092,1280,1520]);
const blanks=report.controls.filter(c=>!c.n);
assert.deepEqual([report.controls.length,bad,blanks.length],[320,240,39]);
assert.deepEqual(profiles.map(p=>blanks.filter(c=>c.profile===p).length),[12,15,12,0,0,0,0,0]);
for(const state of [mixed,excluded]){
  const original=structuredClone(state), ranking=ranked(state);
  for(const theme of themes){
    const {result}=compare(state,theme,'all','all',ranking);
    if(state===excluded)assert.equal(result.completed,0);
  }
  const {result}=compare(state,themes[0],'all','initial',ranking);
  if(state===mixed)assert.deepEqual(result.recommendations.map(r=>r.reason),['retry','review','new']);
  result.recommendations[0].id='foreign';
  assert.notEqual(view.progress(themes[0].id,state,'all','initial',now).recommendations[0].id,'foreign');
  assert.deepEqual(state,original);assert.equal(Object.isFrozen(state.learning),false);
}
assert.throws(()=>view.progress('outside',empty,'all','initial',now));
assert.throws(()=>view.progress('identity',empty,'unknown','initial',now));
Object.assign(report,{unions,invalid:bad,blanks:blanks.length,unknown:[...map].filter(id=>!levels.includes(registry.get(id).level)).length});
assert.equal(report.unknown,240);
if(out)write(out,JSON.stringify(report,null,2)+'\n');
console.log('PASS R4.4 per-ID oracle: 8 fixtures, 320 scopes, 240 invalid profiles, 39 empty, 417 excluded, mixed ranking, immutable inputs',head);
