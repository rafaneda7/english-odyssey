// Focused real UI regressions, added after the complete R2.8 matrix.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const key='englishOdyssey.save.v1';
const valid={attempts:1,correct:1,last:true,mode:'auto',at:10,foreign:{keep:[1,{x:2}]}};
const wrongMode={...valid,mode:'self'};
const wrongSource={...valid,source:'grammar'};
export async function runR29Browser(browser,base){
 const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 let counter=0;
 const initial={version:1,name:'R29 startup',level:'Pre-A1',learning:{curriculumBank:{tasks:{'deep-present-simple-g1':wrongMode}}}};
 await context.addInitScript(f=>{if(!localStorage.getItem('englishOdyssey.save.v1'))localStorage.setItem('englishOdyssey.save.v1',JSON.stringify(f));},initial);
 const requests=[];page.on('request',req=>requests.push(req.url()));
 const stored=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
 const route=async(hash,selector)=>{await page.goto(base+'index.html#'+hash);await page.locator(selector).first().waitFor();};
 async function restore(learning){
  await route('progreso','#export');
  const fixture={version:1,name:'R29 '+ ++counter,level:'Pre-A1',learning};
  await page.locator('#import-file').setInputFiles({name:'r29.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(fixture))});
  await page.locator('#confirm-load').click();
  await page.waitForFunction(({key,name})=>JSON.parse(localStorage.getItem(key))?.name===name,{key,name:fixture.name});
  await page.locator('#export').waitFor();
  return fixture;
 }
 async function exported(){
  await route('progreso','#export');const dl=page.waitForEvent('download');await page.locator('#export').click();
  return JSON.parse(await readFile(await (await dl).path(),'utf8'));
 }
 async function choose(value){
  await page.locator('#batch-form input[type=radio]').evaluateAll((els,v)=>{const el=els.find(x=>x.value===v);if(!el)throw Error('Missing option '+v);el.click();},value);
  await page.locator('#batch-form button[type=submit]').click();
  await page.locator('#batch-feedback .good').waitFor();
 }
 async function verb(){
  await route('irregulares/practica/go','#verb-answer');await page.locator('#verb-past').fill('went');await page.locator('#verb-pp').fill('gone');
  await page.locator('#verb-answer button[type=submit]').click();
  await page.locator('#verb-feedback').getByText('Correcto',{exact:true}).waitFor();
 }
 try{
  await route('inicio','.hero');
  await page.locator('#save-alert').filter({hasText:'pendiente hasta cargar el catálogo'}).waitFor();
  // The pre-existing dictionary imports bank-lexicon*.mjs on startup; these are not the Practice Library activity catalog.
  const eager=requests.filter(url=>/\/academy\/bank(?:\.js|-(?!lexicon)[^/]*\.mjs)|\/learning\/activity-registry\.mjs/.test(url));
  assert.deepEqual(eager,[],'no eager Practice Library activity modules/registry on startup with imported evidence');
  await route('banco/adaptativo','#adaptive-start');
  await page.locator('#save-alert').filter({hasText:'incompatibles'}).waitFor();
  // Known source and mode mismatch after actual import with available catalog.
  for(const learning of [{unifiedEvidence:{tasks:{'inventory-legacy-first-hello-0':wrongSource}}},{curriculumBank:{tasks:{'deep-present-simple-g1':wrongMode}}}]){
   await restore(learning);await page.locator('#save-alert').filter({hasText:'incompatibles'}).waitFor();
   await page.reload();await page.locator('#export').waitFor();await page.locator('#save-alert').filter({hasText:'incompatibles'}).waitFor();
   for(const [k,v] of Object.entries(learning))assert.deepEqual((await exported()).learning[k],v);
  }
  await restore({curriculumBank:{tasks:{'deep-present-simple-g1':valid}}});
  await page.waitForFunction(()=>document.querySelector('#save-alert').hidden);
  assert.deepEqual((await stored()).learning.curriculumBank.tasks['deep-present-simple-g1'],valid);
  console.log('PASS R2.9 browser canonical warnings, startup lazy, import, reload, valid recovery');
  for(const ns of [null,7,[],{tasks:null},{tasks:7},{tasks:[]}]){
   await restore({curriculumBank:ns});
   await route('banco/adaptativo','#adaptive-start');
   assert.match(await page.locator('#adaptive-count').innerText(),/0 para reforzar · 0 para repasar · 0 sin intentar. Sesión: 0 actividades/);
   assert.equal(await page.locator('#adaptive-start').isDisabled(),true);
   await page.locator('#adaptive-warning [role=alert]').waitFor();
   await page.locator('#adaptive-level').selectOption('all');await page.locator('#adaptive-mode').selectOption('new');
   assert.equal(await page.locator('#adaptive-start').isDisabled(),true);
   await route('banco/itinerario','.thematic-academy');
   assert.equal(await page.getByText('Evidencia incompatible (no disponible)',{exact:false}).count(),36);
   assert.equal(await page.getByText('No disponible por evidencias incompatibles.',{exact:false}).count(),6);
   await route('banco/skills-register/reading','#batch-form');
   for(const answer of ["Nia's",'Spain','6']){
    await choose(answer);await page.locator('#batch-feedback [role=alert]').filter({hasText:'no se guardó'}).waitFor();
    assert.deepEqual((await stored()).learning.curriculumBank,ns);
    await page.locator('#batch-next').click();
   }
   await page.locator('#batch-again').waitFor();await page.locator('main [role=alert]').filter({hasText:'No se guardó la sesión'}).waitFor();
   await page.reload();await page.locator('#batch-form').waitFor();assert.deepEqual((await stored()).learning.curriculumBank,ns);
   assert.deepEqual((await exported()).learning.curriculumBank,ns);
  }
  for(const learning of [{},{curriculumBank:{}},{curriculumBank:{tasks:{}}}]){
   await restore(learning);await route('banco/adaptativo','#adaptive-start');
   assert.match(await page.locator('#adaptive-count').innerText(),/231 sin intentar. Sesión: 12 actividades/);
   assert.equal(await page.locator('#adaptive-start').isDisabled(),false);
  }
  const tasks={'skills-register-r1':wrongMode,'skills-register-l1':{...valid,correct:0,last:false}};
  await restore({curriculumBank:{tasks}});
  await route('banco/adaptativo','#adaptive-start');
  assert.match(await page.locator('#adaptive-count').innerText(),/1 para reforzar · 0 para repasar · 229 sin intentar/);
  await page.locator('#adaptive-mode').selectOption('retry');await page.locator('#adaptive-start').click();
  await page.locator('#batch-prompt').waitFor();assert.equal(await page.locator('#batch-prompt').textContent(),'¿Cómo se llama el viajero?');
  await choose('Leo');assert.deepEqual((await stored()).learning.curriculumBank.tasks['skills-register-r1'],wrongMode);
  const updated=(await stored()).learning.curriculumBank.tasks['skills-register-l1'];assert.equal(updated.attempts,2);assert.equal(updated.correct,1);assert.deepEqual(updated.foreign,valid.foreign);
  await page.locator('#batch-next').click();await page.locator('#batch-again').waitFor();
  await route('banco/itinerario','.thematic-academy');assert.ok(await page.getByText('Evidencia incompatible (no disponible)',{exact:false}).count()>=1);
  console.log('PASS R2.9 browser bank 6 incompatible containers, 3 absent/empty, mixed retry, direct feedback/session refusal, reload/export');
  for(const bad of [null,7,[]]){
   await restore({irregularVerbs:bad});
   await route('irregulares/repaso','main h1');await page.getByRole('heading',{name:'Repaso no disponible'}).waitFor();
   await verb();await page.locator('#verb-feedback [role=alert]').filter({hasText:'no se guardó el intento'}).waitFor();
   assert.deepEqual((await stored()).learning.irregularVerbs,bad);
   await page.reload();await page.locator('#verb-answer').waitFor();assert.deepEqual((await stored()).learning.irregularVerbs,bad);
   assert.deepEqual((await exported()).learning.irregularVerbs,bad);
  }
  await restore({});await verb();assert.equal((await stored()).learning.irregularVerbs.go.attempts,1);
  const historic={box:2,due:0,foreign:valid.foreign};await restore({irregularVerbs:{go:historic}});
  await verb();const card=(await stored()).learning.irregularVerbs.go;assert.equal(card.attempts,1);assert.equal(card.box,3);assert.deepEqual(card.foreign,historic.foreign);
  await page.reload();await page.locator('#verb-answer').waitFor();assert.deepEqual((await exported()).learning.irregularVerbs.go,card);
  console.log('PASS R2.9 browser irregular malformed maps preserved, direct feedback, review queue, absent/review-only, reload/export');
  const big={...valid,attempts:Number.MAX_SAFE_INTEGER,correct:Number.MAX_SAFE_INTEGER};
  const two={...valid,attempts:2,correct:1};
  const autoTasks={'deep-present-simple-g1':big,'deep-present-simple-g2':two};
  await restore({curriculumBank:{tasks:autoTasks}});
  await page.locator('#learning-summary-load').click();let summary=page.locator('#learning-summary-result');
  await summary.getByText('9007199254740993 intentos registrados.',{exact:false}).waitFor();
  assert.match(await summary.innerText(),/Precisión automática: No disponible \(límite numérico\)/);assert.match(await summary.innerText(),/Autoevaluación: Sin evidencia/);
  assert.deepEqual((await exported()).learning.curriculumBank.tasks,autoTasks);
  const mixed={...autoTasks,'deep-present-simple-p1':{...big,mode:'self'},'deep-past-simple-p1':{...two,mode:'self'}};
  await restore({curriculumBank:{tasks:mixed}});await page.locator('#learning-summary-load').click();summary=page.locator('#learning-summary-result');
  await summary.getByText('18014398509481986 intentos registrados.',{exact:false}).waitFor();
  assert.match(await summary.innerText(),/Autoevaluación: No disponible \(límite numérico\)/);
  assert.deepEqual((await exported()).learning.curriculumBank.tasks,mixed);
  await restore({});await page.waitForFunction(()=>document.querySelector('#save-alert').hidden);
  assert.deepEqual(errors,[]);
  console.log('PASS R2.9 browser exact large counts, automatic/self unavailable rates, immutable export and recovery');
 }finally{await context.close();}
}
