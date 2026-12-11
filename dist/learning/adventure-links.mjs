// Optional navigation. No renderer here starts an exercise or writes a save.
// Only the current document can remember one return trip. Never take a URL from a save.
import {esc,icon} from '../common.js';
import {state,saveIssue} from '../store.js';
import {lessons,levels} from '../curriculum.js';
import {topics} from '../academy/topics.mjs';
import {questIds,questPlace} from '../academy/village-quest-model.mjs';
import {quests} from '../world.js';
import {expeditionLink} from '../expeditions.js';

const regions=levels.slice(1).map(l=>l.id);
const themes=['identity','relations','routines','shopping','work','travel','health','past','future','argument'];
const study=new Set(['#academia','#progreso','#mi-ruta','#mi-ruta/plan',
  ...themes.map(id=>'#mi-ruta/tema/'+id),...topics.map(([id])=>'#academia/'+id),
  ...levels.map(l=>'#academia/'+l.id),...lessons.map(l=>'#leccion/'+l.id),...questIds.map(id=>'#expansion/'+id)]);
const game=new Set(['#aventura','#atlas','#expansion/misiones','#expansion/misiones/lina','#expansion/misiones/market',
  ...regions.map(id=>'#expedicion/'+id)]);
const village=[
  ['first-hello','Practica cómo decir tu nombre.','Presentaciones personales'],
  ['market-please','Ensaya cómo pedir una cantidad y un color.','Compras y restauración'],
  ['find-the-well','Escucha cómo indicar el camino.','Viajes y transporte']
];
const stops=new Map([
  ['A1',['kingdom-timetable','Relaciona un lugar con un horario.','Rutinas y hábitos']],
  ['A2',['valley-footprints','Reconstruye lo que pasó antes de elegir un camino.','Experiencias pasadas']],
  ['B1',['city-floodgate','Ordena las consecuencias de una decisión.','Opiniones, problemas y argumentación']],
  ['B1+',['highlands-agreement','Comprueba si el acuerdo respeta ambas condiciones.','Opiniones, problemas y argumentación']],
  ['B2',['citadel-evidence','Distingue lo observado de lo que aún falta por confirmar.']]
]);
const link=(route,title)=>`<a class="btn outline" href="${esc(route)}">${esc(title)}</a>`;
const lessonLink=id=>link('#leccion/'+id,lessons.find(l=>l.id===id).title);
const read=key=>{try{return localStorage.getItem(key);}catch{return undefined;}};
const prefs=()=>read('englishOdyssey.guidance.ui.v1');
const saved=()=>read('englishOdyssey.save.v1');
const conflict=()=>saveIssue().includes('otra pestaña');
let trip;
export function arrive(route){
  if(route!==trip?.to||trip?.save!==state)trip=undefined;
}

// Reuse only display filters, on the explicit return to the same live save.
// The consumer still obtains the current profile, gate, ranking and time.
export function returnFilters(route){
  if(trip?.to!==route||trip.save!==state||trip.preferences!==prefs()||conflict())return;
  return trip.filters;
}
function describe(route){
  const region=route.split('/')[1];
  if(study.has(route)){
    const current=quests[state.quest];
    const duel=state.quest===3&&state.duel;
    const status=!current?'Aldea completada':duel?(duel.energy?'Duelo en pausa':'Duelo para reintentar'):'Misión disponible';
    let links=link('#aventura',current?'Ir a la aldea':'Volver a la aldea')+link('#atlas','Ver el atlas');
    const lesson=lessons.find(l=>route==='#leccion/'+l.id);
    const level=lesson?.level??(route.startsWith('#academia/')?region:null);
    if(regions.includes(level)) links+=expeditionLink(level);
    if(questIds.includes(region))links+=link('#expansion/misiones/'+questPlace(region),'Ver encargos del personaje');
    return [status,current?.title??'Puedes volver a la plaza o seguir con los encargos del atlas.',links];
  }
  let title='Preparación opcional',copy='',links='';
  const regionStop=route.startsWith('#expedicion/')&&stops.get(region);
  const scenario=regionStop||(route==='#aventura'&&village[state.quest]);
  if(scenario){
    const [lesson,goal,theme]=scenario;
    copy=goal+(theme?' En Mi ruta puedes elegir «'+theme+'».':'');
    links+=lessonLink(lesson);
    if(regionStop){
      copy+=' Para el sello necesitas las dos pistas, la decisión correcta y al menos un 75 % en una lección o prueba de '+region+'.';
      links+=link('#academia/'+region,'Academia de '+region);
    }
  }else if(route==='#aventura'&&state.quest===3){
    copy='Repasa cómo presentarte, hacer un pedido y seguir indicaciones. Para continuar el duelo, visita el campanario.';
    links=village.map(([id])=>lessonLink(id)).join('');
  }else if(route.startsWith('#expansion/')){
    copy='Usa «Estudiar» en cada encargo para repasar antes de aceptarlo. Cada insignia cuenta una vez.';
  }else{
    copy='Puedes estudiar en cualquier región aunque el encargo esté cerrado.';
    links=link('#academia','Explorar academias');
  }
  return [title,copy,links+link('#mi-ruta/plan','Ver temas de Mi ruta')+link('#progreso','Mi progreso')];
}

export function mountLinks(container,route){
  if(!container?.isConnected||location.hash!==route||(!game.has(route)&&!study.has(route)))return;
  const box=document.createElement('section');
  box.className='journey-links';
  box.setAttribute('aria-label','Academia y aventura');
  const old=container.querySelector('.journey-links');
  if(old)old.replaceWith(box);
  else if(container.matches('.questbox'))container.append(box);
  else (container.querySelector('.page-heading,.guide-heading')??container.querySelector('h1')??container).after(box);
  const owner=state;
  function draw(message=''){
    const changed=owner!==state||conflict();
    if(changed)trip=undefined;
    const [title,copy,links]=changed
      ? ['La partida ha cambiado','Exporta tu avance o recarga la partida antes de continuar.',link('#academia','Explorar academias')+link('#progreso','Gestionar partida')]
      : describe(route);
    const preferences=prefs(), disk=study.has(route)?saved():null;
    const back=trip?.to===route&&trip.save===owner&&trip.preferences===preferences?trip.from:null;
    const returnLink=back&&!links.includes('href="'+back+'"')?link(back,game.has(back)?'Volver a la aventura anterior':'Volver a mi estudio'):'';
    box.innerHTML=`<div><h2>${icon('compass',17)} ${esc(title)}</h2>
      <p>${esc(copy)}</p><p>Las recompensas del juego no miden tu dominio del inglés.</p></div>
      <div class="actions">${returnLink}${links}</div><span role="status">${esc(message)}</span>`;
    const expected=new Map([...box.querySelectorAll('a')].map(a=>[a,a.getAttribute('href')]));
    box.onclick=e=>{
      const a=e.target.closest('a');
      if(!a)return;
      const dest=expected.get(a);
      if(!box.isConnected||location.hash!==route||!dest||dest!==a.getAttribute('href')||
         (!game.has(dest)&&!study.has(dest))){
        e.preventDefault();return;
      }
      if((owner!==state||conflict())!==changed||preferences!==prefs()||(study.has(route)&&disk!==saved())||(!changed&&describe(route).join()!==[title,copy,links].join())){
        e.preventDefault();
        draw('El contexto cambió. Revisa los enlaces antes de continuar.');
        box.querySelector('a')?.focus();return;
      }
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
      const skill=document.querySelector('#guide-skill,#progress-skill')?.value;
      const theme=document.querySelector('#progress-theme')?.value;
      const filters=study.has(route)?{skill,theme}:trip?.from===dest?returnFilters(route):undefined;
      trip=!changed&&game.has(route)!==game.has(dest)?{save:owner,from:route,to:dest,preferences,filters}:undefined;
    };
  }
  draw();
}
