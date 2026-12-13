import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,readdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {excludedIds} from '../dist/learning/r4-entry-gate.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
export async function runR4Browser(browser,base){
 const dir=mkdtempSync(join(tmpdir(),'eo-r4-browser-'));
 let context;
 try{
  execFileSync(process.execPath,['tools/r3-curriculum-matrix.mjs',dir],{maxBuffer:8*1024*1024});
  const head=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
  const files=new Map(readdirSync(dir).sort().map(p=>[p,readFileSync(join(dir,p))]));
  const manifest={sourceCommit:head,activities:2400,files:[...files].map(([path,b])=>({path,bytes:b.length,sha256:hash(b)}))};
  const manifestBytes=Buffer.from(JSON.stringify(manifest,null,2)+'\n');
  const digest=hash(manifestBytes);
  files.set('R34_EXPORT_MANIFEST.json',manifestBytes);
  context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  await context.addInitScript(()=>{if(!localStorage.getItem('englishOdyssey.save.v1'))localStorage.setItem('englishOdyssey.save.v1',JSON.stringify({version:1,name:'R4 browser fixture',level:'A1',locale:'gb',quest:0,completed:{'first-hello':100},learning:{foreign:{keep:1}}}));});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  // Test-only delivery; no contract endpoint, fixture or route in the packaged app.
  await page.route(base+'__r4-test/**',async route=>{
   const name=new URL(route.request().url()).pathname.split('/').pop(),body=files.get(name);
   if(!body){await route.fulfill({status:404,body:'missing'});return;}
   await route.fulfill({status:200,contentType:'application/octet-stream',body});
  });
  await page.goto(base+'index.html#inicio');await page.locator('#main-nav').waitFor({state:'attached'});
  const data=await page.evaluate(async({head,digest,base})=>{
   const {openEntryGate,excludedIds}=await import('./learning/r4-entry-gate.mjs');
   const {loadActivityRegistry}=await import('./learning/activity-registry.mjs');
   const {recommendActivities}=await import('./learning/adaptive-engine.mjs');
   const {activityEvidence}=await import('./learning/mastery-model.mjs');
   const {state,exportSave}=await import('./store.js');
   const {bankUnits,bankSelection}=await import('./academy/bank-model.mjs');
   const manifestBytes=new Uint8Array(await (await fetch(base+'__r4-test/R34_EXPORT_MANIFEST.json')).arrayBuffer());
   const m=JSON.parse(new TextDecoder().decode(manifestBytes));
   const files=new Map(await Promise.all(m.files.map(async x=>[x.path,new Uint8Array(await (await fetch(base+'__r4-test/'+x.path)).arrayBuffer())])));
   const registry=await loadActivityRegistry(),args={registry,expectedCommit:head,expectedManifestSha256:digest,manifestBytes,files,recommendActivities,activityEvidence};
   const before=JSON.stringify(exportSave()),gate=await openEntryGate(args);
   const options={level:'all',skill:'all',now:Date.UTC(2026,11,9),limit:2400};
   const manual=registry.entries.filter(e=>e.assessmentMode==='self-rubric').map(e=>e.id);
   const preview=gate.previewRecommendations(state,options),themes=JSON.parse(new TextDecoder().decode(files.get('R3_THEMATIC_PLAN.json'))).themes;
   const sessions=JSON.parse(new TextDecoder().decode(files.get('R34_TENSE_PLAN.json'))).sessions;
   const scoped=[...themes.map(t=>t.catalogueTaskIds),...sessions.map(s=>[...s.practiceIds,...s.transferIds])].every(ids=>gate.previewRecommendations(state,options,ids).every(x=>!manual.includes(x.id)&&ids.includes(x.id)));
   const broken=new Map(files);broken.delete('R36_R4_CONTRACT.json');
   const failed=await openEntryGate({...args,files:broken});
   const manualRoutes=excludedIds.map(id=>{const e=registry.get(id),unit=bankUnits.find(u=>u.id===e.moduleId);return {id,moduleId:e.moduleId,skill:e.skill,tasks:bankSelection(unit,e.skill).map(t=>({id:t.id,prompt:t.prompt,kind:t.kind}))};});
   return {ready:gate.ready,reason:gate.reason,enabled:gate.automationEnabled,preview:preview.length,blocked:preview.filter(x=>manual.includes(x.id)).length,scoped,selection:gate.select(preview),advance:gate.advance(state,excludedIds),recovery:gate.previewRecovery(),failed:!failed.ready&&failed.previewRecommendations(state,options).length===0,unchanged:JSON.stringify(exportSave())===before,manualRoutes};
  },{head,digest,base});
  assert.equal(data.ready,true,data.reason);assert.equal(data.enabled,false);assert.ok(data.preview>0);assert.equal(data.blocked,0);assert.ok(data.scoped&&data.failed&&data.unchanged);assert.deepEqual(data.selection,[]);assert.deepEqual(data.recovery,[]);assert.equal(data.advance,false);
  assert.deepEqual(data.manualRoutes.map(x=>x.id),excludedIds);
  // Real historical route and original renderer, including prior items in the same skill session.
  for(const entry of data.manualRoutes){
   await page.goto(base+'index.html#banco/'+entry.moduleId+'/'+entry.skill);
   for(const t of entry.tasks){
    await page.waitForFunction(prompt=>document.querySelector('#batch-prompt')?.textContent===prompt,t.prompt);
    assert.equal(await page.locator('#rubric-model').count(),0);
    if(t.kind==='writing')await page.locator('#manual-text').fill('Synthetic manual QA attempt.');
    await page.locator('#attempted').check();await page.locator('#batch-form button[type=submit]').click();
    for(const c of await page.locator('#rubric-form input[name=criterion]').all())await c.check();
    await page.locator('#rubric-form button[type=submit]').click();
    await page.locator('#batch-feedback .good').waitFor();
    if(t.id===entry.id)break;
    await page.locator('#batch-next').click();
   }
   const record=await page.evaluate(id=>JSON.parse(localStorage.getItem('englishOdyssey.save.v1')).learning.curriculumBank.tasks[id],entry.id);
   assert.equal(record.mode,'self');assert.equal(record.last,true);assert.ok(record.attempts>=1);
  }
  await page.goto(base+'index.html#banco');await page.getByRole('heading',{name:'Biblioteca de práctica',exact:true}).waitFor();
  await page.reload();await page.getByRole('heading',{name:'Biblioteca de práctica',exact:true}).waitFor();
  const reloaded=await page.evaluate(async ids=>{
   const {openEntryGate}=await import('./learning/r4-entry-gate.mjs');const {state,exportSave}=await import('./store.js');
   const before=JSON.stringify(exportSave()),closed=await openEntryGate();
   const persisted=JSON.parse(localStorage.getItem('englishOdyssey.save.v1'));
   return {closed:!closed.ready&&!closed.automationEnabled&&closed.previewEvidence(state,ids).length===0,version:persisted.version,foreign:persisted.learning.foreign,manual:ids.every(id=>persisted.learning.curriculumBank.tasks[id]?.last===true),unchanged:JSON.stringify(exportSave())===before};
  },excludedIds);
  assert.deepEqual(reloaded,{closed:true,version:1,foreign:{keep:1},manual:true,unchanged:true});assert.deepEqual(errors,[]);
  console.log('PASS R4.0 packaged Chromium guard '+JSON.stringify({head,manifestSha256:digest,preview:data.preview,nineManualRoutes:data.manualRoutes.length,scopedFilters:true,missingContractFailClosed:true,reloadAndV1:true,noAutomation:true}));
 }finally{await context?.close();rmSync(dir,{recursive:true,force:true});}
}
