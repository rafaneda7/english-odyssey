// Real candidate, real Store and two top-level same-origin documents. Synthetic saves only.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname,join,extname,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';

const pairedR47=process.argv.includes('--compare-r47');
const pairedR46=pairedR47||process.argv.includes('--compare-r46');
const pairedR45=pairedR46||process.argv.includes('--compare-r45');
const sites={candidate:resolve(process.env.EO_DIST||'candidate/site'),baseline:resolve(pairedR47 ? process.env.EO_R47_BASELINE : pairedR46 ? process.env.EO_R46_BASELINE : pairedR45 ? process.env.EO_R45_BASELINE : process.env.EO_R431_BASELINE)};
const out=resolve(process.env.EO_EVIDENCE||'r42-evidence');
await mkdir(out,{recursive:true});
const sha=x=>createHash('sha256').update(x).digest('hex');
const [release,accepted]=await Promise.all(Object.values(sites).map(root=>readFile(join(dirname(root),'RELEASE_MANIFEST.json'))));
assert.equal(sha(accepted),pairedR47 ? 'd5f0d0c3143769a12ea89e943f0ede14084ecfc3c098d4dd1adbaf8f036c8188' : pairedR46 ? '0ca9b226f7945aff3d29538d95b08f6cc14b98121ca0e856709c950737f53ec8' : pairedR45 ? 'd6076689198f89a7740957cf9002d1c0c034e00143b901445ec4b97fbbaca0b9' : '8ea971720288b7ffa4be270f6e88053b97a0b0f726b340f4686d2889da3e1edf');
const report={head:JSON.parse(release).sourceCommit,manifest:sha(release),baseline:JSON.parse(accepted).sourceCommit,
  accepted:sha(accepted),checks:[],screens:[],layout:[],axe:[],samples:[],errors:[],external:[]};
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript','.js':'text/javascript','.css':'text/css','.json':'application/json',
  '.svg':'image/svg+xml','.webp':'image/webp','.mp3':'audio/mpeg','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
  try{
    const [,site,rel]=/^\/(baseline|candidate)\/(.*)$/.exec(new URL(req.url,'http://localhost').pathname);
    const file=resolve(sites[site],decodeURIComponent(rel||'index.html'));
    assert.ok(file.startsWith(sites[site]+sep));
    const body=await readFile(file);
    res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Content-Length':body.length,'Cache-Control':'no-store'});
    res.end(body);
  }catch{res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const url=(route,site='candidate')=>origin+'/'+site+'/index.html#'+route;
const browser=await chromium.launch({headless:true});
report.chromium=browser.version();
const viewport={width:390,height:844}, saveKey='englishOdyssey.save.v1', prefKey='englishOdyssey.guidance.ui.v1';
const sessionKey='englishOdyssey.guidance.session.v1';
const now=1780000000000;
const history='#learning-summary-result .progress-volume b', open='#progress-guide-load', applied='#progress-applied';
const prefs=(preparation,theme='identity')=>({version:1,preparation,theme,goals:['daily'],confirmed:true,draft:null});
const adventure={version:1,name:'Luz',level:'B2',quest:3,completed:{'first-hello':100},exam:{B1:90},
  attempts:{'first-hello':{right:4,total:4}},otherVersion:{keep:[false,'field']}};
const ok=name=>{report.checks.push(name);console.log('PASS R4.4',name);};
const wait=(p,selector)=>p.locator(selector).first().waitFor();
const goto=async(p,hash,selector,site)=>{await p.goto(url(hash,site));await wait(p,selector);};
const load=async p=>{await p.click(open);await wait(p,applied);};
const text=(p,s)=>p.locator(s).first().innerText();
const appliedProfile=async(p,profile)=>p.waitForFunction(value=>document.querySelector('#progress-preparation')?.value===value,profile);
const snapshot=p=>p.evaluate(async([save,pending])=>{
  const st=await import('./store.js');
  const read=k=>{try{return localStorage.getItem(k);}catch{return 'denied';}};
  return {xp:st.xp(),data:st.exportSave(),disk:read(save),copies:read(save+'.backups'),session:read(pending)};
},[saveKey,sessionKey]);
const setPref=(p,value)=>p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[prefKey,value]);
async function tab(options={}) {
  const c=await browser.newContext({viewport,serviceWorkers:options.sw?'allow':'block',acceptDownloads:true});
  await c.addInitScript(({options,prefKey,saveKey,now})=>{
    if(location.protocol!=='http:')return;
    Date.now=()=>now;
    if(options.save&&localStorage.getItem(saveKey)===null)localStorage.setItem(saveKey,options.save);
    if(options.pref&&localStorage.getItem(prefKey)===null)localStorage.setItem(prefKey,options.pref);
    if(options.denied){
      const get=Storage.prototype.getItem;
      window.priorPreferences=()=>get.call(localStorage,prefKey);
      Storage.prototype.getItem=()=>{throw new DOMException('Unavailable','SecurityError');};
    }
    if(options.quota)Storage.prototype.setItem=()=>{throw new DOMException('Full','QuotaExceededError');};
  },{options,prefKey,saveKey,now});
  c.on('page',p=>{
    p.setDefaultTimeout(30000);
    p.on('pageerror',e=>report.errors.push(String(e)));
    p.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==origin)report.external.push(r.url());});
  });
  return {c,p:await c.newPage()};
}
async function group(name,options,run){
  const {c,p}=await tab(options);
  try{await run(p,c);ok(name);}
  catch(e){
    console.error('R4.4 FAILED',name,p.url(),(await p.locator('main').innerText({timeout:1000}).catch(()=>'' )).slice(0,450));
    throw e;
  } finally{await c.close();}
}
async function capture(p,name,selector){
  const file='r44-'+name+'.png', opts={path:join(out,file),animations:'disabled'};
  const bytes=selector?await p.locator(selector).screenshot(opts):await p.screenshot(opts);
  report.screens.push({file,sha256:sha(bytes),bytes:bytes.length});
}
const frame=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
async function measure() {
  // Identical viewport, clock, cache, state and task. R4.3.1 requires a click to open history
  // and navigation for the identity preview. R4.4 does both within Mi progreso.
  for(const limited of [false,true])for(let n=1;n<=3;n++)for(const site of n===2?['candidate','baseline']:['baseline','candidate']){
    const {c,p}=await tab({save:JSON.stringify(adventure),pref:JSON.stringify(prefs('initial'))});
    const cd=await c.newCDPSession(p);
    p.setDefaultTimeout(75000);
    const candidate=pairedR45||site==='candidate';
    try {
      await cd.send('Network.enable');
      await cd.send('Network.setCacheDisabled',{cacheDisabled:true});
      await goto(p,'inicio','main h1',site);
      const startup=await p.evaluate(()=>{
        const list=performance.getEntriesByType('resource');
        return {requests:list.length,bytes:list.reduce((sum,x)=>sum+x.transferSize,0),
          early:list.filter(x=>/learning\/delivery|bank-model\.mjs|\.mp3$|progress-(dashboard|view)\.mjs/.test(x.name)).length};
      });
      assert.equal(startup.early,0);
      if(limited)await cd.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:93750,connectionType:'cellular3g'});
      const timed=async fn=>{
        await p.evaluate(()=>performance.clearResourceTimings());
        const before=(await cd.send('Runtime.getHeapUsage')).usedSize;
        const start=performance.now();
        await fn();
        const ready=performance.now();
        await frame(p);
        const visual=performance.now();
        const after=(await cd.send('Runtime.getHeapUsage')).usedSize;
        const transfer=await p.evaluate(()=>{
          const list=performance.getEntriesByType('resource');
          const delivery=list.filter(e=>e.name.includes('/learning/delivery/'));
          const sum=(items,k)=>items.reduce((s,e)=>s+e[k],0);
          return {requests:list.length,bytes:sum(list,'transferSize'),encoded:sum(list,'encodedBodySize'),
            delivery:delivery.length,deliveryBytes:sum(delivery,'encodedBodySize')};
        });
        return {ms:ready-start,visualMs:visual-start,heapBefore:before,heapAfter:after,...transfer};
      };
      for(const temperature of ['cold','warm']){
        if(temperature==='warm')await goto(p,'inicio','main h1',site);
        const historical=await timed(async()=>{
          await p.evaluate(()=>{location.hash='progreso';});
          if(!candidate)await p.locator('#learning-summary-load').evaluate(el=>el.click());
          await p.waitForFunction(()=>document.querySelector('#learning-summary-result b')?.textContent.includes('2400'));
        });
        assert.equal(historical.delivery,0);
        const guided=await timed(async()=>{
          if(candidate)await p.evaluate(()=>document.querySelector('#progress-guide-load').click());
          else await p.evaluate(()=>{location.hash='mi-ruta/tema/identity';});
          await p.waitForFunction(s=>!!document.querySelector(s),candidate?'[data-suggestion]':'[data-guide-preview]');
        });
        assert.equal(guided.delivery,temperature==='cold'?23:0);
        if(temperature==='cold')assert.ok(guided.deliveryBytes>0&&historical.bytes>0);
        const ids=await p.locator(candidate?'[data-suggestion]':'[data-guide-preview]').evaluateAll(els=>els.map(el=>el.dataset.suggestion??el.dataset.guidePreview));
        assert.equal(ids.length,3);
        const filter=await timed(async()=>{
          await p.evaluate(s=>{const picker=document.querySelector(s);picker.value='reading';picker.dispatchEvent(new Event('change',{bubbles:true}));},candidate?'#progress-skill':'#guide-skill');
        });
        assert.equal(filter.delivery,0);
        report.samples.push({site,n,limited,temperature,startup,historical,guided,filter,ids});
        console.log('R44 timing',site,n,limited,temperature,...[historical,guided,filter].map(x=>x.ms.toFixed(1)));
      }
    }finally{await c.close();}
  }
  assert.equal(report.samples.length,24);
  assert.equal(new Set(report.samples.map(s=>s.ids.join(','))).size,1);
  report.summary=[];
  for(const site of ['baseline','candidate'])for(const limited of [false,true])for(const temperature of ['cold','warm']){
    const rows=report.samples.filter(r=>r.site===site&&r.limited===limited&&r.temperature===temperature);
    assert.equal(rows.length,3);
    const stats={site,limited,temperature};
    for(const k of ['startup','historical','guided','filter']){
      stats[k]=Object.fromEntries(Object.keys(rows[0][k]).map(field=>{
        const [min,median,max]=rows.map(r=>r[k][field]).sort((a,b)=>a-b);
        return [field,{min,median,max}];
      }));
    }
    report.summary.push(stats);
  }
  ok('24 history / guided / filter samples, matching IDs, zero early bodies, 23 cold / zero warm');
}

async function exercise() {
  const record=(attempts,correct,mode='auto')=>({attempts,correct,last:correct>0,mode,at:now-day*16});
  const day=86400000;
  const data={version:1,name:'<img src=x onerror=window.bad=1>',quest:0,unknown:'<svg onload=window.bad=1>',
    learning:{curriculumBank:{tasks:{
      'deep-present-simple-g1':record(5,4),'deep-present-simple-g2':record(1,0),
      'deep-present-simple-p1':record(2,1,'self'),'deep-past-simple-p1':record(1,2,'self')
    }}}};
  const large=structuredClone(data);
  for(const [key,r] of Object.entries(large.learning.curriculumBank.tasks)){
    const n=key.includes('-g1')||key.includes('present-simple-p1')?Number.MAX_SAFE_INTEGER:2;
    Object.assign(r,record(n,n,r.mode));
  }
  async function restore(p,data) {
    await p.locator('#import-file').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});
    await wait(p,'#confirm-load');
    assert.equal(await p.locator('dialog img,dialog svg[onload]').count(),0);
    await p.click('#confirm-load');
    await p.locator('#confirm-load').waitFor({state:'hidden'});
    await wait(p,history);
  }
  async function download(p,locator) {
    const [file]=await Promise.all([p.waitForEvent('download'),locator.click()]);
    return readFile(await file.path(),'utf8');
  }
  const invariants=async(p,before,fixture)=>{
    const after=await snapshot(p);
    assert.deepEqual(after,before);
    report[fixture]={xp:after.xp,exportSha256:sha(JSON.stringify(after.data)),diskSha256:after.disk===null?null:sha(after.disk),unchanged:true};
  };
  await group('Empty save, keyboard, labels, historic vs personal, access to sessions and manual links',{},async p=>{
    await goto(p,'inicio','main h1');
    const before=await snapshot(p);
    assert.equal(before.xp,0);
    await goto(p,'progreso',history);
    assert.equal(await text(p,history),'0 / 2400');
    assert.match(await text(p,'#learning-summary-result'),/Precisión automática: Sin evidencia/);
    await p.focus('#manage-save');await p.keyboard.press('Enter');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'save-tools');
    await p.focus('#learning-summary-load');await p.keyboard.press('Tab');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'progress-jump');
    await p.keyboard.press('Enter');
    assert.equal(await p.evaluate(()=>document.activeElement.id),'progress-guide-load');
    await p.keyboard.press('Enter');await wait(p,applied);
    assert.equal(await p.inputValue('#progress-preparation'),'initial');
    await p.selectOption('#progress-theme','past');
    assert.match(await text(p,'#progress-selection'),/cobertura no aplica/);
    assert.equal(await p.locator('#progress-practice').count(),0);
    await capture(p,'past-initial','.progress-guide');
    await p.selectOption('#progress-preparation','all');
    await p.selectOption('#progress-skill','grammar');
    assert.equal(await p.locator('[data-suggestion]').count(),3);
    await p.click('#learning-summary-load');await wait(p,'#learning-summary-load:enabled');
    await invariants(p,before,'empty');
    await p.click('#progress-practice');await wait(p,'#r42-start');
    assert.match(p.url(),/#mi-ruta\/sesion\/past~grammar$/);
    await invariants(p,before,'voluntary');
    await goto(p,'progreso',history);
    await p.click('.progress-guide a[href="#academia"]');await wait(p,'main h1');
    assert.match(p.url(),/#academia$/);
    await invariants(p,before,'manual');
  });
  await group('165 XP, complete export, real import and backup round trip, escaping, invalid and large counts',
    {save:JSON.stringify(adventure)},async p=>{
      await goto(p,'inicio','main h1');
      const before=await snapshot(p);
      assert.equal(before.xp,165);
      await goto(p,'progreso',history);
      assert.equal(await text(p,history),'0 / 2400');
      assert.match(await text(p,'.stat-cards'),/165 XP/);
      await load(p);await appliedProfile(p,'initial');
      await p.selectOption('#progress-group','bySource');
      assert.equal(await p.locator('[data-group]').count(),8);
      await p.selectOption('#progress-preparation','Pre-A1');
      await p.click('#learning-summary-load');await wait(p,'#learning-summary-load:enabled');
      assert.equal(await p.inputValue('#progress-group'),'bySource');
      assert.deepEqual(JSON.parse(await download(p,p.locator('#export'))),before.data);
      await invariants(p,before,'adventure');
      await restore(p,data);
      assert.equal(await text(p,history),'3 / 2400');
      assert.match(await text(p,'#learning-summary-result'),/1 registros incompatibles excluidos/);
      assert.equal(await p.locator('[data-suggestion]').count(),0);
      assert.equal(await p.evaluate(()=>window.bad),undefined);
      const imported=await snapshot(p);
      assert.equal(imported.xp,0);
      assert.equal(imported.data.unknown,data.unknown);
      assert.deepEqual(imported.data.learning.curriculumBank.tasks,data.learning.curriculumBank.tasks);
      await load(p);
      await p.click('#save-tools details summary');
      const index=JSON.parse(imported.copies).findIndex(item=>item.raw===before.disk);
      assert.ok(index>=0);
      const backup=p.locator('[data-backup]').nth(index);
      const old=await download(p,backup);
      assert.equal(old,before.disk);
      await invariants(p,imported,'imported');
      await restore(p,JSON.parse(old));
      assert.equal((await snapshot(p)).xp,165);
      assert.equal(await text(p,history),'0 / 2400');
      await restore(p,large);
      const summary=await text(p,'#learning-summary-result');
      assert.match(summary,/18014398509481986 intentos registrados/);
      assert.match(summary,/9007199254740993 aciertos de 9007199254740993/);
      assert.equal((summary.match(/No disponible \(límite numérico\)/g)??[]).length>=2,true);
      assert.doesNotMatch(summary,/NaN|Infinity/);
      await p.setViewportSize({width:320,height:800});
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await capture(p,'overflow','.progress-totals');
      await p.reload();await wait(p,history);
      assert.equal(await text(p,history),'4 / 2400');
    });
  await group('Layouts, zoom reflow, touch sizes, text alternatives and axe', {save:JSON.stringify(data)},async p=>{
    await goto(p,'progreso',history);
    await load(p);
    await p.addScriptTag({path:createRequire(import.meta.url).resolve('axe-core/axe.min.js')});
    for(const width of [320,390,768,1280]){
      await p.setViewportSize({width,height:width===1280?920:844});
      await p.evaluate(()=>{window.scrollTo(0,0);document.activeElement.blur();});
      const geometry=await p.evaluate(()=>{
        const panel=document.querySelector('#learning-summary');
        return {width:innerWidth,scroll:document.documentElement.scrollWidth,
          small:[...panel.querySelectorAll('button,select,.btn,summary')].filter(el=>el.getBoundingClientRect().height<43).map(el=>el.id),
          tracks:panel.querySelectorAll('.progress-track[aria-hidden=true]').length,
          rows:[...panel.querySelectorAll('[data-group]')].filter(el=>/\d+ de \d+ practicadas/.test(el.innerText)).length,
          labels:[...panel.querySelectorAll('select')].every(el=>el.labels.length>0)};
      });
      report.layout.push(geometry);
      assert.ok(geometry.scroll<=width&&geometry.tracks===geometry.rows+1&&geometry.rows>8&&geometry.labels);
      assert.deepEqual(geometry.small,[]);
      const axe=await p.evaluate(async()=>{
        const {violations,incomplete,passes}=await window.axe.run('.progress-page');
        return {width:innerWidth,violations:violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),incomplete:incomplete.map(v=>v.id),passed:passes.length};
      });
      report.axe.push(axe);assert.deepEqual(axe.violations,[]);
      await capture(p,'summary-'+width);
      if(width===1280){
        await p.selectOption('#progress-group','bySource');
        await capture(p,'families','.progress-columns');
        await capture(p,'identity','.progress-guide');
      }
    }
    await p.setViewportSize({width:768,height:880});
    await p.evaluate(()=>{document.documentElement.style.zoom='200%';});
    await frame(p);
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await capture(p,'zoom-200');
  });
  // Hold a real request before the gate can resolve. Never fake a gate or a recommendation.
  async function barrier(p){
    let unblock,notify;
    const block=new Promise(r=>{unblock=r;}), started=new Promise(r=>{notify=r;});
    await p.route('**/identity.json',async route=>{notify();await block;await route.continue().catch(()=>{});},{times:1});
    await p.click(open);await started;
    assert.equal(await text(p,'#progress-guide-status'),'Descargando los materiales de tu ruta…');
    assert.equal(await p.locator('#progress-guide-status').getAttribute('role'),'status');
    assert.equal(await p.locator('#progress-guide-body').getAttribute('aria-busy'),'true');
    assert.equal(await p.locator(open).getAttribute('aria-expanded'),'false');
    return unblock;
  }
  await group('Two real tabs, both profile directions, delayed click, skill and conflicting save', {pref:JSON.stringify(prefs('all','past'))},async(p,c)=>{
    const peer=await c.newPage();
    await Promise.all([goto(p,'progreso',history),goto(peer,'inicio','main h1')]);
    const before=await snapshot(p);
    const release=await barrier(p);
    await setPref(peer,prefs('initial','past'));
    release();await wait(p,applied);await appliedProfile(p,'initial');
    assert.equal(await p.inputValue('#progress-theme'),'past');
    assert.equal(await p.locator('[data-suggestion]').count(),0);
    await setPref(peer,prefs('all','past'));await appliedProfile(p,'all');
    await p.selectOption('#progress-skill','grammar');
    await wait(p,'#progress-practice');
    await p.evaluate(([k,v])=>{
      localStorage.setItem(k,JSON.stringify(v));document.querySelector('#progress-practice').click();
    },[prefKey,prefs('initial','past')]);
    assert.match(p.url(),/#progreso$/);
    assert.match(await text(p,'#progress-guide-status'),/selección cambió/);
    assert.equal(await p.locator('[data-suggestion]').count(),0);
    await setPref(peer,prefs('all','past'));await appliedProfile(p,'all');
    await p.selectOption('#progress-theme','identity');
    await p.selectOption('#progress-skill','reading');
    await setPref(peer,prefs('initial','past'));await appliedProfile(p,'initial');
    assert.equal(await p.inputValue('#progress-skill'),'reading');
    assert.equal(await p.inputValue('#progress-theme'),'identity');
    await invariants(p,before,'crossTab');
    await peer.evaluate(([k,data])=>localStorage.setItem(k,JSON.stringify(data)),[saveKey,adventure]);
    await wait(p,'#progress-status:not(:empty)');
    assert.match(await text(p,'#progress-status'),/partida ha cambiado/);
    assert.equal(await p.locator('[data-suggestion]').count(),0);
    assert.equal((await snapshot(p)).data.quest,before.data.quest);
    assert.equal((await snapshot(p)).disk,JSON.stringify(adventure));
    await p.reload();await wait(p,history);
    assert.equal((await snapshot(p)).xp,165);
  });
  await group('Cancel, navigate, detach old callbacks, import during bootstrap',{},async(p,c)=>{
    await goto(p,'progreso',history);
    const release=await barrier(p);
    await p.click(open);release();
    assert.equal(await text(p,open),'Ver sugerencias');
    await p.evaluate(()=>{window.old=document.querySelector('#progress-guide-load');});
    const leave=await barrier(p);
    await goto(p,'inicio','main h1');leave();
    await p.evaluate(()=>window.old.click());
    await goto(p,'progreso',history);
    const swap=await barrier(p);
    await restore(p,data);swap();
    assert.equal(await text(p,history),'3 / 2400');
    const peer=await c.newPage();await goto(peer,'inicio','main h1');
    const current=await barrier(p);
    await setPref(peer,prefs('all','past'));current();
    await wait(p,applied);await appliedProfile(p,'all');
    assert.equal(await p.inputValue('#progress-theme'),'past');
    assert.equal(await p.locator('[data-suggestion]').count(),3);
    assert.equal((await snapshot(p)).xp,0);
  });
  for(const [name,options] of Object.entries({
    deny:{denied:true,pref:JSON.stringify(prefs('all','past'))},quota:{quota:true,pref:JSON.stringify(prefs('initial'))},corrupt:{save:'{bad save',pref:'{bad prefs'}
  }))await group('Storage '+name,options,async p=>{
    await goto(p,'inicio','main h1');
    const before=await snapshot(p);
    await goto(p,'progreso',history);await load(p);
    assert.equal(await p.inputValue('#progress-preparation'),'initial');
    if(name!=='quota'){
      await p.selectOption('#progress-preparation','all');
      assert.equal(await p.inputValue('#progress-preparation'),'initial');
      assert.match(await text(p,'#progress-guide-status'),/proteger tus preferencias/);
      if(name==='corrupt'){
        assert.match(await text(p,'#import-note'),/formato incompatible/);
        await p.click('#save-tools details summary');
        assert.equal(await download(p,p.locator('[data-backup]').first()),options.save);
        assert.equal(await p.evaluate(key=>localStorage.getItem(key),prefKey),options.pref);
      }else assert.equal(await p.evaluate(()=>window.priorPreferences()),options.pref);
    }else{
      await p.selectOption('#progress-preparation','all');
      await p.selectOption('#progress-theme','past');
      await wait(p,'#progress-practice');
      assert.match(await text(p,'#progress-selection'),/solo está disponible en esta pestaña/);
    }
    await p.click('#learning-summary-load');await wait(p,'#learning-summary-load:enabled');
    assert.deepEqual(JSON.parse(await download(p,p.locator('#export'))),before.data);
    await invariants(p,before,name);
  });
  for(const kind of ['absent','corrupt','mixed'])await group('Fail closed and retry '+kind,{},async p=>{
    await goto(p,'progreso',history);
    const before=await snapshot(p);
    if(kind==='mixed')await p.evaluate(()=>{const el=document.querySelector('meta[name="eo-guided-candidate"]');window.pin=el.content;el.content='0'.repeat(40)+el.content.slice(40);});
    else await p.route('**/R34_AUDIO.json.gz',route=>route.fulfill({status:kind==='absent'?404:200,body:'bad'}),{times:1});
    await p.click(open);
    await wait(p,'#progress-guide-load:text("Reintentar")');
    assert.equal(await p.locator('[data-suggestion],#progress-practice').count(),0);
    assert.match(await text(p,'#progress-guide-status'),/no se pudo verificar/i);
    assert.equal(await text(p,history),'0 / 2400');
    if(kind==='absent'){
      await capture(p,'manual-fallback','.progress-guide');
      await p.click('.progress-guide a[href="#academia"]');
      await p.waitForURL('**#academia');
      await goto(p,'progreso',history);
    }
    if(kind==='mixed')await p.evaluate(()=>{document.querySelector('meta[name="eo-guided-candidate"]').content=window.pin;});
    await load(p);
    assert.equal(await p.locator('[data-suggestion]').count(),3);
    await invariants(p,before,kind);
  });
  await group('Sticky invalidation on real registry mutation, stale action and recovery',{},async p=>{
    await goto(p,'progreso',history);await load(p);
    const state=await p.evaluate(async()=>{
      const registry=await (await import('./learning/activity-registry.mjs')).loadActivityRegistry();
      const view=await (await import('./learning/guided-bootstrap.mjs')).getGuidance(new AbortController().signal);
      const task=registry.entries.find(x=>!Object.isFrozen(x.task)).task, old=task.prompt;
      task.prompt='changed';
      document.querySelector('#progress-practice').click();task.prompt=old;
      let rejected=false;
      try{view.progress('identity',{},'all','initial',Date.now());}catch{rejected=true;}
      return {hash:location.hash,rejected};
    });
    assert.deepEqual(state,{hash:'#progreso',rejected:true});
    assert.equal(await text(p,open),'Reintentar');
    assert.equal(await p.locator('[data-suggestion]').count(),0);
    await load(p);
    await p.evaluate(()=>{
      const theme=document.querySelector('#progress-theme');
      theme.add(new Option('foreign','../outside'));
      theme.value='../outside';document.querySelector('#progress-practice').click();
    });
    assert.equal(await text(p,open),'Reintentar');
    assert.match(p.url(),/#progreso$/);
  });
  await group('Prepared offline dashboard, damaged cache, preserved manual access',{sw:true,save:JSON.stringify(adventure)},async(p,c)=>{
    await goto(p,'progreso',history);
    const before=await snapshot(p);
    await p.click('#offline-prepare:enabled');
    await p.getByText('Paquete offline preparado:',{exact:false}).waitFor({timeout:150000});
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await c.setOffline(true);
    await p.reload();await wait(p,history);await load(p);
    assert.equal((await snapshot(p)).xp,165);
    await capture(p,'offline','.progress-guide');
    await p.evaluate(async head=>{
      const cache=await caches.open((await caches.keys()).find(k=>k.startsWith('english-odyssey-offline:')));
      await cache.put(new URL('learning/delivery/'+head+'/R34_AUDIO.json.gz',location.href),new Response('broken'));
    },report.head);
    await p.reload();await wait(p,history);await p.click(open);
    await wait(p,'#progress-guide-load:text("Reintentar")');
    assert.equal(await p.locator('[data-suggestion]').count(),0);
    await p.click('.progress-guide a[href="#academia"]');
    await p.waitForURL('**#academia');
    await invariants(p,before,'offline');
  });
  assert.deepEqual(report.errors,[]);
  assert.deepEqual(report.external,[]);
}
try{
  if(!pairedR45)await exercise();
  await measure();
  assert.deepEqual(report.errors,[]);
  assert.deepEqual(report.external,[]);
  await writeFile(join(out,pairedR47?'r50-history.json':pairedR46?'r47-history.json':pairedR45?'r46-history.json':'r44-browser.json'),JSON.stringify(report,null,2)+'\n');
  console.log('PASS R4.4 Chromium',report.chromium,report.head,report.checks.length,'groups',report.axe.length,'axe',report.layout.length,'layouts');
}finally{
  await browser.close();server.close();
}
