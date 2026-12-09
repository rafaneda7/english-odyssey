import {hasIncompatibleEvidence,hasIncompatibleSessions,hasEvidenceToCheck,hasCanonicalIncompatibleEvidence,legacyActivityId,irregularMapStatus} from './learning/learning-records.mjs';
import {nextLegacyReview} from './learning/review-scheduler.mjs';
import { lessons, levels } from './curriculum.js';
import { toast } from './common.js';

const KEY = 'englishOdyssey.save.v1';
const BACKUPS = KEY + '.backups';
const lessonIds = new Set(lessons.map(lesson => lesson.id));
const levelIds = new Set(levels.map(level => level.id));
export const reviewKey = (lesson, index) => lesson.id + '@' + index;
const reviewIds = new Set(lessons.flatMap(lesson => lesson.words.map((_, i) => reviewKey(lesson, i))));
const taskIds = new Set(lessons.flatMap(lesson => lesson.tasks.map((_, i) => reviewKey(lesson, i))));
const skillIds = new Set(['choice', 'listen', 'write', 'read']);
const collections = { completed:lessonIds, attempts:lessonIds, exam:levelIds, review:reviewIds, challenges:taskIds, skills:skillIds };
const retained = new WeakMap();
const records = () => Object.create(null);
const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const copy = value => JSON.parse(JSON.stringify(value));
const count = (value, max = Number.MAX_SAFE_INTEGER) =>
  Number.isSafeInteger(value) && value >= 0 ? Math.min(value, max) : 0;
const coord = (value, fallback) => Number.isFinite(value) && value >= 0 && value <= 1 ? value : fallback;
const has = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

function fresh() {
  return {
    version:1, name:'', locale:'us', level:'Pre-A1',
    completed:records(), attempts:records(), exam:records(), review:records(),
    quest:0, pos:{x:.49, y:.86}, facing:0, duel:null,
    skills:Object.fromEntries([...skillIds].map(id => [id, {right:0, total:0}])),
    challenges:records(), learning:{challenges:records()}, expeditions:records()
  };
}

export function newDuel() {
  return {turn:0, energy:2, hintUsed:false, hintTurn:null, wrong:[]};
}

function restoreDuel(value) {
  if (!isRecord(value)) return null;
  const duel = newDuel();
  duel.turn = count(value.turn, 2);
  duel.energy = Number.isInteger(value.energy) ? count(value.energy, 2) : 2;
  duel.hintUsed = value.hintUsed === true;
  if (duel.hintUsed && Number.isInteger(value.hintTurn) && value.hintTurn >= 0 && value.hintTurn <= duel.turn) {
    duel.hintTurn = value.hintTurn;
  }
  if (Array.isArray(value.wrong)) {
    duel.wrong = [...new Set(value.wrong.filter(i => Number.isInteger(i) && i >= 0 && i < 3))];
  }
  return duel;
}

function readScore(value) {
  const total = count(value.total);
  return {...value,right:Math.min(count(value.right), total), total};
}

export function restore(raw) {
  if (!isRecord(raw) || raw.version !== 1) throw Error('Formato de partida incompatible.');
  for (const key of Object.keys(collections)) {
    if (raw[key] != null && !isRecord(raw[key])) throw Error('Formato de partida incompatible en «' + key + '».');
  }
  const s = fresh();
  const extra = Object.fromEntries(Object.entries(raw).filter(([key]) => !has(s, key)));
  for (const [key, known] of Object.entries(collections)) {
    // IDs from a different curriculum return to the same map on export.
    extra[key] = Object.fromEntries(Object.entries(raw[key] ?? {}).filter(([id]) => !known.has(id)));
  }
  retained.set(s, copy(extra));
  s.name = typeof raw.name === 'string' ? raw.name.slice(0, 30) : '';
  s.locale = raw.locale === 'gb' ? 'gb' : 'us';
  s.level = levelIds.has(raw.level) ? raw.level : 'Pre-A1';
  for (const [id, value] of Object.entries(raw.completed ?? {})) {
    if (lessonIds.has(id) && Number.isInteger(value) && value >= 75) s.completed[id] = count(value, 100);
  }
  for (const [id, value] of Object.entries(raw.attempts ?? {})) {
    if (lessonIds.has(id) && isRecord(value)) s.attempts[id] = readScore(value);
  }
  for (const [id, value] of Object.entries(raw.exam ?? {})) {
    if (levelIds.has(id) && Number.isInteger(value)) s.exam[id] = count(value, 100);
  }
  for (const [id, value] of Object.entries(raw.review ?? {})) {
    if (reviewIds.has(id) && isRecord(value) && Number.isFinite(value.due)) {
      s.review[id] = {...value,due:Math.max(0, value.due), box:count(value.box, 6)};
    }
  }
  for (const [id, score] of Object.entries(raw.skills ?? {})) {
    if (skillIds.has(id) && isRecord(score)) s.skills[id] = readScore(score);
  }
  for (const [id, value] of Object.entries(raw.challenges ?? {})) {
    if (taskIds.has(id) && count(value)) s.challenges[id] = count(value, 100);
  }
  if (raw.learning != null) {
    if (!isRecord(raw.learning)) throw Error('Formato de partida incompatible en «learning».');
    s.learning = copy(raw.learning);
    for (const area of ['writing']) {
      const byLevel = s.learning[area];
      if (byLevel == null) continue;
      if (!isRecord(byLevel)) throw Error('Formato de partida incompatible en ' + area + '.');
      for (const id of levelIds) {
        if (has(byLevel, id) && !isRecord(byLevel[id])) throw Error('Registro incompatible de ' + area + ' en ' + id + '.');
      }
    }
    if (s.learning.challenges == null) s.learning.challenges = records();
    else if (!isRecord(s.learning.challenges)) throw Error('Formato de partida incompatible en «learning.challenges».');
  }
  if (raw.expeditions != null) {
    if (!isRecord(raw.expeditions)) throw Error('Formato de partida incompatible en «expeditions».');
    s.expeditions = copy(raw.expeditions);
    for (const id of levelIds) {
      if (id === 'Pre-A1' || !has(s.expeditions, id)) continue;
      const item = s.expeditions[id];
      if (!isRecord(item)) throw Error('La expedición de ' + id + ' tiene un formato incompatible.');
      const seen = Array.isArray(item.seen) ? item.seen : [];
      item.seen = [...new Set(seen.filter(key => key === 'first' || key === 'second'))];
      item.complete = item.complete === true;
    }
  }
  s.quest = count(raw.quest, 4);
  s.pos = {x:coord(raw.pos?.x, .49), y:coord(raw.pos?.y, .86)};
  s.facing = count(raw.facing, 3);
  s.duel = s.quest === 3 ? restoreDuel(raw.duel) : null;
  return s;
}

function payload(s) {
  const extra = retained.get(s) ?? {};
  const data = {...extra, ...s};
  for (const key of Object.keys(collections)) data[key] = {...extra[key], ...s[key]};
  return data;
}

let lastRaw = null;
let pending = null;
let blocked = false;
let issue = '';
let lastToast = '';

function readBackups(value) {
  if (value === null) return [];
  let list;
  try { list = JSON.parse(value); } catch { /* Keep the unreadable journal intact. */ }
  if (!Array.isArray(list) || list.some(item => !isRecord(item) || typeof item.raw !== 'string' || typeof item.label !== 'string')) {
    throw Error('No se han podido leer las copias anteriores.');
  }
  return list;
}

function archive(items) {
  const previous = localStorage.getItem(BACKUPS);
  const copies = readBackups(previous);
  let changed = false;
  for (const item of items) {
    if (item && !copies.some(copy => copy.raw === item.raw)) {
      copies.push(item);
      changed = true;
    }
  }
  if (changed) localStorage.setItem(BACKUPS, JSON.stringify(copies));
}

const migrationLabel = 'Original anterior a la actualización';
const incompatibleLabel = 'Original con formato incompatible';
function read() {
  try {
    lastRaw = localStorage.getItem(KEY);
  } catch {
    issue = 'No se ha podido leer el almacenamiento del navegador. Puedes exportar tu partida desde Mi progreso.';
    return fresh();
  }
  if (lastRaw === null) return fresh();
  let original, loaded;
  try {
    original = JSON.parse(lastRaw);
    loaded = restore(original);
  } catch {
    blocked = true;
    issue = 'La partida local tiene un formato incompatible. Puedes descargar el original en Copias anteriores o importar una partida compatible.';
    pending = {label:incompatibleLabel, raw:lastRaw};
    return fresh();
  }
  if (JSON.stringify(original) !== JSON.stringify(payload(loaded))) {
    pending = {label:migrationLabel, raw:lastRaw};
    try {
      archive([pending]);
      pending = null;
    } catch {
      issue = 'La partida original sigue guardada. Falta espacio o acceso para crear su copia anterior a la actualización.';
    }
  }
  return loaded;
}

export let state = read();
export const exportSave = () => copy(payload(state));
// Ephemeral catalog only: no extra storage and no eager bank import.
const knownEvidence=new Map(lessons.flatMap(l=>l.tasks.map((_,i)=>{const id=legacyActivityId(l.id,i);return [id,{id,source:'legacy',assessmentMode:'automatic'}];})));
let catalogComplete=false,catalogUnavailable=false,catalogRequest;
export function registerEvidenceCatalog(entries,complete=false){
 for(const entry of entries)knownEvidence.set(entry.id,entry);
 if(complete){catalogComplete=true;catalogUnavailable=false;}
 showSaveIssue();
}
export async function checkCanonicalEvidence(){
 if(catalogComplete||!hasEvidenceToCheck(state))return;
 if(!catalogRequest){
  catalogUnavailable=false;
  catalogRequest=import('./learning/activity-registry.mjs').then(m=>m.loadActivityRegistry()).then(r=>registerEvidenceCatalog(r.entries,true)).catch(()=>{catalogUnavailable=true;showSaveIssue();}).finally(()=>{catalogRequest=undefined;});
 }
 showSaveIssue();return catalogRequest;
}
export function saveIssue(){
 const messages=issue?[issue]:[];
 if(irregularMapStatus(state)==='incompatible')messages.push('Hay un registro de verbos irregulares incompatible conservado sin modificar. Exporta tu partida o recupera una copia anterior.');
 if(hasIncompatibleEvidence(state)||hasIncompatibleSessions(state)||hasCanonicalIncompatibleEvidence(state,knownEvidence.values()))messages.push('Hay evidencias o sesiones incompatibles conservadas sin modificar. Exporta tu partida o recupera una copia anterior; las evidencias incompatibles no se incluyen en el cálculo unificado.');
 else if(!catalogComplete&&hasEvidenceToCheck(state))messages.push(catalogUnavailable?'Comprobación canónica de evidencias no disponible. Los datos se conservan; vuelve a abrir la biblioteca o Mi progreso.':'Comprobación canónica de evidencias pendiente hasta cargar el catálogo. Los datos se conservan.');
 return messages.join(' ');
}
export function showSaveIssue(){
  if(typeof document==='undefined')return;
  const box=document.querySelector('#save-alert'),label=document.querySelector('#save-alert-text');
  if(box&&label){const message=saveIssue();label.textContent=message;box.hidden=!message;}
}

export function backupCopies() {
  let copies = [];
  try { copies = readBackups(localStorage.getItem(BACKUPS)); }
  catch { if (!issue) issue = 'No se han podido leer las copias anteriores.'; }
  if (pending && !copies.some(item => item.raw === pending.raw)) copies.push({...pending});
  return copies;
}

function warn(message) {
  issue = message;
  showSaveIssue();
  if (lastToast !== message && typeof document !== 'undefined' && document.querySelector('#toast')) toast(message);
  lastToast = message;
  return false;
}

export function save() {
  if (blocked) return warn(issue);
  try {
    if (localStorage.getItem(KEY) !== lastRaw) {
      return warn('La partida local cambió en otra pestaña. Exporta tu avance o recarga para abrir la copia más reciente.');
    }
    if (pending) {
      archive([pending]);
      pending = null;
    }
    const next = JSON.stringify(payload(state));
    if (next !== lastRaw) localStorage.setItem(KEY, next);
    lastRaw = next;
    issue = lastToast = '';
    showSaveIssue();
    return true;
  } catch {
    return warn('No se ha podido guardar en este navegador. Puedes exportar tu partida desde Mi progreso.');
  }
}

export function importSave(data, raw) {
  const source = typeof raw === 'string' ? raw : JSON.stringify(data);
  const next = restore(typeof raw === 'string' ? JSON.parse(source) : data);
  const serialized = JSON.stringify(payload(next));
  try {
    const current = localStorage.getItem(KEY);
    const previous = current === null ? null : {
      label:blocked && current === lastRaw ? incompatibleLabel : 'Partida anterior a la importación',
      raw:current
    };
    // Preserve unsaved in-memory progress as well as the current persisted copy.
    const live=JSON.stringify(payload(state));
    const unsaved=!blocked&&live!==lastRaw&&live!==current?{label:'Avance en memoria anterior a la importación',raw:live}:null;
    archive([pending, previous, unsaved, {label:'Archivo importado original', raw:source}]);
    localStorage.setItem(KEY, serialized);
  } catch {
    throw Error('No se pudo guardar la copia o completar la importación. Se conserva la partida que tenías abierta.');
  }
  // The live binding changes only after the backup and primary write both succeeded.
  state = next;
  lastRaw = serialized;
  pending = null;
  blocked = false;
  issue = lastToast = '';
  showSaveIssue();
}

// A storage event from another tab never replaces live progress automatically.
if(typeof window!=='undefined')window.addEventListener('storage',e=>{
  if(e.key===KEY&&e.newValue!==lastRaw)warn('La partida local cambió en otra pestaña. Exporta tu avance o recarga para abrir la copia más reciente.');
});

export function addReview(lesson, index) {
  const key = reviewKey(lesson, index);
  if (reviewIds.has(key) && !state.review[key]) state.review[key] = {due:0, box:0};
}

export function finishLesson(lesson, correct) {
  const total = lesson.tasks.length;
  const right = count(correct, total);
  const percent = Math.round(right * 100 / total);
  const score = state.attempts[lesson.id] ?? {right:0, total:0};
  score.right += right;
  score.total += total;
  state.attempts[lesson.id] = score;
  if (percent >= 75) state.completed[lesson.id] = Math.max(state.completed[lesson.id] ?? 0, percent);
  lesson.words.forEach((_, i) => addReview(lesson, i));
  save();
  return percent;
}

export function dueCards() {
  const now = Date.now();
  return lessons.flatMap(l => l.words.map((w, i) => ({l, w, i, key:reviewKey(l, i)})))
    .filter(card => state.review[card.key] && state.review[card.key].due <= now);
}

export function markCard(key, correct) {
  if (!reviewIds.has(key)) return;
  const current = state.review[key] ?? {box:0};
  state.review[key] = {...current,...nextLegacyReview(current,correct)};
  save();
}

export const xp = () => 50 * [...lessonIds].filter(id => state.completed[id] >= 75).length +
  25 * state.quest + 40 * [...levelIds].filter(id => state.exam[id] >= 75).length;
