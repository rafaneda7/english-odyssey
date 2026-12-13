"""Package the verified candidate deterministically; never deploy or alter source."""
import hashlib
import json
import sys
import zipfile
from pathlib import Path, PurePosixPath

def sha(data):
    return hashlib.sha256(data).hexdigest()

if len(sys.argv) != 3:
    raise SystemExit("Usage: python tools/package-candidate.py candidate release-output")
source, output = (Path(arg).resolve() for arg in sys.argv[1:])
manifest_path = source / "RELEASE_MANIFEST.json"
manifest_bytes = manifest_path.read_bytes()
manifest = json.loads(manifest_bytes)
assert manifest["status"] == "technical-candidate-not-authorized-for-publication"
assert manifest["activities"] == 2400 and manifest["saveSchema"] == 1
assert len(manifest["sourceCommit"]) == 40
files = {"RELEASE_MANIFEST.json": manifest_bytes}
for item in manifest["files"]:
    path = PurePosixPath(item["path"])
    assert not path.is_absolute() and ".." not in path.parts
    assert path.parts[0] in ("site", "notices")
    assert str(path) not in files
    file = source.joinpath(*path.parts)
    assert file.is_file() and not file.is_symlink()
    data = file.read_bytes()
    assert len(data) == item["bytes"] and sha(data) == item["sha256"]
    files[str(path)] = data
assert len([p for p in files if p.startswith("site/")]) == manifest["siteFiles"]
assert set(files) == {p.relative_to(source).as_posix() for p in source.rglob("*") if p.is_file()}
output.mkdir(parents=True, exist_ok=False)
name = f"english-odyssey-{manifest['candidate']}-{manifest['sourceCommit'][:12]}.zip"
archive = output / name
with zipfile.ZipFile(archive, "x", compression=zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for path in sorted(files):
        info = zipfile.ZipInfo(path, date_time=(1980, 1, 1, 0, 0, 0))
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        z.writestr(info, files[path], compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    assert z.namelist() == sorted(files)
    for path, data in files.items():
        assert sha(z.read(path)) == sha(data), path
digest = sha(archive.read_bytes())
(output / "SHA256SUMS.txt").write_text(f"{digest}  {name}\n", encoding="utf-8")
(output / "RELEASE_MANIFEST.json").write_bytes(manifest_bytes)
print(f"PASS release ZIP {name}: {len(files)} entries, {archive.stat().st_size} bytes, SHA-256 {digest}")
