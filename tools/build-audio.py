#!/usr/bin/env python3
"""Build and audit English Odyssey's local, two-voice MP3 bank."""

import argparse
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import unicodedata

from audio_media import engine_info, init_voices, measure, render_clip

TOOLS = Path(__file__).resolve().parent
VOICES = {'us': 'slt', 'gb': 'awb'}
SPELLING = {
    'colour': 'color', 'colours': 'colors', 'favourite': 'favorite', 'favourites': 'favorites',
    'centre': 'center', 'traveller': 'traveler', 'travellers': 'travelers', 'harbour': 'harbor',
    'theatre': 'theater', 'neighbour': 'neighbor', 'neighbours': 'neighbors',
    'organisation': 'organization', 'organise': 'organize', 'apologise': 'apologize',
    'cancelled': 'canceled', 'kilometres': 'kilometers', 'metres': 'meters', 'grey': 'gray', 'practise': 'practice',
}


def digest(data):
    return hashlib.sha256(data).hexdigest()


def write_json(path, value):
    with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=path.parent, delete=False) as out:
        json.dump(value, out, ensure_ascii=False, indent=2)
        out.write('\n')
    tmp = Path(out.name)
    tmp.chmod(0o644)
    tmp.replace(path)


def player_key(text):
    # Match the NFKC, apostrophe and ASCII rules in dist/sound.js.
    text = unicodedata.normalize('NFKC', text).lower().translate(str.maketrans('‘’ʼ', "'''"))
    text = re.sub(r"[^a-z0-9']+", ' ', text)
    return ' '.join(re.sub(r"(?<![a-z0-9])'|'(?![a-z0-9])", '', text).split())


def local_text(text, locale):
    for gb, us in SPELLING.items():
        src, dst = (gb, us) if locale == 'us' else (us, gb)
        text = re.sub(r'\b' + src + r'\b', lambda m: dst.capitalize() if m[0][0].isupper() else dst, text, flags=re.I)
    return text


def spoken_text(text, locale):
    text = text.replace('’', "'").replace('…', '...')
    letters = 'ay bee see dee ee eff jee aitch eye jay kay el em en oh pee cue are ess tee you vee'.split()
    letters += ['double you', 'ex', 'why', 'zed' if locale == 'gb' else 'zee']
    if re.search(r'\b[A-Z][,.]\s+[A-Z][,.]', text):
        text = re.sub(r'\b([A-Z])(?=[,.])', lambda m: letters[ord(m[1]) - 65], text)
    return text


def recovered_id(voice, text):
    # Exact original build.py input: one (voice, spoken line) pair, ordinary json.dumps separators.
    return digest(json.dumps([(voice, text)]).encode())[:20]


def plan(items, cache):
    index = {loc: {} for loc in VOICES}
    files = {}
    for locale, voice in VOICES.items():
        groups = defaultdict(list)
        for item in items:
            display = item.get(locale) or local_text(item['text'], locale)
            groups[player_key(display)].append((item, display))
        for group in groups.values():
            candidates = []
            for item, display in group:
                phrase = spoken_text(display, locale)
                candidates.append((recovered_id(voice, phrase), phrase))
            # When the player folds punctuation/case, prefer an exact recovered take for the same key.
            ident, phrase = next((p for p in candidates if (cache / (p[0] + '.mp3')).is_file()), candidates[0])
            name = ident + '.mp3'
            keys = sorted({player_key(s) for item, display in group for s in (item['text'], display)})
            if ident in files or any(k in index[locale] and index[locale][k] != name for k in keys):
                raise ValueError(f'Conflicting file or alias for {locale}: {phrase}')
            for key in keys:
                index[locale][key] = name
            files[ident] = {'locale': locale, 'voice': voice, 'spokenText': phrase, 'indexKeys': keys,
                            'references': [{'path': item['ref'], 'text': item['text'], 'displayed': display}
                                           for item, display in group]}
    return index, files


def check_cache(cache, manifest):
    expected = {p['name'].removeprefix('audio-work/encoded/'): p for p in manifest
                if p['name'].startswith('audio-work/encoded/') and p['name'].endswith('.mp3')}
    if set(expected) != {p.name for p in cache.glob('*.mp3')} or not expected:
        raise ValueError('Cache inventory differs from the evidence manifest')
    for name, metadata in expected.items():
        data = (cache / name).read_bytes()
        if len(data) != metadata['size'] or digest(data) != metadata['sha256']:
            raise ValueError(f'Evidence digest mismatch: {name}')
    return expected


def duplicate_groups(measurements, field):
    groups = defaultdict(list)
    for ident, info in measurements.items():
        groups[info[field]].append(ident + '.mp3')
    return sorted(sorted(names) for names in groups.values() if len(names) > 1)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--repo', type=Path, default=TOOLS.parent, help='Root with dist/curriculum.js and rescate/')
    parser.add_argument('--output-root', type=Path, help='Where to write dist/audio and docs (defaults to --repo)')
    parser.add_argument('--resume', action='store_true', help='Reuse existing synthesized clips from an interrupted run and audit every output')
    parser.add_argument('--jobs', type=int, default=4)
    args = parser.parse_args()
    if args.jobs < 1:
        parser.error('--jobs must be positive')
    repo = args.repo.resolve()
    out = (args.output_root or repo).resolve()
    audio, docs = out / 'dist/audio', out / 'docs'
    audio.mkdir(parents=True, exist_ok=True)
    docs.mkdir(parents=True, exist_ok=True)
    cache = repo / 'rescate/originales/audio-work/encoded'
    hashes = check_cache(cache, json.loads((repo / 'rescate/SHA256-EVIDENCIAS.json').read_text()))
    curriculum = repo / 'dist/curriculum.js'
    village = repo / 'rescate/fragmentos/aldea-frases-documentadas.json'
    items = json.loads(subprocess.check_output(['node', str(TOOLS / 'collect-audio.mjs'), str(curriculum), str(village)]))
    index, files = plan(items, cache)
    jobs = []
    reused = 0
    for ident, info in files.items():
        name = ident + '.mp3'
        if name in hashes:
            if not (audio / name).is_file() or digest((audio / name).read_bytes()) != hashes[name]['sha256']:
                shutil.copyfile(cache / name, audio / name)
            info['origin'] = 'recovered-cache'
            info['sourcePath'] = 'rescate/originales/audio-work/encoded/' + name
            info['sourceSha256'] = hashes[name]['sha256']
        else:
            info['origin'] = 'local-synthesis'
            if args.resume and (audio / name).is_file():
                reused += 1
            else:
                jobs.append((info['voice'], info['spokenText'], audio / name))
    print(f'{len(files)} MP3 planned, {len(files) - len(jobs) - reused} from verified evidence, {reused} resumed, {len(jobs)} to synthesize.', flush=True)
    with ProcessPoolExecutor(max_workers=args.jobs, initializer=init_voices) as pool:
        for i, _ in enumerate(pool.map(render_clip, jobs, chunksize=2), 1):
            if i % 50 == 0:
                print(f'Synthesized {i}/{len(jobs)}.', flush=True)
    with ThreadPoolExecutor(max_workers=args.jobs) as pool:
        audits = dict(zip(files, pool.map(measure, [audio / (ident + '.mp3') for ident in files])))
    for ident, audit in audits.items():
        if files[ident].get('sourceSha256', audit['sha256']) != audit['sha256']:
            raise ValueError(f'Recovered bytes changed: {ident}')
        files[ident].update(audit)
    published = {p.name for p in audio.glob('*.mp3')}
    if published != {file for group in index.values() for file in group.values()}:
        raise ValueError('Output changed or contains unindexed MP3s. Use an empty output root when changing the corpus.')
    duplicates = {key: duplicate_groups(audits, key) for key in ('sha256', 'pcmSha256')}
    if any(duplicates.values()):
        raise ValueError(f'Distinct file IDs decode to identical sound or have identical bytes: {duplicates}')
    write_json(audio / 'index.json', index)
    metrics = {field: {'min': min(x[field] for x in audits.values()), 'max': max(x[field] for x in audits.values())}
               for field in ('durationSeconds', 'rmsPcm16', 'peakPcm16')}
    report = {'sources': {'dist/curriculum.js': digest(curriculum.read_bytes()),
                          'dist/curriculum-pre-a1.mjs': digest((repo / 'dist/curriculum-pre-a1.mjs').read_bytes()),
                          'rescate/fragmentos/aldea-frases-documentadas.json': digest(village.read_bytes()),
                          'rescate/originales/audio-work/build.py': digest((cache.parent / 'build.py').read_bytes()),
                          'rescate/SHA256-EVIDENCIAS.json': digest((repo / 'rescate/SHA256-EVIDENCIAS.json').read_bytes())},
              'engine': engine_info(),
              'notes': [
                  'The release uses English SLT for the US profile and English AWB for the GB profile. The library attribute cmu_us in the historical AWB model name is retained.',
                  'Recovered takes match the original normal-speed cache by original sequence ID, MP3 length and SHA-256. Other takes use the same local Flite voice IDs and normalization recipe.',
                  'Each phrase and voice publishes one mono MP3. Slow and normal controls select playback rates on that same file. Spelling aliases can share a file within one profile.',
                  'FFmpeg decoded every complete file without resampling. Durations exclude MP3 encoder padding. RMS and peak are measured on signed 16-bit PCM, and duplicate checks use both MP3 and PCM SHA-256.',
                  'The control test executes the shipped sound and store modules with a media test double. Its results describe clip selection and rate. They do not measure perceived accent or pronunciation.'
              ],
              'playbackRate': {'normal': 1, 'slow': 0.75}, 'indexSha256': digest((audio / 'index.json').read_bytes()),
              'summary': {'sourceEntries': len(items), 'sources': dict(Counter(x['source'] for x in items)),
                          'uniqueDisplayedKeys': len({player_key(x['text']) for x in items}),
                          'keysByLocale': {loc: len(group) for loc, group in index.items()},
                          'filesByLocale': dict(Counter(f['locale'] for f in files.values())),
                          'files': len(files), 'originCounts': dict(Counter(f['origin'] for f in files.values())),
                          'cacheFilesVerified': len(hashes), 'totalMp3Bytes': sum(a['bytes'] for a in audits.values()),
                          'totalDecodedDurationSeconds': round(sum(x['samples'] for x in audits.values()) / 16000, 5),
                          'ranges': metrics, 'duplicateGroups': duplicates},
              'files': {ident + '.mp3': f for ident, f in sorted(files.items())}}
    for path in (TOOLS.parent / 'dist/village-epilogue.mjs', TOOLS.parent / 'docs/licenses/FLITE-COPYRIGHT.txt'):
        report['sources'][str(path.relative_to(TOOLS.parent))] = digest(path.read_bytes())
    report['controlChecks'] = json.loads(subprocess.check_output(
        ['node', str(TOOLS / 'check-audio-controls.mjs'), str(repo), str(out), '-'],
        input=json.dumps(report).encode()))
    write_json(docs / 'audio-provenance.json', report)
    print(json.dumps(report['summary'], ensure_ascii=False), flush=True)


if __name__ == '__main__':
    main()
