// R4.2 reads through the accepted gate. Canonical tasks never leave the original renderers.
import { activityRecordStatus, aggregateSources } from "./learning-records.mjs";
import { lessons } from "../curriculum.js";
import { bankUnits } from "../academy/bank-model.mjs";
import { courses } from "../academy/tense-courses.mjs";
import { scenes } from "../academy/everyday-data.mjs";
import { loadBatchJson } from "../academy/batch-data.mjs";
import { exercise } from "../academy.js";
import { runGuidedControlledItem } from "../academy/expansion.js";

const skills = new Set(["all", "grammar", "listening", "reading"]);
const requireValid = (value) => {
  if (!value)
    throw Error("Esta práctica ya no está disponible. Vuelve a tu tema.");
};

function writable(state, entry) {
  const { status, record } = activityRecordStatus(state, entry);
  if (status === "incompatible" || record?.attempts === Number.MAX_SAFE_INTEGER)
    return false;
  const stats =
    aggregateSources.includes(entry.source) && state?.skills?.[entry.task.kind];
  return (
    !stats ||
    (Number.isSafeInteger(stats.total) &&
      stats.total < Number.MAX_SAFE_INTEGER &&
      Number.isSafeInteger(stats.right) &&
      stats.right >= 0 &&
      stats.right <= stats.total)
  );
}

export function sessionCurriculum({
  gate,
  registry,
  scopes,
  cards,
  pin,
  ready,
}) {
  const card = (theme) => {
    ready();
    const result = cards.find((item) => item.id === theme);
    requireValid(result);
    return structuredClone(result);
  };
  function ranked(theme, skill, state) {
    ready();
    requireValid(scopes.has(theme) && skills.has(skill));
    const ranked = gate.previewRecommendations(
      state,
      { level: "all", skill, limit: 2400 },
      scopes.get(theme),
    );
    const eligible = ranked.filter((item) =>
      writable(state, registry.get(item.id)),
    );
    ready();
    return eligible.map((item) => item.id);
  }
  const initialPools = new Map();
  function validate(plan, state, first) {
    ready();
    requireValid(
      plan.candidate === pin &&
        Array.isArray(plan.ids) &&
        plan.ids.length > 0 &&
        plan.ids.length <= 5 &&
        new Set(plan.ids).size === plan.ids.length &&
        Number.isInteger(first) &&
        first >= 0 &&
        first <= plan.ids.length,
    );
    const key = plan.theme + "/" + plan.skill;
    if (!initialPools.has(key))
      initialPools.set(key, new Set(ranked(plan.theme, plan.skill, {})));
    const all = initialPools.get(key);
    requireValid(plan.ids.every((id) => all.has(id)));
    const remaining = new Set(ranked(plan.theme, plan.skill, state));
    requireValid(plan.ids.slice(first).every((id) => remaining.has(id)));
  }
  return {
    pin,
    card,
    validate,
    ready,
    plan(theme, skill, state) {
      return ranked(theme, skill, state).slice(0, 5);
    },
    prompts(plan) {
      ready();
      return plan.ids.map((id) => registry.get(id).task.prompt);
    },
    present(plan, state, hooks) {
      validate(plan, state, plan.cursor);
      const entry = registry.get(plan.ids[plan.cursor]);
      const title = card(plan.theme).title;
      const back = "mi-ruta/tema/" + plan.theme;
      if (aggregateSources.includes(entry.source)) {
        exercise([entry.task], {
          activitySource: entry.source,
          label: title,
          back,
          backLabel: "Mi tema",
          guided: hooks,
        });
      } else {
        runGuidedControlledItem(entry.task, entry.source, title, back, hooks);
      }
    },
  };
}

export async function preparation(card) {
  const extracts = [];
  for (const resource of card.study) {
    const [route, encoded] = resource.route.split("/");
    const id = decodeURIComponent(encoded);
    let explanation, examples;
    if (route === "leccion") {
      const row = lessons.find((item) => item.id === id);
      explanation = row.tip;
      examples = row.examples.map((item) => [item.en, item.es]);
    } else if (route === "banco") {
      const row = bankUnits.find((item) => item.id === id);
      explanation = row.theory[0];
      examples = row.examples;
    } else if (route === "tiempo") {
      const row = courses.find((item) => item.id === id);
      explanation = row.definition;
      examples = row.examples;
    } else if (route === "everyday") {
      const row = scenes.find((item) => item.id === id);
      explanation = row.context;
      examples = row.dialogue;
    } else if (route === "expansion") {
      const catalog = await loadBatchJson("catalog.json");
      const row = await loadBatchJson(
        catalog.lessons.find((item) => item.id === id).path,
      );
      explanation = row.theory[0].explanationEs;
      examples = row.examples.map((item) => [item.en, item.es]);
    } else continue;
    if (
      typeof explanation === "string" &&
      Array.isArray(examples) &&
      examples.length
    ) {
      extracts.push({
        ...resource,
        explanation,
        examples: examples.slice(0, 2).map(([en, es]) => ({ en, es })),
      });
    }
  }
  requireValid(extracts.length);
  return extracts;
}
