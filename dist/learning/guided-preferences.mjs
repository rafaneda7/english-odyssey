// R4.3: preparation choice and shared eligibility policy; never changes R2 ranking or Store v1.
import {activityRecordStatus, aggregateSources} from './learning-records.mjs';
export const preparationPolicyVersion = 'R4.3-1';
const levels = Object.freeze(['Pre-A1','A1','A2','B1','B1+','B2']);
export const preparationProfiles = Object.freeze(['initial',...levels,'all']);
export const normalizePreparation = value => preparationProfiles.includes(value) ? value : 'initial';
export const preparationLabel = value => {
  const profile=normalizePreparation(value);
  return profile==='all'?'Todos · exploración deliberada':profile==='initial'?'Fundamentos · Pre-A1/A1':profile==='B1+'?'Hasta B1+ · consolidación': 'Hasta '+profile;
};
export function preparationAllows(profile, level) {
  const selected=normalizePreparation(profile);
  if(selected==='all')return true;
  const ceiling=selected==='initial'?1:levels.indexOf(selected);
  const position=levels.indexOf(level);
  return position>=0&&position<=ceiling;
}
function writable(state,entry) {
  const {status,record}=activityRecordStatus(state,entry);
  if(status==='incompatible'||record?.attempts===Number.MAX_SAFE_INTEGER)return false;
  const stats=aggregateSources.includes(entry.source)&&state?.skills?.[entry.task.kind];
  return !stats||(Number.isSafeInteger(stats.total)&&stats.total<Number.MAX_SAFE_INTEGER&&Number.isSafeInteger(stats.right)&&stats.right>=0&&stats.right<=stats.total);
}
// Both consumers call this stable filter with the SAME gate, scope, skill and clock.
// Gate owns identity, normative exclusions and compatible automatic evidence; R2 owns ranking/reasons.
// No fallback to a broader level and no artificial filling.
export function rankedPreparation({gate,registry,scope,skill='all',state,profile='initial',now=Date.now(),limit=2400}) {
  if(!['all','grammar','listening','reading'].includes(skill)||!Array.isArray(scope))throw Error('Ámbito de práctica no válido');
  const seen=new Set(), allowed=new Set(scope);
  const ranked=gate.previewRecommendations(state,{level:'all',skill,now,limit:2400},scope);
  return ranked.filter(item=>{
    const entry=registry.get(item.id);
    if(!entry||!allowed.has(item.id)||seen.has(item.id)||!preparationAllows(profile,entry.level)||!writable(state,entry))return false;
    seen.add(item.id);return true;
  }).slice(0,Math.max(0,Math.min(2400,Number.isSafeInteger(limit)?limit:0)));
}
const key = 'englishOdyssey.guidance.ui.v1';
export const goals = [
  {id:'start', title:'Empezar desde cero', hint:'Saludos, nombres y primeras frases', theme:'identity'},
  {id:'daily', title:'Hablar en mi día a día', hint:'Rutinas, familia y horarios', theme:'routines'},
  {id:'work', title:'Usar el inglés en el trabajo', hint:'Instrucciones, tareas y responsabilidades', theme:'work'},
  {id:'travel', title:'Preparar un viaje', hint:'Indicaciones, billetes y cambios de planes', theme:'travel'},
  {id:'grammar', title:'Entender la gramática', hint:'Del presente a las historias y los planes', theme:'routines', skill:'grammar'},
  {id:'listen', title:'Comprender lo que escucho', hint:'Reconocer información en situaciones cotidianas', theme:'identity', skill:'listening'},
  {id:'words', title:'Ampliar mi vocabulario', hint:'Palabras para comprar y pedir lo que necesito', theme:'shopping'}
];
const cleanGoals = list => Array.isArray(list) ? [...new Set(list.filter(id => goals.some(g => g.id === id)))] : [];
const initial = () => ({version:1, goals:[], draft:null, confirmed:false, theme:'', preparation:'initial'});
function clean(value) {
  if (value?.version !== 1) return initial();
  return {version:1, goals:cleanGoals(value.goals), draft:Array.isArray(value.draft) ? cleanGoals(value.draft) : null,
    preparation:normalizePreparation(value.preparation), confirmed:value.confirmed === true, theme:typeof value.theme === 'string' && /^[a-z-]{1,24}$/.test(value.theme) ? value.theme : ''};
}
let current;
let memoryOnly = false;
export function preferences() {
  if (!memoryOnly) {
    try { current = clean(JSON.parse(localStorage.getItem(key))); }
    catch { current = initial(); memoryOnly = true; }
  }
  return structuredClone(current ?? initial());
}
export function remember(changes) {
  current = clean({...preferences(), ...changes});
  try { localStorage.setItem(key, JSON.stringify(current)); memoryOnly = false; }
  catch { memoryOnly = true; }
  return !memoryOnly;
}
export const temporaryPreferences = () => memoryOnly;
