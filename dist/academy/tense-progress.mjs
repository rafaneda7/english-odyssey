import {validAggregateSession,writeScopedRecord} from '../learning/learning-records.mjs';
export function readTenseResult(previous) {
  if (!validAggregateSession(previous)) return null;
  return {best:previous.best,last:previous.last,runs:previous.runs};
}
export function nextTenseResult(previous,right,total) {
  if (!Number.isSafeInteger(total) || total < 1 || !Number.isSafeInteger(right) || right < 0 || right > total) throw new RangeError('Invalid practice score');
  const old=readTenseResult(previous), pct=Math.round(right*100/total);
  if(previous!=null&&(!old||old.runs===Number.MAX_SAFE_INTEGER))throw Error('Sesión incompatible o saturada; no se sobrescribió. Exporta tu partida o recupera una copia anterior.');
  return {...previous,best:Math.max(old?.best??0,pct),last:pct,runs:Math.min(Number.MAX_SAFE_INTEGER,(old?.runs??0)+1)};
}

export function updateAggregateSession(state,scope,id,right,total,area=null){
 const object=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
 const ns=state.learning?.[scope],map=area===null?ns:ns?.[area];
 if(ns!==undefined&&!object(ns)||map!==undefined&&!object(map)||map&&Object.hasOwn(map,id)&&map[id]==null)throw Error('Registro de sesión incompatible; no se sobrescribió.');
 const result=nextTenseResult(map?.[id],right,total);
 if(area===null){state.learning??={};state.learning[scope]={...map,[id]:result};}
 else writeScopedRecord(state,scope,area,id,result);
 return result;
}
