import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { lessons } from '../dist/curriculum.js';

const primary = 'englishOdyssey.save.v1';
const journal = primary + '.backups';
const first = lessons.find(lesson => lesson.id === 'first-hello');
const levels = ['A1', 'A2', 'B1', 'B1+', 'B2'];
const day = 86_400_000;

// Each case gets a new Node process. Only this in-memory object owns its storage.
async function boot(seed = {}, failWrite = null) {
  const entries = new Map(Object.entries(seed));
  const storage = {
    failWrite,
    writes: [],
    getItem(key) { return entries.get(key) ?? null; },
    setItem(key, value) {
      if (key === this.failWrite) throw Error('Simulated storage write failure');
      entries.set(key, String(value));
      this.writes.push(key);
    }
  };
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage });
  return { storage, store: await import('../dist/store.js') };
}

// Evaluate the storage module as another page opening this same storage area.
function reopen(instance) {
  const url = new URL('../dist/store.js', import.meta.url);
  url.searchParams.set('test-window', instance);
  return import(url.href);
}

const read = storage => JSON.parse(storage.getItem(primary));
const source = obj => JSON.stringify(obj, null, 2) + '\n';
const foreignIds = {
  completed: 'other-lesson', attempts: 'other-lesson', exam: 'other-region',
  review: 'other-lesson@2', skills: 'other-skill', challenges: 'other-lesson@3'
};

function oldProfile() {
  return {
    version: 1, name: 'Perfil de prueba', locale: 'gb', level: 'A2', quest: 3,
    pos: { x: .625, y: .3 }, facing: 2,
    completed: { 'first-hello': 75, 'colours-and-numbers': 50, 'other-lesson': 100 },
    attempts: { 'first-hello': { right: 3, total: 4 }, 'other-lesson': { right: 9, total: 12 } },
    exam: { B1: 100, A2: 74, 'other-region': 100 },
    review: { 'first-hello@0': { box: 1, due: 0 }, 'other-lesson@2': { box: 4, due: 12345 } },
    skills: { listen: { right: 5, total: 8 }, 'other-skill': { right: 2, total: 3 } },
    challenges: { 'first-hello@1': 2, 'other-lesson@3': 5 },
    learning: { challenges: { 'first-hello@1': 2 }, otherSection: { chapter: 7 } },
    expeditions: { A1: { seen: ['first'], complete: false }, otherRegion: { tokens: ['abc'] } },
    otherEdition: { notes: ['Preservar', 17] },
    duel: { turn: 1, energy: 1, hintUsed: true, hintTurn: 0, wrong: [2] }
  };
}

function checkOldFields(store, original) {
  const result = store.exportSave();
  for (const [collection, id] of Object.entries(foreignIds)) {
    assert.deepEqual(result[collection][id], original[collection][id], collection);
    assert.equal(Object.hasOwn(store.state[collection], id), false, collection);
  }
  for (const key of ['otherEdition', 'expeditions', 'learning', 'duel', 'locale', 'level', 'pos', 'facing']) {
    assert.deepEqual(result[key], original[key], key);
  }
  assert.equal(store.xp(), 165); // 1 passed lesson, 3 village missions, 1 passed regional exam.
  assert.deepEqual(store.dueCards().map(card => card.key), ['first-hello@0']);
}

async function legacyRoundTrip() {
  const profile = oldProfile();
  const raw = source(profile);
  const { storage, store } = await boot({ [primary]: raw, 'another-game': 'unchanged' });
  assert.equal(storage.getItem(primary), raw);
  checkOldFields(store, profile);
  store.state.name = 'Perfil editado';
  assert.equal(store.save(), true);
  const serialized = storage.getItem(primary);
  assert.deepEqual(read(storage), store.exportSave());
  assert.deepEqual(storage.writes.slice(0, 2), [journal, primary]);
  const resumed = await reopen('resumed');
  checkOldFields(resumed, profile);
  assert.equal(resumed.state.name, 'Perfil editado');
  assert.equal(resumed.backupCopies().filter(copy => copy.raw === raw).length, 1);
  assert.equal(storage.getItem('another-game'), 'unchanged');

  const exported = source(resumed.exportSave());
  const other = { version: 1, name: 'Otro perfil', quest: 0 };
  resumed.importSave(other, source(other));
  const secondProfile = storage.getItem(primary);
  assert.equal(resumed.xp(), 0);
  assert.equal(Object.hasOwn(resumed.exportSave(), 'otherEdition'), false);
  assert.deepEqual(resumed.exportSave().expeditions, {});
  resumed.importSave(JSON.parse(exported), exported);
  assert.deepEqual(resumed.exportSave(), JSON.parse(exported));
  checkOldFields(resumed, profile);
  const archive = resumed.backupCopies().map(copy => copy.raw);
  for (const bytes of [raw, serialized, secondProfile, exported]) {
    assert.equal(archive.filter(item => item === bytes).length, 1, 'Expected exactly one copy of each original');
  }
  const detached = resumed.exportSave();
  detached.otherEdition.notes.length = 0;
  assert.deepEqual(resumed.exportSave().otherEdition, profile.otherEdition);
}

async function incompatibleSave(initial) {
  const { storage, store } = await boot({ [primary]: initial });
  assert.ok(store.saveIssue());
  store.state.name = 'Cambios en memoria';
  assert.equal(store.save(), false);
  assert.equal(storage.getItem(primary), initial);
  assert.equal(store.backupCopies().filter(copy => copy.raw === initial).length, 1);
  const before = store.exportSave();
  for (const bad of [source({ version: 2 }), '{', source({ version: 1, review: [] })]) {
    assert.throws(() => store.importSave(undefined, bad));
    assert.deepEqual(store.exportSave(), before);
    assert.equal(storage.getItem(primary), initial);
  }
  const replacement = source({ version: 1, name: 'Recuperada' });
  store.importSave(JSON.parse(replacement), replacement);
  assert.equal(read(storage).name, 'Recuperada');
  const archived = JSON.parse(storage.getItem(journal)).map(copy => copy.raw);
  assert.ok(archived.includes(initial));
  assert.ok(archived.includes(replacement));
  assert.equal((await reopen('after-import')).state.name, 'Recuperada');
}

async function writeFailures() {
  const original = source({ version: 1, name: 'Partida inicial' });
  const { store, storage } = await boot({ [primary]: original }, journal);
  store.state.name = 'Progreso nuevo';
  assert.equal(store.save(), false);
  assert.equal(storage.getItem(primary), original);
  assert.equal(store.exportSave().name, 'Progreso nuevo');
  assert.ok(store.backupCopies().some(copy => copy.raw === original));
  const incoming = source(oldProfile());
  const before = store.state;
  assert.throws(() => store.importSave(JSON.parse(incoming), incoming));
  assert.equal(store.state, before);
  assert.equal(storage.getItem(primary), original);
  storage.failWrite = null;
  assert.equal(store.save(), true);
  assert.equal(store.saveIssue(), '');
  const saved = storage.getItem(primary);
  assert.equal(JSON.parse(saved).name, 'Progreso nuevo');
  storage.failWrite = primary;
  assert.throws(() => store.importSave(JSON.parse(incoming), incoming));
  assert.equal(store.state, before);
  assert.equal(storage.getItem(primary), saved);
  store.state.name = 'Cambio pendiente';
  assert.equal(store.save(), false);
  assert.equal(store.exportSave().name, 'Cambio pendiente');
  assert.equal(storage.getItem(primary), saved);
  storage.failWrite = null;
  assert.equal(store.save(), true);
  store.importSave(JSON.parse(incoming), incoming);
  checkOldFields(store, oldProfile());
  for (const bytes of [original, saved, incoming]) {
    assert.equal(store.backupCopies().filter(copy => copy.raw === bytes).length, 1);
  }
}

async function damagedJournal() {
  const original = source({ version: 1, name: 'Conservar' });
  const corrupt = '{"copias":';
  const { store, storage } = await boot({ [primary]: original, [journal]: corrupt });
  store.state.name = 'Cambio';
  assert.equal(store.save(), false);
  assert.throws(() => store.importSave({ version: 1, name: 'Otra' }));
  assert.equal(storage.getItem(journal), corrupt);
  assert.equal(storage.getItem(primary), original);
  assert.equal(store.exportSave().name, 'Cambio');
}

async function staleTab() {
  const { store: earlier, storage } = await boot({ 'another-game': 'keep', 'englishOdyssey.save.v2': 'keep too' });
  earlier.state.name = 'Primera';
  assert.equal(earlier.save(), true);
  const later = await reopen('another-tab');
  later.state.name = 'Última';
  assert.equal(later.save(), true);
  const latest = storage.getItem(primary);
  earlier.state.name = 'Cambios sin guardar';
  assert.equal(earlier.save(), false);
  assert.ok(earlier.saveIssue());
  assert.equal(earlier.exportSave().name, 'Cambios sin guardar');
  assert.equal(storage.getItem(primary), latest);
  assert.equal((await reopen('fresh-tab')).state.name, 'Última');
  assert.equal(storage.getItem('another-game'), 'keep');
  assert.equal(storage.getItem('englishOdyssey.save.v2'), 'keep too');
}

async function lessonAndReview() {
  const { store, storage } = await boot();
  let now = Date.UTC(2026, 0, 1);
  Date.now = () => now;
  const keys = ['first-hello@0', 'first-hello@1', 'first-hello@2'];
  assert.equal(store.finishLesson(first, 2), 50);
  assert.equal(store.xp(), 0);
  assert.equal(Object.hasOwn(store.state.completed, first.id), false);
  assert.deepEqual(store.state.attempts[first.id], { right: 2, total: 4 });
  assert.deepEqual(store.dueCards().map(card => card.key), keys);
  assert.equal(store.finishLesson(first, 3), 75);
  assert.deepEqual(store.state.attempts[first.id], { right: 5, total: 8 });
  assert.equal(read(storage).completed[first.id], 75);
  assert.equal(store.xp(), 50);
  store.finishLesson(first, 4);
  store.finishLesson(first, 2);
  assert.equal(store.xp(), 50);
  assert.equal(store.state.completed[first.id], 100);
  assert.equal(store.dueCards().length, 3);

  for (const [index, days] of [1, 3, 7, 14, 30, 60, 60].entries()) {
    store.markCard(keys[0], true);
    assert.deepEqual(read(storage).review[keys[0]], { box: Math.min(6, index + 1), due: now + days * day });
    now += days * day - 1;
    assert.deepEqual(store.dueCards().map(card => card.key), keys.slice(1));
    now++;
    assert.deepEqual(store.dueCards().map(card => card.key), keys);
  }
  store.markCard(keys[0], false);
  assert.deepEqual(store.state.review[keys[0]], { box: 0, due: now + 600_000 });
  store.finishLesson(first, 3);
  assert.deepEqual(store.dueCards().map(card => card.key), keys.slice(1));
  store.markCard('unknown-card@0', true);
  assert.equal(Object.hasOwn(store.exportSave().review, 'unknown-card@0'), false);
  const resumed = await reopen('review');
  assert.equal(resumed.xp(), 50);
  assert.deepEqual(resumed.dueCards().map(card => card.key), keys.slice(1));
  now += 600_000;
  assert.deepEqual(resumed.dueCards().map(card => card.key), keys);
  resumed.state.quest = 4;
  resumed.state.exam['Pre-A1'] = 74;
  assert.equal(resumed.xp(), 150);
  resumed.state.exam['Pre-A1'] = 75;
  assert.equal(resumed.xp(), 190);
}

// Small DOM double for the atlas and its shared dialog. Clicks can only target
// controls emitted by the real renderer, and go through its delegated handler.
function atlasView() {
  const decision = { innerHTML: '' };
  const notes = { innerHTML: '' };
  const feedback = { textContent: '' };
  const seal = { focus() { this.focused = true; } };
  const dismiss = {};
  const dialog = {
    showModal() { this.open = true; }, close() { this.open = false; },
    setAttribute() {}, removeAttribute() {},
    querySelector(selector) {
      if (selector === 'h2,h3' && this.innerHTML.includes('<h2>')) return {};
      if (selector === '[data-dismiss]' && this.innerHTML.includes('data-dismiss')) return dismiss;
      return null;
    }
  };
  function buttons(html) {
    return [...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)].flatMap(([, attrs, body]) => {
      const data = attrs.match(/\bdata-(contact|answer)="([^"]+)"/);
      if (!data) return [];
      const label = body.includes('exp-visit-state') ? {} : null;
      return [{
        dataset: { [data[1]]: data[2] },
        classList: { toggle() {} },
        querySelector: sel => sel === '.exp-visit-state' ? label : null,
        closest(sel) { return sel === 'button[data-' + data[1] + ']' ? this : null; }
      }];
    });
  }
  const root = {
    querySelector(selector) {
      const parts = { '.exp-decision-body': decision, '.exp-notes': notes, '[role="status"]': feedback };
      if (selector === '.exp-seal') return decision.innerHTML.includes('exp-seal') ? seal : null;
      return parts[selector] ?? null;
    },
    querySelectorAll(selector) {
      assert.equal(selector, '[data-contact]');
      return buttons(page.innerHTML);
    }
  };
  const page = {
    innerHTML: '',
    querySelector(selector) {
      assert.equal(selector, '.expedition');
      return this.innerHTML.includes('page-wrap expedition') ? root : null;
    }
  };
  globalThis.document = { querySelector: sel => ({ main: page, '#modal': dialog })[sel] ?? null };
  function click(kind, value, occurrence = 0) {
    const markup = kind === 'contact' ? page.innerHTML : decision.innerHTML;
    const target = buttons(markup).filter(item => item.dataset[kind] === String(value))[occurrence];
    assert.ok(target, 'Missing rendered ' + kind + ' button ' + value);
    root.onclick({ target });
  }
  return { page, decision, notes, feedback, dialog, dismiss, seal, click };
}

async function atlasCampaign() {
  const { store, storage } = await boot();
  const { expedition, expeditionLink } = await import('../dist/expeditions.js');
  const view = atlasView();
  store.state.quest = 3;
  for (const level of levels) {
    expedition(level);
    assert.match(view.page.innerHTML, /href="#aventura"/);
    assert.doesNotMatch(view.page.innerHTML, /data-contact=/);
  }
  store.state.quest = 4;
  const answers = [1, 2, 0, 2, 1];
  for (const [index, level] of levels.entries()) {
    const next = levels[index + 1];
    if (next) {
      expedition(next);
      assert.ok(view.page.innerHTML.includes('href="#expedicion/' + level + '"'));
      assert.doesNotMatch(view.page.innerHTML, /data-contact=/);
    }
    expedition(level);
    assert.ok(expeditionLink(level).includes('href="#expedicion/' + level + '"'));
    assert.equal((view.page.innerHTML.match(/data-contact=/g) ?? []).length, 4);
    assert.doesNotMatch(view.decision.innerHTML, /data-answer=/);
    view.click('contact', 'second', 1); // The list and the map use the same persistent clue.
    assert.equal(view.dialog.open, true);
    assert.match(view.dialog.innerHTML, /<blockquote lang="en">/);
    view.dismiss.onclick();
    assert.equal(view.dialog.open, false);
    view.click('contact', 'second');
    view.dismiss.onclick();
    assert.deepEqual(read(storage).expeditions[level].seen, ['second']);
    expedition(level);
    assert.equal((view.notes.innerHTML.match(/<blockquote>/g) ?? []).length, 1);
    assert.doesNotMatch(view.decision.innerHTML, /data-answer=/);
    view.click('contact', 'first');
    view.dismiss.onclick();
    assert.equal((view.notes.innerHTML.match(/<blockquote>/g) ?? []).length, 2);
    assert.equal((view.decision.innerHTML.match(/data-answer=/g) ?? []).length, 3);

    const sameLevel = lessons.find(lesson => lesson.level === level);
    store.finishLesson(sameLevel, 2);
    store.state.exam[level] = 74;
    view.click('answer', answers[index]);
    assert.ok(view.feedback.textContent);
    assert.equal(store.state.expeditions[level].complete, false);
    if (index % 2 === 0) store.finishLesson(sameLevel, 3);
    else { store.state.exam[level] = 75; store.save(); }
    view.click('answer', (answers[index] + 1) % 3);
    assert.ok(view.feedback.textContent);
    assert.equal(read(storage).expeditions[level].complete, false);
    const xpBeforeSeal = store.xp();
    view.seal.focused = false;
    view.click('answer', answers[index]);
    assert.equal(view.seal.focused, true);
    assert.deepEqual(read(storage).expeditions[level], { seen: ['second', 'first'], complete: true });
    assert.equal(store.xp(), xpBeforeSeal);
    expedition(level);
    assert.ok(view.decision.innerHTML.includes('Sello de ' + level));
    assert.ok(view.decision.innerHTML.includes('href="' + (next ? '#expedicion/' + next : '#atlas') + '"'));
    assert.doesNotMatch(view.decision.innerHTML, /data-answer=/);
  }
  const full = store.exportSave();
  const resumed = await reopen('all-seals');
  assert.deepEqual(resumed.exportSave(), full);
  resumed.importSave({ version: 1, name: 'Vacía' });
  assert.deepEqual(resumed.exportSave().expeditions, {});
  resumed.importSave(full);
  assert.deepEqual(resumed.exportSave().expeditions, full.expeditions);
}

async function incompleteAtlasRecord() {
  const { store, storage } = await boot();
  const { expedition } = await import('../dist/expeditions.js');
  const view = atlasView();
  store.state.name = 'Anterior';
  store.save();
  const previous = storage.getItem(primary);
  // An accepted save should always open its atlas. Rejecting invalid input before
  // replacing the current save is also a valid recovery policy.
  const incomplete = { version: 1, quest: 4, expeditions: { A1: { complete: false } } };
  try { store.importSave(incomplete); }
  catch {
    assert.equal(storage.getItem(primary), previous);
    assert.equal(store.state.name, 'Anterior');
    return;
  }
  expedition('A1');
  assert.doesNotMatch(view.decision.innerHTML, /data-answer=/);
  view.click('contact', 'first');
  assert.deepEqual(read(storage).expeditions.A1.seen, ['first']);
}

async function expansionRoundTrip() {
  const profile=oldProfile();
  const {storage,store}=await boot({[primary]:source(profile)});
  const expansion={tasks:{'eo-pre-a1-u01-l02-a01':{attempts:1,correct:1,last:true,mode:'auto',at:10}},sessions:{'eo-pre-a1-u01-l02-check':{autoCorrect:4,autoTotal:4,manualMet:1,manualTotal:1,passed:true,lastPassed:true,runs:1,at:20}},words:{'eo-pre-a1-u01-l02-v01':{box:2,due:123456}}};
  store.state.learning.curriculumBatch01=expansion;
  store.save();
  const saved=store.exportSave();
  assert.deepEqual(saved.learning.curriculumBatch01,expansion);
  const resumed=await reopen('expansion');
  checkOldFields(resumed,{...profile,learning:{...profile.learning,curriculumBatch01:expansion}});
  assert.deepEqual(resumed.exportSave(),saved);
  resumed.importSave({version:1,name:'New profile'});
  assert.equal(resumed.exportSave().learning.curriculumBatch01,undefined);
  resumed.importSave(saved);
  assert.deepEqual(resumed.exportSave(),saved);
}
const cases = [
  ['expansion', 'Progreso del lote 01 y partida v1: guardar, reabrir, exportar e importar', expansionRoundTrip],
  ['legacy', 'Partida v1, IDs desconocidos, copias, exportación e importación aisladas', legacyRoundTrip],
  ['future', 'Versión futura protegida hasta confirmar una importación', () => incompatibleSave('{\n "version": 2, "future": true\n}\n')],
  ['broken', 'JSON local truncado recuperable byte a byte', () => incompatibleSave('{"version":1,"name":')],
  ['writes', 'Fallos de escritura al guardar, archivar e importar, y reintentos', writeFailures],
  ['journal', 'Un diario de copias ilegible conserva ambos originales', damagedJournal],
  ['tabs', 'Dos pestañas y claves de almacenamiento ajenas', staleTab],
  ['review', 'Umbral 2/4 y 3/4, XP, repeticiones e intervalos de repaso', lessonAndReview],
  ['atlas', 'Cinco sellos, diez contactos, orden, requisitos académicos y persistencia', atlasCampaign],
  ['incomplete', 'Una partida aceptada con un encargo parcial permite volver al atlas', incompleteAtlasRecord]
];

const selected = process.argv[2];
if (selected) {
  const entry = cases.find(([id]) => id === selected);
  assert.ok(entry, 'Caso desconocido: ' + selected);
  await entry[2]();
} else {
  for (const [id, label] of cases) {
    test(label, () => {
      const child = spawnSync(process.execPath, [fileURLToPath(import.meta.url), id], { encoding: 'utf8' });
      if (child.error) throw child.error;
      assert.equal(child.status, 0, child.stderr || child.stdout || 'Child process exited on ' + child.signal);
    });
  }
}
