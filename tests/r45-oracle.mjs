// R4.5 checks packaged artifacts, using file transport and a synthetic Storage boundary.
// The expected mission, contact and item sets below are independent of the rendered UI.
import assert from 'node:assert/strict';
import {readFileSync as read,writeFileSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';

const hash=data=>createHash('sha256').update(data).digest('hex');
const now=1780000000000, target='inventory-legacy-first-hello-1';
const luz={version:1,name:'Luz',level:'B2',quest:3,completed:{'first-hello':100},exam:{B1:90},
  attempts:{'first-hello':{right:4,total:4}},otherVersion:{keep:[false,'field']}};
const key='englishOdyssey.save.v1';
async function inspect(dir,prior) {
  const root=resolve(dir),manifest=read(join(root,'../RELEASE_MANIFEST.json')),head=JSON.parse(manifest).sourceCommit;
  if(prior)assert.equal(hash(manifest),'cc0fb17da1fa836f1929627cf8523e9245d39a028cf0cc7307e79c0eec3b316e');
  const pin=read(join(root,'index.html'),'utf8').match(/name="eo-guided-candidate" content="([^"]+)"/)[1];
  assert.equal(pin.split('.')[0],head);
  const disk=new Map([[key,JSON.stringify(luz)]]);
  globalThis.localStorage={getItem:k=>disk.get(k)??null,setItem:()=>assert.fail('unexpected persistence')};
  globalThis.document={addEventListener(){},querySelector:s=>s.includes('meta')?{content:pin}:null};
  globalThis.fetch=async(url,opt={})=>{opt.signal?.throwIfAborted();return new Response(read(new URL(url)));};
  const imp=p=>import(pathToFileURL(join(root,p)).href);
  const [store,{getGuidance},{loadActivityRegistry},{selection},{questIds,questTasks,questPlace,questSession,questPolicy,questDone},{quests},{expeditionLink},{lessons}]=await Promise.all([
    'store.js','learning/guided-bootstrap.mjs','learning/activity-registry.mjs','learning/progress-view.mjs',
    'academy/village-quest-model.mjs','world.js','expeditions.js','curriculum.js'].map(imp));
  const [view,registry]=await Promise.all([getGuidance(new AbortController().signal),loadActivityRegistry()]);
  const unpack=name=>gunzipSync(read(join(root,'learning/delivery',head,name+'.gz'))).toString();
  const {themes}=JSON.parse(unpack('R3_THEMATIC_PLAN.json'));
  const matrix=unpack('R3_ACTIVITY_MATRIX.jsonl').trim().split('\n').map(x=>JSON.parse(x));
  const theme=id=>themes.find(t=>t.id===id);
  const eligible=matrix.filter(m=>m.assessment.mode==='automatic'&&!m.assessment.isAssessment&&
    theme('identity').catalogueTaskIds.includes(m.id)&&registry.get(m.id).skill==='listening');
  assert(eligible.some(m=>m.id===target)&&eligible.length>1);
  const describe=()=>JSON.stringify([store.exportSave(),store.xp(),[...disk]]);
  const {state}=store;
  assert.equal(store.xp(),165);
  assert.deepEqual(store.exportSave().otherVersion,luz.otherVersion);
  function put(save,{id,source},last=true,days=0) {
    const scope=source==='bank'?'curriculumBank':['batch01','sideQuests'].includes(source)?'curriculumBatch01':'unifiedEvidence';
    const area=(save.learning??={})[scope]??={};
    (area.tasks??={})[id]={attempts:3,correct:last?3:2,last,mode:'auto',source,at:now-days*86400000};
  }
  for(const m of eligible)if(m.id!==target)put(state,m);
  const before=describe(),cases={};
  const inspectCase=(fixture,name,reason)=>{
    const raw=JSON.stringify(fixture),result=view.progress('identity',fixture,'listening','all',now);
    const html=selection(result,false);
    assert.equal(result.selected,eligible.length);
    assert.equal(JSON.stringify(fixture),raw);
    const r=result.recommendations[0];
    assert.equal(r.reason,reason);
    if(name!=='empty')assert.deepEqual([r.id,result.available],[target,1]);
    if(reason==='new'){
      assert.equal(r.reasonCode,'insufficient-item-evidence');
      assert.equal(html.includes('Nueva para ti'),prior);
      assert.equal(html.includes('Sin evidencia individual suficiente'),!prior);
    }else assert(html.includes(reason==='retry'?'Refuerza un error anterior':'Repaso pendiente'));
    cases[name]={...result,recommendations:result.recommendations.map(({id,reason,reasonCode})=>[id,reason,reasonCode])};
    return html.match(/data-suggestion="[^"]+">\s*<b>([^<]+)/)[1];
  };
  const label=inspectCase(state,'aggregate','new');
  assert.equal(cases.aggregate.completed,eligible.length-1);
  assert.equal(cases.aggregate.consolidated,eligible.length-1);
  for(const [reason,last,days] of [['retry',false,0],['review',true,9]]){
    const s=structuredClone(state);put(s,eligible.find(m=>m.id===target),last,days);
    inspectCase(s,reason,reason);
  }
  inspectCase(store.restore({version:1}),'empty','new');
  assert.equal(describe(),before);
  assert.equal(disk.get(key),JSON.stringify(luz));
  console.log(prior?'RED':'GREEN',label,JSON.stringify(cases.aggregate));
  const evidence={head,manifest:hash(manifest),label,cases,now,eligible:eligible.map(m=>m.id),xp:store.xp(),unchanged:true};
  const anchors={identity:['first-hello',1],shopping:['market-please',2],travel:['find-the-well',3],
    routines:['kingdom-timetable',2],past:['valley-footprints',4],argument:['city-floodgate',5]};
  for(const [name,[module,phase]] of Object.entries(anchors)){
    assert.equal(theme(name).phase,phase);
    assert(theme(name).anchors.includes(module));
    assert(lessons.some(l=>l.id===module));
  }
  assert(theme('argument').anchors.includes('highlands-agreement'));
  assert(lessons.some(l=>l.id==='citadel-evidence'));
  assert(!themes.some(t=>t.anchors.includes('citadel-evidence')));
  const places=['lina','market','well','bell'];
  assert.deepEqual(quests.map(x=>x.place),places);
  const levels=['A1','A2','B1','B1+','B2'];
  const states=[];
  for(let quest=0;quest<=4;quest++)for(let seals=0;seals<=5;seals++){
    const expeditions=Object.fromEntries(levels.slice(0,seals).map(level=>[level,{complete:true,seen:['first','second']}]));
    const s=store.restore({version:1,quest,expeditions,duel:{turn:1,energy:1,hintUsed:true,hintTurn:0,wrong:[2]}});
    assert.equal(s.duel?.turn??null,quest===3?1:null);
    Object.assign(state,s);
    const start=describe(),actions=[];
    assert.equal(store.xp(),quest*25);
    for(const [i,level] of levels.entries()){
      const status=quest<4||i>seals?'Ver cómo abrir el encargo':i<seals?'Ver sello del atlas':'Entrar en el encargo';
      const html=expeditionLink(level);
      assert(html.includes(status)&&html.includes('href="#expedicion/'+level+'"'));
      actions.push(status);
    }
    assert.equal(expeditionLink('__proto__'),'');
    assert.equal(describe(),start);
    states.push({quest,seals,actions,xp:store.xp()});
  }
  const sides=[];
  const modules=['u01-l02','u01-l03','u02-l02','u02-l03','u03-l01','u03-l02'].map(s=>'eo-pre-a1-'+s);
  assert.deepEqual(questIds,modules);
  assert.equal(matrix.filter(m=>m.source==='sideQuests').length,18);
  for(const [n,id] of modules.entries()){
    const npc=['lina','lina','market','market','market','lina'][n];
    const t=theme(n<2?'identity':'shopping'),items=questTasks(id);
    assert.equal(questSession(id),'village-side-'+id);
    assert.equal(questPlace(id),npc);
    const self=n===0||n===3;
    assert.deepEqual(questPolicy(id),{autoTotal:self?2:3,autoCorrectMin:self?2:3,manualRequired:self});
    assert.equal(items.length,3);
    const ids=[];
    for(const [i,task] of items.entries()){
      const key='village-side-'+id+'-'+(i+1), m=matrix.find(m=>m.id===key);
      assert.equal(task.id,key);
      assert(t.catalogueTaskIds.includes(key));
      assert.deepEqual([m.source,m.reference.moduleId,m.reference.index,m.assessment.mode],
        ['sideQuests',id,i,self&&i===2?'self-rubric':'automatic']);
      assert.equal(m.automation.eligibility.eligibleForAutomaticSelection,!(self&&i===2));
      ids.push(key);
    }
    for(const passed of [undefined,false,true,'true']){
      const data=passed===undefined?{}:{['village-side-'+id]:{passed}};
      assert.equal(questDone(data,id),passed===true);
    }
    sides.push({npc,id,ids,theme:t.id,self});
  }
  Object.assign(evidence,{states,sides,anchors});

  return evidence;
}
const baseline=await inspect(process.argv[2],true);
if(process.argv[3]){
  const candidate=await inspect(process.argv[3],false);
  for(const k of ['now','cases','eligible','xp','unchanged','states','sides','anchors'])assert.deepEqual(candidate[k],baseline[k]);
  writeFileSync(process.argv[4],JSON.stringify({baseline,candidate},null,2)+'\n');
}
