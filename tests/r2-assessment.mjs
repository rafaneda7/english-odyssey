import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildActivityRegistry} from '../dist/learning/activity-registry.mjs';
import {assessActivity} from '../dist/learning/assessment-engine.mjs';
import {normalize} from '../dist/common.js';
import {gradeControlled,scoreRubric} from '../dist/academy/expansion-model.mjs';
import {evaluateProduction} from '../dist/academy/everyday-model.mjs';
const root=new URL('../dist/curriculum/expansion/batch-01/',import.meta.url);
const registry=await buildActivityRegistry(p=>JSON.parse(readFileSync(new URL(p,root),'utf8')));
// Characterized rc.2 legacy spelling policy, deliberately independent of the adapter.
const variants={colour:'color',colours:'colors',coloured:'colored',favourite:'favorite',favourites:'favorites',neighbour:'neighbor',neighbours:'neighbors',centre:'center',centres:'centers',theatre:'theater',grey:'gray',travelled:'traveled',travelling:'traveling',traveller:'traveler',travellers:'travelers',organise:'organize',organised:'organized'};
function priorLegacy(t,response){const key=t.kind==='write'?s=>normalize(s).split(' ').map(w=>Object.hasOwn(variants,w)?variants[w]:w).join(' '):normalize;return t.answers.some(a=>key(a)===key(response));}
let automatic=0,rubrics=0,comparisons=0;
function compare(t,policy,response,expected){const result=assessActivity(t,response,policy);assert.deepEqual(result,typeof expected==='boolean'?{mode:'automatic',met:expected,points:expected?1:0,max:1}:{mode:'self-rubric',...expected});comparisons++;}
for(const entry of registry.entries){
 const t=entry.task;
 if(entry.assessmentMode==='self-rubric'){
  for(const selection of [[],[0],[0,0,-1,999],t.rubric.map((_,i)=>i)]){
   const expected=scoreRubric(t,selection);compare(t,'self-rubric',selection,expected);
   if(entry.source==='everyday')assert.deepEqual(evaluateProduction(t,selection),expected);
  }
  assert.throws(()=>assessActivity(t,'free text','controlled'));rubrics++;continue;
 }
 automatic++;
 const policy=entry.grading==='legacy-normalized'?'legacy-normalized':'controlled',prior=policy==='legacy-normalized'?priorLegacy:gradeControlled;
 for(const a of t.answers){compare(t,policy,a,prior(t,a));if(typeof a==='string')for(const v of ['  '+a.toUpperCase()+'!  ',a.replace(/'/g,'’')])compare(t,policy,v,prior(t,v));}
 for(const v of [...(t.options??[]),'wrong answer',null,[],{}])compare(t,policy,v,prior(t,v));
 if(t.grading==='token_sequence')compare(t,policy,[...t.answers[0]].reverse(),prior(t,[...t.answers[0]].reverse()));
 if(t.grading==='all_pairs')compare(t,policy,{...t.answers[0],unexpected:'extra'},false);
}
for(const t of Object.values(registry.legacyExams).flat())for(const response of [...t.answers,...(t.options??[]),'incorrect'])compare(t,'legacy-normalized',response,priorLegacy(t,response));
assert.equal(automatic,2073);assert.equal(rubrics,327);
compare({kind:'write',answers:['The colour is grey.']},'legacy-normalized','The color is gray!',true);
compare({kind:'choice',answers:['Red']},'legacy-exact','red',false);
assert.throws(()=>assessActivity({answers:['x']},'x','human'));
console.log('PASS R2 assessment parity: '+automatic+' automatic, '+rubrics+' self-rubric, 24 historic exam questions; '+comparisons+' comparisons');
