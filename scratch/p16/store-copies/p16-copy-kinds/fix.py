import re,subprocess
def ed(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a[:70],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
R='packages/slice/restore/'
# begin.ts: back to how it was, since such a copy is a misfit now
ed(R+'src/begin.ts',
("StepOther, TableAt }","StepOther }"),
("fitOf, isOnlyLocked, isStatedAlike","fitOf, isStatedAlike"),
("// markers. Rows stated of a table that leaves only locked are a fault of the copy, and are not laid out.\n","// markers.\n"),
("""    if (carried === "rows" && isOnlyLocked(here)) addFault(query, "table_misstated", { scope, owner, table });
    else if (carried === "rows") add(""","""    if (carried === "rows") add("""),
("run.manifest.tables, state.tables(), entries.value","run.manifest.tables, entries.value"),
("""  own: ReturnType<RestoreState["tables"]>,
  entries: readonly""","""  entries: readonly"""),
("""  const keyOf = (at: TableAt): string => `${at.scope} ${at.owner} ${at.table}`;
  const stated = new Map(tables.map((table) => [keyOf(table), table]));
  const locked = new Set(own.filter(isOnlyLocked).map(keyOf));
""","""  const stated = new Map(tables.map((table) => [`${table.scope} ${table.owner} ${table.table}`, table]));
"""),
("""      const of = stated.get(keyOf(entry));
      if (of?.carried !== "rows" || locked.has(keyOf(entry))) {""","""      const of = stated.get(`${scope} ${owner} ${table}`);
      if (of?.carried !== "rows") {"""),
)
iso='''/** Whether a table's rows leave only locked, so that none is put back from a copy that states them open. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const isOnlyLocked = (own: RestorableTable | undefined): boolean => own?.exportClass === "leaves_locked";

'''
ed(R+'src/fit.ts',
(iso,''),
("function misfitOf(stated: TableStated, own: RestorableTable | undefined): Misfit | null {\n",
'''/** Whether a table's rows leave only locked. */
const isOnlyLocked = (own: RestorableTable | undefined): boolean => own?.exportClass === "leaves_locked";

// A copy that states such a table in any way but as withheld would bring its rows, or its markers' keys, in the open.
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:xvmk0h — A source's records are exempt from purge and never leak
function misfitOf(stated: TableStated, own: RestorableTable | undefined): Misfit | null {
  if (isOnlyLocked(own) && stated.carried !== "none") return "table_only_locked";
'''),
('''/** The tables whose rows are written here: all the copy carries but those rebuilt here from others, and those whose rows
 *  leave only locked, which put the copy at fault. */''','''/** The tables whose rows are written here: all the copy carries but those rebuilt here from others. */'''),
("const passed = new Set(own.filter((table) => table.derivedFrom.length > 0 || isOnlyLocked(table)).map(keyOf));","const rebuilt = new Set(own.filter((table) => table.derivedFrom.length > 0).map(keyOf));"),
("!passed.has(","!rebuilt.has("),
)
ed(R+'contract.ts',
(''' *  of a later release's shape; it says it is rebuilt from others, and here nothing rebuilds it; or the copy states it
 *  twice. A copy that a later release took waits for this one to be updated. */
export type Misfit = "table_unknown" | "table_newer" | "table_not_rebuilt" | "table_repeated";''',
''' *  of a later release's shape; it says it is rebuilt from others, and here nothing rebuilds it; its rows leave only
 *  locked here (`leaves_locked`), and the copy states that it carries them open, or what they are rebuilt from, so that
 *  none of them, and no marker of one, is taken from it (`table_only_locked`); or the copy states it twice. A copy that
 *  a later release took waits for this one to be updated. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:xvmk0h — A source's records are exempt from purge and never leak
export type Misfit =
  | "table_unknown"
  | "table_newer"
  | "table_not_rebuilt"
  | "table_only_locked"
  | "table_repeated";'''),
("but for three things","but for two things"),
(''' A
 *  copy that states rows of a table whose rows leave only locked here (`leaves_locked`) is at fault, though nothing else
 *  is held to the tables declared here: no such row is ever put back. And
''',''' And
'''),
)
ed(R+'CLAUDE.md',("Rows of a table that leaves only locked here put a copy at fault, whatever it says of itself. ","A copy that carries open a table that leaves only locked here cannot be put back, whatever it says of itself (`table_only_locked`). "))
W='packages/edge/words/src/words/'
ed(W+'codes/slice-restore.ts',('  table_repeated:','  table_only_locked:\n    "This is about your team\'s sources, which leave only locked, and the copy holds it unlocked. It is not put back.",\n  table_repeated:'))
ed(W+'programs.ts',
('  "misfit.table_repeated":','  "misfit.table_only_locked":\n    "This is about your team\'s sources, which leave only locked, and the copy holds it unlocked, so the copy can\'t be put back: {what}",\n  "misfit.table_repeated":'),
('"The copy holds something it says it leaves out: {what}"','"The copy holds something that has to stay out of it: {what}"'))
ed(W+'acts.ts',('"The copy is complete as of today."','"It is closed as it stands today, and nothing is added to it."'))
X='packages/slice/export/'
ed(X+'contract.ts',
(''' *  checker expects, whatever the manifest says; or of one it does not state at all. */''',''' *  checker expects, whatever the manifest says; or of one it does not state at all; or a marker stands in such a
 *  table. */'''),
("where it\n *  stopped: every table whose rows are carried,","where it\n *  stopped: its kind, every table whose rows are carried,"),
('''export const exportProgress: Op<
  { readonly export: string },
  {
''','''export const exportProgress: Op<
  { readonly export: string },
  {
    readonly kind: TeamCopyKind;
'''),
("// canon:0c6kn6 — Purge\nexport const exportProgress","// canon:0c6kn6 — Purge\n// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without\nexport const exportProgress"),
)
ed(X+'src/declare.ts',('''  ExportArgs,
  {
    readonly began: Instant;
    readonly ends: Instant;
    readonly completed''','''  ExportArgs,
  {
    readonly kind: TeamCopyKind;
    readonly began: Instant;
    readonly ends: Instant;
    readonly completed'''))
ed(X+'src/manifest.ts',("type Progress = {\n","type Progress = {\n  readonly kind: TeamCopyKind;\n"),
("  TableStated,\n} from \"../contract.ts\"","  TableStated,\n  TeamCopyKind,\n} from \"../contract.ts\""),
("const { export: id, began, ends, completed } = opened.value;\n  const taken = partsTaken(state.query, id);","const { export: id, kind, began, ends, completed } = opened.value;\n  const taken = partsTaken(state.query, id);"),
("  return accept({\n    began,\n    ends,\n    completed,\n    tables: carriedOf","  return accept({\n    kind,\n    began,\n    ends,\n    completed,\n    tables: carriedOf"))
T='packages/tool/team-copy/'
ed(T+'src/take.ts',
("  readonly #export: string;\n","  readonly #export: string;\n  /** Whether the kind of the copy is still to be said. */\n  #isKindUnsaid: boolean;\n"),
("folder: CopyFolder, id: string) {","folder: CopyFolder, { id, isBegunNow }: Held) {"),
("    this.#export = id;\n","    this.#export = id;\n    this.#isKindUnsaid = !isBegunNow;\n"),
("const shape = { completed:","const shape = { kind: \"text\", completed:"),
("    const { completed, tables, uncarried, markers } = await this.progress();\n","""    const { kind, completed, tables, uncarried, markers } = await this.progress();
    if (this.#isKindUnsaid) this.#session.kind(kind);
    this.#isKindUnsaid = false;
"""),
("class Taker {","/** The export a folder holds, and whether it was begun by this run, which then said its kind. */\ntype Held = { readonly id: string; readonly isBegunNow: boolean };\n\nclass Taker {"),
("): Promise<string> {\n  const noted","): Promise<Held> {\n  const noted"),
("return taking.export;\n  }","return { id: taking.export, isBegunNow: false };\n  }"),
("  session.kind(kind);\n  return id;","  session.kind(kind);\n  return { id, isBegunNow: true };"),
("  const id = await takingIn(session, civicsmith, folder, asked);\n  const taker = new Taker(session, civicsmith, folder, id);","  const held = await takingIn(session, civicsmith, folder, asked);\n  const taker = new Taker(session, civicsmith, folder, held);"),
('session.say("program.completed", { what: id });','session.say("program.completed", { what: held.id });'),
)
ed(T+'src/put-back.ts',
("    session.verdict(checked.value);\n    return 1;","    session.verdict(checked.value);\n    await session.describe(given.copy);\n    return 1;"),
("  if (found.misfits.length > 0) return 1;","  if (found.misfits.length > 0) {\n    await session.describe(given.copy);\n    return 1;\n  }"),
)
ed(T+'contract.ts',
('''Each of the three commands
 *  says which kind the copy is, and what it leaves out: by its kind, and of what members wrote. `take` says the first
 *  as soon as the export has begun, before anything is taken. Every copy it takes is a reduced one.''',
'''Each of the three commands
 *  says which kind the copy is, and what it leaves out: by its kind, and of what members wrote, as the copy's manifest
 *  states them, whether or not the copy is verified; one whose manifest can't be read is said to be so. `take` says the
 *  first as soon as the export has begun, or is gone on with, before anything is taken. Every copy it takes is a reduced
 *  one.'''))
ed(T+'test/workers/support.ts',('  "misfit.table_repeated": true,','  "misfit.table_only_locked": true,\n  "misfit.table_repeated": true,'))
ed(T+'test/workers/taking.cases.ts',('''[0, ["program.goes_on", ...TAKEN.slice(4, -1), "kind.reduced", "lacks.reduced", "left_out.private_leads"]],
      "nothing is taken twice",''','''[0, ["program.goes_on", ...TAKEN.slice(1, 3), ...TAKEN.slice(4)]],
      "its kind is said again, and nothing is taken twice",'''))
ed(T+'test/workers/putting-back.cases.ts',
('assert.deepEqual([ran.status, ran.keys], [1, ["misfit.table_unknown"]]);','assert.deepEqual(\n        [ran.status, ran.keys],\n        [1, ["misfit.table_unknown", "kind.reduced", "lacks.reduced", "left_out.private_leads"]],\n      );'),
('assert.deepEqual([here.status, here.keys[0]], [1, "verdict.not_verified"]);','assert.deepEqual([here.status, here.keys[0]], [1, "verdict.not_verified"]);\n    assert.ok(here.keys.includes("kind.reduced"));'))
s=open(R+'test/workers/releases.cases.ts').read()
a=s.index('  "rows of a table that leaves only locked today put a copy'); b=s.index('  // canon:hv0erp',a)
s=s[:a]+'''  // canon:xvmk0h — A source's records are exempt from purge and never leak
  "a table that leaves only locked today, which a copy states as carried or as rebuilt, is named, and none is put back":
    async (s, env) => {
      const open = simple("noted");
      const old = { tables: [open], readings: says("noted"), rebuilds: () => [] };
      const copy = await takenFrom(s, env, old, sql`INSERT INTO ${open} (id) VALUES ('n')`);
      const w = await world(s, env, { ...old, tables: [simple("noted", "leaves_locked")] });
      const asRebuilt = rewritten(copy, {
        manifest: (manifest) => ({
          ...manifest,
          tables: (manifest.tables as { [field: string]: JsonValue }[]).map((one) => {
            const { scope, owner, table: name, class: under } = one as { [field: string]: string };
            if (owner !== PROBE) return one;
            return { scope, owner, table: name, class: under, carried: "rule", derivedFrom: ["other"] } as never;
          }),
        }),
      });
      for (const stated of [copy, asRebuilt]) {
        const { misfits } = await looked(w, readCopy, { manifest: textOf(stated) });
        assert.deepEqual(named(misfits), [["noted", "table_only_locked"]]);
        const args = { manifest: textOf(stated), fingerprint: fingerprintOf(stated), reason: "Moved." };
        refusedWith(await act(w, beginRestoration, args), "copy_misfits");
      }
    },

'''+s[b:]
open(R+'test/workers/releases.cases.ts','w').write(s)
ed(R+'test/workers/releases.cases.ts',
('''      const isExportLog = ({ owner, table }: { readonly [field: string]: unknown }) =>
        owner === EXPORT_PACKAGE.name && table === "log";
''','''      const isLogOf =
        (of: string) =>
        ({ owner, table }: { readonly [field: string]: unknown }) =>
          owner === of && table === "log";
      const [isExportLog, isRestoreLog] = [isLogOf(EXPORT_PACKAGE.name), isLogOf(RESTORE_PACKAGE.name)];
      const before = {
        export: "EXPORT-2026-0099",
        at: "2026-01-02T03:04:05Z",
        by_actor: "operator",
        reason: "Moved once before.",
        fingerprint: "0".repeat(64),
        known: 1,
        counts: "{}",
        remarks: 0,
        empty: "[]",
      };
'''),
("of a log that kept none.","of logs that kept none."),
('''        page: (rows, entry) => (isExportLog(entry) ? rows.map(({ kind: _, ...row }) => row) : rows),''','''        page: (rows, entry) => {
          if (isRestoreLog(entry)) return [before];
          return isExportLog(entry) ? rows.map(({ kind: _, ...row }) => row) : rows;
        },'''),
("isExportLog(one) ? { ...one, step: 1 } : one","isExportLog(one) || isRestoreLog(one) ? { ...one, step: 1 } : one"),
('''[copy.manifest.export, "reduced"]);
    },''','''[copy.manifest.export, "reduced"]);
      const restored = (await looked(w, restorationLog, {}, "admin")).entries;
      assert.deepEqual(
        restored.map((one) => [one.export, one.kind]),
        [copy.manifest.export, before.export].map((id) => [id, "reduced"]),
      );
    },'''),
("  RESTORE_READINGS,\n","  RESTORE_PACKAGE,\n  RESTORE_READINGS,\n"))
