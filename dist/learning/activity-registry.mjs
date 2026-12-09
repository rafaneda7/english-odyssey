// Load on demand, never from the initial route. Entries reference existing content.
import {lessons,assessments} from '../curriculum.js';
import {courses,practiceFor} from '../academy/tense-courses.mjs';
import {grammarCourses,grammarTasks} from '../academy/grammar-courses.mjs';
import {labTasks} from '../academy/tense-lab-model.mjs';
import {scenes} from '../academy/everyday-data.mjs';
import {skills,controlledTasks,productionTask} from '../academy/everyday-model.mjs';
import {questIds,questTasks} from '../academy/village-quest-model.mjs';
import {bankUnits,levelsBank} from '../academy/bank-model.mjs';
import {cefrPath} from '../academy/cefr-path.mjs';
import {evidenceRegister} from '../academy/cefr-coverage.mjs';
import {loadBatchJson} from '../academy/batch-data.mjs';
import {legacyActivityId,legacyActivityKey} from './learning-records.mjs';
export {legacyActivityId,legacyActivityKey};

export const sourceCounts=Object.freeze({legacy:56,batch01:114,grammar:137,tenses:117,tenseLabs:87,everyday:48,bank:1823,sideQuests:18});
const levelOf=value=>levelsBank.includes(value)?value:null;
const skillOf=t=>t.skill??(t.kind==='listen'?'listening':t.kind==='read'?'reading':null);
const freezeList=value=>Array.isArray(value)?Object.freeze([...value]):null;
export async function buildActivityRegistry(readJson=loadBatchJson){
 const index=new Map(),legacyKeys=new Map(),counts=Object.fromEntries(Object.keys(sourceCounts).map(k=>[k,0]));
 const refs=new Map(evidenceRegister(cefrPath,bankUnits).map(e=>[e.id,e]));
 function add(task,source,moduleId,position,meta={}){
  const id=meta.id??task.id;
  if(typeof id!=='string'||!id||index.has(id))throw Error('Invalid or duplicate activity ID: '+id);
  if(typeof task.prompt!=='string'||!task.prompt.trim())throw Error('Invalid activity content: '+id);
  const evidence=refs.get(id),manual=task.grading==='human_or_self_rubric';
  const entry=Object.freeze({id,source,moduleId,level:levelOf(meta.level??task.level),learningStage:meta.stage??null,
   skill:meta.skill??skillOf(task),competency:task.competency??null,kind:task.kind??meta.kind??null,
   assessmentMode:manual?'self-rubric':'automatic',grading:task.grading??'legacy-normalized',
   isAssessment:meta.isAssessment===true,legacyKey:meta.legacyKey??null,prerequisites:freezeList(meta.prerequisites),
   pedagogicalReference:evidence?Object.freeze({...evidence}):null,moduleCompetencies:freezeList(meta.competencies),
   reference:Object.freeze({path:meta.path,collection:meta.collection??'tasks',moduleId,index:position}),task});
  index.set(id,entry);counts[source]++;
  if(entry.legacyKey)legacyKeys.set(entry.legacyKey,entry);
 }
 for(const l of lessons)l.tasks.forEach((t,i)=>add(t,'legacy',l.id,i,{id:legacyActivityId(l.id,i),legacyKey:legacyActivityKey(l.id,i),level:l.level,path:'curriculum.js'}));
 const catalog=await readJson('catalog.json');
 if(catalog.batchId!=='eo-batch-01'||!Array.isArray(catalog.lessons)||!Array.isArray(catalog.assessments))throw Error('Invalid batch catalog');
 const batchLessons=new Map();
 for(const c of catalog.lessons){
  const data=await readJson(c.path);if(data.id!==c.id)throw Error('Batch ID mismatch: '+c.id);
  batchLessons.set(c.id,data);
  const meta={level:data.level,stage:c.stage,prerequisites:data.prerequisites,competencies:data.cefr?.competencies,path:'curriculum/expansion/batch-01/'+c.path};
  data.tasks.forEach((t,i)=>add(t,'batch01',data.id,i,meta));
  data.assessment.tasks.forEach((t,i)=>add(t,'batch01',data.assessment.id,i,{...meta,collection:'assessment.tasks',isAssessment:true}));
 }
 for(const c of catalog.assessments){const data=await readJson(c.path);if(data.id!==c.id)throw Error('Batch assessment ID mismatch: '+c.id);data.tasks.forEach((t,i)=>add(t,'batch01',data.id,i,{level:data.level,isAssessment:true,prerequisites:data.prerequisites,path:'curriculum/expansion/batch-01/'+c.path}));}
 for(const c of grammarCourses)grammarTasks(c).forEach((t,i)=>add(t,'grammar',c.id,i,{stage:c.stage,skill:'grammar',path:'academy/grammar-courses.mjs'}));
 for(const c of courses)practiceFor(c).forEach((t,i)=>add(t,'tenses',c.id,i,{skill:'grammar',path:'academy/tense-courses.mjs'}));
 for(const [mode,tasks] of Object.entries(labTasks))tasks.forEach((t,i)=>add(t,'tenseLabs',mode,i,{skill:'grammar',path:'academy/tense-lab-model.mjs'}));
 for(const scene of scenes){for(const [skill] of skills)controlledTasks(scene,skill).forEach((t,i)=>add(t,'everyday',scene.id,i,{skill,path:'academy/everyday-model.mjs',collection:skill}));for(const skill of ['writing','speaking'])add(productionTask(scene,skill),'everyday',scene.id,0,{skill,kind:skill,path:'academy/everyday-model.mjs',collection:skill+'-production'});}
 for(const u of bankUnits)u.tasks.forEach((t,i)=>add(t,'bank',u.id,i,{level:u.level,isAssessment:!!u.assessment,path:'academy/bank-model.mjs'}));
 for(const id of questIds){const l=batchLessons.get(id);questTasks(id).forEach((t,i)=>add(t,'sideQuests',id,i,{level:l?.level,path:'academy/village-quest-model.mjs'}));}
 for(const [source,count] of Object.entries(sourceCounts))if(counts[source]!==count)throw Error('Incomplete activity family: '+source);
 const entries=Object.freeze([...index.values()]);
 return Object.freeze({size:entries.length,counts:Object.freeze(counts),entries,get:id=>index.get(id),fromLegacyKey:key=>legacyKeys.get(key),legacyExams:assessments});
}
let pending;
export function loadActivityRegistry(){
 if(!pending){const request=buildActivityRegistry();pending=request;request.catch(()=>{if(pending===request)pending=undefined;});}
 return pending;
}
