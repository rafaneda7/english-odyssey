// Real packaged site served below a subpath. Only deliberate failure cases intercept bytes.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createServer } from "node:http";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve, sep, extname, join } from "node:path";
import { chromium } from "playwright";

const candidate = resolve(process.env.EO_DIST || "candidate/site");
const out = resolve(process.env.EO_EVIDENCE || "r41-evidence");
const release = JSON.parse(
  await readFile(resolve(candidate, "../RELEASE_MANIFEST.json")),
);
const head = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
const baseline = "d6cbbb58a6c02bf122a406e58dd6b09bd1763594";
assert.equal(release.sourceCommit, head);
await mkdir(out, { recursive: true });
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".png": "image/png",
};
const oldFiles = new Map();
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    const m = /^\/(candidate|baseline)\/(.*)$/.exec(path);
    if (!m) throw Error();
    const relative = decodeURIComponent(m[2] || "index.html");
    const file = resolve(candidate, relative);
    assert.ok(file.startsWith(candidate + sep));
    let body;
    if (m[1] === "candidate") body = await readFile(file);
    else {
      if (!oldFiles.has(relative))
        oldFiles.set(
          relative,
          execFileSync("git", ["show", baseline + ":dist/" + relative]),
        );
      body = oldFiles.get(relative);
    }
    res.writeHead(200, {
      "Content-Type": mime[extname(file)] || "application/octet-stream",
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
const base = origin + "/candidate/";
const url = (route) => base + "index.html#" + route;
const evidence = {
  head,
  baseline,
  runtimeManifestSha256: createHash("sha256")
    .update(await readFile(resolve(candidate, "../RELEASE_MANIFEST.json")))
    .digest("hex"),
  identity: release.guidance,
  tests: [],
  axe: [],
  layout: [],
  performance: {},
};
const pass = (name) => {
  evidence.tests.push(name);
  console.log("PASS R4.1 " + name);
};
const round = (value) => Math.round(value * 10) / 10;
const snap = async (p, name) => {
  await p.screenshot({
    path: join(out, name + ".png"),
    animations: "disabled",
  });
};
const nav = async (p, route, selector) => {
  await p.goto(url(route));
  await p.locator(selector).first().waitFor();
};
const saveSnapshot = (p) =>
  p.evaluate(async () => {
    const store = await import("./store.js");
    return {
      disk: localStorage.getItem("englishOdyssey.save.v1"),
      export: store.exportSave(),
      xp: store.xp(),
    };
  });
async function axe(p, label) {
  if (!(await p.evaluate(() => !!window.axe)))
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
      incomplete: r.incomplete.map((i) => i.id),
    };
  });
  evidence.axe.push({ label, ...result });
  assert.deepEqual(result.violations, [], label);
}
async function layout(p, label) {
  const size = await p.evaluate(() => ({
    width: innerWidth,
    doc: document.documentElement.scrollWidth,
    targets: [
      ...document.querySelectorAll(
        ".guided .btn,.guided select,.goal-choice,.guide-resource",
      ),
    ].map((e) => [e.offsetWidth, e.offsetHeight]),
  }));
  assert.ok(
    size.doc <= size.width + 1,
    label + " horizontal overflow " + JSON.stringify(size),
  );
  assert.ok(
    size.targets.every(([w, h]) => w >= 24 && h >= 24),
    label + " touch dimensions",
  );
  evidence.layout.push({
    label,
    width: size.width,
    documentWidth: size.doc,
    controls: size.targets.length,
  });
}
const newTab = async (options = {}) => {
  const c = await browser.newContext({
    viewport: { width: 1280, height: 840 },
    ...options,
  });
  // Preserve the accepted pre-R4.3 unrestricted regression in explicit exploration mode.
  await c.addInitScript(() => {
    try {const k='englishOdyssey.guidance.ui.v1';if(localStorage.getItem(k)===null)localStorage.setItem(k,JSON.stringify({version:1,goals:[],draft:null,confirmed:false,theme:'',preparation:'all'}));}catch{}
  });
  const p = await c.newPage();
  p.setDefaultTimeout(25000);
  return [c, p];
};
const historic = {
  version: 1,
  name: "Viajera de prueba",
  locale: "gb",
  level: "A2",
  quest: 3,
  completed: { "first-hello": 100 },
  attempts: { "first-hello": { right: 4, total: 4 } },
  exam: { B1: 90 },
  learning: {
    foreign: { keep: [true, "ñ"] },
    curriculumBank: {
      tasks: {
        "deep-present-simple-g1": {
          attempts: 3,
          correct: 3,
          last: true,
          mode: "auto",
          at: 10,
        },
      },
    },
  },
};
let browser;
try {
  browser = await chromium.launch({ headless: true });
  evidence.chromium = browser.version();
  const [ctx, page] = await newTab({ serviceWorkers: "block" });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await nav(page, "inicio", ".hero");
  const initial = await saveSnapshot(page);
  await page
    .getByRole("link", { name: "Preparar mi ruta", exact: true })
    .click();
  const travel = page.locator('input[value="travel"]');
  await travel.waitFor();
  assert.equal(
    await page.evaluate(
      () =>
        performance
          .getEntriesByType("resource")
          .filter(
            (e) =>
              e.name.includes("/delivery/") ||
              e.name.endsWith("bank-model.mjs") ||
              e.name.endsWith(".mp3"),
          ).length,
    ),
    0,
  );
  await travel.focus();
  await page.keyboard.press("Space");
  assert.ok(await travel.isChecked());
  assert.ok(
    await travel.evaluate(
      (el) =>
        el.matches(":focus-visible") &&
        getComputedStyle(el).outlineStyle !== "none",
    ),
  );
  await page.locator('input[value="work"]').check();
  await page.reload();
  assert.ok(await travel.isChecked());
  await axe(page, "objetivos");
  await layout(page, "objetivos");
  await snap(page, "01-objetivos");
  await page.getByRole("button", { name: "Ver mi ruta" }).click();
  await page.locator("#guide-confirm").waitFor();
  assert.match(await page.locator(".guide-start h2").innerText(), /Viajes/);
  assert.equal(await page.locator(".guide-card").count(), 10);
  await axe(page, "vista previa");
  await snap(page, "02-ruta");
  await page.locator("#guide-confirm").click();
  await page.locator("[data-guide-preview]").first().waitFor();
  assert.match(await page.locator("h1").innerText(), /Viajes/);
  await axe(page, "tema");
  await snap(page, "03-tema");
  const comparison = await page.evaluate(async () => {
    const { loadActivityRegistry } = await import(
      "./learning/activity-registry.mjs"
    );
    const registry = await loadActivityRegistry();
    const items = [...document.querySelectorAll("[data-guide-preview]")];
    return items.map((el) => {
      const e = registry.get(el.dataset.guidePreview);
      return [
        e.assessmentMode,
        e.isAssessment,
        el.querySelector("p").textContent === e.task.prompt,
      ];
    });
  });
  assert.ok(
    comparison.length &&
      comparison.every((x) => JSON.stringify(x) === '["automatic",false,true]'),
  );
  const material = page.locator("[data-guide-preview] a").first();
  const dest = await material.getAttribute("href");
  await material.click();
  await page.waitForURL("**/" + "index.html" + dest);
  await page.locator("h1").waitFor();
  await page.goBack();
  await page.locator("[data-guide-preview]").first().waitFor();
  await page.reload();
  await page.locator("[data-guide-preview]").first().waitFor();
  await page
    .locator(".guided")
    .getByRole("link", { name: "Editar objetivos" })
    .click();
  await travel.uncheck();
  await page.getByRole("button", { name: "Ver mi ruta" }).click();
  await page.locator("#guide-confirm").click();
  await page.locator("[data-guide-preview]").first().waitFor();
  assert.match(await page.locator("h1").innerText(), /Trabajo/);
  await nav(page, "inicio", ".hero");
  await page.getByRole("link", { name: "Continuar aprendiendo" }).click();
  await page.locator("[data-guide-preview]").first().waitFor();
  assert.match(await page.locator("h1").innerText(), /Trabajo/);
  assert.deepEqual(await saveSnapshot(page), initial);
  pass(
    "first visit, keyboard, edit, confirm, canonical prompts, manual material, back, reload and continue without v1 writes",
  );
  for (const [w, h] of [
    [320, 700],
    [390, 844],
    [768, 1024],
    [1280, 840],
  ]) {
    await page.setViewportSize({ width: w, height: h });
    for (const [step, selector] of [
      ["objetivos", "#guide-goals"],
      ["plan", ".guide-card"],
      ["tema/past", "#guide-previews li"],
    ]) {
      await nav(page, "mi-ruta/" + step, selector);
      await layout(page, step + " " + w);
      if (w === 320) {
        await axe(page, step + " 320");
        if (step === "tema/past") await snap(page, "04-movil-320");
      }
    }
  }
  pass("responsive 320/390/768/1280 and automated accessibility");
  await nav(page, "mi-ruta/objetivos", "#guide-goals");
  await page.getByRole("link", { name: "Saltar y explorar academias" }).click();
  await page.locator(".thematic-academy").waitFor();
  assert.deepEqual(await saveSnapshot(page), initial);
  assert.deepEqual(errors, []);
  await ctx.close();
  const [old, op] = await newTab();
  await old.addInitScript((s) => {
    if (!localStorage.getItem("englishOdyssey.save.v1"))
      localStorage.setItem("englishOdyssey.save.v1", JSON.stringify(s));
  }, historic);
  await nav(op, "mi-ruta", ".guided");
  await op.getByRole("link", { name: "Continuar mi lección" }).click();
  await op.locator(".lesson-panel").waitFor();
  const oldBefore = await saveSnapshot(op);
  await nav(op, "mi-ruta/tema/routines", "#guide-previews li");
  assert.deepEqual(await saveSnapshot(op), oldBefore);
  await nav(op, "progreso", "#import");
  const imported = { ...historic, name: "Partida importada", quest: 2 };
  await op
    .locator("#import-file")
    .setInputFiles({
      name: "partida.json",
      mimeType: "application/json",
      buffer: Buffer.from(JSON.stringify(imported)),
    });
  await op.locator("#confirm-load").click();
  await op.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("englishOdyssey.save.v1")).name ===
      "Partida importada",
  );
  const afterImport = await saveSnapshot(op);
  assert.deepEqual(
    afterImport.export.learning.foreign,
    historic.learning.foreign,
  );
  await nav(op, "mi-ruta/objetivos", "#guide-goals");
  await op.locator('input[value="work"]').check();
  await op.getByRole("button", { name: "Ver mi ruta" }).click();
  await op.locator("#guide-confirm").click();
  await op.locator("[data-guide-preview]").first().waitFor();
  await op.reload();
  await op.locator("[data-guide-preview]").first().waitFor();
  assert.deepEqual(await saveSnapshot(op), afterImport);
  await old.close();
  pass("old and UI-imported v1 saves, XP, nested evidence and preferences");

  const [mixed, mp] = await newTab();
  const stamp = Date.now();
  const mixedSave = {
    ...historic,
    learning: {
      curriculumBank: {
        tasks: {
          "skills-event-invitation-l1": {
            attempts: 1,
            correct: 1,
            last: true,
            mode: "auto",
            at: stamp,
          },
          "skills-event-invitation-l2": {
            attempts: 1,
            correct: 1,
            last: true,
            mode: "self",
            at: stamp,
          },
          "production-personal-card-p7": {
            attempts: 1,
            correct: 1,
            last: true,
            mode: "self",
            at: stamp,
          },
        },
      },
    },
  };
  await mixed.addInitScript(
    (s) => localStorage.setItem("englishOdyssey.save.v1", JSON.stringify(s)),
    mixedSave,
  );
  await nav(mp, "mi-ruta/tema/future", "#guide-previews li");
  const mpBefore = await saveSnapshot(mp);
  await mp.locator("#guide-skill").selectOption("listening");
  await mp.locator(".guide-empty").waitFor();
  assert.equal(await mp.locator("[data-guide-preview]").count(), 0);
  assert.match(await mp.locator(".guide-evidence").innerText(), /1 actividad/);
  await axe(mp, "vista vacía con evidencia mixta");
  assert.deepEqual(await saveSnapshot(mp), mpBefore);
  await mixed.close();
  pass(
    "empty recommendation scope, compatible evidence retained, incompatible and self records excluded",
  );
  for (const failure of ["quota", "denied"]) {
    const [context, p] = await newTab();
    await context.addInitScript((mode) => {
      const target = "englishOdyssey.guidance.ui.v1";
      const get = Storage.prototype.getItem,
        set = Storage.prototype.setItem;
      if (mode === "denied")
        Storage.prototype.getItem = function (k) {
          if (k === target)
            throw new DOMException("Unavailable", "SecurityError");
          return get.call(this, k);
        };
      Storage.prototype.setItem = function (k, v) {
        if (k === target)
          throw new DOMException(
            "Unavailable",
            mode === "quota" ? "QuotaExceededError" : "SecurityError",
          );
        return set.call(this, k, v);
      };
    }, failure);
    await nav(p, "mi-ruta/objetivos", "#guide-goals");
    const before = await saveSnapshot(p);
    await p.locator('input[value="work"]').check();
    await p
      .locator("#guide-storage")
      .getByText(/durante esta visita/)
      .waitFor();
    await p.getByRole("button", { name: "Ver mi ruta" }).click();
    await p.locator("#guide-confirm").click();
    await p.locator("#guide-previews li").first().waitFor();
    assert.match(await p.locator("h1").innerText(), /Trabajo/);
    assert.deepEqual(await saveSnapshot(p), before);
    await context.close();
  }
  pass(
    "preferences unavailable or quota exhausted, memory fallback with intact save",
  );
  for (const fault of [
    "missing-pin",
    "mixed-executable",
    "wrong-descriptor",
    "old-manifest",
    "missing-contract",
    "damaged-payload",
    "interrupted",
  ]) {
    const [context, p] = await newTab({ serviceWorkers: "block" });
    let failing = true;
    await context.route("**/*", async (r) => {
      const path = new URL(r.request().url()).pathname;
      if (!failing) return r.continue();
      if (
        (fault === "missing-pin" && path.endsWith("index.html")) ||
        (fault === "mixed-executable" && path.endsWith("guided-bootstrap.mjs"))
      ) {
        const response = await r.fetch();
        const body = (await response.text()).replace(
          release.guidance.commit + "." + release.guidance.descriptorSha256,
          fault === "missing-pin"
            ? ""
            : baseline + "." + release.guidance.descriptorSha256,
        );
        return r.fulfill({ response, body });
      }
      if (
        (fault === "wrong-descriptor" && path.endsWith("identity.json")) ||
        (fault === "old-manifest" && path.endsWith("R34_EXPORT_MANIFEST.json"))
      ) {
        const response = await r.fetch();
        return r.fulfill({
          response,
          body: (await response.text()).replace(head, baseline),
        });
      }
      if (
        fault === "missing-contract" &&
        path.endsWith("R36_R4_CONTRACT.json.gz")
      )
        return r.fulfill({ status: 404, body: "" });
      if (fault === "damaged-payload" && path.endsWith("R3_MODULE_MAP.json.gz"))
        return r.fulfill({ body: Buffer.from("incomplete") });
      if (
        fault === "interrupted" &&
        path.endsWith("R3_ACTIVITY_MATRIX.jsonl.gz")
      )
        return r.abort("failed");
      return r.continue();
    });
    await p.goto(
      base +
        "index.html?expectedCommit=" +
        head +
        "&expectedManifestSha256=" +
        release.guidance.manifestSha256 +
        "#mi-ruta/tema/past",
    );
    await p.locator("#guide-retry").waitFor();
    assert.equal(await p.locator("[data-guide-preview]").count(), 0);
    if (fault === "missing-pin") {
      await axe(p, "error de carga");
      await snap(p, "05-acceso-manual");
    }
    await p
      .locator(".guided")
      .getByRole("link", { name: "Explorar academias" })
      .click();
    await p.locator(".thematic-academy").waitFor();
    await p.getByRole("link", { name: "Mi ruta", exact: true }).last().click();
    await p.locator(".guided").waitFor();
    await nav(p, "mi-ruta/tema/past", "#guide-retry");
    failing = false;
    if (["missing-pin", "mixed-executable"].includes(fault)) await p.reload();
    else await p.locator("#guide-retry").click();
    await p.locator("#guide-previews li").first().waitFor();
    await context.close();
  }
  pass(
    "missing authority, mixed runtime, substituted descriptor/manifest, missing contract, corruption, interruption, manual exit and retry",
  );
  const [race, rp] = await newTab({ serviceWorkers: "block" });
  let releaseDelay;
  const hold = new Promise((r) => {
    releaseDelay = r;
  });
  await rp.route("**/identity.json", async (r) => {
    await hold;
    await r.continue().catch(() => {});
  });
  await rp.goto(url("mi-ruta/tema/past"));
  const loading = rp.locator("#guide-loading-status");
  await loading.waitFor();
  assert.equal(await loading.getAttribute("role"), "status");
  assert.equal(await loading.textContent(), "Descargando los materiales de tu ruta…");
  assert.equal(await rp.locator("[data-guide-preview]").count(), 0);
  await axe(rp, "carga");
  await rp
    .locator(".guided")
    .getByRole("link", { name: "Explorar academias" })
    .click();
  releaseDelay();
  await rp.locator(".thematic-academy").waitFor();
  await nav(rp, "mi-ruta/tema/past", "#guide-previews li");
  const undo = await rp.evaluate(async () => {
    const r = await (
      await import("./learning/activity-registry.mjs")
    ).loadActivityRegistry();
    const entry = r.get("deep-present-simple-g1");
    const old = entry.task.prompt;
    entry.task.prompt += " synthetic";
    return old;
  });
  await rp.locator("#guide-skill").selectOption("grammar");
  await rp.locator("#guide-retry").waitFor();
  assert.equal(await rp.locator("[data-guide-preview]").count(), 0);
  await rp.evaluate(async (original) => {
    const r = await (
      await import("./learning/activity-registry.mjs")
    ).loadActivityRegistry();
    r.get("deep-present-simple-g1").task.prompt = original;
  }, undo);
  await rp
    .getByRole("link", { name: "Explorar academias", exact: true })
    .click();
  await rp.locator(".thematic-academy").waitFor();
  await rp.evaluate(() => {
    location.hash = "mi-ruta/tema/past";
  });
  await rp.locator("#guide-retry").waitFor();
  await rp.locator("#guide-retry").click();
  await rp.locator("#guide-previews li").first().waitFor();
  await race.close();
  pass(
    "navigation cancellation and persistent canonical invalidation until explicit reopen",
  );

  const [offline, off] = await newTab();
  await nav(off, "progreso", "#offline-prepare");
  await off.locator("#offline-prepare:enabled").click();
  await off
    .getByText("Paquete offline preparado:", { exact: false })
    .waitFor({ timeout: 150000 });
  await off.waitForFunction(() => !!navigator.serviceWorker.controller);
  await offline.setOffline(true);
  await off.goto(url("mi-ruta/tema/future"));
  await off.locator("#guide-previews li").first().waitFor();
  await off.reload();
  await off.locator("#guide-previews li").first().waitFor();
  const badPath = "learning/delivery/" + head + "/R34_AUDIO.json.gz";
  await off.evaluate(async (path) => {
    const cache = await caches.open(
      (await caches.keys()).find((n) =>
        n.startsWith("english-odyssey-offline:"),
      ),
    );
    await cache.put(
      new URL(path, location.href),
      new Response("wrong revision"),
    );
  }, badPath);
  await off.reload();
  await off.locator("#guide-retry").waitFor();
  await off
    .getByRole("link", { name: "Explorar academias", exact: true })
    .click();
  await off.locator(".thematic-academy").waitFor();
  await offline.setOffline(false);
  await nav(off, "mi-ruta/tema/future", "#guide-previews li");
  await offline.close();
  pass(
    "explicit offline pack, offline reload, corrupt cached payload, manual access and network repair",
  );

  const perf = evidence.performance;
  perf.startup = { baseline: [], candidate: [] };
  for (let i = 0; i < 3; i++)
    for (const site of ["baseline", "candidate"]) {
      const [c, p] = await newTab({ serviceWorkers: "block" });
      await p.goto(origin + "/" + site + "/index.html#inicio");
      await p.locator(".hero").waitFor();
      const sample = await p.evaluate(() => {
        const n = performance.getEntriesByType("navigation")[0],
          r = performance.getEntriesByType("resource");
        return {
          domMs: n.domContentLoadedEventEnd,
          loadMs: n.loadEventEnd,
          transferBytes:
            n.transferSize + r.reduce((sum, e) => sum + e.transferSize, 0),
          requests: r.length,
          early: r.filter((e) =>
            /\/delivery\/|bank-model\.mjs|\.mp3$/.test(e.name),
          ).length,
        };
      });
      assert.equal(sample.early, 0);
      perf.startup[site].push(sample);
      await c.close();
    }
  for (const limited of [false, true]) {
    const [c, p] = await newTab({
      viewport: { width: 390, height: 844 },
      serviceWorkers: "block",
    });
    const cdp = await c.newCDPSession(p);
    await cdp.send("Performance.enable");
    await cdp.send("Network.enable");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    if (limited)
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 150,
        downloadThroughput: 200000,
        uploadThroughput: 93750,
        connectionType: "cellular3g",
      });
    await p.goto(url("mi-ruta/objetivos"), { timeout: 120000 });
    await p.locator("#guide-goals").waitFor();
    const heap = async () =>
      Object.fromEntries(
        (await cdp.send("Performance.getMetrics")).metrics.map((m) => [
          m.name,
          m.value,
        ]),
      ).JSHeapUsedSize;
    const beforeHeap = await heap();
    const t = performance.now();
    await p.getByRole("button", { name: "Ver mi ruta" }).click();
    await p.locator("#guide-confirm").waitFor({ timeout: 180000 });
    const openMs = round(performance.now() - t),
      afterHeap = await heap();
    const start = performance.now();
    await p.locator("#guide-confirm").click();
    await p.locator("#guide-previews li").first().waitFor();
    const navigationMs = round(performance.now() - start);
    const samples = await p.evaluate(async () => {
      const { getGuidance } = await import("./learning/guided-bootstrap.mjs");
      const { state } = await import("./store.js");
      const view = await getGuidance(new AbortController().signal);
      const times = [];
      for (let i = 0; i < 20; i++) {
        const t = performance.now();
        view.preview("identity", state);
        times.push(performance.now() - t);
      }
      return times.sort((a, b) => a - b);
    });
    const network = await p.evaluate(() => {
      const resources = performance
        .getEntriesByType("resource")
        .filter((r) => r.name.includes("/delivery/"));
      return {
        deliveryRequests: resources.length,
        deliveryTransferBytes: resources.reduce(
          (a, r) => a + r.transferSize,
          0,
        ),
        deliveryBodyBytes: resources.reduce((a, r) => a + r.encodedBodySize, 0),
      };
    });
    assert.equal(network.deliveryRequests, 23);
    perf[limited ? "limited" : "normal"] = {
      viewport: "390x844",
      latencyMs: limited ? 150 : 0,
      downloadBytesPerSecond: limited ? 200000 : null,
      openMs,
      navigationMs,
      previewMs: {
        n: samples.length,
        min: round(samples[0]),
        median: round((samples[9] + samples[10]) / 2),
        max: round(samples.at(-1)),
      },
      jsHeapBeforeBytes: beforeHeap,
      jsHeapAfterBytes: afterHeap,
      ...network,
    };
    await c.close();
  }
  pass(
    "measured baseline/candidate startup, gate, 20 previews, UI navigation, transfer and JS heap on two network profiles",
  );
  console.log("R4.1 BROWSER EVIDENCE " + JSON.stringify(evidence));
} finally {
  await writeFile(
    join(out, "r41-browser.json"),
    JSON.stringify(evidence, null, 2) + "\n",
  );
  await browser?.close();
  server.closeAllConnections();
  server.close();
}
