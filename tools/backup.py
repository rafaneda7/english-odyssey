"""Make a complete portable backup of an exact Git tag or branch."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
import zipfile

ROOT = Path(__file__).resolve().parents[1]

def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT)

def sha(data):
    return hashlib.sha256(data).hexdigest()

parser = argparse.ArgumentParser()
parser.add_argument("revision")
parser.add_argument("out", type=Path)
parser.add_argument("--site", default="")
args = parser.parse_args()
destination = args.out.resolve()
if destination.exists():
    raise SystemExit("Elige otro nombre para conservar el respaldo existente.")
commit = git("rev-parse", args.revision + "^{commit}").decode().strip()
tracked = zipfile.ZipFile(io.BytesIO(git("archive", "--format=zip", commit)))
with TemporaryDirectory() as temp:
    bundle = Path(temp) / "historial.bundle"
    git("bundle", "create", str(bundle), "--all")
    git("bundle", "verify", str(bundle))
    with zipfile.ZipFile(destination, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=5) as z:
        records = {}
        def add(path, data):
            z.writestr(path, data)
            records[path] = {"bytes": len(data), "sha256": sha(data)}
        for name in tracked.namelist():
            if not name.endswith("/"):
                add(name, tracked.read(name))
        add("historial/english-odyssey.bundle", bundle.read_bytes())
        metadata = {"version": args.revision, "commit": commit, "sitio": args.site, "ramas": git("branch", "--format=%(refname:short) %(objectname)").decode().splitlines()}
        add("verificacion/version.json", json.dumps(metadata, ensure_ascii=False, indent=2).encode())
        z.writestr("verificacion/SHA256.json", json.dumps(records, ensure_ascii=False, indent=2) + "\n")
with zipfile.ZipFile(destination) as z:
    assert z.testzip() is None
    records = json.loads(z.read("verificacion/SHA256.json"))
    assert set(records) == set(z.namelist()) - {"verificacion/SHA256.json"}
    for name, info in records.items():
        assert info["bytes"] == len(z.read(name)) and info["sha256"] == sha(z.read(name)), name
print(json.dumps({"zip":str(destination), "archivos":len(records)+1,"commit":commit,"bytes":destination.stat().st_size,"sha256":sha(destination.read_bytes())}))

