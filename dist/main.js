import {offlinePanel,mountOffline} from './offline.js';
import {irregularHome,irregularProgress} from './academy/irregular.js';
import {lessons,levels} from './curriculum.js';
import {thematicAcademy,practiceHub,thematicProgress} from './academy/thematic.js';
import {nextLesson} from './academy/topics.mjs';
import {everyday,everydayProgress} from './academy/everyday.js';
import {tenseLabs,tenseLabsProgress} from './academy/tense-labs.js';
import {grammarHome,grammarLesson,grammarProgress} from './academy/grammar.js';
import {expansion,leaveExpansion,expansionProgress} from './academy/expansion.js';
import {tenseHome,tenseLesson,pillars,conjugationLab,tenseProgress} from './academy/tenses.js';
import {icon,main,esc,go,toast,bar,openModal,crumb} from './common.js';
import {state,save,xp,importSave,dueCards,exportSave,backupCopies,saveIssue,restore,showSaveIssue,checkCanonicalEvidence} from './store.js';
import {academy,lesson,exam,listening,review,dictionary,skillSummary} from './academy.js';
import {lab,leaveLab} from './labs.js';
import {world,quests,leaveWorld} from './world.js';
import {silence} from './sound.js';
import {expedition,expeditionLink} from './expeditions.js';
const navs=[['inicio','Inicio','compass'],['academia','Aprender inglés','book'],['gramatica','Gramática','feather'],['tiempos','Tiempos verbales','clock'],['practica','Practicar','target'],['aventura','Aventura','sword'],['diccionario','Diccionario','feather'],['progreso','Mi progreso','chart']];
const levelIndex=()=>Math.max(0,levels.findIndex(l=>l.id===state.level));
const currentLesson=()=>nextLesson(lessons,state.completed);
const brand='<span class="crest" aria-hidden="true">'+icon('compass',30)+'</span><span class="logotype">English Odyssey<small>THE LOST WORDS</small></span>';
function chrome(route){const active=({'mi-ruta':'inicio',banco:'academia',everyday:'academia','tense-labs':'tiempos',fundamentos:'gramatica',expansion:'academia',tiempo:'tiempos',pilares:'tiempos',conjugador:'tiempos',irregulares:'tiempos',evaluaciones:'practica',leccion:'academia',prueba:'academia',escucha:'academia',repaso:'academia',taller:'academia',atlas:'aventura',expedicion:'aventura'})[route]||route;
 document.querySelector('#mast').innerHTML='<div class="header-inner"><a href="#inicio" class="brand" aria-label="English Odyssey, inicio">'+brand+'</a><nav id="main-nav" aria-label="Principal">'+navs.map(([k,n,i])=>'<a href="#'+k+'" '+(active===k?'aria-current="page"':'')+'>'+icon(i,17)+n+'</a>').join('')+'</nav><button class="profile" id="profile" aria-label="Editar perfil y variante de inglés"><img src="./art/portrait.webp" alt="" width="31" height="31"><span>'+esc(state.name||'Viajero')+'</span>'+icon('down',14)+'</button><button class="hamb" id="hamb" aria-controls="main-nav" aria-expanded="false" aria-label="Abrir navegación">'+icon('menu')+'</button></div>';
 const toggle=document.querySelector('#hamb'),mast=document.querySelector('#mast'),nav=document.querySelector('#main-nav');
 const setMenu=open=>{toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Cerrar navegación':'Abrir navegación');mast.classList.toggle('expanded',open);};
 toggle.onclick=()=>{const open=toggle.getAttribute('aria-expanded')!=='true';setMenu(open);if(open)nav.querySelector('a')?.focus();};
 mast.onkeydown=e=>{if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){e.preventDefault();setMenu(false);toggle.focus();}};
 nav.onclick=e=>{const link=e.target.closest('a');if(link){const same=link.hash===location.hash;setMenu(false);if(same&&getComputedStyle(toggle).display!=='none')toggle.focus();}};document.querySelector('#profile').onclick=()=>profile(()=>{render(false);document.querySelector('#profile')?.focus();});
 document.querySelector('#foot').innerHTML='<div class="footer-inner"><a href="#inicio" class="footer-brand">'+icon('compass',18)+' English Odyssey</a><span>The Lost Words · v1.0.0</span><a href="#mi-ruta">Mi ruta</a><a href="#progreso">Mi partida</a></div>';
}
function profile(after){const d=openModal('<div class="npc-tag">'+icon('feather')+' Diario del viajero</div><h2>'+(state.name?'Tu perfil':'Crea tu viajero')+'</h2><p>Tu nombre aparecerá en los diálogos. La partida se guarda en este navegador.</p><form id="profile-form"><label for="nick">Nombre de viajero</label><input id="nick" maxlength="30" required autocomplete="given-name"><label for="variant">Variante de inglés</label><select id="variant"><option value="us">Inglés estadounidense</option><option value="gb">Inglés británico</option></select><small>La variante cambia el vocabulario. Las grabaciones usan dos voces sintéticas de referencia.</small><button class="btn primary" type="submit">Guardar y continuar</button></form>');
 const nick=d.querySelector('#nick');nick.value=state.name;d.querySelector('#variant').value=state.locale;d.querySelector('form').onsubmit=e=>{e.preventDefault();if(!nick.value.trim()){nick.setCustomValidity('Escribe un nombre.');nick.reportValidity();return;}state.name=nick.value.trim();state.locale=d.querySelector('#variant').value;save();d.close();after?.();};nick.oninput=()=>nick.setCustomValidity('');}
function dashboard(){const l=currentLesson(),q=quests[state.quest],region=levels[levelIndex()],completed=Object.keys(state.completed).length;
 const cards=[
 {id:'book',label:'Lección guiada',name:l.title,desc:l.goal,action:'Abrir lección',route:'leccion/'+l.id},
 {id:'headphones',label:'Start from Zero',name:'Itinerario de aprendizaje',desc:'Construye tus conocimientos paso a paso, desde saludos hasta conversaciones.',action:'Ver itinerario',route:'academia/path'},
 {id:'potion',label:'Vocabulario',name:'Palabras de viaje',desc:dueCards().length?dueCards().length+' tarjetas listas para repasar.':'Reúne expresiones en tu diccionario y practícalas con tarjetas.',action:dueCards().length?'Repasar tarjetas':'Abrir diccionario',route:dueCards().length?'repaso':'diccionario'}
 ];
 main().innerHTML='<div class="home-wrap"><section class="hero"><img class="hero-bg" src="./art/hero.webp" alt=""><div class="hero-veil"></div><div class="hero-copy"><div class="chapter"><i></i> Learn English from Zero <span aria-hidden="true">◆</span> The Lost Words</div><h1>Aprende inglés desde cero</h1><p>'+(state.quest===4?'La campana vuelve a sonar. Desde la aldea puedes estudiar y emprender los encargos del atlas.':'Elige qué quieres aprender, descubre tu primera práctica y lleva tus palabras a la aventura.')+'</p><div class="actions"><a href="#mi-ruta/objetivos" class="btn gold">'+icon('book',18)+' Preparar mi ruta</a><a href="#mi-ruta" class="btn glass">Continuar aprendiendo</a><a href="#academia" class="btn glass">Explorar academias</a><a href="#aventura" class="btn glass">'+icon('sword',18)+(state.quest?'Volver a la aldea':'Entrar en la aldea')+'</a><a href="#atlas" class="btn glass">'+icon('map',18)+' Ver mapa</a></div></div><div class="hero-caption">'+icon('compass',14)+' The Lost Words</div></section>'+
 '<div class="home-grid"><div><section class="home-section"><div class="section-head"><div><div class="eyebrow">'+icon('book',15)+' Cuaderno de viaje</div><h2>Tu academia</h2></div><a class="link" href="#academia">Ver currículo '+icon('chevron',15)+'</a></div><div class="study-grid">'+cards.map((c,i)=>'<article class="study-card c'+i+'"><div class="card-art"><img src="./art/'+c.id+'.webp" alt="" loading="lazy" decoding="async"></div><div class="card-info"><span class="eyebrow">'+esc(c.label)+'</span><h3>'+esc(c.name)+'</h3><p>'+esc(c.desc)+'</p><a class="card-link" href="#'+esc(c.route)+'">'+esc(c.action)+icon('chevron',14)+'</a></div></article>').join('')+'</div></section>'+
 '<section class="home-section panel"><div class="eyebrow">The Three Pillars of Time</div><h2>Domina presente, pasado y futuro</h2><p>Compara las estructuras y practica con retroalimentación.</p><div class="actions"><a class="btn primary" href="#pilares">Los tres pilares</a><a class="btn outline" href="#tiempos">Los 12 tiempos</a></div></section><section class="home-section"><div class="section-head"><div><div class="eyebrow">'+icon('map',15)+' Seis regiones</div><h2>Atlas del mundo</h2></div><a class="link" href="#atlas">Explorar atlas '+icon('chevron',15)+'</a></div><a class="atlas-banner" href="#atlas"><img src="./art/atlas.webp" alt="" loading="lazy" decoding="async"><span><b>De la aldea a la ciudadela</b><small>Explora las regiones y aplica tus conocimientos</small></span>'+icon('compass',34)+'</a></section></div>'+
 '<aside class="home-aside"><section class="journal"><div class="journal-top">'+icon('scroll',21)+'<h2>Diario de misión</h2></div><div class="journal-main"><span class="eyebrow">'+(q?'Misión en curso':'Capítulo completado')+'</span><h3>'+esc(q?.title||'La campana despierta')+'</h3><p>'+esc(q?.detail||'La aldea ha recuperado sus palabras.')+'</p><div class="reward">'+icon('star',15)+' '+(q?'Recompensa · 25 XP':'Cuatro misiones completadas')+'</div><a class="link" href="#aventura">Abrir aventura '+icon('chevron',15)+'</a><a class="link journal-study" href="#mi-ruta/plan">Prepararme en Mi ruta</a></div></section>'+
 '<section class="panel tracker"><div class="panel-label">'+icon('chart',18)+' Tu progreso</div><div class="stat"><span>Experiencia</span><b>'+xp()+' XP</b></div><div class="stat"><span>Lecciones superadas</span><b>'+completed+' / '+lessons.length+'</b></div>'+bar(completed,lessons.length)+'</section></aside></div></div>';
}
function atlas(){const desc=['Una plaza, cuatro encuentros y una campana que necesita tu voz.','Presentaciones, rutinas y preguntas para recorrer el reino.','Compras, viajes y conversaciones cotidianas entre los valles.','Relatos, opiniones y noticias que circulan por la ciudad.','Negociación y matices para afrontar imprevistos en las montañas.','Argumentación y decisiones en el consejo de la ciudadela.'];
 main().innerHTML='<div class="page-wrap">'+crumb('Atlas')+'<div class="page-heading"><div class="eyebrow">Atlas del mundo</div><h1>Las seis regiones</h1><p>Explora la aldea, visita cada academia y sigue los encargos del atlas cuando hayas recuperado la campana.</p></div><div class="atlas-layout"><figure class="atlas-map"><img src="./art/atlas.webp" alt="Mapa ilustrado del archipiélago, con bosques, montañas y ciudades."></figure><div class="region-cards">'+levels.map((l,i)=>'<article class="region-card"><span class="level-seal">'+l.id+'</span><div><small>'+(i?'Unidad de muestra':'Región jugable')+'</small><h3>'+esc(l.region)+'</h3><p>'+desc[i]+'</p><a class="link" href="#'+(i?'academia/'+l.id:'aventura')+'">'+(i?'Ver unidad':'Entrar en la aldea')+icon('chevron',13)+'</a>'+(i?expeditionLink(l.id):'')+'</div></article>').join('')+'</div></div></div>';
}
function progress(bankProgress){const all=Object.keys(state.completed).length,attempts=Object.values(state.attempts),n=attempts.reduce((a,x)=>a+x.total,0),right=attempts.reduce((a,x)=>a+x.right,0);
 const copies=backupCopies();
 const controller=new AbortController();
 pageController=controller;
 if(!document.querySelector('#progress-styles')){
   const sheet=document.createElement('link');
   sheet.id='progress-styles';
   sheet.rel='stylesheet';
   sheet.href='./learning/progress.css';
   document.head.append(sheet);
 }
 main().innerHTML='<div class="page-wrap progress-page">'+crumb('Mi progreso')+
   '<div class="page-heading progress-title"><h1>Mi progreso</h1><button class="btn outline" id="manage-save">Gestionar partida</button></div>'+
   '<section id="learning-summary" aria-label="Práctica individual"><p role="status">Consultando tu historial…</p></section>'+
   '<div id="progress-history"><h2>Academias y aventura</h2><p>Resultados de lecciones, cursos y misiones. La experiencia mide tu avance en la aventura.</p>'+
   '<div class="stat-cards">'+[['book',all+' / '+lessons.length,'Lecciones superadas'],['target',n?Math.round(right/n*100)+' %':'—','Aciertos en prácticas terminadas'],['flag',state.quest+' / 4','Misiones de la aldea'],['star',xp()+' XP','Experiencia de aventura']].map(([i,num,s])=>'<div class="panel"><span>'+icon(i)+'</span><b>'+num+'</b><small>'+s+'</small></div>').join('')+'</div>'+
   skillSummary()+thematicProgress()+grammarProgress()+expansionProgress()+tenseProgress()+irregularProgress()+tenseLabsProgress()+everydayProgress()+bankProgress()+
   '<div class="two-col"><section class="panel"><h2>Resultados históricos por región</h2>'+levels.map(l=>{const group=lessons.filter(x=>x.level===l.id),done=group.filter(x=>state.completed[x.id]).length;return '<div class="level-progress"><div class="line-info"><a href="#academia/'+l.id+'"><b>'+l.id+'</b> · '+esc(l.region)+'</a><b>'+done+'/'+group.length+'</b></div>'+bar(done,group.length)+'<small>Mejor prueba de unidad · '+(state.exam[l.id]===undefined?'Pendiente':state.exam[l.id]+' %')+'</small></div>';}).join('')+'</section><aside class="stack"><article class="panel"><div class="panel-label">'+icon('bag')+' Mochila</div><h3>Objetos de misión</h3>'+(state.quest?'<ul>'+quests.slice(0,state.quest).map(q=>'<li>'+esc(q.reward)+'</li>').join('')+'</ul>':'<p>Recibirás tu primer objeto al presentarte a Lina.</p>')+'<a class="link" href="#aventura">Ir a la aldea '+icon('chevron',15)+'</a></article><article class="panel"><h3>Repaso espaciado</h3><p>'+dueCards().length+' tarjetas pendientes de '+Object.keys(state.review).length+' guardadas.</p><a class="btn outline" href="#repaso">Abrir repaso</a></article></aside></div></div>'+
   '<div class="two-col progress-files"><article class="panel" id="save-tools" tabindex="-1"><h2>Guardar partida</h2><p>Exporta tu avance a un archivo JSON o restaura una copia anterior.</p><div class="actions"><button class="btn dark" id="export">Exportar</button><button class="btn outline" id="import">Importar</button></div><input id="import-file" type="file" accept=".json,application/json" hidden><p id="import-note" role="status">'+esc(saveIssue())+'</p>'+(copies.length?'<details class="hint"><summary>Copias anteriores</summary>'+copies.map((c,i)=>'<button type="button" class="text-btn" data-backup="'+i+'">'+esc(c.label)+'</button>').join('')+'</details>':'')+'</article>'+offlinePanel()+'</div></div>';
 connectAdventure();
 const panel=document.querySelector('#learning-summary');
 document.querySelector('#manage-save').onclick=()=>document.querySelector('#save-tools').focus();
 function loadPanel(){
   import('./learning/progress-dashboard.mjs').then(({mountProgress})=>{
     if(panel.isConnected&&!controller.signal.aborted)mountProgress(panel,controller.signal,returnFilters);
   }).catch(()=>{
     if(!panel.isConnected||controller.signal.aborted)return;
     panel.innerHTML='<p role="alert">No se pudo abrir el resumen. Puedes consultar tus academias o gestionar la partida.</p><button class="btn outline">Reintentar</button>';
     panel.querySelector('button').onclick=loadPanel;
   });
 }
 loadPanel();
 mountOffline();
 function download(text,filename) {
   const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
   const a=document.createElement('a');a.href=url;a.download=filename;
   a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
 }
 document.querySelector('#export').onclick=()=>download(JSON.stringify(exportSave(),null,2),'english-odyssey-partida.json');
 main().querySelectorAll('[data-backup]').forEach(button=>{
   button.onclick=()=>download(copies[Number(button.dataset.backup)].raw,'english-odyssey-partida-anterior.json');
 });
 const input=document.querySelector('#import-file');
 document.querySelector('#import').onclick=()=>input.click();
 input.onchange=async()=>{
   const file=input.files[0];if(!file)return;
   try {
     if(file.size>5_000_000)throw Error('La partida supera los 5 MB.');
     const raw=await file.text();if(!input.isConnected)return;const data=JSON.parse(raw),preview=restore(data);
     const d=openModal('<h2>Restaurar partida</h2><p>Vas a abrir la partida de '+esc(preview.name||'Viajero')+' con '+Object.keys(preview.completed).length+' lecciones superadas. Se conservará una copia del progreso actual.</p><button class="btn primary" id="confirm-load">Restaurar esta copia</button><p class="inline-feedback" role="status"></p>');
     d.querySelector('#confirm-load').onclick=()=>{
       try {importSave(data,raw);d.close();render(false);void checkCanonicalEvidence();toast('Partida restaurada.');}
       catch(error){d.querySelector('.inline-feedback').textContent=error.message||'No se pudo restaurar la partida.';}
     };
   } catch(error) {
     const note=document.querySelector('#import-note');if(note)note.textContent=error instanceof SyntaxError?'El archivo no contiene una partida JSON válida.':error.message;
   } finally {input.value='';}
 };
}
let renderGeneration=0;
// Optional late enhancement. Capture the exact DOM node, route and generation
// before the import. A detached map, loading placeholder or old save never wins.
let journeys;
function connectAdventure(){
 const route=location.hash, owner=state, token=renderGeneration;
 const panel=main().querySelector(route==='#aventura'?'.questbox':'.page-wrap');
 if(!panel)return;
 const attach=module=>{
   if(token!==renderGeneration||owner!==state||!panel.isConnected||location.hash!==route)return;
   journeys=module;
   module.mountLinks(panel,route);
 };
 if(journeys)attach(journeys);
 else import('./learning/adventure-links.mjs').then(attach).catch(()=>{
   // The ordinary menu and all existing manual destinations remain usable offline.
 });
}
const returnFilters=()=>journeys?.returnFilters(location.hash);
let pageController;
function guidedPage(step,theme){
 const controller=new AbortController();pageController=controller;
 if(!document.querySelector('#guided-styles')){
  const sheet=document.createElement('link');sheet.id='guided-styles';sheet.rel='stylesheet';sheet.href='./learning/guided.css';document.head.append(sheet);
 }
 main().innerHTML='<div class="page-wrap"><h1>Mi ruta</h1><p role="status">Abriendo la ruta…</p><a class="btn outline" href="#academia">Explorar academias</a></div>';
 import('./learning/guided-view.mjs').then(m=>m.showGuidance(step,theme,{signal:controller.signal,resumeLesson:currentLesson(),onReady:connectAdventure,returnFilters})).catch(()=>{
  if(controller.signal.aborted)return;
  main().innerHTML='<div class="page-wrap"><h1>Mi ruta</h1><p role="alert">No se pudo cargar la orientación.</p><button id="guide-reload" class="btn primary">Reintentar</button> <a class="btn outline" href="#academia">Explorar academias</a> <a class="btn outline" href="#aventura">Ir a la aldea</a></div>';
  document.querySelector('#guide-reload').onclick=()=>location.reload();
 });
}
function lazyLibrary(token,callback){
 main().innerHTML='<div class="page-wrap"><h1>Biblioteca de práctica</h1><p role="status">Cargando contenido…</p></div>';
 import('./academy/bank.js').then(module=>{if(token===renderGeneration){callback(module);void checkCanonicalEvidence();}}).catch(()=>{if(token===renderGeneration){void checkCanonicalEvidence();main().innerHTML='<div class="page-wrap"><h1>Contenido no disponible</h1><p role="alert">No se pudo cargar la biblioteca. Comprueba la conexión o el paquete offline.</p><a class="btn outline" href="#inicio">Volver al inicio</a></div>';}});
}
function render(scroll=true){
 const token=++renderGeneration;pageController?.abort();
 const [route='inicio',id='',group='']=location.hash.slice(1).split('/');const view=route||'inicio';
 leaveWorld();leaveLab();leaveExpansion();silence();const d=document.querySelector('#modal');if(d.open)d.close();document.querySelector('#mast').classList.remove('expanded');chrome(view);
 const pages={inicio:dashboard,'mi-ruta':()=>guidedPage(id,group),academia:()=>thematicAcademy(id),banco:()=>lazyLibrary(token,m=>m.bankHome(id,group)),everyday:()=>everyday(id,group),expansion:()=>expansion(id,group).then(()=>{if(token===renderGeneration&&(id==='misiones'||!group))connectAdventure();}),fundamentos:()=>grammarHome(true),gramatica:()=>id?grammarLesson(id):grammarHome(),practica:()=>practiceHub(),evaluaciones:()=>practiceHub(true),tiempos:tenseHome,'tense-labs':()=>tenseLabs(id,group),tiempo:()=>tenseLesson(id),pilares:pillars,conjugador:conjugationLab,irregulares:()=>irregularHome(id,group),leccion:()=>lesson(id),prueba:()=>exam(id),escucha:listening,taller:()=>lab(id,group),repaso:review,diccionario:dictionary,atlas,expedicion:()=>expedition(id),progreso:()=>lazyLibrary(token,m=>progress(m.bankProgress)),aventura:()=>{world(connectAdventure);if(!state.name){profile(()=>render(false));const modal=document.querySelector('#modal');modal.addEventListener('close',()=>{if(!state.name&&location.hash==='#aventura')go('inicio');},{once:true});}}};
 journeys?.arrive(location.hash);
 (Object.hasOwn(pages,view)?pages[view]:dashboard)();
 if(['academia','leccion','atlas','expedicion'].includes(view))connectAdventure();
 showSaveIssue();if(scroll){window.scrollTo({top:0,behavior:'instant'});main().focus({preventScroll:true});}document.title=(navs.find(n=>n[0]===view)?.[1]||({'mi-ruta':'Mi ruta',leccion:'Lección',prueba:'Evaluación',escucha:'Listening Lab',repaso:'Repaso',taller:'Taller de práctica',atlas:'Atlas',expedicion:'Encargo del atlas'})[view]||'Inicio')+' · English Odyssey';
}
document.querySelector('.skip').onclick=e=>{e.preventDefault();main().focus();main().scrollIntoView({block:'start',behavior:'instant'});};
window.addEventListener('hashchange',()=>render());window.addEventListener('pagehide',()=>{pageController?.abort();leaveWorld();leaveLab();leaveExpansion();silence();});
window.addEventListener('pageshow',e=>{if(e.persisted)render(false);});
render(false);
