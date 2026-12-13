"""Compare two verified curriculum directories from the same commit, not ZIP metadata."""
import hashlib
import json
import sys
from pathlib import Path

a,b=map(Path,sys.argv[1:])
assert a.resolve()!=b.resolve()
def inventory(root):
    assert root.is_dir()
    entries=sorted(root.iterdir())
    assert all(p.is_file() and not p.is_symlink() for p in entries)
    return {p.name:p.read_bytes() for p in entries}
left,right=inventory(a),inventory(b)
assert left.keys()==right.keys(),"Different generated file sets"
assert "R34_EXPORT_MANIFEST.json" in left
for name in left:
    x,y=left[name],right[name]
    assert len(x)==len(y),name+" length"
    assert x==y,name+" bytes"
    assert hashlib.sha256(x).digest()==hashlib.sha256(y).digest(),name+" SHA256"
manifest=json.loads(left["R34_EXPORT_MANIFEST.json"])
assert set(left)=={x["path"] for x in manifest["files"]}|{"R34_EXPORT_MANIFEST.json"}
for x in manifest["files"]:
    data=left[x["path"]]
    assert len(data)==x["bytes"]
    assert hashlib.sha256(data).hexdigest()==x["sha256"]
print("PASS R3.6 deterministic generation",json.dumps({"sourceCommit":manifest["sourceCommit"],"files":len(left),"bytes":sum(map(len,left.values())),"manifestSha256":hashlib.sha256(left["R34_EXPORT_MANIFEST.json"]).hexdigest(),"comparison":"identical file sets, sizes, bytes and SHA-256 including manifest"}))
