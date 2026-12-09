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
 if(old!==undefined&&!object(old))throw Error('Registro curricular incompatible; restaura una copia anterior.');
 if(own(old,area)!==undefined&&!object(old[area]))throw Error('Registro curricular incompatible en '+area);
 state.learning??={};
 state.learning[scope]={...old,[area]:{...old?.[area],[id]:value}};
}
export function mergeTaskRecord(old,ok,manual,now=Date.now()){
 if(typeof ok!=='boolean'||typeof manual!=='boolean'||!validTimestamp(now))throw Error('Evidencia incompatible.');
 if(old!==undefined&&(!validTaskRecord(old,manual?'self':'auto')||old.attempts===Number.MAX_SAFE_INTEGER))throw Error('Registro individual incompatible o saturado; no se sobrescribió. Exporta tu partida o recupera una copia anterior.');
 return {...old,...nextTaskRecord(old,ok,manual,now)};
}
export const validTimestamp=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;
export function validTaskRecord(record,mode){
 return object(record)&&Number.isSafeInteger(record.attempts)&&record.attempts>0&&Number.isSafeInteger(record.correct)&&record.correct>=0&&record.correct<=record.attempts&&typeof record.last==='boolean'&&(mode==='auto'||mode==='self')&&record.mode===mode&&validTimestamp(record.at)&&(record.last?record.correct>0:record.correct<record.attempts);
}
// Only sources that previously had aggregate scores need this additional item evidence.
// Existing rich records remain canonical, never mirrored into this namespace.
export function recordActivityEvidence(state,id,source,ok,now=Date.now()){
 if(!aggregateSources.includes(source)||typeof id!=='string'||!id||typeof ok!=='boolean'||!validTimestamp(now))throw Error('Invalid activity evidence');
 const previous=own(own(own(state.learning,'unifiedEvidence'),'tasks'),id);
 if(previous!==undefined&&(!validTaskRecord(previous,'auto')||previous.source!==source))throw Error('Registro individual incompatible; no se sobrescribió.');
 writeScopedRecord(state,'unifiedEvidence','tasks',id,{...mergeTaskRecord(previous,ok,false,now),source});
}
export function activityRecordStatus(state,entry){
 const learning=state?.learning,mode=entry.assessmentMode==='self-rubric'?'self':'auto';
 let scope,area='tasks',source;
 if(entry.source==='batch01'||entry.source==='sideQuests')scope='curriculumBatch01';
 else if(entry.source==='bank')scope='curriculumBank';
 else if(entry.source==='everyday'&&mode==='self'){scope='everyday';area='rubrics';}
 else if(aggregateSources.includes(entry.source)&&mode==='auto'){scope='unifiedEvidence';source=entry.source;}
 else return {status:'absent',record:null};
 const namespace=own(learning,scope),map=own(namespace,area);
 if(namespace!==undefined&&!object(namespace)||map!==undefined&&!object(map))return {status:'incompatible',record:null};
 const record=own(map,entry.id);
 if(record===undefined)return {status:'absent',record:null};
 if(!validTaskRecord(record,mode)||source!==undefined&&record.source!==source)return {status:'incompatible',record:null};
 return {status:'valid',record};
}
export function readActivityRecord(state,entry){return activityRecordStatus(state,entry).record;}
// Do not mutate imported evidence. Storage warnings survive reload and unrelated saves.
export function hasIncompatibleEvidence(state){
 for(const [scope,area] of [['unifiedEvidence','tasks'],['curriculumBatch01','tasks'],['curriculumBank','tasks'],['everyday','rubrics']]){
  const ns=own(state?.learning,scope),map=own(ns,area);
  if(ns!==undefined&&!object(ns)||map!==undefined&&!object(map))return true;
  for(const record of Object.values(map??{}))if(!validTaskRecord(record,scope==='everyday'?'self':scope==='unifiedEvidence'?'auto':record?.mode)||scope==='unifiedEvidence'&&!aggregateSources.includes(record.source))return true;
 }
 return false;
}
