import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtempSync, readFileSync, readdirSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {gzipSync, gunzipSync} from 'node:zlib';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const manifestName = 'R34_EXPORT_MANIFEST.json';
const json = value => Buffer.from(JSON.stringify(value, null, 2) + '\n');

// Generate from the checked-out sources, never from a learner-supplied export.
export function buildGuidedDelivery(root, commit, html, bootstrap) {
  const directory = mkdtempSync(join(tmpdir(), 'odyssey-curriculum-'));
  try {
    for (const [command, args] of [[process.execPath, ['tools/r3-curriculum-matrix.mjs']], ['python3', ['tools/verify-r34-exports.py']]]) {
      execFileSync(command, [...args, directory], {cwd:root, maxBuffer:16*1024*1024});
    }
    const manifestBytes = readFileSync(join(directory, manifestName));
    const manifest = JSON.parse(manifestBytes);
    const manifestSha256 = hash(manifestBytes);
    assert.equal(manifest.sourceCommit, commit);
    assert.equal(manifest.files.length, 21);
    assert.deepEqual(readdirSync(directory).sort(), [manifestName, ...manifest.files.map(file => file.path)].sort());
    if (process.env.R41_APPROVED_MANIFEST_SHA256 !== undefined) {
      assert.equal(manifestSha256, process.env.R41_APPROVED_MANIFEST_SHA256, 'Independent regression export differs');
    }
    const prefix = `learning/delivery/${commit}/`;
    const descriptor = json({format:'english-odyssey-guidance/1', contract:'R4.0-1', commit, manifestSha256});
    const descriptorSha256 = hash(descriptor);
    const marker = '<meta name="eo-guided-candidate" content="">';
    assert.equal(html.split(marker).length, 2, 'The source shell must have one empty trust anchor');
    const anchoredHtml = html.replace(marker, `<meta name="eo-guided-candidate" content="${commit}.${descriptorSha256}">`);
    const pinMarker = "const runtimePin = '';";
    assert.equal(bootstrap.split(pinMarker).length, 2);
    const anchoredBootstrap = bootstrap.replace(pinMarker, `const runtimePin = '${commit}.${descriptorSha256}';`);
    const files = new Map([[prefix+'identity.json', descriptor], [prefix+manifestName, manifestBytes]]);
    for (const item of manifest.files) {
      assert.match(item.path, /^R[\w]+\.(?:jsonl?|csv)$/);
      const bytes = readFileSync(join(directory, item.path));
      assert.equal(bytes.length, item.bytes);
      assert.equal(hash(bytes), item.sha256);
      const compressed = gzipSync(bytes, {level:9});
      assert.deepEqual(gunzipSync(compressed), bytes);
      files.set(prefix+item.path+'.gz', compressed);
    }
    return {files, html:Buffer.from(anchoredHtml), bootstrap:Buffer.from(anchoredBootstrap), identity:{commit, descriptorSha256, manifestSha256, contract:'R4.0-1'}};
  } finally {
    rmSync(directory, {recursive:true, force:true});
  }
}

// The historical worker fingerprints exact site bytes, including names and the worker itself.
export function stagedOfflineManifest(paths, read, worker) {
  const digest = createHash('sha256');
  const hashes = paths.map(path => {
    const bytes = read(path);
    digest.update(path+'\\0').update(bytes).update('\\0');
    return hash(bytes);
  });
  digest.update('sw.js\\0').update(worker);
  const version = 'sha256-'+digest.digest('hex').slice(0,24);
  const bytes = Buffer.from(`// Generated for the exact technical candidate.\nself.EO_OFFLINE_VERSION = ${JSON.stringify(version)};\nself.EO_OFFLINE_ASSETS = ${JSON.stringify(paths,null,2)};\nself.EO_OFFLINE_HASHES = ${JSON.stringify(hashes,null,2)};\n`);
  return {version, bytes};
}
