"""Writes ../map/wave0.tsv once wave 0's folds are applied: every unit of the two sources with its
disposition and keys. Keys are found by title under Foundation (titles are unique there).
Run from the repository root with the canon environment set:  python3 docs/canon-index/population/wave0/map.py
"""
import json, os, pathlib, subprocess, sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
import wave0 as W

ROOT = pathlib.Path(__file__).resolve().parents[4]
CANON = ["node", str(ROOT / "tools/canon/cli/canon.mjs")]


def canon(*a):
    return json.loads(subprocess.run(CANON + list(a) + ["--json"], capture_output=True, text=True, check=True).stdout)


def keys_by_title(root):
    out = {}
    def walk(k):
        for c in canon("ls", k):
            out.setdefault(c["title"], c["key"])
            if c.get("children"):
                walk(c["key"])
    walk(root)
    return out


K = keys_by_title("94zma5")
rows = []


def row(doc, section, unit, disp, titles=(), note=""):
    ks = []
    for t in titles:
        if t not in K:
            sys.exit(f"not in the canon yet: {t}")
        ks.append(K[t])
    rows.append([doc, section, unit, disp, ",".join(ks), note])


def walk_nodes(nodes):
    for n in nodes:
        if n["kind"] != "group":
            doc = W.BRIEF if n["unit"].startswith("brief") else W.PRIN
            section = n["unit"].split("§")[1].split()[0].split(".")[0]
            row(doc, section, n["unit"], "entered", [n["title"]])
        walk_nodes(n["children"])


for _, _, nodes in W.FOLDS:
    walk_nodes(nodes)

B, P = W.BRIEF, W.PRIN
row(B, "4", "brief §4 requirement 10: the directory's current address", "reference", [],
    "The directory's address is a fact about one deployment; kept as reference, not canon (organizing rule 7)")
row(B, "6", "brief §6 four parties", "entered", ["Four parties, not two", "The machine looks; the member concludes", "Judgment has a limited object"])
row(B, "8", "brief §8 the seventeen constructs", "superseded", [],
    "The old canon's division into constructs; the tree's organization replaces it (harvest map §6 item 93)")
row(B, "10", "brief §10 words used throughout", "later-wave", [],
    "Terms enter with the specs' own Terms, in waves 1 to 4, each in the group of its subject")
row(P, "1", "principles §1 purpose and trustworthiness", "entered", ["Civicsmith's purpose", "The product is the trustworthiness of the record", "Credible facts"])
for unit, titles in [
        ("protocol is the authority", ["Fully distributed", "No single point of failure"]),
        ("useful to one person", ["Works at every scale without modification", "Who Civicsmith is for"]),
        ("no gatekeepers", ["Quality by publishing standards and reproducibility, not gatekeepers", "Each team keeps its own accepted body of work"]),
        ("policy-neutral", ["Policy-neutral"]),
        ("tools are advisory", ["Tools are advisory, transparent and optional"])]:
    row(P, "2", "principles §2 " + unit, "same-as", titles, "The founding principle restates a design requirement or operational principle; one home (organizing rule 2)")
for unit, title in [("absence", "Absence is recorded"), ("undetermined", "Undetermined is a first-class answer"),
                    ("strength", "Strength is derived, never stated"), ("free outcomes", "An outcome that costs nothing is not evidence"),
                    ("derived informs", "Derived things inform; authored acts bind"), ("bias", "Bias is declared"),
                    ("publication one-way", "Publication is one-way"), ("respect", "The member is respected")]:
    row(P, "2", "principles §2 " + unit, "entered", [title])
row(P, "3", "principles §3.1-3.8 the machine and the member in detail", "later-wave", [],
    "Operational rules of the parties: Common ground › The parties (wave 1, with spec 11), linked to the doctrine by because")
row(P, "4", "principles §4 corrections to the harvest map", "process", [],
    "Corrections to a document, applied to the map; its last row is the session's proposal, not Bob's, and is not entered")
row(P, "5", "principles §5 tensions", "later-wave", [],
    "Item 1 settled as design requirement 12's current wording (entered); item 4 settled as the disclosure in 'Bias is declared' (entered); items 2-3 enter with specs 03 and 13 (waves 1-2)")
row(P, "6", "principles §6 decided and open", "later-wave", [],
    "The assistant's decisions and open points enter with spec 11 (wave 1), open points as open entries")
row(P, "6a", "principles §6a corrections from the specs", "later-wave", [],
    "Strength and bias corrections are in the entries above; the rest enter with specs 03, 07, 08 and 11")
row(P, "7", "principles §7 what was not read", "process", [], "About the document's own reading")

out = ROOT / "docs/canon-index/population/map/wave0.tsv"
out.parent.mkdir(exist_ok=True)
out.write_text("\t".join(["source", "section", "unit", "disp", "keys", "note"]) + "\n" + "\n".join("\t".join(r) for r in rows) + "\n")
print(len(rows), "rows ->", out)
