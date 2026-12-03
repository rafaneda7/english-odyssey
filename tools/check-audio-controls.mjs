// Exercise the shipped button builder, delegated click handler and local audio player.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {setImmediate as flush} from 'node:timers/promises';

const repo = resolve(process.argv[2] || fileURLToPath(new URL('../', import.meta.url)));
const output = resolve(process.argv[3] || repo);
const reportPath = process.argv[4] || resolve(output, 'docs/audio-provenance.json');
const report = JSON.parse(readFileSync(reportPath === '-' ? 0 : reportPath, 'utf8'));
const index = JSON.parse(readFileSync(resolve(output, 'dist/audio/index.json'), 'utf8'));
const site = new URL('http://odyssey.test/classroom/index.html#aventura');
const audioURL = file => new URL('./audio/' + file, site).href;
const voices = {us:'slt', gb:'awb'};
assert.deepEqual(Object.keys(index).sort(), Object.keys(voices).sort());

let click, playing, starts = 0, pauses = 0, speechCalls = 0, indexLoads = 0;
globalThis.location = site;
globalThis.window = globalThis;
globalThis.localStorage = {getItem: () => null};
globalThis.document = {
  addEventListener(type, callback) { if (type === 'click') click = callback; }
};
globalThis.fetch = async path => {
  assert.equal(new URL(path, site).href, audioURL('index.json'));
  indexLoads++;
  return {ok:true, json:async () => index};
};
globalThis.SpeechSynthesisUtterance = class {};
globalThis.speechSynthesis = {
  cancel() {}, getVoices() { return []; }, speak() { speechCalls++; }
};
globalThis.Audio = class {
  constructor(url) { this.src = String(url); }
  async play() { playing = this; starts++; }
  pause() { pauses++; playing = null; }
};
const {state} = await import(pathToFileURL(resolve(repo, 'dist/store.js')));
const {audioButton, silence, speak} = await import(pathToFileURL(resolve(repo, 'dist/sound.js')));
assert.equal(typeof click, 'function', 'No delegated audio click listener');

const entities = {'&amp;':'&', '&lt;':'<', '&gt;':'>', '&quot;':'"', '&#39;':"'"};
function attribute(markup, name) {
  const found = markup.match(new RegExp('\\b' + name + '="([^"]*)"'));
  assert.ok(found, 'Missing button attribute ' + name);
  return found[1].replace(/&(?:amp|lt|gt|quot|#39);/g, entity => entities[entity]);
}
async function clickControl(text, slow, name) {
  const markup = audioButton(text, slow);
  assert.match(markup, /^<button\b/);
  const dataset = {say:attribute(markup, 'data-say'), slow:attribute(markup, 'data-slow')};
  assert.equal(dataset.say, text);
  assert.equal(dataset.slow, String(slow));
  assert.ok(markup.includes(slow ? 'Lento' : 'Escuchar'));
  const before = starts;
  click({target:{closest:selector => selector === '[data-say]' ? {dataset} : null}});
  await flush();
  assert.equal(starts, before + 1, 'Expected one local playback for ' + text);
  assert.equal(playing.src, audioURL(name), 'Wrong audio for ' + text);
  assert.equal(playing.playbackRate, slow ? 0.75 : 1);
}

const normalizedVariant = key => '  “' + key.toUpperCase().replaceAll("'", '’')
  .replace(/[A-Z]/g, c => String.fromCharCode(c.charCodeAt(0) + 0xfee0)) + '!”  ';
const summary = {byLocale:{}, normalRate:1, slowRate:0.75};
const seen = new Set();
for (const [locale, voice] of Object.entries(voices)) {
  state.locale = locale;
  const files = Object.entries(report.files).filter(([, info]) => info.locale === locale);
  assert.ok(files.length > 0);
  assert.deepEqual(new Set(Object.values(index[locale])), new Set(files.map(([name]) => name)));
  const counts = {files:files.length, indexKeys:Object.keys(index[locale]).length, normal:0, slow:0};
  for (const [name, info] of files) {
    assert.equal(info.voice, voice, name);
    assert.ok(!seen.has(name), 'Same file selected by both voice profiles: ' + name);
    seen.add(name);
    const forms = new Set(info.references.flatMap(ref => [ref.text, ref.displayed]));
    for (const key of info.indexKeys) {
      assert.equal(index[locale][key], name, key);
      forms.add(key);
      forms.add(normalizedVariant(key));
    }
    for (const text of forms) {
      await clickControl(text, false, name);
      counts.normal++;
      await clickControl(text, true, name);
      counts.slow++;
    }
  }
  summary.byLocale[locale] = counts;
}
assert.equal(seen.size, Object.keys(report.files).length);
assert.equal(indexLoads, 1);
assert.equal(speechCalls, 0, 'An indexed local control used device speech');
// Rapid clicks must suppress an earlier selection before its async index lookup returns.
const [first, second] = Object.entries(index.gb);
const before = starts;
await Promise.all([speak(first[0], false), speak(second[0], true)]);
assert.equal(starts, before + 1);
assert.equal(playing.src, audioURL(second[1]));
assert.equal(playing.playbackRate, 0.75);
const paused = pauses;
silence();
assert.equal(playing, null);
assert.equal(pauses, paused + 1);
console.log(JSON.stringify({...summary, indexLoads, deviceSpeechCalls:speechCalls,
  rapidSelectionCancelsEarlier:true, silenceStopsPlayback:true}));
