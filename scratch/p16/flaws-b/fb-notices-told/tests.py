def sub(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a[:70],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
X='packages/slice/export/test/workers/'; R='packages/slice/restore/test/workers/'
IMP='''import {
  bindItemPackage,
  createItemCatalog,
  type ItemCatalog,
  itemReader,
  type ReadItem,
  readItems,
} from "@civicsmith/kernel-notice";
import {
  admitCaller,
'''
HELP='''
/** What the queue is given for a caller, every producer having answered to its end. */
export async function queued(w: World, who: Who): Promise<readonly ReadItem[]> {
  const { producers } = value(await readItems(itemReader(w.catalog), w.ctx[who], 200, new Promise(() => {})));
  return producers.flatMap((one) => {
    if (!one.answered) assert.fail(`${one.producer.name} failed with ${one.failure}`);
    assert.equal(one.next, null);
    return one.items;
  });
}
'''
sub(X+'support.ts',[
('import {\n  admitCaller,\n',IMP),
('  beginExport,\n  EXPORT_PACKAGE,','  beginExport,\n  EXPORT_ITEMS,\n  EXPORT_PACKAGE,'),
('  readonly probe: PackageStore;\n','  readonly probe: PackageStore;\n  readonly catalog: ItemCatalog;\n'),
('  const bucket = options.files ?? env.FILES;\n','  const bucket = options.files ?? env.FILES;\n  const catalog = createItemCatalog();\n'),
('    exporter: value(nameExporter(database, EXPORT_PACKAGE.name)),\n','    exporter: value(nameExporter(database, EXPORT_PACKAGE.name)),\n    items: value(bindItemPackage(catalog, EXPORT_PACKAGE.name, EXPORT_ITEMS)),\n'),
('  return { clock, database, probe, exporting,','  return { clock, database, probe, catalog, exporting,'),
('\n// ---- the holder ----\n',HELP+'\n// ---- the holder ----\n'),
])
sub(X+'full.ts',[
('import { EXPORT_PACKAGE, EXPORT_READINGS, type Exporting, registerOwnerReadings, startExport } from "../../contract.ts";',
'''import {
  EXPORT_ITEMS,
  EXPORT_PACKAGE,
  EXPORT_READINGS,
  type Exporting,
  registerOwnerReadings,
  startExport,
} from "../../contract.ts";'''),
('    exporter: value(nameExporter(database, EXPORT_PACKAGE.name)),\n','    exporter: value(nameExporter(database, EXPORT_PACKAGE.name)),\n    items: value(bindItemPackage(catalog, EXPORT_PACKAGE.name, EXPORT_ITEMS)),\n'),
('  return { clock, database, probe: docs.store,','  return { clock, database, probe: docs.store, catalog,'),
])
sub(X+'taking.cases.ts',[
('    const own = { ...w.start, ops: value(bindOpsPackage(ops, EXPORT_PACKAGE)) };','    const items = value(bindItemPackage(createItemCatalog(), EXPORT_PACKAGE.name, EXPORT_ITEMS));\n    const own = { ...w.start, items, ops: value(bindOpsPackage(ops, EXPORT_PACKAGE)) };'),
('  EXPORT_PACKAGE,\n','  EXPORT_ITEMS,\n  EXPORT_PACKAGE,\n'),
])
sub(X+'log.cases.ts',[
('looked, refusedWith,','looked, queued, refusedWith,'),
('  // canon:ztvy8h — The export notice is bounded to the newest entries\n  "the notice holds','''  // canon:pg8wrt — Every full export is recorded and every administrator is told
  // canon:ztvy8h — The export notice is bounded to the newest entries
  "an administrator's queue shows an export from its beginning, with its kind, whose act it is, the reason and the bound, and no other's does":
    async (s, env) => {
      const w = await world(s, env, { name: "queued" });
      const holder = await Holder.begin(w, "The host is closing.");
      const values = {
        copy: "reduced",
        began: "2026-12-22T09:30:00.000Z",
        by: "operator",
        reason: "The host is closing.",
        bound: NOTICES_MAX,
        more: false,
      };
      assert.deepEqual(
        (await queued(w, "admin")).map(({ subject, summary, detail, addressed }) => [subject.id, summary, detail, addressed]),
        [
          [
            holder.export,
            { code: "reduced_begun", values },
            { code: "reason_given", values },
            [{ to: "administrators" }],
          ],
        ],
      );
      assert.deepEqual(await queued(w, "member"), []);
    },

  // canon:ztvy8h — The export notice is bounded to the newest entries
  "the notice holds'''),
])
sub(X+'left-out.cases.ts',[
('  pkg,\n','  pkg,\n  queued,\n'),
('  // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones\n  // canon:p3qz7g','''  // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
  // canon:pg8wrt — Every full export is recorded and every administrator is told
  "the author's queue shows how many of theirs an export leaves out, never the reason, and nobody else's does": async (
    s,
    env,
  ) => {
    const { w, clock, leads, mine } = await leading(s, env, "left-queued");
    leads.push({ by: "scheduler", written: clock.now(), shared: null });
    clock.advance(1000);
    const holder = await Holder.begin(w, "A reason for administrators.");
    const values = { began: "2026-12-22T09:30:02.000Z", count: 2, bound: NOTICES_MAX, more: false };
    const shown = async () => (await queued(w, "member")).map((one) => [one.subject.id, one.summary, one.addressed]);
    const toThem = [{ to: "member", member: "member" }];
    assert.deepEqual(await shown(), [[holder.export, { code: "being_left_out", values }, toThem]]);
    mine.shared = clock.now();
    clock.advance(1000);
    await holder.table(BULK);
    assert.deepEqual(await shown(), [[holder.export, { code: "left_out", values: { ...values, count: 1 } }, toThem]]);
    assert.deepEqual(
      (await queued(w, "admin")).map(({ kind }) => kind.name),
      ["export_begun"],
      "one who wrote none is told of the export alone",
    );
  },

  // canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
  // canon:p3qz7g'''),
])
sub(R+'support.ts',[
('import {\n  admitCaller,\n',IMP),
('  beginExport,\n  EXPORT_PACKAGE,','  beginExport,\n  EXPORT_ITEMS,\n  EXPORT_PACKAGE,'),
('  judgeCopy,\n  RESTORE_PACKAGE,','  judgeCopy,\n  RESTORE_ITEMS,\n  RESTORE_PACKAGE,'),
('  readonly probe: PackageStore;\n  readonly restoring','  readonly probe: PackageStore;\n  readonly catalog: ItemCatalog;\n  readonly restoring'),
('  const unread = {} as never;\n','  const unread = {} as never;\n  const catalog = createItemCatalog();\n'),
('      exporter: value(nameExporter(database, EXPORT_PACKAGE.name)),\n','      exporter: value(nameExporter(database, EXPORT_PACKAGE.name)),\n      items: value(bindItemPackage(catalog, EXPORT_PACKAGE.name, EXPORT_ITEMS)),\n'),
('      restorer: value(nameRestorer(database, RESTORE_PACKAGE.name)),\n','      restorer: value(nameRestorer(database, RESTORE_PACKAGE.name)),\n      items: value(bindItemPackage(catalog, RESTORE_PACKAGE.name, RESTORE_ITEMS)),\n'),
('  return { clock, database, probe, restoring,','  return { clock, database, probe, catalog, restoring,'),
('// ---- writing the record ----\n',HELP.lstrip('\n')+'\n// ---- writing the record ----\n'),
])
sub(R+'let-in.cases.ts',[
('  looked,\n','  looked,\n  queued,\n'),
('''        "a copy of that one tells who was named there",
      );
    },
''','''        "a copy of that one tells who was named there",
      );
    },

  // canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
  // canon:pg8wrt — Every full export is recorded and every administrator is told
  "an administrator's queue shows each naming, and that the one named got in, and nothing told of in an earlier copy":
    async (s, env) => {
      const old = await world(s, env, { name: "queued" });
      await fill(old);
      const copy = await taken(old);
      await emptied(s);
      const { told, firstEntry } = entry();
      const w = await world(s, env, { name: "queued-new", firstEntry });
      const shown = async () =>
        (await queued(w, "admin")).map(({ kind, summary }) => [kind.name, summary.code, summary.values.member]);
      assert.deepEqual(await shown(), []);
      const giver = new Giver(copy, w);
      await giver.checked();
      await giver.pages(writePage);
      assert.deepEqual(await shown(), [], "while the copy is put back it answers too");
      await giver.complete();
      assert.deepEqual(await shown(), [], "the export this copy came from was told of where it was taken");
      await wrote(w, letFirstIn, { member: "ann", reason: REASON });
      const [item] = await queued(w, "admin");
      const at = "2026-12-22T09:30:00.000Z";
      const values = { member: "ann", by: "operator", at, reason: REASON, entered: null };
      assert.deepEqual(
        [item?.summary, item?.detail, item?.addressed],
        [{ code: "named", values }, { code: "reason_given", values }, [{ to: "administrators" }]],
      );
      told.entered.ann = "2026-12-22T09:31:00Z" as Instant;
      assert.deepEqual(await shown(), [["first_in_named", "entered", "ann"]]);
      assert.equal((await queued(w, "admin"))[0]?.id, item?.id, "it is the same item still");
      assert.deepEqual(await queued(w, "member"), []);
    },
'''),
])
sub(R+'whole.ts',[
('  startExport,\n} from "@civicsmith/slice-export";','  startExport,\n} from "@civicsmith/slice-export";'),
('      exporter: value(nameExporter(database, EXPORT_PACKAGE.name)),\n','      exporter: value(nameExporter(database, EXPORT_PACKAGE.name)),\n      items: value(bindItemPackage(items, EXPORT_PACKAGE.name, EXPORT_ITEMS)),\n'),
('      restorer: value(nameRestorer(database, RESTORE_PACKAGE.name)),\n','      restorer: value(nameRestorer(database, RESTORE_PACKAGE.name)),\n      items: value(bindItemPackage(items, RESTORE_PACKAGE.name, RESTORE_ITEMS)),\n'),
])
