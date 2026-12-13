import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {lessons,assessments,levels} from '../dist/curriculum.js';
import {courses,practiceFor} from '../dist/academy/tense-courses.mjs';
import {grammarCourses,grammarTasks} from '../dist/academy/grammar-courses.mjs';
import {labTasks} from '../dist/academy/tense-lab-model.mjs';
import {sceneInventory} from '../dist/academy/everyday-model.mjs';
import {questIds,questTasks} from '../dist/academy/village-quest-model.mjs';
import {bankUnits,bankTasks,levelsBank} from '../dist/academy/bank-model.mjs';
import {cefrPath} from '../dist/academy/cefr-path.mjs';
import {evidenceRegister,coverageGaps} from '../dist/academy/cefr-coverage.mjs';
import {bankLexicon} from '../dist/academy/bank-lexicon.mjs';
import {irregularVerbs} from '../dist/academy/irregular-verbs.mjs';
const root=new URL('../dist/curriculum/expansion/batch-01/',import.meta.url);
const json=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const c=json('catalog.json');
const batch=[...c.lessons.flatMap(l=>{const x=json(l.path);return [...x.tasks,...x.assessment.tasks].map(t=>({...t,level:x.level}));}),...c.assessments.flatMap(a=>{const x=json(a.path);return x.tasks.map(t=>({...t,level:x.level}));})];
const legacy=lessons.flatMap(l=>l.tasks.map((t,i)=>({...t,level:l.level,id:'inventory-legacy-'+l.id+'-'+i})));
const groups=[
 ['Original lessons',legacy,56],
 ['Batch 01 (practice and assessments)',batch,114],
 ['Verb Tenses Masterclass',courses.flatMap(u=>practiceFor(u).map(t=>({...t,skill:'grammar'}))),117],
 ['Grammar Academy',grammarCourses.flatMap(u=>grammarTasks(u).map(t=>({...t,skill:'grammar',learningStage:u.stage}))),137],
 ['Interactive Tense Labs',Object.values(labTasks).flat().map(t=>({...t,skill:'grammar'})),87],
 ['Everyday English',sceneInventory(),48],
 ['Village side quests',questIds.flatMap(id=>questTasks(id).map(t=>({...t,level:c.lessons.find(l=>l.id===id)?json(c.lessons.find(l=>l.id===id).path).level:null}))),18],
 ['Practice Library',bankUnits.flatMap(u=>u.tasks.map(t=>({...t,level:u.level}))),426]
];
const all=groups.flatMap(([source,tasks])=>tasks.map(t=>({...t,source})));
for(const [source,tasks,min] of groups){assert.ok(tasks.length>=min,source+' fell below the retained baseline');}
assert.ok(all.every(t=>typeof t.id==='string'&&t.id.length&&typeof t.prompt==='string'&&t.prompt.trim()));
assert.equal(new Set(all.map(t=>t.id)).size,all.length,'Global task IDs must be unique');
 // Frozen from the independently audited rc.1 ZIP, not the current working tree.
const frozen=JSON.parse(readFileSync(new URL('../docs/CURRICULUM_ID_FREEZE.json',import.meta.url),'utf8'));
const digest=value=>createHash('sha256').update(JSON.stringify(value),'utf8').digest('hex');
const ids=all.map(t=>t.id).sort();
assert.equal(ids.length,frozen.count,'Frozen curriculum count');
assert.equal(digest(ids),frozen.idsSha256,'Frozen curriculum IDs changed; explicit approval required');
const legacyKeys={completed:lessons.map(l=>l.id).sort(),attempts:lessons.map(l=>l.id).sort(),exam:levels.map(l=>l.id).sort(),review:lessons.flatMap(l=>l.words.map((_,i)=>l.id+'@'+i)).sort(),challenges:lessons.flatMap(l=>l.tasks.map((_,i)=>l.id+'@'+i)).sort(),skills:['choice','listen','write','read'].sort()};
assert.equal(digest(legacyKeys),frozen.legacyKeysSha256,'Historical save keys changed');
// Positional review/challenge keys must not silently refer to different legacy content.
assert.equal(digest(lessons.map(l=>[l.id,l.words,l.tasks]).sort((a,b)=>a[0]<b[0]?-1:1)),frozen.legacyBindingsSha256,'Historical positional bindings changed');
if(process.argv.includes('--ids'))console.log('FROZEN TASK IDS '+JSON.stringify(ids));
console.log('PASS frozen curriculum IDs and historical save references: '+frozen.idsSha256);
const normalize=v=>typeof v==='string'?v.normalize('NFKC').toLowerCase().replace(/\s+/g,' ').trim():JSON.stringify(v??'');
const signature=t=>JSON.stringify([normalize(t.prompt),normalize(t.passage),normalize(t.audio),normalize(t.supportEs),normalize(t.answers??t.model)]);
const seen=new Map(),duplicates=[];
for(const t of all){const key=signature(t);if(seen.has(key))duplicates.push([seen.get(key).id,t.id]);else seen.set(key,t);}
const rows=groups.map(([source,tasks])=>({source,total:tasks.length,controlled:tasks.filter(t=>t.grading!=='human_or_self_rubric').length,manual:tasks.filter(t=>t.grading==='human_or_self_rubric').length}));
const distinct=seen.size,goal=2400;
const report={records:all.length,distinctExactContent:distinct,exactDuplicatePairs:duplicates,goal,remaining:Math.max(0,goal-distinct),controlled:rows.reduce((n,r)=>n+r.controlled,0),manual:rows.reduce((n,r)=>n+r.manual,0),sources:rows,libraryUnits:bankUnits.length,excluded:{legacyAssessmentQuestions:Object.values(assessments).flat().length,irregularVerbCards:irregularVerbs.length,newLexicalCards:bankLexicon.length,originalVocabularyCards:lessons.flatMap(l=>l.words).length,batchVocabularyCards:json('vocabulary.json').length}};
console.log(JSON.stringify(report,null,2));
assert.equal(all.length,2400,'Frozen inventory must contain exactly 2,400 tasks');
assert.equal(distinct,2400,'Frozen inventory must contain exactly 2,400 distinct signatures');
assert.equal(duplicates.length,0,'Exact duplicate task signatures');
console.log('PASS curriculum inventory: '+all.length+' task records, '+distinct+' exact-content signatures; '+duplicates.length+' exact duplicate pairs');

/* Reproducible candidate screening, not an automatic deletion or semantic verdict.
 * Compare full inventory. Shared readings with distinct questions are legitimate.
 * --audit prints all candidates (default: summary and first 20).
 */
const fold=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const unitTitles=new Map(bankUnits.flatMap(u=>u.tasks.map(t=>[t.id,u.title])));
const stem=t=>{
 const prompt=String(t.prompt??''),title=t.unitTitle??unitTitles.get(t.id);
 // Strip only a known presentation label. Do not erase the first turn in a dialogue.
 const prefix=title?title+' — ':'';
 return fold(prefix&&prompt.startsWith(prefix)?prompt.slice(prefix.length):prompt);
};
const set=s=>new Set(s.split(' ').filter(Boolean));
const overlap=(a,b)=>{let n=0;for(const w of a)if(b.has(w))n++;return [n,n/(a.size+b.size-n||1)];};
const answerKey=t=>JSON.stringify((Array.isArray(t.answers)?t.answers:[t.model]).filter(x=>x!=null).map(x=>typeof x==='string'?fold(x):JSON.stringify(x)).sort());
const modality=t=>t.grading==='human_or_self_rubric'?'production':t.audio||t.audioFiles?'listening':t.passage?'reading':Array.isArray(t.options)&&t.options.length?'choice':t.grading==='normalized_exact'||t.kind==='write'?'write':t.grading||t.kind||'other';
function auditCandidates(tasks){
 const prepared=tasks.map(t=>{const prompt=stem(t);return {t,prompt,tokens:set(prompt),answer:answerKey(t),audio:fold(t.audio),passage:fold(t.passage),support:fold(t.supportEs),mode:modality(t)};});
 const candidates=[],collisions=[],wordRanges=[];
 for(const a of prepared){
  const t=a.t;
  if(Array.isArray(t.options)&&t.options.every(x=>typeof x==='string')){
   const keys=t.options.map(fold);
   if(new Set(keys).size<keys.length)collisions.push({id:t.id,options:t.options});
  }
  if(t.grading==='human_or_self_rubric'){
   const range=t.prompt.match(/(\d+)\s*[–-]\s*(\d+)\s*(?:palabras|words)/i);
   const model=t.answers?.[0]??t.model;
   if(range&&typeof model==='string'){
    const n=model.trim().split(/\s+/).length;
    if(n<+range[1]||n>+range[2])wordRanges.push({id:t.id,words:n,min:+range[1],max:+range[2]});
   }
  }
 }
 for(let i=0;i<prepared.length;i++)for(let j=i+1;j<prepared.length;j++){
  const a=prepared[i],b=prepared[j];
  if(a.mode!==b.mode||a.answer==='[]'||a.answer!==b.answer)continue;
  const sameStimulus=a.audio===b.audio&&a.passage===b.passage&&a.support===b.support;
  if(!sameStimulus)continue;
  const [common,similarity]=overlap(a.tokens,b.tokens);
  let reason;
  if(a.prompt===b.prompt)reason='same normalized question, stimulus and answer';
  else if(a.audio&&a.mode==='listening')reason='same audio and answer; review distinct listening purpose';
  else if(common>=4&&similarity>=.60)reason='high token overlap with same stimulus and answer';
  if(reason)candidates.push({a:a.t.id,b:b.t.id,sourceA:a.t.source,sourceB:b.t.source,similarity:+similarity.toFixed(3),reason});
 }
 candidates.sort((a,b)=>b.similarity-a.similarity||a.a.localeCompare(b.a)||a.b.localeCompare(b.b));
 return {records:tasks.length,pairsConsidered:tasks.length*(tasks.length-1)/2,candidateCount:candidates.length,optionNormalizationCollisions:collisions,modelWordRangeIssues:wordRanges,candidates};
}
const fixture=[
 {id:'a',source:'test',kind:'choice',unitTitle:'Unit A',prompt:'Unit A — What colour is the bag?',answers:['Red']},
 {id:'b',source:'test',kind:'choice',unitTitle:'Unit B',prompt:'Unit B — What colour is the bag?',answers:['red']},
 {id:'c',source:'test',kind:'choice',prompt:'What colour is the bag?',answers:['red'],passage:'Different context'},
 {id:'d',source:'test',kind:'listen',prompt:'Which word?',answers:['red'],audio:'Red'},
 {id:'e',source:'test',kind:'listen',prompt:'Identify the colour.',answers:['red'],audio:'Red'}
];
const testAudit=auditCandidates(fixture);
assert.equal(testAudit.pairsConsidered,10);
assert.equal(stem({prompt:'Will she come? — Yes, ___.'}),'will she come yes');
assert.notEqual(stem({prompt:'Will she come? — Yes, ___.'}),stem({prompt:'Will she be ready? — Yes, ___.'}));
assert.deepEqual(testAudit.candidates.map(x=>[x.a,x.b]),[['a','b'],['d','e']]);
const editorial=auditCandidates(all);
console.log('CURRICULUM EDITORIAL AUDIT '+JSON.stringify({...editorial,candidates:process.argv.includes('--audit')?editorial.candidates:editorial.candidates.slice(0,20)}));
console.log('PASS candidate screening: '+editorial.records+' records, '+editorial.pairsConsidered+' possible pairs, '+editorial.candidateCount+' candidates for human review (not confirmed duplicates)');

/* Whole-inventory traceability: preserve uncertainty rather than invent levels/descriptors. */
const refs=evidenceRegister(cefrPath,bankUnits),refsByTask=new Map(refs.map(e=>[e.id,e]));
assert.equal(refsByTask.size,refs.length,'Evidence task IDs must be unique');
const role=t=>{
 if(t.skill==='grammar'||t.skill==='vocabulary')return 'language-support';
 if(t.grading==='human_or_self_rubric')return 'self-rubric-production';
 if(t.kind==='listen'||t.skill==='listening')return 'controlled-listening';
 if(t.kind==='read'||t.skill==='reading')return 'controlled-reading';
 if(t.kind==='write'||t.kind==='order'||t.kind==='match'||t.skill==='writing')return 'controlled-language-response';
 return 'controlled-other';
};
const trace=all.map(t=>{
 const ref=refsByTask.get(t.id);
 return {id:t.id,source:t.source,level:levelsBank.includes(t.level)?t.level:null,learningStage:t.learningStage??null,skill:t.skill??(t.kind==='listen'?'listening':t.kind==='read'?'reading':null),role:role(t),alignment:ref?'reviewed-example':'descriptor-review-pending',scale:ref?.scale??null,evidenceMode:ref?.mode??null};
});
const traceSummary={records:trace.length,withDeclaredLevel:trace.filter(t=>t.level!==null).length,withoutDeclaredLevel:trace.filter(t=>t.level===null).length,reviewedExamples:trace.filter(t=>t.alignment==='reviewed-example').length,descriptorReviewPending:trace.filter(t=>t.alignment==='descriptor-review-pending').length,bySource:groups.map(([source])=>({source,total:trace.filter(t=>t.source===source).length,withDeclaredLevel:trace.filter(t=>t.source===source&&t.level!==null).length,reviewedExamples:trace.filter(t=>t.source===source&&t.alignment==='reviewed-example').length})),gaps:coverageGaps};
assert.equal(trace.length,all.length);
assert.equal(traceSummary.reviewedExamples,refs.length);
assert.equal(traceSummary.reviewedExamples+traceSummary.descriptorReviewPending,all.length);
console.log('CEFR TRACEABILITY '+JSON.stringify(traceSummary));
if(process.argv.includes('--cefr'))console.log('CEFR TASK REGISTER '+JSON.stringify(trace));
console.log('PASS CEFR traceability: '+trace.length+' task IDs, '+refs.length+' reviewed examples; remaining tasks explicitly marked for descriptor review');
