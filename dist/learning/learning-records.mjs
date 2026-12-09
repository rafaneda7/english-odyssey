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
 const previous=own(own(old,area),id);
 state.learning[scope]={...old,[area]:{...old?.[area],[id]:area==='words'?mergeReviewRecord(previous,value):value}};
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

// Aggregate session projections are for display only. Writes use the raw record.
export function validAggregateSession(r){
 return object(r)&&[r.best,r.last].every(n=>Number.isInteger(n)&&n>=0&&n<=100)&&r.last<=r.best&&Number.isSafeInteger(r.runs)&&r.runs>=1;
}
export function validRichSession(r){
 return object(r)&&[r.autoCorrect,r.autoTotal,r.manualMet,r.manualTotal].every(n=>Number.isSafeInteger(n)&&n>=0)&&r.autoCorrect<=r.autoTotal&&r.manualMet<=r.manualTotal&&r.autoTotal+r.manualTotal>0&&typeof r.passed==='boolean'&&typeof r.lastPassed==='boolean'&&(!r.lastPassed||r.passed)&&Number.isSafeInteger(r.runs)&&r.runs>=1&&validTimestamp(r.at);
}
function validDiagnostic(data,session){
 if(!object(data)||!Object.values(data).every(v=>object(v)&&Number.isSafeInteger(v.total)&&v.total>0&&Number.isSafeInteger(v.met)&&v.met>=0&&v.met<=v.total&&typeof v.manual==='boolean'))return false;
 const sum=(manual,key)=>Object.values(data).filter(v=>v.manual===manual).reduce((n,v)=>n+v[key],0);
 return sum(false,'total')===session.autoTotal&&sum(false,'met')===session.autoCorrect&&sum(true,'total')===session.manualTotal&&sum(true,'met')===session.manualMet;
}
const incompatibleSession=()=>Error('Sesión incompatible o saturada; no se sobrescribió. Exporta tu partida o recupera una copia anterior.');
export function mergeRichSession(previous,totals,passed,skillResults,now=Date.now()){
 if(previous!==undefined&&(!validRichSession(previous)||previous.runs===Number.MAX_SAFE_INTEGER))throw incompatibleSession();
 const result={...previous,...totals,passed:passed||previous?.passed===true,lastPassed:passed,runs:(previous?.runs??0)+1,at:now};
 if(!validRichSession(result))throw incompatibleSession();
 if(skillResults!==undefined){
  if(!validDiagnostic(skillResults,result))throw incompatibleSession();
  if(previous&&Object.hasOwn(previous,'skillResults')){
   if(!validDiagnostic(previous.skillResults,previous)||Object.keys(previous.skillResults).length!==Object.keys(skillResults).length||Object.keys(skillResults).some(k=>!Object.hasOwn(previous.skillResults,k)))throw incompatibleSession();
  }
  result.skillResults=Object.fromEntries(Object.entries(skillResults).map(([k,v])=>[k,{...previous?.skillResults?.[k],...v}]));
 }
 return result;
}
export function hasIncompatibleSessions(state){
 const learning=state?.learning;
 for(const scope of ['grammarTopics','tenseCourses','tenseLabs','everyday','curriculumBank','curriculumBatch01']){
  const nested=['everyday','curriculumBank','curriculumBatch01'].includes(scope),ns=own(learning,scope),map=nested?own(ns,'sessions'):ns;
  if(ns!==undefined&&!object(ns)||map!==undefined&&!object(map))return true;
  const rich=scope==='curriculumBank'||scope==='curriculumBatch01';
  for(const [id,r] of Object.entries(map??{}))if(!(rich?validRichSession(r):validAggregateSession(r))||scope==='curriculumBank'&&id.startsWith('checkpoint-')&&Object.hasOwn(r,'skillResults')&&!validDiagnostic(r.skillResults,r))return true;
 }
 return false;
}
export function mergeReviewRecord(old,next){
 if(old!==undefined&&(!object(old)||!Number.isInteger(old.box)||old.box<0||old.box>6||!Number.isFinite(old.due)||old.due<0))throw Error('Ficha incompatible; no se sobrescribió. Exporta tu partida o recupera una copia anterior.');
 return {...old,...next};
}

// Structural validation is immediate. Catalog validation is deliberately lazy.
export function hasEvidenceToCheck(state){
 return [['unifiedEvidence','tasks'],['curriculumBatch01','tasks'],['curriculumBank','tasks'],['everyday','rubrics']].some(([scope,area])=>{const map=own(own(state?.learning,scope),area);return object(map)&&Object.keys(map).length>0;});
}
export function hasCanonicalIncompatibleEvidence(state,entries){
 for(const entry of entries)if(activityRecordStatus(state,entry).status==='incompatible')return true;
 return false;
}

// Historical review-only verb cards remain legitimate. Presence is never inferred from truthiness.
export function irregularMapStatus(state){
 const map=own(state?.learning,'irregularVerbs');
 return map===undefined?'absent':object(map)?'valid':'incompatible';
}
export function irregularCardStatus(state,id){
 if(irregularMapStatus(state)==='incompatible')return {status:'incompatible',record:null};
 const record=own(own(state?.learning,'irregularVerbs'),id);
 if(record===undefined)return {status:'absent',record:null};
 const hasAttempts=object(record)&&['attempts','correct','last','mode','at'].some(k=>Object.hasOwn(record,k));
 if(!object(record)||!Number.isInteger(record.box)||record.box<0||record.box>6||!Number.isFinite(record.due)||record.due<0||hasAttempts&&!validTaskRecord(record,'auto'))return {status:'incompatible',record:null};
 return {status:'valid',record};
}
export function updateIrregularCard(state,id,ok,next,now=Date.now()){
 const {status,record}=irregularCardStatus(state,id);
 if(status==='incompatible')throw Error('Registro de verbos incompatible; no se guardó el intento. Exporta tu partida o recupera una copia anterior.');
 const card=mergeReviewRecord(record??undefined,next);
 const item={...card,...mergeTaskRecord(record&&Object.hasOwn(record,'attempts')?record:undefined,ok,false,now),box:card.box,due:card.due};
 state.learning??={};state.learning.irregularVerbs={...state.learning.irregularVerbs,[id]:item};
 return item;
}
