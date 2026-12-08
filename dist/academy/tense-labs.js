import {main,esc,crumb,toast} from '../common.js';
import {exercise} from '../academy.js';
import {state,save} from '../store.js';
import {courses} from './tense-courses.mjs';
import {labModes,tasksFor,labKey} from './tense-lab-model.mjs';
import {readTenseResult,nextTenseResult} from './tense-progress.mjs';
const a=(route,label)=>'<a class="btn outline" href="#'+esc(route)+'">'+esc(label)+'</a>';
const panel=(title,body)=>'<section class="panel"><h2>'+esc(title)+'</h2>'+body+'</section>';
const record=(mode,tense='')=>readTenseResult(state.learning?.tenseLabs?.[labKey(mode,tense)]);
const status=(mode,tense='')=>{const r=record(mode,tense);return r?'Última: '+r.last+' % · Mejor: '+r.best+' % · '+r.runs+' sesiones':'Sin sesión terminada';};
export function tenseLabLinks(tense=''){return labModes.filter(([id])=>tasksFor(id,tense).length).map(([id,title])=>a('tense-labs/'+id+(tense?'/'+tense:''),title+' ('+tasksFor(id,tense).length+')')).join('');}
function wrap(title,body){main().innerHTML='<div class="page-wrap thematic-academy">'+crumb(title,'Tiempos verbales','tiempos')+'<div class="page-heading"><div class="eyebrow">Interactive Tense Labs</div><h1>'+esc(title)+'</h1></div>'+body+'</div>';}
export function tenseLabs(mode='',tense=''){
 const current=labModes.find(x=>x[0]===mode);
 if(!current){wrap('Interactive Tense Labs',panel('Practica el uso, no solo las tablas','<p>Identifica, selecciona, transforma y corrige. Las respuestas son controladas; se explican al comprobarlas. No se evalúa producción libre.</p>'+labModes.map(([id,title,desc])=>'<article class="example"><div><h3>'+esc(title)+'</h3><p>'+esc(desc)+'</p><small>'+tasksFor(id).length+' actividades · '+esc(status(id))+'</small></div>'+a('tense-labs/'+id,'Abrir')+'</article>').join('')));return;}
 const allowed=courses.filter(c=>tasksFor(mode,c.id).length),chosen=allowed.some(c=>c.id===tense)?tense:'',tasks=tasksFor(mode,chosen);
 wrap(current[1],panel('Sesión de práctica','<p>'+esc(current[2])+'</p><label for="tense-lab-filter">Filtrar por tiempo verbal</label><select id="tense-lab-filter"><option value="">Todos los tiempos disponibles</option>'+allowed.map(c=>'<option value="'+esc(c.id)+'"'+(chosen===c.id?' selected':'')+'>'+esc(c.name)+'</option>').join('')+'</select><p>'+tasks.length+' actividades · '+esc(status(mode,chosen))+'</p><p>En escritura, utiliza formas completas sin contracciones. La corrección utiliza el motor de respuestas controladas, no un corrector general de inglés.</p><button class="btn primary" id="tense-lab-start">Empezar práctica</button>'+a('tense-labs','Todos los laboratorios')));
 document.querySelector('#tense-lab-filter').onchange=e=>{location.hash='tense-labs/'+mode+(e.target.value?'/'+e.target.value:'');};
 const route='tense-labs/'+mode+(chosen?'/'+chosen:'');
 document.querySelector('#tense-lab-start').onclick=()=>exercise(tasks,{activitySource:'tenseLabs',label:current[1],back:route,practice:true,onFinish:(right,total)=>{
 const pct=Math.round(right*100/total),old=state.learning?.tenseLabs;
 if(old!=null&&(typeof old!=='object'||Array.isArray(old))){toast('Registro de laboratorios incompatible. No se sobrescribió.');return pct;}
 state.learning??={};const key=labKey(mode,chosen);state.learning.tenseLabs={...old,[key]:nextTenseResult(old?.[key],right,total)};save();return pct;},next:()=>route});
}
export function tenseLabsProgress(){return panel('Laboratorios de tiempos verbales','<p>Resultados de sesiones completas; los filtros tienen registros independientes. No certifican dominio.</p>'+labModes.map(([id,title])=>'<p><a href="#tense-labs/'+id+'">'+esc(title)+'</a> · '+esc(status(id))+'</p>').join('')+a('tense-labs','Practicar'));}
