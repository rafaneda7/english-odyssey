import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {gradeControlled,scoreRubric,passAssessment,nextTaskRecord,nextReview} from '../dist/academy/expansion-model.mjs';
const root=new URL('../dist/curriculum/expansion/batch-01/',import.meta.url);const json=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const catalog=json('catalog.json'),index=json('audio-index.json');assert.equal(catalog.lessons.length,6);assert.equal(catalog.assessments.length,3);assert.equal(json('vocabulary.json').length,65);
const lessons=catalog.lessons.map(x=>json(x.path)),units=catalog.assessments.map(x=>json(x.path));const tasks=[...lessons.flatMap(l=>[...l.tasks,...l.assessment.tasks]),...units.flatMap(a=>a.tasks)];assert.equal(tasks.length,114);assert.equal(new Set(tasks.map(t=>t.id)).size,114);
for(const a of [...index.taskAudio,...index.alphabetAudio])assert.equal(createHash('sha256').update(readFileSync(new URL(a.path,root))).digest('hex'),a.sha256);
assert.equal(index.taskAudio.length+index.alphabetAudio.length,100);
for(const t of tasks){if(t.grading==='human_or_self_rubric'){assert.equal(scoreRubric(t,t.rubric.map((_,i)=>i)).met,true);assert.equal(scoreRubric(t,[]).met,false);}else{assert.equal(gradeControlled(t,t.answers[0]),true,t.id);assert.equal(gradeControlled(t,'__invalid__'),false,t.id);}}
assert.equal(gradeControlled({grading:'normalized_exact',prompt:'Mayúscula',answers:['M']},'m'),false);
assert.equal(gradeControlled({grading:'normalized_exact',prompt:'Frase',answers:['I’m here.']}," i'm here "),true);
for(const a of [...lessons.map(l=>l.assessment),...units]){const mt=a.tasks.filter(t=>t.grading==='human_or_self_rubric').length,at=a.tasks.length-mt;assert.equal(passAssessment(a.pass,{autoCorrect:a.pass.autoCorrectMin,autoTotal:at,manualMet:mt,manualTotal:mt}),true);assert.equal(passAssessment(a.pass,{autoCorrect:a.pass.autoCorrectMin,autoTotal:at,manualMet:0,manualTotal:mt}),false);}
assert.deepEqual(nextTaskRecord({attempts:4,correct:3},true,false,0),{attempts:5,correct:4,last:true,mode:'auto',at:0});assert.equal(nextReview({box:6},false,0).box,0);
console.log('PASS 114 activity grading/rubric cases, 100 audio hashes, 9 assessment policies and stable ID records.');
