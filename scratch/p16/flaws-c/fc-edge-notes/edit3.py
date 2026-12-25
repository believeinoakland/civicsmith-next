R="/home/user/fc-edge-notes/packages/kernel/record/"
f="test/workers/cut.cases.ts"
s=open(R+f).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
r('import type { Id } from "@civicsmith/kernel-grammar";\nimport { askHold, registerHoldCheck } from "@civicsmith/kernel-store";',
'import { type Id, type ObjectTypeName, sha256 } from "@civicsmith/kernel-grammar";\nimport { askHold, exportTombstones, nameExporter, registerHoldCheck } from "@civicsmith/kernel-store";')
r('  projectedVersion,\n','  projectedChanges,\n  projectedVersion,\n  promote,\n  RECORD_READINGS,\n')
r('import { type Fields, inTx, PROJECT_A, refusedWith, value, type World, world, writeNote } from "./support.ts";',
'import { documentOf, type Fields, inline, inTx, PROJECT_A, pkg, refusedWith, value, type World, world, writeNote } from "./support.ts";')
r('''const cutAs = (w: World, ctx: World["ctx"]["ann"], kind: EdgeKind, bundle: Id<string>) =>''','''const cutAs = (
  w: World,
  ctx: World["ctx"]["ann"],
  kind: EdgeKind,
  bundle: Id<string>,
  shorter = (note: string) => (note === LONG ? SHORT : null),
) =>''')
r('cutEdgeNotes(w.notes, tx, ctx, { kind, bundle, shorter: (note) => (note === LONG ? SHORT : null), hold }),','cutEdgeNotes(w.notes, tx, ctx, { kind, bundle, shorter, hold }),')
r('''      const before = [whoWrote(page), ''','''      const long = [page, removed.bundle].flatMap((bundle) =>
        historyOf(w, bundle).revisions.flatMap(({ version, files }) =>
          version === linked.version || version === base ? [] : files.map((file) => file.sha256),
        ),
      );
      assert.equal(long.length, 4);
      const before = [whoWrote(page), ''')
r('''"the address alone is held nowhere");
''','''"the address alone is held nowhere");
      for (const digest of long) assert.ok(!everythingHeld(w).includes(digest), "nor the digest of a text that held it");
''')
r('''      const withdrawn = {''','''      const expunged = projectedChanges(w.projector, { scope: "corpus" }, null, 20).happened.flatMap((one) =>
        one.happened === "expunged" && one.table === "versions" ? [one.key] : [],
      );
      const named = [matched, later, { bundle: page, version: branch }, removed];
      assert.deepEqual(
        expunged,
        named.map(({ bundle, version }) => ({ bundle, version })),
      );
      const exporter = value(nameExporter(w.store, pkg("slice-export")));
      const left = value(exportTombstones(exporter, "corpus", 0, 20)).tombstones.map(RECORD_READINGS.accounts);
      assert.deepEqual(
        left.flatMap(({ items, texts }) => [...items, ...texts]),
        [],
        "no version went, so none missing is accounted for",
      );

      const withdrawn = {''')
r('''  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one''','''  // canon:gse9ge — Retirement is refused while a live edge cites the item
  // canon:wy73wr — A wrong sentence already written stays as written; the read corrects it
  "after a cut that makes two notes alike, an edge stays a member's or a machine's as it was, a second cut included":
    async (s) => {
      const w = await world(s);
      value(registerHoldCheck(w.store, async () => false));
      const links = value(registerEdgeKind(w.notes, "links_to", "The page links to it."));
      const names = value(registerEdgeKind(w.notes, "names", "The page names it."));
      const operation = value(declareMechanicalOperation(w.notes, "link", ["references"]));
      const machine = { writer: "mechanical", operation } as const;
      const { bundle: target } = value(writeNote(w)) as Promoted;
      const edge = (note: string, kind = links) => ({ kind, target, status: "confirmed", note });
      const written = (...writes: readonly (readonly [Promotion["writer"], Fields])[]) =>
        writes.reduce<Promoted | undefined>((over, [writer, fields]) => write(w, writer, fields, over) as Promoted, undefined)
          ?.bundle as Id<string>;

      const words = "who paid him";
      const lengthened = written([machine, { references: [edge(SHORT)] }], [member, { references: [edge(LONG)] }]);
      const emptied = written([machine, { references: [edge(words)] }], [member, { references: [edge("")] }]);
      const carried = written([machine, { references: [edge(LONG)] }], [member, { title: "Read again", references: [edge(LONG)] }]);
      const beside = [edge("In its text.", names), edge(LONG)];
      const another = written(
        [machine, { references: [edge("In its text.", names)] }],
        [member, { references: beside }],
        [member, { title: "Read again", references: beside }],
      );
      const shorter = new Map([[LONG, SHORT], [words, ""]]);
      value(await cutAs(w, w.ctx.bo, links, target, (note) => shorter.get(note) ?? null));
      const live = value(readBundle(w.notes, w.ctx.ann, carried)).version;
      const over = { bundle: carried, version: live } as Promoted;
      write(w, member, { title: "Read a third time", references: [edge(SHORT)] }, over);
      const host = "https://paid.example";
      value(await cutAs(w, w.ctx.bo, links, target, (note) => (note === SHORT ? host : null)));

      for (const kind of [links, names]) {
        value(inTx(w.notesStore, (tx) => withdrawEdges(w.notes, tx, w.ctx.bo, { kind, to: target, operation })));
      }
      assert.deepEqual(
        [lengthened, emptied, carried, another].map((bundle) => value(readBundle(w.notes, w.ctx.ann, bundle)).edges),
        [[edge(host)], [edge("")], [], [edge(host)]],
      );
    },

  // canon:5mzwff — A replayed creation carries the past's bytes verbatim
  "in a replayed document the note alone is written anew, in quotation marks where the shorter one needs them": async (
    s,
  ) => {
    const w = await world(s);
    value(registerHoldCheck(w.store, async () => false));
    const kind = value(registerEdgeKind(w.notes, "matches_posted", "The copies are the same."));
    const { bundle: target } = value(writeNote(w)) as Promoted;
    const id = "NOTE-2019-0001";
    const references = [{ kind, target, status: "confirmed", note: "1978 paid" }];
    const text = documentOf("note", { id, references })
      .replace(/^title:.*\\n/m, "")
      .replace(/^visuals:/m, 'title:   "Old  one"\\nvisuals:');
    const { bundle } = value(
      inTx(w.notesStore, (tx) =>
        promote(w.notes, tx, w.ctx.operator, {
          target: { replay: "note" as ObjectTypeName, id: id as Id<string> },
          writer: member,
          files: [inline("bundle.md", text)],
          resolves: [],
        }),
      ),
    );
    value(await cutAs(w, w.ctx.bo, kind, target, () => "1978"));
    assert.deepEqual(
      historyOf(w, bundle).revisions.flatMap(({ files }) => files.map((file) => file.sha256)),
      [sha256(text.replace("note: 1978 paid", 'note: "1978"'))],
    );
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one''')
open(R+f,"w").write(s)
