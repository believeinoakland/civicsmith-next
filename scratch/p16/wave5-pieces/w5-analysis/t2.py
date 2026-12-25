p="src/tables.ts"; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a); s=s.replace(a,b)
i=s.index("/** Every calculation: its id"); j=s.index("/** The rows a calculation was computed over")
s=s[:i]+'''/** Every calculation: its id, numbered in the order made; its engine, kind, question, terms, period, workbook,
 *  threshold, method and method note; its result key, target reading (as JSON) and when its results were computed; its
 *  status as last recomputed, whether it is stale being its stalings' to say; its acceptance, with the number of the
 *  recompute kept with it, for a workbook; its focus; who made it and when. Its inputs, recipe, results, grade facts, the passages it
 *  cites that could not be placed, and what its evaluation read besides its inputs are in `HELD_JSON`. */
// canon:9kdg28 — Calculation
// canon:37329b — A calculation is evaluated when it is created, and its results are stored under the result key
export const CALCULATION = table("calculation", "mutable", [], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, id TEXT NOT NULL UNIQUE, engine TEXT NOT NULL, kind TEXT, question TEXT NOT NULL, terms TEXT NOT NULL, period TEXT NOT NULL, workbook TEXT, threshold TEXT, method TEXT NOT NULL, method_note TEXT, result_key TEXT NOT NULL, target TEXT, computed_at TEXT NOT NULL, status TEXT NOT NULL, accepted_by TEXT, accepted_at TEXT, accepted_reason TEXT, accepted_recompute INTEGER, focus TEXT, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_focus ON ${t} (focus, seq)`,
]);

'''+s[j:]
r("occurrence TEXT NOT NULL)`,\n    sql`CREATE INDEX ${t}_by_occ","occurrence TEXT NOT NULL, started TEXT)`,\n    sql`CREATE INDEX ${t}_by_occ")
r("`null` where nothing says whom it may be shown to, as in a row written before it was\n *  kept. */","`null` where nothing says whom it may be shown to. */")
r("where a table superseded what it was computed over, the two declarations, the\n *  one superseded and the one superseding, both `null` for any other change. A calculation is marked once for each such\n *  cause, and is stale to a call only by a cause whose declarations the call may see.","where a table superseded what it was computed over, that supersession, as\n *  `substrate/datasets` names it, `null` for any other change. A calculation is marked once for each such cause, and is\n *  stale to a call only by a cause that holds for it.")
r("superseded INTEGER, superseding INTEGER,","supersession TEXT,")
r("its capture's grade, what\n *  `found/formats` read of it (as JSON) and its lint findings (as JSON). */","its capture's grade (as JSON).\n *  What `found/formats` read of it, and its lint findings, are in `HELD_JSON`. */")
r("grade TEXT NOT NULL, envelope TEXT NOT NULL, lint TEXT NOT NULL)","grade TEXT NOT NULL)")
r("/** Every recompute of a workbook (as JSON), latest last. */","/** Every recompute of a workbook, latest last, by its outcome; the whole of it is in `HELD_JSON`. */")
r("seq INTEGER NOT NULL, recompute TEXT NOT NULL)","seq INTEGER NOT NULL, outcome TEXT NOT NULL)")
r('''answers (`null` for none), the proposal (as JSON), who proposed it, whether as machine work, and for whom (`null`
 *  where the call names no member), when, and how it was taken up, by whom, when and what it made; or its setting aside
 *  (as JSON: by whom, when and why). At most one of the two decides it. */''','''answers (`null` for none), the capture it names (`null` where it is of no table's structure), who proposed it, whether
 *  as machine work, and for whom (`null` where the call names no member), when; and by whom it was taken up, when, why
 *  and what it made; or its setting aside (as JSON: by whom, when and why). At most one of the two decides it. The
 *  proposal, and how it was taken up, are in `HELD_JSON`. */''')
r("request TEXT, proposal TEXT NOT NULL,","request TEXT, capture TEXT,")
r("made_at TEXT NOT NULL, uptake TEXT, taken_by TEXT, taken_at TEXT, made TEXT)","made_at TEXT NOT NULL, taken_by TEXT, taken_at TEXT, taken_reason TEXT, made TEXT, set_aside TEXT)")
open(p,"w").write(s)
