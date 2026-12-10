import {main, esc, icon, go, crumb} from '../common.js';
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
const frame = (label, body) => { main().innerHTML = `<div class="page-wrap guided">${crumb(label)}${body}</div>`; };
const preparationControl = prefs => '<section class="panel"><h2>Preparación para la práctica guiada</h2><label for="guide-preparation">Elige el techo editorial</label><select id="guide-preparation">'+preparationProfiles.map(p=>'<option value="'+esc(p)+'" '+(p===prefs.preparation?'selected':'')+'>'+esc(preparationLabel(p))+'</option>').join('')+'</select><p class="guide-notice" id="guide-preparation-label" role="status">'+esc(preparationLabel(prefs.preparation))+' · orientación, no prueba de nivel.</p><p>Puedes omitir esta elección (fundamentos), cambiarla o explorar todos deliberadamente. No limita las academias ni certifica tu nivel. Las preferencias de presentación no se exportan con la partida.</p><button class="btn outline" type="button" id="guide-preparation-reset">Restablecer a fundamentos</button></section>';
function bindPreparation(onChange=()=>{}) {
  const select=document.querySelector('#guide-preparation'),reset=document.querySelector('#guide-preparation-reset');
  if(!select||!reset)return;
  const update=value=>{
    remember({preparation:value});
    const p=preferences();
    select.value=p.preparation;
    document.querySelector('#guide-preparation-label').textContent=preparationLabel(p.preparation)+' · orientación, no prueba de nivel.';
    const note=document.querySelector('#guide-storage');if(note)note.textContent=temporaryPreferences()?storageMessage:'';
    onChange(p);
  };
  select.onchange=()=>update(select.value);
  reset.onclick=()=>update('initial');
}
const manualResource = item => `<a class="guide-resource" href="#${esc(item.route)}">${esc(item.title)}${icon('chevron',16)}</a>`;

function choose(prefs) {
  const selected = prefs.draft ?? prefs.goals;
  frame('Mis objetivos', heading('¿Para qué quieres aprender inglés?', 'Elige los objetivos que te interesan. El primero que marques será tu punto de partida. Puedes cambiarlos cuando quieras.') +
    `<form id="guide-goals"><fieldset><legend>Mis objetivos</legend><div class="goal-grid">${goals.map(g => `<label class="goal-choice"><input type="checkbox" name="goal" value="${g.id}" ${selected.includes(g.id) ? 'checked' : ''}><span><strong>${esc(g.title)}</strong><small>${esc(g.hint)}</small></span></label>`).join('')}</div></fieldset>
    <div class="actions"><button class="btn primary" type="submit">Ver mi ruta</button>${link(prefs.confirmed?'mi-ruta':'inicio','Volver')}<a class="link" href="#academia">Saltar y explorar academias</a></div></form>${preparationControl(prefs)}${storageNote()}`);
  bindPreparation();
  const form = document.querySelector('#guide-goals');
  let draft = [...selected];
  form.onchange = event => {
    const box = event.target;
    if (box.name !== 'goal') return;
    draft = draft.filter(id => id !== box.value);
    if (box.checked) draft.push(box.value);
    remember({draft});
    document.querySelector('#guide-storage').textContent = temporaryPreferences() ? storageMessage : '';
  };
  form.onsubmit = event => {event.preventDefault(); remember({draft}); go('mi-ruta/vista');};
}

function startCard(cards, selected) {
  return cards.find(c => c.id === selected[0]?.theme) ?? cards[0];
}
function pathView(cards, prefs, confirming) {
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
  bindPreparation();
  const confirm = document.querySelector('#guide-confirm');
  if (confirm) confirm.onclick = () => {remember({confirmed:true, goals:selected.map(g=>g.id), draft:null, theme:first.id}); go(firstRoute);};
}

function detail(view, card, prefs, signal, fallback) {
  if (prefs.confirmed && prefs.theme !== card.id) remember({theme:card.id});
  const selected = chosenGoals(prefs.goals);
  const focus = selected.find(g => g.theme === card.id && g.skill)?.skill ?? 'all';
  frame(card.title, heading(card.title, card.goal) + `<div class="actions">${link('mi-ruta/plan','Ver todos los temas')}${link('mi-ruta/objetivos','Editar objetivos')}</div>${preparationControl(prefs)}${storageNote()}
    <div class="guide-detail"><section class="panel"><h2>Qué aprenderé</h2><p>${esc(card.words.join(' · '))}</p><h3>Teoría y ejemplos · preparación temática opcional</h3>${card.study.map(manualResource).join('')}<h3>Gramática relacionada</h3>${card.grammar.slice(0,4).map(manualResource).join('')}</section>
    <section class="panel"><h2>Práctica recomendada</h2><p>Mira una consigna antes de decidir si quieres abrir su material.</p><label for="guide-skill">Destreza</label><select id="guide-skill">${Object.entries(skills).map(([v,l])=>`<option value="${v}" ${v===focus?'selected':''}>${esc(l)}</option>`).join('')}</select><div class="actions"><a id="guide-session" class="btn primary" href="#mi-ruta/sesion/${esc(card.id)}">Comenzar sesión</a>${resumeSessionLink()}</div><div id="guide-previews" aria-live="polite"></div></section></div>
    <div class="actions">${link(prefs.confirmed?'mi-ruta/plan':'mi-ruta/vista','Volver a mi ruta')}${link('academia','Explorar academias')}${link('progreso','Consultar mi progreso')}</div>`);
  const picker = document.querySelector('#guide-skill');
  const renderPractice = () => {
    if (signal.aborted) return;
    try {
      document.querySelector('#guide-session').href = '#mi-ruta/sesion/'+card.id+'~'+picker.value;
      const result = view.preview(card.id, state, picker.value, preferences().preparation);
      const practice = result.recommendations.map(item => `<li data-guide-preview="${esc(item.id)}"><small>${esc(reasonLabels[item.reason])} · ${esc(item.level ?? 'sin nivel editorial')}</small><p>${esc(item.prompt)}</p>${manualResource({...item,title:'Abrir material · '+item.title})}</li>`).join('');
      const evidence = result.practiced ? `En tu historial hay ${result.practiced} ${result.practiced === 1 ? 'actividad' : 'actividades'} de este tema con al menos un acierto registrado.` : 'Todavía no hay aciertos individuales compatibles para mostrar en este tema.';
      document.querySelector('#guide-previews').innerHTML = (practice ? `<ul class="guide-samples">${practice}</ul>` : '<p class="guide-empty">No hay prácticas recomendadas para esta selección. Puedes cambiar la destreza, ajustar tu preparación o abrir la teoría del tema sin ampliar el nivel automáticamente.</p>') + `<p class="guide-evidence">${esc(evidence)}</p>`;
    } catch { fallback(); }
  };
  picker.onchange = renderPractice;
  bindPreparation(renderPractice);
  renderPractice();
}

export async function showGuidance(step, themeId, {signal, resumeLesson}, retry=false) {
  if (signal.aborted) return;
  const prefs = preferences();
  if (step === 'objetivos') { choose(prefs); return; }
  if (!step && !prefs.confirmed) {
    const historic = Boolean(state.name || Object.keys(state.completed).length || Object.keys(state.attempts).length);
    frame('Continuar aprendiendo', heading('Continuar aprendiendo', historic ? 'Puedes seguir tu itinerario anterior o preparar una ruta por objetivos.' : 'Elige un punto de partida para tu próxima visita.') +
      `<section class="panel guide-other"><h2>${historic ? esc(resumeLesson.title) : 'Mis objetivos'}</h2><div class="actions">${historic ? link('leccion/'+resumeLesson.id,'Continuar mi lección','primary') : ''}${link('mi-ruta/objetivos',prefs.draft?'Retomar mis objetivos':'Preparar mi ruta',historic?'outline':'primary')}${link('mi-ruta/plan','Ver todos los temas')}${resumeSessionLink()}</div></section>${manual()}`);
    return;
  }
  const fallback = () => {
    if (signal.aborted) return;
    frame('Mi ruta', heading('Mi ruta', 'Las academias y la aldea siguen disponibles.') + `<section class="panel"><h2>No se ha podido abrir la ruta</h2><p role="alert">Conéctate o verifica el paquete sin conexión y vuelve a intentarlo.</p><button class="btn primary" id="guide-retry">Reintentar</button></section>${manual()}${link('inicio','Volver al inicio')}`);
    document.querySelector('#guide-retry').onclick = () => {void showGuidance(step, themeId, {signal,resumeLesson}, true).then(()=>{if(!signal.aborted)main().focus();});};
  };
  frame('Mi ruta', heading('Mi ruta','Preparando los materiales de tu itinerario.')+'<p class="panel" role="status">Cargando la ruta…</p>'+manual());
  try {
    const {getGuidance} = await import('./guided-bootstrap.mjs');
    if (signal.aborted) return;
    const view = await getGuidance(signal, retry);
    if (signal.aborted) return;
    if (step === 'sesion') { await view.openSession(themeId, signal); return; }
    const cards = view.path();
    if (step === 'tema' || !step && prefs.confirmed) {
      const card = cards.find(c=>c.id === (step ? themeId : prefs.theme));
      if (card) { detail(view,card,prefs,signal,fallback); return; }
    }
    pathView(cards,prefs,step === 'vista');
  } catch { fallback(); }
}
