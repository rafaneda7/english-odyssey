// End-to-end tests on the packaged site, plus a fresh, identically served R4.1 baseline.
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { resolve, dirname, join, extname, sep } from "node:path";
import { createHash } from "node:crypto";
import { chromium } from "playwright";
const sites = {
  candidate: resolve(process.env.EO_DIST || "candidate/site"),
  baseline: resolve(
    process.env.EO_R41_BASELINE || "../odyssey-frozen/candidate/site",
  ),
};
const out = resolve(process.env.EO_EVIDENCE || "r42-evidence");
const release = await readFile(
  join(dirname(sites.candidate), "RELEASE_MANIFEST.json"),
);
const accepted = await readFile(
  join(dirname(sites.baseline), "RELEASE_MANIFEST.json"),
);
const sha = (b) => createHash("sha256").update(b).digest("hex");
assert.equal(
  sha(accepted),
  "844edf9958146d0a753c135e8519d5cf0b04fa2a24b10d620b05fd457e5d5c7b",
);
const evidence = {
  head: JSON.parse(release).sourceCommit,
  baseline: JSON.parse(accepted).sourceCommit,
  manifest: sha(release),
  checks: [],
  parity: [],
  axe: [],
  layout: [],
  samples: [],
};
await mkdir(out, { recursive: true });
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    const m = /^\/(candidate|baseline)\/(.*)$/.exec(path);
    const base = sites[m[1]],
      file = resolve(base, decodeURIComponent(m[2] || "index.html"));
    assert.ok(file.startsWith(base + sep));
    const body = await readFile(file);
    res.writeHead(200, {
      "Content-Type": types[extname(file)] || "application/octet-stream",
      "Content-Length": body.length,
      "Cache-Control": "no-store",
    });
    res.end(body);
  } catch {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const origin = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({ headless: true });
evidence.chromium = browser.version();
const key = "englishOdyssey.guidance.session.v1",
  saveKey = "englishOdyssey.save.v1";
const url = (hash, site = "candidate") =>
  origin + "/" + site + "/index.html#" + hash;
const ok = (name) => {
  evidence.checks.push(name);
  console.log("PASS R4.2 " + name);
};
const $ = (p, s) => p.locator(s).first();
const wait = (p, s) => $(p, s).waitFor();
const click = (p, s) => $(p, s).click();
const go = async (p, hash, selector, site = "candidate") => {
  await p.goto(url(hash, site));
  await wait(p, selector);
};
const shot = (p, name) =>
  p.screenshot({ path: join(out, name + ".png"), animations: "disabled" });
const save = async (p) =>
  p.evaluate(async () => {
    const s = await import("./store.js");
    return {
      data: s.exportSave(),
      xp: s.xp(),
      disk: localStorage.getItem("englishOdyssey.save.v1"),
    };
  });
const record = (snap, source, id) =>
  snap.data.learning[
    source === "bank"
      ? "curriculumBank"
      : source === "sideQuests" || source === "batch01"
        ? "curriculumBatch01"
        : "unifiedEvidence"
  ]?.tasks?.[id];
const practice = "article[data-session-activity]",
  form = "form#answer,form#batch-form",
  feedback = "#r42-save-status";
const errors = [];
async function tab(width = 390, site = "candidate", frozen = false) {
  const c = await browser.newContext({ viewport: { width, height: 844 } });
  // Preserve the accepted pre-R4.3 unrestricted regression in explicit exploration mode.
  await c.addInitScript(() => {
    try {const k='englishOdyssey.guidance.ui.v1';if(localStorage.getItem(k)===null)localStorage.setItem(k,JSON.stringify({version:1,goals:[],draft:null,confirmed:false,theme:'',preparation:'all'}));}catch{}
  });
  if (frozen)
    await c.addInitScript(() => {
      Date.now = () => 1780000000000;
    });
  const p = await c.newPage();
  p.setDefaultTimeout(11000);
  p.on("pageerror", (e) => errors.push(e.message));
  await go(p, "inicio", "main h1", site);
  return { c, p };
}
async function seed(p, id) {
  await p.evaluate(async (id) => {
    const st = await import("./store.js"),
      r = await (
        await import("./learning/activity-registry.mjs")
      ).loadActivityRegistry(),
      e = r.get(id);
    const ns =
      e.source === "bank"
        ? "curriculumBank"
        : ["batch01", "sideQuests"].includes(e.source)
          ? "curriculumBatch01"
          : "unifiedEvidence";
    st.importSave({
      version: 1,
      name: "Test",
      level: "A1",
      quest: 1,
      completed: { "first-hello": 100 },
      extra: { keep: "unknown" },
      learning: {
        [ns]: {
          tasks: {
            [id]: {
              attempts: 1,
              correct: 0,
              last: false,
              mode: "auto",
              at: Date.now(),
              source: e.source,
              nested: { keep: 7 },
            },
          },
        },
      },
    });
  }, id);
}
async function task(p, id) {
  return p.evaluate(async (id) => {
    const r = await (
      await import("./learning/activity-registry.mjs")
    ).loadActivityRegistry();
    return r.get(id).task;
  }, id);
}
async function fill(p, id, correct = true, alternate = false) {
  const t = await task(p, id),
    f = $(p, form);
  if (t.options?.length) {
    const value = correct
      ? t.answers[0]
      : t.options.find((v) => !t.answers.includes(v));
    await f.locator("input[type=radio]").evaluateAll((els, v) => {
      const el = els.find((x) => x.value === v);
      if (!el) throw Error("Missing authored choice " + v);
      el.click();
    }, value);
  } else if (t.grading === "all_pairs") {
    for (const [i, left] of t.leftItems.entries())
      await p
        .locator("#match-" + i)
        .selectOption(
          correct
            ? t.answers[0][left]
            : t.rightOptions.find((x) => x !== t.answers[0][left]),
        );
  } else if (t.grading === "token_sequence") {
    const tokens = correct ? t.answers[0] : [...t.answers[0]].reverse();
    for (const value of tokens)
      await p
        .locator("[data-token]:enabled")
        .filter({
          hasText: new RegExp(
            "^" + value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$",
          ),
        })
        .first()
        .click();
  } else
    await f
      .locator("input:not([type=radio]),textarea")
      .first()
      .fill(
        correct
          ? t.answers[alternate ? t.answers.length - 1 : 0]
          : "Respuesta de prueba fuera de las alternativas",
      );
}
const submit = (p, twice = false) =>
  $(p, form).evaluate((f, twice) => {
    f.requestSubmit();
    if (twice) f.requestSubmit();
  }, twice);
async function openItem(p, theme = "identity", skill = "all") {
  await go(p, "mi-ruta/tema/" + theme, "#guide-session");
  await p.locator("#guide-skill").selectOption(skill);
  await click(p, "#guide-session");
  await wait(p, "#r42-start");
  await click(p, "#r42-start");
  await wait(p, practice);
  return $(p, practice).getAttribute("data-session-activity");
}
async function scan(p, label, width) {
  await p.addScriptTag({ path: resolve("node_modules/axe-core/axe.min.js") });
  const result = await p.evaluate(async () => {
    const r = await axe.run(document, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"],
      },
    });
    return {
      violations: r.violations.map((v) => ({
        id: v.id,
        targets: v.nodes.map((n) => n.target),
      })),
      incomplete: r.incomplete.map((x) => x.id),
    };
  });
  evidence.axe.push({ label, ...result });
  assert.deepEqual(result.violations, [], label);
  const geometry = await p.evaluate(() => ({
    width: innerWidth,
    scroll: document.documentElement.scrollWidth,
    focus: document.activeElement?.tagName,
  }));
  evidence.layout.push({ label, ...geometry });
  assert.equal(geometry.width, width);
  assert.ok(geometry.scroll <= width + 1, label + " overflow");
}
const families = [
  [
    "legacy",
    "identity",
    "inventory-legacy-first-hello-0",
    "leccion/first-hello",
    "#begin",
  ],
  [
    "batch01",
    "identity",
    "eo-pre-a1-u01-l02-a01",
    "expansion/eo-pre-a1-u01-l02/practica",
  ],
  [
    "tenses",
    "routines",
    "present-simple-practice-1",
    "tiempo/present-simple",
    "#tense-practice",
  ],
  [
    "tenseLabs",
    "routines",
    "tl-identifier-001",
    "tense-labs/identifier/present-simple",
    "#tense-lab-start",
  ],
  [
    "everyday",
    "shopping",
    "ev-cafe-read-1",
    "everyday/cafe/reading",
    "#everyday-start",
  ],
  ["bank", "identity", "skills-register-r1", "banco/skills-register/reading"],
  [
    "sideQuests",
    "identity",
    "village-side-eo-pre-a1-u01-l02-1",
    "expansion/eo-pre-a1-u01-l02/mision",
  ],
];
async function parity() {
  for (const [source, theme, id, route, start] of families)
    for (const right of [true, false]) {
      const h = await tab(390, "candidate", true),
        g = await tab(390, "candidate", true);
      try {
        await seed(h.p, id);
        await seed(g.p, id);
        await go(h.p, route, start || form);
        if (start) await click(h.p, start);
        await wait(h.p, form);
        assert.equal(await openItem(g.p, theme), id, source);
        assert.deepEqual(await save(g.p), await save(h.p));
        const before = await save(g.p),
          t = await task(g.p, id);
        await fill(h.p, id, right);
        await fill(g.p, id, right);
        await submit(h.p);
        await wait(h.p, ".feedback strong");
        await submit(g.p, true);
        await wait(g.p, feedback);
        assert.deepEqual(
          await save(g.p),
          await save(h.p),
          source + " historical/guided full save",
        );
        assert.equal(
          await $(h.p, ".feedback strong").innerText(),
          await $(g.p, ".feedback strong").innerText(),
        );
        assert.ok((await $(g.p, ".feedback").innerText()).includes(t.why));
        if (["bank", "sideQuests", "batch01"].includes(source)) {
          const paragraphs = await g.p.locator("#batch-feedback .feedback p").allTextContents();
          for (const explanation of new Set([t.why, t.feedback])) {
            assert.equal(paragraphs.filter((line) => line === explanation).length, 1, id);
          }
        }
        const after = await save(g.p),
          r = record(after, source, id);
        assert.equal(r.attempts, 2);
        assert.equal(r.last, right);
        assert.equal(r.correct, Number(right));
        assert.equal(after.xp, before.xp);
        assert.equal(r.nested.keep, 7);
        assert.deepEqual(after.data.completed, before.data.completed);
        evidence.parity.push({
          source,
          id,
          correct: right,
          attempts: r.attempts,
          matchedEntireExport: true,
          xp: after.xp,
        });
      } finally {
        await h.c.close();
        await g.c.close();
      }
    }
  ok(
    "14 exact historical/guided full-save comparisons across all seven in-scope families, correct and wrong, duplicate callback and no partial module completion",
  );
}
async function lifecycle() {
  const { c, p } = await tab(320);
  try {
    const first = await save(p);
    await go(p, "mi-ruta/tema/identity", "#guide-session");
    await click(p, "#guide-session");
    await wait(p, "#r42-start");
    await p.locator("[data-study] summary").first().click();
    await wait(p, "[data-study][open] .example strong");
    await scan(p, "preparación y ejemplos", 320);
    await shot(p, "01-preparacion-320");
    assert.deepEqual(await save(p), first);
    await click(p, "#r42-pause");
    await wait(p, "#guide-session");
    await click(p, "#guide-session");
    await wait(p, "#r42-resume");
    await click(p, "#r42-resume");
    await wait(p, "#r42-start");
    await click(p, "#r42-start");
    await wait(p, practice);
    const id = await $(p, practice).getAttribute("data-session-activity");
    await p.reload();
    await wait(p, "#r42-resume");
    await click(p, "#r42-resume");
    await wait(p, practice);
    assert.equal(
      await $(p, practice).getAttribute("data-session-activity"),
      id,
    );
    assert.deepEqual(await save(p), first);
    await scan(p, "actividad", 320);
    assert.equal(await $(p, ".line-info span").innerText(), "Sesión guiada");
    await shot(p, "02-actividad-320");
    await fill(p, id, false);
    const chosen = p.locator("article[data-session-activity] .answers label:has(:checked)");
    const background = () => chosen.evaluate((element) => getComputedStyle(element).backgroundColor);
    const selectedBackground = await background();
    await submit(p, true);
    await wait(p, feedback);
    assert.notEqual(await background(), selectedBackground);
    const answered = await save(p);
    await scan(p, "feedback", 320);
    await shot(p, "03-feedback-320");
    await p.reload();
    await wait(p, "#r42-resume");
    await click(p, "#r42-resume");
    await wait(p, "#r42-next");
    assert.deepEqual(await save(p), answered);
    await click(p, "#r42-next");
    await wait(p, practice);
    for (let i = 1; i < 5; i++) {
      const current = await $(p, practice).getAttribute(
        "data-session-activity",
      );
      await fill(p, current, true, true);
      await submit(p);
      await wait(p, feedback);
      await click(p, "#advance,#batch-next");
      await p.waitForFunction(
        (old) =>
          document.querySelector("[data-session-activity]")?.dataset
            .sessionActivity !== old,
        current,
      );
      await wait(p, i < 4 ? practice : ".r42-counts");
    }
    assert.match(await $(p, "main h1").innerText(), /finalizada/);
    assert.match(await $(p, "main").innerText(), /visitas anteriores/);
    assert.deepEqual(await p.locator(".r42-counts dd").allTextContents(), [
      "4",
      "4",
      "4",
      "4",
      "0",
    ]);
    await scan(p, "resumen", 320);
    await shot(p, "04-resumen-320");
    const end = await save(p);
    await p.reload();
    await wait(p, ".r42-counts");
    assert.deepEqual(await p.locator(".r42-counts dd").allTextContents(), [
      "0",
      "0",
      "0",
      "0",
      "0",
    ]);
    assert.deepEqual(await save(p), end);
    await click(p, "#r42-abandon");
    await wait(p, "#guide-session");
    const again = await openItem(p);
    await click(p, "#r42-abandon");
    await wait(p, "#guide-session");
    assert.deepEqual(await save(p), end);
    assert.ok(again);
    ok(
      "preparation, pause, reload before and after submission, incorrect feedback, five-item session, summary after reload, deliberate new session and abandonment",
    );
  } finally {
    await c.close();
  }
}
async function journalFaults() {
  const { c, p } = await tab();
  try {
    await openItem(p);
    const original = await p.evaluate((k) => localStorage.getItem(k), key),
      before = await save(p);
    for (const alter of [
      "restricted",
      "self",
      "formal",
      "unknown",
      "duplicate",
      "cursor",
      "phase",
      "candidate",
      "skill",
    ]) {
      await p.evaluate(
        async ({ key, original, alter }) => {
          const j = JSON.parse(original),
            d = j.data;
          const reg = await (
            await import("./learning/activity-registry.mjs")
          ).loadActivityRegistry();
          const ids = {
            restricted: "production-personal-card-p7",
            self: "ev-work-writing-production",
            formal: reg.entries.find(
              (e) => e.isAssessment && e.assessmentMode === "automatic",
            ).id,
            unknown: "missing-id",
          };
          if (alter in ids) d.ids[0] = ids[alter];
          else if (alter === "duplicate") d.ids[1] = d.ids[0];
          else if (alter === "cursor") d.cursor = 4;
          else if (alter === "phase") d.phase = "done";
          else if (alter === "candidate") d.candidate = "stale";
          else d.skill = "foreign";
          localStorage.setItem(key, JSON.stringify(j));
        },
        { key, original, alter },
      );
      await p.reload();
      await wait(p, "#r42-recheck");
      assert.equal(await p.locator(form).count(), 0);
      assert.deepEqual(await save(p), before, alter);
    }
    await p.evaluate(
      ({ key, original }) => localStorage.setItem(key, original),
      { key, original },
    );
    await p.reload();
    await wait(p, "#r42-resume");
    await click(p, "#r42-resume");
    await wait(p, practice);
    await p.evaluate(async () => {
      const st = await import("./store.js");
      st.importSave({
        version: 1,
        name: "Otra partida",
        learning: { foreign: { keep: 12 } },
      });
    });
    const replacement = await save(p);
    const id = await $(p, practice).getAttribute("data-session-activity");
    await fill(p, id, true);
    await submit(p);
    await wait(p, "#r42-recheck");
    assert.deepEqual(await save(p), replacement);
    await p.reload();
    await wait(p, "#r42-recheck");
    await scan(p, "partida cambiada", 390);
    await shot(p, "05-reanudacion-bloqueada");
    ok(
      "checkpoint alterations, unknown/restricted/self/formal IDs, duplicate, cursor, phase, preferences, candidate identity and imported save",
    );
  } finally {
    await c.close();
  }
  for (const fault of [
    "checkpoint-before",
    "checkpoint-after",
    "save-quota",
    "other-tab",
    "canonical",
    "leave-during",
    "leave-after",
  ]) {
    const { c, p } = await tab();
    try {
      const id = await openItem(p),
        before = await save(p);
      if (fault === "other-tab") {
        const other = await c.newPage();
        await go(other, "inicio", "main h1");
        await other.evaluate(async () => {
          const st = await import("./store.js");
          st.importSave({ version: 1, name: "Otra pestaña" });
        });
        await other.close();
      } else if (fault === "canonical") {
        await p.evaluate(async (id) => {
          const r = await (
            await import("./learning/activity-registry.mjs")
          ).loadActivityRegistry();
          const t = r.get(id).task;
          window.restoreTask = () => {
            t.prompt = t.prompt.slice(0, -1);
          };
          t.prompt += "!";
        }, id);
      } else if (fault !== "leave-during" && fault !== "leave-after") {
        await p.evaluate(
          ({ fault, key, saveKey }) => {
            const original = Storage.prototype.setItem;
            Storage.prototype.setItem = function (k, v) {
              const phase = k === key ? JSON.parse(v).data.phase : "";
              if (
                (fault === "save-quota" && k === saveKey) ||
                (fault === "checkpoint-before" && phase === "pending") ||
                (fault === "checkpoint-after" && phase === "feedback")
              )
                throw new DOMException("Quota", "QuotaExceededError");
              return original.call(this, k, v);
            };
          },
          { fault, key, saveKey },
        );
      }
      await fill(p, id, true);
      if (fault === "leave-during") {
        await $(p, form).evaluate((f) => {
          f.requestSubmit();
          location.hash = "academia";
        });
        await wait(p, ".page-wrap");
        assert.deepEqual(await save(p), before);
      } else {
        await submit(p);
        if (fault === "leave-after" || fault === "save-quota")
          await wait(p, feedback);
        else await wait(p, "#r42-recheck");
        if (fault === "checkpoint-after" || fault === "leave-after") {
          const done = await save(p);
          assert.notDeepEqual(done.data, before.data);
          if (fault === "leave-after") {
            await click(p, "#r42-abandon");
            await wait(p, "#guide-session");
          } else {
            await p.reload();
            await wait(p, "#r42-recheck");
          }
          assert.deepEqual(await save(p), done);
        } else if (fault === "other-tab") {
          assert.equal(
            await p.evaluate(
              (k) => JSON.parse(localStorage.getItem(k)).name,
              saveKey,
            ),
            "Otra pestaña",
          );
        } else if (fault === "save-quota") {
          assert.match(await $(p, feedback).innerText(), /No se confirmó/);
          assert.equal((await save(p)).disk, before.disk);
          await p.reload();
          await wait(p, "#r42-recheck");
          assert.deepEqual(await save(p), before);
        } else {
          assert.deepEqual(await save(p), before);
          if (fault === "canonical") {
            await p.evaluate(() => window.restoreTask());
            await click(p, "#r42-recheck");
            await wait(p, "#r42-recheck");
            assert.equal(await p.locator(form).count(), 0);
          }
        }
      }
      ok("interruption " + fault);
    } finally {
      await c.close();
    }
  }
}
async function concurrentSubmissions() {
  const { c, p } = await tab();
  try {
    const id = await openItem(p);
    const other = await c.newPage();
    other.setDefaultTimeout(11000);
    await go(other, "mi-ruta/sesion/continuar", "#r42-resume");
    await click(other, "#r42-resume");
    await wait(other, practice);
    assert.equal(
      await $(other, practice).getAttribute("data-session-activity"),
      id,
    );
    await fill(p, id, false);
    await fill(other, id, false);
    await Promise.all([submit(p), submit(other)]);
    await Promise.all([
      wait(p, "#r42-save-status,#r42-recheck"),
      wait(other, "#r42-save-status,#r42-recheck"),
    ]);
    const winner = (await p.locator(feedback).count()) ? p : other;
    const loser = winner === p ? other : p;
    assert.equal(await loser.locator("#r42-recheck").count(), 1);
    const source = await winner.evaluate(
      async (id) =>
        (
          await (
            await import("./learning/activity-registry.mjs")
          ).loadActivityRegistry()
        ).get(id).source,
      id,
    );
    assert.equal(record(await save(winner), source, id).attempts, 1);
    await click(winner, "#r42-abandon");
    await wait(winner, "#guide-session");
    assert.equal(await openItem(winner), id);
    await fill(winner, id, true);
    await submit(winner);
    await wait(winner, feedback);
    const evidence = record(await save(winner), source, id);
    assert.equal(evidence.attempts, 2);
    assert.equal(evidence.correct, 1);
    ok(
      "two tabs competing for one attempt, then a deliberate new attempt after a wrong answer",
    );
  } finally {
    await c.close();
  }
}
async function unavailableOffline() {
  const { c, p } = await tab();
  try {
    await go(p, "mi-ruta/objetivos", "#guide-goals");
    const before = await save(p);
    await c.setOffline(true);
    await p.evaluate(() => {
      location.hash = "mi-ruta/sesion/identity~all";
    });
    await wait(p, "#guide-retry");
    await p
      .getByRole("link", { name: "Explorar academias", exact: true })
      .click();
    await wait(p, ".thematic-academy");
    assert.deepEqual(await save(p), before);
    ok(
      "offline before preparation, absent delivery and continued access to the loaded academy",
    );
  } finally {
    await c.close();
  }
}
async function modalities() {
  const { c, p } = await tab();
  try {
    await go(p, "mi-ruta/tema/identity", "#guide-session");
    const cases = await p.evaluate(async (head) => {
      const r = await (
        await import("./learning/activity-registry.mjs")
      ).loadActivityRegistry();
      const bytes = (
        await fetch("./learning/delivery/" + head + "/R3_THEMATIC_PLAN.json.gz")
      ).body.pipeThrough(new DecompressionStream("gzip"));
      const { themes } = await new Response(bytes).json();
      const examples = [];
      for (const kind of [
        "all_pairs",
        "token_sequence",
        "normalized_exact",
        "legacy-written",
      ]) {
        let found;
        for (const t of themes) {
          const e = t.catalogueTaskIds
            .map((id) => r.get(id))
            .find(
              (e) =>
                !e.isAssessment &&
                e.assessmentMode === "automatic" &&
                (kind === "legacy-written"
                  ? e.source === "legacy" && e.task.kind === "write"
                  : e.task.grading === kind &&
                    (kind !== "normalized_exact" || e.task.answers.length > 1)),
            );
          if (e) {
            found = { kind, theme: t.id, id: e.id, source: e.source };
            break;
          }
        }
        if (found) examples.push(found);
      }
      return examples;
    }, evidence.head);
    assert.equal(cases.length, 4);
    for (const ex of cases) {
      await seed(p, ex.id);
      assert.equal(await openItem(p, ex.theme), ex.id);
      await fill(p, ex.id, true, true);
      await submit(p);
      await wait(p, feedback);
      assert.equal(record(await save(p), ex.source, ex.id).last, true);
      await click(p, "#r42-abandon");
      await wait(p, "#guide-session");
    }
    ok(
      "original controls and feedback for pairs, tokens, authored written alternatives and historical written normalization",
    );
  } finally {
    await c.close();
  }
}
async function edgeStates() {
  const { c, p } = await tab();
  try {
    const theme = "identity";
    await go(p, "mi-ruta/tema/" + theme, "#guide-session");
    const ids = await p.evaluate(async (head) => {
      const bytes = (
        await fetch("./learning/delivery/" + head + "/R3_THEMATIC_PLAN.json.gz")
      ).body.pipeThrough(new DecompressionStream("gzip"));
      const r = await (
        await import("./learning/activity-registry.mjs")
      ).loadActivityRegistry();
      return (await new Response(bytes).json()).themes
        .find((t) => t.id === "identity")
        .catalogueTaskIds.map((id) => r.get(id))
        .filter(
          (e) =>
            e.assessmentMode === "automatic" &&
            !e.isAssessment &&
            e.skill === "listening",
        )
        .map((e) => ({ id: e.id, source: e.source }));
    }, evidence.head);
    for (const remaining of [0, 2]) {
      await p.evaluate(
        async ({ ids, remaining }) => {
          const s = await import("./store.js"),
            learning = {};
          for (const e of ids.slice(remaining)) {
            const ns =
              e.source === "bank"
                ? "curriculumBank"
                : e.source === "batch01" || e.source === "sideQuests"
                  ? "curriculumBatch01"
                  : "unifiedEvidence";
            (learning[ns] ??= { tasks: {} }).tasks[e.id] = {
              attempts: 1,
              correct: 1,
              last: true,
              mode: "auto",
              at: Date.now(),
              source: e.source,
            };
          }
          s.importSave({ version: 1, learning });
        },
        { ids, remaining },
      );
      const before = await save(p);
      await go(p, "mi-ruta/sesion/identity~listening", ".r42 .panel");
      if (!remaining) {
        await p
          .getByText("No hay actividades disponibles", { exact: false })
          .waitFor();
        await scan(p, "vacío", 390);
      } else {
        assert.equal(await p.locator(".r42 ol li").count(), 2);
        await click(p, "#r42-start");
        await wait(p, practice);
        await click(p, "#r42-abandon");
        await wait(p, "#guide-session");
      }
      assert.deepEqual(await save(p), before);
      await go(p, "mi-ruta/tema/identity", "#guide-session");
    }
    ok("zero and two-item visible plans with no fill or v1 write");
  } finally {
    await c.close();
  }
  for (const width of [390, 768, 1280]) {
    const { c, p } = await tab(width);
    try {
      await go(p, "mi-ruta/sesion/past~all", "#r42-start");
      await scan(p, "preparación " + width, width);
      await p.keyboard.press("Tab");
      assert.ok(
        await p.evaluate(() => document.activeElement !== document.body),
      );
      if (width === 1280) await shot(p, "06-preparacion-escritorio");
      await click(p, "#r42-start");
      await wait(p, practice);
      await scan(p, "actividad " + width, width);
    } finally {
      await c.close();
    }
  }
  ok("keyboard focus and axe/geometry at 320, 390, 768 and 1280 pixels");
}
async function integrity() {
  for (const mode of ["after-assessment", "pin", "no-resources", "mixed"]) {
    const { c, p } = await tab();
    try {
      const before = await save(p);
      if (mode === "after-assessment") {
        const id = await openItem(p);
        await p.evaluate(async (id) => {
          const r = await (
              await import("./learning/activity-registry.mjs")
            ).loadActivityRegistry(),
            t = r.get(id).task;
          const original = performance.measure.bind(performance);
          performance.measure = (n, ...args) => {
            if (n === "eo-r42-assessment") t.prompt += " altered test fixture";
            return original(n, ...args);
          };
        }, id);
        await fill(p, id, true);
        await submit(p);
        await wait(p, "#r42-recheck");
        assert.deepEqual(await save(p), before);
      } else {
        if (mode === "pin")
          await p.evaluate(() => {
            document.querySelector("meta[name=eo-guided-candidate]").content =
              "invalid";
          });
        else
          await p.route(
            "**/learning/delivery/**/" +
              (mode === "mixed"
                ? "R34_EXPORT_MANIFEST.json"
                : "R34_AUDIO.json.gz"),
            (r) =>
              mode === "mixed"
                ? r.fulfill({ status: 200, body: "{}" })
                : r.abort(),
          );
        await go(p, "mi-ruta/sesion/past~all", "#guide-retry");
        assert.equal(await p.locator(form).count(), 0);
        await p
          .getByRole("link", { name: "Explorar academias", exact: true })
          .click();
        await wait(p, ".thematic-academy");
        assert.deepEqual(await save(p), before);
      }
      ok("identity and manual navigation " + mode);
    } finally {
      await c.close();
    }
  }
}
async function offline() {
  const { c, p } = await tab();
  try {
    await go(p, "progreso", "#offline-prepare");
    await click(p, "#offline-prepare:enabled");
    await p
      .getByText("Paquete offline preparado:", { exact: false })
      .waitFor({ timeout: 150000 });
    await p.waitForFunction(() => !!navigator.serviceWorker.controller);
    await c.setOffline(true);
    await p.reload();
    const id = await openItem(p, "past");
    await fill(p, id, true);
    await submit(p);
    await wait(p, feedback);
    const stored = await save(p);
    await p.reload();
    await wait(p, "#r42-resume");
    await click(p, "#r42-resume");
    await wait(p, "#r42-next");
    assert.deepEqual(await save(p), stored);
    await p.evaluate(async (head) => {
      const cache = await caches.open(
        (await caches.keys()).find((n) =>
          n.startsWith("english-odyssey-offline:"),
        ),
      );
      await cache.put(
        new URL(
          "learning/delivery/" + head + "/R34_AUDIO.json.gz",
          location.href,
        ),
        new Response("corrupt"),
      );
    }, evidence.head);
    await p.reload();
    await wait(p, "#guide-retry");
    assert.equal(await p.locator(form).count(), 0);
    assert.deepEqual(await save(p), stored);
    await p
      .getByRole("link", { name: "Explorar academias", exact: true })
      .click();
    await wait(p, ".thematic-academy");
    await c.setOffline(false);
    await go(p, "mi-ruta/sesion/continuar", "#r42-resume");
    assert.deepEqual(await save(p), stored);
    ok(
      "explicit full offline pack, offline practice and reload, missing/corrupt bytes, manual academy and online repair",
    );
  } finally {
    await c.close();
  }
}
const round = (n) => Math.round(n * 10) / 10;
const timed = async (fn) => {
  const start = performance.now();
  await fn();
  return round(performance.now() - start);
};
async function risk() {
  for (const limited of [false, true])
    for (let n = 0; n < 3; n++)
      for (const site of n % 2
        ? ["candidate", "baseline"]
        : ["baseline", "candidate"]) {
        const c = await browser.newContext({
          viewport: { width: 390, height: 844 },
          serviceWorkers: "block",
        });
        const p = await c.newPage();
        p.setDefaultTimeout(75000);
        try {
          const cdp = await c.newCDPSession(p);
          await cdp.send("Network.enable");
          await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
          await go(p, "inicio", "main h1", site);
          const startup = await p.evaluate(() => {
            const entries = performance.getEntriesByType("resource");
            const nav = performance.getEntriesByType("navigation")[0];
            return {
              requests: entries.length,
              bytes: entries.reduce((n, x) => n + x.transferSize, 0),
              load: nav.loadEventEnd,
              early: entries.filter((e) =>
                /learning\/delivery|bank-model\.mjs|\.mp3$/.test(e.name),
              ).length,
            };
          });
          assert.equal(startup.early, 0);
          if (limited)
            await cdp.send("Network.emulateNetworkConditions", {
              offline: false,
              latency: 150,
              downloadThroughput: 200000,
              uploadThroughput: 93750,
              connectionType: "cellular3g",
            });
          for (const temperature of ["cold", "warm"]) {
            await go(p, "mi-ruta/objetivos", "#guide-goals", site);
            await p.evaluate(() => performance.clearResourceTimings());
            const heapBefore = (await cdp.send("Runtime.getHeapUsage"))
              .usedSize;
            const gateMs = await timed(async () => {
              await go(p, "mi-ruta/plan", ".guide-phase", site);
            });
            const heapAfter = (await cdp.send("Runtime.getHeapUsage")).usedSize;
            const transfer = await p.evaluate(() => {
              const entries = performance
                .getEntriesByType("resource")
                .filter((e) => e.name.includes("/learning/delivery/"));
              return {
                requests: entries.length,
                body: entries.reduce((v, e) => v + e.encodedBodySize, 0),
                bytes: entries.reduce((v, e) => v + e.transferSize, 0),
              };
            });
            assert.equal(transfer.requests, temperature === "cold" ? 23 : 0);
            const sample = {
              site,
              profile: limited ? "limited" : "normal",
              temperature,
              n: n + 1,
              gateMs,
              heapBefore,
              heapAfter,
              transfer,
              startup,
            };
            if (site === "candidate") {
              await go(p, "mi-ruta/tema/identity", "#guide-session");
              sample.sessionOpenMs = await timed(async () => {
                await click(p, "#guide-session");
                await wait(p, "#r42-start");
              });
              sample.itemMs = await timed(async () => {
                await click(p, "#r42-start");
                await wait(p, practice);
              });
              const id = await $(p, practice).getAttribute(
                "data-session-activity",
              );
              await fill(p, id, false);
              sample.submitToFeedbackMs = await timed(async () => {
                await submit(p);
                await wait(p, feedback);
              });
              Object.assign(
                sample,
                await p.evaluate(() => ({
                  assessmentMs: performance
                    .getEntriesByName("eo-r42-assessment")
                    .at(-1).duration,
                  feedbackMs: performance
                    .getEntriesByName("eo-r42-feedback")
                    .at(-1).duration,
                })),
              );
              await click(p, "#r42-abandon");
              await wait(p, "#guide-session");
            }
            evidence.samples.push(sample);
            console.log("R42 PERF " + JSON.stringify(sample));
          }
        } finally {
          await c.close();
        }
      }
  ok(
    "three fresh comparisons per build/network, cold and warm, distinct gate/session/item/assessment/feedback/heap measurements",
  );
}
async function personalization() {
  const {c,p}=await tab(390,'candidate',true);
  try {
    await p.evaluate(()=>localStorage.setItem('englishOdyssey.guidance.ui.v1',JSON.stringify({version:1,goals:['travel'],draft:['work'],confirmed:true,theme:'past',preparation:'initial'})));
    const before=await save(p);
    await go(p,'mi-ruta/tema/past','#guide-preparation');
    await wait(p,'.guide-empty');
    assert.equal(await p.locator('[data-guide-preview]').count(),0);
    assert.equal(await p.locator('#guide-preparation').inputValue(),'initial');
    await shot(p,'r43-01-pasado-fundamentos');
    const t=performance.now();
    await p.locator('#guide-preparation').selectOption('all');
    await wait(p,'[data-guide-preview]');
    const preview=await p.locator('[data-guide-preview]').evaluateAll(nodes=>nodes.map(x=>x.dataset.guidePreview));
    assert.deepEqual(preview,['culture-heritage-display-g1','culture-heritage-display-g2','culture-heritage-display-l1']);
    evidence.r43={previewSwitchMs:round(performance.now()-t),pastInitial:0,pastAll:preview};
    await click(p,'#guide-session');await wait(p,'#r42-start');
    assert.equal(await p.locator('.r42 ol li').count(),5);
    await click(p,'#r42-start');await wait(p,practice);
    const original=await p.evaluate(k=>localStorage.getItem(k),key);
    const cp=JSON.parse(original).data;
    assert.equal(cp.version,2);assert.equal(cp.profile,'all');assert.equal(cp.policy,'R4.3-1');assert.deepEqual(cp.ids.slice(0,3),preview);
    await p.evaluate(async()=>{const {remember}=await import('./learning/guided-preferences.mjs');remember({preparation:'initial'});});
    await fill(p,cp.ids[0],false);await submit(p);await wait(p,'#r42-recheck');
    assert.match(await p.locator('[role="alert"]').innerText(),/preparación elegida ha cambiado/);
    assert.deepEqual(await save(p),before);assert.equal(await p.evaluate(k=>localStorage.getItem(k),key),original);
    await shot(p,'r43-02-perfil-cambiado');
    await p.reload();await wait(p,'#r42-recheck');assert.equal(await p.locator(form).count(),0);
    await click(p,'#r42-abandon');await wait(p,'#guide-preparation');await wait(p,'.guide-empty');
    assert.deepEqual(await save(p),before);
    for(const width of [320,390,768,1280]){
      await p.setViewportSize({width,height:844});await go(p,'mi-ruta/tema/identity','#guide-preparation');
      await scan(p,'R4.3 preparación '+width,width);
      await p.locator('#guide-preparation').selectOption('Pre-A1');
      await wait(p,'[data-guide-preview]');
      await click(p,'#guide-preparation-reset');
      assert.equal(await p.locator('#guide-preparation').inputValue(),'initial');
    }
    await p.reload();await wait(p,'#guide-preparation');
    assert.equal(await p.locator('#guide-preparation').inputValue(),'initial');
    assert.deepEqual(await save(p),before);
    ok('R4.3 initial past empty, explicit exploration, shared prefix, authenticated profile and non-replay, reset, reload and responsive');
  }finally{await c.close();}
}
try {
  await personalization();
  await parity();
  await lifecycle();
  await journalFaults();
  await concurrentSubmissions();
  await modalities();
  await edgeStates();
  await integrity();
  await offline();
  await unavailableOffline();
  await risk();
  assert.deepEqual(errors, [], "unhandled learner-page errors");
  evidence.complete = true;
} catch (error) {
  evidence.failure = String(error.stack || error);
  throw error;
} finally {
  await writeFile(
    join(out, "r42-browser.json"),
    JSON.stringify(evidence, null, 2) + "\n",
  );
  await browser.close();
  await new Promise((r) => server.close(r));
}
