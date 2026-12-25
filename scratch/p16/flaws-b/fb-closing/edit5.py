B='/home/user/fb-closing/packages/kernel/store/'
def sub(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a); return s.replace(a,b)
w=open(B+'src/watch.ts').read()
i=w.index("// Every table a write that names those given may reach"); j=w.index("/** Notes so many rows the restorer put in a table")
w=w[:i]+'''// Every table a write in which may reach the one given, itself among them: by a trigger, which reaches what its text
// names, and by a foreign key, which reaches the table that has it.
function reaching(state: StoreState, physical: string): ReadonlySet<string> {
  const found = new Set([physical]);
  // A set gives what is added to it while it is gone through.
  for (const name of found) {
    const ways = state.exec(
      "SELECT type, tbl_name, sql FROM sqlite_master WHERE (type = 'trigger' AND instr(sql, ?) > 0) OR (type = 'table' AND name = ? AND instr(upper(sql), 'REFERENCES') > 0)",
      name,
      name,
    );
    for (const { type, tbl_name, sql } of ways) {
      const named = namedIn(String(sql));
      if (type === "table") for (const other of named) found.add(other);
      else if (named.includes(name)) found.add(String(tbl_name));
    }
  }
  return found;
}

/** Notes, where a restoration is open, a write that may reach a full-text table that holds its own text and is held to
 *  what is put back; `text` names the tables written in. `but` is one the restorer itself put rows in. */
export function noteWrite(state: StoreState, text: string, but?: string): void {
  if (!isOpen(state)) return;
  const virtual = state
    .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND sql LIKE 'CREATE VIRTUAL TABLE%'")
    .map((row) => String(row.name))
    .filter((name) => name !== but && holdsOwnRows(state, name));
  if (virtual.length === 0) return;
  const named = namedIn(text);
  const tables = takingIn(state);
  for (const kept of keptTables(state)) {
    if (!virtual.includes(kept.physical) || !isHeld(kept, tables)) continue;
    const from = reaching(state, kept.physical);
    if (named.some((name) => from.has(name))) state.exec(noteDisturbed(kept.scope));
  }
}

'''+w[j:]
open(B+'src/watch.ts','w').write(w)
r=open(B+'src/restore.ts').read()
i=r.index("// | open     "); j=r.index("// | closed   ")
r=r[:i]+"""// | open             | tables have a row of how far they came, `CLOSING` | a call that finds nothing else wrote          |
// |                  | has none                                          |                                               |
// | brought forward, | `CLOSING` has its row of no table, and a table    | each step, run and recorded, until none is    |
// | in part          | has a step left to run                            | left                                          |
// | indexed, in part | every step is run, and an index has no row in     | a stretch of its rows; an index another hand  |
// |                  | `CLOSING` that says whole and bears its mark      | wrote in, or a step run since, begins it anew |
"""+r[j:]
open(B+'src/restore.ts','w').write(r)
c=open(B+'contract.ts').read()
c=sub(c,""" *  removed, whether or not as many are held as were put back; or a scope's tombstones are not as many. The
 *  restoration stays open: the copy is to be discarded, and another made. */""",""" *  removed, whether or not as many are held as were put back; or a scope's tombstones are not as many. In a full-text
 *  table that keeps its own text, whose rows the engine watches for nobody, every write of rows by a package's statement
 *  that names the table, or that may set off a trigger that does, counts as one of these. The restoration stays open:
 *  the copy is to be discarded, and another made. */""")
c=sub(c,""" *  What a call did stays done, each step and each stretch of an index in a commit of its own, so a call broken off or a
 *  restart goes on after the last. Until it is closed""",""" *  What a call did stays done once it returned, and a restart goes on after it. The platform keeps what is written
 *  without a pause together: a call broken off leaves nothing of what it did, and calls made without an `await` between
 *  them are kept, or lost, as one. Until it is closed""")
c=sub(c,""" *  `work` is what one call does at most, in rows: those of the tables whose steps it runs and those it indexes, where a
 *  row's text counts for more rows the longer it is; left out,""",""" *  `work` is what one call does at most, in rows: those put back in the tables whose steps it runs, and those it
 *  indexes, where a row counts for more rows the more bytes its text and blobs hold; left out,""")
open(B+'contract.ts','w').write(c)
