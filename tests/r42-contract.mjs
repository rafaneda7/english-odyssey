// Verify session scope against R2 and the independently checked full export.
import assert from "node:assert/strict";
import { readFileSync as read, readdirSync, writeFileSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
const [root, dir, commit, digest, dest] = process.argv.slice(2);
assert.ok(root && dir && commit && digest);
const imp = (p) => import(pathToFileURL(resolve(root, p)).href);
const get = (p) => JSON.parse(read(join(dir, p), "utf8"));
const getRows = (p) =>
  read(join(dir, p), "utf8").trimEnd().split("\n").map(JSON.parse);
const { buildActivityRegistry } = await imp("learning/activity-registry.mjs");
const { activityEvidence } = await imp("learning/mastery-model.mjs");
const { recommendActivities } = await imp("learning/adaptive-engine.mjs");
const { openEntryGate, excludedIds } = await imp("learning/r4-entry-gate.mjs");
// The historical renderer installs an audio click listener at import. This Node suite only calls the selection contract.
globalThis.document = {
  addEventListener() {},
  querySelector() {
    return null;
  },
};
const { sessionCurriculum, preparation } = await imp(
  "learning/session-curriculum.mjs",
);
const { assessActivity } = await imp("learning/assessment-engine.mjs");
const registry = await buildActivityRegistry((p) =>
  JSON.parse(read(resolve(root, "curriculum/expansion/batch-01", p))),
);
const manifestBytes = read(join(dir, "R34_EXPORT_MANIFEST.json"));
assert.equal(createHash("sha256").update(manifestBytes).digest("hex"), digest);
const files = new Map(
  readdirSync(dir)
    .filter((p) => p !== "R34_EXPORT_MANIFEST.json")
    .map((p) => [p, read(join(dir, p))]),
);
const gate = await openEntryGate({
  registry,
  activityEvidence,
  recommendActivities,
  expectedCommit: commit,
  expectedManifestSha256: digest,
  manifestBytes,
  files,
});
assert.ok(gate.ready);
const themes = get("R3_THEMATIC_PLAN.json").themes;
// Read the same authored preparation that the packaged session shows for each theme.
globalThis.fetch = async (url) => new Response(read(fileURLToPath(url)));
const routeBySource = {
  legacy: "leccion",
  bank: "banco",
  tenses: "tiempo",
  everyday: "everyday",
  batch01: "expansion",
};
const teaching = new Map(
  get("R3_MODULE_MAP.json")
    .filter((m) => m.source !== "sideQuests")
    .map((m) => [m.moduleId, m]),
);
for (const theme of themes) {
  const study = theme.theoryModules.slice(0, 2).map((id) => {
    const m = teaching.get(id);
    return { title: m.title, route: routeBySource[m.source] + "/" + id };
  });
  const materials = await preparation({ study });
  assert.ok(materials.length > 0, theme.id);
  for (const extract of materials) {
    assert.ok(extract.explanation.trim() && extract.examples.length, theme.id);
    for (const example of extract.examples)
      assert.ok(
        typeof example.en === "string" &&
          example.en.trim() &&
          typeof example.es === "string" &&
          example.es.trim(),
        theme.id,
      );
  }
}
const scopes = new Map(themes.map((t) => [t.id, t.catalogueTaskIds]));
const pin = commit + "." + digest;
const a = sessionCurriculum({
  gate,
  registry,
  scopes,
  cards: themes,
  pin,
  ready: () => assert.ok(gate.ready),
});
const baselinePlan = (theme,skill,state) => a.plan(theme,skill,state,'all');
const baselineBinding = {policy:'R4.3-1',profile:'all'};
const control = registry.entries.filter(
  (e) => e.assessmentMode === "automatic" && !e.isAssessment,
);
const catalog = new Set(themes.flatMap((t) => t.catalogueTaskIds));
const supported = control.filter((e) => catalog.has(e.id));
assert.deepEqual(
  [registry.size, control.length, catalog.size, supported.length],
  [2400, 1983, 1847, 1520],
);
const count = (rows, fn) =>
  Object.fromEntries(
    [...new Set(rows.map(fn))].map((k) => [
      k,
      rows.filter((e) => fn(e) === k).length,
    ]),
  );
const report = {
  commit,
  catalogue: catalog.size,
  eligibleWithin: supported.length,
  eligibleOutside: count(
    control.filter((e) => !catalog.has(e.id)),
    (e) => e.source,
  ),
  families: count(supported, (e) => e.source),
  skills: count(supported, (e) => e.skill ?? "sin etiqueta"),
  themes: [],
};
assert.deepEqual(report.eligibleOutside, { grammar: 137, bank: 326 });
const canonical = recommendActivities(
  registry,
  {},
  { level: "all", limit: 2400 },
).recommendations;
for (const t of themes) {
  const ids = new Set(t.catalogueTaskIds),
    pool = supported.filter((e) => ids.has(e.id));
  report.themes.push({
    theme: t.id,
    goal: t.goal,
    eligible: pool.length,
    families: count(pool, (e) => e.source),
    skills: count(pool, (e) => e.skill ?? "sin etiqueta"),
  });
  for (const skill of ["all", "reading", "listening", "grammar"]) {
    const expected = canonical.filter(
      (x) =>
        ids.has(x.id) &&
        control.some((e) => e.id === x.id) &&
        (skill === "all" || x.skill === skill),
    );
    const result = baselinePlan(t.id, skill, {});
    assert.deepEqual(
      result,
      expected.slice(0, 5).map((x) => x.id),
    );
    if (result.length)
      a.validate({ ...baselineBinding, candidate: pin, theme: t.id, skill, ids: result }, {}, 0);
  }
}
const theme = "identity",
  skill = "all",
  ids = baselinePlan(theme, skill, {}),
  plan = { ...baselineBinding, candidate: pin, theme, skill, ids };
const outside = control.find((e) => !catalog.has(e.id));
for (const bad of [
  [],
  [ids[0], ids[0]],
  [outside.id],
  ["unknown"],
  [registry.entries.find((e) => e.isAssessment).id],
  ...excludedIds.map((id) => [id]),
  [registry.entries.find((e) => e.assessmentMode === "self-rubric").id],
  Array(6).fill(ids[0]),
])
  assert.throws(() => a.validate({ ...plan, ids: bad }, {}, 0));
for (const spec of [
  { candidate: "old" },
  { skill: "foreign" },
  { theme: "unknown" },
])
  assert.throws(() => a.validate({ ...plan, ...spec }, {}, 0));
for (const first of [-1, 0.5, ids.length + 1])
  assert.throws(() => a.validate(plan, {}, first));
const first = registry.get(ids[0]),
  scope =
    first.source === "bank"
      ? "curriculumBank"
      : first.source === "batch01" || first.source === "sideQuests"
        ? "curriculumBatch01"
        : "unifiedEvidence";
for (const record of [
  { mode: "self" },
  {
    attempts: Number.MAX_SAFE_INTEGER,
    correct: 0,
    last: false,
    at: 1,
    mode: "auto",
    source: first.source,
  },
]) {
  const state = { learning: { [scope]: { tasks: { [first.id]: record } } } };
  assert.ok(!baselinePlan(theme, skill, state).includes(first.id));
  assert.throws(() => a.validate(plan, state, 0));
}
const bySkill = supported.filter(
  (e) => e.skill === "listening" && scopes.get(theme).includes(e.id),
);
const recent = () => ({
  attempts: 1,
  correct: 1,
  last: true,
  mode: "auto",
  at: Date.now(),
});
const data = {
  learning: {
    curriculumBank: { tasks: {} },
    curriculumBatch01: { tasks: {} },
    unifiedEvidence: { tasks: {} },
  },
};
for (const e of bySkill) {
  const ns =
    e.source === "bank"
      ? "curriculumBank"
      : e.source === "batch01" || e.source === "sideQuests"
        ? "curriculumBatch01"
        : "unifiedEvidence";
  data.learning[ns].tasks[e.id] = { ...recent(), source: e.source };
}
assert.deepEqual(baselinePlan(theme, "listening", data), []);
for (const e of bySkill.slice(0, 2)) {
  for (const group of Object.values(data.learning)) delete group.tasks[e.id];
}
assert.equal(baselinePlan(theme, "listening", data).length, 2);
const matrix = getRows("R3_ACTIVITY_MATRIX.jsonl");
for (const e of supported) {
  const policy = ["bank", "batch01", "sideQuests"].includes(e.source)
    ? "controlled"
    : e.task.options?.length
      ? "legacy-exact"
      : "legacy-normalized";
  for (const answer of e.task.answers)
    assert.ok(assessActivity(e.task, answer, policy).met, e.id);
  for (const wrong of e.task.options ?? [])
    if (!e.task.answers.includes(wrong))
      assert.equal(assessActivity(e.task, wrong, policy).met, false, e.id);
  assert.equal(
    createHash("sha256").update(JSON.stringify(e.task)).digest("hex"),
    matrix.find((row) => row.id === e.id).taskSha256,
  );
}
assert.equal(gate.automationEnabled, false);
assert.deepEqual(gate.select(), []);
assert.equal(gate.advance(), false);
assert.deepEqual(gate.previewRecovery(), []);
if (dest) writeFileSync(dest, JSON.stringify(report, null, 2) + "\n");
console.log(
  "PASS 40 session scopes, 1520 eligible IDs, all authored alternatives and distractors, 463 outside, empty and two-item plans, eligibility and independent R2 order",
);
console.log("R42 COVERAGE " + JSON.stringify(report));

// R4.3: retain the R4.2 unrestricted regression above and verify every ceiling separately.
const {rankedPreparation,preparationProfiles,preferences,remember}=await imp("learning/guided-preferences.mjs");
const levels=['Pre-A1','A1','A2','B1','B1+','B2'],skills=['all','grammar','listening','reading'],now=1780000000000;
const coverage={commit,policy:'R4.3-1',baseline:'7cefb308abed4abd83b0b75ab1522186dd5d1350',profiles:{},cases:0,invalidCases:0,empty:0};
const durations=[];
for(const profile of preparationProfiles){
 const unique=new Set(),cells=[];
 for(const [theme,scope] of scopes)for(const skill of skills){
  const before=gate.previewRecommendations({}, {level:'all',skill,now,limit:2400},scope);
  const ceiling=profile==='initial'?1:levels.indexOf(profile);
  const expected=before.filter(x=>profile==='all'||(levels.includes(registry.get(x.id).level)&&levels.indexOf(registry.get(x.id).level)<=ceiling));
  const start=performance.now();
  const actual=rankedPreparation({gate,registry,scope,skill,state:{},profile,now});
  durations.push(performance.now()-start);
  assert.deepEqual(actual,expected,profile+'/'+theme+'/'+skill);
  const ids=a.plan(theme,skill,{},profile,now);
  assert.deepEqual(ids,expected.slice(0,5).map(x=>x.id));
  assert.deepEqual(rankedPreparation({gate,registry,scope,skill,state:{},profile,now,limit:3}).map(x=>x.id),ids.slice(0,3));
  if(ids.length)a.validate({candidate:pin,theme,skill,profile,policy:'R4.3-1',ids},{},0);else coverage.empty++;
  for(const x of actual)unique.add(x.id);
  cells.push({theme,skill,count:actual.length,byFamily:count(actual,x=>x.source),levels:count(actual,x=>registry.get(x.id).level??'unknown')});
  coverage.cases++;
 }
 coverage.profiles[profile]={unique:unique.size,cells};
}
assert.equal(coverage.cases,320);
assert.deepEqual(Object.fromEntries(Object.entries(coverage.profiles).map(([k,v])=>[k,v.unique])),{initial:454,'Pre-A1':243,A1:454,A2:673,B1:895,'B1+':1092,B2:1280,all:1520});
const advanced=a.plan('past','all',{},'all',now);
assert.deepEqual(advanced,['culture-heritage-display-g1','culture-heritage-display-g2','culture-heritage-display-l1','culture-heritage-display-l2','culture-heritage-display-l3']);
assert.deepEqual(a.plan('past','all',{},'initial',now),[]);
assert.throws(()=>a.validate({candidate:pin,theme:'past',skill:'all',profile:'initial',policy:'R4.3-1',ids:[advanced[0]]},{},0));
assert.throws(()=>a.validate({candidate:pin,theme:'past',skill:'all',profile:'all',policy:'R4.2',ids:[advanced[0]]},{},0));
for(const bad of [null,'','B3',{},[],42])for(const [theme] of scopes)for(const skill of skills){
 assert.deepEqual(a.plan(theme,skill,{level:'B2',xp:999999},bad,now),a.plan(theme,skill,{},'initial',now));coverage.invalidCases++;
}
const disk=new Map();globalThis.localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v),removeItem:k=>disk.delete(k)};
const prefKey='englishOdyssey.guidance.ui.v1';
disk.set(prefKey,JSON.stringify({version:1,goals:['travel'],draft:['work'],confirmed:true,theme:'past'}));
assert.equal(preferences().preparation,'initial');
remember({preparation:'all'});
assert.deepEqual(preferences(),{version:1,goals:['travel'],draft:['work'],preparation:'all',confirmed:true,theme:'past'});
remember({preparation:'invalid'});assert.equal(preferences().preparation,'initial');assert.equal(preferences().theme,'past');
durations.sort((a,b)=>a-b);
coverage.pastInitial=0;coverage.pastAll=coverage.profiles.all.cells.find(x=>x.theme==='past'&&x.skill==='all').count;
coverage.timingMs={n:durations.length,median:(durations[159]+durations[160])/2,min:durations[0],max:durations.at(-1),environment:'Node selection only, not a network or browser benchmark'};
if(dest)writeFileSync(join(dirname(dest),'r43-coverage.json'),JSON.stringify(coverage,null,2)+'\n');
console.log('PASS R4.3 '+JSON.stringify({cases:coverage.cases,invalid:coverage.invalidCases,empty:coverage.empty,pastInitial:coverage.pastInitial,pastAll:coverage.pastAll,unique:Object.fromEntries(Object.entries(coverage.profiles).map(([k,v])=>[k,v.unique])),timingMs:coverage.timingMs}));
