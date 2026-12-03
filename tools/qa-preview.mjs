import {readFile, writeFile, rm} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

// This function runs as the first application script inside the disposable iframe.
function launchFixture() {
  const self = document.currentScript;
  const token = new URL(location.href).searchParams.get('run');
  try {
    if (parent === window || !/^[a-f0-9]{32}$/.test(token) || parent.__odysseyRun !== token) {
      throw new Error('Abre qa-browser.html para iniciar esta copia.');
    }
    const native = window.localStorage;
    const prefix = 'englishOdyssey.qa.' + token + '.';
    const keys = parent.__odysseyKeys;
    const ownKeys = () => [...keys].filter(k => k.startsWith(prefix));
    const scoped = {
      get length() { return ownKeys().length; },
      key(i) { const k = ownKeys()[i]; return k ? k.slice(prefix.length) : null; },
      getItem(k) { return native.getItem(prefix + String(k)); },
      setItem(k, v) { const full = prefix + String(k); native.setItem(full, String(v)); keys.add(full); },
      removeItem(k) { const full = prefix + String(k); native.removeItem(full); keys.delete(full); },
      clear() { for (const k of ownKeys()) { native.removeItem(k); keys.delete(k); } }
    };
    Object.defineProperty(window, 'localStorage', {value: scoped, configurable: false});
    if (window.localStorage !== scoped) throw new Error('No se pudo aislar el guardado.');
    const qa = window.__odysseyFixture = {token, media: [], downloads: []};
    window.addEventListener('error', event => {
      const source = event.target?.currentSrc || event.target?.src || event.target?.href;
      if (event.message || source) parent.__odysseyErrors.push(event.message || String(source));
    }, true);
    window.addEventListener('unhandledrejection', event => parent.__odysseyErrors.push(String(event.reason)));
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...args) {
      const record = {element: this, played: false, error: ''};
      qa.media.push(record);
      this.addEventListener('playing', () => { record.played = true; }, {once: true});
      const result = play.apply(this, args);
      result?.catch(error => { record.error = error.name + ' ' + error.message; });
      return result;
    };
    const click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function (...args) {
      if (this.download && this.href.startsWith('blob:')) {
        qa.downloads.push({name: this.download, contents: fetch(this.href).then(r => r.text())});
        return;
      }
      return click.apply(this, args);
    };
    const game = document.createElement('script');
    game.type = 'module';
    game.src = self.dataset.main;
    document.body.append(game);
  } catch (error) {
    window.__odysseyBootError = String(error);
    document.body.textContent = 'Prueba detenida. ' + error.message;
  }
}

const [action, target] = process.argv.slice(2);
if (!target || !['install', 'clean'].includes(action)) {
  throw new Error('Uso: node tools/qa-preview.mjs install|clean ruta/al/dist');
}
const dist = path.resolve(target);
const tests = fileURLToPath(new URL('../tests/', import.meta.url));
const marker = 'English Odyssey disposable QA fixture';
const files = ['qa-browser.html', 'qa-browser.mjs', 'qa-game.html', 'qa-bootstrap.js'];
async function existing(name) {
  try { return await readFile(path.join(dist, name), 'utf8'); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}
for (const name of files) {
  const data = await existing(name);
  if (data !== null && !data.includes(marker)) throw new Error('Archivo ajeno al verificador: ' + name);
}
if (action === 'clean') {
  for (const name of files) await rm(path.join(dist, name), {force:true});
} else {
  const original = await readFile(path.join(dist, 'index.html'), 'utf8');
  const scripts = [...original.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)];
  const main = scripts.find(([tag]) => /\btype=["']module["']/i.test(tag) && /\bsrc=["'][^"']*main\.js["']/i.test(tag));
  if (!main || scripts.length !== 1) throw new Error('Comprueba los scripts de index.html antes de instalar la copia aislada.');
  const src = main[0].match(/\bsrc=["']([^"']+)["']/i)[1];
  const fixture = original.replace(main[0], '<!-- ' + marker + ' --><script src="./qa-bootstrap.js" data-main="' + src + '"></script>');
  const content = [await readFile(path.join(tests,'browser.html')), await readFile(path.join(tests,'browser.mjs')), fixture, '// ' + marker + '\n(' + launchFixture.toString() + ')();\n'];
  for (const [i,name] of files.entries()) await writeFile(path.join(dist, name), content[i]);
}
console.log(action === 'clean' ? 'Verificador retirado.' : 'Verificador listo en qa-browser.html');
