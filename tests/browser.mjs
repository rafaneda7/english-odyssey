// English Odyssey disposable QA fixture
const frame = document.querySelector('#game');
const runButton = document.querySelector('#run');
const summary = document.querySelector('#summary');
const results = document.querySelector('#results');
const key = 'englishOdyssey.save.v1';
const traveller = 'Viajera QA';
const rewards = ['Insignia de viajero', 'Dos manzanas rojas', 'Mapa de la aldea', 'Campana de las palabras'];
const units = ['Pre-A1', 'A1', 'A2', 'B1', 'B1+', 'B2'];
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const doc = () => frame.contentDocument;
const win = () => frame.contentWindow;
const query = selector => doc()?.querySelector(selector);
const all = selector => [...doc().querySelectorAll(selector)];
const fixture = () => win().__odysseyFixture;
const state = () => JSON.parse(win().localStorage.getItem(key));
const check = (condition, message) => { if (!condition) throw new Error(message); };
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

async function waitFor(probe, description, milliseconds = 6500) {
  const started = performance.now();
  do {
    const value = probe();
    if (value) return value;
    await pause(40);
  } while (performance.now() - started < milliseconds);
  throw new Error('Tiempo agotado al esperar ' + description);
}
function get(selector) {
  const node = query(selector);
  check(node, 'Falta ' + selector);
  return node;
}
function click(selector) {
  const node = get(selector);
  check(!node.disabled, 'Control desactivado ' + selector);
  node.click();
}
function clickOption(label) {
  const node = all('#modal[open] .choices button').find(button => button.textContent.trim() === label);
  check(node && !node.disabled, 'Opción inaccesible «' + label + '»');
  node.click();
  return node;
}
async function navigate(route, selector) {
  const previous = get('#content').firstElementChild;
  if (win().location.hash === '#' + route) win().dispatchEvent(new (win().Event)('hashchange'));
  else win().location.hash = route;
  await waitFor(() => win().location.hash === '#' + route &&
    get('#content').firstElementChild !== previous && query(selector), 'la ruta ' + route);
}
async function reload(route = 'inicio') {
  const old = doc();
  const url = new URL('./qa-game.html', location.href);
  url.searchParams.set('run', window.__odysseyRun);
  url.hash = route;
  // A changed query forces a full document load even when the previous route differs.
  url.searchParams.set('load', String(++serial));
  frame.src = url.href;
  await waitFor(() => {
    if (!doc() || doc() === old) return false;
    if (win().__odysseyBootError) throw new Error(win().__odysseyBootError);
    return fixture()?.token === window.__odysseyRun && query('#content > *') && query('#profile');
  }, 'un documento nuevo del juego', 15000);
}
function fresh(quest = 0) {
  return {version:1, name:traveller, locale:'us', level:'Pre-A1', completed:{}, attempts:{},
    exam:{}, review:{}, quest, pos:{x:.49, y:.86}, facing:0};
}
async function seed(data, route = 'inicio') {
  // Leave the world first so its pagehide handler cannot overwrite this isolated fixture.
  await navigate('inicio', '.hero');
  win().localStorage.setItem(key, JSON.stringify(data));
  await reload(route);
}
async function questReady(quest) {
  const s = state();
  if (s?.quest !== quest || s.name !== traveller) {
    await seed(fresh(quest), 'aventura');
  } else {
    await navigate('aventura', '#field');
  }
  check(!get('#modal').open, 'La aldea conserva un diálogo anterior');
}
async function travel(place, selector, alternative = false) {
  const path = alternative ? '.location-list' : '#field';
  click(path + ' [data-place="' + place + '"]');
  await waitFor(() => query('#modal[open] ' + selector), 'el diálogo de ' + place, 14000);
}
function progressNumber(label) {
  const card = all('.stat-cards .panel').find(node => node.querySelector('small')?.textContent === label);
  check(card, 'Falta la estadística ' + label);
  return card.querySelector('b').textContent.trim();
}
async function verifyProgress(quest, xp) {
  await navigate('progreso', '.stat-cards');
  check(progressNumber('Experiencia de aventura') === xp + ' XP', 'XP visible incorrecta, se esperaba ' + xp);
  check(progressNumber('Misiones de la aldea') === quest + ' / 4', 'Contador de misiones incorrecto');
  const inventory = all('main aside article:first-child li').map(node => node.textContent);
  check(same(inventory, rewards.slice(0, quest)), 'Inventario inesperado ' + inventory.join(', '));
}
async function acceptReward(quest) {
  const before = state();
  check(before.quest === quest, 'La misión no se guardó');
  check(get('#modal .feedback.good').textContent.includes(rewards[quest - 1] + ' · +25 XP'), 'Recompensa incorrecta');
  click('#world-next');
  await waitFor(() => !get('#modal').open && all('.quest-items .done').length === quest, 'el diario actualizado');
  await reload('aventura');
  const restored = state();
  check(restored.quest === quest && same(restored.pos, before.pos) && restored.facing === before.facing,
    'La recarga cambió misión, posición u orientación');
  const sprite = get('#sprite');
  check(Math.abs(parseFloat(sprite.style.left) / 100 - before.pos.x) < .001 &&
    Math.abs(parseFloat(sprite.style.top) / 100 - before.pos.y) < .001, 'El personaje no reapareció en su posición guardada');
  await verifyProgress(quest, quest * 25);
}
function battle(round, energy) {
  check(get('#modal .battle-status span').textContent.trim() === 'Turno ' + round + ' / 3 · Energía ' + energy + '/2',
    'Turno o energía incorrectos en el duelo');
}
async function lessonAttempt(rightCount) {
  await navigate('leccion/first-hello', '#begin');
  click('#begin');
  const good = ['Good morning!', 'Mira', 'name', 'What is your name?'];
  for (let i = 0; i < good.length; i++) {
    const right = i < rightCount;
    check(get('.exercise .line-info b').textContent.trim() === (i + 1) + ' / 4', 'Orden incorrecto en la lección');
    const written = query('#written');
    if (written) written.value = right ? good[i] : 'respuesta de prueba';
    else {
      const radio = all('#answer input[type=radio]').find(node => (node.value === good[i]) === right);
      check(radio, 'Falta una respuesta para el ejercicio ' + (i + 1));
      radio.click();
    }
    get('#answer').requestSubmit();
    check(query(right ? '#feedback .good' : '#feedback .retry'), 'Corrección incorrecta en la actividad ' + (i + 1));
    click('#advance');
  }
  check(get('.results p').textContent.includes(rightCount + ' de 4') &&
    get('.results h1').textContent === (rightCount >= 3 ? 'Desafío superado' : 'Sigue practicando'),
    'Resultado incorrecto para ' + rightCount + '/4');
}
async function playSpeed(slow) {
  const selector = '#modal[open] [data-slow="' + slow + '"]';
  const media = fixture().media;
  const previous = media.length;
  click(selector);
  const record = await waitFor(() => media[previous], 'el archivo local de audio', 10000);
  await waitFor(() => {
    if (record.error) throw new Error('El navegador rechazó el audio: ' + record.error);
    return record.played && record.element.currentTime > .035;
  }, 'el evento playing y el avance del audio', 10000);
  check(record.element.playbackRate === (slow ? .75 : 1), 'Velocidad de audio inesperada');
  const source = new URL(record.element.currentSrc || record.element.src);
  check(source.origin === location.origin && source.pathname.includes('/audio/'), 'Fuente de audio inesperada');
  return source.href;
}
async function importFile(contents) {
  const w = win();
  const transfer = new w.DataTransfer();
  transfer.items.add(new w.File([contents], 'odyssey-prueba.json', {type:'application/json'}));
  const field = await waitFor(() => query('#import-file'), 'el importador tras cargar la biblioteca');
  field.files = transfer.files;
  field.dispatchEvent(new w.Event('change', {bubbles:true}));
}
async function resize(width, height) {
  frame.style.width = width + 'px';
  frame.style.height = height + 'px';
  await waitFor(() => win().innerWidth === width && win().innerHeight === height, 'la ventana ' + width + ' × ' + height);
  await new Promise(resolve => win().requestAnimationFrame(() => win().requestAnimationFrame(resolve)));
}
function fits() {
  const root = doc().documentElement;
  check(root.scrollWidth <= root.clientWidth + 1, 'Desbordamiento horizontal ' + root.scrollWidth + ' / ' + root.clientWidth);
}
function visible(selector) {
  const b = get(selector).getBoundingClientRect();
  check(b.width > 0 && b.height > 0 && b.left >= -1 && b.right <= win().innerWidth + 1, 'Control fuera de pantalla ' + selector);
  return b;
}

let serial = 0;
let ready = false;
let runs = 0;
let report = [];
function newScope() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  window.__odysseyRun = [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('');
  window.__odysseyKeys = new Set();
  window.__odysseyErrors = [];
}
function clearScope() {
  for (const fullKey of window.__odysseyKeys || []) localStorage.removeItem(fullKey);
  window.__odysseyKeys?.clear();
}
window.addEventListener('pagehide', clearScope);
async function test(name, execute) {
  const row = results.appendChild(document.createElement('li'));
  row.textContent = name + '…';
  let error;
  try { await execute(); } catch (reason) { error = String(reason?.message || reason); }
  const status = error ? 'FALLO' : 'OK';
  row.dataset.result = status;
  row.textContent = status + ' · ' + name + (error ? ' · ' + error : '');
  report.push({name, status, ...(error ? {error} : {})});
  summary.textContent = report.length + ' pruebas terminadas…';
}

async function run() {
  if (!ready || runButton.disabled) return;
  runButton.disabled = true;
  results.replaceChildren();
  report = [];
  window.__odysseyReport = report;
  summary.dataset.done = 'false';
  summary.textContent = 'Ejecutando pruebas…';
  try {
    if (runs++ > 0) {
      await navigate('inicio', '.hero');
      const oldKeys = window.__odysseyKeys;
      newScope();
      await reload();
      for (const oldKey of oldKeys) localStorage.removeItem(oldKey);
    }
    await test('Rutas de inicio, academia, atlas, diccionario, progreso, repaso y talleres', async () => {
      for (const [route, selector] of [
        ['inicio','.hero'], ['academia','.lesson-list'], ['atlas','.region-cards'], ['diccionario','#search'],
        ['progreso','#export'], ['repaso','.results'], ['escucha','#answer'], ['taller/gramatica/Pre-A1','#answer'],
        ['taller/escritura/Pre-A1','#reading-form'], ['taller/arena/Pre-A1','#answer'], ['taller/oral/Pre-A1','#record']
      ]) await navigate(route, selector);
      for (const unit of units) {
        await navigate('academia/' + unit, '.lesson-list');
        check(get('.level-tabs [aria-current]').textContent === unit, 'Unidad incorrecta ' + unit);
        await navigate('prueba/' + unit, '#answer');
        check(get('.line-info b').textContent.trim() === '1 / 4', 'La prueba de ' + unit + ' no ofrece cuatro preguntas');
      }
    });
    await test('Rutas de la academia temática y herramientas nuevas', async () => {
      for (const [route, selector] of [
        ['academia/path','.thematic-academy'], ['fundamentos','.lab-grid'], ['gramatica','.lab-grid'],
        ['tiempos','.lab-grid'], ['tiempo/past-simple','#tense-practice'], ['pilares','#pillar-results'],
        ['conjugador','#conj-output'], ['tense-labs','.thematic-academy'], ['tense-labs/machine/past-simple','#tense-lab-start'], ['tense-labs/selector','#tense-lab-start'], ['tense-labs/mistakes','#tense-lab-start'], ['irregulares','#verb-results'], ['irregulares/repaso','#verb-answer'],
        ['expansion/vocabulario','#batch-search'], ['expansion','.lesson-list']
      ]) await navigate(route,selector);
    });
    await test('Tense Identifier: respuesta, resultado y persistencia', async () => {
      await navigate('tense-labs/identifier/present-simple','#tense-lab-start');
      const before=state()?.quest??0;
      click('#tense-lab-start');
      const option=all('#answer input[type=radio]').find(el=>el.value==='Present Simple');
      check(option,'Falta la opción de Present Simple');option.checked=true;
      get('#answer').requestSubmit();
      check(get('#feedback .good'),'La respuesta correcta fue rechazada');
      click('#advance');
      await waitFor(()=>query('.results'),'resultado del laboratorio');
      check(state()?.learning?.tenseLabs?.['identifier:present-simple']?.last===100,'Resultado no guardado');
      check(state()?.quest===before,'La práctica alteró las misiones');
      await reload('tense-labs/identifier/present-simple');
      check(get('.thematic-academy').textContent.includes('Última: 100 %'),'Resultado no recuperado');
    });
    await test('Perfil nuevo, presentación ante Lina, primera recompensa y recarga', async () => {
      await navigate('aventura', '#field');
      await waitFor(() => query('#modal[open] #profile-form'), 'el perfil nuevo');
      get('#nick').value = traveller;
      get('#profile-form').requestSubmit();
      await waitFor(() => !get('#modal').open && state()?.name === traveller, 'el perfil guardado');
      await travel('lina', '#intro');
      get('#sayname').value = 'My name is Unrelated.';
      get('#intro').requestSubmit();
      check(get('#intro .inline-feedback').textContent.includes(traveller) && state().quest === 0, 'Se aceptó el nombre equivocado');
      get('#sayname').value = 'My name is ' + traveller + '.';
      get('#intro').requestSubmit();
      await acceptReward(1);
    });
    await test('Mercado, pedido equivocado y correcto, manzanas y recarga', async () => {
      await questReady(1);
      await travel('market', '.choices', true);
      const wrong = clickOption('Two green apples, please.');
      check(wrong.disabled && /verde/i.test(get('.choices .inline-feedback').textContent) && state().quest === 1,
        'El pedido equivocado carece de corrección o avanzó la misión');
      clickOption('Two red apples, please.');
      await acceptReward(2);
    });
    await test('Pozo, audio local normal y lento con reproducción efectiva', async () => {
      await questReady(2);
      await travel('well', '.choices');
      const normal = await playSpeed(false);
      const slow = await playSpeed(true);
      check(normal === slow, 'Las velocidades reproducen archivos diferentes');
    });
    await test('Pozo, dirección equivocada, corrección, mapa y recarga', async () => {
      await questReady(2);
      await travel('well', '.choices', true);
      click('#modal .hint summary');
      check(get('#modal .hint').open && get('#modal .hint').textContent.includes('Go north to the well.'), 'Transcripción incorrecta');
      const wrong = clickOption('Ve al sur, al mercado.');
      check(wrong.disabled && /sur/i.test(get('.choices .inline-feedback').textContent) && state().quest === 2,
        'La dirección equivocada carece de corrección o avanzó la misión');
      clickOption('Ve al norte, al pozo.');
      await acceptReward(3);
    });
    await test('Campana, pista única, derrota, reintento, tres rondas y recompensa única', async () => {
      await questReady(3);
      await travel('bell', '#echo-hint');
      battle(1,2);
      click('#echo-hint');
      check(get('#echo-hint').disabled && get('#echo-text').textContent.length > 10, 'La pista no se consumió');
      clickOption('My name is Lina.');
      battle(2,2);
      check(get('#echo-hint').disabled, 'La pista se renovó antes de terminar el duelo');
      clickOption('Tres manzanas verdes');
      battle(2,1);
      clickOption('Dos mapas');
      check(query('#retry-duel') && state().quest === 3, 'La derrota no ofreció reintento o entregó una recompensa');
      click('#retry-duel');
      battle(1,2);
      check(!get('#echo-hint').disabled, 'El nuevo duelo no recuperó la pista');
      clickOption('My name is Lina.');
      battle(2,2);
      clickOption('Dos manzanas rojas');
      battle(3,2);
      clickOption('Thank you!');
      await acceptReward(4);
      await navigate('aventura', '#field');
      await travel('bell', 'blockquote', true);
      check(!query('#world-next') && !query('#echo-hint') && state().quest === 4, 'La segunda visita reabrió la recompensa');
      click('#modal [data-dismiss]');
      await reload('aventura');
      await verifyProgress(4,100);
    });
    await test('Lección con 2/4, estadísticas y tarjetas sin aprobar', async () => {
      await seed(fresh(4));
      await lessonAttempt(2);
      const s = state();
      check(!Object.hasOwn(s.completed, 'first-hello') && s.attempts['first-hello']?.right === 2 &&
        s.attempts['first-hello']?.total === 4, 'Registro incorrecto del 2/4');
      check(['first-hello@0','first-hello@1','first-hello@2'].every(id => s.review[id]?.due === 0), 'Faltan tarjetas de repaso');
      await verifyProgress(4,100);
      check(progressNumber('Aciertos en prácticas terminadas') === '50 %', 'La precisión debería ser 50 %');
    });
    await test('Lección con 3/4, umbral, experiencia y acumulación de intentos', async () => {
      if (state()?.attempts['first-hello']?.total !== 4 || state().completed['first-hello']) {
        await seed(fresh(4));
        await lessonAttempt(2);
      }
      await lessonAttempt(3);
      const s = state();
      check(s.completed['first-hello'] === 75 && s.attempts['first-hello'].right === 5 &&
        s.attempts['first-hello'].total === 8, 'Registro incorrecto del 3/4');
      await reload('progreso');
      await verifyProgress(4,150);
      check(progressNumber('Aciertos en prácticas terminadas') === '63 %', 'La precisión acumulada debería ser 63 %');
    });
    await test('Prueba de unidad completa y XP', async () => {
      const {assessments} = await import(new URL('./curriculum.js', frame.src).href);
      const tasks = assessments['Pre-A1'];
      check(tasks.length === 4, 'Pre-A1 debe tener cuatro preguntas de evaluación');
      const initial = state();
      await navigate('prueba/Pre-A1', '#answer');
      for (const task of tasks) {
        check(get('.exercise h2').textContent === task.prompt && !query('.hint'), 'Pregunta o pistas inesperadas en la prueba');
        const written = query('#written');
        if (written) written.value = task.answers[0];
        else {
          const radio = all('#answer input[type=radio]').find(node => task.answers.includes(node.value));
          check(radio, 'Falta la opción prevista en la prueba de unidad');
          radio.click();
        }
        get('#answer').requestSubmit();
        check(query('#feedback .good'), 'Corrección inesperada en la prueba de unidad');
        click('#advance');
      }
      check(get('.results p').textContent.includes('4 de 4') && state().exam['Pre-A1'] === 100, 'La prueba no guardó el 100 %');
      const expected = initial.quest * 25 + Object.keys(initial.completed).length * 50 +
        Object.values(state().exam).filter(score => score >= 75).length * 40;
      await verifyProgress(initial.quest, expected);
    });
    await test('Exportación JSON e importación confirmada en otro perfil de prueba', async () => {
      await navigate('progreso', '#export');
      const expected = state() || fresh();
      click('#export');
      const download = await waitFor(() => fixture().downloads.at(-1), 'la descarga exportada');
      const contents = await download.contents;
      check(download.name.endsWith('.json') && same(JSON.parse(contents), expected), 'El archivo no reproduce la partida');
      await seed({...fresh(), name:'Perfil QA de destino', locale:'gb'}, 'progreso');
      await importFile('{');
      await waitFor(() => /no se pudo|JSON v[áa]lida/i.test(query('#import-note')?.textContent || ''), 'el aviso de JSON inválido');
      check(state().name === 'Perfil QA de destino', 'El JSON inválido cambió la partida');
      await importFile(contents);
      await waitFor(() => query('#modal[open] #confirm-load'), 'la confirmación de importación');
      check(state().name === 'Perfil QA de destino', 'La partida cambió antes de confirmar');
      click('#confirm-load');
      await waitFor(() => same(state(), expected), 'la restauración de todos los campos');
      await reload('progreso');
      check(same(state(), expected), 'Los datos importados no sobrevivieron la recarga');
    });
    await test('Micrófono denegado y salida del taller oral', async () => {
      await navigate('taller/oral/Pre-A1', '#record');
      if (!get('#record').disabled) click('#record');
      await waitFor(() => /no (está disponible|ofrece grabación)/i.test(query('#record-result')?.textContent || ''),
        'la alternativa al micrófono');
      click('#other-phrase');
      check(get('blockquote').textContent.trim(), 'El taller no permite continuar sin micrófono');
    });
    for (const [width, height] of [[1280,800],[768,1024],[320,640],[390,844],[430,932],[640,320],[844,390],[932,430]]) {
      await test('Navegación, destinos y diálogo a ' + width + ' × ' + height, async () => {
        await resize(width, height);
        await navigate('inicio', '.hero');
        fits();
        if (width <= 690) {
          visible('#hamb');
          click('#hamb');
          check(get('#hamb').getAttribute('aria-expanded') === 'true', 'El menú móvil no se abre');
          const nav = visible('#mast nav a[href="#aventura"]');
          check(nav.height >= 24, 'Área táctil del enlace demasiado pequeña');
          click('#mast nav a[href="#aventura"]');
          await waitFor(() => query('#field'), 'la aldea desde el menú');
          check(get('#hamb').getAttribute('aria-expanded') === 'false', 'El menú móvil no se cierra al navegar');
        } else {
          visible('#mast nav a[href="#aventura"]');
          await navigate('aventura', '#field');
        }
        fits();
        for (const place of ['lina','market','well','bell']) {
          visible('#field [data-place="' + place + '"]');
          const target = visible('.location-list [data-place="' + place + '"]');
          check(target.width >= 24 && target.height >= 24, 'Área táctil del destino demasiado pequeña');
        }
        click('#profile');
        const dialog = visible('#modal[open]');
        check(dialog.top >= -1 && dialog.bottom <= height + 1 && get('#modal').scrollWidth <= get('#modal').clientWidth + 1,
          'El diálogo se sale de la ventana');
        visible('#modal [data-dismiss]');
        click('#modal [data-dismiss]');
        check(!get('#modal').open, 'El diálogo no se cierra');
        for (const [route, selector] of [['academia','.lesson-list'],['atlas','.region-cards'],['diccionario','#search'],['progreso','#export']]) {
          await navigate(route, selector);
          fits();
        }
      });
    }
    await test('Errores de ejecución y recursos del juego', async () => {
      check(window.__odysseyErrors.length === 0, window.__odysseyErrors.slice(0, 5).join(' / '));
    });
  } catch (error) {
    await test('Preparación del recorrido', () => { throw error; });
  } finally {
    const failures = report.filter(row => row.status !== 'OK').length;
    summary.textContent = 'Finalizado · ' + (report.length - failures) + ' correctas · ' + failures + ' fallos · ' + report.length + ' pruebas.';
    summary.dataset.done = 'true';
    document.body.dataset.result = failures ? 'FALLO' : 'OK';
    runButton.disabled = false;
  }
}
runButton.addEventListener('click', run);
newScope();
try {
  await reload();
  ready = true;
  runButton.disabled = false;
  summary.textContent = 'Juego de prueba listo.';
} catch (error) {
  summary.textContent = 'FALLO · ' + error.message;
  summary.dataset.done = 'true';
  document.body.dataset.result = 'FALLO';
}
