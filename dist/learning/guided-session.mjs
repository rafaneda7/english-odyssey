import { main, esc, crumb, go } from "../common.js";
import { state, exportSave } from "../store.js";
import { audioButton } from "../sound.js";
import { preparation } from "./session-curriculum.mjs";
import {preferences, preparationPolicyVersion, preparationLabel} from "./guided-preferences.mjs";
import {
  SessionNotice,
  ensure,
  locked,
  fingerprint,
  journalRaw,
  readCheckpoint,
  writeCheckpoint,
  clearCheckpoint,
} from "./session-checkpoint.mjs";

const button = (id, label, style = "outline") =>
  '<button type="button" class="btn ' +
  style +
  '" id="' +
  id +
  '">' +
  esc(label) +
  "</button>";
const link = (to, label) =>
  '<a class="btn outline" href="#' + esc(to) + '">' + esc(label) + "</a>";
const manual = () =>
  '<div class="actions">' +
  link("academia", "Explorar academias") +
  link("aventura", "Ir a la aldea") +
  link("progreso", "Mi progreso") +
  "</div>";
// Store may restore properties in a different insertion order after a reload.
const canonicalOrder = (_, value) =>
  value && typeof value === "object" && !Array.isArray(value)
    ? Object.fromEntries(
        Object.keys(value)
          .sort()
          .map((key) => [key, value[key]]),
      )
    : value;
const snapshot = () =>
  JSON.stringify(
    [localStorage.getItem("englishOdyssey.save.v1"), exportSave()],
    canonicalOrder,
  );
const $ = (selector) => main().querySelector(selector);
const on = (selector, action) => {
  const el = $(selector);
  if (el) el.onclick = action;
};
const changed =
  "La partida o la sesión ha cambiado. Revisa tu progreso y vuelve a tu tema.";
const interrupted =
  "Se interrumpió el envío. No se puede confirmar hasta qué punto llegó. Consulta Mi progreso antes de iniciar otra sesión.";
const newVisit = () => ({
  presented: new Set(),
  results: [],
  resources: new Set(),
  resumed: false,
});
let lastVisit;

function frame(title, body) {
  main().innerHTML =
    '<div class="page-wrap guided r42">' +
    crumb("Sesión guiada", "Mi ruta", "mi-ruta/plan") +
    '<header class="guide-heading"><h1 tabindex="-1">' +
    esc(title) +
    "</h1></header>" +
    body +
    "</div>";
  $("h1").focus();
}
function measure(name, start) {
  performance.clearMeasures(name);
  performance.measure(name, { start, end: performance.now() });
}

export async function openSession(authority, target, signal) {
  const route = location.hash,
    owner = state;
  const [requested, requestedSkill = "all"] = target.split("~");
  let raw = null,
    checkpoint = null,
    draft = null,
    card,
    materials,
    busy = false,
    notes = newVisit();
  const live = () => !signal.aborted && location.hash === route;
  const checkLive = () => ensure(live() && state === owner, changed);
  const checkProfile = plan => ensure(plan?.policy===preparationPolicyVersion && plan.profile===preferences().preparation,
    "La preparación elegida ha cambiado. Descarta esta sesión o vuelve a seleccionar la preparación anterior; tus intentos se conservan.");
  const profileText = plan => '<p class="guide-notice">Preparación aplicada: '+esc(preparationLabel(plan.profile))+' · filtro editorial, no nivel certificado.</p>';
  const themeRoute = () => (card ? "mi-ruta/tema/" + card.id : "mi-ruta/plan");

  async function act(action) {
    if (busy || !live()) return;
    busy = true;
    try {
      await action();
    } catch (error) {
      if (live()) problem(error);
    } finally {
      busy = false;
    }
  }
  function exitButtons() {
    return (
      '<div class="actions">' +
      button("r42-pause", "Pausar y volver al tema") +
      button("r42-abandon", "Abandonar sesión") +
      "</div>"
    );
  }
  function bindExits() {
    on(
      "#r42-pause",
      () =>
        void act(async () => {
          if (!checkpoint && draft?.ids.length) await create("prepare");
          if (live()) go(themeRoute());
        }),
    );
    on(
      "#r42-abandon",
      () =>
        void act(async () => {
          await locked(() => {
            checkLive();
            clearCheckpoint(raw);
          });
          if (live()) go(themeRoute());
        }),
    );
  }
  function problem(error) {
    const message =
      error instanceof SessionNotice
        ? error.message
        : "No se ha podido verificar la práctica o guardar su punto de reanudación.";
    frame(
      "Sesión en pausa",
      '<p role="alert">' +
        esc(message) +
        "</p><p>Puedes conservar tus intentos en Mi progreso y volver al material del tema.</p>" +
        '<div class="actions">' +
        link(themeRoute(), "Volver al tema") +
        button("r42-recheck", "Revisar la sesión") +
        (raw !== null
          ? button("r42-abandon", "Descartar esta sesión guiada")
          : "") +
        (notes.results.length
          ? button("r42-summary-error", "Ver resumen de esta visita")
          : "") +
        "</div>" +
        manual(),
    );
    bindExits();
    on("#r42-recheck", () => void act(load));
    on("#r42-summary-error", summary);
  }
  async function verify(first) {
    checkLive();
    ensure(raw === journalRaw(), changed);
    const current = await readCheckpoint(raw);
    ensure(
      current &&
        current.revision === checkpoint?.revision &&
        current.candidate === authority.pin,
      changed,
    );
    ensure(current.phase !== "pending", interrupted);
    checkProfile(current);
    const snap = snapshot();
    ensure((await fingerprint(snap)) === current.stamp, changed);
    checkLive();
    ensure(snapshot() === snap && journalRaw() === raw, changed);
    checkProfile(current);
    authority.validate(current, state, first);
    return snap;
  }
  async function write(fields, snap) {
    const previous = raw;
    const stamp = await fingerprint(snap);
    checkpoint = await writeCheckpoint(previous, { ...fields, stamp }, () => {
      checkLive();
      checkProfile(fields);
      ensure(snapshot() === snap, changed);
    });
    raw = journalRaw();
  }
  function currentNotes() {
    if (lastVisit?.id === checkpoint.session && lastVisit.owner === owner)
      return lastVisit.notes;
    notes.resumed = true;
    lastVisit = { id: checkpoint.session, owner, notes };
    return notes;
  }
  async function create(phase) {
    await locked(async () => {
      checkLive();
      ensure(journalRaw() === raw && raw === null, changed);
      const snap = snapshot();
      checkProfile(draft);
      const ids = authority.plan(card.id, draft.skill, state, draft.profile);
      ensure(
        ids.length && JSON.stringify(ids) === JSON.stringify(draft.ids),
        "Las recomendaciones han cambiado. Revisa tu tema antes de empezar.",
      );
      await write(
        { ...draft, ids, session: crypto.randomUUID(), cursor: 0, phase },
        snap,
      );
      lastVisit = { id: checkpoint.session, owner, notes };
    });
  }
  async function change(phase, cursor) {
    await locked(async () => {
      const first =
        checkpoint.phase === "feedback"
          ? checkpoint.cursor + 1
          : checkpoint.cursor;
      const snap = await verify(first);
      await write({ ...checkpoint, phase, cursor }, snap);
    });
  }
  function study() {
    const items = materials
      .map(
        (m, i) =>
          '<details data-study="' +
          i +
          '"><summary>' +
          esc(m.title) +
          "</summary><p>" +
          esc(m.explanation) +
          "</p>" +
          m.examples
            .map(
              (x) =>
                '<div class="example"><div><strong lang="en">' +
                esc(x.en) +
                "</strong><small>" +
                esc(x.es) +
                "</small></div>" +
                audioButton(x.en) +
                "</div>",
            )
            .join("") +
          '<a class="link" href="#' +
          esc(m.route) +
          '">Abrir el material original</a></details>',
      )
      .join("");
    return (
      '<section class="panel"><h2>Teoría y ejemplos</h2><p>Preparación temática opcional, no requisito ni diagnóstico. Consulta los ejemplos que necesites.</p>' +
      items +
      "</section>"
    );
  }
  function intro() {
    const plan = checkpoint || draft;
    checkProfile(plan);
    const prompts = authority.prompts(plan);
    frame(
      card.title,
      '<p class="guide-intro">' +
        esc(card.goal) +
        "</p>" +
        profileText(plan) + study() +
        '<section class="panel"><h2>Tu práctica</h2>' +
        (prompts.length
          ? "<p>" +
            prompts.length +
            " actividades. Recibirás una corrección después de cada envío y podrás pausar en cualquier momento.</p><ol>" +
            prompts.map((p) => "<li>" + esc(p) + "</li>").join("") +
            "</ol>" +
            button("r42-start", "Empezar práctica", "primary")
          : "<p>No hay actividades disponibles para esta selección. Puedes volver, cambiar de destreza, ajustar conscientemente tu preparación o consultar el material del tema.</p>") +
        "</section>" +
        (prompts.length
          ? exitButtons()
          : link(themeRoute(), "Volver al tema")) +
        manual(),
    );
    main()
      .querySelectorAll("[data-study]")
      .forEach((el) => {
        el.ontoggle = () => {
          if (el.open)
            notes.resources.add(materials[Number(el.dataset.study)].title);
        };
      });
    bindExits();
    on(
      "#r42-start",
      () =>
        void act(async () => {
          if (checkpoint) await change("item", 0);
          else await create("item");
          checkLive();
          item();
        }),
    );
  }
  function summary() {
    const results = notes.results;
    const count = (fn) => results.filter(fn).length;
    const complete = checkpoint?.phase === "done";
    frame(
      complete ? "Sesión finalizada" : "Resumen de esta visita",
      "<p>" +
        esc(card?.title || "Mi ruta") +
        '</p><section class="panel"><h2>Lo que hiciste en esta visita</h2>' +
        '<dl class="r42-counts"><dt>Actividades presentadas</dt><dd>' +
        notes.presented.size +
        "</dd><dt>Respuestas evaluadas</dt><dd>" +
        results.length +
        "</dd><dt>Aciertos</dt><dd>" +
        count((x) => x.ok) +
        "</dd><dt>Intentos guardados</dt><dd>" +
        count((x) => x.persisted) +
        "</dd><dt>Intentos sin guardado confirmado</dt><dd>" +
        count((x) => !x.persisted) +
        "</dd></dl>" +
        "<p>Preparación consultada: " +
        esc(
          [...notes.resources].join(", ") ||
            "Ningún material abierto en esta visita",
        ) +
        ".</p>" +
        (notes.resumed
          ? "<p>Los detalles de visitas anteriores solo se conservan en el historial disponible de Mi progreso.</p>"
          : "") +
        "</section>" +
        '<section class="panel"><h2>Siguiente paso</h2><p>Vuelve a tu tema para elegir otra práctica o revisar sus ejemplos. El resumen recoge las respuestas de esta visita.</p>' +
        '<div class="actions">' +
        link(themeRoute(), "Volver a mi tema") +
        link("progreso", "Consultar mi progreso") +
        (raw !== null
          ? button(
              "r42-abandon",
              complete
                ? "Cerrar sesión guiada"
                : "Descartar punto de reanudación",
            )
          : "") +
        "</div></section>",
    );
    bindExits();
  }
  async function next() {
    const cursor = checkpoint.cursor + 1;
    await change(cursor === checkpoint.ids.length ? "done" : "item", cursor);
    checkLive();
    if (checkpoint.phase === "done") summary();
    else item();
  }
  function item() {
    const cp = checkpoint;
    checkProfile(cp);
    const entryId = cp.ids[cp.cursor];
    authority.present(cp, state, {
      position: cp.cursor + 1,
      total: cp.ids.length,
      nextLabel: cp.cursor + 1 === cp.ids.length ? "Ver resumen" : "Continuar",
      next: () => void act(next),
      submit: (evaluateAndRecord, showFeedback) =>
        act(() =>
          locked(async () => {
            ensure(cp.revision === checkpoint.revision, changed);
            const before = await verify(cp.cursor);
            await write({ ...cp, phase: "pending" }, before);
            const guard = () => {
              checkLive();
              ensure(journalRaw() === raw && snapshot() === before, changed);
              checkProfile(cp);
              authority.validate(cp, state, cp.cursor);
            };
            guard();
            const started = performance.now();
            const result = evaluateAndRecord(() => {
              measure("eo-r42-assessment", started);
              guard();
            });
            authority.ready();
            notes.results.push({
              id: entryId,
              ok: result.ok,
              persisted: result.persisted,
            });
            const feedbackStart = performance.now();
            if (result.persisted)
              await write({ ...checkpoint, phase: "feedback" }, snapshot());
            if (!live()) return;
            showFeedback(result);
            const output = $("#feedback") || $("#batch-feedback");
            output.insertAdjacentHTML(
              "beforeend",
              '<p role="status" id="r42-save-status">' +
                (result.persisted
                  ? "Intento guardado en tu partida."
                  : "No se confirmó el guardado. Puedes exportar el avance en memoria desde Mi progreso.") +
                "</p>",
            );
            if (!result.persisted) {
              output.querySelector("button").remove();
              output.insertAdjacentHTML(
                "beforeend",
                button("r42-summary-error", "Ver resumen de esta visita") +
                  link("progreso", "Consultar mi progreso"),
              );
              on("#r42-summary-error", summary);
            }
            measure("eo-r42-feedback", feedbackStart);
          }),
        ),
    });
    notes.presented.add(entryId);
    const article = $("article.exercise");
    article.dataset.sessionActivity = entryId;
    article.insertAdjacentHTML(
      "afterend",
      '<section class="panel r42-controls" aria-label="Controles de sesión">' +
        profileText(cp) + exitButtons() +
        link("academia", "Explorar academias") +
        "</section>",
    );
    const prompt = $("#exercise-prompt") || $("#batch-prompt");
    prompt.focus();
    bindExits();
  }
  function restoredFeedback() {
    frame(
      "Tu último envío quedó guardado",
      "<p>Al volver a abrir la sesión puedes continuar con el siguiente paso. Consulta el historial en Mi progreso.</p>" +
        button(
          "r42-next",
          checkpoint.cursor + 1 === checkpoint.ids.length
            ? "Ver resumen"
            : "Siguiente actividad",
          "primary",
        ) +
        exitButtons() +
        manual(),
    );
    bindExits();
    on("#r42-next", () => void act(next));
  }
  async function resume() {
    const first =
      checkpoint.phase === "feedback"
        ? checkpoint.cursor + 1
        : checkpoint.cursor;
    await locked(() => verify(first));
    checkLive();
    if (checkpoint.phase === "prepare") intro();
    else if (checkpoint.phase === "item") item();
    else if (checkpoint.phase === "feedback") restoredFeedback();
    else summary();
  }
  async function load() {
    checkLive();
    raw = journalRaw();
    checkpoint = await readCheckpoint(raw);
    checkLive();
    if (checkpoint) {
      ensure(
        checkpoint.candidate === authority.pin,
        "La versión de la sesión cambió. Vuelve al tema para preparar una sesión actual.",
      );
      card = authority.card(checkpoint.theme);
      checkProfile(checkpoint);
      notes = currentNotes();
      ensure(checkpoint.phase !== "pending", interrupted);
      await locked(() =>
        verify(
          checkpoint.phase === "feedback"
            ? checkpoint.cursor + 1
            : checkpoint.cursor,
        ),
      );
      materials = await preparation(card);
      checkLive();
      if (checkpoint.phase === "done") {
        summary();
        return;
      }
      frame(
        "Retomar mi sesión",
        "<p>" +
          esc(card.title) +
          " · " +
          esc(card.goal) +
          "</p><p>Tu sesión está en el paso " +
          (checkpoint.cursor + 1) +
          " de " +
          checkpoint.ids.length +
          ".</p>" + profileText(checkpoint) +
          '<div class="actions">' +
          button("r42-resume", "Reanudar sesión", "primary") +
          button("r42-abandon", "Abandonar sesión") +
          "</div>" +
          manual(),
      );
      bindExits();
      on("#r42-resume", () => void act(resume));
      return;
    }
    if (requested === "continuar") {
      frame(
        "Tu próxima sesión",
        "<p>Elige un tema de tu ruta para empezar.</p>" +
          link("mi-ruta/plan", "Elegir tema") +
          manual(),
      );
      return;
    }
    card = authority.card(requested);
    draft = {
      candidate: authority.pin,
      theme: card.id,
      skill: requestedSkill,
      policy: preparationPolicyVersion,
      profile: preferences().preparation,
      ids: [],
    };
    draft.ids = authority.plan(card.id, requestedSkill, state, draft.profile);
    materials = await preparation(card);
    checkLive();
    checkProfile(draft);
    authority.card(requested);
    intro();
  }
  await act(load);
}
