import {levels,lessons,assessments} from './curriculum.js';
import {esc,icon,main,go,toast,bar,crumb,normalize} from './common.js';
import {state,save,dueCards,markCard,finishLesson,addReview} from './store.js';
import {audioButton,silence} from './sound.js';
const names=['Primeros pasos','Fundamentos','Vida cotidiana','Historias y opiniones','Conversaciones avanzadas','Argumentación y matices'];
const wordFor=w=>w[state.locale]||w.en;
const title=(k,t,p)=>'<div class="page-heading"><div class="eyebrow">'+esc(k)+'</div><h1>'+esc(t)+'</h1><p>'+esc(p)+'</p></div>';
const wrap=body=>{main().innerHTML='<div class="page-wrap">'+body+'</div>';};
function lessonRow(lesson, index) {
  const marker = state.completed[lesson.id] ? icon('check') : String(index + 1).padStart(2, '0');
  return '<a class="lesson-row" href="#leccion/' + lesson.id + '"><span class="row-number">' +
    marker + '</span><span><strong>' + esc(lesson.title) + '</strong><small>' + esc(lesson.goal) +
    '</small></span>' + icon('chevron',18) + '</a>';
}

const workshops = [
  ['gramatica', 'book', 'Grammar Lab', 'Fíjate en la estructura de la frase.'],
  ['escucha', 'headphones', 'Listening Lab', 'Sigue las instrucciones y reconoce lo que se dice.'],
  ['escritura', 'feather', 'Reading & Writing', 'Lee una escena y escribe tu propia respuesta.'],
  ['oral', 'mic', 'Speaking Lab', 'Escucha un modelo y compara tu grabación.'],
  ['arena', 'target', 'Practice Arena', 'Practica los ejercicios que más te han costado.'],
  ['repaso', 'clock', 'Repaso espaciado', 'Recuerda las expresiones guardadas en esta región.']
];

export function academy(id) {
  const group = levels.find(item => item.id === id) || levels.find(item => item.id === state.level) || levels[0];
  const idx = levels.indexOf(group);
  const unit = lessons.filter(lesson => lesson.level === group.id);
  const done = unit.filter(lesson => state.completed[lesson.id]).length;
  const tabs = levels.map(item => '<a href="#academia/' + item.id + '" ' +
    (item === group ? 'aria-current="page"' : '') + '>' + item.id + '</a>').join('');
  const tiles = workshops.map(([route, symbol, label, description]) =>
    '<a class="panel lab-tile" href="#taller/' + route + '/' + group.id + '">' + icon(symbol) +
    '<b>' + label + '</b><small>' + description + '</small></a>').join('');
  const region = idx === 0
    ? '<h3>La primera aldea</h3><p>Habla con Lina, compra fruta y sigue una indicación en inglés para recuperar la campana.</p><a class="link" href="#aventura">Entrar en la aldea</a>'
    : '<h3>Encargo de la región</h3><p>Usa el inglés de esta unidad en su encargo del atlas. Recupera la campana de la aldea para comenzar los encargos.</p><a class="link" href="#expedicion/' + group.id + '">Ver encargo de ' + group.id + '</a>';
  wrap(crumb('Academia') + title('Cuaderno de viaje', 'Academia de inglés',
    'Elige una región para estudiar sus lecciones y poner a prueba lo aprendido.') +
    '<div class="level-tabs" aria-label="Niveles">' + tabs + '</div><div class="two-col">' +
    '<section class="panel lesson-panel"><div class="panel-label">' + icon('book') + esc(group.region) +
    '</div><h2>' + names[idx] + '</h2><p>' + esc(group.goal) + '</p><div class="line-info">' +
    '<strong>' + done + ' de ' + unit.length + ' lecciones</strong><span>' + group.id + '</span></div>' +
    bar(done, unit.length) + '<div class="lesson-list">' + unit.map(lessonRow).join('') + '</div></section>' +
    '<aside class="stack"><article class="panel accent-panel"><img class="item-illus" src="./art/scroll.webp" alt="">' +
    '<div class="eyebrow">Prueba de unidad</div><h3>Desafío de ' + group.id +
    '</h3><p>Resuelve situaciones nuevas sin pistas. La prueba se supera con un 75 % de aciertos.</p>' +
    '<a class="btn dark" href="#prueba/' + group.id + '">Empezar prueba</a></article>' +
    '<article class="panel">' + region + '</article></aside></div>' +
    '<section class="lab-section"><h2>Talleres de práctica</h2><div class="lab-grid">' + tiles + '</div></section>');
}
function shuffle(list){const out=[...list];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
const skillNames = {
  listen: 'Comprensión auditiva', read: 'Comprensión lectora',
  write: 'Escritura con respuesta breve', choice: 'Uso en contexto'
};
const taskKeys = new Map(lessons.flatMap(lesson =>
  lesson.tasks.map((task, index) => [task, lesson.id + '@' + index])
));

export function difficulty(task) {
  const key = taskKeys.get(task);
  return state.learning?.challenges?.[key] ?? state.challenges?.[key] ?? 0;
}

export function recordAnswer(task, correct, kind = task.kind) {
  state.skills ??= {};
  const skill = state.skills[kind] ??= {right: 0, total: 0};
  skill.total += 1;
  if (correct) skill.right += 1;
  const key = taskKeys.get(task);
  if (key) {
    state.learning ??= {};
    const challenges = state.learning.challenges ??= {...state.challenges};
    const count = (challenges[key] || 0) + (correct ? -1 : 1);
    if (count > 0) challenges[key] = Math.min(100, count);
    else delete challenges[key];
  }
  save();
}

// Each spelling pair represents the same word in the two written standards.
const sharedSpelling = {
  colour:'color', colours:'colors', coloured:'colored', favourite:'favorite',
  favourites:'favorites', neighbour:'neighbor', neighbours:'neighbors',
  centre:'center', centres:'centers', theatre:'theater', grey:'gray',
  travelled:'traveled', travelling:'traveling', traveller:'traveler',
  travellers:'travelers', organise:'organize', organised:'organized'
};
function writtenKey(value) {
  return normalize(value).split(' ').map(word => Object.hasOwn(sharedSpelling, word)
    ? sharedSpelling[word] : word).join(' ');
}

export function skillSummary() {
  const rows = Object.entries(skillNames).map(([id, label]) => {
    const score = state.skills?.[id];
    const result = score?.total ? score.right + ' de ' + score.total : 'Sin respuestas';
    return '<div class="stat"><span>' + esc(label) + '</span><b>' + esc(result) + '</b></div>';
  }).join('');
  const writing = levels.filter(level => state.learning?.writing?.[level.id]?.reviewed).length;
  const oral = levels.reduce((total, level) => total + (state.learning?.oral?.[level.id]?.practised || 0), 0);
  const recent = lessons.map(lesson => ({
    lesson, missed: lesson.tasks.filter(task => difficulty(task) > 0).length
  })).filter(item => item.missed).sort((a, b) => b.missed - a.missed);
  const review = recent.length ? '<h3>Para volver a practicar</h3><ul>' + recent.slice(0, 3).map(({lesson, missed}) =>
    '<li><a class="link" href="#taller/arena/' + lesson.level + '">' + esc(lesson.title) + '</a> · ' + missed +
    (missed === 1 ? ' ejercicio pendiente' : ' ejercicios pendientes') + '</li>').join('') + '</ul>' : '';
  return '<section class="panel skill-summary"><h2>Resultados por competencia</h2>' +
    '<p>Aciertos sobre respuestas enviadas en lecciones, talleres y pruebas.</p>' + rows +
    '<h3>Práctica autónoma</h3><div class="stat"><span>Textos revisados con la guía</span><b>' +
    writing + ' de ' + levels.length + '</b></div><div class="stat"><span>Frases practicadas en voz alta</span><b>' +
    oral + '</b></div>' + review + '</section>';
}
export function lesson(id){const l=lessons.find(x=>x.id===id);if(!l){go('academia');return;}
 wrap(crumb(l.title,'Academia','academia/'+l.level)+title('Lección · '+l.level+' (referencia MCER)',l.title,l.goal)+'<div class="two-col"><section class="panel lesson-panel"><div class="panel-label">'+icon('feather')+' Antes de practicar</div><h2>Observa cómo se usa</h2><p class="teaching-tip">'+esc(l.tip)+'</p>'+l.examples.map(x=>'<div class="example"><div><strong lang="en">'+esc(x.en)+'</strong><small>'+esc(x.es)+'</small></div>'+audioButton(x.en)+'</div>').join('')+'<button id="begin" class="btn primary">'+icon('play',17)+' Empezar práctica</button></section><aside class="panel glossary"><img class="item-illus" src="./art/book.webp" alt=""><div class="eyebrow">Vocabulario de la lección</div><h3>Palabras de viaje</h3>'+l.words.map(w=>'<div><b lang="en">'+esc(wordFor(w))+'</b><span>'+esc(w.es)+'</span></div>').join('')+'</aside></div>');
 document.querySelector('#begin').onclick=()=>exercise(l.tasks,{label:l.title,back:'leccion/'+id,backLabel:'Lección',onFinish:(n)=>finishLesson(l,n),next:()=>{const follow=lessons[lessons.indexOf(l)+1];return follow?.level===l.level?'leccion/'+follow.id:'academia/'+l.level;}});
}
export function exam(level){if(!Object.hasOwn(assessments,level)){go('academia');return;}exercise(assessments[level],{label:'Desafío de '+level,back:'academia/'+level,exam:true,onFinish:(n,total)=>{const pct=Math.round(n*100/total);state.exam[level]=Math.max(state.exam[level]??0,pct);save();return pct;},next:()=>'academia/'+level});}
export function listening(requestedLevel = state.level) {
  const level = levels.some(item => item.id === requestedLevel) ? requestedLevel : state.level;
  const tasks = lessons.filter(lesson => lesson.level === level)
    .flatMap(lesson => lesson.tasks.filter(task => task.kind === 'listen'));
  exercise(tasks, {
    label: 'Listening Lab · ' + level, back: 'academia/' + level, practice: true,
    onFinish: (correct, total) => Math.round(correct * 100 / total),
    next: () => 'academia/' + level
  });
}

export function exercise(tasks, opt) {
  if (!tasks.length) {
    wrap(crumb(opt.label, 'Academia', opt.back) +
      '<article class="panel exercise"><h1>' + esc(opt.label) + '</h1>' +
      '<p>Esta unidad todavía no tiene ejercicios de este tipo.</p>' +
      '<a class="btn dark" href="#' + esc(opt.back) + '">Volver</a></article>');
    return;
  }

  let index = 0, correct = 0, finished = false;
  const mistakes = [];
  const choices = tasks.map(task => shuffle(task.options ?? []));

  function draw() {
    silence();
    const task = tasks[index];
    const options = choices[index];
    const hasOptions = options.length > 0;
    const label = opt.backLabel || 'Academia';
    const iconName = task.kind === 'listen' ? 'headphones' : task.kind === 'write' ? 'feather' : 'book';
    const input = hasOptions
      ? '<div class="answers" role="radiogroup" aria-labelledby="exercise-prompt">' + options.map((answer, i) =>
        '<label><input type="radio" name="choice" value="'+esc(answer)+'" required><span>'+
        esc(answer)+'</span><i aria-hidden="true">'+String.fromCharCode(65+i)+'</i></label>').join('')+'</div>'
      : '<label for="written">Tu respuesta en inglés</label><input id="written" name="choice" lang="en" autocomplete="off" autocapitalize="off" spellcheck="false" required maxlength="350" placeholder="Escribe aquí…">';
    wrap(crumb(opt.label, label, opt.back) + '<article class="exercise panel"><div class="line-info">' +
      '<span class="eyebrow">' + esc(opt.label) + '</span><b>' + (index+1) + ' / ' + tasks.length +
      '</b></div>' + bar(index,tasks.length) + '<div class="panel-label">' + icon(iconName) +
      esc(skillNames[task.kind]) + '</div><h2 id="exercise-prompt" tabindex="-1">' + esc(task.prompt) + '</h2>' +
      (task.audio ? '<div class="audio-row">' + audioButton(task.audio) + audioButton(task.audio,true) + '</div>' : '') +
      '<form id="answer">' + input + (!opt.exam ? '<details class="hint"><summary>Ver pista</summary>' + esc(task.hint) + '</details>' : '') +
      '<button class="btn dark" type="submit">Comprobar respuesta</button></form><div id="feedback" aria-live="polite"></div></article>');
    if (index > 0) document.querySelector('#exercise-prompt').focus();

    const form = document.querySelector('#answer');
    let answered = false;
    form.onsubmit = event => {
      event.preventDefault();
      if (answered) return;
      const answer = String(new FormData(form).get('choice') ?? '').trim();
      if (!answer) return;
      answered = true;
      const key = task.kind === 'write' ? writtenKey : normalize;
      const ok = task.answers.some(accepted => key(accepted) === key(answer));
      if (ok) correct++;
      else mistakes.push(task);
      recordAnswer(task, ok);
      form.querySelectorAll('input,button').forEach(control => control.disabled = true);
      const feedback = document.querySelector('#feedback');
      feedback.innerHTML = '<div class="feedback ' + (ok ? 'good' : 'retry') + '"><strong>' +
        icon(ok ? 'check' : 'feather',18) + (ok ? 'Respuesta correcta' : 'Repasa esta expresión') +
        '</strong><p>' + (!ok ? '<b>' + esc(task.answers[0]) + '</b> · ' : '') + esc(task.why) + '</p>' +
        (task.audio ? '<p lang="en">' + esc(task.audio) + '</p>' : '') +
        '</div><button class="btn primary" id="advance">' +
        (index===tasks.length-1 ? 'Ver resultado' : 'Continuar') + '</button>';
      const next = document.querySelector('#advance');
      next.focus();
      next.onclick = () => {
        if (next.disabled) return;
        next.disabled = true;
        index++;
        if (index < tasks.length) draw();
        else results();
      };
    };
  }

  function results() {
    if (finished) return;
    finished = true;
    const pct = opt.onFinish(correct, tasks.length);
    const pass = pct >= 75;
    const next = opt.next();
    const nextLabel = next.startsWith('academia/') ? 'Volver a la unidad' :
      next.startsWith('leccion/') ? 'Continuar en la academia' : 'Continuar';
    wrap('<article class="exercise panel results"><img class="result-icon" src="./art/' + (pass?'bell':'book') +
      '.webp" alt=""><div class="eyebrow">' + esc(opt.label) + '</div><h1 tabindex="-1">' +
      (pass ? 'Desafío superado' : 'Sigue practicando') + '</h1><p>Has acertado <b>' + correct + ' de ' +
      tasks.length + '</b> en el primer intento (' + pct + ' %).</p>' +
      (mistakes.length ? '<div class="corrections"><h3>Expresiones para repasar</h3>' +
        mistakes.map(task => '<p><b>' + esc(task.answers[0]) + '</b><small>' + esc(task.why) + '</small></p>').join('') +
        '<button class="btn outline" id="retry-missed">Practicar estos errores</button></div>' : '') +
      '<div class="actions"><a class="btn dark" href="#' + esc(next) + '">' + nextLabel +
      '</a><button class="btn outline" id="again">Volver a practicar</button></div></article>');
    main().querySelector('h1').focus();
    document.querySelector('#again').onclick = () => exercise(tasks, opt);
    if (mistakes.length) document.querySelector('#retry-missed').onclick = () => exercise(mistakes, {
      label: 'Repaso · ' + opt.label.replace(/^Repaso · /, ''), back: opt.back, backLabel: opt.backLabel,
      practice: true, onFinish: (right, total) => Math.round(right * 100 / total), next: () => opt.back
    });
  }
  draw();
}
export function dictionary(){const entries=lessons.flatMap(l=>l.words.map((w,i)=>({w,l,i})));
 wrap(crumb('Diccionario')+title('Cuaderno de viaje','Diccionario bilingüe','Busca una expresión, escucha cómo suena y guárdala para repasarla.')+'<p><a class="btn outline" href="#expansion/vocabulario">Vocabulario del lote 01</a><a class="btn outline" href="#expansion/repaso">Repaso del lote 01</a></p>'+'<div class="searchbar">'+icon('search')+'<input id="search" type="search" aria-label="Buscar en inglés o español" placeholder="Buscar en inglés o español…"></div><div id="entries" class="dict-grid"></div>');
 const show=()=>{const q=normalize(document.querySelector('#search').value);const list=entries.filter(({w})=>[w.en,w.es,w.us,w.gb].some(x=>x&&normalize(x).includes(q)));document.querySelector('#entries').innerHTML=list.map(({l,w,i})=>'<article class="panel dict-entry"><span class="tiny">'+esc(l.level)+'</span><h3 lang="en">'+esc(wordFor(w))+'</h3>'+((w.us && w.gb && w.us!==w.gb)?'<small>'+esc(state.locale==='gb'?'EE. UU. · '+w.us:'Reino Unido · '+w.gb)+'</small>':'')+'<b>'+esc(w.es)+'</b><p lang="en">'+esc(w.example)+'</p><div class="actions">'+audioButton(wordFor(w))+'<button class="text-btn" data-card="'+esc(l.id)+'/'+i+'">'+(state.review[l.id+'@'+i]?'En tu repaso':'Añadir al repaso')+'</button></div></article>').join('')||'<p>No se han encontrado expresiones.</p>';};show();document.querySelector('#search').oninput=show;document.querySelector('#entries').onclick=e=>{const b=e.target.closest('[data-card]');if(!b)return;const [id,i]=b.dataset.card.split('/');addReview(lessons.find(l=>l.id===id),Number(i));save();b.textContent='En tu repaso';toast('Expresión guardada en tu repaso.');};
}
export function review(requestedLevel) {
  const level = levels.find(item => item.id === requestedLevel)?.id;
  const label = level ? 'Repaso · ' + level : 'Repaso';
  const back = level ? 'academia/' + level : 'progreso';
  const trail = crumb(label, level ? 'Academia' : 'Mi progreso', back);
  const queue = dueCards().filter(card => !level || card.l.level === level);
  let index = 0;

  function draw() {
    const card = queue[index];
    if (!card) {
      wrap(trail + '<article class="panel exercise results"><img class="result-icon" src="./art/potion.webp" alt="">' +
        '<div class="eyebrow">Repaso espaciado</div><h1 tabindex="-1">' +
        (queue.length ? 'Repaso terminado' : 'Tu mazo está al día') + '</h1><p>' +
        (queue.length ? 'Tus próximas revisiones ya están programadas.' :
          'No tienes tarjetas pendientes' + (level ? ' en ' + level : '') +
          '. Puedes añadir expresiones desde el diccionario o practicar las palabras de una lección.') + '</p>' +
        '<div class="actions"><a class="btn dark" href="#' + back + '">' + (level ? 'Volver a la unidad' : 'Ver mi progreso') +
        '</a><a class="btn outline" href="#diccionario">Abrir diccionario</a></div></article>');
      if (queue.length) main().querySelector('h1').focus();
      return;
    }
    wrap(trail + '<article class="panel exercise"><div class="line-info"><span class="eyebrow">Recuperación activa · ' +
      esc(card.l.level) + '</span><b>' + (index + 1) + ' / ' + queue.length + '</b></div>' + bar(index, queue.length) +
      '<h2 tabindex="-1">¿Cómo dirías «' + esc(card.w.es) + '» en inglés?</h2>' +
      '<button class="btn dark" id="reveal">Revelar expresión</button><div id="card-back" aria-live="polite"></div></article>');
    if (index > 0) main().querySelector('h2').focus();
    const reveal = document.querySelector('#reveal');
    reveal.onclick = () => {
      if (reveal.disabled) return;
      reveal.disabled = true;
      reveal.hidden = true;
      const slot = document.querySelector('#card-back');
      slot.innerHTML = '<h3 lang="en" tabindex="-1">' + esc(wordFor(card.w)) + '</h3><p lang="en">' + esc(card.w.example) +
        '</p>' + audioButton(wordFor(card.w)) + '<div class="actions"><button class="btn outline" id="hard">Me costó</button>' +
        '<button class="btn primary" id="easy">La recordé</button></div>';
      slot.querySelector('h3').focus();
      let graded = false;
      for (const id of ['easy', 'hard']) {
        slot.querySelector('#' + id).onclick = () => {
          if (graded) return;
          graded = true;
          markCard(card.key, id === 'easy');
          index++;
          draw();
        };
      }
    };
  }
  draw();
}
