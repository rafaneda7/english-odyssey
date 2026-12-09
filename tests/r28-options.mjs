import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildActivityRegistry} from '../dist/learning/activity-registry.mjs';
import {assessActivity} from '../dist/learning/assessment-engine.mjs';
const root=new URL('../dist/curriculum/expansion/batch-01/',import.meta.url),r=await buildActivityRegistry(p=>JSON.parse(readFileSync(new URL(p,root),'utf8')));
const entries=[...r.entries.filter(e=>e.grading==='legacy-normalized'),...Object.entries(r.legacyExams).flatMap(([k,ts])=>ts.map((t,i)=>({source:'exam',id:k+'-'+i,task:t})))].filter(e=>e.task.options?.length);
const expected=[["alphabet-phonics-g4","/θ/"],["alphabet-phonics-g4","/ʃ/"],["nouns-plurals-g4","the childrens' toys"],["nouns-plurals-g4","the childrens toys"],["writing-basics-g1","i speak Spanish."],["writing-basics-g1","I speak spanish."],["writing-basics-g2","monday"],["writing-basics-g2","MonDay"],["writing-basics-g3","book's"],["writing-basics-g4","Its"],["writing-basics-g5","¿Where are you from?"],["writing-basics-g5","Where are you from."]];
const observed=[];let options=0;
for(const {id,task:t} of entries){
 assert.ok(t.options.some(o=>t.answers.includes(o)),id+' authored correct option');
 for(const option of t.options){
  const before=assessActivity(t,option,'legacy-normalized').met,after=assessActivity(t,option,'legacy-exact').met;
  assert.equal(after,t.answers.includes(option));if(before!==after){assert.equal(before,true);assert.equal(after,false);observed.push([id,option]);}options++;
 }
}
assert.equal(entries.length,377);
assert.deepEqual(observed.sort(),expected.sort());
console.log('PASS R2.8 option selection: '+entries.length+' tasks, '+options+' offered options, exactly 12 formerly accepted invalid distractors across seven grammar tasks corrected; written policy unchanged');
