import {runR4Browser} from './r4-browser.mjs';
import {runR29Browser} from './r29-browser.mjs';
import {runR28E2E} from './r28-e2e.mjs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const root=process.env.EO_DIST?resolve(process.env.EO_DIST)+sep:fileURLToPath(new URL('../dist/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
 try{
  const path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname));
  if(path!==resolve(root)&&!path.startsWith(resolve(root)+sep)){res.writeHead(403);res.end();return;}
  const file=(await stat(path)).isDirectory()?resolve(path,'index.html'):path;
  const bytes=await readFile(file);res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':bytes.length});res.end(bytes);
 }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+'/';
let browser;
try{
 browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});
 const context=await browser.newContext({viewport:{width:1280,height:800}});
 await context.grantPermissions(['microphone'],{origin:base});
 const page=await context.newPage();const errors=[];
 page.on('pageerror',e=>{errors.push(e.message);console.error('PAGE ERROR:',e.stack||e.message);});
 page.on('console',m=>{if(m.type()==='error')console.error('BROWSER CONSOLE:',m.text());});
 page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(base)){errors.push(r.status()+' '+r.url());console.error('HTTP ERROR:',r.status(),r.url());}});
 await context.addInitScript(()=>{if(!localStorage.getItem('englishOdyssey.save.v1'))localStorage.setItem('englishOdyssey.save.v1',JSON.stringify({version:1,name:'Academy QA',locale:'gb',level:'A2',quest:0,pos:{x:.49,y:.86},completed:{'first-hello':100},review:{'first-hello@0':{due:0,box:1}},exam:{},learning:{foreign:{keep:1}}}));});
 const stored=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('englishOdyssey.save.v1')));
 async function route(hash,selector){
  console.log('ROUTE',hash);await page.goto(base+'index.html#'+hash);try{await page.locator(selector).first().waitFor({state:'visible',timeout:12000});}catch(e){console.error('ROUTE DIAGNOSTIC',JSON.stringify({url:page.url(),errors,body:(await page.locator('body').innerText()).slice(0,2000)}));throw e;}
 }
 await route('pilares','#pillar-results');
 await route('tiempo/future-perfect-continuous','#tense-practice');
 await page.getByRole('heading',{name:'Duración acumulada hasta un futuro'}).waitFor();
 await route('tense-labs/identifier/present-simple','#tense-lab-start');
 const old=await stored();
 await page.locator('#tense-lab-start').click();
 await page.locator('#answer label').filter({has:page.locator('input[value="Present Simple"]')}).click();
 await page.locator('#answer button[type=submit]').click();
 await page.locator('#feedback .good').waitFor();
 await page.locator('#advance').click();await page.locator('.results').waitFor();
 assert.equal((await stored()).learning.tenseLabs['identifier:present-simple'].last,100);
 await page.reload();await page.locator('#tense-lab-start').waitFor();
 assert.match(await page.locator('main').innerText(),/Última: 100 %/);
 await route('banco/extended-market-list/reading','#batch-form');
 await page.locator('#batch-form label').filter({has:page.locator('input[value="Stall 3"]')}).click();
 await page.locator('#batch-form button[type=submit]').click();
 await page.locator('#batch-feedback .good').waitFor();
 assert.equal((await stored()).learning.curriculumBank.tasks['extended-market-list-r1'].last,true);
 await route('banco/extended-news-framing/listening','#batch-form');
 assert.ok(!(await page.locator('main').innerText()).includes("I wouldn't describe the two articles"));
 await page.locator('#batch-form label').filter({has:page.locator('input[value="Growth and unused capacity can coexist"]')}).click();
 await page.locator('#batch-form button[type=submit]').click();
 await page.locator('#batch-feedback .good').waitFor();
 assert.equal((await stored()).learning.curriculumBank.tasks['extended-news-framing-l1'].last,true);
 await route('banco/itinerario','.thematic-academy');
 await page.getByRole('heading',{name:'Itinerario MCER recomendado',exact:true}).waitFor();
 assert.equal(await page.getByRole('heading',{name:'Evidencias representativas',exact:true}).count(),6);
 assert.equal(await page.getByRole('heading',{name:'Transferencia al mundo del juego',exact:true}).count(),6);
 assert.equal(await page.locator('a[href="#banco/checkpoint-B2"]').count(),1);
 await route('banco/adaptativo','#adaptive-start');
 assert.equal(await page.locator('#adaptive-level').inputValue(),'A2');
 await page.locator('#adaptive-level').selectOption('Pre-A1');
 await page.locator('#adaptive-skill').selectOption('reading');
 await page.locator('#adaptive-mode').selectOption('new');
 assert.match(await page.locator('#adaptive-count').innerText(),/Sesión: 12 actividades/);
 await page.locator('#adaptive-start').click();
 await page.locator('#batch-form').waitFor();
 await route('banco/checkpoint-Pre-A1','.thematic-academy');
 await page.getByText('Iniciar comprobación',{exact:true}).click();
 await page.locator('#batch-form').waitFor();
 assert.equal(await page.locator('#batch-form .hint').count(),0);
 await page.locator('#batch-form label').filter({has:page.locator('input[value="6"]')}).click();
 await page.locator('#batch-form button[type=submit]').click();
 await page.locator('#batch-feedback .good').waitFor();
 assert.equal((await stored()).learning.curriculumBank.tasks['checkpoint-Pre-A1-r1'].last,true);
 // Deliberately miss both reading items, then meet the other criteria.
 // Historical global threshold remains, but the diagnostic must flag reading.
 await route('banco/checkpoint-Pre-A1','#batch-form, .thematic-academy');
 await page.getByText('Iniciar comprobación',{exact:true}).click();
 await page.locator('#batch-form button[type=submit]:enabled').waitFor();
 for(const answer of ['9','Box A','Twelve','On the chair','am','boxes','door','an']){
  await page.locator('#batch-form input[type=radio]').filter({}).first().waitFor();
  await page.locator('#batch-form input[type=radio]').evaluateAll((els,answer)=>{const el=els.find(x=>x.value===answer);if(!el)throw Error('Missing option '+answer);el.click();},answer);
  await page.locator('#batch-form button[type=submit]').click();
  await page.locator('#batch-next').click();
 }
 await page.locator('#manual-text').fill('First name: Sara. Surname: Bell. Country: Spain. Room: 5.');
 await page.locator('#attempted').check();
 await page.locator('#batch-form button[type=submit]').click();
 for(const checkbox of await page.locator('#rubric-form input').all())await checkbox.check();
 await page.locator('#rubric-form button').click();await page.locator('#batch-next').click();
 await page.locator('#attempted').check();await page.locator('#batch-form button[type=submit]').click();
 for(const checkbox of await page.locator('#rubric-form input').all())await checkbox.check();
 await page.locator('#rubric-form button').click();await page.locator('#batch-next').click();
 await page.getByText('Umbral global alcanzado',{exact:true}).waitFor();
 await page.getByText('Reading: 0/2 · controladas · requiere refuerzo',{exact:true}).waitFor();
 assert.equal((await stored()).learning.curriculumBank.sessions['checkpoint-Pre-A1:all'].lastPassed,true);
 console.log('PASS checkpoint diagnostic exposes missing reception evidence despite global threshold');
 const savedCheckpoint=(await stored()).learning.curriculumBank.sessions['checkpoint-Pre-A1:all'];
 assert.deepEqual(savedCheckpoint.skillResults.reading,{total:2,met:0,manual:false});
 await route('banco/checkpoint-Pre-A1','.thematic-academy');
 await page.getByText('Reading: 0/2 · controladas · requiere refuerzo',{exact:true}).waitFor();
 await page.reload();
 await page.getByText('Reading: 0/2 · controladas · requiere refuerzo',{exact:true}).waitFor();
 await route('banco/itinerario','.thematic-academy');
 await page.getByText('Reading: 0/2 · controladas · requiere refuerzo',{exact:true}).waitFor();
 assert.equal((await stored()).learning.curriculumBank.sessions['checkpoint-Pre-A1:all'].lastPassed,true);
 assert.ok(!JSON.stringify(await stored()).includes('First name: Sara. Surname: Bell.'));
 await route('banco/production-daily-messages/writing','#manual-text');
 // Fourth task is the new A1 simulated exchange; complete earlier three with a declared attempt.
 for(let i=0;i<3;i++){
  await page.locator('#manual-text').fill('Example attempt.');
  await page.locator('#attempted').check();
  await page.locator('#batch-form button[type=submit]').click();
  await page.locator('#rubric-form button').click();
  await page.locator('#batch-next').click();
 }
 await page.getByText('Alex: Hi! Would you like to come to dinner on Friday?',{exact:true}).waitFor();
 assert.equal(await page.locator('#rubric-model').count(),0);
 await route('banco/dialogue-evidence-briefing/speaking','#speaking-recorder');
 await page.getByText(/First event: 80 registrations/).waitFor();
 console.log('PASS persisted checkpoint diagnosis after reload, private text, simulated chat and standalone briefing');

 await route('banco/pronunciation-short-long-i/speaking','#speaking-recorder');
 await page.locator('#speaking-recorder summary').click();
 await page.locator('#record-start').click();
 await page.locator('#record-status').filter({hasText:'Grabando'}).waitFor();
 await page.waitForTimeout(500);
 await page.locator('#record-stop').click();
 await page.locator('#record-playback').waitFor({state:'visible'});
 assert.match(await page.locator('#record-playback').getAttribute('src'),/^blob:/);
 await page.locator('#record-delete').click();
 assert.equal(await page.locator('#record-playback').getAttribute('src'),null);
 await page.locator('#record-start').click();
 await page.locator('#record-status').filter({hasText:'Grabando'}).waitFor();
 await route('banco/dialogue-gate-check/listening','#batch-form');
 assert.equal(await page.locator('#speaking-recorder').count(),0);
 assert.ok(!JSON.stringify(await stored()).includes('blob:'));

 await page.locator('#batch-form label').filter({has:page.locator('input[value="Good morning!"]')}).click();
 await page.locator('#batch-form button[type=submit]').click();
 await page.locator('#batch-feedback .good').waitFor();
 assert.equal((await stored()).learning.curriculumBank.tasks['dialogue-gate-check-l1'].last,true);
 await route('banco/deep-present-simple/grammar','#batch-form');
 await page.locator('#batch-form label').filter({has:page.locator('input[value="belongs"]')}).click();
 await page.locator('#batch-form button[type=submit]').click();
 await page.locator('#batch-feedback .good').waitFor();
 assert.equal((await stored()).learning.curriculumBank.tasks['deep-present-simple-g1'].last,true);
 await route('banco/skills-evidence-opinion/writing','#manual-text');
 await page.getByText(/Visitor numbers increased by 18%/).waitFor();
 await page.getByRole('region',{name:'Texto de referencia'}).waitFor();
 assert.equal(await page.locator('#rubric-model').count(),0,'Model must remain hidden before attempt');
 await route('banco/culture-train-options/writing','#manual-text');
 await page.getByText(/It will now leave from platform six/).waitFor();
 await route('banco/culture-train-options/listening','#batch-form');
 assert.ok(!(await page.locator('main').innerText()).includes('It will now leave from platform six'));
 await route('banco/capstone-citadel/all','#manual-text');
 await page.getByText(/Guild representative:/).waitFor();
 console.log('PASS source-based production: direct routes show source, listening does not reveal transcript');
 await route('banco/skills-name-badge/writing','#manual-text');
 await page.locator('#manual-text').fill('First name: Leo. Surname: Brown. Room: 4.');
 await page.locator('#attempted').check();
 await page.locator('#batch-form button[type=submit]').click();
 assert.equal(await page.evaluate(()=>document.activeElement?.id),'rubric-model','Reference model should receive focus before self-assessment');
 await page.getByText('Alternativas: Otras respuestas pueden ser válidas si cumplen los criterios de la rúbrica.',{exact:true}).waitFor();
 await page.keyboard.press('Tab');
 assert.equal(await page.evaluate(()=>document.activeElement?.type),'checkbox','Keyboard users can reach the first rubric criterion');
 for(const checkbox of await page.locator('#rubric-form input').all())await checkbox.check();
 await page.locator('#rubric-form button').click();
 await page.locator('#batch-feedback .good').waitFor();
 assert.equal(await page.evaluate(()=>document.activeElement?.closest('#batch-feedback')!==null&&document.activeElement?.tagName==='STRONG'),true,'Feedback is focused before Continue');
 await page.keyboard.press('Tab');
 assert.equal(await page.evaluate(()=>document.activeElement?.id),'batch-next');
 await page.keyboard.press('Enter');
 assert.match(await page.evaluate(()=>document.activeElement?.textContent||''),/Resultados/i,'Results heading should receive focus');
 console.log('PASS keyboard focus: reference model, rubric, feedback and results');
 assert.equal((await stored()).learning.curriculumBank.sessions['skills-name-badge:writing'].manualMet,1);
 assert.ok(!JSON.stringify(await stored()).includes('First name: Leo. Surname: Brown. Room: 4.'));
 await page.reload();await page.locator('#manual-text').waitFor();
 assert.equal((await stored()).learning.curriculumBank.tasks['skills-name-badge-p1'].mode,'self');
 assert.equal((await stored()).quest,old.quest);
 await route('diccionario','#search');
 await page.waitForFunction(()=>document.querySelector('#vocab-loading')?.textContent.includes('disponible'));
 await page.locator('#vocab-source').selectOption('bank');
 await page.locator('#search').fill('armario ropero');
 await page.locator('#entries h3').filter({hasText:'wardrobe'}).waitFor();
 await page.locator('#entries [data-vocab]').click();
 assert.ok((await stored()).learning.curriculumBank.words['lex-home-objects-01']);
 await route('banco/repaso','#batch-reveal');
 await page.locator('#batch-reveal').click();
 await page.getByText('wardrobe',{exact:true}).first().waitFor();
 await page.locator('#batch-easy').click();
 assert.equal((await stored()).learning.curriculumBank.words['lex-home-objects-01'].box,1);
 await route('banco/lex-home-objects/vocabulary','#batch-form');
 await page.locator('#batch-form label').filter({has:page.locator('input[value="wardrobe"]')}).click();
 await page.locator('#batch-form button[type=submit]').click();
 await page.locator('#batch-feedback .good').waitFor();
 assert.equal((await stored()).learning.curriculumBank.tasks['lex-home-objects-01-practice'].last,true);
 await route('diccionario','#search');
 await page.waitForFunction(()=>document.querySelector('#vocab-loading')?.textContent.includes('disponible'));
 await page.locator('#search').fill('alfabeto');
 await page.locator('#entries h3').filter({hasText:'alphabet'}).waitFor();
 const card=page.locator('#entries article').filter({has:page.locator('h3',{hasText:/^alphabet$/})});
 await card.locator('[data-vocab]').click();
 assert.ok((await stored()).learning.curriculumBatch01.words['eo-pre-a1-u01-l02-v02']);
 await route('expansion/misiones/lina','.thematic-academy');
 await page.getByRole('heading',{name:'Las runas del registro'}).waitFor();
 await route('expansion/eo-pre-a1-u01-l02/mision','#batch-form');
 await page.locator('#batch-form label').filter({has:page.locator('input[value="M"]')}).click();
 await page.locator('#batch-form button[type=submit]').click();await page.locator('#batch-next').click();
 await page.locator('#batch-answer').fill('N');
 await page.locator('#batch-form button[type=submit]').click();await page.locator('#batch-next').click();
 await page.locator('#attempted').check();await page.locator('#batch-form button[type=submit]').click();
 for(const checkbox of await page.locator('#rubric-form input[type=checkbox]').all())await checkbox.check();
 await page.locator('#rubric-form button[type=submit]').click();await page.locator('#batch-next').click();
 await page.getByText('Insignia conseguida: Runas del alfabeto').waitFor();
 assert.equal((await stored()).learning.curriculumBatch01.sessions['village-side-eo-pre-a1-u01-l02'].passed,true);
 assert.equal((await stored()).quest,old.quest);
 await route('aventura','#field');
 await page.getByText('1 / 6 insignias de aprendizaje').waitFor();
 await page.reload();await page.getByText('1 / 6 insignias de aprendizaje').waitFor();
 await page.locator('a[href="#expansion/misiones"]').click();
 await page.getByText('Insignia conseguida: Runas del alfabeto').waitFor();
 await route('everyday/cafe/reading','#everyday-start');
 await page.locator('#everyday-start').click();
 for(const answer of ['£4','At 11 a.m.']){
  await page.locator('#answer input[type=radio]').filter({}).first().waitFor();
  await page.locator('#answer input[type=radio]').evaluateAll((els,answer)=>{const el=els.find(x=>x.value===answer);if(!el)throw Error('Missing option '+answer);el.click();},answer);
  await page.locator('#answer button[type=submit]').click();await page.locator('#feedback .good').waitFor();await page.locator('#advance').click();
 }
 await page.locator('.results').waitFor();
 assert.equal((await stored()).learning.everyday.sessions['cafe:reading'].last,100);
 await route('everyday/cafe/write-production','#everyday-text');
 await page.locator('#everyday-text').fill('I would like tea and toast, no milk. How much is it?');
 await page.locator('#everyday-attempt button').click();
 await page.locator('#everyday-score').waitFor();
 for(const box of await page.locator('#everyday-score input[type=checkbox]').all())await box.check();
 await page.locator('#everyday-score button').click();
 await page.locator('#everyday-rubric .good').waitFor();
 const after=await stored();assert.equal(after.learning.everyday.rubrics['ev-cafe-writing-production'].points,3);
 assert.equal(after.learning.everyday.rubrics['ev-cafe-writing-production'].mode,'self');
 assert.equal(after.quest,old.quest);assert.deepEqual(after.completed,old.completed);assert.deepEqual(after.review,old.review);assert.deepEqual(after.learning.foreign,old.learning.foreign);
 assert.ok(!JSON.stringify(after).includes('I would like tea and toast'));
 await page.reload();await page.locator('#everyday-attempt').waitFor();assert.equal((await stored()).learning.everyday.rubrics['ev-cafe-writing-production'].points,3);
 console.log('PASS actual Chromium: tense lab, reading, writing rubric, reload, legacy data and private text');
 for(const [width,height] of [[320,640],[390,844],[768,1024],[1280,800]]){
  await page.setViewportSize({width,height});
  for(const [hash,selector] of [['academia/path','.thematic-academy'],['tiempo/past-simple','#tense-practice'],['tense-labs/machine/past-simple','#tense-lab-start'],['everyday/cafe','.thematic-academy'],['everyday/reading','.lab-grid'],['everyday/cafe/write-production','#everyday-text'],['expansion/vocabulario','#batch-search'],['irregulares','#verb-results'],['banco/level-B2','.lab-grid'],['banco/itinerario','.thematic-academy'],['banco/skills-name-badge','.thematic-academy'],['aventura','#field']]){
   await route(hash,selector);
   const fit=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
   assert.ok(fit.scroll<=fit.width+1,hash+' at '+width+'px: '+JSON.stringify(fit));
  }
  console.log('PASS responsive routes at '+width+' × '+height);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS no page errors or failed same-origin resources in smoke routes');
 // Independent audit context: no cached assets or progress fixtures.
 const audit=await browser.newContext({viewport:{width:320,height:640},reducedMotion:'reduce'});
 const auditPage=await audit.newPage();
 await auditPage.goto(base+'index.html#inicio');
 await auditPage.locator('.hero').waitFor();
 const initial=await auditPage.evaluate(()=>({navigation:performance.getEntriesByType('navigation').map(e=>({domContentLoadedMs:Math.round(e.domContentLoadedEventEnd),loadMs:Math.round(e.loadEventEnd)}))[0],resources:performance.getEntriesByType('resource').length,decodedBytes:performance.getEntriesByType('resource').reduce((n,e)=>n+e.decodedBodySize,0),audioRequests:performance.getEntriesByType('resource').filter(e=>e.name.endsWith('.mp3')).length,bankRequests:performance.getEntriesByType('resource').filter(e=>e.name.includes('/academy/bank-model.mjs')||e.name.endsWith('/academy/bank.js')).length}));
 console.log('PERFORMANCE SAMPLE '+JSON.stringify(initial));
 assert.equal(initial.audioRequests,0,'No eager MP3 downloads on home');
 assert.equal(initial.bankRequests,0,'Practice bank must be lazy loaded');
 const axePath=fileURLToPath(new URL('../node_modules/axe-core/axe.min.js',import.meta.url));
 const audits=[];
 for(const [hash,selector] of [['inicio','.hero'],['academia/path','.thematic-academy'],['banco/itinerario','.thematic-academy'],['banco/skills-register/reading','#batch-form'],['banco/skills-name-badge/writing','#manual-text'],['progreso','#offline-prepare']]){
  await auditPage.goto(base+'index.html#'+hash);await auditPage.locator(selector).first().waitFor();
  if(!await auditPage.evaluate(()=>!!window.axe))await auditPage.addScriptTag({path:axePath});
  const result=await auditPage.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,count:v.nodes.length,examples:v.nodes.slice(0,3).map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>({id:v.id,count:v.nodes.length})),passes:r.passes.length};});
  audits.push({hash,...result});
 }
 console.log('ACCESSIBILITY AUDIT '+JSON.stringify(audits));
 assert.deepEqual(audits.flatMap(a=>a.violations.map(v=>({route:a.hash,id:v.id,count:v.count}))),[],'No automated WCAG violations on these six sampled routes');
 // Trigger a delayed library load and immediately navigate away: no stale view may replace the latest route.
 const race=await browser.newContext();const racePage=await race.newPage();
 await racePage.route('**/academy/bank.js',async route=>{await new Promise(r=>setTimeout(r,250));await route.continue();});
 await racePage.goto(base+'index.html#inicio');await racePage.locator('.hero').waitFor();
 await racePage.evaluate(()=>{location.hash='banco/itinerario';});
 await racePage.getByText('Cargando contenido…',{exact:true}).waitFor();
 await racePage.evaluate(()=>{location.hash='inicio';});await racePage.locator('.hero').waitFor();
 await racePage.waitForTimeout(500);assert.equal(await racePage.locator('.hero').count(),1);
 await race.close();
 await audit.close();
 // Real two-tab conflict: warning must remain visible after the transient toast.
 const conflict=await browser.newContext(),firstTab=await conflict.newPage(),secondTab=await conflict.newPage();
 await firstTab.goto(base+'index.html#inicio');await firstTab.locator('.hero').waitFor();
 await firstTab.locator('#profile').click();await firstTab.locator('#nick').fill('Primera pestaña');await firstTab.locator('#profile-form button[type=submit]').click();
 await secondTab.goto(base+'index.html#inicio');await secondTab.locator('#profile').click();
 await secondTab.locator('#nick').fill('Segunda pestaña');await secondTab.locator('#profile-form button[type=submit]').click();
 await firstTab.locator('#save-alert').filter({hasText:'otra pestaña'}).waitFor();
 await firstTab.locator('#profile').click();await firstTab.locator('#nick').fill('Avance local');await firstTab.locator('#profile-form button[type=submit]').click();
 await firstTab.locator('#save-alert').filter({hasText:'otra pestaña'}).waitFor();
 assert.equal(await firstTab.evaluate(()=>JSON.parse(localStorage.getItem('englishOdyssey.save.v1')).name),'Segunda pestaña');
 await firstTab.locator('#save-alert a').click();await firstTab.locator('#export').waitFor();
 const localDownload=firstTab.waitForEvent('download');await firstTab.locator('#export').click();
 const localFile=await localDownload;assert.equal(JSON.parse(await readFile(await localFile.path(),'utf8')).name,'Avance local');
 await conflict.close();
 console.log('PASS real multi-tab conflict: persistent warning, newest save preserved, unsaved memory exported');
 await page.setViewportSize({width:320,height:640});
 await route('inicio','.hero');
 await page.keyboard.press('Tab'); // focus may already be on main after hash navigation
 await page.locator('.skip').focus();await page.keyboard.press('Enter');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'content');
 await page.locator('#hamb').focus();await page.keyboard.press('Enter');
 assert.equal(await page.locator('#hamb').getAttribute('aria-expanded'),'true');
 assert.equal(await page.evaluate(()=>document.activeElement.closest('nav')?.id),'main-nav');
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('#hamb').getAttribute('aria-expanded'),'false');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'hamb');
 await page.emulateMedia({reducedMotion:'reduce'});
 await route('aventura','#field');
 await page.locator('.location-list [data-place="lina"]').click();
 await page.locator('#modal[open]').waitFor();
 await page.keyboard.press('Escape');
 assert.equal(await page.locator('#modal[open]').count(),0);
 await page.emulateMedia({reducedMotion:'no-preference'});
 await route('progreso','#offline-prepare');
 assert.equal(await page.evaluate(async()=>!!(await navigator.serviceWorker.getRegistration())),false,'No automatic offline installation');
 await page.locator('#offline-prepare').click();
 await page.locator('#offline-status').filter({hasText:'Paquete offline preparado:'}).waitFor({timeout:90000});
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const beforeOffline=await stored();
 const cacheCheck=await page.evaluate(async()=>{
  const keys=(await caches.keys()).filter(k=>k.startsWith('english-odyssey-offline:'));
  const r=await (await caches.open(keys[0])).match(new URL('index.html',location.href));
  return {keys,entry:!!r,controller:navigator.serviceWorker.controller?.scriptURL};
 });
 console.log('OFFLINE PREPARATION '+JSON.stringify(cacheCheck));
 assert.ok(cacheCheck.entry&&cacheCheck.controller);
 await context.setOffline(true);
 const cachedShell=await page.evaluate(async()=>{try{const r=await fetch('./index.html');return {ok:r.ok,status:r.status};}catch(e){return {ok:false,error:String(e)};}});
 assert.ok(cachedShell.ok,JSON.stringify(cachedShell));
 await page.reload();await page.locator('#offline-status').filter({hasText:'Paquete offline preparado:'}).waitFor();
 await route('banco/skills-register/reading','#batch-form');
 await page.locator('#batch-form input[type=radio][value="Nia\'s"]').evaluate(el=>el.click());
 await page.locator('#batch-form button[type=submit]').click();
 await page.locator('#batch-feedback .good').waitFor();
 assert.equal((await stored()).learning.curriculumBank.tasks['skills-register-r1'].last,true);
 await route('expansion/eo-pre-a1-u01-l02/practica','#batch-form');
 const offlineMedia=await page.evaluate(async()=>{
  const base='curriculum/expansion/batch-01/audio/';
  const r=await fetch(base+'alphabet/a-normal.mp3',{headers:{Range:'bytes=0-31'}});
  return {status:r.status,length:(await r.arrayBuffer()).byteLength,range:r.headers.get('Content-Range')};
 });
 assert.equal(offlineMedia.status,206);assert.equal(offlineMedia.length,32);assert.match(offlineMedia.range,/^bytes 0-31\//);
 await route('aventura','#field');
 assert.equal((await stored()).name,beforeOffline.name);
 await route('progreso','#offline-prepare');
 const downloadPromise=page.waitForEvent('download');await page.locator('#export').click();const downloaded=await downloadPromise;
 assert.equal(downloaded.suggestedFilename(),'english-odyssey-partida.json');
 const exported=JSON.parse(await readFile(await downloaded.path(),'utf8'));
 assert.equal(exported.learning.curriculumBank.tasks['skills-register-r1'].last,true);
 await page.locator('#import-file').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{')});
 await page.locator('#import-note').filter({hasText:'JSON válida'}).waitFor();
 assert.equal((await stored()).name,exported.name);
 await page.locator('#import-file').setInputFiles({name:'roundtrip.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...exported,name:'Restored offline'}))});
 await page.locator('#confirm-load').click();await page.locator('#offline-prepare').waitFor();
 assert.equal((await stored()).name,'Restored offline');
 assert.equal((await stored()).learning.curriculumBank.tasks['skills-register-r1'].last,true);
 await context.setOffline(false);
 const removed=await page.evaluate(async()=>{const key=(await caches.keys()).find(k=>k.startsWith('english-odyssey-offline:'));return (await caches.open(key)).delete(new URL('art/book.webp',location.href));});
 assert.equal(removed,true);
 await page.locator('#offline-prepare').click();
 await page.locator('#offline-status').filter({hasText:'Paquete offline preparado:'}).waitFor();
 console.log('PASS offline export/import roundtrip, invalid JSON preservation and missing resource repair');
 console.log('PASS mobile keyboard menu, reduced motion travel, opt-in offline reload, curriculum, audio range, game and local save/export');
 await context.close();
 // R2: isolated real UI submission from all eight frozen activity families.
 const r2=await browser.newContext({viewport:{width:320,height:640}}),r2Page=await r2.newPage(),r2Errors=[];
 r2Page.on('pageerror',e=>r2Errors.push(e.message));
 await r2.addInitScript(()=>{if(!localStorage.getItem('englishOdyssey.save.v1'))localStorage.setItem('englishOdyssey.save.v1',JSON.stringify({version:1,name:'R2 QA',level:'A1',locale:'gb',quest:0,completed:{'first-hello':100},learning:{foreign:{keep:1}}}));});
 const cases=[
  ['legacy','leccion/first-hello','#begin','Good morning!','inventory-legacy-first-hello-0'],
  ['batch01','expansion/eo-pre-a1-u01-l02/practica',null,'g','eo-pre-a1-u01-l02-a01'],
  ['grammar','gramatica/alphabet-phonics','#grammar-practice','El acento principal','alphabet-phonics-g1'],
  ['tenses','tiempo/present-simple','#tense-practice','works','present-simple-practice-1'],
  ['tenseLabs','tense-labs/identifier/present-simple','#tense-lab-start','Present Simple','tl-identifier-001'],
  ['everyday','everyday/cafe/reading','#everyday-start','£4','ev-cafe-read-1'],
  ['bank','banco/deep-present-simple/grammar',null,'belongs','deep-present-simple-g1'],
  ['sideQuests','expansion/eo-pre-a1-u01-l02/mision',null,'M','village-side-eo-pre-a1-u01-l02-1']
 ];
 for(const [source,hash,start,answer,id] of cases){
  await r2Page.goto(base+'index.html#'+hash);
  if(start)await r2Page.locator(start).click();
  const form=start?'#answer':'#batch-form';
  await r2Page.locator(form+' input[type=radio]').first().waitFor();
  await r2Page.locator(form+' input[type=radio]').evaluateAll((els,answer)=>{const el=els.find(x=>x.value===answer);if(!el)throw Error('Missing option '+answer);el.click();},answer);
  await r2Page.locator(form+' button[type=submit]').click();
  await r2Page.locator((start?'#feedback':'#batch-feedback')+' .good').waitFor();
  const result=await r2Page.evaluate(async id=>{const {loadActivityRegistry}=await import('./learning/activity-registry.mjs');const {readActivityRecord}=await import('./learning/learning-records.mjs');const {state}=await import('./store.js');const entry=(await loadActivityRegistry()).get(id);return {source:entry.source,record:readActivityRecord(state,entry)};},id);
  assert.equal(result.source,source);assert.equal(result.record.attempts,1);assert.equal(result.record.last,true);
  console.log('PASS R2 actual runtime '+source+' '+id);
 }
 await r2Page.goto(base+'index.html#progreso');await r2Page.locator('#learning-summary-load').click();
 await r2Page.locator('#learning-summary-result b').filter({hasText:'8 / 2400'}).waitFor();
 assert.equal(await r2Page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await r2Page.locator('#offline-prepare').click();
 await r2Page.locator('#offline-status').filter({hasText:'Paquete offline preparado:'}).waitFor({timeout:90000});
 await r2Page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await r2.setOffline(true);await r2Page.reload();await r2Page.locator('#learning-summary-load').click();
 await r2Page.locator('#learning-summary-result b').filter({hasText:'8 / 2400'}).waitFor();
 const persisted=await r2Page.evaluate(()=>JSON.parse(localStorage.getItem('englishOdyssey.save.v1')));
 assert.equal(persisted.version,1);assert.deepEqual(persisted.learning.foreign,{keep:1});assert.equal(persisted.completed['first-hello'],100);
 assert.deepEqual(r2Errors,[]);
 await r2.close();console.log('PASS R2 all eight runtime adapters, canonical item records, mobile analytics, offline reload and v1 historical fields');
 await runR28E2E(browser,base);
 await runR29Browser(browser,base);
 await runR4Browser(browser,base);
 // Existing disposable browser regression fixture; same app, isolated save keys.
 const legacy=await browser.newPage({viewport:{width:1440,height:960}});
 await legacy.goto(base+'qa-browser.html');
 await legacy.locator('#run:not([disabled])').waitFor({timeout:30000});
 await legacy.locator('#run').click();
 await legacy.locator('#summary[data-done=true]').waitFor({timeout:240000});
 const summary=await legacy.locator('#summary').innerText();
 console.log(summary);
 const failures=await legacy.locator('#results li[data-result=FALLO]').allTextContents();
 if(failures.length)console.error(failures.join('\n'));
 assert.equal(await legacy.locator('body').getAttribute('data-result'),'OK',summary+' '+failures.join('; '));
 console.log('PASS existing isolated JRPG/browser regression fixture');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
