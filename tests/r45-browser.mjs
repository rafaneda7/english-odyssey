// Real candidate, real Store and two top-level same-origin documents. Synthetic saves only.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname,join,extname,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import {chromium} from 'playwright';

const pairedR60=process.argv.includes('--compare-r60');
const pairedR47=pairedR60||process.argv.includes('--compare-r47');
const pairedR46=pairedR47||process.argv.includes('--compare-r46');
const pairedR45=pairedR46||process.argv.includes('--compare-r45');
const sites={candidate:resolve(process.env.EO_DIST||'candidate/site'),baseline:resolve(pairedR60 ? process.env.EO_R60_BASELINE : pairedR47 ? process.env.EO_R47_BASELINE : pairedR46 ? process.env.EO_R46_BASELINE : pairedR45 ? process.env.EO_R45_BASELINE : process.env.EO_R44_BASELINE)};
const out=resolve(process.env.EO_EVIDENCE||'r42-evidence');
await mkdir(out,{recursive:true});
const sha=x=>createHash('sha256').update(x).digest('hex');
const [release,accepted]=await Promise.all(Object.values(sites).map(root=>readFile(join(dirname(root),'RELEASE_MANIFEST.json'))));
assert.equal(sha(accepted),pairedR60 ? '9d3e5b590f6cd00608f2899692e77588f9bffddb8bd785678d796575bb35adea' : pairedR47 ? 'd5f0d0c3143769a12ea89e943f0ede14084ecfc3c098d4dd1adbaf8f036c8188' : pairedR46 ? '0ca9b226f7945aff3d29538d95b08f6cc14b98121ca0e856709c950737f53ec8' : pairedR45 ? 'd6076689198f89a7740957cf9002d1c0c034e00143b901445ec4b97fbbaca0b9' : 'cc0fb17da1fa836f1929627cf8523e9245d39a028cf0cc7307e79c0eec3b316e');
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
const ok=name=>{report.checks.push(name);console.log('PASS R4.5',name);};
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
  const c=await browser.newContext({viewport,reducedMotion:"reduce",hasTouch:true,serviceWorkers:options.sw?'allow':'block',acceptDownloads:true});
  await c.addInitScript(({options,prefKey,saveKey,now})=>{
    if(location.protocol!=='http:')return;
    Date.now=()=>now;
    if(options.save&&localStorage.getItem(saveKey)===null)localStorage.setItem(saveKey,options.save);
    if(options.pref&&localStorage.getItem(prefKey)===null)localStorage.setItem(prefKey,options.pref);
    window.writes=[];const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){window.writes.push(k);return set.call(this,k,v);};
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
    console.error('R4.5 FAILED',name,p.url(),(await p.locator('main').innerText({timeout:1000}).catch(()=>'' )).slice(0,450));
    throw e;
  } finally{await c.close();}
}
async function capture(p,name,selector){
  const file='r45-'+name+'.png', opts={path:join(out,file),animations:'disabled'};
  const bytes=selector?await p.locator(selector).screenshot(opts):await p.screenshot(opts);
  report.screens.push({file,sha256:sha(bytes),bytes:bytes.length});
}
const frame=p=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));

const box='.journey-links', anchor=hash=>box+' a[href="#'+hash+'"]';
async function follow(p,hash,selector=box){
  const previous=await p.locator(box).elementHandle();
  await p.click(anchor(hash));
  await p.waitForURL('**#'+hash);
  await previous.waitForElementState("hidden");
  await wait(p,selector);
}
const saveCount=p=>p.evaluate(k=>window.writes.filter(x=>x===k).length,saveKey);
const start={version:1,name:'Luz',otherVersion:adventure.otherVersion};
const side=['u01-l02','u01-l03','u02-l02','u02-l03','u03-l01','u03-l02'].map(k=>'eo-pre-a1-'+k);
const regions=['A1','A2','B1','B1+','B2'];
const levels=Object.fromEntries(regions.map(k=>[k,75]));
const goPlace=async(p,place)=>{
  await p.locator('.location-list [data-place="'+place+'"]').tap();
  await wait(p,'#modal[open]');
  assert(await p.evaluate(()=>document.activeElement.closest('#modal')!==null));
};
const dismiss=async p=>{await p.keyboard.press('Escape');await p.locator('#modal').waitFor({state:'hidden'});};
report.parity={};
async function play(site){
  const candidate=site==='candidate',parity=report.parity[site]={};
  await group(site+' · village, errors, depleted duel, pause, reload, completion and epilogue',{save:JSON.stringify(start)},async p=>{
    await goto(p,'aventura','#field',site);
    const initial=await snapshot(p);
    assert.equal(initial.xp,0);
    await goPlace(p,'bell');
    assert.match(await text(p,'#modal'),/misión actual/);
    await dismiss(p);
    const points=[];
    for(const [n,place,theory] of [[0,'lina','first-hello'],[1,'market','market-please'],[2,'well','find-the-well']]){
      const before=await snapshot(p);
      if(candidate){
        await follow(p,'leccion/'+theory,'#begin');
        await follow(p,'aventura','#field');
        assert.deepEqual(await snapshot(p),before);
      }
      await goPlace(p,place);
      if(!n){
        await p.fill('#sayname','Someone else');await p.click('#intro button');
        assert.match(await text(p,'#intro .inline-feedback'),/My name is Luz/);
        assert.equal((await snapshot(p)).xp,0);
        await p.fill('#sayname','My name is Luz');await p.click('#intro button');
      }else{
        await p.click('[data-opt="0"]');
        assert.match(await text(p,'#modal .inline-feedback'),n===1?/Green significa verde/:/South/);
        assert.equal((await snapshot(p)).data.quest,n);
        if(candidate&&n===1)await capture(p,'wrong-market','#modal');
        await p.click('[data-opt="1"]');
      }
      assert.match(await text(p,'#modal'),/25 XP/);
      await p.click('#world-next');await wait(p,'.quest-items .done:nth-child('+(n+1)+')');
      const saved=await snapshot(p);points.push(saved.xp);
      assert.deepEqual([saved.data.quest,saved.xp],[n+1,25*(n+1)]);
    }
    await goPlace(p,'bell');
    await p.click('[data-n="0"]');await p.click('[data-n="2"]');
    assert.equal((await snapshot(p)).data.duel.energy,0);
    await p.click('#retry-duel');
    await p.click('#echo-hint');await p.click('[data-n="1"]');await p.click('[data-n="2"]');
    const partial=await snapshot(p);
    assert.deepEqual(partial.data.duel,{turn:1,energy:1,hintUsed:true,hintTurn:0,wrong:[2]});
    if(candidate)await capture(p,'paused-duel','#modal');
    await dismiss(p);
    if(candidate){await follow(p,'progreso',history);assert.match(await text(p,box),/Duelo en pausa/);await follow(p,'aventura','#field');}
    else {await goto(p,'progreso',history,site);await goto(p,'aventura','#field',site);}
    await p.reload();await wait(p,'#field');
    assert.deepEqual(await snapshot(p),partial);
    assert.equal(await p.locator('#modal[open]').count(),0);
    await p.focus('#field');await p.keyboard.press('Enter');await wait(p,'#echo-hint:disabled');
    await wait(p,'[data-n="2"]:disabled');
    await p.click('[data-n="0"]');await p.click('[data-n="2"]');
    await p.click('#world-next');await wait(p,'.quest-items .done:nth-child(4)');
    const end=await snapshot(p);
    assert.deepEqual([end.data.quest,end.data.duel,end.xp],[4,null,100]);
    assert.deepEqual(end.data.learning,initial.data.learning);
    await goPlace(p,'bell');await dismiss(p);assert.deepEqual(await snapshot(p),end);
    parity.village={points,partial:partial.data.duel,final:sha(end.disk)};
  });
  await group(site+' · six errands, wrong answer, repeat and both self rubrics',{save:JSON.stringify(start)},async p=>{
    const answers=[['M','N',null],['M-I-R-A','R','No, M-I-R-A'],['12','sixteen','Nineteen apples.'],
      ['4 · purple · bags','light blue',null],['umbrella','a red apple','bolsa naranja'],['This is a ticket.','That is a coin.',"No, that's a coin."]];
    const attempt=async(i,wrong=false)=>{
      const id=side[i],session='village-side-'+id;
      await goto(p,'expansion/'+id+'/mision','#batch-form',site);
      assert.equal(await p.locator(box).count(),0);
      for(const [j,value] of answers[i].entries()){
        const before=await saveCount(p),task=session+'-'+(j+1);
        const current=(await snapshot(p)).data.learning.curriculumBatch01?.tasks?.[task]?.attempts??0;
        if(value===null)await p.check('#attempted');
        else if(await p.locator('#batch-answer').count())await p.fill('#batch-answer',wrong&&j===0?'oops':value);
        else await p.locator('#batch-form label').filter({has:p.locator('input[value="'+value+'"]')}).click();
        await p.evaluate(()=>{const f=document.querySelector('#batch-form');f.requestSubmit();f.dispatchEvent(new Event('submit',{cancelable:true}));});
        if(value===null){
          assert.equal(await saveCount(p),before);
          for(const check of await p.locator('#rubric-form input[type=checkbox]').all())await check.check();
          await p.click('#rubric-form button[type=submit]');
        }
        await wait(p,'#batch-next');
        const record=(await snapshot(p)).data.learning.curriculumBatch01.tasks[task];
        assert.deepEqual([record.attempts,record.mode,record.last,await saveCount(p)-before],
          [current+1,value===null?'self':'auto',!(wrong&&j===0),1]);
        await p.click('#batch-next');
        if(j===2)assert.equal(await saveCount(p),before+2);
      }
      await wait(p,'#batch-again');
      const s=await snapshot(p);
      assert.equal(s.data.learning.curriculumBatch01.sessions[session].passed,!wrong);
      assert.equal(s.xp,0);
    };
    await goto(p,'expansion/misiones','a[href="#expansion/'+side[0]+'"]',site);
    const before=await snapshot(p);
    if(candidate){
      await follow(p,'mi-ruta/plan','.guide-phase');await follow(p,'expansion/misiones');
      await p.click('a[href="#expansion/'+side[0]+'"]');
      await follow(p,'expansion/misiones/lina');
      assert.deepEqual(await snapshot(p),before);
    }
    await attempt(1,true);
    for(let i=0;i<6;i++)await attempt(i);
    await attempt(0);
    if(candidate)await capture(p,'badge','main .page-wrap');
    await goto(p,'aventura','#field',site);
    assert.match(await text(p,'main'),/6 \/ 6 insignias/);
    const end=await snapshot(p),batch=end.data.learning.curriculumBatch01;
    assert.equal(Object.keys(batch.sessions).length,6);
    assert.equal(Object.keys(batch.tasks).length,18);
    assert.equal(Object.values(batch.tasks).reduce((n,t)=>n+t.attempts,0),24);
    assert.deepEqual([end.data.quest,end.xp,end.data.otherVersion],[0,0,start.otherVersion]);
    parity.side={attempts:24,items:18,final:sha(end.disk)};
  });
  await group(site+' · campana, prerequisite seal, contacts, wrong choice, score and seals',{save:JSON.stringify({...start,quest:4,exam:levels})},async p=>{
    const initial=await (async()=>{await goto(p,'expedicion/B2','main h2',site);return snapshot(p);})();
    const decisions=[1,2,0,2,1],seals=[];
    for(const [i,level] of regions.entries()){
      if(i<4){
        await goto(p,'expedicion/'+regions[i+1],'main h2',site);
        assert.match(await text(p,'main'),/Encargo cerrado/);
        assert.equal(await p.locator('[data-contact]').count(),0);
      }
      await goto(p,'expedicion/'+level,'.exp-journal',site);
      await p.click('.exp-destination[data-contact="second"]');await dismiss(p);
      assert.equal(await p.locator('[data-answer]').count(),0);
      const before=await snapshot(p);
      if(candidate){
        await follow(p,'academia/'+level,'.level-tabs');
        await follow(p,'expedicion/'+level,'.exp-journal');
        assert.deepEqual(await snapshot(p),before);
      }
      await p.reload();await wait(p,'.exp-notes blockquote');
      await p.click('.exp-destination[data-contact="first"]');await dismiss(p);
      const full=await snapshot(p);
      await p.click('[data-answer="'+((decisions[i]+1)%3)+'"]');
      assert.ok((await text(p,'.exp-decision [role=status]')).length>5);
      assert.deepEqual(await snapshot(p),full);
      await p.click('[data-answer="'+decisions[i]+'"]');await wait(p,'.exp-seal');
      assert.equal(await p.evaluate(()=>document.activeElement.className),'exp-seal');
      if(candidate&&i===3)await capture(p,'seal','.exp-decision');
      const saved=await snapshot(p);
      assert.equal(saved.data.expeditions[level].complete,true);
      assert.deepEqual(saved.data.expeditions[level].seen,['second','first']);
      await p.reload();await wait(p,'.exp-seal');
      assert.equal(await p.locator('[data-answer]').count(),0);
      assert.deepEqual(await snapshot(p),saved);
      assert.equal(saved.xp,initial.xp);seals.push(level);
    }
    parity.seals={seals,final:sha((await snapshot(p)).disk)};
  });
  for(const quest of [3,4])await group(site+' · historical qualification quest '+quest,{save:JSON.stringify({...start,quest,exam:{A1:74}})},async p=>{
    await goto(p,'expedicion/A1','main h2',site);
    if(quest===3){
      assert.match(await text(p,'main'),/Encargo cerrado/);
      if(candidate){
        const before=await snapshot(p);
        await follow(p,'academia/A1','.level-tabs');
        assert.match(await text(p,box),/Ver cómo abrir el encargo/);
        await follow(p,'expedicion/A1');
        assert.deepEqual(await snapshot(p),before);
      }
    }else{
      for(const k of ['first','second']){await p.click('.exp-destination[data-contact="'+k+'"]');await dismiss(p);}
      await p.click('[data-answer="1"]');
      assert.match(await text(p,'.exp-decision [role=status]'),/Supera/);
      assert.equal((await snapshot(p)).data.expeditions.A1.complete,false);
    }
  });
}

async function pauseTrip(){
  await group('Leave a real paused session for the village, return explicitly and reload the same ID',
    {save:JSON.stringify(adventure),pref:JSON.stringify(prefs('initial'))},async p=>{
      await goto(p,'mi-ruta/tema/identity','#guide-session');
      const initial=await snapshot(p);
      await p.click('#guide-session');await wait(p,'#r42-start');
      assert.equal(await p.locator(box).count(),0);
      await p.click('#r42-start');await wait(p,'[data-session-activity]');
      const id=await p.locator('[data-session-activity]').first().getAttribute('data-session-activity');
      await p.click('#r42-pause');await wait(p,'#guide-session');
      const paused=await snapshot(p);
      assert.ok(paused.session);assert.deepEqual({...paused,session:null},initial);
      await follow(p,'aventura');await follow(p,'mi-ruta/tema/identity','#guide-session');
      assert.deepEqual(await snapshot(p),paused);
      await p.click('a[href="#mi-ruta/sesion/continuar"]');await wait(p,'#r42-resume');
      await p.reload();await wait(p,'#r42-resume');await p.click('#r42-resume');
      await wait(p,'[data-session-activity]');
      assert.equal(await p.locator('[data-session-activity]').first().getAttribute('data-session-activity'),id);
      assert.deepEqual((await snapshot(p)).data,initial.data);
      report.resume={id,checkpoint:sha(paused.session),xp:paused.xp};
    });
}

async function navigate(){
  const options={save:JSON.stringify(adventure),pref:JSON.stringify(prefs('initial','past'))};
  await group('Empty traveler, dismiss onboarding without a write',{},async p=>{
    await goto(p,'academia',box);
    const before=await snapshot(p);
    await follow(p,'aventura','#profile-form');
    await dismiss(p);await p.waitForURL('**#inicio');
    assert.deepEqual(await snapshot(p),before);assert.equal(await saveCount(p),0);
  });
  await group('Read-only navigation, back/forward, route and skill preserved',options,async p=>{
    await goto(p,'academia',box);
    const before=await snapshot(p);
    await p.focus(anchor('aventura'));await p.keyboard.press('Enter');await wait(p,'#field');
    assert.ok(await p.evaluate(()=>document.activeElement===document.querySelector('main')));
    await follow(p,'academia');await p.goBack();await wait(p,'#field');
    await p.goForward();await wait(p,anchor('aventura'));
    await follow(p,'aventura');await follow(p,'mi-ruta/plan','.guide-phase');
    await follow(p,'aventura');await follow(p,'progreso',history);await load(p);
    assert.equal(await p.inputValue('#progress-theme'),'past');
    assert.equal(await p.locator('[data-suggestion]').count(),0);
    await p.selectOption('#progress-theme','identity');await p.selectOption('#progress-skill','listening');
    await follow(p,'aventura');await follow(p,'progreso',history);await load(p);
    assert.equal(await p.inputValue('#progress-theme'),'identity');
    assert.equal(await p.inputValue('#progress-skill'),'listening');
    await goto(p,'mi-ruta/tema/past','#guide-skill');
    await p.selectOption('#guide-skill','reading');
    await wait(p,'.guide-empty');await follow(p,'aventura');await follow(p,'mi-ruta/tema/past','#guide-skill');
    assert.equal(await p.inputValue('#guide-skill'),'reading');
    assert.equal(await p.inputValue('#guide-preparation'),'initial');
    assert.equal(await p.evaluate(k=>localStorage.getItem(k),prefKey),options.pref);
    assert.deepEqual(await snapshot(p),before);assert.equal(await saveCount(p),0);
    report.readOnly={xp:before.xp,disk:sha(before.disk),export:sha(JSON.stringify(before.data)),writes:await saveCount(p)};
  });
  await group('Cross-tab preference in both directions and conflicting traveler',options,async(p,c)=>{
    await goto(p,'academia',box);
    const peer=await c.newPage();await goto(peer,'inicio','main h1');
    for(const profile of ['all','initial']){
      await setPref(peer,prefs(profile,'past'));
      await p.click(anchor('aventura'));await wait(p,box+' [role=status]:not(:empty)');
      assert.equal(new URL(p.url()).hash,'#academia');
      await follow(p,'aventura');await follow(p,'academia');
    }
    const before=await snapshot(p);
    await peer.evaluate(k=>localStorage.setItem(k,JSON.stringify({version:1,name:'Otro'})),saveKey);
    await wait(p,'#save-alert:not([hidden])');
    await p.click(anchor('aventura'));await wait(p,box+' h2:text("La partida ha cambiado")');
    assert.equal(await p.locator(anchor('aventura')).count(),0);
    assert.deepEqual((await snapshot(p)).data,before.data);
    assert.equal(JSON.parse((await snapshot(p)).disk).name,'Otro');
    assert.equal(await saveCount(p),0);
  });
  await group('Replaced save, late route callback and malicious href',options,async p=>{
    let signal,release;
    const entered=new Promise(r=>signal=r),hold=new Promise(r=>release=r);
    await p.route('**/adventure-links.mjs',async r=>{signal();await hold;await r.continue().catch(()=>{});},{times:1});
    await p.goto(url('aventura'),{waitUntil:'domcontentloaded'});await entered;
    await p.evaluate(()=>{location.hash='inicio';});await wait(p,'.journal-study');
    const response=p.waitForResponse('**/adventure-links.mjs');release();await response;await frame(p);
    assert.equal(await p.locator(box).count(),0);
    await goto(p,'academia',box);
    const href=anchor('aventura');
    await p.locator(href).evaluate(a=>{a.href='https://example.invalid/';a.click();});
    assert.equal(new URL(p.url()).hash,'#academia');
    await goto(p,'aventura',box);
    await p.evaluate(async()=>{const m=await import('./store.js');m.importSave({version:1,name:'<img src=x onerror=alert(1)>',quest:1});});
    await p.click(anchor('progreso'));await wait(p,box+' h2:text("La partida ha cambiado")');
    assert.equal(new URL(p.url()).hash,'#aventura');
    const disk=(await snapshot(p)).disk;
    await p.reload();await wait(p,anchor('leccion/market-please'));
    assert.equal(await p.locator('img[src=x]').count(),0);
    await p.evaluate(()=>{window.detached=document.querySelector('.journey-links a');});
    await follow(p,'progreso',history);await p.evaluate(()=>window.detached.click());await frame(p);
    assert.equal(new URL(p.url()).hash,'#progreso');
    for(const hash of ['__proto__','constructor','academia/%22onclick%3Dalert(1)','aventura/https://example.invalid','expansion/misiones/invalid']){
      await p.evaluate(h=>{location.hash=h;},hash);await frame(p);
      assert.equal(await p.locator(box).count(),0);assert.equal(new URL(p.url()).origin,origin);
    }
    await p.evaluate(()=>{location.hash='expedicion/invalid';});await p.waitForURL('**#atlas');
    assert.equal((await snapshot(p)).disk,disk);
  });
  for(const fault of ['denied','quota','malformed'])await group('Manual access '+fault,{
    ...options,[fault]:true,...(fault==='malformed'?{save:'{bad'}:{})},async p=>{
    await goto(p,'academia',box);
    const before=await snapshot(p);
    await follow(p,'atlas');await follow(p,'academia');
    assert.deepEqual(await snapshot(p),before);assert.equal(await saveCount(p),0);
  });
  for(const fault of ['identity','pin','mixed'])await group('Unavailable guidance, manual route and explicit retry '+fault,options,async p=>{
    await goto(p,'aventura',box);
    const before=await snapshot(p);
    if(fault==='identity')await p.route('**/identity.json',r=>r.fulfill({status:404,body:''}),{times:2});
    else await p.evaluate(bad=>{const el=document.querySelector('meta[name="eo-guided-candidate"]');window.pin=el.content;el.content=bad==='pin'?'':'0'.repeat(40)+window.pin.slice(40);},fault);
    await follow(p,'mi-ruta/plan','#guide-retry');
    assert.equal(await p.locator('#guide-session').count(),0);

    await follow(p,'aventura');await follow(p,'leccion/first-hello','#begin');await follow(p,'aventura');
    await follow(p,'mi-ruta/plan','#guide-retry');
    if(fault!=='identity')await p.evaluate(()=>{document.querySelector('meta[name="eo-guided-candidate"]').content=window.pin;});
    await p.click('#guide-retry');await wait(p,'.guide-phase');
    assert.deepEqual(await snapshot(p),before);
  });
  await group('Revoked registry stays closed across a trip until retry',options,async p=>{
    await goto(p,'progreso',history);await load(p);await p.selectOption('#progress-theme','identity');await wait(p,'#progress-practice');
    await p.evaluate(async()=>{
      const registry=await (await import('./learning/activity-registry.mjs')).loadActivityRegistry();
      const task=registry.entries.find(x=>!Object.isFrozen(x.task)).task, old=task.prompt;
      task.prompt='changed';document.querySelector('#progress-practice').click();task.prompt=old;
    });
    await wait(p,'#progress-guide-load:text("Reintentar")');
    await follow(p,'aventura');await follow(p,'mi-ruta/plan','#guide-retry');
    await p.click('#guide-retry');await wait(p,'.guide-phase');
  });
  await group('Prepared offline return and damaged package',{...options,sw:true},async(p,c)=>{
    await goto(p,'progreso',history);
    const before=await snapshot(p);
    await p.click('#offline-prepare:enabled');
    await p.getByText('Paquete offline preparado:',{exact:false}).waitFor({timeout:150000});
    await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await c.setOffline(true);await p.reload();await wait(p,history);
    await follow(p,'aventura');await follow(p,'mi-ruta/plan','.guide-phase');
    await follow(p,'aventura');await p.reload();await wait(p,box);
    await p.evaluate(async head=>{
      const cache=await caches.open((await caches.keys()).find(k=>k.startsWith('english-odyssey-offline:')));
      await cache.delete(new URL('learning/delivery/'+head+'/identity.json',location.href));
    },report.head);
    await follow(p,'mi-ruta/plan','#guide-retry');await follow(p,'aventura');
    await follow(p,'leccion/market-please','#begin');assert.deepEqual(await snapshot(p),before);
    await follow(p,'aventura');await follow(p,'mi-ruta/plan','#guide-retry');await c.setOffline(false);
    await p.click('#guide-retry');await wait(p,'.guide-phase');assert.deepEqual(await snapshot(p),before);
  });
}
async function layouts(){
  await group('Reflow, zoom, touch targets, keyboard and axe on new regions',{save:JSON.stringify(adventure)},async p=>{
    await goto(p,'inicio','main h1');
    await p.addScriptTag({path:createRequire(import.meta.url).resolve('axe-core/axe.min.js')});
    for(const route of ['inicio','academia','aventura','mi-ruta/plan','progreso','expansion/misiones','expedicion/A1']){
      const panel=route==='inicio'?'.journal-study':box;
      await goto(p,route,panel);
      for(const width of [320,390,768,1280]){
        await p.setViewportSize({width,height:width===768?390:844});await frame(p);
        const geometry=await p.evaluate(sel=>{
          const el=document.querySelector(sel),targets=el.matches('a')?[el]:[...el.querySelectorAll('a')];
          return {width:innerWidth,scroll:document.documentElement.scrollWidth,links:targets.length,
            small:targets.filter(a=>a.getBoundingClientRect().height<43||!a.innerText.trim()).map(a=>a.outerHTML.slice(0,105)),
            overflow:el.scrollWidth>el.clientWidth+1};
        },panel);
        report.layout.push({route,...geometry});
        assert.ok(geometry.scroll<=width&&geometry.links>0&&!geometry.overflow,JSON.stringify({route,...geometry}));
        assert.deepEqual(geometry.small,[]);
        if(width===390||width===320&&route==='aventura'||width===1280&&route==='academia')await capture(p,route.replaceAll('/','-')+'-'+width,panel);
        const audit=await p.evaluate(async sel=>{
          const {violations,incomplete,passes}=await window.axe.run(sel);
          return {violations:violations.map(v=>[v.id,v.nodes.map(n=>n.target)]),incomplete:incomplete.map(v=>v.id),passed:passes.length};
        },panel);
        report.axe.push({route,width,...audit});assert.deepEqual(audit.violations,[]);
      }
    }
    await p.setViewportSize({width:768,height:844});await goto(p,'aventura',box);
    await p.evaluate(()=>{document.documentElement.style.zoom='200%';});await frame(p);
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await capture(p,'zoom',box);
  });
}

// Two isolated journeys per observation. The direct task follows the earlier
// objectives -> plan protocol. It never benefits from progress/history loading.
async function measure(){
  const stageNames=pairedR60?['direct','filter']:['home','academy','village','prepare','back','direct','filter'];
  for(const limited of [false,true])for(let n=1;n<=3;n++)for(const site of n===2?['candidate','baseline']:['baseline','candidate']){
    const rows=['cold','warm'].map(temperature=>({limited,n,site,temperature}));
    for(const direct of (pairedR60?[true]:[false,true])){
      const {p,c}=await tab({save:JSON.stringify(adventure),pref:JSON.stringify(prefs('all'))});
      const session=await c.newCDPSession(p);
      p.setDefaultTimeout(90000);
      try{
        await session.send('Network.enable');await session.send('Network.setCacheDisabled',{cacheDisabled:true});
        if(direct)await goto(p,'inicio','main h1',site);
        if(limited)await session.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,
          uploadThroughput:93750,connectionType:'cellular3g'});
        let started=0;
        session.on('Network.requestWillBeSent',()=>{started++;});
        const timing=async(fn,documentLoad=false,settle=null)=>{
          await p.evaluate(()=>performance.clearResourceTimings());
          const before=(await session.send('Runtime.getHeapUsage')).usedSize;
          const initial=started;
          const t=performance.now();await fn();const ready=performance.now();await frame(p);const visual=performance.now();
          // Resource Timing records completion, even if the request began on
          // the previous screen. Charge late plan assets to their own stage
          // without moving the content or two-frame timestamps.
          if(settle)await settle();
          const settled=performance.now();
          const after=(await session.send('Runtime.getHeapUsage')).usedSize;
          const entries=await p.evaluate(nav=>{
            const items=performance.getEntriesByType('resource');
            const data=items.filter(r=>r.name.includes('/learning/delivery/'));
            const total=nav?items.concat(performance.getEntriesByType('navigation')):items;
            const sum=(list,k)=>list.reduce((s,r)=>s+r[k],0);
            return {requests:items.length,document:nav?1:0,body:sum(total,'encodedBodySize'),bytes:sum(total,'transferSize'),
              delivery:data.length,deliveryBody:sum(data,'encodedBodySize'),deliveryBytes:sum(data,'transferSize'),
              heavy:items.filter(r=>/learning\/delivery|\/bank(?:-model\.mjs|\.js)|\.mp3$/.test(r.name)).length};
          },documentLoad);
          return {ms:ready-t,visualMs:visual-t,settledMs:settled-t,started:started-initial,heapBefore:before,heapAfter:after,...entries};
        };
        const hasBridge=pairedR45 || site==='candidate';
        const advance=async(hash,ready,useBridge=false)=>{
          await p.evaluate(({hash,click})=>{
            if(click)document.querySelector('.journey-links a[href="#'+hash+'"]').click();
            else location.hash=hash;
          },{hash,click:useBridge&&hasBridge});
          await p.waitForFunction(([h,s,bridge])=>location.hash==='#'+h&&document.querySelector(s)&&
            (!bridge||!!document.querySelector('.journey-links')),[hash,ready,hasBridge&&!direct&&hash!=='inicio']);
        };
        for(const row of rows){
          const cold=row.temperature==='cold';
          if(direct){
            await advance('mi-ruta/objetivos','#guide-goals');
            row.direct=await timing(()=>advance('mi-ruta/plan','.guide-phase'),false,async()=>{
              await p.waitForFunction(candidate=>{
                const book=document.querySelector('.guide-start img');
                return book?.complete&&book.naturalWidth>0&&(!candidate||document.querySelector('.journey-links'));
              },hasBridge);
            });
            assert.equal(row.direct.delivery,cold?23:0);
            await advance('mi-ruta/tema/identity','[data-guide-preview]');
            row.filter=await timing(()=>p.evaluate(()=>{
              const el=document.querySelector('#guide-skill');el.value='reading';el.dispatchEvent(new Event('change',{bubbles:true}));
            }));
            assert.equal(row.filter.requests,0);
            assert.equal(row.filter.started,0);
            row.ids=await p.locator('[data-guide-preview]').evaluateAll(nodes=>nodes.map(el=>el.dataset.guidePreview));
            assert.equal(row.ids.length,3);
          }else{
            row.home=await timing(()=>cold?goto(p,'inicio','.journal',site):advance('inicio','.journal'),cold);
            row.academy=await timing(()=>advance('academia','.thematic-academy'));
            row.village=await timing(()=>advance('aventura','#field',true));
            row.prepare=await timing(()=>advance('mi-ruta/plan','.guide-phase',true));
            row.back=await timing(()=>advance('aventura','#field',true));
            assert.equal(row.prepare.delivery,cold?23:0);
            for(const stage of ['home','academy','village','back'])assert.equal(row[stage].heavy,0);
          }
        }
      }finally{await c.close();}
    }
    report.samples.push(...rows);
    console.log('R45 timing',site,n,limited,rows.map(row=>stageNames.map(k=>Math.round(row[k].ms))));
  }
  assert.equal(report.samples.length,24);assert.equal(new Set(report.samples.map(r=>r.ids.join(','))).size,1);
  report.summary=[];
  for(const site of ['baseline','candidate'])for(const limited of [false,true])for(const temperature of ['cold','warm']){
    const rows=report.samples.filter(r=>r.site===site&&r.limited===limited&&r.temperature===temperature);
    assert.equal(rows.length,3);
    const group={site,limited,temperature};
    for(const k of stageNames)group[k]=Object.fromEntries(Object.keys(rows[0][k]).map(field=>{
      const [min,median,max]=rows.map(r=>r[k][field]).sort((a,b)=>a-b);
      return [field,{min,median,max}];
    }));
    report.summary.push(group);
  }
  ok(pairedR60?'24 paired direct cold/warm observations, no filter fetch and matching IDs':'24 paired route observations and isolated direct openings, no speculative catalog or audio');
}

try{
  if(!pairedR45){
    await play('baseline');
    await play('candidate');
    assert.deepEqual(report.parity.candidate,report.parity.baseline);
    await pauseTrip();
    await navigate();
    await layouts();
  }
  await measure();
  assert.deepEqual(report.errors,[]);
  assert.deepEqual(report.external,[]);
  await writeFile(join(out,pairedR60?'r61-journeys.json':pairedR47?'r50-journeys.json':pairedR46?'r47-journeys.json':pairedR45?'r46-journeys.json':'r45-browser.json'),JSON.stringify(report,null,2)+'\n');
  console.log('PASS R4.5 Chromium',report.chromium,report.head,report.checks.length,'groups',report.axe.length,'axe',report.layout.length,'layouts');
}finally{
  await browser.close();server.close();
}
