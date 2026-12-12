import {recommendActivities} from './adaptive-engine.mjs';
import {activityEvidence} from './mastery-model.mjs';
import {openEntryGate, schemaVersion} from './r4-entry-gate.mjs';
import {rankedPreparation, normalizePreparation, preparationAllows} from './guided-preferences.mjs';

const decoder = new TextDecoder('utf-8', {fatal:true});
const json = bytes => JSON.parse(decoder.decode(bytes));
const hex = bytes => Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, '0')).join('');
const requireValue = condition => { if (!condition) throw Error('Guided material unavailable'); };
// Staging binds the executable and the HTML shell separately to the same delivery.
const runtimePin = '';
const shellPin = () => document.querySelector('meta[name="eo-guided-candidate"]')?.content;
let active;

async function verify(bytes, digest) {
  requireValue(hex(await crypto.subtle.digest('SHA-256', bytes)) === digest);
}

async function request(base, name, signal) {
  const url = new URL(name, base);
  const response = await fetch(url, {signal, redirect:'error', credentials:'same-origin', mode:'same-origin'});
  requireValue(response.status === 200 && response.body && (!response.url || response.url === url.href));
  return response;
}

async function unpack(response, expectedBytes) {
  const reader = response.body.pipeThrough(new DecompressionStream('gzip')).getReader();
  const bytes = new Uint8Array(expectedBytes);
  let offset = 0;
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      requireValue(offset + value.length <= expectedBytes);
      bytes.set(value, offset);
      offset += value.length;
    }
    requireValue(offset === expectedBytes);
    return bytes;
  } catch (error) {
    await reader.cancel().catch(() => {});
    throw error;
  } finally { reader.releaseLock(); }
}

async function readBundle(base, descriptor, signal) {
  const manifestBytes = new Uint8Array(await (await request(base, 'R34_EXPORT_MANIFEST.json', signal)).arrayBuffer());
  await verify(manifestBytes, descriptor.manifestSha256);
  const manifest = json(manifestBytes);
  requireValue(manifest.sourceCommit === descriptor.commit && manifest.files.length === 21);
  requireValue(manifest.files.every(x => /^R[\w]+\.(?:jsonl?|csv)$/.test(x.path) && Number.isSafeInteger(x.bytes) && x.bytes >= 0));
  const files = new Map();
  // Overlap large transfers with the smaller tail without changing the manifest or gate.
  const queue = [...manifest.files].sort((a,b) => b.bytes - a.bytes).values();
  async function loadNext() {
    for (const file of queue) {
      const response = await request(base, file.path+'.gz', signal);
      files.set(file.path, await unpack(response, file.bytes));
    }
  }
  await Promise.all([loadNext(), loadNext(), loadNext(), loadNext()]);
  return {files, manifestBytes};
}

const routes = {legacy:'leccion', batch01:'expansion', grammar:'gramatica', tenses:'tiempo', tenseLabs:'tense-labs', everyday:'everyday', bank:'banco', sideQuests:'expansion'};
function resource(module) {
  requireValue(module && Object.hasOwn(routes, module.source));
  return {title:module.title, route:routes[module.source]+'/'+encodeURIComponent(module.moduleId)};
}

function composeView(gate, registry, files) {
  const themes = json(files.get('R3_THEMATIC_PLAN.json')).themes;
  const modules = json(files.get('R3_MODULE_MAP.json'));
  const bySource = new Map(modules.map(m => [m.source+'/'+m.moduleId, m]));
  const teachingModules = new Map(modules.filter(m => m.source !== 'sideQuests').map(m => [m.moduleId, m]));
  const scopes = new Map(themes.map(t => [t.id, t.catalogueTaskIds]));
  // Retain only verified presentation metadata and scopes. R2 owns tasks, records and ranking.
  const cards = themes.map(t => ({id:t.id, title:t.title, goal:t.goal, phase:t.phase, words:t.lexicon,
    study:t.theoryModules.slice(0,2).map(id => resource(teachingModules.get(id))),
    grammar:[...t.coreForms.map(id => bySource.get('tenses/'+id)), ...t.grammarEssential.map(id => bySource.get('grammar/'+id))].filter(Boolean).map(resource)
  }));
  const titles = new Map(modules.map(m => [m.source+'/'+m.moduleId, resource(m)]));
  // Only this verified view knows the theme membership. Cache IDs, never learner data.
  let catalogue;
  const suggestion = item => ({
    ...titles.get(item.source+'/'+item.moduleId), id:item.id, reason:item.status, reasonCode:item.reason,
    level:registry.get(item.id).level, prompt:registry.get(item.id).task.prompt
  });
  let revoked = false;
  const ready = () => {
    if (!gate.ready || shellPin() !== runtimePin || active?.view !== result) revoked = true;
    requireValue(!revoked);
  };
  const result = Object.freeze({
    async openSession(target, signal) {
      ready();
      const [{sessionCurriculum}, {openSession}] = await Promise.all([import('./session-curriculum.mjs'), import('./guided-session.mjs')]);
      signal.throwIfAborted();
      ready();
      return openSession(sessionCurriculum({gate, registry, scopes, cards, pin:runtimePin, ready}), target, signal);
    },
    path() { ready(); return structuredClone(cards); },
    progress(id, state, skill, profile, now) {
      ready();
      requireValue(scopes.has(id) && Number.isSafeInteger(now));
      if (!catalogue) {
        const union = [...new Set(themes.flatMap(theme => theme.catalogueTaskIds))];
        const control = gate.previewRecommendations({}, {level:'all', limit:2400, now});
        const eligible = new Set(control.map(item => item.id));
        catalogue = {size:union.length, global:eligible.size, eligible,
          thematic:union.filter(key => eligible.has(key)).length};
      }
      const scope = scopes.get(id);
      const theme = [...new Set(scope)].filter(key => catalogue.eligible.has(key));
      const selected = theme.filter(key => {
        const entry = registry.get(key);
        return (skill === 'all' || entry.skill === skill) && preparationAllows(profile, entry.level);
      });
      const evidence = gate.previewEvidence(state, selected);
      const ranked = rankedPreparation({gate, registry, scope, state, skill, profile, now});
      ready();
      return {
        id, skill, profile:normalizePreparation(profile), now,
        mapSize:catalogue.size, global:catalogue.global, thematic:catalogue.thematic,
        theme:theme.length, selected:selected.length, completed:evidence.length,
        consolidated:evidence.filter(item => item.estimatedConsolidation).length,
        available:ranked.length, recommendations:ranked.slice(0,3).map(suggestion)
      };
    },
    preview(id, state, skill='all', profile='initial', now=Date.now()) {
      ready();
      const scope = scopes.get(id);
      requireValue(scope);
      const ranked = rankedPreparation({gate,registry,scope,skill,state,profile,now,limit:3});
      const evidence = gate.previewEvidence(state, scope);
      ready();
      return {profile:normalizePreparation(profile), practiced:evidence.length, recommendations:ranked.map(suggestion)};
    }
  });
  return result;
}

export async function getGuidance(signal, retry=false, onVerification=()=>{}) {
  const pin = shellPin();
  requireValue(typeof pin === 'string' && pin === runtimePin && /^[a-f0-9]{40}\.[a-f0-9]{64}$/.test(pin));
  if (active?.pin === pin && !retry) return active.view;
  active = undefined;
  const [commit, descriptorSha256] = pin.split('.');
  const base = new URL('./delivery/'+commit+'/', import.meta.url);
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal.throwIfAborted();
  signal.addEventListener('abort', abort, {once:true});
  try {
    const bytes = await (await request(base, 'identity.json', controller.signal)).arrayBuffer();
    await verify(bytes, descriptorSha256);
    const descriptor = json(bytes);
    requireValue(descriptor.format === 'english-odyssey-guidance/1' && descriptor.contract === schemaVersion && descriptor.commit === commit && /^[a-f0-9]{64}$/.test(descriptor.manifestSha256));
    // Only an explicitly opened, pinned build requests the bank. Its module graph
    // and the verified delivery can now travel concurrently.
    const [bundle, registry] = await Promise.all([
      readBundle(base, descriptor, controller.signal),
      import('./activity-registry.mjs').then(module => module.loadActivityRegistry())
    ]);
    signal.throwIfAborted();
    onVerification();
    const gate = await openEntryGate({...bundle, registry, recommendActivities, activityEvidence, expectedCommit:commit, expectedManifestSha256:descriptor.manifestSha256});
    requireValue(gate.ready && !gate.automationEnabled);
    signal.throwIfAborted();
    const view = composeView(gate, registry, bundle.files);
    active = {pin, view};
    return view;
  } finally {
    controller.abort();
    signal.removeEventListener('abort', abort);
  }
}
