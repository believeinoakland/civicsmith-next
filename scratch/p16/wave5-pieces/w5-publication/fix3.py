exec(open('/tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-publication/fix1.py').read().split("D='packages")[0])
D='packages/slice/public-docket/test/workers/'
sub(D+'documents.cases.ts',[
('''const [REPORT, TWIN, OTHER] = ["report", "twin", "other"].map((name) => id<string>(`INFO-2026-0042-${name}`)) as [
  Id<string>,
  Id<string>,
  Id<string>,
];''','''const [REPORT, TWIN, OTHER, ZIPPED] = ["report", "twin", "other", "zipped"].map((name) =>
  id<string>(`INFO-2026-0042-${name}`),
) as [Id<string>, Id<string>, Id<string>, Id<string>];'''),
('''const [SEALED, TWIN_SEALED] = [sha256("the report, sealed"), sha256("the twin, sealed")];''','''const [SEALED, TWIN_SEALED] = [sha256("the report, sealed"), sha256("the twin, sealed")];
const ZIPPED_SEALED = sha256("the report, zipped and sealed");'''),
('''.set(OTHER, file("another report"));
''','''.set(OTHER, file("another report")).set(ZIPPED, ARCHIVE);
'''),
('''/** Asserts what is said against the report in each form: under another fingerprint, as another document of its bytes, and
 *  inside an archive that comes with another document. */''','''/** Asserts what is said against the report in each form: under another fingerprint, as another document of its bytes, and
 *  inside an archive that comes with another document or is a document itself. */'''),
('''    [carrying(ARCHIVE), ARCHIVE],
  ];''','''    [carrying(ARCHIVE), ARCHIVE],
    [stating(ZIPPED, ZIPPED_SEALED), ZIPPED_SEALED],
    [stating(ZIPPED, ARCHIVE, false), ARCHIVE],
  ];'''),
('''    barred(w, "material_unlawful", whole, "an edition, the copy let in");
''','''    barred(w, "material_unlawful", whole, "an edition, the copy let in");
    assert.deepEqual(
      barsOver(w.docket, carrying(COVERED)).map((one) => [one.code, one.order]),
      [["material_unlawful", whole]],
      "the copy it carried",
    );
'''),
('''  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  "an order is a ground''','''  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "an archive that carries what an order names is withheld wherever it is, though the record learns of it later": async (
    state,
  ) => {
    const w = await recorded(state);
    publish(w, ONE, { documents: [{ document: REPORT, material: PLAIN }] });
    publish(w, TWO, { documents: [{ document: OTHER, material: file("another report"), files: [ARCHIVE] }] });
    publish(w, THREE);
    const zipped = disclosure("Its archive.", captured("the report, zipped"));
    const entry = await place(w, THREE, zipped, {}, OTHER);
    const part = { part: "material", material: PLAIN } as const;
    const isWithheld = (by: EntryRef | null) => {
      const says = value(docketEntryAt(w.docket, THREE, entry)).says;
      assert.deepEqual("withheld" in says ? says.withheld : null, by);
      const { withheld } = editionStanding(w.docket, { case: TWO, edition: 1 });
      assert.deepEqual(
        withheld.map((one) => [one.part, one.by]),
        by === null ? [] : [[part, by]],
      );
      assert.deepEqual(orderOverFiles(w.docket, [ARCHIVE]), by === null ? null : { file: ARCHIVE, by });
    };
    const before = { case: ONE, entry: await place(w, ONE, order("seal", [part])) };
    isWithheld(before);
    await place(w, ONE, unseal(before.entry));

    w.now.archives.clear();
    const by = { case: ONE, entry: await place(w, ONE, order("seal", [part])) };
    assert.equal(withholdArchives(w.docket), false);
    isWithheld(null);
    w.now.archives.set(PLAIN, [ARCHIVE]);
    w.editions.moves.length = 0;
    assert.equal(withholdArchives(w.docket), true);
    isWithheld(by);
    const stamped = editionStanding(w.docket, { case: TWO, edition: 1 }).stamps.at(-1);
    assert.ok(stamped?.is === "ordered");
    assert.deepEqual([stamped.by, stamped.parts, stamped.endedBy], [by, [part], []]);
    const moved = () => w.editions.moves.map((one) => [one.happened, one.case, "effect" in one ? one.effect : null]);
    assert.deepEqual(moved(), [["ordered", TWO, "seal"]]);
    assert.equal(withholdArchives(w.docket), false, "once");
    w.editions.moves.length = 0;
    await place(w, ONE, unseal(by.entry));
    isWithheld(null);
    assert.ok(moved().some(([, of, effect]) => of === TWO && effect === "unseal"));
  },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  "an order is a ground'''),
('''      otherForms: [],
    });
  },
''','''      otherForms: [],
    });
    // What ends an earlier order's hold puts no stamp.
    const by = await place(w, ONE, order("seal", [{ part: "edition" }]));
    const ending = entryOf(w, ONE, unseal(by));
    const nothing = { stamps: [], reaches: [], entries: [], otherForms: [] };
    assert.deepEqual(value(foreseeEntry(w.docket, ending, ANA_M, { brings: REPORT })), nothing);
  },
'''),
('''  unlawfulOver,
  withheldIn,
}''','''  unlawfulOver,
  withheldIn,
  withholdArchives,
}'''),
])
sub(D+'numbers.cases.ts',[
('''    assert.deepEqual(moved, [1], "an edition this copy lacks is not told of");
''','''    assert.deepEqual(moved, [1], "an edition this copy lacks is not told of");
    for (const edition of [2, { through: 2 }])
      refused(await clearing(w, entryOf(w, ONE, withdrawal(), { edition })), "already_withdrawn");
'''),
('''    const path = caseFilePath({ is: "original", material: missing });
''','''    const path = caseFilePath({ is: "original", material: missing });
    const workbook = sha256("a workbook of the lost edition");
'''),
('''      { part: "file", edition: 2, path },
''','''      { part: "file", edition: 2, path },
      { part: "file", edition: 2, path: caseFilePath({ is: "workbook", sha256: workbook }) },
'''),
('''      [{ ok: false, code: "material_under_order", file: missing, order: by }],
    );
''','''      [{ ok: false, code: "material_under_order", file: missing, order: by }],
    );
    assert.deepEqual(
      barsOver(w.docket, { documents: [], files: [workbook], words: [] }).map((one) => ({ ...one })),
      [{ ok: false, code: "material_under_order", file: workbook, order: by }],
    );
'''),
])
Q='packages/slice/publication/test/workers/'
sub(Q+'numbers.cases.ts',[
('''    // A question begun since needs no comparing.
''','''    // One number is never two texts', though an owner says of it otherwise later: the later word governs.
    const [first, second] = [sha256("one text of version nine"), sha256("another text of version nine")];
    const numbers = () => [first, second].map((digest) => findingEdition(w.publication, LEASE_Q, digest));
    value(settle([{ edition: 9, sha256: first }]));
    assert.deepEqual(numbers(), [9, 10]);
    comeBack(w);
    value(settle([{ edition: 9, sha256: second }]));
    assert.deepEqual(numbers(), [10, 9]);

    // A question begun since needs no comparing.
'''),
])
sub(Q+'deletion.cases.ts',[
('''    assert.deepEqual(find(entry.sha256), [], "an entry's own text is no document");
''','''    assert.deepEqual(find(entry.sha256), [], "an entry's own text is no document");
    assert.deepEqual(find(value(caseFileOf(w.publication, at(one))).sha256), [], "nor is a manifest");
'''),
('''    refused(publishEdition(w.publication, ready), "material_unlawful", { file: MINUTES, order: by });
''','''    refused(publishEdition(w.publication, ready), "material_unlawful", { file: MINUTES, order: by });
    assert.deepEqual(
      barsOver(w.docket, { documents: [], files: [MINUTES_TEXT], words: [] }).map((one) => ({ ...one })),
      [{ ok: false, code: "material_unlawful", file: MINUTES_TEXT, order: by }],
      "each file it carried of a document too",
    );
'''),
('''import {
  anyFindingWithheld,
''','''import {
  anyFindingWithheld,
  barsOver,
'''),
])
sub(Q+'documents.cases.ts',[
('''  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
''','''  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "an archive that the record learns of after the order is withheld at the next firing": async (state, env) => {
    const w = await world(state, env);
    const [one, two] = [newCase(w), newCase(w)];
    await publish(w, caseOf(one));
    const zipped = "the lease, zipped";
    await place(w, two === one ? one : one, response(zipped));
    const by = { case: one, entry: await place(w, one, order("seal", [{ part: "material", material: LEASE }])) };
    await runCaseFiles(w);
    value(await readPublishedFile(w.publication, file(zipped), whole));
    w.now.archives.set(LEASE, [file(zipped)]);
    await runCaseFiles(w);
    refused(await readPublishedFile(w.publication, file(zipped), whole), "file_withheld", { order: by });
  },

  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
'''),
('  LEASE_ID,\n','  LEASE,\n  LEASE_ID,\n'),
])
sub(Q+'documents.cases.ts',[('''    const [one, two] = [newCase(w), newCase(w)];
    await publish(w, caseOf(one));
    const zipped = "the lease, zipped";
    await place(w, two === one ? one : one, response(zipped));
''','''    const one = newCase(w);
    await publish(w, caseOf(one));
    const zipped = "the lease, zipped";
    await place(w, one, response(zipped));
''')])
sub(Q+'case-files.cases.ts',[
('''  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "an archive is withheld''','''  // canon:18rb1g — The marker that says a piece of work is complete is written last
  "a file gone while an archive of it is under way leaves no part of that archive in the store": async (state, env) => {
    const memo = big(1);
    let abandoned = 0;
    let key = "";
    // The first part put finds the bucket down, and the file is gone by the next run.
    const upload = (its: R2MultipartUpload): R2MultipartUpload =>
      new Proxy(its, {
        get(target, name) {
          if (name === "uploadPart")
            return async () => {
              await env.FILES.delete(key);
              throw new Error("the bucket is down");
            };
          if (name === "abort")
            return async () => {
              abandoned++;
              await target.abort();
            };
          const found = Reflect.get(target, name) as unknown;
          return typeof found === "function" ? found.bind(target) : found;
        },
      });
    const bucket = new Proxy(env.FILES, {
      get(its, name) {
        if (key !== "" && name === "createMultipartUpload")
          return async (at: string) => upload(await its.createMultipartUpload(at));
        if (key !== "" && name === "resumeMultipartUpload")
          return (at: string, id: string) => upload(its.resumeMultipartUpload(at, id));
        const found = Reflect.get(its, name) as unknown;
        return typeof found === "function" ? found.bind(its) : found;
      },
    });
    const w = await world(state, env, bucket);
    const of = newCase(w);
    await publish(w, heavy(of));
    key = fileKey(value(parseStoreName(w.name)), "published", memo);
    await fire(w.scheduler);
    assert.deepEqual([archives(w, of), abandoned], [{ state: "being_written" }, 0]);
    w.clock.advance(DAY);
    await fire(w.scheduler);
    assert.deepEqual([archives(w, of), abandoned], [{ state: "stopped", lost: memo }, 1]);
  },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "an archive is withheld'''),
('  contentLeg,\n  document,','  contentLeg,\n  DAY,\n  document,'),
])
