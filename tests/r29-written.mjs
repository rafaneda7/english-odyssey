import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildActivityRegistry} from '../dist/learning/activity-registry.mjs';
import {assessActivity} from '../dist/learning/assessment-engine.mjs';
import {normalize} from '../dist/common.js';
const root=new URL('../dist/curriculum/expansion/batch-01/',import.meta.url),r=await buildActivityRegistry(p=>JSON.parse(readFileSync(new URL(p,root),'utf8')));
const entries=[...r.entries.filter(e=>e.grading==='legacy-normalized'),...Object.entries(r.legacyExams).flatMap(([k,ts])=>ts.map((t,i)=>({source:'exam',id:k+'-'+i,task:t})))].filter(e=>!e.task.options?.length);
const spelling={colour:'color',colours:'colors',coloured:'colored',favourite:'favorite',favourites:'favorites',neighbour:'neighbor',neighbours:'neighbors',centre:'center',centres:'centers',theatre:'theater',grey:'gray',travelled:'traveled',travelling:'traveling',traveller:'traveler',travellers:'travelers',organise:'organize',organised:'organized'};
const key=(t,v)=>t.kind==='write'?normalize(v).split(' ').map(w=>Object.hasOwn(spelling,w)?spelling[w]:w).join(' '):normalize(v);
let comparisons=0;for(const {task:t} of entries)for(const input of [...t.answers.flatMap(a=>[a,'  '+a.toUpperCase()+'!  ']),'','R29 intentionally incorrect']){
 const expected=t.answers.some(a=>key(t,a)===key(t,input.trim()));
 assert.equal(assessActivity(t,input.trim(),'legacy-normalized').met,expected);comparisons++;
}assert.equal(comparisons,326);console.log('PASS R2.9 written flow: 326 comparisons of unchanged historical normalization');
