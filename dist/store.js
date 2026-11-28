import {lessons,levels} from './curriculum.js';
import {toast} from './common.js';
const KEY='englishOdyssey.save.v1';
const ids=new Set(lessons.map(l=>l.id)), levelIds=new Set(levels.map(l=>l.id));
const safeNum=(n,max)=>Number.isInteger(n)&&n>=0?Math.min(n,max):0;
const text=(x,max)=>typeof x==='string'?x.slice(0,max):'';
export const reviewKey=(l,i)=>l.id+'@'+i;
const reviewIds=new Set(lessons.flatMap(l=>l.words.map((_,i)=>reviewKey(l,i))));
const clampCoord=(x,def)=>Number.isFinite(x)&&x>=0&&x<=1?x:def;
function fresh(){return {version:1,name:'',locale:'us',level:'Pre-A1',completed:{},attempts:{},exam:{},review:{},quest:0,pos:{x:.49,y:.86},facing:0};}
export function restore(raw){
 if(!raw||raw.version!==1||Array.isArray(raw)||typeof raw!=='object')throw Error('Formato de partida incompatible.');
 const s=fresh();s.name=text(raw.name,30);s.locale=raw.locale==='gb'?'gb':'us';s.level=levelIds.has(raw.level)?raw.level:'Pre-A1';
 for(const [k,n] of Object.entries(raw.completed??{}))if(ids.has(k)&&Number.isInteger(n))s.completed[k]=safeNum(n,100);
 for(const [k,v] of Object.entries(raw.attempts??{}))if(ids.has(k)&&v&&typeof v==='object')s.attempts[k]={right:safeNum(v.right,100000),total:safeNum(v.total,100000)};
 for(const [k,n] of Object.entries(raw.exam??{}))if(levelIds.has(k)&&Number.isInteger(n))s.exam[k]=safeNum(n,100);
 for(const [k,v] of Object.entries(raw.review??{}))if(reviewIds.has(k)&&v&&Number.isFinite(v.due))s.review[k]={due:Math.max(0,v.due),box:safeNum(v.box,6)};
 s.quest=safeNum(raw.quest,4);s.pos={x:clampCoord(raw.pos?.x,.49),y:clampCoord(raw.pos?.y,.86)};s.facing=safeNum(raw.facing,3);return s;
}
function read(){try{return restore(JSON.parse(localStorage.getItem(KEY)))}catch{return fresh()}}
export let state=read();
let failed=false;
export function save(){try{localStorage.setItem(KEY,JSON.stringify(state));failed=false;}catch{if(!failed)toast('No se ha podido guardar en este navegador. Puedes exportar tu partida desde Mi progreso.');failed=true;}}
export function importSave(data){state=restore(data);save();}
export function addReview(l,i){const k=reviewKey(l,i);if(!state.review[k])state.review[k]={due:0,box:0};}
export function finishLesson(l,correct){const pct=Math.round(correct*100/l.tasks.length);const a=state.attempts[l.id]??{total:0,right:0};a.right+=correct;a.total+=l.tasks.length;state.attempts[l.id]=a;if(pct>=75){state.completed[l.id]=Math.max(state.completed[l.id]??0,pct);}l.words.forEach((_,i)=>addReview(l,i));save();return pct;}
export function dueCards(){return lessons.flatMap(l=>l.words.map((w,i)=>({l,w,i,key:reviewKey(l,i)}))).filter(c=>state.review[c.key]&&state.review[c.key].due<=Date.now());}
export function markCard(k,ok){const p=state.review[k]??{box:0};const box=ok?Math.min(6,p.box+1):0;state.review[k]={box,due:Date.now()+(ok?[0,1,3,7,14,30,60][box]*86400000:600000)};save();}
export const xp=()=>50*Object.keys(state.completed).length+25*state.quest+Object.values(state.exam).filter(n=>n>=75).length*40;
