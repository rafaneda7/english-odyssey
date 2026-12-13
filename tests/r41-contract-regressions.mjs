// Reproducible regression cases adapted from QA 09, 9 December 2026. Runs here are development evidence.
import assert from "node:assert/strict";
import { readFileSync as read, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createHash } from "node:crypto";
const [root, curr, expectedCommit, expectedManifestSha256] =
  process.argv.slice(2);
assert.ok(root && curr && expectedCommit && expectedManifestSha256);
const H = (b) => createHash("sha256").update(b).digest("hex"),
  digest = (x) => H(JSON.stringify(x));
const imp = (r, p) => import(pathToFileURL(resolve(r, p)).href),
  j = (r, p) => JSON.parse(read(resolve(r, p), "utf8")),
  jl = (r, p) =>
    read(resolve(r, p), "utf8").trimEnd().split("\n").map(JSON.parse);
const load = async (r) =>
  await (
    await imp(r, "learning/activity-registry.mjs")
  ).buildActivityRegistry((p) => j(r, "curriculum/expansion/batch-01/" + p));
const registry = await load(root),
  {
    openEntryGate,
    eligibilityFor,
    restrictionFor,
    excludedIds,
    selfRubricPolicy,
  } = await imp(root, "learning/r4-entry-gate.mjs");
const { recommendActivities } = await imp(root, "learning/adaptive-engine.mjs"),
  { activityEvidence } = await imp(root, "learning/mastery-model.mjs"),
  { assessActivity } = await imp(root, "learning/assessment-engine.mjs");
const manifestBytes = read(resolve(curr, "R34_EXPORT_MANIFEST.json")),
  files = new Map(
    readdirSync(curr)
      .filter((x) => x !== "R34_EXPORT_MANIFEST.json")
      .map((x) => [x, read(resolve(curr, x))]),
  );
const args = {
  registry,
  recommendActivities,
  activityEvidence,
  expectedCommit,
  expectedManifestSha256,
  manifestBytes,
  files,
};
const rows = jl(curr, "R3_ACTIVITY_MATRIX.jsonl"),
  byId = new Map(rows.map((r) => [r.id, r]));
const obj = (r) =>
  r.entries.map((e) => [e.id, e.task]).sort((a, b) => (a[0] < b[0] ? -1 : 1));
assert.equal(
  digest(obj(registry)),
  "75995931c0af728611568e9b8b62ca6150269ca304c322e4ab7febf6db350670",
);
assert.equal(
  digest(registry.legacyExams),
  "fdbfc97f77aa462cdbdff325fb40e16503da0c41ecd6a7ab40cb199c473a3dd3",
);
assert.equal(
  digest(registry.entries.map((e) => e.id).sort()),
  "981e55e41ce8d9cdfcb86dab20b281ddf6c1cf41d10faa53d6309fae550efb48",
);
for (const r of rows) {
  let e = registry.get(r.id);
  assert.equal(digest(e.task), r.taskSha256);
  assert.deepEqual(e.reference, r.reference);
  assert.equal(e.task.prompt, r.objective.prompt);
  assert.deepEqual(r.automation.eligibility, eligibilityFor(r, e));
  assert.equal(e.assessmentMode, r.assessment.mode);
  assert.equal(e.isAssessment, r.assessment.isAssessment);
}
const self = registry.entries.filter((e) => e.assessmentMode === "self-rubric"),
  auto = registry.entries.filter((e) => e.assessmentMode === "automatic");
const falseKeys = [
  "reliableComplianceEvidence",
  "eligibleForMastery",
  "eligibleForObjectiveProgress",
  "eligibleForAutomaticSelection",
  "eligibleForAutomaticRecovery",
];
assert.equal(self.length, 327);
assert.equal(auto.length, 2073);
assert.equal(auto.filter((e) => !e.isAssessment).length, 1983);
const expectedIds = [
  "production-personal-card-p7",
  "dialogue-hotel-issue-s1",
  "dialogue-gate-check-s2",
  "dialogue-hall-locations-s1",
  "dialogue-library-help-s2",
  "dialogue-appointment-change-s2",
  "production-evidence-summary-p6",
  "production-team-handover-p3",
  "production-formal-resolution-p7",
];
assert.deepEqual(excludedIds, expectedIds);
for (const e of self) {
  const p = byId.get(e.id).automation.eligibility;
  assert.ok(p.manualDirectAccess);
  assert.ok(falseKeys.every((k) => p[k] === false));
  assert.ok(
    falseKeys.every((k) => eligibilityFor(byId.get(e.id), e)[k] === false),
  );
}
const contract = j(curr, "R36_R4_CONTRACT.json");
assert.deepEqual(contract.selfRubricPolicy, selfRubricPolicy);
assert.deepEqual(
  contract.exclusions,
  expectedIds.map((id) => ({ id, ...restrictionFor(id) })),
);
for (const id of expectedIds) {
  const e = registry.get(id);
  const r = restrictionFor(id);
  assert.ok(falseKeys.every((k) => r[k] === false));
  assert.ok(r.manualDirectAccess);
  const subset = [
    "dialogue-gate-check-s2",
    "dialogue-hall-locations-s1",
    "dialogue-library-help-s2",
  ].includes(id)
    ? [0, 1]
    : id === "production-evidence-summary-p6"
      ? [1, 2]
      : [0, 2];
  assert.equal(assessActivity(e.task, subset, "self-rubric").met, false);
  assert.equal(assessActivity(e.task, [0, 1, 2], "self-rubric").met, true);
}
console.log(
  "PASS nine normative restrictions and all 327 self-rubric policies; real original assessor 9 x 2",
);
const gate = await openEntryGate(args);
assert.equal(gate.ready, true, gate.reason);
assert.equal(gate.automationEnabled, false);
const now = Date.UTC(2026, 11, 9),
  opts = { level: "all", skill: "all", limit: 2400, now };
const empty = { version: 1, level: "A1", learning: {} };
const rank = gate.previewRecommendations(empty, opts);
assert.equal(rank.length, 1983);
const expected = (s, o, scope = null) =>
  recommendActivities(registry, s, { ...o, limit: 2400 })
    .recommendations.filter(
      (x) =>
        registry.get(x.id).assessmentMode === "automatic" &&
        !registry.get(x.id).isAssessment &&
        (!scope || scope.includes(x.id)) &&
        activityEvidence(s, registry.get(x.id)).recordStatus !== "incompatible",
    )
    .slice(
      0,
      Number.isSafeInteger(o.limit) ? Math.max(0, Math.min(2400, o.limit)) : 12,
    );
assert.deepEqual(rank, expected(empty, opts));
const goodBank = auto.filter((e) => e.source === "bank" && !e.isAssessment),
  rec = (i, mode = "auto") => ({
    attempts: 3,
    correct: i % 2 ? 2 : 3,
    last: !(i % 2),
    mode,
    at: now - (i + 1) * 86400000,
    foreign: { keep: [i] },
  });
const tasks = Object.fromEntries(
  goodBank.slice(0, 24).map((e, i) => [e.id, rec(i)]),
);
const validId = goodBank[0].id,
  invalidId = goodBank[1].id,
  retryId = goodBank[3].id;
tasks[invalidId] = { ...rec(1), mode: "self" };
for (const e of self.filter((e) => e.source === "bank"))
  tasks[e.id] = rec(0, "self");
const state = {
  version: 1,
  level: "A1",
  xp: 165,
  learning: { curriculumBank: { tasks }, foreign: { retain: 1 } },
};
const before = JSON.stringify(state);
let count = 0;
for (const level of ["all", "Pre-A1", "A1", "A2", "B1", "B1+", "B2"])
  for (const skill of ["all", "grammar", "reading", "speaking"])
    for (const limit of [0, 1, 7, 2400]) {
      const o = { ...opts, level, skill, limit, includeUnknown: true };
      assert.deepEqual(
        gate.previewRecommendations(state, o),
        expected(state, o),
      );
      count++;
    }
assert.equal(count, 112);
const themes = j(curr, "R3_THEMATIC_PLAN.json").themes,
  modules = j(curr, "R3_MODULE_MAP.json"),
  sessions = j(curr, "R34_TENSE_PLAN.json").sessions;
let scopeCount = 0;
for (const ids of [
  ...themes.map((t) => t.catalogueTaskIds),
  ...modules.map((m) => m.taskIds),
  ...sessions.map((s) => [...s.practiceIds, ...s.transferIds]),
]) {
  const s = [...ids, ...expectedIds, "missing-id", ...ids.slice(0, 1)];
  assert.deepEqual(
    gate.previewRecommendations(state, { ...opts, limit: 7 }, s),
    expected(state, { ...opts, limit: 7 }, s),
  );
  scopeCount++;
}
assert.equal(scopeCount, 300);
assert.ok(gate.previewRecommendations(state, opts, [retryId]).length);
assert.deepEqual(gate.previewRecommendations(state, opts, [invalidId]), []);
assert.deepEqual(
  gate.previewRecommendations(state, opts, [
    ...self.map((e) => e.id),
    "unknown-id",
  ]),
  [],
);
let ev = gate.previewEvidence(state, [
  ...self.map((e) => e.id),
  validId,
  invalidId,
  validId,
  "missing-id",
]);
assert.deepEqual(
  ev.map((e) => e.id),
  [validId],
);
assert.equal(ev[0].recordStatus, "valid");
assert.deepEqual(gate.previewEvidence(empty, [validId]), []);
assert.deepEqual(gate.select(rank), []);
assert.equal(gate.advance(state, rank), false);
assert.deepEqual(gate.previewRecovery(state, validId, rank), []);
assert.equal(JSON.stringify(state), before);
console.log(
  "PASS ranked preview 1983, mixed evidence,",
  count,
  "filter/limit checks,",
  scopeCount,
  "scopes, no execution or direct state writes",
);
for (const malformed of [null, 7, [], false, "x"]) {
  let s = { version: 1, learning: { curriculumBank: { tasks: malformed } } };
  assert.equal(
    gate.previewRecommendations(s, opts).filter((x) => x.source === "bank")
      .length,
    0,
  );
  assert.deepEqual(gate.previewEvidence(s, [validId]), []);
}
console.log("PASS five malformed bank maps excluded");
const relations = jl(curr, "R36_RECOVERY_RELATIONS.jsonl");
assert.equal(relations.length, 11600);
assert.equal(
  new Set(relations.map((r) => JSON.stringify([r.originId, r.targetId]))).size,
  11600,
);
let counts = {};
for (const r of relations) {
  assert.ok(registry.get(r.originId) && registry.get(r.targetId));
  assert.notEqual(r.originId, r.targetId);
  assert.equal(r.targetIsAssessment, registry.get(r.targetId).isAssessment);
  assert.equal(r.eligibleForAutomaticRecovery, false);
  if (
    r.targetIsAssessment ||
    expectedIds.includes(r.originId) ||
    expectedIds.includes(r.targetId)
  )
    assert.equal(r.validationStatus, "excluded");
  counts[r.validationStatus] = (counts[r.validationStatus] ?? 0) + 1;
}
for (const r of rows) {
  const x = r.reconciliation.recovery;
  assert.deepEqual(x.ids, []);
  assert.deepEqual(x.automaticIds, []);
  if (expectedIds.includes(r.id))
    for (const k of ["preparationIds", "specificManualIds", "pendingIds"])
      assert.deepEqual(x[k], []);
}
for (const t of themes) {
  for (const k of ["automaticGuidedIds", "recoveryIds", "automaticRecoveryIds"])
    assert.deepEqual(t[k], []);
  assert.equal(t.selfRubricIdsCatalogueOnly, true);
  assert.ok(t.selfRubricIds.every((id) => t.manualOnlyIds.includes(id)));
  assert.ok(
    ![
      ...t.taskIds,
      ...t.controlledIds,
      ...Object.values(t.practiceByMode).flat(),
      ...t.evidence.representativeReferences,
    ].some((id) => self.some((e) => e.id === id)),
  );
}
console.log(
  "PASS 11600 recovery pairs, formal",
  relations.filter((r) => r.targetIsAssessment).length,
  "status",
  counts,
);
// These self-consistent synthetic packages exercise producer policy separately from the independently pinned transport digest.
const modify = (name, fn) => {
  const f = new Map(files);
  f.set(name, Buffer.from(fn(f.get(name).toString("utf8"))));
  const m = JSON.parse(manifestBytes);
  m.files = m.files.map((x) =>
    x.path === name
      ? { ...x, bytes: f.get(name).length, sha256: H(f.get(name)) }
      : x,
  );
  const b = Buffer.from(JSON.stringify(m));
  return { ...args, files: f, manifestBytes: b, expectedManifestSha256: H(b) };
};
const cj = (name, fn) => modify(name, (s) => JSON.stringify(fn(JSON.parse(s)))),
  cl = (name, fn) =>
    modify(name, (s) => {
      let a = s.trimEnd().split("\n").map(JSON.parse);
      fn(a);
      return a.map((x) => JSON.stringify(x)).join("\n") + "\n";
    });
const matrix = "R3_ACTIVITY_MATRIX.jsonl",
  co = "R36_R4_CONTRACT.json",
  rr = "R36_RECOVERY_RELATIONS.jsonl";
const missing = new Map(files);
missing.delete(co);
const wrong = new Map(files);
wrong.set(co, Buffer.from("{}"));
const extra = new Map(files);
extra.set("unlisted.json", Buffer.from("{}"));
const corrupt = new Uint8Array(manifestBytes);
corrupt[0] = 0;
const negatives = [
  ["manifest absent", { ...args, manifestBytes: null }],
  ["unknown root", null],
  ["extra unmanifested file", { ...args, files: extra }],
  ["missing contract", { ...args, files: missing }],
  ["wrong contract bytes", { ...args, files: wrong }],
  ["manifest altered", { ...args, manifestBytes: corrupt }],
  ["wrong commit", { ...args, expectedCommit: "a".repeat(40) }],
  [
    "wrong external digest",
    { ...args, expectedManifestSha256: "b".repeat(64) },
  ],
  ["missing normative dependency", { ...args, activityEvidence: null }],
  ["old version", cj(co, (x) => ({ ...x, schemaVersion: "R3.6-1" }))],
  [
    "wrong authority",
    cj(co, (x) => ({ ...x, normativeDecision: "https://example.invalid" })),
  ],
  [
    "missing exclusion",
    cj(co, (x) => ({
      ...x,
      exclusions: x.exclusions.filter((e) => e.id !== expectedIds[8]),
    })),
  ],
  [
    "changed restriction flag",
    cj(co, (x) => {
      x.exclusions[8].eligibleForMastery = true;
      return x;
    }),
  ],
  [
    "adjudication of other self rubric",
    cj(co, (x) => ({
      ...x,
      selfRubricPolicy: {
        ...x.selfRubricPolicy,
        adjudicatedIds: [self.find((e) => !expectedIds.includes(e.id)).id],
      },
    })),
  ],
  [
    "missing eligibility",
    cl(matrix, (a) => {
      delete a.find((x) => x.id === validId).automation.eligibility;
    }),
  ],
  [
    "forged evidence",
    cl(matrix, (a) => {
      a.find(
        (x) => x.id === expectedIds[8],
      ).automation.eligibility.eligibleForObjectiveProgress = true;
    }),
  ],
  [
    "task hash changed",
    cl(matrix, (a) => {
      a.find((x) => x.id === validId).taskSha256 = "c".repeat(64);
    }),
  ],
  [
    "assessment flag changed",
    cl(matrix, (a) => {
      a.find((x) => x.id === validId).assessment.isAssessment = true;
    }),
  ],
  [
    "wrong source",
    cl(matrix, (a) => {
      a.find((x) => x.id === validId).source = "grammar";
    }),
  ],
  [
    "duplicate row",
    cl(matrix, (a) => {
      a[0] = a[1];
    }),
  ],
  [
    "unknown row",
    cl(matrix, (a) => {
      a[0].id = "missing-id";
    }),
  ],
  [
    "formal recovery promotion",
    cl(rr, (a) => {
      a.find((x) => x.targetIsAssessment).eligibleForAutomaticRecovery = true;
    }),
  ],
  [
    "wrong recovery assessment flag",
    cl(rr, (a) => {
      a[0].targetIsAssessment = !a[0].targetIsAssessment;
    }),
  ],
  [
    "recovery self-reference",
    cl(rr, (a) => {
      a[0].targetId = a[0].originId;
    }),
  ],
];
for (const [label, input] of negatives) {
  const g = await openEntryGate(input);
  assert.equal(g.ready, false, label + " " + g.reason);
  assert.equal(g.manualAccessUnaffected, true);
  assert.deepEqual(g.previewRecommendations(state, opts), []);
  assert.deepEqual(g.previewEvidence(state, [validId]), []);
  assert.equal(g.advance(), false);
}
assert.equal(negatives.length, 24);
console.log(
  "PASS",
  negatives.length,
  "negative contracts with own transport and repackaged producer tests",
);
// Mutate buffers AFTER open; policies retained independent of supplied bytes.
const copied = new Map([...files].map(([k, b]) => [k, Buffer.from(b)]));
const gc = await openEntryGate({ ...args, files: copied });
assert.equal(gc.ready, true);
copied.get(co).fill(0);
copied.clear();
assert.deepEqual(gc.previewRecommendations(empty, opts), rank);
console.log("PASS post-open file mutation does not alter policy");
const id = "deep-present-simple-g1",
  entry = registry.get(id);
const hist = {
  version: 1,
  name: "QA 401",
  level: "A2",
  quest: 3,
  pos: { x: 0.625, y: 0.3 },
  completed: { "first-hello": 100 },
  attempts: { "first-hello": { right: 4, total: 4, foreign: { keep: 1 } } },
  review: { "first-hello@0": { due: 10, box: 1, foreign: { keep: 1 } } },
  exam: { B1: 90 },
  learning: {
    curriculumBank: {
      tasks: {
        [id]: {
          attempts: 3,
          correct: 3,
          last: true,
          mode: "auto",
          at: now - 86400000,
          foreign: {
            nested: { a: [{ b: "preserve" }, null, false, 0, ""] },
            text: "á\u0000😀",
            negative: -2.75,
          },
        },
        [invalidId]: {
          attempts: 3,
          correct: 2,
          last: false,
          mode: "self",
          at: now,
        },
      },
    },
    foreign: { x: 1 },
  },
  duel: { turn: 1, energy: 1, hintUsed: false, wrong: [] },
  expeditions: { A1: { seen: ["first"], complete: false } },
  unknown: { v: 1 },
};
let disk = new Map();
globalThis.localStorage = {
  getItem: (k) => disk.get(k) ?? null,
  setItem: (k, v) => disk.set(k, v),
  removeItem: (k) => disk.delete(k),
};
globalThis.window = { addEventListener() {} };
const st = await imp(root, "store.js");
st.importSave(hist);
const saved = st.exportSave(),
  savedBytes = JSON.stringify(saved),
  xp = st.xp();
const ids = [...excludedIds, id, id, invalidId, "bogus"];
const s1 = gate.previewEvidence(st.state, ids),
  s2 = gate.previewEvidence(st.state, ids);
assert.deepEqual(
  s1.map((x) => x.id),
  [id],
);
assert.deepEqual(s1, s2);
const allObjects = (x, set = new Set()) => {
  if (x && typeof x === "object" && !set.has(x)) {
    set.add(x);
    for (const v of Object.values(x)) allObjects(v, set);
  }
  return set;
};
const origin = allObjects(st.state);
assert.ok([...allObjects(s1)].every((x) => !origin.has(x)));
assert.ok([...allObjects(s2)].every((x) => !allObjects(s1).has(x)));
s1[0].record.attempts = 4;
s1[0].record.foreign.nested.a.splice(0, 2, { b: "edited" });
delete s1[0].record.foreign.text;
s1[0].record.extra = [1];
s1.push({ id: "invalid" });
assert.equal(JSON.stringify(st.exportSave()), savedBytes);
assert.deepEqual(gate.previewEvidence(st.state, ids), s2);
assert.equal(st.xp(), xp);
const r1 = gate.previewRecommendations(st.state, { ...opts, limit: 40 }),
  r2 = gate.previewRecommendations(st.state, { ...opts, limit: 40 });
assert.ok([...allObjects(r1)].every((x) => !origin.has(x)));
assert.ok([...allObjects(r1)].every((x) => !allObjects(r2).has(x)));
r1[0].prerequisites.push({ id: "bogus", met: true });
r1[0].id = "changed";
r1.reverse();
assert.deepEqual(
  gate.previewRecommendations(st.state, { ...opts, limit: 40 }),
  r2,
);
assert.equal(st.save(), true);
assert.equal(
  JSON.stringify(JSON.parse(disk.get("englishOdyssey.save.v1"))),
  savedBytes,
);
const loaded = await import(
  pathToFileURL(resolve(root, "store.js")).href + "?qa401-reload"
);
assert.deepEqual(loaded.exportSave(), saved);
assert.equal(loaded.xp(), xp);
assert.deepEqual(gate.previewEvidence(loaded.state, ids), s2);
assert.equal(
  Object.isFrozen(st.state.learning.curriculumBank.tasks[id]),
  false,
);
assert.equal(Object.isFrozen(entry.task), false);
console.log(
  "PASS DEF001 deep graph disjoint, separate snapshots, metadata and real Store reload, XP",
  xp,
);
const mutate = (o, k, v) => {
  const prev = o[k],
    had = Object.hasOwn(o, k);
  o[k] = v;
  return () => {
    if (had) o[k] = prev;
    else delete o[k];
  };
};
const cases = [
  ["prompt", () => mutate(entry.task, "prompt", "QA altered")],
  ["answers", () => mutate(entry.task.answers, 0, "QA alt")],
  [
    "rubric elsewhere",
    () => mutate(registry.get(excludedIds[0]).task.rubric[0], "points", 99),
  ],
  [
    "nested metadata",
    () => mutate(entry.task, "qaNested", { a: [{ b: true }] }),
  ],
  [
    "out-of-scope task",
    () =>
      mutate(
        registry.get(goodBank.find((e) => e.id !== id).id).task,
        "prompt",
        "QA out of scope",
      ),
  ],
];
for (const [label, change] of cases) {
  const g = await openEntryGate(args);
  assert.equal(g.ready, true, g.reason);
  const restore = change();
  try {
    assert.deepEqual(g.previewRecommendations(empty, opts, [id]), [], label);
    assert.deepEqual(g.previewEvidence(st.state, ids), []);
    assert.equal(g.ready, false);
    assert.match(g.reason, /identity changed/);
  } finally {
    restore();
  }
  assert.equal(g.ready, false);
  assert.deepEqual(g.previewRecommendations(empty, opts), []);
  console.log("PASS identity", label);
}
let replacement = null;
const proxyRegistry = {
  ...registry,
  get: (k) => (k === id && replacement ? replacement : registry.get(k)),
};
const wrapped = await openEntryGate({ ...args, registry: proxyRegistry });
assert.equal(wrapped.ready, true, wrapped.reason);
replacement = {
  ...entry,
  level: "B2",
  reference: { ...entry.reference, index: 999 },
};
assert.deepEqual(wrapped.previewRecommendations(empty, opts), []);
assert.equal(wrapped.ready, false);
replacement = null;
assert.equal(wrapped.ready, false);
console.log("PASS replacement of reference/ranking metadata");
const race = openEntryGate(args),
  restore = mutate(entry.task, "prompt", "during first digest");
try {
  const g = await race;
  assert.equal(g.ready, false);
  assert.match(g.reason, /identity changed/);
} finally {
  restore();
}
const mid = await openEntryGate(args);
let undo;
try {
  const tricky = {
    ...opts,
    get limit() {
      if (!undo) undo = mutate(entry.task, "prompt", "during consumption");
      return 2;
    },
  };
  assert.deepEqual(mid.previewRecommendations(empty, tricky), []);
  assert.equal(mid.ready, false);
  assert.match(mid.reason, /identity changed/);
} finally {
  undo?.();
}
const reopened = await openEntryGate(args);
assert.equal(reopened.ready, true, reopened.reason);
assert.equal(reopened.previewRecommendations(empty, opts).length, 1983);
console.log(
  "PASS async open and during-consumption mutation, sticky invalidation and new opening",
);
function reduce(a) {
  const f = new Map([...a.files].filter(([k]) => [matrix, co, rr].includes(k)));
  const m = JSON.parse(a.manifestBytes);
  m.files = m.files.filter((x) => f.has(x.path));
  const b = Buffer.from(JSON.stringify(m));
  return { ...a, files: f, manifestBytes: b, expectedManifestSha256: H(b) };
}
function alterRel(a, fn) {
  let f = new Map(a.files),
    r = f.get(rr).toString().trimEnd().split("\n").map(JSON.parse);
  fn(r);
  f.set(rr, Buffer.from(r.map((x) => JSON.stringify(x)).join("\n") + "\n"));
  const m = JSON.parse(a.manifestBytes);
  m.files = m.files.map((x) =>
    x.path === rr ? { ...x, bytes: f.get(rr).length, sha256: H(f.get(rr)) } : x,
  );
  const b = Buffer.from(JSON.stringify(m));
  return { ...a, files: f, manifestBytes: b, expectedManifestSha256: H(b) };
}
function changeManifest(fn) {
  const m = JSON.parse(manifestBytes),
    f = new Map(files);
  fn(m, f);
  const b = Buffer.from(JSON.stringify(m));
  return { ...args, files: f, manifestBytes: b, expectedManifestSha256: H(b) };
}
const additional = [
  ["reduced", reduce(args)],
  [
    "rename same count",
    changeManifest((m, f) => {
      const p = m.files[0];
      f.set("other.json", f.get(p.path));
      f.delete(p.path);
      p.path = "other.json";
    }),
  ],
  [
    "duplicate manifest path",
    changeManifest((m) => {
      m.files[1] = m.files[0];
    }),
  ],
  [
    "negative size",
    changeManifest((m) => {
      m.files[0].bytes = -1;
    }),
  ],
  [
    "fraction size",
    changeManifest((m) => {
      m.files[0].bytes = 2.5;
    }),
  ],
  [
    "digest malformed",
    changeManifest((m) => {
      m.files[0].sha256 = "x";
    }),
  ],
  ["extra pair", alterRel(args, (a) => a.push(a[0]))],
  [
    "duplicate same count",
    alterRel(args, (a) => {
      a[100] = a[20];
    }),
  ],
  ["remove pair", alterRel(args, (a) => a.pop())],
  [
    "null provenance",
    alterRel(args, (a) => {
      a[0].provenance = null;
    }),
  ],
  [
    "blank provenance",
    alterRel(args, (a) => {
      a[0].provenance = [" "];
    }),
  ],
  [
    "blank justification",
    alterRel(args, (a) => {
      a[0].justification = "\t";
    }),
  ],
  [
    "bad type",
    alterRel(args, (a) => {
      a[0].relationType = "__proto__";
    }),
  ],
  [
    "wrong pending state",
    alterRel(args, (a) => {
      a.find(
        (x) => x.validationStatus === "pending-validation",
      ).validationStatus = "suggestion-only";
    }),
  ],
  [
    "restricted promoted",
    alterRel(args, (a) => {
      a.find(
        (x) =>
          excludedIds.includes(x.originId) || excludedIds.includes(x.targetId),
      ).validationStatus = "suggestion-only";
    }),
  ],
  [
    "numeric formal flag",
    alterRel(args, (a) => {
      a[0].targetIsAssessment = 0;
    }),
  ],
  [
    "nonboolean automatic flag",
    alterRel(args, (a) => {
      a[0].eligibleForAutomaticRecovery = 0;
    }),
  ],
  [
    "unknown target",
    alterRel(args, (a) => {
      a[0].targetId = "unknown";
    }),
  ],
];
for (const [label, input] of additional) {
  const g = await openEntryGate(input);
  assert.equal(g.ready, false, label + " " + g.reason);
  assert.equal(g.manualAccessUnaffected, true);
  assert.deepEqual(g.previewRecommendations(empty, opts), []);
  assert.deepEqual(g.previewEvidence(st.state, ids), []);
  assert.deepEqual(g.previewRecovery(), []);
  assert.equal(g.advance(), false);
  console.log("PASS negative profile", label, g.reason);
}
assert.equal(additional.length, 18);
console.log(
  "PASS 42 rejected inputs, eight identity alterations, 112 filters, 300 scopes, five incompatible containers and 18 original rubric checks",
);
