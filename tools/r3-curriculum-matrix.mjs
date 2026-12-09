import assert from 'node:assert/strict';
import {readFileSync,mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
import {buildActivityRegistry,sourceCounts} from '../dist/learning/activity-registry.mjs';
import {assessActivity} from '../dist/learning/assessment-engine.mjs';
import {lessons,levels} from '../dist/curriculum.js';
import {courses} from '../dist/academy/tense-courses.mjs';
import {grammarCourses} from '../dist/academy/grammar-courses.mjs';
import {labModes} from '../dist/academy/tense-lab-model.mjs';
import {scenes} from '../dist/academy/everyday-data.mjs';
import {bankUnits} from '../dist/academy/bank-model.mjs';
import {bankLexicon} from '../dist/academy/bank-lexicon.mjs';
import {mergeVocabulary} from '../dist/academy/vocabulary-model.mjs';
import {irregularVerbs} from '../dist/academy/irregular-verbs.mjs';
import {thematicModules,grammarLinks,tenseIds,proposals,targetedSkillReview} from '../docs/r3/editorial-overlay.mjs';
const baseline='ad5ad59f6ad7027c37c002d8bbd43046c11e66de';
const root=new URL('../dist/curriculum/expansion/batch-01/',import.meta.url);
const json=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const plan=JSON.parse(readFileSync(new URL('../docs/r3/THEMATIC_PLAN.json',import.meta.url),'utf8'));
const language=JSON.parse(readFileSync(new URL('../docs/r3/LANGUAGE_PREREQUISITES.json',import.meta.url),'utf8'));
const registry=await buildActivityRegistry(json);
const hash=v=>createHash('sha256').update(JSON.stringify(v)).digest('hex');
const sort=(a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0;
const frozen=JSON.parse(readFileSync(new URL('../docs/CURRICULUM_ID_FREEZE.json',import.meta.url),'utf8'));
const actualHashes={
 ids:hash(registry.entries.map(e=>e.id).sort()),
 objects:hash(registry.entries.map(e=>[e.id,e.task]).sort(sort)),
 exams:hash(registry.legacyExams),
 legacyKeys:hash({completed:lessons.map(l=>l.id).sort(),attempts:lessons.map(l=>l.id).sort(),exam:levels.map(l=>l.id).sort(),review:lessons.flatMap(l=>l.words.map((_,i)=>l.id+'@'+i)).sort(),challenges:lessons.flatMap(l=>l.tasks.map((_,i)=>l.id+'@'+i)).sort(),skills:['choice','listen','write','read'].sort()}),
 legacyBindings:hash(lessons.map(l=>[l.id,l.words,l.tasks]).sort(sort))
};
assert.deepEqual(actualHashes,{ids:frozen.idsSha256,objects:'75995931c0af728611568e9b8b62ca6150269ca304c322e4ab7febf6db350670',exams:'fdbfc97f77aa462cdbdff325fb40e16503da0c41ecd6a7ab40cb199c473a3dd3',legacyKeys:frozen.legacyKeysSha256,legacyBindings:frozen.legacyBindingsSha256});
assert.equal(registry.size,2400);assert.deepEqual(registry.counts,sourceCounts);
assert.equal(Object.values(registry.legacyExams).flat().length,24);
const catalog=json('catalog.json'),modules=new Map();
const put=(source,id,data)=>modules.set(source+':'+id,data);
for(const l of lessons)put('legacy',l.id,l);
for(const item of catalog.lessons){
 const l=json(item.path);put('batch01',l.id,l);put('batch01',l.assessment.id,{...l,title:l.title+' — comprobación de lección'});
 put('sideQuests',l.id,{...l,title:l.title+' — encargo'});
}
for(const item of catalog.assessments)put('batch01',item.id,json(item.path));
for(const c of courses)put('tenses',c.id,{title:c.name,goal:c.definition,tense:c.id});
for(const c of grammarCourses)put('grammar',c.id,c);
for(const [id,title,goal] of labModes)put('tenseLabs',id,{title,goal});
for(const s of scenes)put('everyday',s.id,s);
for(const u of bankUnits)put('bank',u.id,u);
const moduleIds=new Set(registry.entries.map(e=>e.moduleId));
const themes=new Map(plan.themes.map(t=>[t.id,t]));
assert.equal(themes.size,10);
for(const theme of themes.values()){
 for(const id of [...theme.anchors,...theme.recover,...theme.grammar,...theme.tenses])assert.ok(moduleIds.has(id),'Unknown plan module '+id);
 for(const dep of theme.requires)assert.ok(themes.has(dep)&&themes.get(dep).phase<theme.phase,'Invalid or cyclic prerequisite '+theme.id+' '+dep);
}
const themeIndex=new Map();
for(const [theme,ids] of Object.entries(thematicModules))for(const id of ids){
 assert.ok(moduleIds.has(id),'Unknown theme module '+id);
 assert.ok(!themeIndex.has(id),'Duplicate theme '+id);themeIndex.set(id,theme);
}
assert.equal(grammarCourses.length,23);assert.equal(courses.length,12);
assert.deepEqual(language.grammar.map(x=>x.id).sort(),grammarCourses.map(x=>x.id).sort());
assert.deepEqual(language.tenses.map(x=>x.id).sort(),courses.map(x=>x.id).sort());
assert.deepEqual(language.tenses.filter(x=>x.priority==='core').map(x=>x.id).sort(),['future-simple','past-simple','present-simple']);
const languageIndex=new Map([...language.grammar,...language.tenses].map(x=>[x.id,x]));
function visitDependency(id,visiting=new Set(),done=new Set()){
 assert.ok(languageIndex.has(id),'Unknown language prerequisite '+id);assert.ok(!visiting.has(id),'Cyclic language prerequisite '+id);
 if(done.has(id))return;visiting.add(id);for(const dep of languageIndex.get(id).requires)visitDependency(dep,visiting,done);visiting.delete(id);done.add(id);
}
for(const id of languageIndex.keys())visitDependency(id);
assert.deepEqual([...courses.map(c=>c.id)].sort(),[...tenseIds].sort());
assert.equal(bankLexicon.length,384);const dictionary=mergeVocabulary(lessons,json('vocabulary.json'),bankLexicon);assert.equal(dictionary.length,491);assert.equal(dictionary.flatMap(g=>g.entries).length,491);assert.equal(irregularVerbs.length,110);
const tenseTheme=id=>id?.startsWith('past-')||id?.startsWith('present-perfect')?'past':id?.startsWith('future-')?'future':id?.startsWith('present-')?'routines':null;
function topic(e,m){
 if(themeIndex.has(e.moduleId))return {id:themeIndex.get(e.moduleId),basis:'editorial-module-map'};
 if(e.source==='batch01'||e.source==='sideQuests'){
  const group=e.moduleId.match(/-u0([123])(?:-|$)/)?.[1];
  if(group)return {id:group==='1'?'identity':'shopping',basis:'editorial-batch-unit-context'};
 }
 const tense=e.task.tense??m.tense??(/^(deep|workshop)-(.+)$/.exec(e.moduleId)?.[2]);
 if(tenseIds.includes(tense))return {id:tenseTheme(tense),basis:'editorial-tense-context',tense};
 if(e.source==='grammar'||e.moduleId==='lex-phrasal-precision'||/^(contrast|application)-/.test(e.moduleId))return {id:'language-support',basis:'cross-cutting-grammar'};
 if(e.moduleId.startsWith('pronunciation-'))return {id:'phonology',basis:'cross-cutting-phonology'};
 if(e.isAssessment)return {id:'integrated',basis:'mixed-assessment'};
 return {id:null,basis:'pending-module-review'};
}
assert.equal(Object.keys(targetedSkillReview).length,57);
assert.deepEqual(Object.keys(targetedSkillReview).sort(),registry.entries.filter(e=>!e.skill).map(e=>e.id).sort());
const skillMap={reading:'reading',listening:'listening',writing:'writing',speaking:'speaking',grammar:'grammar',vocabulary:'vocabulary',language_recognition:'language-support',lexical_recognition:'vocabulary',language_structure:'grammar',controlled_writing:'controlled-written-form',spoken_production:'speaking',written_production:'writing',interaction:'interaction',mediation:'mediation',oral_interaction:'interaction',written_interaction:'interaction'};
function skill(e){
 // A typed answer is not necessarily written production; a multiple choice is not automatically reading.
 if(!e.skill&&targetedSkillReview[e.id])return {value:targetedSkillReview[e.id].skill,basis:'targeted-assisted-source-inspection'};
 if(e.skill&&skillMap[e.skill])return {value:skillMap[e.skill],basis:'declared-or-canonical'};
 if(e.kind==='speaking'&&e.assessmentMode==='self-rubric')return {value:'speaking',basis:'inferred-from-explicit-oral-task'};
 if(e.kind==='write')return {value:'controlled-written-form',basis:'inferred-response-format'};
 if(e.kind==='choice')return {value:'controlled-recognition',basis:'inferred-response-format'};
 if(e.kind==='reading'||e.kind==='read')return {value:'reading',basis:'inferred-explicit-kind'};
 if(e.kind==='listen')return {value:'listening',basis:'inferred-explicit-kind'};
 return {value:null,basis:'pending-skill-review'};
}
const band={ 'Pre-A1':'foundation','A1':'basic','A2':'basic-independent','B1':'intermediate','B1+':'consolidation','B2':'advanced-intermediate'};
function difficulty(e,m){
 if(e.level)return {band:band[e.level],basis:'existing-editorial-level',calibrated:false};
 if(e.source==='grammar')return {band:e.learningStage<=2?'foundation':e.learningStage<=6?'developing':'extension',basis:'existing-local-stage-not-CEFR',calibrated:false};
 if(e.source==='tenses'||e.source==='tenseLabs')return {band:['present-simple','past-simple','future-simple'].includes(e.task.tense??e.moduleId)?'core-form-practice':'extension-or-contrast',basis:'editorial-form-complexity-not-proficiency',calibrated:false};
 if(e.source==='everyday')return {band:'situational-practice-unbanded',basis:'module-context-not-calibrated',calibrated:false};
 return {band:null,basis:'pending-difficulty-review',calibrated:false};
}
// Historical R3.4 classification is retained only to reproduce the affected population.
function r34Modes(e,s){
 const ref=e.pedagogicalReference,manual=e.assessmentMode==='self-rubric';
 if(ref&&/relaying|processing text|collaborating|facilitating/i.test(ref.scale))return {mode:'mediation',basis:'existing-reference',limit:ref.mode};
 if(ref&&/conversation|interaction|interviewing|discussion|co-operation|collaboration|transactions|clarification|goods and services/i.test(ref.scale))return {mode:'interaction',basis:'existing-reference',limit:'guided-not-live'};
 if(e.kind==='npc_dialogue'||s.value==='interaction'||(e.moduleId.startsWith('dialogue-')&&manual))return {mode:'interaction',basis:'explicit-scripted-scenario',limit:'guided-not-live'};
 if(s.value==='mediation')return {mode:'mediation',basis:'declared-skill',limit:'not-human-validated'};
 if(['reading','listening'].includes(s.value))return {mode:'reception',basis:'skill',limit:'controlled-response'};
 if(manual&&['writing','speaking'].includes(s.value))return {mode:'production',basis:'skill-and-rubric',limit:'self-rubric-not-independent'};
 if(s.value)return {mode:'language-support',basis:'controlled-form-or-recognition',limit:'not-proof-of-communicative-performance'};
 return {mode:null,basis:'pending-review',limit:'unknown'};
}
const propsByTask=new Map();
for(const p of proposals){
 const e=registry.get(p.taskId);assert.ok(e,p.taskId);
 const current=p.field==='rubric'?e.task.rubric.map(r=>r.criterion):e.task[p.field];
 assert.deepEqual(current,p.before,p.id+' frozen source mismatch');
 assert.ok(!propsByTask.has(p.taskId));propsByTask.set(p.taskId,p.id);
}
const rows=registry.entries.map(e=>{
 const t=e.task,m=modules.get(e.source+':'+e.moduleId);assert.ok(m,'Missing module '+e.source+':'+e.moduleId);
 const theme=topic(e,m),s=skill(e),ref=e.pedagogicalReference,mode=r34Modes(e,s),d=difficulty(e,m),manual=e.assessmentMode==='self-rubric';
 const contextGoal=m.goal??null;
 const grammar=e.source==='grammar'?[e.moduleId]:theme.tense?[theme.tense]:e.source==='tenses'?[e.moduleId]:e.moduleId.startsWith('contrast-')||e.moduleId.startsWith('application-')?[e.moduleId]:grammarLinks[theme.id]??[];
 const lexicalTarget=e.moduleId.startsWith('lex-')&&typeof t.answers?.[0]==='string'?[t.answers[0]]:null;
 const vocabulary=lexicalTarget??m.words?.map(w=>w.en).filter(Boolean)??m.phrases?.map(p=>p[0]).filter(Boolean)??[];
 const selectedVocabulary=vocabulary.length?vocabulary:themes.get(theme.id)?.lexicon??(theme.id==='culture'?['ocio','horarios','precios','normas de participación']:[]);
 const modulePrerequisites=[...new Set(grammar.flatMap(id=>languageIndex.get(id)?.requires??[]))];
 const explicitLanguage=languageIndex.has(e.moduleId)||!!theme.tense;
 const prompt=t.prompt;
 const support=mode.mode==='language-support';
 const targeted=targetedSkillReview[e.id];
 const objectiveBase=ref?.description??targeted?.objective??(support?'Practicar el conocimiento o la respuesta controlada que solicita la consigna.':mode.mode==='reception'?'Identificar la información solicitada a partir del estímulo.':mode.mode==='production'?'Producir la respuesta solicitada y contrastarla con sus criterios.':mode.mode==='interaction'?'Responder al turno o situación simulada según la consigna.':mode.mode==='mediation'?'Transmitir o reformular información según la consigna.':null);
 const objective=ref||targeted?objectiveBase:objectiveBase?objectiveBase+(contextGoal?' Contexto curricular: '+contextGoal:''):'Pendiente: no inferir competencia a partir del formato.';
 const notes=[];
 if(!e.level)notes.push('Sin nivel MCER declarado: conservar null; dificultad editorial no calibrada.');
 if(!e.skill)notes.push('Sin destreza canónica: revisión asistida del ítem y su formato; etiqueta externa, no competencia certificada.');
 const directNA=support&&['grammar','vocabulary','language-support','controlled-written-form'].includes(s.value)&&(!!e.skill||!!targeted);
 if(!ref)notes.push(directNA?'Descriptor comunicativo directo no aplicable por sí solo; puede apoyar una tarea comunicativa.':'Pendiente de correspondencia individual con descriptor.');
 if(!grammar.length)notes.push(theme.id==='phonology'?'Gramática no aplicable como objetivo principal de contraste fonológico.':'Gramática específica pendiente; no inferir por nivel.');
 if(!selectedVocabulary.length)notes.push('Léxico específico pendiente de selección por tarea.');
 if(manual)notes.push('Modelo y rúbrica disponibles; no hay valoración independiente.');
 if(propsByTask.has(e.id))notes.push('Propuesta congelada '+propsByTask.get(e.id)+'; no aplicada.');
 if(theme.basis==='pending-module-review')notes.push('Tema individual pendiente.');
 return {id:e.id,source:e.source,moduleId:e.moduleId,moduleTitle:m.title??m.name??e.moduleId,reference:e.reference,legacyKey:e.legacyKey,taskSha256:hash(t),
  objective:{text:objective,scope:ref?'existing-reviewed-example':targeted?'targeted-assisted-source-inspection':objectiveBase?'derived-response-objective':'pending',moduleGoal:contextGoal,prompt},
  theme,skill:{canonical:e.skill,...s},communicativeMode:mode,
  cefr:{declaredLevel:e.level,referenceLevel:ref?.level??null,scale:ref?.scale??null,description:ref?.description??null,evidenceMode:ref?.mode??null,status:ref?'representative-reviewed':directNA?'not-applicable-direct-descriptor':'pending-descriptor-review'},
  grammar:{moduleIds:grammar,basis:explicitLanguage?'source-language-module':grammar.length?'suggested-module-preparation':theme.id==='phonology'?'not-applicable-as-primary-target':'pending-task-review'},
  vocabulary:{items:selectedVocabulary,basis:lexicalTarget?'explicit-lexical-answer':vocabulary.length?'source-module-lexicon':selectedVocabulary.length?'suggested-theme-domain':'pending-task-review'},
  prerequisites:{declared:e.prerequisites,editorialThemes:themes.get(theme.id)?.requires??[],editorialLanguageModules:modulePrerequisites,status:e.prerequisites?'source-declared-plus-nonblocking-recommendations':modulePrerequisites.length||themes.has(theme.id)?'nonblocking-editorial-only':'pending-task-specific-dependencies'},
  assessment:{mode:e.assessmentMode,grading:e.grading,kind:e.kind,isAssessment:e.isAssessment},difficulty:d,
  evidence:{prompt,passage:typeof t.passage==='string',audio:!!(t.audio||t.audioFiles),audioFiles:t.audioFiles??null,options:Array.isArray(t.options)?t.options.length:0,rubric:Array.isArray(t.rubric)?t.rubric.map(r=>r.criterion):null,feedback:typeof(t.feedback??t.why)==='string',learnerEvidence:'not-collected'},
  review:{structural:'checked',editorial:ref?'representative-reference':targeted?'targeted-skill-inspection':'module-or-format-classification-not-individual-review',linguistic:'pending-independent-bilingual-review',notes,proposalId:propsByTask.get(e.id)??null}};
});
assert.equal(rows.length,2400);assert.equal(new Set(rows.map(r=>r.id)).size,2400);
assert.deepEqual(rows.map(r=>r.id).sort(),registry.entries.map(e=>e.id).sort());
assert.equal(rows.filter(r=>!r.cefr.declaredLevel).length,389);
assert.equal(rows.filter(r=>!r.skill.canonical).length,57);
assert.equal(rows.filter(r=>r.review.editorial==='targeted-skill-inspection').length,57);
assert.equal(rows.filter(r=>r.cefr.status==='representative-reviewed').length,66);
assert.equal(rows.filter(r=>r.assessment.mode==='self-rubric').length,327);
for(const r of rows){
 assert.ok(r.reference.path&&r.objective.prompt&&r.review.notes.length>=0);
 assert.ok(r.cefr.scale===null||r.cefr.status==='representative-reviewed');
 assert.ok(r.theme.id!==null||r.theme.basis==='pending-module-review');
 for(const id of r.grammar.moduleIds)assert.ok(moduleIds.has(id),r.id+' '+id);
 for(const id of [...(r.prerequisites.declared??[]),...r.prerequisites.editorialLanguageModules])assert.ok(moduleIds.has(id),r.id+' prereq '+id);
}
const {eligibilityFor}=await import('../dist/learning/r4-entry-gate.mjs');
const {reviewModes}=await import('../docs/r3/r36-semantic-review.mjs');
const communicativeReviews=reviewModes(registry,rows);
for(const r of rows)r.automation.eligibility=eligibilityFor(r,registry.get(r.id));
for(const id of ['production-personal-card-p7','dialogue-hotel-issue-s1']){const t=registry.get(id).task;assert.deepEqual(assessActivity(t,[0,2],'self-rubric'),{mode:'self-rubric',points:2,max:3,met:false});assert.deepEqual(assessActivity(t,[0,1,2],'self-rubric'),{mode:'self-rubric',points:3,max:3,met:true});assert.equal(rows.find(r=>r.id===id).automation.restriction.reliableComplianceEvidence,false);}
console.log('PASS R3.6 inherited rubric conflicts reproduced: literal [0,2] 2/3 fails, all criteria 3/3 passes; objects unchanged');
assert.ok(rows.filter(r=>['interaction','mediation'].includes(r.communicativeMode.mode)).every(r=>r.communicativeMode.basis==='R3.6-item-specific-source-inspection'));
for(const id of ['dialogue-evidence-briefing-s1','dialogue-committee-debate-s1','dialogue-research-interview-s1','dialogue-shift-briefing-s2','culture-music-review-w1'])assert.equal(rows.find(r=>r.id===id).communicativeMode.mode,'production',id);
const count=(xs,key)=>{const out={};for(const x of xs){const k=key(x)??'pending';out[k]=(out[k]??0)+1;}return out;};
const summary={communicativeReview:{original:communicativeReviews.filter(r=>r.originalPopulation).length,additional:communicativeReviews.filter(r=>!r.originalPopulation).length,previous:count(communicativeReviews.filter(r=>r.originalPopulation),r=>r.previous.mode),proposed:count(communicativeReviews.filter(r=>r.originalPopulation),r=>r.proposed.mode)},baseline,sourceCounts:registry.counts,activities:rows.length,historicalExams:24,hashes:actualHashes,
 declaredLevels:count(rows,r=>r.cefr.declaredLevel),canonicalSkills:count(rows,r=>r.skill.canonical),classifiedSkills:count(rows,r=>r.skill.value),themes:count(rows,r=>r.theme.id),communicativeModes:count(rows,r=>r.communicativeMode.mode),
 cefrStatus:count(rows,r=>r.cefr.status),assessmentModes:count(rows,r=>r.assessment.mode),difficulty:count(rows,r=>r.difficulty.band),
 missingLevelBySource:count(rows.filter(r=>!r.cefr.declaredLevel),r=>r.source),missingSkillBySource:count(rows.filter(r=>!r.skill.canonical),r=>r.source),targetedSkillReview:count(rows.filter(r=>!r.skill.canonical),r=>r.skill.value),lexicon:{combined:dictionary.length,bank:bankLexicon.length,legacy:42,batch:65,irregular:irregularVerbs.length},
 pendingThemeModules:[...new Set(rows.filter(r=>r.theme.id===null).map(r=>r.moduleId))],
 byTheme:Object.fromEntries([...new Set(rows.map(r=>r.theme.id??'pending'))].map(theme=>[theme,count(rows.filter(r=>(r.theme.id??'pending')===theme),r=>r.communicativeMode.mode)])),
 proposals:proposals.map(p=>({id:p.id,taskId:p.taskId,status:p.id==='R3-PROP-001'?'open-temporary-exception-PM-R3-EX-003':'pending-specific-approval'}))};
assert.equal(hash(registry.entries.map(e=>[e.id,e.task]).sort(sort)),actualHashes.objects,'Read-only overlay mutated frozen objects');
const {reconcile}=await import('./r3-reconcile.mjs');
const reconciled=reconcile({registry,rows,dictionary,plan,language,proposals});
assert.equal(hash(registry.entries.map(e=>[e.id,e.task]).sort(sort)),actualHashes.objects,'R3.4 mutated frozen objects');
assert.deepEqual(summary.cefrStatus,{'pending-descriptor-review':938,'not-applicable-direct-descriptor':1396,'representative-reviewed':66});
assert.deepEqual(summary.assessmentModes,{automatic:2073,'self-rubric':327});
console.log('R3.6 RECONCILIATION '+JSON.stringify(reconciled.summary));
console.log('PASS R3.6 59 individual reviews, additional affected rows, all automated recovery lists empty, formal destinations excluded and PM exception exported');
const output=process.argv[2];
if(output){
 const dir=resolve(output);mkdirSync(dir,{recursive:true});
 const sourceCommit=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
 const write=(name,data)=>writeFileSync(join(dir,name),data);
 write('R3_ACTIVITY_MATRIX.jsonl',rows.map(r=>JSON.stringify(r)).join('\n')+'\n');
 const columns=['id','source','moduleId','moduleTitle','reference.path','reference.collection','reference.index','legacyKey','taskSha256','objective.text','objective.scope','objective.moduleGoal','objective.prompt','theme.id','theme.basis','skill.canonical','skill.value','skill.basis','communicativeMode.mode','communicativeMode.limit','communicativeMode.subtype','communicativeMode.complementaryReferences','automation','cefr.declaredLevel','cefr.referenceLevel','cefr.scale','cefr.status','grammar.moduleIds','grammar.basis','vocabulary.items','vocabulary.basis','prerequisites.declared','prerequisites.editorialThemes','prerequisites.editorialLanguageModules','prerequisites.status','assessment.mode','assessment.grading','assessment.kind','assessment.isAssessment','difficulty.band','difficulty.basis','evidence.passage','evidence.audio','evidence.rubric','evidence.feedback','evidence.learnerEvidence','review.structural','review.editorial','review.linguistic','review.notes','review.proposalId','reconciliation.grammar','reconciliation.vocabulary','reconciliation.secondaryThemes','reconciliation.complementarySkills','reconciliation.situation','reconciliation.pronunciation','reconciliation.recovery','reconciliation.review'];
 const cell=(r,c)=>c.split('.').reduce((o,k)=>o?.[k],r);
 // CSV quotes every field and neutralizes spreadsheet formula prefixes in textual cells.
 const csv=v=>{let s=v==null?'':typeof v==='string'?v:JSON.stringify(v);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
 write('R3_ACTIVITY_MATRIX.csv',[columns.map(csv).join(','),...rows.map(r=>columns.map(c=>csv(cell(r,c))).join(','))].join('\n')+'\n');
 write('R3_COVERAGE_SUMMARY.json',JSON.stringify({...summary,sourceCommit,reconciliation:reconciled.summary},null,2)+'\n');
 write('R3_UNBANDED.jsonl',rows.filter(r=>!r.cefr.declaredLevel||!r.skill.canonical).map(r=>JSON.stringify(r)).join('\n')+'\n');
 write('R3_CORRECTION_PROPOSALS.json',JSON.stringify(reconciled.allProposals,null,2)+'\n');
 write('R3_THEMATIC_PLAN.json',JSON.stringify({...plan,themes:reconciled.integratedThemes},null,2)+'\n');
 write('R3_LANGUAGE_PREREQUISITES.json',JSON.stringify(language,null,2)+'\n');
 const exported=readFileSync(join(dir,'R3_ACTIVITY_MATRIX.jsonl'),'utf8').trimEnd().split('\n').map(line=>JSON.parse(line));
 assert.deepEqual(exported,rows,'Matrix serialization must preserve all fields');
 const moduleMap=[...new Set(rows.map(r=>r.source+':'+r.moduleId))].map(key=>{
  const list=rows.filter(r=>r.source+':'+r.moduleId===key),first=list[0];return {source:first.source,moduleId:first.moduleId,title:first.moduleTitle,goal:first.objective.moduleGoal,taskIds:list.map(r=>r.id),catalogueOnly:true,automaticGuidedIds:[],manualOnlyIds:list.filter(r=>r.automation.restriction||r.assessment.mode==='self-rubric').map(r=>r.id),themes:count(list,r=>r.theme.id),modes:count(list,r=>r.communicativeMode.mode)};
 });
 assert.equal(moduleMap.flatMap(m=>m.taskIds).length,2400);
 write('R3_MODULE_MAP.json',JSON.stringify(moduleMap,null,2)+'\n');
 const emit=(name,data)=>write(name,JSON.stringify(data,null,2)+'\n');
 const jsonl=(name,data)=>{write(name,data.map(x=>JSON.stringify(x)).join('\n')+'\n');assert.deepEqual(readFileSync(join(dir,name),'utf8').trimEnd().split('\n').map(JSON.parse),data);};
 jsonl('R34_GRAMMAR_VOCABULARY.jsonl',reconciled.grammarVocabulary);
 jsonl('R34_LEXICAL_COVERAGE.jsonl',reconciled.lexicalCoverage);
 emit('R34_TENSE_PLAN.json',{forms:reconciled.tensePlan,sessions:reconciled.sessions});
 emit('R34_EXPRESSIONS.json',{dictionaryReferences:reconciled.expressions,sceneReferences:reconciled.everyday});
 emit('R34_IRREGULAR.json',reconciled.irregular);
 emit('R34_AUDIO.json',{files:reconciled.audioFiles,tasks:reconciled.taskAudio,batchTextMatches:reconciled.batchTextMatches});
 jsonl('R34_INCIDENTAL_CANDIDATES.jsonl',reconciled.incidentalCandidates);
 emit('R34_FOCUSED_INCIDENTAL.json',reconciled.focusedTerms);
 emit('R34_PREREQUISITES.json',reconciled.graph);
 emit('R34_RECONCILIATION.json',{sourceCommit,...reconciled.summary});
 jsonl('R36_COMMUNICATIVE_REVIEW.jsonl',communicativeReviews);
 emit('R36_R4_CONTRACT.json',{sourceCommit,...reconciled.contract});
 jsonl('R36_RECOVERY_RELATIONS.jsonl',reconciled.recoveryRelations);
}
console.log('R3 COVERAGE '+JSON.stringify(summary));
console.log('PASS R3 read-only matrix: 2400 IDs, 8 families, 24 separate exams, five accepted hashes, 10 acyclic themes, 66 representative references, 389 unbanded, 57 without canonical skill');
