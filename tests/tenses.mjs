import assert from 'node:assert/strict';
import {conjugate,subjects,tenseIds,verbs} from '../dist/academy/conjugation.mjs';
import {courses,practiceFor} from '../dist/academy/tense-courses.mjs';
for(const [id,s,v,k,expected] of [["present-simple","she","work","affirmative","She works."],["present-simple","she","study","question","Does she study?"],["present-simple","I","be","negative","I am not."],["past-simple","they","be","question","Were they?"],["past-simple","she","go","negative","She did not go."],["future-simple","he","be","question","Will he be?"],["present-continuous","I","write","affirmative","I am writing."],["past-continuous","we","read","negative","We were not reading."],["future-continuous","she","work","question","Will she be working?"],["present-perfect","he","go","affirmative","He has gone."],["past-perfect","they","eat","negative","They had not eaten."],["future-perfect","you","write","question","Will you have written?"],["present-perfect-continuous","she","study","question","Has she been studying?"],["past-perfect-continuous","I","work","negative","I had not been working."],["future-perfect-continuous","they","read","affirmative","They will have been reading."]])assert.equal(conjugate(id,s,v,k),expected);
assert.equal(conjugate('present-continuous','I','know'),null);
let count=0;for(const t of tenseIds)for(const s of subjects)for(const v of verbs)for(const k of ['affirmative','negative','question']){const r=conjugate(t,s,v[0],k);if(r!==null){assert.ok(r.endsWith(k==='question'?'?':'.'));assert.ok(!r.includes('undefined')&&!r.includes('  '));count++;}}
assert.equal(courses.length,12);assert.deepEqual(courses.map(c=>c.id),tenseIds);const tasks=courses.flatMap(practiceFor);assert.equal(new Set(tasks.map(t=>t.id)).size,tasks.length);assert.equal(tasks.length,117);for(const t of tasks){assert.ok(t.why&&t.options.includes(t.answers[0]));assert.equal(new Set(t.options).size,3);}
console.log('PASS '+count+' conjugation combinations, 15 reference cases, '+tasks.length+' tasks');

import {readTenseResult,nextTenseResult} from '../dist/academy/tense-progress.mjs';
assert.equal(readTenseResult(undefined),null);
const firstResult=nextTenseResult(null,3,4);
assert.deepEqual(firstResult,{best:75,last:75,runs:1});
assert.deepEqual(nextTenseResult(firstResult,2,4),{best:75,last:50,runs:2});
assert.deepEqual(nextTenseResult(firstResult,4,4),{best:100,last:100,runs:2});
assert.equal(readTenseResult({best:100,last:101,runs:1}),null);
assert.throws(()=>nextTenseResult(null,5,4),RangeError);
assert.throws(()=>nextTenseResult(null,0,0),RangeError);
console.log('PASS tense practice result aggregation');

import {aspectDepth} from '../dist/academy/aspect-depth.mjs';
import {pillarDepth} from '../dist/academy/tense-lab-data.mjs';
assert.deepEqual(Object.keys({...pillarDepth,...aspectDepth}).sort(),tenseIds.slice().sort());assert.ok(Object.values(aspectDepth).every(x=>x.length===4&&x.every(([heading,body])=>heading&&body)));assert.equal(new Set(tasks.map(t=>t.prompt)).size,tasks.length);console.log('PASS all 12 deeper course sections, 117 controlled tasks');
