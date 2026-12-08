// Read and write the existing v1 learning object; store.js remains the only save boundary.
import {nextTaskRecord} from '../academy/expansion-model.mjs';
const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
const own=(v,k)=>object(v)&&Object.hasOwn(v,k)?v[k]:undefined;
export const legacyActivityId=(lessonId,index)=>'inventory-legacy-'+lessonId+'-'+index;
export const legacyActivityKey=(lessonId,index)=>lessonId+'@'+index;
export const aggregateSources=Object.freeze(['legacy','grammar','tenses','tenseLabs','everyday']);
export function writeScopedRecord(state,scope,area,id,value){
 if(state.learning!=null&&!object(state.learning))throw Error('Registro curricular incompatible; restaura una copia anterior.');
 const old=own(state.learning,scope);
 if(old!=null&&!object(old))throw Error('Registro curricular incompatible; restaura una copia anterior.');
 if(own(old,area)!=null&&!object(old[area]))throw Error('Registro curricular incompatible en '+area);
 state.learning??={};
 state.learning[scope]={...old,[area]:{...old?.[area],[id]:value}};
}
export function mergeTaskRecord(old,ok,manual,now=Date.now()){
 return {...(object(old)?old:{}),...nextTaskRecord(old,ok,manual,now)};
}
export function validTaskRecord(record,mode){
 return object(record)&&Number.isSafeInteger(record.attempts)&&record.attempts>0&&Number.isSafeInteger(record.correct)&&record.correct>=0&&record.correct<=record.attempts&&typeof record.last==='boolean'&&record.mode===mode&&Number.isFinite(record.at)&&record.at>=0&&(!record.last||record.correct>0);
}
// Only sources that previously had aggregate scores need this additional item evidence.
// Existing rich records remain canonical, never mirrored into this namespace.
export function recordActivityEvidence(state,id,source,ok,now=Date.now()){
 if(!aggregateSources.includes(source)||typeof id!=='string'||!id||typeof ok!=='boolean'||!Number.isFinite(now)||now<0)throw Error('Invalid activity evidence');
 const previous=own(own(own(state.learning,'unifiedEvidence'),'tasks'),id);
 if(previous!==undefined&&(!validTaskRecord(previous,'auto')||previous.source!==source))throw Error('Registro individual incompatible; no se sobrescribió.');
 writeScopedRecord(state,'unifiedEvidence','tasks',id,{...mergeTaskRecord(previous,ok,false,now),source});
}
export function readActivityRecord(state,entry){
 const learning=state?.learning,mode=entry.assessmentMode==='self-rubric'?'self':'auto';
 let record;
 if(entry.source==='batch01'||entry.source==='sideQuests')record=own(own(own(learning,'curriculumBatch01'),'tasks'),entry.id);
 else if(entry.source==='bank')record=own(own(own(learning,'curriculumBank'),'tasks'),entry.id);
 else if(entry.source==='everyday'&&mode==='self')record=own(own(own(learning,'everyday'),'rubrics'),entry.id);
 else if(aggregateSources.includes(entry.source)&&mode==='auto'){
  record=own(own(own(learning,'unifiedEvidence'),'tasks'),entry.id);
  if(record?.source!==entry.source)return null;
 }
 return validTaskRecord(record,mode)?record:null;
}
