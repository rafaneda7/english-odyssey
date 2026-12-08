import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';
const root=fileURLToPath(new URL('../dist/',import.meta.url));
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
 browser=await chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required']});
 const context=await browser.newContext({viewport:{width:1280,height:800}});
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
 await route('banco/adaptativo','#adaptive-start');
 await page.locator('#adaptive-level').selectOption('Pre-A1');
 await page.locator('#adaptive-skill').selectOption('reading');
 await page.locator('#adaptive-mode').selectOption('new');
 assert.match(await page.locator('#adaptive-count').innerText(),/Sesión: 12 actividades/);
 await page.locator('#adaptive-start').click();
 await page.locator('#batch-form').waitFor();
 await route('banco/deep-present-simple/grammar','#batch-form');
 await page.locator('#batch-form label').filter({has:page.locator('input[value="belongs"]')}).click();
 await page.locator('#batch-form button[type=submit]').click();
 await page.locator('#batch-feedback .good').waitFor();
 assert.equal((await stored()).learning.curriculumBank.tasks['deep-present-simple-g1'].last,true);
 await route('banco/skills-name-badge/writing','#manual-text');
 await page.locator('#manual-text').fill('First name: Leo. Surname: Brown. Room: 4.');
 await page.locator('#attempted').check();
 await page.locator('#batch-form button[type=submit]').click();
 for(const checkbox of await page.locator('#rubric-form input').all())await checkbox.check();
 await page.locator('#rubric-form button').click();
 await page.locator('#batch-feedback .good').waitFor();
 await page.locator('#batch-next').click();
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
  for(const [hash,selector] of [['academia/path','.thematic-academy'],['tiempo/past-simple','#tense-practice'],['tense-labs/machine/past-simple','#tense-lab-start'],['everyday/cafe','.thematic-academy'],['everyday/reading','.lab-grid'],['everyday/cafe/write-production','#everyday-text'],['expansion/vocabulario','#batch-search'],['irregulares','#verb-results'],['banco/level-B2','.lab-grid'],['banco/skills-name-badge','.thematic-academy'],['aventura','#field']]){
   await route(hash,selector);
   const fit=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
   assert.ok(fit.scroll<=fit.width+1,hash+' at '+width+'px: '+JSON.stringify(fit));
  }
  console.log('PASS responsive routes at '+width+' × '+height);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS no page errors or failed same-origin resources in smoke routes');
 await context.close();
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
