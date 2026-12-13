import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {runInNewContext} from 'node:vm';
import {chromium} from 'playwright';
const root=process.env.EO_DIST?resolve(process.env.EO_DIST)+sep:fileURLToPath(new URL('../dist/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.svg':'image/svg+xml'};
const manifest={self:{}};
runInNewContext(await readFile(resolve(root,'offline-assets.js'),'utf8'),manifest);
const {EO_OFFLINE_VERSION:version,EO_OFFLINE_ASSETS:assets,EO_OFFLINE_HASHES:hashes}=manifest.self;
let revision=1,failedPath='',corruptPath='',repairPath='',repairRequests=0;
const marker='<!-- QA version two -->';
const html=await readFile(resolve(root,'index.html'),'utf8');
const updatedHtml=html+marker;
const hash=x=>createHash('sha256').update(x).digest('hex');
const revisedHashes=Array.from(hashes??[]);revisedHashes[assets.indexOf('index.html')]=hash(updatedHtml);
const syntheticVersion=version+'-qa-v2';
const prefix='/qa/english-odyssey/';
const server=createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://127.0.0.1').pathname;
  if(!pathname.startsWith(prefix)){res.writeHead(404);res.end();return;}
  const path=resolve(root,decodeURIComponent(pathname.slice(prefix.length)));
  if(path!==resolve(root)&&!path.startsWith(resolve(root)+sep)){res.writeHead(403);res.end();return;}
  const file=(await stat(path)).isDirectory()?resolve(path,'index.html'):path;
  const relative=file.slice(root.length);
  if(relative===repairPath){repairRequests++;await new Promise(r=>setTimeout(r,150));}
  if(relative===failedPath){res.writeHead(503);res.end('QA interrupted download');return;}
  let bytes=await readFile(file);
  if(revision===2&&relative==='offline-assets.js')bytes=Buffer.from('self.EO_OFFLINE_VERSION='+JSON.stringify(syntheticVersion)+';self.EO_OFFLINE_ASSETS='+JSON.stringify(assets)+';self.EO_OFFLINE_HASHES='+JSON.stringify(revisedHashes)+';');
  if(revision===2&&relative==='index.html')bytes=Buffer.from(updatedHtml);
  if(relative===corruptPath)bytes=Buffer.concat([bytes,Buffer.from('QA unexpected asset bytes')]);
  res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream','Content-Length':bytes.length,'Cache-Control':'no-store'});res.end(bytes);
 }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port+prefix;
const axePath=fileURLToPath(new URL('../node_modules/axe-core/axe.min.js',import.meta.url));
const routes=[
 ['inicio','.hero'],['academia','.thematic-academy'],['academia/path','.thematic-academy'],['academia/Pre-A1','.lesson-list'],
 ['fundamentos','.thematic-academy'],['gramatica','.thematic-academy'],['tiempos','.thematic-academy'],['tiempo/past-simple','#tense-practice'],
 ['practica','.thematic-academy'],['evaluaciones','.thematic-academy'],['pilares','#pillar-results'],['conjugador','#conjugation-form'],
 ['tense-labs','.thematic-academy'],['irregulares','#verb-results'],['everyday','.thematic-academy'],['expansion','.thematic-academy'],
 ['expansion/vocabulario','#batch-search'],['banco','.lab-grid'],['banco/itinerario','.thematic-academy'],['banco/adaptativo','#adaptive-start'],
 ['banco/skills-register/reading','#batch-form'],['banco/skills-name-badge/writing','#manual-text'],
 ['banco/dialogue-gate-check/listening','#batch-form'],['banco/pronunciation-short-long-i/speaking','#speaking-recorder'],
 ['banco/checkpoint-Pre-A1','.thematic-academy'],['leccion/first-hello','.lesson-panel'],['prueba/Pre-A1','#answer'],
 ['escucha','#answer'],['taller/gramatica/Pre-A1','#answer'],['taller/escritura/Pre-A1','#reading-form'],
 ['taller/arena/Pre-A1','#answer'],['taller/oral/Pre-A1','#record'],['repaso','.page-wrap'],
 ['diccionario','#search'],['atlas','.region-cards'],['expedicion/A1','.expedition'],['aventura','#field'],['progreso','#offline-prepare']
];
const key='englishOdyssey.save.v1';
const seed={version:1,name:'Phase 04 QA',locale:'gb',level:'Pre-A1',quest:4,completed:{'first-hello':100},review:{'first-hello@0':{box:1,due:0}},learning:{foreign:{keep:42}}};
let browser;
try{
 browser=await chromium.launch({headless:true});
 const ctx=await browser.newContext({viewport:{width:320,height:640},reducedMotion:'reduce'});
 await ctx.addInitScript(({key,seed})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(seed));},{key,seed});
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 let serial=0;
 async function visit(route,selector){
  await page.goto(base+'index.html?audit='+serial+++'#'+route);
  await page.locator(selector).first().waitFor({timeout:15000});
  await page.waitForFunction(()=>!document.querySelector('main')?.textContent.includes('Cargando contenido…')&&!document.querySelector('main')?.textContent.includes('Abriendo el currículo…'));
  assert.ok(!(await page.locator('main').innerText()).includes('Recurso no disponible'),route);
 }
 async function scan(route){
  if(!await page.evaluate(()=>!!window.axe))await page.addScriptTag({path:axePath});
  const result=await page.evaluate(async()=>{
   const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
   const solidPairs=[];
   function rgb(s){const m=/^rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)$/.exec(s);return m?m.slice(1).map(Number):null;}
   function luminance(c){return c.map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;}).reduce((n,x,i)=>n+x*[.2126,.7152,.0722][i],0);}
   // Independently measure color pairs with a solid background in the rendered ancestry.
   // Do not infer contrast through imagery, semi-transparency or visual overlays.
   const selectors=['.row-number','#verb-results .example > div:first-child','#verb-results .example small','textarea','.atlas-banner > span b','.atlas-banner > span small','.chapter > span','#modal p','#modal small','#modal .npc-tag'];
   function pair(el){
    const fg=rgb(getComputedStyle(el).color);
    if(!fg)return null;
    let bg=null;
    for(let n=el;n;n=n.parentElement){
     const s=getComputedStyle(n);
     if(s.opacity!=='1')return null;
     if(!bg){
      if(s.backgroundImage!=='none')return null;
      bg=rgb(s.backgroundColor);
      if(!bg&&s.backgroundColor!=='rgba(0, 0, 0, 0)'&&s.backgroundColor!=='transparent')return null;
     }
    }
    if(!bg)return null;
    const a=luminance(fg),b=luminance(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
   }
   for(const selector of selectors){
    const pairs=[...document.querySelectorAll(selector)].filter(el=>el.getClientRects().length).map(pair);
    if(pairs.length)solidPairs.push({selector,count:pairs.length,unresolved:pairs.filter(x=>x===null).length,min:Math.min(...pairs.filter(x=>x!==null))});
   }
   const contrastReview={measured:0,unresolved:[],min:null};
   for(const n of r.incomplete.filter(x=>x.id==='color-contrast').flatMap(x=>x.nodes)){
    let el=null;try{if(n.target.length===1&&typeof n.target[0]==='string')el=document.querySelector(n.target[0]);}catch{}
    const ratio=el&&selectors.some(s=>el.matches(s))?pair(el):null;
    if(ratio===null)contrastReview.unresolved.push(n.target);
    else{contrastReview.measured++;contrastReview.min=Math.min(contrastReview.min??Infinity,ratio);}
   }
   return {violations:r.violations.map(v=>({id:v.id,count:v.nodes.length,examples:v.nodes.slice(0,5).map(n=>({target:n.target,summary:n.failureSummary}))})),incomplete:r.incomplete.map(v=>({id:v.id,count:v.nodes.length,targets:v.nodes.map(n=>n.target)})),solidPairs,contrastReview,passes:r.passes.length};
  });
  console.log('PHASE04 AXE '+JSON.stringify({route,...result}));
  for(const p of result.solidPairs){assert.equal(p.unresolved,0,route+' '+p.selector);assert.ok(p.min>=4.5,route+' '+JSON.stringify(p));}
  if(result.contrastReview.measured)assert.ok(result.contrastReview.min>=4.5,route+' unresolved contrast ratio');
  return {route,...result};
 }
 const audits=[];
 for(const [route,selector] of routes){
  await visit(route,selector);
  const fit=await page.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth}));
  assert.ok(fit.scroll<=fit.w+1,route+' at 320px '+JSON.stringify(fit));
  audits.push(await scan(route));
 }
 await visit('inicio','.hero');
 await page.locator('#profile').focus();await page.keyboard.press('Enter');
 assert.equal(await page.locator('#modal').getAttribute('aria-labelledby'),'dialog-title');
 for(let i=0;i<8;i++){
  await page.keyboard.press('Tab');
  const focus=await page.evaluate(()=>({inside:document.querySelector('#modal').contains(document.activeElement),body:document.activeElement===document.body}));
  // Native modal may cycle through browser chrome (body active); never an underlying page control.
  assert.ok(focus.inside||focus.body,JSON.stringify(focus));
  if(focus.body){await page.keyboard.press('Tab');assert.ok(await page.evaluate(()=>document.querySelector('#modal').contains(document.activeElement)));}
 }
 await page.keyboard.press('Escape');
 assert.equal(await page.evaluate(()=>document.activeElement.id),'profile');
 await page.keyboard.press('Enter');audits.push(await scan('profile-dialog'));
 await page.locator('#nick').fill('Phase 04 QA');await page.locator('#profile-form button[type=submit]').click();
 assert.equal(await page.evaluate(()=>document.activeElement.id),'profile');
 await visit('aventura','#field');await page.locator('.location-list [data-place="lina"]').click();await page.locator('#modal[open]').waitFor();
 audits.push(await scan('game-dialog'));
 await page.keyboard.press('Escape');
 console.log('PASS dialog keyboard trap, Escape, profile focus after save and game dialog');
 const dimensions=[[640,400,'200%-equivalent reflow'],[320,256,'400%-equivalent reflow'],[844,390,'landscape'],[320,640,'small mobile']];
 for(const [width,height,label] of dimensions){
  await page.setViewportSize({width,height});
  for(const [route,selector] of [['inicio','.hero'],['academia/path','.thematic-academy'],['banco/itinerario','.thematic-academy'],['banco/skills-register/reading','#batch-form'],['progreso','#offline-prepare'],['aventura','#field']]){
   await visit(route,selector);const fit=await page.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth}));assert.ok(fit.scroll<=fit.w+1,route+' '+label+' '+JSON.stringify(fit));
  }
  await visit('inicio','.hero');await page.locator('#profile').click();const rect=await page.locator('#modal').boundingBox();assert.ok(rect.y>=-1&&rect.y+rect.height<=height+1,label+' dialog');
  await page.keyboard.press('Escape');
  console.log('PASS reflow '+label+' '+width+'x'+height+' (viewport equivalence, not physical browser zoom)');
 }
 await page.emulateMedia({forcedColors:'active'});await visit('inicio','.hero');await page.locator('#profile').focus();assert.ok(await page.locator('#profile').evaluate(e=>getComputedStyle(e).outlineStyle!=='none'));
 await page.emulateMedia({forcedColors:'none'});
 assert.deepEqual(errors,[]);
 await ctx.close();
 console.log('PHASE04 AXE SUMMARY '+JSON.stringify({routes:audits.length,violations:audits.reduce((n,a)=>n+a.violations.reduce((m,v)=>m+v.count,0),0),incomplete:audits.reduce((n,a)=>n+a.incomplete.reduce((m,v)=>m+v.count,0),0),contrastMeasured:audits.reduce((n,a)=>n+a.contrastReview.measured,0),contrastUnresolved:audits.flatMap(a=>a.contrastReview.unresolved.map(target=>({route:a.route,target}))),findings:audits.filter(a=>a.violations.length).map(a=>({route:a.route,violations:a.violations.map(v=>({id:v.id,count:v.count}))}))}));
 // Cold load under explicit CDP network throttling, no service worker.
 const slow=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'}),slowPage=await slow.newPage();
 const cdp=await slow.newCDPSession(slowPage);
 await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular3g'});
 await slowPage.goto(base+'index.html#inicio',{timeout:120000});
 await slowPage.locator('.hero').waitFor();
 const sample=await slowPage.evaluate(()=>({dcl:Math.round(performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd),load:Math.round(performance.getEntriesByType('navigation')[0].loadEventEnd),resources:performance.getEntriesByType('resource').length,decodedBytes:performance.getEntriesByType('resource').reduce((n,e)=>n+e.decodedBodySize,0),audioRequests:performance.getEntriesByType('resource').filter(e=>e.name.endsWith('.mp3')).length,bankRequests:performance.getEntriesByType('resource').filter(e=>e.name.endsWith('/academy/bank-model.mjs')).length}));
 assert.equal(sample.audioRequests,0);assert.equal(sample.bankRequests,0);
 console.log('PHASE04 SLOW NETWORK '+JSON.stringify({latencyMs:150,downloadBps:200000,uploadBps:93750,...sample}));
 await slow.close();
 // Initial installation interruption and complete cache loss, separate context.
 const interrupted=await browser.newContext();const interruptedPage=await interrupted.newPage();
 await interruptedPage.goto(base+'index.html#progreso');await interruptedPage.locator('#offline-prepare').waitFor();
 failedPath='art/book.webp';await interruptedPage.locator('#offline-prepare').click();
 await interruptedPage.locator('#offline-prepare:enabled').waitFor({timeout:90000});
 assert.ok(!(await interruptedPage.locator('#offline-status').innerText()).includes('Paquete offline preparado:'));
 await interruptedPage.waitForFunction(async()=>!(await caches.keys()).some(k=>k.startsWith('english-odyssey-offline:')));
 failedPath='';await interruptedPage.locator('#offline-prepare').click();
 await interruptedPage.getByText('Paquete offline preparado:',{exact:false}).waitFor({timeout:90000});
 await interruptedPage.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await interruptedPage.evaluate(async()=>{for(const k of await caches.keys())if(k.startsWith('english-odyssey-offline:'))await caches.delete(k);});
 await interruptedPage.locator('#offline-prepare').click();
 await interruptedPage.getByText('Paquete offline preparado:',{exact:false}).waitFor({timeout:90000});
 await interrupted.setOffline(true);await interruptedPage.reload();await interruptedPage.locator('#offline-prepare').waitFor();
 await interrupted.setOffline(false);await interrupted.close();
 console.log('PASS initial download interruption, clean retry and full cache loss recovery on subpath');
 // Actual storage write failure in a real browser, injected without modifying live user storage.
 const denied=await browser.newContext();await denied.addInitScript(()=>{
  const write=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='englishOdyssey.save.v1')throw new DOMException('QA quota','QuotaExceededError');return write.call(this,k,v);};
 });
 const deniedPage=await denied.newPage();await deniedPage.goto(base+'index.html#inicio');await deniedPage.locator('#profile').click();
 await deniedPage.locator('#nick').fill('Unsaved QA');await deniedPage.locator('#profile-form button[type=submit]').click();
 await deniedPage.locator('#save-alert').filter({hasText:'No se ha podido guardar'}).waitFor();
 await deniedPage.locator('#save-alert a').click();await deniedPage.locator('#export').waitFor();
 const download=deniedPage.waitForEvent('download');await deniedPage.locator('#export').click();const file=await download;
 assert.equal(JSON.parse(await readFile(await file.path(),'utf8')).name,'Unsaved QA');await denied.close();
 console.log('PASS injected browser quota failure and recoverable in-memory export');
 // True service-worker lifecycle with two synthetic deployment versions.
 const offline=await browser.newContext();
 await offline.addInitScript(({key,seed})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(seed));},{key,seed});
 const oldPage=await offline.newPage();
 await oldPage.goto(base+'index.html#progreso');await oldPage.locator('#offline-prepare').waitFor();
 await oldPage.locator('#offline-prepare').click();
 await oldPage.getByText('Paquete offline preparado:',{exact:false}).waitFor({timeout:90000});
 await oldPage.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const keys=p=>p.evaluate(async()=> (await caches.keys()).filter(k=>k.startsWith('english-odyssey-offline:')));
 const oldKeys=await keys(oldPage);assert.equal(oldKeys.length,1);assert.ok(oldKeys[0].endsWith(version));
 const saveBefore=await oldPage.evaluate(key=>localStorage.getItem(key),key);
 assert.match(await oldPage.locator('#offline-status').innerText(),/última comprobación.*no una garantía permanente/);
 assert.match(await oldPage.locator('#offline-prepare').locator('..').innerText(),/64 s.*9,49 MB.*9,26 MB/);
 // R1-QA-003: mutate an existing cache entry, not merely a network response.
 const askWorker=(p,type)=>p.evaluate(type=>new Promise((resolve,reject)=>{
  const channel=new MessageChannel(),timer=setTimeout(()=>reject(Error('R1 worker timeout')),60000);
  channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data);};
  navigator.serviceWorker.controller.postMessage({type},[channel.port2]);
 }),type);
 const poison=(p,k)=>p.evaluate(async k=>{
  await (await caches.open(k)).put(new URL('index.html',location.href),new Response('R1 corrupted shell',{headers:{'Content-Type':'text/html'}}));
 },k);
 const getShell=p=>p.evaluate(async()=>{const r=await fetch('./index.html');return {status:r.status,text:await r.text()};});
 await poison(oldPage,oldKeys[0]);
 await oldPage.evaluate(()=>{location.hash='inicio';});await oldPage.locator('.hero').waitFor();
 await oldPage.evaluate(()=>{location.hash='progreso';});await oldPage.getByText('Paquete incompleto:',{exact:false}).waitFor();
 const invalid=await askWorker(oldPage,'EO_STATUS');
 assert.equal(invalid.ready,false);assert.equal(invalid.count,assets.length-1);
 await offline.setOffline(true);
 assert.equal((await askWorker(oldPage,'EO_PREPARE')).ready,false);
 assert.equal((await getShell(oldPage)).status,503);
 assert.equal(await oldPage.evaluate(key=>localStorage.getItem(key),key),saveBefore);
 await offline.setOffline(false);
 corruptPath='index.html';
 assert.equal((await askWorker(oldPage,'EO_PREPARE')).ready,false);
 assert.equal((await getShell(oldPage)).status,503);
 corruptPath='';
 assert.equal((await askWorker(oldPage,'EO_PREPARE')).ready,true);
 assert.deepEqual(await getShell(oldPage),{status:200,text:html});
 // Mutation after a successful prepare must not be hidden by an in-memory validity flag.
 await poison(oldPage,oldKeys[0]);
 assert.deepEqual(await getShell(oldPage),{status:200,text:html});
 assert.equal((await askWorker(oldPage,'EO_STATUS')).ready,true);
 // R5.0: eight independent fetch events, including four partial audio reads.
 const media=assets.find(p=>p.endsWith('.mp3')),mediaBytes=await readFile(resolve(root,media));
 await oldPage.evaluate(async ({k,media})=>{await (await caches.open(k)).put(new URL(media,location.href),new Response('R5 corrupt audio'));},{k:oldKeys[0],media});
 repairPath=media;repairRequests=0;
 const replies=await oldPage.evaluate(async media=>Promise.all(Array.from({length:8},async(_,i)=>{
  const response=await fetch(new URL(media+'#r50-'+i,location.href),{headers:i%2?{Range:'bytes=0-9'}:{}});
  const body=await response.arrayBuffer();
  const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',body)),b=>b.toString(16).padStart(2,'0')).join('');
  return {status:response.status,sha,range:response.headers.get('Content-Range')};
 })),media);
 assert.equal(repairRequests,1,'one repair download for eight mixed requests');repairPath='';
 for(const [i,reply] of replies.entries())assert.deepEqual(reply,i%2?{status:206,sha:hash(mediaBytes.subarray(0,10)),range:'bytes 0-9/'+mediaBytes.length}:{status:200,sha:hash(mediaBytes),range:null});
 assert.equal((await askWorker(oldPage,'EO_STATUS')).ready,true);
 assert.equal(await oldPage.evaluate(key=>localStorage.getItem(key),key),saveBefore);
 console.log('PASS R5.0 browser: eight mixed full/range fetches, one repair, temporal UI and saved progress');
 // Measure a bounded sequence of hot cache hits; report timings, not a physical-device claim.
 await offline.setOffline(true);
 const hot=await oldPage.evaluate(async()=>{
  const start=performance.now();
  for(let i=0;i<20;i++){const r=await fetch('./index.html');if(r.status!==200)throw Error('offline hot fetch failed');await r.arrayBuffer();}
  return performance.now()-start;
 });
 assert.ok(hot<15000,'20 local cached shell reads exceeded generous 15 s regression bound');
 console.log('R1 OFFLINE HOT CACHE '+JSON.stringify({requests:20,ms:Math.round(hot)}));
 await offline.setOffline(false);
 assert.equal(await oldPage.evaluate(key=>localStorage.getItem(key),key),saveBefore);
 console.log('PASS R1 existing-cache corruption status/prepare/fetch, offline failure, wrong-byte rejection, online repair and saved progress');
 revision=2;failedPath='art/book.webp';
 async function tryUpdate(p){
  return p.evaluate(async()=>{
   const reg=await navigator.serviceWorker.getRegistration();
   await reg.update();
   const w=reg.installing||reg.waiting;
   if(!w)return 'no-worker';
   return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Update timeout')),60000);
    const check=()=>{if(['installed','redundant','activated'].includes(w.state)){clearTimeout(timer);w.removeEventListener('statechange',check);resolve(w.state);}};
    w.addEventListener('statechange',check);check();
   });
  });
 }
 assert.equal(await tryUpdate(oldPage),'redundant');
 await oldPage.waitForFunction(async v=>(await caches.keys()).filter(k=>k.startsWith('english-odyssey-offline:')).every(k=>k.endsWith(v)),version);
 assert.deepEqual(await keys(oldPage),oldKeys);
 failedPath='';corruptPath='art/book.webp';
 assert.equal(await tryUpdate(oldPage),'redundant');
 await oldPage.waitForFunction(async v=>(await caches.keys()).filter(k=>k.startsWith('english-odyssey-offline:')).every(k=>k.endsWith(v)),version);
 corruptPath='';
 const status=await tryUpdate(oldPage);assert.equal(status,'installed');
 await oldPage.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration()).waiting);
 const during=await keys(oldPage);assert.equal(during.length,2);
 await oldPage.locator('#offline-prepare').click();await oldPage.getByText('Actualización preparada.',{exact:false}).waitFor();
 const second=await offline.newPage();await second.goto(base+'index.html#inicio');
 assert.equal(await second.evaluate(async()=> (await(await fetch('./index.html')).text()).includes('QA version two')),false,'Old client must keep old release');
 // A corrupted old resource likewise cannot be replaced by bytes of a waiting release.
 await poison(oldPage,oldKeys[0]);
 assert.equal((await askWorker(oldPage,'EO_STATUS')).ready,false);
 assert.equal((await askWorker(oldPage,'EO_PREPARE')).ready,false);
 assert.equal((await getShell(oldPage)).status,503);
 assert.deepEqual(await keys(oldPage),during);
 // Missing old resource cannot be silently replaced by newer bytes.
 await oldPage.evaluate(async k=>{await (await caches.open(k)).delete(new URL('index.html',location.href));},oldKeys[0]);
 assert.equal(await oldPage.evaluate(async()=> (await fetch('./index.html')).status),503);
 // Restore old shell for its remaining clients in the test only, then close both.
 revision=1;
 assert.equal(await oldPage.evaluate(async()=> (await fetch('./index.html')).status),200);
 revision=2;
 assert.equal(await oldPage.evaluate(key=>localStorage.getItem(key),key),saveBefore);
 // Observe activation from an out-of-scope page so it cannot keep the old worker alive.
 const observer=await offline.newPage();await observer.goto(new URL(base).origin+'/');
 await second.close();await oldPage.close();
 await observer.waitForFunction(async ({base,version})=>{const reg=await navigator.serviceWorker.getRegistration(base);const k=(await caches.keys()).filter(x=>x.startsWith('english-odyssey-offline:'));return reg?.active?.state==='activated'&&!reg.waiting&&k.length===1&&k[0].endsWith(version);},{base,version:syntheticVersion});
 await observer.close();
 const newPage=await offline.newPage();await newPage.goto(base+'index.html#progreso');
 await newPage.waitForFunction(async v=>(await caches.keys()).some(k=>k.endsWith(v))&&!(await navigator.serviceWorker.getRegistration()).waiting,syntheticVersion);
 await newPage.locator('#offline-prepare').waitFor();
 await newPage.waitForFunction(async v=>(await caches.keys()).filter(k=>k.startsWith('english-odyssey-offline:')).every(k=>k.endsWith(v)),syntheticVersion);
 assert.equal(await newPage.evaluate(async()=> (await(await fetch('./index.html')).text()).includes('QA version two')),true);
 assert.equal(await newPage.evaluate(key=>localStorage.getItem(key),key),saveBefore);
 await offline.setOffline(true);await newPage.reload();await newPage.locator('#offline-prepare').waitFor();
 await offline.setOffline(false);
 console.log('PASS interrupted update and corrupted resource rejection, old clients isolated, second release activates after closing tabs, save preserved, offline reload');
 await offline.close();
 const findings=audits.flatMap(a=>a.violations.map(v=>({route:a.route,id:v.id,count:v.count})));
 assert.deepEqual(findings,[],'Extended WCAG automated scan');
}finally{await browser?.close();await new Promise(r=>server.close(r));}
