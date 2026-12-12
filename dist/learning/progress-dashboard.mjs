import {state, saveIssue} from '../store.js';
import {go} from '../common.js';
import {loadLearningAnalytics} from './learning-analytics.mjs';
import {loadActivityRegistry} from './activity-registry.mjs';
import {summarizeMastery} from './mastery-model.mjs';
import {preferences, preparationProfiles, remember, temporaryPreferences} from './guided-preferences.mjs';
import {dashboardShell, distribution, historyPanels, filters, selection} from './progress-view.mjs';

const saveKey = 'englishOdyssey.save.v1';
const preferenceKey = 'englishOdyssey.guidance.ui.v1';
function disk() {
  try { return localStorage.getItem(saveKey); }
  catch { return undefined; }
}
// A getter can be denied even if writes still succeed. Never replace unreadable goals.
function readablePreferences() {
  try {
    const raw = localStorage.getItem(preferenceKey);
    return raw === null || JSON.parse(raw)?.version === 1;
  } catch { return false; }
}

export function mountProgress(panel, signal, returnFilters=()=>{}) {
  panel.innerHTML = dashboardShell();
  const find = id => panel.querySelector('#'+id);
  const results = find('learning-summary-result');
  const refresh = find('learning-summary-load');
  const message = find('progress-status');
  const open = find('progress-guide-load');
  const notice = find('progress-guide-status');
  const body = find('progress-guide-body');
  const save = state;
  const memory = JSON.stringify(save);
  const stored = disk();
  const route = location.hash;
  const snapshot = structuredClone(save);
  let pending, verified, displayed, obsolete = false;

  function live() {
    return !signal.aborted && panel.isConnected && location.hash === route;
  }
  function stop() {
    pending?.abort();
    pending = verified = displayed = undefined;
    body.replaceChildren();
    open.setAttribute('aria-expanded','false');
    body.setAttribute('aria-busy','false');
    open.textContent = 'Ver sugerencias';
    notice.textContent = '';
  }
  function current() {
    if (!live() || obsolete) return false;
    if (state === save && JSON.stringify(state) === memory && disk() === stored &&
        !saveIssue().includes('otra pestaña')) return true;
    obsolete = true;
    stop();
    results.replaceChildren();
    document.querySelector('#progress-history').hidden = true;
    open.disabled = true;
    refresh.disabled = true;
    message.textContent = 'La partida ha cambiado. Exporta el avance de esta pestaña o recarga para consultar la versión guardada.';
    return false;
  }
  async function calculate() {
    if (!current()) return;
    refresh.disabled = true;
    const now = Date.now();
    try {
      const [analytics, registry] = await Promise.all([loadLearningAnalytics(snapshot,now),loadActivityRegistry()]);
      if (!current()) return;
      const group = find('progress-group')?.value;
      results.innerHTML = historyPanels(analytics, summarizeMastery(registry,snapshot).overall, now);
      const picker = find('progress-group');
      picker.onchange = () => {
        if (!picker.isConnected || !current()) return;
        const source = picker.value === 'bySource' ? analytics.bySource : analytics.bySkill;
        find('progress-rows').innerHTML = distribution(source);
      };
      if (group === 'bySource') {
        picker.value = group;
        picker.onchange();
      }
      message.textContent = stored === undefined ? 'Se muestra la partida en memoria. El almacenamiento no está disponible.' : '';
      if (verified) update(now);
    } catch {
      if (current()) message.textContent = 'No se pudo calcular el historial. Vuelve a intentarlo o consulta tus academias.';
    } finally {
      if (current()) refresh.disabled = false;
    }
  }

  function unavailable() {
    stop();
    open.textContent = 'Reintentar';
    notice.textContent = 'No se pudo verificar la ruta. El historial de práctica y las academias siguen disponibles.';
  }
  function project(now) {
    const profile = preferences().preparation;
    const theme = find('progress-theme').value;
    const skill = find('progress-skill').value;
    return verified.progress(theme, snapshot, skill, profile, now);
  }
  function show(result) {
    displayed = result;
    find('progress-preparation').value = result.profile;
    find('progress-selection').innerHTML = selection(result,temporaryPreferences());
    const practice = find('progress-practice');
    if (practice) practice.onclick = () => {
      if (!practice.isConnected || !current() || !verified) return;
      try {
        // A cross-tab change may precede its storage event. Recheck the actual
        // selection and scheduled queue before navigating on a fresh click.
        const fresh = project(Date.now());
        const signature = value => JSON.stringify({...value, now:0});
        if (signature(fresh) !== signature(displayed) || find('progress-preparation').value !== fresh.profile) {
          show(fresh);
          notice.textContent = 'La selección cambió. Revísala antes de preparar la sesión.';
          (find('progress-practice') ?? find('progress-theme')).focus();
          return;
        }
        go('mi-ruta/sesion/'+fresh.id+'~'+fresh.skill);
      } catch { unavailable(); }
    };
  }
  function update(now = Date.now()) {
    if (!verified || !current()) return;
    try {
      const result = project(now);
      show(result);
      notice.textContent = '';
    } catch { unavailable(); }
  }
  async function openGuidance() {
    if (!current()) return;
    if (pending || verified) {
      stop();
      return;
    }
    const retry = open.textContent === 'Reintentar';
    const request = new AbortController();
    pending = request;
    open.textContent = 'Cancelar';
    body.setAttribute('aria-busy','true');
    notice.textContent = 'Descargando los materiales de tu ruta…';
    const valid = () => pending === request && !request.signal.aborted && current();
    try {
      const {getGuidance} = await import('./guided-bootstrap.mjs');
      if (!valid()) return;
      const view = await getGuidance(request.signal,retry, () => {
        if (valid()) notice.textContent = 'Verificando los materiales de tu ruta…';
      });
      if (!valid()) return;
      const cards = view.path();
      const prefs = preferences();
      body.innerHTML = filters(cards);
      const theme = find('progress-theme');
      const previous=returnFilters();
      theme.value = cards.find(card=>card.id===previous?.theme)?.id ?? cards.find(card=>card.id===prefs.theme)?.id ?? cards[0].id;
      if (['all','reading','grammar','listening'].includes(previous?.skill)) find('progress-skill').value=previous.skill;
      const profile = find('progress-preparation');
      profile.onchange = () => {
        if (!profile.isConnected || !current()) return;
        if (!readablePreferences()) {
          update();
          if (verified) notice.textContent = 'No se pudo leer tu configuración. Se mantiene la preparación indicada para proteger tus preferencias.';
          return;
        }
        if (preparationProfiles.includes(profile.value)) remember({preparation:profile.value});
        update();
      };
      const changed = () => { if (theme.isConnected) update(); };
      theme.onchange = changed;
      find('progress-skill').onchange = changed;
      verified = view;
      pending = undefined;
      body.setAttribute('aria-busy','false');
      open.setAttribute('aria-expanded','true');
      open.textContent = 'Ocultar sugerencias';
      update();
    } catch {
      if (valid()) unavailable();
    }
  }

  function synchronize() {
    if (!current() || !verified) return;
    const focused = document.activeElement === find('progress-practice');
    update();
    if (focused) (find('progress-practice') ?? find('progress-theme') ?? open).focus();
  }
  refresh.onclick = calculate;
  find('progress-jump').onclick = () => {
    open.scrollIntoView({block:'center'});
    open.focus({preventScroll:true});
  };
  open.onclick = openGuidance;
  window.addEventListener('storage', event => {
    if (event.key === null || event.key === saveKey || event.key === preferenceKey) synchronize();
  }, {signal});
  window.addEventListener('focus', synchronize, {signal});
  signal.addEventListener('abort', () => pending?.abort(), {once:true});
  void calculate();
}
