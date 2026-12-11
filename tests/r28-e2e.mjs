// Real browser matrix, additional to all original scenarios. Expected answers come from frozen authored data.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {buildActivityRegistry} from '../dist/learning/activity-registry.mjs';
const root=new URL('../dist/curriculum/expansion/batch-01/',import.meta.url);
const registry=await buildActivityRegistry(p=>JSON.parse(readFileSync(new URL(p,root),'utf8')));
const foreign={keep:[1,{nested:'preserve'},null],flag:false};
const entries=(source,moduleId,filter=()=>true)=>registry.entries.filter(e=>e.source===source&&e.moduleId===moduleId&&filter(e));
const cases=[
 {source:'legacy',route:'leccion/first-hello',start:'#begin',entries:entries('legacy','first-hello')},
 {source:'batch01',route:'expansion/eo-pre-a1-u01-l02/practica',scope:'curriculumBatch01',key:'eo-pre-a1-u01-l02-practice',entries:entries('batch01','eo-pre-a1-u01-l02')},
 {source:'batch01',route:'expansion/eo-pre-a1-u01-l02/comprobar',scope:'curriculumBatch01',key:'eo-pre-a1-u01-l02-check',entries:entries('batch01','eo-pre-a1-u01-l02-check'),policy:3},
 {source:'batch01',route:'expansion/eo-pre-a1-u01-l03/practica',scope:'curriculumBatch01',key:'eo-pre-a1-u01-l03-practice',entries:entries('batch01','eo-pre-a1-u01-l03')},
 {source:'grammar',route:'gramatica/alphabet-phonics',start:'#grammar-practice',scope:'grammarTopics',key:'alphabet-phonics',entries:entries('grammar','alphabet-phonics')},
 {source:'grammar',route:'gramatica/nouns-plurals',start:'#grammar-practice',scope:'grammarTopics',key:'nouns-plurals',entries:entries('grammar','nouns-plurals')},
 {source:'grammar',route:'gramatica/writing-basics',start:'#grammar-practice',scope:'grammarTopics',key:'writing-basics',entries:entries('grammar','writing-basics')},
 {source:'tenses',route:'tiempo/present-simple',start:'#tense-practice',scope:'tenseCourses',key:'present-simple',entries:entries('tenses','present-simple')},
 {source:'tenseLabs',route:'tense-labs/identifier/present-simple',start:'#tense-lab-start',scope:'tenseLabs',key:'identifier:present-simple',entries:entries('tenseLabs','identifier',e=>e.task.tense==='present-simple')},
 {source:'tenseLabs',route:'tense-labs/mistakes/future-continuous',start:'#tense-lab-start',scope:'tenseLabs',key:'mistakes:future-continuous',entries:entries('tenseLabs','mistakes',e=>e.task.tense==='future-continuous')},
 {source:'everyday',route:'everyday/cafe/writing',start:'#everyday-start',scope:'everyday',key:'cafe:writing',entries:entries('everyday','cafe',e=>e.reference.collection==='writing')},
 {source:'bank',route:'banco/checkpoint-Pre-A1/all',scope:'curriculumBank',key:'checkpoint-Pre-A1:all',entries:entries('bank','checkpoint-Pre-A1'),policy:6,checkpoint:true},
 {source:'bank',route:'banco/skills-register/grammar',scope:'curriculumBank',key:'skills-register:grammar',entries:entries('bank','skills-register',e=>e.skill==='grammar')},
 {source:'bank',route:'banco/deep-future-perfect-continuous/grammar',scope:'curriculumBank',key:'deep-future-perfect-continuous:grammar',entries:entries('bank','deep-future-perfect-continuous',e=>e.skill==='grammar')},
 {source:'sideQuests',route:'expansion/eo-pre-a1-u01-l02/mision',scope:'curriculumBatch01',key:'village-side-eo-pre-a1-u01-l02',entries:entries('sideQuests','eo-pre-a1-u01-l02'),policy:2,quest:true},
 {source:'sideQuests',route:'expansion/eo-pre-a1-u02-l02/mision',scope:'curriculumBatch01',key:'village-side-eo-pre-a1-u02-l02',entries:entries('sideQuests','eo-pre-a1-u02-l02'),policy:3,quest:true}
];
const rubricEntry=registry.get('ev-cafe-writing-production');
const taskRecord=(e,base)=>e.source==='bank'?base.learning.curriculumBank.tasks[e.id]:e.source==='batch01'||e.source==='sideQuests'?base.learning.curriculumBatch01.tasks[e.id]:e===rubricEntry?base.learning.everyday.rubrics[e.id]:base.learning.unifiedEvidence.tasks[e.id];
const counts=es=>({autoTotal:es.filter(e=>e.assessmentMode==='automatic').length,manualTotal:es.filter(e=>e.assessmentMode==='self-rubric').length});
const isRich=c=>!c.start;
const session=(c,s)=>c.source==='legacy'?s.attempts['first-hello']:c.scope==='everyday'||isRich(c)?s.learning[c.scope].sessions[c.key]:s.learning[c.scope][c.key];
const expected=new Map();
const fixture={version:1,name:'R2.8 E2E',locale:'gb',level:'A1',quest:0,completed:{},attempts:{'first-hello':{right:1,total:4,foreign}},review:{'first-hello@0':{box:2,due:123,foreign}},learning:{challenges:{},foreign,unifiedEvidence:{tasks:{}},grammarTopics:{},tenseCourses:{},tenseLabs:{},everyday:{sessions:{},rubrics:{}},curriculumBatch01:{tasks:{},sessions:{}},curriculumBank:{tasks:{},sessions:{}}}};
function seed(e){
 assert.ok(e&&e.id);assert.ok(!expected.has(e.id),'matrix must use distinct task IDs: '+e.id);
 expected.set(e.id,{attempts:1,correct:1,last:true});
 const r={attempts:1,correct:1,last:true,mode:e.assessmentMode==='self-rubric'?'self':'auto',at:10,foreign};
 if(e.source==='bank')fixture.learning.curriculumBank.tasks[e.id]=r;
 else if(e.source==='batch01'||e.source==='sideQuests')fixture.learning.curriculumBatch01.tasks[e.id]=r;
 else if(e===rubricEntry)fixture.learning.everyday.rubrics[e.id]={...r,points:3,max:3};
 else fixture.learning.unifiedEvidence.tasks[e.id]={...r,source:e.source};
}
for(const c of cases){
 assert.ok(c.entries.length,c.route);c.entries.forEach(seed);
 if(c.source==='legacy')continue;
 if(isRich(c)){
  const n=counts(c.entries),s={...n,autoCorrect:0,manualMet:0,passed:false,lastPassed:false,runs:2,at:10,foreign};
  if(c.checkpoint){s.skillResults={};for(const e of c.entries){const g=s.skillResults[e.skill]??={total:0,met:0,manual:e.assessmentMode==='self-rubric',foreign};g.total++;}}
  fixture.learning[c.scope].sessions[c.key]=s;
 }else if(c.scope==='everyday')fixture.learning.everyday.sessions[c.key]={best:75,last:75,runs:2,foreign};
 else fixture.learning[c.scope][c.key]={best:75,last:75,runs:2,foreign};
}
seed(rubricEntry);
const allEntries=[...cases.flatMap(c=>c.entries),rubricEntry];
function checkRecord(e,s,ok){
 const ex=expected.get(e.id);ex.attempts++;ex.correct+=ok?1:0;ex.last=ok;
 const r=taskRecord(e,s);assert.ok(r,e.id);assert.deepEqual({attempts:r.attempts,correct:r.correct,last:r.last},ex,e.id);
 assert.deepEqual(r.foreign,foreign,e.id+' metadata');assert.equal(r.mode,e.assessmentMode==='self-rubric'?'self':'auto');assert.ok(Number.isSafeInteger(r.at));
}
function tokenOrder(tokens,target){
 const used=new Set();return target.map(word=>{const i=tokens.findIndex((v,j)=>v===word&&!used.has(j));assert.ok(i>=0);used.add(i);return i;});
}
export async function runR28E2E(browser,base){
 const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await context.addInitScript(f=>{if(!localStorage.getItem('englishOdyssey.save.v1'))localStorage.setItem('englishOdyssey.save.v1',JSON.stringify(f));},fixture);
 const stored=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('englishOdyssey.save.v1')));
 const xp=()=>page.evaluate(async()=>{const store=await import('./store.js');return store.xp();});
 const usedModes=new Set(),sources=new Set();let alternatives=0,submissions=0,completedSessions=0;
 try{
 for(const c of cases){
  console.log('R2.8 E2E ROUTE '+c.route);sources.add(c.source);
  await page.goto(base+'index.html#'+c.route);
  if(c.start)await page.locator(c.start).click();
  const rich=isRich(c),form=rich?'#batch-form':'#answer',feedback=rich?'#batch-feedback':'#feedback',next=rich?'#batch-next':'#advance',again=rich?'#batch-again':'#again';
  const n=counts(c.entries);
  // Failure, complete success; extra exact-policy boundary for the two assessments,
  // and a failure after success on the mixed quest to verify its ever-passed badge.
  const rounds=[c.entries.map(()=>false),c.entries.map(()=>true)];
  if(c.policy!==undefined&&c.policy<n.autoTotal){let left=c.policy;rounds.push(c.entries.map(e=>e.assessmentMode==='self-rubric'||left-->0));}
  if(c.quest&&n.manualTotal)rounds.push(c.entries.map(e=>e.assessmentMode==='automatic'));
  let everPassed=false;
  for(let run=0;run<rounds.length;run++){
   const pattern=rounds[run];if(run)await page.locator(again).click();
   for(let i=0;i<c.entries.length;i++){
    const e=c.entries[i],t=e.task,ok=pattern[i],manual=e.assessmentMode==='self-rubric';
    await page.locator(form).waitFor();
    assert.equal(await page.locator(rich?'#batch-prompt':'#exercise-prompt').textContent(),t.prompt,e.id+' binding');
    const mode=manual?'self-rubric':t.grading??(t.options?.length?'legacy-option':'legacy-write');usedModes.add(mode);
    if(manual){
     if(t.kind==='writing')await page.locator('#manual-text').fill('R28-PRIVATE-TEXT-not-persisted');
     await page.locator('#attempted').check();await page.locator(form+' button[type=submit]').click();
     await page.locator('#rubric-model').waitFor();
     assert.ok((await page.locator(feedback).textContent()).includes(t.why),e.id+' explanation');
     if(ok)for(const box of await page.locator('#rubric-form input[type=checkbox]').all())await box.check();
     await page.locator('#rubric-form button[type=submit]').click();
    }else if(t.options?.length){
     const answer=ok?t.answers.find(a=>t.options.includes(a)):t.options.find(a=>!t.answers.includes(a));
     assert.ok(typeof answer==='string',e.id+' option');
     await page.locator(form+' input[type=radio]').evaluateAll((els,answer)=>{const el=els.find(x=>x.value===answer);if(!el)throw Error('Missing option '+answer);el.click();},answer);
     await page.locator(form+' button[type=submit]').click();
    }else if(t.grading==='all_pairs'){
     for(let k=0;k<t.leftItems.length;k++){const a=t.answers[0][t.leftItems[k]];await page.locator('#match-'+k).selectOption(ok?a:t.rightOptions.find(x=>x!==a));}
     await page.locator(form+' button[type=submit]').click();
    }else if(t.grading==='token_sequence'){
     const answer=t.answers[0],target=ok?answer:[...answer].reverse();
     assert.ok(ok||!t.answers.some(a=>JSON.stringify(a)===JSON.stringify(target)),e.id+' wrong sequence');
     for(const k of tokenOrder(t.tokens,target))await page.locator('#batch-tokens [data-token="'+k+'"]').click();
     await page.locator(form+' button[type=submit]').click();
    }else{
     const answer=ok?t.answers.at(-1):'R28 intentionally incorrect';
     if(ok&&t.answers.length>1)alternatives++;
     await page.locator(rich?'#batch-answer':'#written').fill(answer);
     await page.locator(form+' button[type=submit]').click();
    }
    try{await page.locator(feedback+' .'+(ok?'good':'retry')).waitFor({timeout:10000});}catch(error){console.error('R2.8 feedback mismatch',e.id,ok,await page.locator(feedback).innerText());throw error;}
    if(!manual)assert.ok((await page.locator(feedback).textContent()).includes(t.why),e.id+' explanation');
    checkRecord(e,await stored(),ok);submissions++;
    await page.locator(next).click();
   }
   await page.locator(again).waitFor();completedSessions++;
   const s=await stored(),r=session(c,s),autoCorrect=c.entries.filter((e,i)=>e.assessmentMode==='automatic'&&pattern[i]).length,manualMet=c.entries.filter((e,i)=>e.assessmentMode==='self-rubric'&&pattern[i]).length;
   assert.deepEqual(r.foreign,foreign,c.route+' session metadata');
   if(c.source==='legacy'){
    assert.equal(r.right,run?5:1);assert.equal(r.total,4+(run+1)*4);assert.equal(s.completed['first-hello'],run?100:undefined);assert.equal(await xp(),run?50:0);
   }else if(rich){
    const passed=c.policy!==undefined&&autoCorrect>=c.policy&&manualMet===n.manualTotal;everPassed ||= passed;
    assert.equal(r.autoCorrect,autoCorrect);assert.equal(r.autoTotal,n.autoTotal);assert.equal(r.manualMet,manualMet);assert.equal(r.manualTotal,n.manualTotal);assert.equal(r.passed,everPassed);assert.equal(r.lastPassed,passed);assert.equal(r.runs,3+run);
    if(c.policy!==undefined)assert.match(await page.locator('main').innerText(),passed?/Autoevaluación superada|Umbral global alcanzado/:/Necesitas reforzar/);
    if(c.quest){assert.match(await page.locator('main').innerText(),passed?/Insignia conseguida/:/Puedes repetir el encargo/);const badge=await page.evaluate(async id=>{const {state}=await import('./store.js');const {questDone}=await import('./academy/village-quest-model.mjs');return questDone(state.learning.curriculumBatch01.sessions,id);},c.entries[0].moduleId);assert.equal(badge,everPassed);}
    if(c.checkpoint)for(const v of Object.values(r.skillResults))assert.deepEqual(v.foreign,foreign);
   }else{
    const pct=Math.round(autoCorrect*100/n.autoTotal);assert.equal(r.last,pct);assert.equal(r.best,Math.max(75,pct));assert.equal(r.runs,3+run);
    assert.match(await page.locator('.results').innerText(),pct>=75?/Desafío superado/:/Sigue practicando/);
   }
   assert.equal(s.quest,0);if(c.source!=='legacy')assert.equal(await xp(),50);
  }
  const before=await stored();await page.reload();await page.locator('main h1').first().waitFor();assert.deepEqual(await stored(),before,c.route+' reload');
  console.log('PASS R2.8 family session '+c.source+' '+c.route+' '+rounds.length+' runs');
 }
 // Everyday independent written rubric, no session threshold or XP beyond its own criterion record.
 for(const ok of [false,true]){
  await page.goto(base+'index.html#everyday/cafe/write-production');await page.reload();await page.locator('#everyday-text').fill('R28-PRIVATE-TEXT-not-persisted');
  await page.locator('#everyday-attempt button').click();
  if(ok)for(const box of await page.locator('#everyday-score input[type=checkbox]').all())await box.check();
  await page.locator('#everyday-score button').click();await page.locator('#everyday-rubric .'+(ok?'good':'retry')).waitFor();
  checkRecord(rubricEntry,await stored(),ok);assert.equal((await stored()).learning.everyday.rubrics[rubricEntry.id].points,ok?3:0);submissions++;
 }
 assert.equal(sources.size,8);for(const mode of ['legacy-option','legacy-write','exact_option','normalized_exact','token_sequence','all_pairs','self-rubric'])assert.ok(usedModes.has(mode),mode);
 assert.ok(alternatives>=4,'explicit alternatives used: '+alternatives);
 await page.goto(base+'index.html#progreso');await page.locator('#learning-summary-load').click();
 await page.locator('#learning-summary-result b').filter({hasText:allEntries.length+' / 2400'}).waitFor();
 const actual=await page.evaluate(async()=>{const {state}=await import('./store.js');const {loadLearningAnalytics}=await import('./learning/learning-analytics.mjs');return (await loadLearningAnalytics(state)).overall;});
 assert.equal(actual.practiced,allEntries.length);assert.equal(actual.attempts,allEntries.length+submissions);
 const expectedAutomatic=allEntries.filter(e=>e.assessmentMode==='automatic').map(e=>expected.get(e.id)),expectedSelf=allEntries.filter(e=>e.assessmentMode==='self-rubric').map(e=>expected.get(e.id));
 assert.equal(actual.automaticAttempts,expectedAutomatic.reduce((n,r)=>n+r.attempts,0));assert.equal(actual.automaticCorrect,expectedAutomatic.reduce((n,r)=>n+r.correct,0));
 assert.equal(actual.selfAttempts,expectedSelf.reduce((n,r)=>n+r.attempts,0));assert.equal(actual.selfMet,expectedSelf.reduce((n,r)=>n+r.correct,0));
 const dl=page.waitForEvent('download');await page.locator('#export').click();const exported=JSON.parse(await readFile(await (await dl).path(),'utf8'));
 assert.deepEqual(exported,await stored());assert.ok(!JSON.stringify(exported).includes('R28-PRIVATE-TEXT'));
 assert.deepEqual(exported.review['first-hello@0'].foreign,foreign);assert.deepEqual(exported.learning.foreign,foreign);
 await page.locator('#import-file').setInputFiles({name:'r28-roundtrip.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...exported,name:'R2.8 restored'}))});
 await page.locator('#confirm-load').click();await page.locator('#export').waitFor();
 assert.deepEqual(await stored(),{...exported,name:'R2.8 restored'});
 await page.reload();await page.locator('#export').waitFor();assert.deepEqual(await stored(),{...exported,name:'R2.8 restored'});
 assert.equal(await xp(),50);
 // Actual UI: a failed formal evaluation is a reinforcement need, not a recommendation.
 const invalid={source:'legacy',attempts:3,correct:3,last:false,mode:'auto',at:1698272000000,foreign};
 const uxFixture={version:1,name:'R2.8 invalid evidence',level:'Pre-A1',learning:{challenges:{},unifiedEvidence:{tasks:{'inventory-legacy-first-hello-0':invalid}},curriculumBank:{tasks:{'checkpoint-Pre-A1-r1':{attempts:1,correct:0,last:false,mode:'auto',at:10}}}}};
 await page.locator('#import-file').setInputFiles({name:'r28-incompatible.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(uxFixture))});
 await page.locator('#confirm-load').click();await page.locator('#save-alert').filter({hasText:'incompatibles'}).waitFor();
 await page.locator('#learning-summary-load').click();
 const summary=page.locator('#learning-summary-result');
 await summary.getByText('Necesidades de refuerzo totales: 1', {exact:false}).waitFor();
 assert.match(await summary.innerText(),/Actividades de refuerzo elegibles: 0/);
 assert.match(await summary.innerText(),/110 verbos nuevos/);
 assert.match(await summary.innerText(),/Repasos de fichas programados vencidos: 0/);
 assert.match(await summary.innerText(),/1 registros incompatibles excluidos/);
 assert.match(await summary.innerText(),/Recomendaciones seleccionadas: 12/);
 await page.goto(base+'index.html#leccion/first-hello');await page.locator('#begin').click();
 await page.locator('#answer input[type=radio][value="Good morning!"]').evaluate(el=>el.click());await page.locator('#answer button[type=submit]').click();await page.locator('#feedback .good').waitFor();
 assert.deepEqual((await stored()).learning.unifiedEvidence.tasks['inventory-legacy-first-hello-0'],invalid);
 await page.reload();await page.locator('#save-alert').filter({hasText:'incompatibles'}).waitFor();
 await page.goto(base+'index.html#progreso');await page.locator('#export').waitFor();
 const badDl=page.waitForEvent('download');await page.locator('#export').click();const badExport=JSON.parse(await readFile(await (await badDl).path(),'utf8'));
 assert.deepEqual(badExport.learning.unifiedEvidence.tasks['inventory-legacy-first-hello-0'],invalid);
 assert.deepEqual(errors,[]);
 console.log('PASS R2.8 E2E MATRIX '+JSON.stringify({families:sources.size,routes:cases.length+1,completedSessions,submissions,unique:allEntries.length,alternatives,modes:[...usedModes],exportImport:true,metadata:true,xp:50}));
 }finally{await context.close();}
}
