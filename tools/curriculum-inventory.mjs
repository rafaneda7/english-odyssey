import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {lessons,assessments} from '../dist/curriculum.js';
import {courses,practiceFor} from '../dist/academy/tense-courses.mjs';
import {grammarCourses,grammarTasks} from '../dist/academy/grammar-courses.mjs';
import {labTasks} from '../dist/academy/tense-lab-model.mjs';
import {sceneInventory} from '../dist/academy/everyday-model.mjs';
import {questIds,questTasks} from '../dist/academy/village-quest-model.mjs';
import {bankUnits,bankTasks} from '../dist/academy/bank-model.mjs';
import {bankLexicon} from '../dist/academy/bank-lexicon.mjs';
import {irregularVerbs} from '../dist/academy/irregular-verbs.mjs';
const root=new URL('../dist/curriculum/expansion/batch-01/',import.meta.url);
const json=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const c=json('catalog.json');
const batch=[...c.lessons.flatMap(l=>{const x=json(l.path);return [...x.tasks,...x.assessment.tasks];}),...c.assessments.flatMap(a=>json(a.path).tasks)];
const legacy=lessons.flatMap(l=>l.tasks.map((t,i)=>({...t,id:'inventory-legacy-'+l.id+'-'+i})));
const groups=[
 ['Original lessons',legacy,56],
 ['Batch 01 (practice and assessments)',batch,114],
 ['Verb Tenses Masterclass',courses.flatMap(practiceFor),117],
 ['Grammar Academy',grammarCourses.flatMap(grammarTasks),137],
 ['Interactive Tense Labs',Object.values(labTasks).flat(),87],
 ['Everyday English',sceneInventory(),48],
 ['Village side quests',questIds.flatMap(questTasks),18],
 ['Practice Library',bankTasks,426]
];
const all=groups.flatMap(([source,tasks])=>tasks.map(t=>({...t,source})));
for(const [source,tasks,min] of groups){assert.ok(tasks.length>=min,source+' fell below the retained baseline');}
assert.ok(all.every(t=>typeof t.id==='string'&&t.id.length&&typeof t.prompt==='string'&&t.prompt.trim()));
assert.equal(new Set(all.map(t=>t.id)).size,all.length,'Global task IDs must be unique');
const normalize=v=>typeof v==='string'?v.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim():JSON.stringify(v??'');
const signature=t=>JSON.stringify([normalize(t.prompt),normalize(t.passage),normalize(t.audio),normalize(t.supportEs),normalize(t.answers??t.model)]);
const seen=new Map(),duplicates=[];
for(const t of all){const key=signature(t);if(seen.has(key))duplicates.push([seen.get(key).id,t.id]);else seen.set(key,t);}
const rows=groups.map(([source,tasks])=>({source,total:tasks.length,controlled:tasks.filter(t=>t.grading!=='human_or_self_rubric').length,manual:tasks.filter(t=>t.grading==='human_or_self_rubric').length}));
const distinct=seen.size,goal=2400;
const report={records:all.length,distinctExactContent:distinct,exactDuplicatePairs:duplicates,goal,remaining:Math.max(0,goal-distinct),controlled:rows.reduce((n,r)=>n+r.controlled,0),manual:rows.reduce((n,r)=>n+r.manual,0),sources:rows,libraryUnits:bankUnits.length,excluded:{legacyAssessmentQuestions:Object.values(assessments).flat().length,irregularVerbCards:irregularVerbs.length,newLexicalCards:bankLexicon.length,originalVocabularyCards:lessons.flatMap(l=>l.words).length,batchVocabularyCards:json('vocabulary.json').length}};
console.log(JSON.stringify(report,null,2));
assert.ok(all.length>=2400,'Comparable curriculum inventory fell below the 2,400-task target');
assert.ok(distinct>=2400,'Distinct exact-content signatures fell below target');
assert.equal(duplicates.length,0,'Exact duplicate task signatures');
console.log('PASS curriculum inventory: '+all.length+' task records, '+distinct+' exact-content signatures; '+duplicates.length+' exact duplicate pairs');
