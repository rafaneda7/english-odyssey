// Presentation metadata only. The canonical v1 export remains the educational record.
import {preparationPolicyVersion, normalizePreparation} from "./guided-preferences.mjs";
export const checkpointKey = "englishOdyssey.guidance.session.v1";
export const journalRaw = () => localStorage.getItem(checkpointKey);
const encoder = new TextEncoder();
const hex = (data) =>
  Array.from(new Uint8Array(data), (b) => b.toString(16).padStart(2, "0")).join(
    "",
  );
export const fingerprint = async (value) =>
  hex(await crypto.subtle.digest("SHA-256", encoder.encode(value)));

export class SessionNotice extends Error {}
export function ensure(value, message) {
  if (!value) throw new SessionNotice(message);
}

let keyPromise;
async function openKey() {
  const opening = indexedDB.open(checkpointKey, 1);
  opening.onupgradeneeded = () =>
    opening.result.createObjectStore("presentation");
  const db = await new Promise((resolve, reject) => {
    opening.onsuccess = () => resolve(opening.result);
    opening.onerror = opening.onblocked = () =>
      reject(
        new SessionNotice(
          "El navegador no ha podido abrir el punto de reanudación.",
        ),
      );
  });
  try {
    const candidate = await crypto.subtle.generateKey(
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign", "verify"],
    );
    return await new Promise((resolve, reject) => {
      const tx = db.transaction("presentation", "readwrite");
      const store = tx.objectStore("presentation");
      let key;
      const request = store.get("integrity");
      request.onsuccess = () => {
        key = request.result || candidate;
        if (!request.result) store.add(key, "integrity");
      };
      tx.oncomplete = () => resolve(key);
      tx.onerror = tx.onabort = () =>
        reject(
          new SessionNotice(
            "No se pudo preparar la reanudación en este navegador.",
          ),
        );
    });
  } finally {
    db.close();
  }
}
function key() {
  keyPromise ??= openKey().catch((error) => {
    keyPromise = undefined;
    throw error;
  });
  return keyPromise;
}
export async function locked(action) {
  ensure(
    globalThis.navigator?.locks && globalThis.crypto?.subtle,
    "Este navegador no puede proteger el envío entre pestañas. Puedes practicar desde la academia.",
  );
  return navigator.locks.request(
    checkpointKey,
    { ifAvailable: true },
    (lock) => {
      ensure(
        lock,
        "Otra pestaña está actualizando la sesión. Vuelve a abrirla cuando termine.",
      );
      return action();
    },
  );
}
export async function readCheckpoint(raw = journalRaw()) {
  if (raw === null) return null;
  try {
    ensure(raw.length < 8192);
    const { data, mac } = JSON.parse(raw);
    ensure(typeof mac === "string" && /^[a-f0-9]{64}$/.test(mac));
    const signature = Uint8Array.from(mac.match(/../g), (b) => parseInt(b, 16));
    ensure(
      await crypto.subtle.verify(
        "HMAC",
        await key(),
        signature,
        encoder.encode(JSON.stringify(data)),
      ),
    );
    ensure(
      data.version === 2 &&
        data.policy === preparationPolicyVersion &&
        typeof data.profile === 'string' && normalizePreparation(data.profile) === data.profile &&
        Array.isArray(data.ids) &&
        data.ids.length >= 1 &&
        data.ids.length <= 5 &&
        new Set(data.ids).size === data.ids.length &&
        Number.isInteger(data.cursor) &&
        data.cursor >= 0 &&
        (data.phase === "done"
          ? data.cursor === data.ids.length
          : data.cursor < data.ids.length) &&
        ["prepare", "item", "pending", "feedback", "done"].includes(data.phase),
    );
    return data;
  } catch {
    throw new SessionNotice(
      "El punto de reanudación es antiguo o no se puede verificar. Descarta la sesión guiada para preparar otra; tu partida sigue disponible en Mi progreso.",
    );
  }
}
export async function writeCheckpoint(previous, fields, guard) {
  ensure(fields.policy===preparationPolicyVersion&&typeof fields.profile==='string'&&normalizePreparation(fields.profile)===fields.profile, 'Preparación no válida. Vuelve al tema.');
  const data = { ...fields, version: 2, revision: crypto.randomUUID() };
  const mac = hex(
    await crypto.subtle.sign(
      "HMAC",
      await key(),
      encoder.encode(JSON.stringify(data)),
    ),
  );
  guard();
  ensure(
    journalRaw() === previous,
    "La sesión cambió en otra pestaña. Vuelve a abrirla para continuar.",
  );
  try {
    localStorage.setItem(checkpointKey, JSON.stringify({ data, mac }));
  } catch {
    throw new SessionNotice(
      "No se pudo guardar el punto de reanudación. Revisa el espacio disponible o abre la práctica manual.",
    );
  }
  return data;
}
export function clearCheckpoint(expected) {
  ensure(
    journalRaw() === expected,
    "La sesión cambió en otra pestaña. Vuelve a abrirla para revisar su estado.",
  );
  localStorage.removeItem(checkpointKey);
}
