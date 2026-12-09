"""Verify the R3.4 export package against the canonical matrix and exact checkout.
This runs in CI before upload, not in the application.
"""
import csv
import hashlib
import json
import subprocess
import sys
from pathlib import Path

root = Path(sys.argv[1])
def load(name):
    return json.loads((root / name).read_text(encoding="utf-8"))
def jsonl(name):
    return [json.loads(line) for line in (root / name).read_text(encoding="utf-8").splitlines()]
def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

rows = jsonl("R3_ACTIVITY_MATRIX.jsonl")
ids = [r["id"] for r in rows]
assert len(ids) == len(set(ids)) == 2400
assert hashlib.sha256(json.dumps(sorted(ids), ensure_ascii=False, separators=(",", ":")).encode()).hexdigest() == "981e55e41ce8d9cdfcb86dab20b281ddf6c1cf41d10faa53d6309fae550efb48"
summary = load("R3_COVERAGE_SUMMARY.json")
head = subprocess.check_output(["git", "rev-parse", "HEAD"], text=True).strip()
assert summary["sourceCommit"] == head == load("R34_RECONCILIATION.json")["sourceCommit"]
with (root / "R3_ACTIVITY_MATRIX.csv").open(newline="", encoding="utf-8") as f:
    data = list(csv.DictReader(f))
assert len(data) == 2400 and [r["id"] for r in data] == ids
for r, c in zip(rows, data):
    assert json.loads(c["reconciliation.grammar"]) == r["reconciliation"]["grammar"]
    assert json.loads(c["reconciliation.vocabulary"]) == r["reconciliation"]["vocabulary"]
    assert c["taskSha256"] == r["taskSha256"]
ids_set = set(ids)
cross = jsonl("R34_GRAMMAR_VOCABULARY.jsonl")
assert [r["id"] for r in cross] == ids
for a, b in zip(rows, cross):
    assert a["reconciliation"]["grammar"] == b["grammar"] and a["reconciliation"]["vocabulary"] == b["vocabulary"]
lex = jsonl("R34_LEXICAL_COVERAGE.jsonl")
assert len(lex) == len({r["id"] for r in lex}) == 491
lex_ids = {r["id"] for r in lex}
for item in lex:
    assert all(o["id"] in ids_set for o in item["occurrences"])
    if item["activityId"]:
        assert item["activityId"] in ids_set
for r in rows:
    rec = r["reconciliation"]
    assert all(x in ids_set and x != r["id"] for x in rec["recovery"]["ids"])
    assert all(x["id"] in lex_ids for x in rec["vocabulary"]["surfaceMatches"])
    assert all(x["id"] in lex_ids for x in rec["vocabulary"]["necessary"])
assert len(load("R3_CORRECTION_PROPOSALS.json")) == 17
assert len(load("R34_AUDIO.json")["files"]) == 394
assert len(load("R34_TENSE_PLAN.json")["forms"]) == 12
assert len(load("R34_TENSE_PLAN.json")["sessions"]) == 9
graph = load("R34_PREREQUISITES.json")
nodes = {n["id"]:n for n in graph["nodes"]}
assert len(nodes) == len(graph["nodes"])
visited, visiting = set(), set()
def visit(key):
    assert key in nodes and key not in visiting
    if key in visited: return
    visiting.add(key)
    for dep in nodes[key]["requires"]: visit(dep)
    visiting.remove(key)
    visited.add(key)
for key in nodes: visit(key)
assert len(visited) == len(nodes)
assert len(load("R34_IRREGULAR.json")) == 110
assert all(x["activityId"] in ids_set for x in load("R34_FOCUSED_INCIDENTAL.json"))
for row in jsonl("R34_INCIDENTAL_CANDIDATES.jsonl"):
    assert all(x in ids_set for x in row["activityIds"])
manifest = root / "R34_EXPORT_MANIFEST.json"
assert not manifest.exists()
files = [{"path":p.name,"bytes":p.stat().st_size,"sha256":sha(p)} for p in sorted(root.iterdir()) if p.is_file()]
manifest.write_text(json.dumps({"sourceCommit":head,"activities":2400,"files":files},indent=2)+"\n",encoding="utf-8")
for item in load("R34_EXPORT_MANIFEST.json")["files"]:
    p = root / item["path"]
    assert p.stat().st_size == item["bytes"] and sha(p) == item["sha256"]
print("PASS R3.4 export integrity",json.dumps({"head":head,"activities":len(rows),"graphNodes":len(nodes),"files":len(files),"manifestSha256":sha(manifest)}))
