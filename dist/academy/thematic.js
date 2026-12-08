import {lessons,levels} from '../curriculum.js';
import {academy} from '../academy.js';
import {state,dueCards} from '../store.js';
import {main,esc,bar,crumb} from '../common.js';
import {topics,stages,topicLinks,lessonsFor,orderedLessons,nextLesson,topicProgress} from './topics.mjs';
const a=(route,label)=>'<a class="btn outline" href="#'+esc(route)+'">'+esc(label)+'</a>';
const rows=list=>'<div class="lesson-list">'+list.map(l=>'<a class="lesson-row" href="#leccion/'+esc(l.id)+'"><span class="row-number">'+(state.completed[l.id]>=75?'✓':'→')+'</span><span><strong>'+esc(l.title)+'</strong><small>'+esc(l.goal)+'</small></span></a>').join('')+'</div>';
const panel=(title,body)=>'<section class="panel"><h2>'+esc(title)+'</h2>'+body+'</section>';
export function thematicAcademy(id=''){
 if(levels.some(l=>l.id===id))return academy(id);
 const item=topics.find(t=>t[0]===id);
 const l=nextLesson(lessons,state.completed);
 const intro='<div class="page-heading"><div class="eyebrow">Learn English from Zero</div><h1>'+esc(item?item[1]:id==='path'?'Learning Path':'Aprender inglés')+'</h1><p>'+esc(item?item[2]:'Estudia por objetivos prácticos, sin elegir un nivel. Puedes abrir cualquier lección.')+'</p></div>';
 let content='';
 if(item){content=panel('Lecciones relacionadas',rows(lessonsFor(lessons,id)))+panel('Biblioteca de práctica',a('banco/topic-'+id,'Profundizar y practicar'));if(id==='foundations'||id==='grammar')content+=panel('Cursos especializados',a(id==='foundations'?'fundamentos':'gramatica',id==='foundations'?'Fundamentos desde cero':'Gramática por temas'));if(['foundations','grammar','vocabulary','everyday','listening','speaking'].includes(id))content+=panel('Expansión curricular',a('expansion/topic-'+id,'Lecciones nuevas del tema'));
 const labs={grammar:'gramatica',reading:'escritura',writing:'escritura',speaking:'oral',listening:'escucha'};
 if(labs[id])content+=panel('Talleres existentes',levels.map(v=>a('taller/'+labs[id]+'/'+v.id,v.region)).join(''));
 if(['present-simple','past-simple','future-simple'].includes(id))content+=panel('Curso especializado',a('tiempo/'+id,'Abrir curso completo de introducción'));
 if(['everyday','reading','listening','writing','speaking'].includes(id))content+=panel('Práctica comunicativa',a('everyday'+(id==='everyday'?'':'/'+id),'Situaciones cotidianas por competencia'));
 if(id==='vocabulary')content+=panel('Diccionario y repaso',a('diccionario','Diccionario')+a('repaso','Repasar tarjetas'));
 }else if(id==='path'){content=stages.map(([name,goal],i)=>{const list=orderedLessons(lessons).filter(l=>topicLinks[l.id]?.stage===i+1);return panel((i+1)+'. '+name,'<p>'+esc(goal)+'</p>'+rows(list)+(i<2?a('fundamentos','Cursos de fundamentos'):i>=2&&i<=4?a('tiempo/'+['present-simple','past-simple','future-simple'][i-2],'Curso de este tiempo'):i===5||i===7?a('gramatica','Cursos de gramática'):'')+(i<2?a('expansion/stage-'+(i+1),'Lecciones complementarias de esta etapa'):''));}).join('')+panel('Itinerario por competencias MCER',a('banco/itinerario','Pre-A1 a B2: ruta, evidencias y comprobaciones'));}
 else {content=panel('Continue Learning',l?'<p>'+esc(l.title)+'</p>'+a('leccion/'+l.id,'Continuar'):'<p>No hay lecciones.</p>')+
 panel('Start from Zero',a('academia/path','Ver itinerario recomendado')+rows(orderedLessons(lessons).slice(0,3)))+panel('English Foundations & Grammar',a('fundamentos','Fundamentos')+a('gramatica','Gramática por temas'))+panel('English Foundations · Lote 01',a('expansion','Seis lecciones interactivas')+a('expansion/evaluaciones','Evaluaciones')+a('expansion/vocabulario','Vocabulario'))+panel('Verb Tenses Masterclass',a('pilares','The Three Pillars of Time')+a('tiempos','Todos los tiempos')+a('conjugador','Sentence Builder')+a('tense-labs','Interactive Tense Labs'))+
 '<div class="lab-grid">'+topics.map(([key,title,desc])=>{const p=topicProgress(lessons,state.completed,key);return '<a class="panel lab-tile" href="#academia/'+key+'"><b>'+esc(title)+'</b><small>'+esc(desc)+'</small><small>'+p.done+' / '+p.total+' lecciones</small></a>';}).join('')+'</div>'+
 panel('Biblioteca de práctica',a('banco','Módulos por competencia y dificultad')+a('banco/itinerario','Itinerario MCER recomendado'))+panel('Everyday English',a('everyday','Situaciones cotidianas y cuatro competencias'))+panel('Práctica y evaluación',a('practica','Talleres y arena')+a('repaso','Repaso ('+dueCards().length+')')+a('evaluaciones','Evaluaciones históricas'))+
 panel('Exploración',a('aventura','Aventura')+a('atlas','Atlas')+a('progreso','Mi progreso'))+
 '<details class="panel"><summary>Unidades originales por región (compatibilidad)</summary>'+levels.map(v=>a('academia/'+v.id,v.region)).join('')+'</details>';
 }
 main().innerHTML='<div class="page-wrap thematic-academy">'+crumb(item?item[1]:'Academia','Inicio','inicio')+intro+(id?a('academia','Todas las áreas'):'')+content+'</div>';
}
export function practiceHub(assessment=false){
 const links=assessment?levels.map(v=>a('prueba/'+v.id,v.region)).join(''):['gramatica','escucha','escritura','oral','arena','repaso'].map(k=>panel(({gramatica:'Grammar Lab',escucha:'Listening Lab',escritura:'Reading & Writing',oral:'Speaking Lab',arena:'Practice Arena',repaso:'Repaso espaciado'})[k],levels.map(v=>a('taller/'+k+'/'+v.id,v.region)).join(''))).join('');
 main().innerHTML='<div class="page-wrap thematic-academy">'+crumb(assessment?'Evaluaciones':'Practicar')+'<h1>'+(assessment?'Assessment Center':'Interactive Labs & Practice Arena')+'</h1><p>Accede a las prácticas originales. Las regiones conservan sus identificadores y resultados históricos.</p>'+ (assessment?panel('Comprobaciones de la biblioteca',a('banco/topic-assessment','Seis comprobaciones de transferencia por tramo')):panel('Biblioteca de práctica',a('banco','Nuevas actividades por objetivos'))+panel('Interactive Tense Labs',a('tense-labs','Transformar, identificar, seleccionar y corregir'))+panel('Everyday English',a('everyday','Práctica comunicativa')))+links+panel('Currículo ampliado',a(assessment?'expansion/evaluaciones':'expansion',assessment?'Evaluaciones del lote 01':'Actividades del lote 01'))+'</div>';
}
export function thematicProgress(){return panel('Progreso por temas','<p>Lecciones originales superadas (75 % o más). Una lección puede contribuir a varios temas; esto no certifica el dominio de una competencia.</p>'+topics.map(([key,title])=>{const p=topicProgress(lessons,state.completed,key);return '<div class="level-progress"><div class="line-info"><a href="#academia/'+key+'">'+esc(title)+'</a><b>'+p.done+'/'+p.total+'</b></div>'+bar(p.done,p.total)+'</div>';}).join(''));}
