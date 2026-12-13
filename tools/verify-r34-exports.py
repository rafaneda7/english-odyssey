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
    assert b["catalogueOnly"] and a["automation"] == b["automation"]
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
# R3.6: independent structural verification of semantic decisions, projections and policy.
from collections import Counter
by_id = {r["id"]: r for r in rows}
excluded = "production-personal-card-p7"
observed = "dialogue-hotel-issue-s1"
exceptions = {
    excluded: "PM-R3-EX-003", observed: "PM-R3-EX-004",
    "dialogue-gate-check-s2": "PM-R3-EX-005", "dialogue-hall-locations-s1": "PM-R3-EX-005",
    "dialogue-library-help-s2": "PM-R3-EX-005", "dialogue-appointment-change-s2": "PM-R3-EX-005",
    "production-evidence-summary-p6": "PM-R3-EX-006", "production-team-handover-p3": "PM-R3-EX-006",
    "production-formal-resolution-p7": "PM-R3-EX-006",
}
excluded_ids = set(exceptions)
manual_ids = {r["id"] for r in rows if r["assessment"]["mode"] == "self-rubric"} | excluded_ids
assert len(manual_ids) == 327
flags = ("reliableComplianceEvidence","eligibleForMastery","eligibleForObjectiveProgress","eligibleForAutomaticSelection","eligibleForAutomaticRecovery")
review = jsonl("R36_COMMUNICATIVE_REVIEW.jsonl")
original = [r for r in review if r["originalPopulation"]]
assert len(original) == 59 and Counter(r["previous"]["mode"] for r in original) == {"interaction": 48, "mediation": 11}
assert len(review) == len({r["id"] for r in review})
review_ids = {r["id"] for r in review}
for item in review:
    row = by_id[item["id"]]
    assert item["prompt"] == row["objective"]["prompt"]
    assert item["proposed"] == row["communicativeMode"]
    assert item["reason"] and item["status"] and item["reference"] == row["reference"]
    assert item["limit"] and item["proposed"]["basis"] == "R3.6-item-specific-source-inspection"
    assert item["models"], item["id"]
    if item["rubric"] is not None:
        assert [x["criterion"] for x in item["rubric"]] == row["evidence"]["rubric"]
for r, c in zip(rows, data):
    assert json.loads(c["automation"]) == r["automation"]
    assert json.loads(c["reconciliation.recovery"]) == r["reconciliation"]["recovery"]
    assert c["communicativeMode.mode"] == (r["communicativeMode"]["mode"] or "")
    if r["communicativeMode"]["mode"] in ("interaction", "mediation"):
        assert r["id"] in review_ids
    assert r["automation"]["automaticGuidedSelection"] is False
    assert r["automation"]["automaticRecovery"] is False
    eligibility = r["automation"]["eligibility"]
    assert eligibility["manualDirectAccess"] is True and eligibility["eligibleForAutomaticRecovery"] is False
    if r["id"] in manual_ids:
        assert all(eligibility[k] is False for k in flags)
    if r["id"] not in excluded_ids:
        assert r["automation"]["restriction"] is None
    else:
        restriction_row = r["automation"]["restriction"]
        assert restriction_row["exceptionId"] == exceptions[r["id"]]
        assert restriction_row["manualDirectAccess"] is True and all(restriction_row[k] is False for k in flags)
        assert restriction_row["status"] == ("preventive-contextual-restriction" if exceptions[r["id"]] == "PM-R3-EX-006" else "open-temporary-exception")
for id in ("dialogue-evidence-briefing-s1","dialogue-committee-debate-s1","dialogue-research-interview-s1","dialogue-shift-briefing-s2","culture-music-review-w1"):
    assert by_id[id]["communicativeMode"]["mode"] == "production"
assert dict(Counter(r["communicativeMode"]["mode"] or "pending" for r in rows)) == summary["communicativeModes"]
assert load("R34_RECONCILIATION.json")["modes"] == summary["communicativeModes"]
for theme, counts in summary["byTheme"].items():
    assert dict(Counter(r["communicativeMode"]["mode"] or "pending" for r in rows if (r["theme"]["id"] or "pending") == theme)) == counts
relations = jsonl("R36_RECOVERY_RELATIONS.jsonl")
assert len(relations) == len({(r["originId"], r["targetId"]) for r in relations}) == 11600
formal = [r for r in relations if by_id[r["targetId"]]["assessment"]["isAssessment"]]
assert (len(formal), len({r["originId"] for r in formal}), len({r["targetId"] for r in formal})) == (228,114,45)
by_origin = {}
for r in relations:
    assert r["originId"] in ids_set and r["targetId"] in ids_set and r["originId"] != r["targetId"]
    assert r["targetIsAssessment"] == by_id[r["targetId"]]["assessment"]["isAssessment"]
    assert r["provenance"] and r["justification"] and r["relationType"] in ("specific-recovery","thematic-preparation","pending-relation")
    assert r["eligibleForAutomaticRecovery"] is False
    if r["targetIsAssessment"] or excluded_ids.intersection((r["originId"],r["targetId"])):
        assert r["validationStatus"] == "excluded"
    by_origin.setdefault(r["originId"], []).append(r)
for r in rows:
    rec = r["reconciliation"]["recovery"]
    assert rec["ids"] == rec["automaticIds"] == []
    for key, state in (("preparationIds","suggestion-only"),("specificManualIds","targeted-editorial-justification"),("pendingIds","pending-validation")):
        assert rec[key] == [x["targetId"] for x in by_origin.get(r["id"],[]) if x["validationStatus"] == state]
        assert all(not by_id[id]["assessment"]["isAssessment"] and id not in excluded_ids for id in rec[key])
for id in ("eo-pre-a1-u01-l02-e01","ev-appointments-listen-1","ev-work-writing-production"):
    assert not by_id[id]["reconciliation"]["recovery"]["specificManualIds"]
assert by_id["past-simple-practice-2"]["reconciliation"]["recovery"]["specificManualIds"] == ["past-simple-practice-3"]
contract = load("R36_R4_CONTRACT.json")
assert contract["sourceCommit"] == head
assert contract["schemaVersion"] == "R4.0-1" and not contract["automaticGuidedSelectionAuthorized"] and not contract["automaticRecoveryAuthorized"]
restriction = by_id[excluded]["automation"]["restriction"]
assert restriction["exceptionId"] == "PM-R3-EX-003" and restriction["status"] == "open-temporary-exception"
assert restriction["manualDirectAccess"] and all(restriction[key] is False for key in ("reliableComplianceEvidence","eligibleForMastery","eligibleForObjectiveProgress","eligibleForAutomaticSelection","eligibleForAutomaticRecovery"))
new_restriction = by_id[observed]["automation"]["restriction"]
assert new_restriction["exceptionId"] == "PM-R3-EX-004" and new_restriction["finding"] == "R36-OBS-001"
assert new_restriction["status"] == "open-temporary-exception"
assert new_restriction["manualDirectAccess"] and all(new_restriction[key] is False for key in ("reliableComplianceEvidence","eligibleForMastery","eligibleForObjectiveProgress","eligibleForAutomaticSelection","eligibleForAutomaticRecovery"))
assert contract["exclusions"] == [{"id": id, **by_id[id]["automation"]["restriction"]} for id in exceptions]
assert contract["normativeDecision"].endswith("#issuecomment-7551637595")
assert contract["selfRubricPolicy"] == {"defaultDeny": True, "adjudicatedIds": [], "manualDirectAccess": True, "reviewRequiredBeforePilotAndR5": True}
assert any(r["automation"]["eligibility"]["eligibleForAutomaticSelection"] for r in rows)
assert all(by_id[id]["automation"]["objectiveEvidence"] == "excluded-unreliable-compliance-evidence" for id in excluded_ids)
themes = load("R3_THEMATIC_PLAN.json")["themes"]
for t in themes:
    assert t["catalogueOnly"] and not t["automaticGuidedIds"] and not t["recoveryIds"] and not t["automaticRecoveryIds"] and not t["recover"]
    assert all(not by_id[id]["assessment"]["isAssessment"] and id not in excluded_ids for id in t["preparationIds"])
    assert not manual_ids.intersection(t["taskIds"] + t["controlledIds"] + t["evidence"]["representativeReferences"] + [id for a in t["practiceByMode"].values() for id in a])
    assert t["selfRubricIdsCatalogueOnly"] and set(t["selfRubricIds"]) == set(t["manualOnlyIds"])
    assert set(t["catalogueTaskIds"]) == set(t["taskIds"] + t["manualOnlyIds"])
    assert set(t["taskIds"]) == {id for a in t["practiceByMode"].values() for id in a}
    for mode, ids_for_mode in t["practiceByMode"].items():
        assert all(by_id[id]["communicativeMode"]["mode"] == mode for id in ids_for_mode)
    assert t["manualOnlyIds"] == [id for id in t["catalogueTaskIds"] if id in manual_ids]
for m in load("R3_MODULE_MAP.json"):
    assert m["catalogueOnly"] and not m["automaticGuidedIds"]
    assert m["manualOnlyIds"] == [id for id in m["taskIds"] if id in manual_ids]
for t in load("R34_TENSE_PLAN.json")["forms"] + load("R34_TENSE_PLAN.json")["sessions"]:
    assert t["catalogueOnly"] and not t["automaticGuidedIds"]
    ids_for_t = ([id for a in t["activityGroups"].values() for id in a] + t["transfer"]) if "activityGroups" in t else t["practiceIds"] + t["transferIds"]
    assert set(t["manualOnlyIds"]) == set(ids_for_t) & manual_ids
for link in graph["suggestedLinks"]:
    assert not link["automaticRecoveryIds"] and "recover" not in link
p = load("R3_CORRECTION_PROPOSALS.json")
assert Counter(x["severity"] for x in p) == {"P2":1,"P3":3,"editorial":13}
assert all(not x["contentChangeAuthorized"] and not x["appliedToFrozenContent"] and x["decisionStatus"] and x["decisionSource"] for x in p)
assert next(x for x in p if x["id"] == "R3-PROP-001")["exception"] == restriction
print("PASS R3.6 semantic exports", json.dumps({"originalReviews":59,"additionalReviews":len(review)-59,"modes":summary["communicativeModes"],"historicalRecoveryLinks":len(relations),"formalExcluded":len(formal),"automaticRecoveryLinks":0,"proposalSeverity":{"P2":1,"P3":3,"editorial":13}}))

manifest = root / "R34_EXPORT_MANIFEST.json"
assert not manifest.exists()
files = [{"path":p.name,"bytes":p.stat().st_size,"sha256":sha(p)} for p in sorted(root.iterdir()) if p.is_file()]
manifest.write_text(json.dumps({"sourceCommit":head,"activities":2400,"files":files},indent=2)+"\n",encoding="utf-8")
for item in load("R34_EXPORT_MANIFEST.json")["files"]:
    p = root / item["path"]
    assert p.stat().st_size == item["bytes"] and sha(p) == item["sha256"]
print("PASS R3.4 export integrity",json.dumps({"head":head,"activities":len(rows),"graphNodes":len(nodes),"files":len(files),"manifestSha256":sha(manifest)}))

# Verify the real R4 consumption boundary on each independently generated, verified export.
subprocess.run(["node", "tests/r4-entry-gate.mjs", str(root), head, sha(manifest)], check=True)
