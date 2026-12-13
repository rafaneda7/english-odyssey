import {main, esc, icon, go, crumb, guidedText} from '../common.js';
import {state} from '../store.js';
import {goals, preferences, remember, temporaryPreferences, preparationProfiles, preparationLabel} from './guided-preferences.mjs';

const link = (route, label, style='outline') => `<a class="btn ${style}" href="#${esc(route)}">${esc(label)}</a>`;
const manual = () => `<div class="actions guide-exits">${link('academia','Explorar academias')}${link('aventura','Ir a la aldea')}</div>`;
const scopeRoute = id => 'mi-ruta/tema/'+id;
const skills = {all:'Todas', grammar:'Gramática', listening:'Comprensión oral', reading:'Comprensión escrita'};
const reasonLabels = {new:'Sin evidencia individual suficiente según el motor', retry:'Oportunidad de refuerzo según tu historial compatible', review:'Repaso previsto por el motor original'};
const phaseLabels = ['Fundamentos', 'Vida cotidiana', 'Situaciones prácticas', 'Pasado y futuro', 'Comunicación avanzada'];
const storageMessage = 'Tus preferencias estarán disponibles durante esta visita. El navegador no ha podido guardarlas para otro día.';
const storageNote = () => `<p class="guide-notice" id="guide-storage" role="status">${temporaryPreferences() ? storageMessage : ''}</p>`;
function resumeSessionLink() {
  try { return localStorage.getItem('englishOdyssey.guidance.session.v1') ? link('mi-ruta/sesion/continuar','Retomar mi sesión') : ''; }
  catch { return ''; }
}
const chosenGoals = ids => ids.map(id => goals.find(g => g.id === id)).filter(Boolean);
const heading = (title, text) => `<header class="guide-heading"><h1>${esc(title)}</h1><p>${esc(text)}</p></header>`;
let disposePreparation = () => {};
const frame = (label, body) => { disposePreparation(); main().innerHTML = `<div class="page-wrap guided">${crumb(label)}${body}</div>`; };
const preparationControl = prefs => '<section class="panel"><h2>Preparación para la práctica guiada</h2><label for="guide-preparation">Elige el techo editorial</label><select id="guide-preparation">'+preparationProfiles.map(p=>'<option value="'+esc(p)+'" '+(p===prefs.preparation?'selected':'')+'>'+esc(preparationLabel(p))+'</option>').join('')+'</select><p class="guide-notice" id="guide-preparation-label" role="status">'+esc(preparationLabel(prefs.preparation))+' · orientación, no prueba de nivel.</p><p>Puedes omitir esta elección (fundamentos), cambiarla o explorar todos deliberadamente. No limita las academias ni certifica tu nivel. Las preferencias de presentación no se exportan con la partida.</p><button class="btn outline" type="button" id="guide-preparation-reset">Restablecer a fundamentos</button></section>';
// A rendered view owns one validated presentation snapshot and one storage listener.
// Storage events are notifications, not a second source of preference data.
function bindPreparation(prefs, signal, onChange=()=>{}) {
  const select=document.querySelector('#guide-preparation'),reset=document.querySelector('#guide-preparation-reset'),label=document.querySelector('#guide-preparation-label'),note=document.querySelector('#guide-storage');
  if(!select||!reset||!label)return;
  let applied=prefs.preparation,disposed=false;
  const live=()=>!disposed&&!signal.aborted&&document.querySelector('#guide-preparation')===select;
  const refresh=(p=preferences(),force=false)=>{
    if(!live())return false;
    const changed=applied!==p.preparation;
    applied=p.preparation;
    select.value=applied;
    label.textContent=preparationLabel(applied)+' · orientación, no prueba de nivel.';
    if(note)note.textContent=temporaryPreferences()?storageMessage:'';
    if(changed||force)onChange(p);
    return changed;
  };
  const update=value=>{
    if(!live())return;
    remember({preparation:value});
    refresh(preferences(),true);
  };
  const external=event=>{
    if(!live())return;
    if(event.key==='englishOdyssey.guidance.ui.v1'||event.key===null)refresh();
  };
  const dispose=()=>{
    if(disposed)return;
    disposed=true;
    window.removeEventListener('storage',external);
    signal.removeEventListener('abort',dispose);
    if(disposePreparation===dispose)disposePreparation=()=>{};
  };
  disposePreparation=dispose;
  window.addEventListener('storage',external);
  signal.addEventListener('abort',dispose,{once:true});
  select.onchange=()=>update(select.value);
  reset.onclick=()=>update('initial');
  refresh(prefs,true);
  return {refresh,live};
}
const manualResource = (item, prefix = '') => `<a class="guide-resource" href="#${esc(item.route)}"><span>${esc(prefix)}${guidedText(item,item.title)}</span>${icon('chevron',16)}</a>`;

function choose(prefs, signal) {
  const selected = prefs.draft ?? prefs.goals;
  frame('Mis objetivos', heading('¿Para qué quieres aprender inglés?', 'Elige los objetivos que te interesan. El primero que marques será tu punto de partida. Puedes cambiarlos cuando quieras.') +
    `<form id="guide-goals"><fieldset><legend>Mis objetivos</legend><div class="goal-grid">${goals.map(g => `<label class="goal-choice"><input type="checkbox" name="goal" value="${g.id}" ${selected.includes(g.id) ? 'checked' : ''}><span><strong>${esc(g.title)}</strong><small>${esc(g.hint)}</small></span></label>`).join('')}</div></fieldset>
    <div class="actions"><button class="btn primary" type="submit">Ver mi ruta</button>${link(prefs.confirmed?'mi-ruta':'inicio','Volver')}<a class="link" href="#academia">Saltar y explorar academias</a></div></form>${preparationControl(prefs)}${storageNote()}`);
  const control=bindPreparation(prefs,signal);
  const form = document.querySelector('#guide-goals');
  let draft = [...selected];
  form.onchange = event => {
    if(!control?.live())return;
    const box = event.target;
    if (box.name !== 'goal') return;
    draft = draft.filter(id => id !== box.value);
    if (box.checked) draft.push(box.value);
    remember({draft});
    control.refresh(preferences());
  };
  form.onsubmit = event => {event.preventDefault(); if(!control?.live())return; remember({draft}); go('mi-ruta/vista');};
}

function startCard(cards, selected) {
  return cards.find(c => c.id === selected[0]?.theme) ?? cards[0];
}
function pathView(cards, prefs, confirming, signal) {
  const selected = chosenGoals(confirming ? prefs.draft ?? prefs.goals : prefs.goals);
  const first = startCard(cards, selected);
  const focusIds = new Set(selected.map(g => g.theme));
  const firstRoute = scopeRoute(first.id);
  const button = confirming ? '<button class="btn primary" id="guide-confirm">Confirmar mi ruta</button>' : link(scopeRoute(cards.find(c => c.id === prefs.theme)?.id ?? first.id),'Continuar con mi tema','primary');
  const groups = phaseLabels.map((label, index) => {
    const group = cards.filter(c => c.phase === index+1);
    return `<section class="guide-phase"><h2>${esc(label)}</h2><div class="guide-grid">${group.map(card => `<article class="panel guide-card"><h3><a href="#${esc(scopeRoute(card.id))}">${esc(card.title)}</a></h3><p>${esc(card.goal)}</p>${focusIds.has(card.id)?'<small>Relacionado con tus objetivos</small>':''}</article>`).join('')}</div></section>`;
  }).join('');
  frame('Mi ruta', heading(confirming?'Vista previa de mi ruta':'Mi ruta de inglés', selected.length ? 'Tus objetivos: '+selected.map(g => g.title).join(' · ')+'.' : 'Empieza por las presentaciones o explora el tema que necesites hoy.')+
    `<section class="guide-start"><div><h2>Primer paso · ${esc(first.title)}</h2><p>${esc(first.goal)}</p><div class="actions">${button}${resumeSessionLink()}${link('mi-ruta/objetivos','Editar objetivos')}${confirming?link(firstRoute,'Ver el tema'):''}</div></div><img src="./art/book.webp" alt="" width="132" height="104"></section>${preparationControl(prefs)}${storageNote()}
    <p class="guide-intro">Cada tema incluye teoría, ejemplos y una vista previa de la práctica. Puedes recorrer los temas en cualquier orden.</p>${groups}
    <section class="panel guide-other"><h2>Seguir profundizando</h2><p>Explora las otras formas verbales, los talleres y los recursos de Pre-A1 a B2. B1+ es una etapa interna de consolidación.</p><div class="actions">${link('tiempos','Todos los tiempos verbales')}${link('banco/itinerario','Itinerario por competencias')}${link('everyday','Situaciones cotidianas')}</div></section>
    <div class="actions">${link(confirming?'mi-ruta/objetivos':'inicio','Volver')}${link('academia',confirming?'Saltar y explorar academias':'Explorar academias')}</div>`);
  const control=bindPreparation(prefs,signal);
  const confirm = document.querySelector('#guide-confirm');
  if (confirm) confirm.onclick = () => {if(!control?.live())return; remember({confirmed:true, goals:selected.map(g=>g.id), draft:null, theme:first.id}); go(firstRoute);};
}

function detail(view, card, prefs, signal, fallback, filters) {
  if (prefs.confirmed && prefs.theme !== card.id) { remember({theme:card.id}); prefs=preferences(); }
  const selected = chosenGoals(prefs.goals);
  const focus = Object.hasOwn(skills,filters?.skill) ? filters.skill : selected.find(g => g.theme === card.id && g.skill)?.skill ?? 'all';
  frame(card.title, heading(card.title, card.goal) + `<div class="actions">${link('mi-ruta/plan','Ver todos los temas')}${link('mi-ruta/objetivos','Editar objetivos')}</div>${preparationControl(prefs)}${storageNote()}
    <div class="guide-detail"><section class="panel"><h2>Qué aprenderé</h2><p>${esc(card.words.join(' · '))}</p><h3>Teoría y ejemplos · preparación temática opcional</h3>${card.study.map(item => manualResource(item)).join('')}<h3>Gramática relacionada</h3>${card.grammar.slice(0,4).map(item => manualResource(item)).join('')}</section>
    <section class="panel"><h2>Práctica recomendada</h2><p>Mira una consigna antes de decidir si quieres abrir su material.</p><label for="guide-skill">Destreza</label><select id="guide-skill">${Object.entries(skills).map(([v,l])=>`<option value="${v}" ${v===focus?'selected':''}>${esc(l)}</option>`).join('')}</select><div class="actions"><a id="guide-session" class="btn primary" href="#mi-ruta/sesion/${esc(card.id)}">Comenzar sesión</a>${resumeSessionLink()}</div><div id="guide-previews" aria-live="polite"></div></section></div>
    <div class="actions">${link(prefs.confirmed?'mi-ruta/plan':'mi-ruta/vista','Volver a mi ruta')}${link('academia','Explorar academias')}${link('progreso','Consultar mi progreso')}</div>`);
  const picker = document.querySelector('#guide-skill'),session=document.querySelector('#guide-session'),previews=document.querySelector('#guide-previews');
  const renderPractice = p => {
    if (signal.aborted || document.querySelector('#guide-skill')!==picker) return;
    try {
      session.href = '#mi-ruta/sesion/'+card.id+'~'+picker.value;
      const result = view.preview(card.id, state, picker.value, p.preparation);
      const practice = result.recommendations.map(item => `<li data-guide-preview="${esc(item.id)}"><small>${esc(reasonLabels[item.reason])} · ${esc(item.level ?? 'sin nivel editorial')}</small><p>${guidedText(item,item.prompt)}</p>${manualResource(item,'Abrir material · ')}</li>`).join('');
      const evidence = result.practiced ? `En tu historial hay ${result.practiced} ${result.practiced === 1 ? 'actividad' : 'actividades'} de este tema con al menos un acierto registrado.` : 'Todavía no hay aciertos individuales compatibles para mostrar en este tema.';
      previews.innerHTML = (practice ? `<ul class="guide-samples">${practice}</ul>` : '<p class="guide-empty">No hay prácticas recomendadas para esta selección. Puedes cambiar la destreza, ajustar tu preparación o abrir la teoría del tema sin ampliar el nivel automáticamente.</p>') + `<p class="guide-evidence">${esc(evidence)}</p>`;
    } catch { fallback(); }
  };
  const control=bindPreparation(prefs,signal,renderPractice);
  picker.onchange=()=>{if(control?.live())control.refresh(preferences(),true);};
  // The storage event may not have been delivered yet. Never consume a visibly
  // stale recommendation; refresh and require a new explicit activation instead.
  session.onclick=event=>{
    if(!control?.live()||control.refresh()){
      event.preventDefault();
      if(control?.live())document.querySelector('#guide-preparation-label').textContent+=' · Preparación actualizada. Revisa la selección antes de comenzar.';
    }
  };
}

export async function showGuidance(step, themeId, {signal, resumeLesson, onReady=()=>{}, returnFilters=()=>{}}, retry=false) {
  if (signal.aborted) return;
  const entryPrefs = preferences();
  if (step === 'objetivos') { choose(entryPrefs,signal); return; }
  if (!step && !entryPrefs.confirmed) {
    const historic = Boolean(state.name || Object.keys(state.completed).length || Object.keys(state.attempts).length);
    frame('Continuar aprendiendo', heading('Continuar aprendiendo', historic ? 'Puedes seguir tu itinerario anterior o preparar una ruta por objetivos.' : 'Elige un punto de partida para tu próxima visita.') +
      `<section class="panel guide-other"><h2>${historic ? esc(resumeLesson.title) : 'Mis objetivos'}</h2><div class="actions">${historic ? link('leccion/'+resumeLesson.id,'Continuar mi lección','primary') : ''}${link('mi-ruta/objetivos',entryPrefs.draft?'Retomar mis objetivos':'Preparar mi ruta',historic?'outline':'primary')}${link('mi-ruta/plan','Ver todos los temas')}${resumeSessionLink()}</div></section>${manual()}`);
    onReady();
    return;
  }
  const fallback = () => {
    if (signal.aborted) return;
    frame('Mi ruta', heading('Mi ruta', 'Las academias y la aldea siguen disponibles.') + `<section class="panel"><h2>No se ha podido abrir la ruta</h2><p role="alert">Conéctate o verifica el paquete sin conexión y vuelve a intentarlo.</p><button class="btn primary" id="guide-retry">Reintentar</button></section>${manual()}${link('inicio','Volver al inicio')}`);
    onReady();
    document.querySelector('#guide-retry').onclick = () => {void showGuidance(step, themeId, {signal,resumeLesson,onReady,returnFilters}, true).then(()=>{if(!signal.aborted)main().focus();});};
  };
  frame('Mi ruta', heading('Mi ruta','Puedes salir y volver a intentarlo en cualquier momento.')+
    '<p class="panel" id="guide-loading-status" role="status">Descargando los materiales de tu ruta…</p>'+
    link('mi-ruta/objetivos','Cancelar y volver a mis objetivos')+manual());
  const status = document.querySelector('#guide-loading-status');
  try {
    const returning=returnFilters();
    const {getGuidance} = await import('./guided-bootstrap.mjs');
    if (signal.aborted) return;
    const view = await getGuidance(signal, retry, () => {
      if (!signal.aborted && status?.isConnected) status.textContent = 'Verificando los materiales de tu ruta…';
    });
    if (signal.aborted) return;
    if (step === 'sesion') { await view.openSession(themeId, signal); return; }
    const cards = view.path();
    // Bootstrap may have awaited transport, verification or module loading.
    const prefs = preferences();
    if (step === 'tema' || !step && prefs.confirmed) {
      const card = cards.find(c=>c.id === (step ? themeId : prefs.theme));
      if (card && (!returning || returning===returnFilters())) { detail(view,card,prefs,signal,fallback,returning); onReady(); return; }
    }
    pathView(cards,prefs,step === 'vista',signal);
    onReady();
  } catch { fallback(); }
}
