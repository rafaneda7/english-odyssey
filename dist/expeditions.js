import { crumb, esc, go, icon, main, openModal } from './common.js';
import { lessons, levels } from './curriculum.js';
import { save, state } from './store.js';

const contactIds = ['first', 'second'];
const routes = [
  {
    level: 'A1', title: 'La carta del mercado',
    brief: 'Milo te da una carta para Rosa. Averigua dónde y a qué hora puedes encontrarla.',
    stops: [
      { place: 'West Gate', who: 'Ben', x: 16, y: 30, line: 'Rosa works at the market. I work at the gate.' },
      { place: 'Clock Tower', who: 'Ada', x: 30, y: 16, line: 'The market opens at nine. Rosa is there when it opens.' }
    ],
    question: 'Where and when can you give Rosa the letter?',
    options: ['At the gate at nine.', 'At the market at nine.', 'At the market at ten.'], answer: 1,
    feedback: ['Ben es quien trabaja en la puerta. Busca dónde trabaja Rosa.', 'Rosa trabaja en el mercado y está allí cuando abre, a las nueve.', 'Nine significa nueve. Ten sería diez.']
  },
  {
    level: 'A2', title: 'La bolsa de la barquera',
    brief: 'Una viajera perdió su bolsa en el valle. Reconstruye lo que pasó y planea cómo recogerla.',
    stops: [
      { place: 'Stone Bridge', who: 'Nell', x: 26, y: 44, line: 'Yesterday I found a blue bag by the bridge. I took it to the mill.' },
      { place: 'Watermill', who: 'Finn', x: 39, y: 63, line: 'I have the bag. The river path is closed today. Take the hill path to the mill.' }
    ],
    question: 'How are you going to collect the bag?',
    options: ['Take the river path to the mill.', 'Look for it under the bridge.', 'Take the hill path to the mill.'], answer: 2,
    feedback: ['La bolsa está en el molino. Comprueba qué camino sigue abierto hoy.', 'El puente es donde Nell encontró la bolsa ayer. Después la llevó al molino.', 'Nell llevó la bolsa al molino y Finn indica que se puede llegar por la colina.']
  },
  {
    level: 'B1', title: 'La tinta del archivo',
    brief: 'El agua entra en el archivo de la ciudad. Escucha a la testigo y al encargado de la compuerta antes de actuar.',
    stops: [
      { place: 'City Archive', who: 'Mira', x: 51, y: 25, line: 'When the canal flooded last winter, water reached the lower shelves. The new records are still there.' },
      { place: 'Canal Gate', who: 'Oren', x: 59, y: 44, line: 'If I open the gate, the water will rise for a few minutes before it falls. I can wait until you are ready.' }
    ],
    question: 'What should the archivist and the gatekeeper do?',
    options: ['Move the records upstairs, then open the gate.', 'Open the gate first, then move the records.', 'Keep the records on the lower shelves.'], answer: 0,
    feedback: ['El agua subirá al principio. Trasladar primero los documentos los protege durante esa subida.', 'Before it falls indica que el agua subirá antes de bajar. Los documentos siguen expuestos.', 'Mira recuerda que el agua ya llegó a esos estantes el invierno pasado.']
  },
  {
    level: 'B1+', title: 'Un trato en el paso',
    brief: 'Dos caravanas necesitan la misma mula. Encuentra una propuesta que respete las condiciones de ambos viajeros.',
    stops: [
      { place: 'Upper Camp', who: 'Lea', x: 76, y: 53, line: 'I can lend you our mule as long as it is back at the upper camp by sunset. You can pay for its feed instead of paying me.' },
      { place: 'Forest Pass', who: 'Ivo', x: 61, y: 76, line: 'My team can cover the feed, provided we leave before noon. Leaving later means we cannot get back before dark.' }
    ],
    question: 'Which agreement meets both travellers’ conditions?',
    options: ['Pay for the feed and set off after noon.', 'Leave before noon and keep the mule overnight.', 'Pay for the feed, leave before noon and return the mule by sunset.'], answer: 2,
    feedback: ['Ivo solo puede pagar el alimento si el grupo parte antes del mediodía.', 'Lea necesita recuperar la mula al atardecer. Pasar la noche con ella incumple esa condición.', 'La propuesta respeta el pago acordado, la hora de partida de Ivo y el plazo de devolución de Lea.']
  },
  {
    level: 'B2', title: 'El sello de la ciudadela',
    brief: 'El consejo quiere exhibir una carta real. Evalúa qué permiten concluir dos análisis de la pieza.',
    stops: [
      { place: 'Council Hall', who: 'Sel', x: 82, y: 31, line: 'The wax closely resembles that on royal letters, although traders could buy the same blend. Its composition alone cannot establish who sealed the letter.' },
      { place: 'North Archive', who: 'Tamsin', x: 89, y: 12, line: 'The impression matches the royal seal in size, but the only surviving copy of its design omits a corner. An independent comparison might resolve that gap.' }
    ],
    question: 'Which statement should accompany the letter?',
    options: ['The wax establishes royal authorship, despite the drawing’s missing corner.', 'The evidence is consistent with a royal origin, pending independent comparison.', 'The incomplete drawing proves that the letter was forged.'], answer: 1,
    feedback: ['Los comerciantes también podían comprar esa mezcla. La composición de la cera admite más de un origen.', 'Las dos observaciones son compatibles con un origen real. La esquina sin documentar justifica mantener la atribución provisional.', 'La laguna está en el dibujo de referencia. Esa laguna deja abierta la atribución de la carta.']
  }
];

function prerequisite(index) {
  if (state.quest < 4) return { text: 'Recupera la campana de la aldea para abrir el atlas.', href: '#aventura', action: 'Ir a la aldea' };
  const previous = routes[index - 1];
  if (previous && !state.expeditions?.[previous.level]?.complete) {
    return { text: 'Consigue el sello de ' + previous.level + ' para abrir este encargo.', href: '#expedicion/' + previous.level, action: 'Ver encargo de ' + previous.level };
  }
}

function studied(level) {
  return state.exam[level] >= 75 || lessons.some(lesson => lesson.level === level && state.completed[lesson.id] >= 75);
}

export function expeditionLink(level) {
  const index = routes.findIndex(route => route.level === level);
  if (index < 0) return '';
  const locked = prerequisite(index);
  const complete = state.expeditions?.[level]?.complete;
  const label = locked ? 'Ver cómo abrir el encargo' : complete ? 'Ver sello del atlas' : 'Entrar en el encargo';
  return '<a class="link expedition-link" href="#expedicion/' + level + '" aria-label="' + label + ' de ' + level + '">' + icon(locked ? 'key' : complete ? 'check' : 'map', 15) + label + '</a>';
}

export function expedition(level) {
  const index = routes.findIndex(route => route.level === level);
  if (index < 0) { go('atlas'); return; }
  const route = routes[index];
  const region = levels.find(item => item.id === level).region;
  const header = crumb(route.title, 'Atlas', 'atlas') + '<div class="page-heading"><div class="eyebrow">' + level + ' · <span lang="en">' + esc(region) + '</span></div><h1>' + esc(route.title) + '</h1><p>' + esc(route.brief) + '</p></div>';
  const locked = prerequisite(index);
  const page = main();
  if (locked) {
    page.innerHTML = '<div class="page-wrap">' + header + '<section class="panel"><div class="panel-label">' + icon('key') + '<h2>Encargo cerrado</h2></div><p>' + esc(locked.text) + '</p><a class="btn primary" href="' + locked.href + '">' + esc(locked.action) + '</a></section></div>';
    return;
  }
  const record = state.expeditions?.[level] ?? { seen: [], complete: false };
  const persist = () => { (state.expeditions ??= {})[level] = record; save(); };
  const destinations = route.stops.map((stop, i) => '<li><button type="button" class="exp-destination" data-contact="' + contactIds[i] + '"><span class="exp-number">' + (i + 1) + '</span><span><strong lang="en">' + esc(stop.place) + '</strong><small>' + esc(stop.who) + '</small></span><span class="exp-visit-state"></span></button></li>').join('');
  const pins = route.stops.map((stop, i) => '<button type="button" class="exp-pin" style="left:' + stop.x + '%;top:' + stop.y + '%" data-contact="' + contactIds[i] + '" aria-label="Visitar ' + esc(stop.place) + ', ' + esc(stop.who) + '"><b>' + (i + 1) + '</b><span lang="en">' + esc(stop.place) + '</span></button>').join('');
  page.innerHTML = '<div class="page-wrap expedition">' + header + '<div class="exp-layout"><figure class="exp-map"><img src="./art/atlas.webp" alt="Mapa de las seis islas del atlas."><div class="exp-pins" role="group" aria-label="Paradas en el mapa">' + pins + '</div></figure><section class="panel exp-stops"><h2>Paradas del encargo</h2><p>Habla con los dos contactos en el orden que prefieras.</p><ol>' + destinations + '</ol></section></div><section class="panel exp-journal"><h2>Cuaderno de pistas</h2><div class="exp-notes"></div></section><section class="panel exp-decision" aria-labelledby="exp-decision-title"><h2 id="exp-decision-title">Tu decisión</h2><div class="exp-decision-body"></div><p class="inline-feedback" role="status"></p></section></div>';
  const root = page.querySelector('.expedition');
  const decision = root.querySelector('.exp-decision-body');
  const feedback = root.querySelector('[role="status"]');
  function refresh() {
    for (const button of root.querySelectorAll('[data-contact]')) {
      const visited = record.seen.includes(button.dataset.contact);
      button.classList.toggle('exp-visited', visited);
      const label = button.querySelector('.exp-visit-state');
      if (label) label.textContent = visited ? 'Visitado' : 'Visitar';
    }
    const notes = route.stops.map((stop, i) => record.seen.includes(contactIds[i])
      ? '<blockquote><p lang="en">' + esc(stop.line) + '</p><cite>' + esc(stop.who) + ' · <span lang="en">' + esc(stop.place) + '</span></cite></blockquote>' : '').join('');
    root.querySelector('.exp-notes').innerHTML = notes || '<p>Las pistas aparecerán aquí al visitar cada parada.</p>';
    if (record.complete) {
      const next = routes[index + 1];
      decision.innerHTML = '<div class="exp-seal" tabindex="-1">' + icon('check') + '<strong>Sello de ' + level + ' conseguido</strong></div><p lang="en">' + esc(route.options[route.answer]) + '</p><p>' + esc(route.feedback[route.answer]) + '</p><a class="link" href="' + (next ? '#expedicion/' + next.level : '#atlas') + '">' + (next ? 'Continuar a ' + next.level : 'Volver al atlas') + icon('chevron', 15) + '</a>';
      return;
    }
    const study = studied(level) ? '' : '<p class="exp-study">Para sellar el encargo, supera una lección o la prueba de ' + level + ' con un 75 % de aciertos. <a class="link" href="#academia/' + level + '">Ir a la academia de ' + level + '</a></p>';
    decision.innerHTML = (record.seen.length < 2
      ? '<p>Has recogido ' + record.seen.length + ' de 2 pistas. Lee ambas para tomar una decisión.</p>'
      : '<p lang="en"><strong>' + esc(route.question) + '</strong></p><div class="exp-options">' + route.options.map((line, i) => '<button class="opt" type="button" lang="en" data-answer="' + i + '">' + esc(line) + '</button>').join('') + '</div>') + study;
  }
  root.onclick = event => {
    const visit = event.target.closest('button[data-contact]');
    if (visit) {
      const id = visit.dataset.contact;
      const stop = route.stops[contactIds.indexOf(id)];
      if (!record.seen.includes(id)) { record.seen.push(id); persist(); refresh(); }
      openModal('<div class="npc-tag">' + icon('map') + '<span lang="en">' + esc(stop.place) + '</span></div><h2>' + esc(stop.who) + '</h2><blockquote lang="en">' + esc(stop.line) + '</blockquote><p>Esta pista está en tu cuaderno.</p>');
      return;
    }
    const button = event.target.closest('button[data-answer]');
    if (!button || record.complete || record.seen.length !== 2) return;
    const choice = Number(button.dataset.answer);
    if (choice !== route.answer) { feedback.textContent = route.feedback[choice]; return; }
    if (!studied(level)) { feedback.textContent = route.feedback[choice] + ' Supera una actividad de la academia y vuelve a presentar tu decisión para recibir el sello.'; return; }
    record.complete = true;
    persist();
    feedback.textContent = '';
    refresh();
    root.querySelector('.exp-seal').focus();
  };
  refresh();
}
