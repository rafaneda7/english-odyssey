import {esc, icon, guidedText} from '../common.js';
import {preparationLabel, preparationProfiles} from './guided-preferences.mjs';

const labels = new Map(Object.entries({
  legacy:'Lecciones', grammar:'Gramática', tenses:'Tiempos verbales', tenseLabs:'Laboratorios de tiempos',
  everyday:'Situaciones cotidianas', bank:'Biblioteca de práctica', batch01:'Fundamentos', sideQuests:'Encargos de la aldea',
  listening:'Comprensión oral', reading:'Lectura', writing:'Escritura', vocabulary:'Vocabulario',
  speaking:'Expresión oral', controlled_writing:'Escritura guiada', lexical_recognition:'Reconocimiento de palabras',
  language_recognition:'Reconocimiento lingüístico', language_structure:'Estructura de la lengua',
  spoken_production:'Producción oral', written_production:'Producción escrita', interaction:'Interacción',
  unclassified:'Sin destreza asignada', irregular:'Verbos irregulares', all:'Todas las destrezas'
}));
const nameOf = key => esc(labels.get(key) ?? key);
const time = now => new Date(now).toLocaleTimeString('es-ES', {hour:'2-digit',minute:'2-digit'});
const percent = new Intl.NumberFormat('es-ES',{style:'percent',maximumFractionDigits:1});
function rate(value, unavailable) {
  if (unavailable) return 'No disponible (límite numérico)';
  if (value === null) return 'Sin evidencia';
  if (value > 0 && value < 0.0005) return '&lt; 0,1 %';
  if (value < 1 && value >= 0.9995) return '&gt; 99,9 %';
  return percent.format(value);
}
function strip(current, total) {
  return `<span class="progress-track" aria-hidden="true"><span style="width:${100*current/total}%"></span></span>`;
}

export function overview(data, mastery, now) {
  const g = data.overall;
  return `<div class="progress-totals">
    <div class="progress-volume"><h3>Actividades practicadas</h3>
      <b>${g.practiced} / ${g.activities}</b>${strip(g.practiced,g.activities)}
      <p>${g.completed} con algún resultado satisfactorio</p>
      <small>${g.attempts} intentos registrados.</small>
    </div>
    <div><h3>Corrección automática</h3>
      <strong>Precisión automática: ${rate(g.precision,g.precisionUnavailable)}</strong>
      ${g.automaticAttempts ? `<p>${g.automaticCorrect} aciertos de ${g.automaticAttempts} intentos</p>
      <small>Actividades con algún acierto · ${mastery.automaticCompleted} de ${g.automaticPracticed}</small>`
        : '<p>Al responder una actividad con corrección automática, verás aquí tus aciertos e intentos.</p>'}
    </div>
    <div><h3>Según tu valoración</h3>
      <strong>Autoevaluación: ${rate(g.selfMetRate,g.selfMetRateUnavailable)}</strong>
      ${g.selfAttempts ? `<p>${g.selfMet} de ${g.selfAttempts} intentos cumplieron los criterios de la rúbrica</p>
      <small>Actividades con algún logro declarado · ${mastery.selfCompleted} de ${g.selfPracticed}</small>`
        : '<p>Cuando valores tu trabajo con una rúbrica, verás aquí los resultados que declares.</p>'}
    </div>
  </div>
  ${g.overflowFields.length ? '<p class="progress-warning">Los recuentos grandes se muestran como enteros decimales exactos. Las tasas que superan el límite de cálculo seguro quedan sin calcular.</p>' : ''}
  ${g.practiced ? '' : '<p>Todavía no hay intentos individuales válidos. Los resultados de lecciones anteriores se conservan en Academias y aventura.</p>'}
  <div class="progress-evidence">
    <p>${g.insufficient} con evidencia insuficiente (${g.insufficient-g.incompatible} sin registro y ${g.incompatible} registros incompatibles excluidos).</p>
    <p><b>${g.consolidated}</b> con consolidación estimada. Requiere al menos 3 intentos automáticos, un 80 % de aciertos o más y el último correcto.</p>
  </div>
  ${g.incompatible ? '<p class="progress-warning">Se conservaron los registros incompatibles. Puedes exportar la partida o recuperar una copia anterior.</p>' : ''}
  <p class="progress-note">Calculado a las ${time(now)}. Incluye evaluaciones formales del catálogo. Los resultados son orientativos y no acreditan un nivel de inglés.</p>`;
}

export function distribution(groups) {
  return Object.entries(groups).map(([key,g]) => `<li data-group="${esc(key)}">
    <div class="progress-line"><b>${nameOf(key)}</b><span>${g.practiced} de ${g.activities} practicadas</span></div>
    ${strip(g.practiced,g.activities)}
    <small>Automática · ${rate(g.precision,g.precisionUnavailable)}${g.automaticAttempts ? ` (${g.automaticCorrect}/${g.automaticAttempts})` : ''}</small>
    ${g.selfAttempts ? `<small>Autoevaluación · ${rate(g.selfMetRate,g.selfMetRateUnavailable)} (${g.selfMet}/${g.selfAttempts})</small>` : ''}
  </li>`).join('');
}

export function review(data) {
  const r = data.reviews;
  const rec = data.recommendations;
  return `<h3>Actividades</h3>
    <p>Necesidades de refuerzo totales: ${data.overall.reinforcement}</p>
    <p>Actividades de refuerzo elegibles: ${data.reinforcementActivities} · Repasos vencidos: ${data.pendingActivities}</p>
    <p class="progress-note">El total recoge errores históricos y últimos fallos. La cola global excluye evaluaciones formales.</p>
    <p>Prioridades de la academia para ${esc(rec.level)} · ${rec.counts.retry} para reforzar, ${rec.counts.review} para repasar, ${rec.counts.new} nuevas. Recomendaciones seleccionadas: ${rec.recommendations.length}</p>
    <h3>Fichas de vocabulario</h3>
    <p>Repasos de fichas programados vencidos: ${r.pendingCards}</p>
    <p>Fichas nuevas sin programación: ${r.newCards} (incluye ${r.newByStore.irregular} verbos nuevos).</p>
    <ul class="progress-decks">${Object.entries(r.byStore).map(([key,n]) =>
      `<li><b>${nameOf(key)}</b><span>${n} vencidas · ${r.newByStore[key]} nuevas</span></li>`).join('')}</ul>
    ${r.irregularIncompatible ? `<p>${r.irregularIncompatible} fichas de verbos incompatibles excluidas.</p>` : ''}
    <div class="actions"><a class="btn outline" href="#repaso">Abrir repaso</a><a class="btn outline" href="#diccionario">Diccionario</a></div>`;
}

export function dashboardShell() {
  return `<div class="panel progress-overview">
    <div class="progress-line"><h2>Historial de práctica</h2>
      <div class="actions"><button type="button" class="text-btn" id="learning-summary-load">Actualizar datos</button>
      <button type="button" class="btn outline" id="progress-jump">Siguiente práctica ${icon('down',16)}</button></div>
    </div>
    <p id="progress-status" role="status">Calculando evidencias…</p>
    <div id="learning-summary-result"></div>
  </div>
  <section class="panel progress-guide" aria-labelledby="progress-guide-title">
    <div class="progress-line"><h2 id="progress-guide-title">Siguiente práctica</h2>
      <a class="link" href="#mi-ruta">Mi ruta ${icon('chevron',15)}</a>
    </div>
    <p>Consulta qué puedes practicar con la preparación que elegiste. La primera carga del material puede tardar unos segundos.</p>
    <div class="actions">
      <button type="button" class="btn primary" id="progress-guide-load" aria-controls="progress-guide-body" aria-expanded="false">Ver sugerencias</button>
      <a class="btn outline" href="#academia">Explorar academias</a>
    </div>
    <p id="progress-guide-status" role="status"></p>
    <div id="progress-guide-body"></div>
  </section>`;
}

export function historyPanels(data, mastery, now) {
  return `${overview(data,mastery,now)}
  <div class="progress-columns">
    <section>
      <div class="progress-line"><h3>Distribución de la práctica</h3>
        <label>Agrupar por <select id="progress-group">
          <option value="bySkill">Destreza</option><option value="bySource">Familia</option>
        </select></label>
      </div>
      <p class="progress-note">Las barras cuentan actividades únicas. Las tasas indican aciertos o logros declarados sobre intentos.</p>
      <ul class="progress-distribution" id="progress-rows">${distribution(data.bySkill)}</ul>
    </section>
    <section><h3>Repaso y refuerzo</h3>${review(data)}</section>
  </div>`;
}

const options = (values, label) => values.map(v => `<option value="${esc(v)}">${esc(label(v))}</option>`).join('');
export function filters(cards) {
  return `<div class="progress-filters">
    <label>Preparación de Mi ruta<select id="progress-preparation">
      ${options(preparationProfiles,preparationLabel)}
    </select></label>
    <label>Tema<select id="progress-theme">
      ${cards.map(c=>`<option value="${esc(c.id)}">${esc(c.title)}</option>`).join('')}
    </select></label>
    <label>Destreza<select id="progress-skill">
      ${options(['all','grammar','listening','reading'], k=>labels.get(k))}
    </select></label>
  </div><p class="progress-note">La preparación es una elección editorial que también se aplica en Mi ruta. Tema y destreza solo filtran este panel.</p>
  <div id="progress-selection" aria-live="polite"></div>`;
}

const reasons = {retry:'Refuerza un error anterior',review:'Repaso pendiente',new:'Sin evidencia individual suficiente'};
export function selection(result, temporary) {
  const {id,skill,profile,selected,available,completed,consolidated,recommendations} = result;
  const list = recommendations.map(r=>`<li data-suggestion="${esc(r.id)}">
    <b>${esc(reasons[r.reason])}</b> · ${esc(r.level??'Sin nivel editorial')}
    <p>${guidedText(r,r.prompt)}</p></li>`).join('');
  const badge = selected
    ? `${completed} de ${selected} actividades con algún acierto · ${consolidated} de ${selected} con consolidación estimada`
    : 'Sin actividades en este ámbito. La cobertura no aplica.';
  return `<p id="progress-applied"><b>${esc(preparationLabel(profile))}</b> · ${nameOf(skill)} · ${time(result.now)}</p>
    ${temporary ? '<p class="progress-warning">La preparación solo está disponible en esta pestaña. El navegador no pudo guardar o leer tus preferencias.</p>' : ''}
    <p>${badge}</p>
    <details><summary>Cómo se forma la selección</summary>
      <p>El mapa reúne ${result.mapSize} actividades únicas. De las ${result.global} automáticas aptas del catálogo global, ${result.thematic} se encuentran en los diez temas y ${result.global-result.thematic} se consultan por separado en las academias.</p>
      <p>Este tema contiene ${result.theme} actividades aptas. Con tu preparación y destreza entran ${selected}. Las evaluaciones formales y las autoevaluaciones quedan fuera. La práctica reciente y los registros incompatibles o saturados pueden reducir lo disponible ahora.</p>
    </details>
    <h3>${available} disponibles ahora</h3>
    ${list ? `<ol class="progress-picks">${list}</ol>` : '<p>Prueba con otra destreza o consulta la teoría. Que la lista esté vacía no significa que hayas dominado el tema.</p>'}
    <div class="actions">
      ${list ? '<button type="button" class="btn primary" id="progress-practice">Preparar sesión</button>' : ''}
      <a class="btn outline" href="#mi-ruta/tema/${encodeURIComponent(id)}">Abrir el tema</a>
    </div>`;
}
