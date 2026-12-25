R='/home/user/p16-copy-kinds/packages/'
def ed(f,*prs):
    p=R+f; s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(f,s.count(a),a[:90])
        s=s.replace(a,b)
    open(p,'w').write(s)
K='// canon:5871np — A team\'s copy is complete with an administrator\'s signature, and a reduced one without\n'
M='// canon:m99y27 — A source\'s records leave the team only in a complete copy, locked with the passphrases of the members who may see them\n'
ed('tool/team-copy/contract.ts',
('''its own lines. `kind`
 *  says which kind the copy is, and `lacks` what a reduced one leaves out by its kind; `left_out`,
 *  what the copy leaves out of what members wrote, each of whom is told in the app; `unstated`, that the copy was made
 *  before exports said so.''','''its own lines. `kind` says which
 *  kind the copy is, and `lacks` what a reduced one leaves out by its kind; `left_out`, what the copy leaves out of what
 *  members wrote, each of whom is told in the app; `unstated`, that the copy was made before exports said so.'''),
(''' *  `put-back` checks the copy here first, says which kind it is and which tables will come back empty, and gives it to a new Civicsmith,
 *  which checks it again''',''' *  `put-back` checks the copy here first, says which kind it is and which tables will come back empty, and gives it to a
 *  new Civicsmith, which checks it again'''),
)
ed('tool/team-copy/test/workers/support.ts',
('import {\n  EXPORT_PACKAGE,','import {\n  carriedAs,\n  EXPORT_PACKAGE,'),
('  "found.form_unknown": true,\n','  "found.form_unknown": true,\n  "found.kind_unread": true,\n'),
('  "empty.never_leaves": true,\n','  "empty.never_leaves": true,\n  "empty.only_locked": true,\n'),
('  "left_out.private_leads": true,\n','  "kind.complete": true,\n  "kind.reduced": true,\n  "lacks.reduced": true,\n  "left_out.private_leads": true,\n'),
('''      ({ owner, table: of, exportClass }) =>
        ({
          scope,
          owner,
          table: of,
          carried: exportClass === "never" ? "none" : "rows",
          class: exportClass,
        }) as TableExpected,
''','''      (declared): TableExpected => ({ scope, owner: declared.owner, table: declared.table, ...carriedAs(declared) }),
'''),
('''      const isOperator = presented === "operator";
''','''      if (presented === ADMINISTRATOR) {
        const session = "s-admin" as SessionId;
        return { ok: true as const, value: { caller: actor, class: "interface" as const, actsFor: actor, session } };
      }
      const isOperator = presented === "operator";
'''),
('    registerSightProducer(ops, () => ({\n','    registerSightProducer(ops, ({ caller }) => ({\n'),
('skeleton: [], administers: false }','skeleton: [], administers: String(caller) === ADMINISTRATOR }'),
('// ---- a Civicsmith ----\n','// ---- a Civicsmith ----\n\n/** The credential of an administrator\'s session. */\nexport const ADMINISTRATOR = "admin";\n'),
('  registerSourceKey,\n  serve,\n','  registerSourceKey,\n  type SessionId,\n  serve,\n'),
('export const TABLES = [BODY, VERSION, SECRET];','/** Who gave what, which leaves only locked. */\nexport const GIVEN_BY = table("given_by", "leaves_locked", ["id"], (t) => [\n  sql`CREATE TABLE ${t} (id TEXT PRIMARY KEY)`,\n]);\nexport const TABLES = [BODY, VERSION, SECRET];'),
)
ed('tool/team-copy/test/workers/taking.cases.ts',
('  "program.begun",\n  "program.took",','  "program.begun",\n  "kind.reduced",\n  "lacks.reduced",\n  "program.took",'),
('[0, ["verdict.verified", "program.fingerprint", "left_out.private_leads"]]','[0, ["verdict.verified", "program.fingerprint", "kind.reduced", "lacks.reduced", "left_out.private_leads"]]'),
('["program.goes_on", ...TAKEN.slice(2)]','["program.goes_on", ...TAKEN.slice(4, -1), "kind.reduced", "lacks.reduced", "left_out.private_leads"]'),
)
ed('tool/team-copy/test/workers/putting-back.cases.ts',
('          "empty.never_leaves",\n          "left_out','          "empty.never_leaves",\n          "kind.reduced",\n          "lacks.reduced",\n          "left_out'),
('import type { Civicsmith } from "../../contract.ts";\nimport {\n  BODY,','import type { Civicsmith } from "../../contract.ts";\nimport {\n  ADMINISTRATOR,\n  BODY,'),
('  fill,\n  MemoryFolder,','  fill,\n  GIVEN_BY,\n  MemoryFolder,'),
('import { type JsonValue, sha256 } from "@civicsmith/kernel-grammar";\nimport type { Actor } from "@civicsmith/kernel-store";\n','import { type JsonValue, sha256 } from "@civicsmith/kernel-grammar";\nimport { type Actor, sql } from "@civicsmith/kernel-store";\n'),
('  // canon:9w0rm1 — After a team\'s copy is put back, one of its present administrators gets in first\n  "once a copy is put back','''  '''+K+'''  // canon:pg8wrt — Every full export is recorded and every administrator is told
  "a copy is said to be a reduced one wherever it is told of, from its beginning until it is put back": async (
    s,
    env,
  ) => {
    const tables = [...TABLES, GIVEN_BY];
    const old = await world(s, env, "tool-kind", tables);
    await fill(old);
    write(old, sql`INSERT INTO ${GIVEN_BY} (id) VALUES ('Dana gave it')`);
    const folder = new MemoryFolder();
    const kinds: JsonValue[] = [];
    const kindOf = async (w: World, op: string, args: JsonValue, list: string | null) => {
      const answered = await w.at(list === null ? "operator" : ADMINISTRATOR)(op, args);
      assert.ok(answered.ok, op);
      const told = answered.value as { readonly [field: string]: JsonValue };
      return ((list === null ? told : (told[list] as JsonValue[])[0]) as { readonly kind: JsonValue }).kind;
    };
    const taking: Civicsmith = async (op, args) => {
      const answered = await old.at("operator")(op, args);
      if (op === "begin_export" && answered.ok)
        kinds.push((answered.value as { readonly written: { readonly kind: JsonValue } }).written.kind);
      return answered;
    };
    const took = await program(TAKE, folder, taking, old.own);
    assert.deepEqual([took.status, took.keys.slice(0, 3)], [0, ["program.begun", "kind.reduced", "lacks.reduced"]]);
    kinds.push(await kindOf(old, "export_log", { after: null }, "entries"));
    kinds.push(await kindOf(old, "export_notices", {}, "notices"));
    const manifest = folder.text("manifest.json");
    kinds.push(JSON.parse(manifest).kind);
    const checked = await program(["check", "copy"], folder, null, old.own);
    assert.deepEqual([checked.status, checked.keys.includes("kind.reduced")], [0, true]);
    await emptied(s);
    const w = await world(s, env, "tool-kind-new", tables);
    kinds.push(await kindOf(w, "read_copy", { manifest }, null));
    const back = await putBack(w, folder);
    assert.equal(back.status, 0);
    assert.ok(back.lines.some((line) => line.startsWith("empty.only_locked corpus @civicsmith/slice-probe given_by")));
    const after = back.lines.findIndex((line) => line.startsWith("program.put_back"));
    assert.ok(back.lines[after + 1]?.startsWith("kind.reduced"));
    kinds.push(await kindOf(w, "restoration_log", {}, "entries"));
    assert.deepEqual(kinds, Array(6).fill("reduced"));
  },

  // canon:9w0rm1 — After a team\'s copy is put back, one of its present administrators gets in first
  "once a copy is put back'''),
)
ed('slice/export/test/support.ts',('    export: ID,\n    team:','    export: ID,\n    kind: "reduced",\n    team:'))
ed('slice/export/test/verify.test.ts',
('test("a part of the manifest missing, altered',K+'''test("a copy that calls itself complete is found so, whatever else its manifest says", async () => {
  const complete = changed((from) => {
    from.manifest = (manifest) => ({ ...manifest, kind: "complete", signed: "by whom" });
  });
  const verdict = await check(complete);
  assert.deepEqual([codes(verdict), verdict.fingerprint], [["kind_unread"], complete.fingerprint]);
});

test("a part of the manifest missing, altered'''),
('''// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("a copy may say that a table leaves only locked, and a row of it is then found", async () => {''','''// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
'''+M+'''test("a copy may say that a table leaves only locked, and a row of it is found, whatever the copy says", async () => {'''),
('''  assert.deepEqual(found(await check(leaked, given)), [{ code: "withheld_carried", at: at("links", { index: 0 }) }]);
''','''  assert.deepEqual(found(await check(leaked, given)), [{ code: "withheld_carried", at: at("links", { index: 0 }) }]);
  const opened = changed((from) => {
    from.tables.push({ ...table, carried: "rows", class: "exported", step: 1, key: ["id"] });
    from.rows.links = [[{ id: 1 }]];
  });
  assert.deepEqual(found(await check(opened, given)), [
    { code: "table_misstated", at: at("links") },
    { code: "withheld_carried", at: at("links", { index: 0 }) },
  ]);
'''),
)
ed('slice/export/test/workers/log.cases.ts',('        export: holder.export,\n        began:','        export: holder.export,\n        kind: "reduced",\n        began:'))
ed('slice/restore/test/workers/refusals.cases.ts',
('      [other, "form_unknown"],\n','      [other, "form_unknown"],\n      [JSON.stringify({ ...JSON.parse(textOf(copy)), kind: "complete" }), "kind_unread"],\n'),
('"a manifest that is none, of another form, or not','"a manifest that is none, of another form or of a complete copy, or not'))
ed('slice/restore/test/workers/putting-back.cases.ts',
('      assert.deepEqual(entry, {\n        export: copy.manifest.export,\n','      assert.deepEqual(entry, {\n        export: copy.manifest.export,\n        kind: "reduced",\n'))
ed('slice/restore/test/workers/releases.cases.ts',
('const simple = (name: string, exportClass: "exported" | "never" = "exported",','const simple = (name: string, exportClass: "exported" | "leaves_locked" | "never" = "exported",'),
('''      // It was made before exports said what they leave out.
      // canon:k0cnxx — A team can leave
      const earlier = rewritten(copy, { manifest: ({ leftOut: _, ...manifest }) => manifest });
''','''      // It was made before exports said what they leave out, or their kind, and of a log that kept none.
      // canon:k0cnxx — A team can leave
      const isExportLog = ({ owner, table }: { readonly [field: string]: unknown }) =>
        owner === EXPORT_PACKAGE.name && table === "log";
      const earlier = rewritten(copy, {
        page: (rows, entry) => (isExportLog(entry) ? rows.map(({ kind: _, ...row }) => row) : rows),
        manifest: ({ leftOut: _, kind: __, ...manifest }) => ({
          ...manifest,
          tables: (manifest.tables as { [field: string]: JsonValue }[]).map((one) =>
            isExportLog(one) ? { ...one, step: 1 } : one,
          ),
        }),
      });
'''),
('      assert.equal(found.leftOut, null);\n','      assert.deepEqual([found.leftOut, found.kind], [null, "reduced"]);\n'),
('''        { id: "b", words: "eleven", size: 6 },
      ]);
    },
''','''        { id: "b", words: "eleven", size: 6 },
      ]);
      const [logged] = (await looked(w, exportLog, { after: null }, "admin")).entries;
      assert.deepEqual([logged?.export, logged?.kind], [copy.manifest.export, "reduced"]);
    },
'''),
('import { EXPORT_READINGS, verifyExport } from "@civicsmith/slice-export";','import { EXPORT_PACKAGE, EXPORT_READINGS, exportLog, verifyExport } from "@civicsmith/slice-export";'),
('import {\n  type OwnerReadings,\n  type OwnerRebuild,','import type { JsonValue } from "@civicsmith/kernel-grammar";\nimport {\n  type OwnerReadings,\n  type OwnerRebuild,'),
('''  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "rows of a class that never leaves today, with no reading here,''','''  '''+M+'''  "rows of a table that leaves only locked today put a copy that carried them at fault, and none of it is written":
    async (s, env) => {
      const open = simple("noted");
      const old = { tables: [open], readings: says("noted"), rebuilds: () => [] };
      const copy = await takenFrom(s, env, old, sql`INSERT INTO ${open} (id) VALUES ('n')`);
      const locked = simple("noted", "leaves_locked");
      const w = await world(s, env, { ...old, tables: [locked] });
      const verdict = await new Giver(copy, w).checked();
      const at = { scope: "corpus", owner: PROBE, table: "noted" };
      assert.deepEqual("findings" in verdict && verdict.findings.listed, [
        { code: "table_misstated", at },
        { code: "withheld_carried", at: { ...at, index: 0 } },
      ]);
      assert.deepEqual(rowsOf(w, locked), []);
    },

  // canon:hv0erp — An export carries its own manifest and is checked on both sides
  "rows of a class that never leaves today, with no reading here,'''),
)
ed('slice/export/CLAUDE.md',
('Every copy is a reduced one as yet: a table of `leaves_locked` is named with its class and carries no row.','Every copy is a reduced one as yet: a table of `leaves_locked` is named with its class and carries no row. The log keeps the kind from the beginning, and the manifest, the notice and the answer that begins an export say it from there; `kindOf` reads a manifest that states none as `reduced`. What a reduced copy leaves out follows from the kind and the classes, and `leftOut` says nothing of it. A copy that calls itself complete is refused (`kind_unread`) before its shape is judged.'))
ed('slice/restore/CLAUDE.md',
('`readCopy` says what a manifest would bring: tables','`readCopy` says what a manifest would bring: which kind the copy is, tables'),
('Only a verified one is written:','Rows of a table that leaves only locked here put a copy at fault, whatever it says of itself. Only a verified one is written:'))
