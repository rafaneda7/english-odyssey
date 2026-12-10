import assert from "node:assert/strict";
import { readFileSync as read } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
// Cases adapted from QA 09 on R4.1. Execution here is a development regression.
const [root, curr, priorManifest] = process.argv
  .slice(2)
  .map((p) => resolve(p));
assert.ok(root && curr && priorManifest);
const imp = (p) => import(pathToFileURL(join(root, p)).href);
const H = (x) => createHash("sha256").update(x).digest("hex"),
  J = (p) => JSON.parse(read(join(curr, p), "utf8"));
let pin = read(join(root, "index.html"), "utf8").match(
    /name="eo-guided-candidate" content="([^"]+)"/,
  )[1],
  goodPin = pin;
globalThis.document = { querySelector: (s) => ({ content: pin }) };
let mode = "ok",
  hits = [];
globalThis.fetch = async (u, o = {}) => {
  o.signal?.throwIfAborted();
  let p = fileURLToPath(u),
    n = p.split("/").pop();
  hits.push(n);
  let b = read(p);
  if (mode === "missing" && n === "R34_AUDIO.json.gz")
    return new Response(null, { status: 404 });
  if (mode === "corrupt" && n === "R34_AUDIO.json.gz")
    b = Buffer.from("bad gzip");
  if (mode === "descriptor" && n === "identity.json") b = Buffer.from("{}");
  if (mode === "manifest" && n === "R34_EXPORT_MANIFEST.json")
    b = Buffer.from("{}");
  if (mode === "old" && n === "R34_EXPORT_MANIFEST.json")
    b = read(priorManifest);
  if (mode === "cancel" && n === "identity.json") {
    o.signal?.throwIfAborted();
    await new Promise((r) => setTimeout(r, 15));
    o.signal?.throwIfAborted();
  }
  return new Response(b, { status: 200 });
};
const { getGuidance } = await imp("learning/guided-bootstrap.mjs");
const reg = await (
  await imp("learning/activity-registry.mjs")
).loadActivityRegistry();
const { recommendActivities } = await imp("learning/adaptive-engine.mjs");
const { activityEvidence } = await imp("learning/mastery-model.mjs");
const hash = (x) => H(JSON.stringify(x));
assert.equal(
  hash(
    reg.entries
      .map((e) => [e.id, e.task])
      .sort((a, b) => (a[0] < b[0] ? -1 : 1)),
  ),
  "75995931c0af728611568e9b8b62ca6150269ca304c322e4ab7febf6db350670",
);
assert.equal(
  hash(reg.legacyExams),
  "fdbfc97f77aa462cdbdff325fb40e16503da0c41ecd6a7ab40cb199c473a3dd3",
);
console.log("PASS objects/exams fingerprints", reg.counts);
const rows = read(join(curr, "R3_ACTIVITY_MATRIX.jsonl"), "utf8")
  .trimEnd()
  .split("\n")
  .map(JSON.parse);
assert.equal(rows.length, 2400);
for (const r of rows) {
  let e = reg.get(r.id);
  assert.equal(hash(e.task), r.taskSha256);
  assert.deepEqual(e.reference, r.reference);
}
const themes = J("R3_THEMATIC_PLAN.json").themes,
  modules = J("R3_MODULE_MAP.json");
let disk = new Map();
globalThis.localStorage = {
  getItem: (k) => disk.get(k) ?? null,
  setItem: (k, v) => disk.set(k, v),
  removeItem: (k) => disk.delete(k),
};
globalThis.window = new EventTarget();
const store = await imp("store.js");
const valid = reg.get("deep-present-simple-g1"),
  valid2 = reg.entries.find(
    (e) =>
      e.source === "bank" &&
      !e.isAssessment &&
      e.id !== valid.id &&
      e.assessmentMode === "automatic",
  );
const self = reg.entries.filter((e) => e.assessmentMode === "self-rubric");
const auto = reg.entries.filter((e) => e.assessmentMode === "automatic");
assert.equal(auto.length, 2073);
assert.equal(self.length, 327);
assert.equal(auto.filter((e) => !e.isAssessment).length, 1983);
const rec = {
  attempts: 3,
  correct: 2,
  last: true,
  mode: "auto",
  at: 1700000000000,
  foreign: { nested: [{ a: 1 }] },
};
store.importSave({
  version: 1,
  level: "A1",
  xp: 165,
  learning: {
    curriculumBank: {
      tasks: {
        [valid.id]: rec,
        [valid2.id]: { ...rec, mode: "self" },
        [self.find((e) => e.source === "bank").id]: { ...rec, mode: "self" },
      },
    },
    unknown: { keep: 7 },
  },
});
let before = JSON.stringify(store.exportSave()),
  xp = store.xp();
let view = await getGuidance(new AbortController().signal);
assert.equal(view.path().length, 10);
let cards = view.path();
cards[0].title = "mutated";
assert.notEqual(view.path()[0].title, "mutated");
let n = 0,
  sources = new Set();
for (const t of themes)
  for (const skill of ["all", "grammar", "listening", "reading"]) {
    let got = view.preview(t.id, store.state, skill, 'all');
    const ids = new Set(t.catalogueTaskIds);
    let expected = recommendActivities(reg, store.state, {
      level: "all",
      skill,
      limit: 2400,
    })
      .recommendations.filter(
        (x) =>
          ids.has(x.id) &&
          reg.get(x.id).assessmentMode === "automatic" &&
          !reg.get(x.id).isAssessment &&
          activityEvidence(store.state, reg.get(x.id)).recordStatus !==
            "incompatible",
      )
      .slice(0, 3);
    assert.deepEqual(
      got.recommendations.map((x) => x.id),
      expected.map((x) => x.id),
      t.id + " " + skill,
    );
    for (const item of got.recommendations) {
      let e = reg.get(item.id);
      assert.equal(item.prompt, e.task.prompt);
      assert.ok(item.route);
      sources.add(e.source);
    }
    assert.equal(
      got.practiced,
      [...ids].filter((id) => {
        let e = reg.get(id),
          v = activityEvidence(store.state, e);
        return (
          e.assessmentMode === "automatic" &&
          !e.isAssessment &&
          v.recordStatus === "valid" &&
          v.completed
        );
      }).length,
    );
    n++;
  }
assert.equal(JSON.stringify(store.exportSave()), before);
assert.equal(store.xp(), xp);
store.save();
assert.equal(
  JSON.stringify(JSON.parse(disk.get("englishOdyssey.save.v1"))),
  before,
);
console.log(
  "PASS 40 actual bootstrap scopes, canonical ordering, evidence, store untouched",
  [...sources],
);
const prefs = await imp("learning/guided-preferences.mjs");
prefs.remember({
  goals: ["travel", "work", "travel", "fake"],
  draft: ["grammar"],
  confirmed: true,
  theme: "travel",
});
assert.deepEqual(prefs.preferences().goals, ["travel", "work"]);
assert.equal(JSON.stringify(store.exportSave()), before);
const p2 = await import(
  pathToFileURL(join(root, "learning/guided-preferences.mjs")).href + "?reload"
);
assert.equal(p2.preferences().theme, "travel");
globalThis.localStorage.setItem = () => {
  throw Error("quota");
};
assert.equal(p2.remember({ theme: "past" }), false);
assert.equal(p2.preferences().theme, "past");
assert.equal(p2.temporaryPreferences(), true);
console.log("PASS UI prefs reload, dedupe, quota fallback, separate v1");
let failures = 0;
for (mode of ["missing", "corrupt", "descriptor", "manifest", "old"]) {
  await assert.rejects(getGuidance(new AbortController().signal, true));
  failures++;
}
mode = "ok";
pin = "bad";
await assert.rejects(getGuidance(new AbortController().signal, true));
failures++;
pin = goodPin;
const ctl = new AbortController();
mode = "cancel";
let pending = getGuidance(ctl.signal, true);
ctl.abort();
await assert.rejects(pending);
failures++;
mode = "ok";
view = await getGuidance(new AbortController().signal, true);
assert.equal(view.path().length, 10);
const task = valid.task,
  prompt = task.prompt;
task.prompt = "temporary mutation";
try {
  assert.throws(() => view.preview("identity", store.state));
  assert.throws(() => view.path());
} finally {
  task.prompt = prompt;
}
assert.throws(() => view.path());
view = await getGuidance(new AbortController().signal, true);
assert.equal(view.path().length, 10);
console.log(
  "PASS",
  failures,
  "bootstrap failures, abort, retry, sticky canonical invalidation",
);
const contract = J("R36_R4_CONTRACT.json");
assert.equal(contract.exclusions.length, 9);
assert.equal(contract.selfRubricPolicy.adjudicatedIds.length, 0);
for (const e of self) {
  let p = rows.find((x) => x.id === e.id).automation.eligibility;
  assert.equal(p.manualDirectAccess, true);
  for (const k of [
    "reliableComplianceEvidence",
    "eligibleForMastery",
    "eligibleForObjectiveProgress",
    "eligibleForAutomaticSelection",
    "eligibleForAutomaticRecovery",
  ])
    assert.equal(p[k], false);
}
const rel = read(join(curr, "R36_RECOVERY_RELATIONS.jsonl"), "utf8")
  .trimEnd()
  .split("\n")
  .map(JSON.parse);
assert.equal(rel.length, 11600);
assert.equal(
  new Set(rel.map((x) => JSON.stringify([x.originId, x.targetId]))).size,
  11600,
);
assert.equal(rel.filter((x) => x.targetIsAssessment).length, 228);
assert.equal(rel.filter((x) => x.eligibleForAutomaticRecovery).length, 0);
console.log(
  "PASS 327 exclusions, 9 restrictions, 11600 pairs, 228 formal, 0 automatic",
);
// Force one controlled historical retry per family; the user-facing result must use the original module.
const prefix = {
  legacy: "leccion",
  batch01: "expansion",
  grammar: "gramatica",
  tenses: "tiempo",
  tenseLabs: "tense-labs",
  everyday: "everyday",
  bank: "banco",
  sideQuests: "expansion",
};
const routes = [];
for (const [source, base] of Object.entries(prefix)) {
  let t, e;
  for (const a of themes) {
    e = a.catalogueTaskIds
      .map((id) => reg.get(id))
      .find(
        (x) =>
          x.source === source &&
          x.assessmentMode === "automatic" &&
          !x.isAssessment,
      );
    if (e) {
      t = a;
      break;
    }
  }
  if (!e) {
    assert.equal(source, "grammar");
    assert.ok(
      view
        .path()
        .some((c) => c.grammar.some((g) => g.route.startsWith("gramatica/"))),
    );
    routes.push([source, "manual grammar links only"]);
    continue;
  }
  const r = {
    attempts: 1,
    correct: 0,
    last: false,
    mode: "auto",
    at: Date.now(),
    source,
  };
  const ns =
    source === "bank"
      ? "curriculumBank"
      : source === "sideQuests" || source === "batch01"
        ? "curriculumBatch01"
        : "unifiedEvidence";
  const state = { version: 1, learning: { [ns]: { tasks: { [e.id]: r } } } };
  const recs = view.preview(t.id, state, 'all', 'all').recommendations;
  assert.equal(recs[0].id, e.id, source);
  assert.equal(recs[0].prompt, e.task.prompt);
  assert.equal(recs[0].route, base + "/" + encodeURIComponent(e.moduleId));
  routes.push([source, t.id, e.id, recs[0].route]);
}
console.log(
  "PASS 7 family retry and grammar manual route mapping",
  JSON.stringify(routes),
);
// Actual guided-view handlers, simulated DOM (not Chromium). Test selection order, confirm, detail, failure and retry.
let html = "",
  nodes = {};
const main = {
  get innerHTML() {
    return html;
  },
  set innerHTML(x) {
    html = x;
    nodes = {};
    for (const m of x.matchAll(/id="([^"]+)"/g))
      nodes[m[1]] = {
        innerHTML: "",
        textContent: "",
        value: m[1] === "guide-skill" ? "all" : "",
        focus() {},
      };
  },
  focus() {},
};
globalThis.document = {
  querySelector: (s) =>
    s === "main"
      ? main
      : s.startsWith("meta")
        ? { content: pin }
        : (nodes[s.slice(1)] ?? null),
};
globalThis.location = { hash: "" };
globalThis.localStorage = {
  getItem: (k) => disk.get(k) ?? null,
  setItem: (k, v) => disk.set(k, v),
  removeItem: (k) => disk.delete(k),
};
prefs.remember({ goals: [], draft: null, confirmed: false, theme: "", preparation:"all" });
const { showGuidance } = await imp("learning/guided-view.mjs");
const ctx = {
  signal: new AbortController().signal,
  resumeLesson: { id: "first-hello", title: "Saludos" },
};
await showGuidance("objetivos", "", ctx);
assert.match(html, /¿Para qué quieres aprender inglés\?/);
assert.match(html, /Saltar y explorar academias/);
nodes["guide-goals"].onchange({
  target: { name: "goal", value: "travel", checked: true },
});
nodes["guide-goals"].onchange({
  target: { name: "goal", value: "work", checked: true },
});
nodes["guide-goals"].onsubmit({ preventDefault() {} });
assert.equal(location.hash, "mi-ruta/vista");
await showGuidance("vista", "", ctx);
assert.match(html, /Primer paso · Viajes y transporte/);
nodes["guide-confirm"].onclick();
assert.equal(location.hash, "mi-ruta/tema/travel");
await showGuidance("tema", "travel", ctx);
assert.match(html, /Práctica recomendada/);
assert.match(nodes["guide-previews"].innerHTML, /Abrir material/);
assert.equal(JSON.stringify(store.exportSave()), before);
pin = "bad";
await showGuidance("tema", "travel", ctx);
assert.match(html, /No se ha podido abrir la ruta/);
assert.match(html, /Explorar academias/);
assert.match(html, /Ir a la aldea/);
pin = goodPin;
await showGuidance("tema", "travel", ctx, true);
assert.match(html, /Práctica recomendada/);
assert.equal(JSON.stringify(store.exportSave()), before);
console.log(
  "PASS actual guided-view handlers (DOM simulated): goals order, confirm, detail, error, manual exits, retry, no v1 write",
);
const union = new Set(themes.flatMap((t) => t.catalogueTaskIds));
const eligible = rows
  .filter((r) => r.automation.eligibility.eligibleForAutomaticSelection)
  .map((r) => r.id);
assert.equal(eligible.length, 1983);
const inScope = eligible.filter((id) => union.has(id));
assert.equal(inScope.length, 1520);
console.log(
  "PASS thematic coverage:",
  union.size,
  "catalogue IDs;",
  inScope.length,
  "of 1983 eligible within scopes; 463 outside (137 grammar, 326 bank), no claim of full automatic thematic coverage",
);

// Execute in a separate process to isolate browser globals and module singletons.
execFileSync(process.execPath,[fileURLToPath(new URL("./r431-preparation-view.mjs",import.meta.url)),root],{stdio:"inherit"});
