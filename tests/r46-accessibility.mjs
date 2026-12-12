import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
import {platform,release} from 'node:os';
import {createRequire} from 'node:module';
import {join} from 'node:path';
import {openLab,sha,recorderRoute,summary} from './r46-harness.mjs';
import {testRecorder} from './r46-recorder.mjs';

const lab=await openLab(),R=lab.report;
Object.assign(R,{pairs:[],layout:[],scans:[],screens:[],focus:[],modes:[]});
const axePath=createRequire(import.meta.url).resolve('axe-core/axe.min.js');
const note='#verb-results article:nth-child(79) > div > p:nth-child(7)';
const seal='.region-card .level-seal';
R.environment={platform:platform(),kernel:release(),node:process.version,playwright:createRequire(import.meta.url)('playwright/package.json').version,axe:createRequire(import.meta.url)('axe-core/package.json').version};
const targets=[[recorderRoute,summary],['irregulares',note],['atlas',seal]];
function metrics(el){
  const rgb=color=>color.match(/[\d.]+/g)?.map(Number);
  const luminance=c=>c.slice(0,3).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;}).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
  const layer=(front,back)=>front.slice(0,3).map((v,i)=>v*(front[3]??1)+back[i]*(1-(front[3]??1)));
  const css=getComputedStyle(el),colors=[],layers=[];
  let solid=false;
  for(let n=el;n;n=n.parentElement){
    const s=getComputedStyle(n),bg=rgb(s.backgroundColor);
    layers.push({tag:n.tagName,color:s.backgroundColor,image:s.backgroundImage,opacity:s.opacity});
    if(!bg||s.backgroundImage!=='none'||s.opacity!=='1')break;
    colors.push(bg);
    if((bg[3]??1)===1){solid=true;break;}
  }
  const bg=solid?colors.reverse().reduce((back,front)=>layer(front,back),[255,255,255]):null;
  const ratio=(c,b)=>{const a=luminance(c),z=luminance(b);return (Math.max(a,z)+.05)/(Math.min(a,z)+.05);};
  const r=el.getBoundingClientRect(),fg=rgb(css.color);
  const nearest=[...document.querySelectorAll('button:not(:disabled),a[href],input,select,textarea,summary')].filter(n=>n!==el&&n.getClientRects().length).map(n=>{
    const b=n.getBoundingClientRect(),dx=Math.max(b.left-r.right,r.left-b.right,0),dy=Math.max(b.top-r.bottom,r.top-b.bottom,0);
    return {tag:n.tagName,gap:Math.hypot(dx,dy),box:[b.width,b.height]};
  }).sort((a,b)=>a.gap-b.gap)[0];
  return {text:el.textContent.slice(0,90),box:[r.x,r.y,r.width,r.height],line:css.lineHeight,font:css.fontSize,min:css.minHeight,display:css.display,color:css.color,background:bg,layers,contrast:bg?ratio(layer(fg,bg),bg):null,outline:css.outline,focusRingContrast:bg&&rgb(css.outlineColor)?ratio(rgb(css.outlineColor),bg):null,nearest};
}
async function scan(p){
  if(!await p.evaluate(()=>!!window.axe)) await p.addScriptTag({path:axePath});
  return p.evaluate(async()=>{
    const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
    const rows=x=>x.map(i=>({id:i.id,targets:i.nodes.map(n=>n.target),examples:i.nodes.slice(0,2).map(n=>n.failureSummary)}));
    return {violations:rows(r.violations),incomplete:rows(r.incomplete),passes:r.passes.length};
  });
}
async function shot(p,file,locator){
  const bytes=locator?await locator.screenshot({animations:'disabled'}):await p.screenshot({animations:'disabled'});
  await writeFile(join(lab.out,file),bytes);
  R.screens.push({file,bytes:bytes.length,sha256:sha(bytes)});
}
const viewports=[[320,640],[390,844],[768,900],[1280,800],[844,390]];
try{
  for(const site of ['baseline','candidate']){
    const {p,c}=await lab.tab({viewport:{width:320,height:640}});
    try{
      R.device=await p.evaluate(()=>({platform:navigator.platform,dpr:devicePixelRatio}));
      for(const [route,selector] of targets){
        await lab.go(p,site,route,selector);
        const el=p.locator(selector).first();await el.scrollIntoViewIfNeeded();
        const measure=async state=>{
          const m=await el.evaluate(metrics);
          assert(m.contrast>=4.5,site+' '+route+' '+JSON.stringify(m));
          R.pairs.push({site,route,selector,state,...m});
        };
        await measure('normal');
        if(selector===summary){
          await el.hover();await measure('hover');await p.mouse.down();await measure('pointer-active');await p.mouse.up();
          await p.keyboard.press('Tab');await el.focus();await measure('keyboard-focus');
          await el.evaluate(n=>n.parentElement.open=false);
          const ax=await el.ariaSnapshot(),result=await scan(p);
          R.scans.push({site,route,width:320,state:'collapsed',summaryAX:ax,...result});
          const box=await el.boundingBox();
          if(site==='candidate'){assert(box.width>=24&&box.height>=44);assert.deepEqual(result.violations,[]);}
          await p.keyboard.press('Space');assert(await p.locator('#record-start').isVisible());
          assert((await el.ariaSnapshot()).includes('Grabadora'));
          const expanded=await scan(p);R.scans.push({site,route,width:320,state:'expanded',...expanded});
          if(site==='candidate')assert.deepEqual(expanded.violations,[]);
          await shot(p,'r46-recorder-'+site+'.png',p.locator('#speaking-recorder'));
          await el.focus();await p.keyboard.press('Enter');assert(await p.locator('#record-start').isHidden());
        }else{
          await el.hover();await measure('hover');
          if(selector===note && site==='candidate')assert((await el.boundingBox()).width>210);
          if(site==='candidate')await shot(p,'r46-'+route+'-320.png',selector===note?el.locator('xpath=../..'):el.locator('xpath=..'));
        }
      }
    }finally{await c.close();}
  }
  for(const [width,height] of viewports){
    const {p,c}=await lab.tab({viewport:{width,height},hasTouch:width<691});
    try{
      const routes=[['inicio','#hamb','.journal'],['irregulares','#verb-search','#verb-results'],['atlas','.region-card a','.region-cards'],[recorderRoute,summary,'#speaking-recorder'],['mi-ruta/plan','.guide-phase a','.guide-phase'],['progreso','#progress-guide-load','#offline-prepare'],['aventura','#field','#field']];
      for(const [route,control,ready] of routes){
        await lab.go(p,'candidate',route,ready);
        const fits=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
        assert(fits,route+' at '+width);
        let el=p.locator(control).first();if(!await el.isVisible())el=p.locator('#profile');
        await el.focus();await el.scrollIntoViewIfNeeded();
        const geometry=await el.evaluate(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e),x=r.x+r.width/2,y=r.y+r.height/2;return {width:r.width,height:r.height,focus:document.activeElement===e,outline:s.outline,covered:!e.contains(document.elementFromPoint(x,y))};});
        assert(geometry.width>=24 && geometry.height>=24,route+' '+JSON.stringify(geometry));
        assert(geometry.focus&&!geometry.covered,route+' focus');
        R.layout.push({route,width,height,control:await el.getAttribute('id')||control,...geometry});
        if(route==='irregulares'||route==='atlas'||route===recorderRoute||route==='mi-ruta/plan'){
          const result=await scan(p);R.scans.push({site:'candidate',route,width,state:'page',...result});assert.deepEqual(result.violations,[],route+' '+width);
        }
      }
      if(width===320){
        await lab.go(p,'candidate','inicio','.journal');await p.locator('#hamb').focus();await p.keyboard.press('Enter');
        assert.equal(await p.locator('#hamb').getAttribute('aria-expanded'),'true');
        await p.keyboard.press('Tab');await p.keyboard.press('Shift+Tab');await p.keyboard.press('Escape');
        assert.equal(await p.evaluate(()=>document.activeElement.id),'hamb');
        await p.locator('#profile').tap();await p.waitForSelector('#modal[open]');await p.keyboard.press('Tab');await p.keyboard.press('Escape');
        assert.equal(await p.evaluate(()=>document.activeElement.id),'profile');R.focus.push('mobile menu, Tab/Shift+Tab, Escape, profile dialog and returned focus');
        await lab.go(p,'candidate',recorderRoute,summary);await p.locator(summary).tap();assert(await p.locator('#record-start').isVisible());
        await p.evaluate(()=>document.documentElement.style.fontSize='200%');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        R.modes.push('320 CSS px, root text 200%, expanded recorder');
      }
    }finally{await c.close();}
  }
  const {p,c}=await lab.tab({viewport:{width:320,height:256},forcedColors:'active',reducedMotion:'reduce'});
  try{
    await lab.go(p,'candidate',recorderRoute,summary);
    await p.keyboard.press('Tab');await p.locator(summary).focus();
    R.forced=await p.locator(summary).evaluate(el=>({motion:matchMedia('(prefers-reduced-motion: reduce)').matches,forced:matchMedia('(forced-colors: active)').matches,outline:getComputedStyle(el).outline,transition:getComputedStyle(el).transitionDuration,fit:document.documentElement.scrollWidth<=innerWidth+1}));
    assert(R.forced.motion&&R.forced.forced&&R.forced.fit&&R.forced.outline.includes('solid')&&R.forced.transition==='0s');
    await shot(p,'r46-forced-focus.png',p.locator('#speaking-recorder'));
    R.modes.push('1280×1024 at 400% viewport equivalent (320×256), forced colors and reduced motion; physical zoom and screen reader not exercised');
  }finally{await c.close();}
  const languageTab=await lab.tab({viewport:{width:320,height:640}});
  try{
    const page=languageTab.p;
    await lab.go(page,'candidate','mi-ruta/tema/identity','[data-guide-preview]');
    R.languages=await page.evaluate(()=>{
      const sample=document.querySelector('[data-guide-preview] p');
      return {
        page:document.documentElement.lang,
        english:[...document.querySelectorAll('.guide-resource [lang="en"]')].map(e=>e.textContent),
        title:sample.querySelector('[lang="en"]')?.textContent,
        full:sample.textContent,
        surrounding:sample.closest('[lang]').lang
      };
    });
    assert.equal(R.languages.page,'es');
    assert.equal(R.languages.surrounding,'es');
    assert(R.languages.english.includes('Present Simple'));
    assert.equal(R.languages.title,'Numbers, names and simple questions');
    assert.equal(R.languages.full,'Numbers, names and simple questions — Pregunta por un número de habitación.');
  }finally{await languageTab.c.close();}
  R.recorder=await testRecorder(lab);
  await lab.save('r46-accessibility.json');
  console.log('PASS R4.6 accessibility',R.chromium,R.layout.length,'layout states',R.scans.length,'document scans',R.recorder);
}finally{await lab.close();}
