import {main,esc,crumb} from '../common.js';
import {exercise} from '../academy.js';
import {state,save} from '../store.js';
import {audioButton} from '../sound.js';
import {grammarCourses,grammarTasks} from './grammar-courses.mjs';
import {readTenseResult,nextTenseResult} from './tense-progress.mjs';
const a=(route,label)=>'<a class="btn outline" href="#'+esc(route)+'">'+esc(label)+'</a>';
const panel=(title,body)=>'<section class="panel"><h2>'+esc(title)+'</h2>'+body+'</section>';
const wrap=(title,html)=>{main().innerHTML='<div class="page-wrap thematic-academy">'+crumb(title,'Academia','academia')+'<div class="page-heading"><div class="eyebrow">Grammar Academy</div><h1>'+esc(title)+'</h1></div>'+html+'</div>';};
const result=id=>readTenseResult(state.learning?.grammarTopics?.[id]);
const label=id=>{const r=result(id);return r?'Último resultado '+r.last+' % · Mejor '+r.best+' %':'No iniciado';};
const links=list=>'<div class="lab-grid">'+list.map(c=>'<a class="panel lab-tile" href="#gramatica/'+esc(c.id)+'"><b>'+esc(c.title)+'</b><small>'+esc(c.goal)+'</small><small>'+esc(label(c.id))+'</small></a>').join('')+'</div>';
export function grammarHome(foundations=false){
 const chosen=foundations?grammarCourses.filter(c=>c.stage<=2):grammarCourses;
 wrap(foundations?'English Foundations':'Grammar Academy',panel('Contenido esencial',links(chosen.filter(c=>c.essential).sort((a,b)=>a.stage-b.stage)))+(foundations?'':panel('Profundización progresiva',links(chosen.filter(c=>!c.essential))))+panel('Aprende y practica',a('banco/topic-'+(foundations?'foundations':'grammar'),'Biblioteca de práctica')+a('expansion','Alfabeto, deletreo, números y colores (Lote 01)')+a('tiempos','Verb Tenses Masterclass')+a('conjugador','Sentence Builder')+a(foundations?'gramatica':'fundamentos',foundations?'Toda la gramática':'Fundamentos')));
}
export function grammarLesson(id){
 const c=grammarCourses.find(x=>x.id===id);if(!c)return grammarHome();
 const theory=c.sections.map(([t,body])=>'<article><h3>'+esc(t)+'</h3><p>'+esc(body)+'</p></article>').join('');
 const visual=id==='sentence-order'?'<div class="sentence-pattern"><span class="subject">She · Sujeto</span><span class="verb">reads · Verbo</span><span class="object">books · Objeto</span></div><div class="sentence-pattern"><span class="subject">She · Sujeto</span><span class="verb">is · Verbo</span><span class="complement">happy · Complemento</span></div><p>El patrón puede terminar después del verbo: Birds fly.</p>':'';
 wrap(c.title,panel(c.essential?'Objetivo esencial':'Profundización','<p>'+esc(c.goal)+'</p><p>'+esc(label(c.id))+'</p>')+panel('Explicación',theory+visual)+panel('Ejemplos bilingües',c.examples.map(([en,es])=>'<div class="example"><div><strong lang="en">'+esc(en)+'</strong><small>'+esc(es)+'</small></div>'+audioButton(en.replace(/\s*\/[^/]+\//g,''))+'</div>').join(''))+panel('Errores habituales',c.errors.map(([bad,good,why])=>'<div class="example"><div><small>Revisa: '+esc(bad)+'</small><strong>'+esc(good)+'</strong><p>'+esc(why)+'</p></div></div>').join(''))+panel('Comprueba tu comprensión','<p>'+c.tasks.length+' preguntas controladas con retroalimentación. La puntuación no acredita dominio por sí sola.</p><button id="grammar-practice" class="btn primary">Empezar práctica</button>'+a('gramatica','Todos los temas')));
 document.querySelector('#grammar-practice').onclick=()=>exercise(grammarTasks(c),{activitySource:'grammar',label:c.title,back:'gramatica/'+id,practice:true,onFinish:(n,total)=>{state.learning??={};const old=state.learning.grammarTopics;if(!old||typeof old!=='object'||Array.isArray(old))state.learning.grammarTopics={};const r=nextTenseResult(state.learning.grammarTopics[id],n,total);state.learning.grammarTopics[id]=r;save();return r.last;},next:()=> 'gramatica/'+id});
}
export function grammarProgress(){return panel('Fundamentos y gramática','<p>Resultados de preguntas controladas, no certificación de dominio.</p>'+grammarCourses.map(c=>'<div class="level-progress"><div class="line-info"><a href="#gramatica/'+esc(c.id)+'">'+esc(c.title)+'</a></div><small>'+esc(label(c.id))+'</small></div>').join(''));}
