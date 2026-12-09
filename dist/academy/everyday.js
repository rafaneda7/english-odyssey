import {main,esc,crumb,toast} from '../common.js';
import {state,save} from '../store.js';
import {exercise} from '../academy.js';
import {audioButton} from '../sound.js';
import {scenes} from './everyday-data.mjs';
import {skills,controlledTasks,productionTask,evaluateProduction} from './everyday-model.mjs';
import {readTenseResult,updateAggregateSession} from './tense-progress.mjs';
import {writeScopedRecord,mergeTaskRecord} from '../learning/learning-records.mjs';
const a=(route,label)=>'<a class="btn outline" href="#'+esc(route)+'">'+esc(label)+'</a>';
const p=(title,body)=>'<section class="panel"><h2>'+esc(title)+'</h2>'+body+'</section>';
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
const records=()=>obj(state.learning?.everyday)?state.learning.everyday:{};
const session=(scene,skill)=>readTenseResult(records().sessions?.[scene.id+':'+skill]);
const summary=(scene,skill)=>{const r=session(scene,skill);return r?'Última '+r.last+' % · Mejor '+r.best+' %':'Sin práctica terminada';};
function persist(area,key,value){
 try{writeScopedRecord(state,'everyday',area,key,value);}catch{toast('Registro incompatible: no se sobrescribió.');return false;}
 return save();
}
function wrap(title,body){main().innerHTML='<div class="page-wrap thematic-academy">'+crumb(title,'Everyday English','everyday')+'<div class="page-heading"><div class="eyebrow">Everyday English</div><h1>'+esc(title)+'</h1></div>'+body+'</div>';}
const bilingual=rows=>rows.map(([en,es])=>'<div class="example"><div><strong lang="en">'+esc(en)+'</strong><small>'+esc(es)+'</small></div>'+audioButton(en)+'</div>').join('');
export function everyday(id='',mode=''){
 const scene=scenes.find(s=>s.id===id);
 if(!scene){
 const filter=skills.find(([k])=>k===id);
 wrap(filter?filter[1]+' Academy':'Everyday English',p('Situaciones comunicativas','<p>Practica situaciones cotidianas. La lectura, escucha y escritura controlada tienen corrección automática; la producción abierta utiliza autoevaluación explícita. Los audios de estas escenas usan las voces disponibles del navegador.</p><div class="actions">'+skills.map(([k,label])=>a('everyday/'+k,label)).join('')+a('everyday','Todas las escenas')+'</div><div class="lab-grid">'+scenes.map(s=>'<a class="panel lab-tile" href="#everyday/'+esc(s.id)+(filter?'/'+filter[0]:'')+'"><b>'+esc(s.title)+'</b><small>'+esc(s.goal)+'</small></a>').join('')+'</div>'));return;
 }
 const current=skills.find(([k])=>k===mode);
 if(mode==='write-production'||mode==='speak-production')return production(scene,mode==='write-production'?'writing':'speaking');
 if(current){
  const tasks=controlledTasks(scene,mode),task=productionTask(scene,mode);
  wrap(scene.title+' · '+current[1],p('Objetivo','<p>'+esc(scene.goal)+'</p>'+(tasks.length?'<p>'+tasks.length+' preguntas controladas · '+esc(summary(scene,mode))+'</p><button class="btn primary" id="everyday-start">Empezar práctica</button>':'')+(task?a('everyday/'+scene.id+'/'+(mode==='writing'?'write-production':'speak-production'),'Producción abierta con rúbrica'):'')+a('everyday/'+scene.id,'Modelo y expresiones')+(mode==='speaking'?a('taller/oral/A1','Taller oral existente con grabación opcional'):'')+(mode==='listening'?'<p>Escucha a velocidad normal o lenta. Si no hay voz disponible, no interpretes una prueba fallida como falta de comprensión.</p>':'')));
  if(tasks.length)document.querySelector('#everyday-start').onclick=()=>exercise(tasks,{activitySource:'everyday',label:scene.title+' · '+current[1],back:'everyday/'+scene.id+'/'+mode,practice:true,onFinish:(n,total)=>{try{updateAggregateSession(state,'everyday',scene.id+':'+mode,n,total,'sessions');save();}catch(error){toast(error.message);}return Math.round(n*100/total);},next:()=> 'everyday/'+scene.id+'/'+mode});
  return;
 }
 wrap(scene.title,p('Situación','<p>'+esc(scene.context)+'</p><p>'+esc(scene.goal)+'</p>')+p('Diálogo modelo',bilingual(scene.dialogue))+p('Expresiones útiles',bilingual(scene.phrases))+p('Practica las cuatro competencias',skills.map(([k,label])=>a('everyday/'+scene.id+'/'+k,label)).join('')+a('everyday','Todas las escenas')));
}
function production(scene,skill){
 const task=productionTask(scene,skill),back='everyday/'+scene.id+'/'+skill,old=records().rubrics?.[task.id];let done=false;
 wrap(scene.title+' · '+(skill==='writing'?'Writing':'Speaking'),p('Realiza tu intento','<p>'+esc(task.prompt)+'</p><p>El modelo se revela después de tu intento. No se guarda el texto ni se analiza la pronunciación automáticamente.</p><form id="everyday-attempt">'+(skill==='writing'?'<label for="everyday-text">Tu texto (no se guarda)</label><textarea id="everyday-text" required rows="5" maxlength="2000" lang="en"></textarea>':'<label><input id="everyday-spoken" type="checkbox" required> He realizado la tarea en voz alta.</label>')+'<button class="btn primary" type="submit">Ver modelo y criterios</button></form><div id="everyday-rubric"></div>'+a(back,'Volver')));
 const attempt=document.querySelector('#everyday-attempt'),slot=document.querySelector('#everyday-rubric');
 attempt.onsubmit=e=>{e.preventDefault();if(done||attempt.dataset.revealed)return;if(skill==='writing'&&!document.querySelector('#everyday-text').value.trim()){toast('Escribe tu intento antes de ver el modelo.');return;}
 attempt.dataset.revealed='yes';attempt.querySelectorAll('textarea,input,button').forEach(el=>el.disabled=true);
 slot.innerHTML='<h3>Modelo de referencia</h3><p lang="en">'+esc(task.model)+'</p>'+audioButton(task.model)+'<form id="everyday-score"><p>Marca solo los criterios que realmente cumple tu intento. Puedes pedir a otra persona que lo revise.</p>'+task.rubric.map((c,i)=>'<label><input type="checkbox" name="criterion" value="'+i+'"> '+esc(c.criterion)+'</label>').join('')+'<button class="btn primary" type="submit">Guardar autoevaluación</button></form>';
 const form=document.querySelector('#everyday-score');form.onsubmit=ev=>{ev.preventDefault();if(done)return;done=true;const r=evaluateProduction(task,new FormData(form).getAll('criterion').map(Number));let ok=false;try{ok=persist('rubrics',task.id,{...mergeTaskRecord(records().rubrics?.[task.id],r.met,true),points:r.points,max:r.max});}catch(error){toast(error.message);}slot.innerHTML='<div class="feedback '+(r.met?'good':'retry')+'" role="status"><strong>Autoevaluación: '+r.points+' / '+r.max+'</strong><p>'+(r.met?'Has declarado cumplir todos los criterios.':'Revisa el modelo y vuelve a practicar los criterios pendientes.')+'</p><p>'+(ok?'Resultado guardado.':'Resultado no guardado.')+'</p></div>'+a(back,'Volver')+a('everyday/'+scene.id+(skill==='writing'?'/write-production':'/speak-production'),'Repetir');};
 };
}
export function everydayProgress(){
 return p('Everyday English','<p>Resultados de preguntas controladas y autoevaluaciones declaradas, no certificación de dominio.</p>'+scenes.map(s=>'<article><h3><a href="#everyday/'+esc(s.id)+'">'+esc(s.title)+'</a></h3><p>'+['reading','listening','writing'].map(k=>esc(k)+': '+esc(summary(s,k))).join(' · ')+'</p><p>Producción abierta revisada: '+['writing','speaking'].filter(k=>records().rubrics?.[productionTask(s,k).id]?.attempts>0).length+' / 2</p></article>').join(''));
}
