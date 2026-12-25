def sub(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a)
        s=s.replace(a,b)
    open(p,'w').write(s)
sub('src/grade.ts',('each.toReversed().map((way) => [canonicalJson(way as unknown as JsonValue), way])).values()].toReversed();','each.map((way) => [canonicalJson(way as unknown as JsonValue), way])).values()];'))
sub('src/state.ts',
('//   and which bettered letters: `isSightingTold`, by those.','//   and which bettered letters: `isSightingTold`, by those.\n// - in how many archives a file lies: `depth` of its arrivals, as the chain of each receipt was built (`depthOf` of\n//   `filing.ts`), and never what holds the file now.'))
sub('CLAUDE.md',
("- Provenance builds a cut file's chain on the way its archive lies least deep, and `depthOf` counts so.",
 "- Provenance builds a cut file's chain on the least deep receipt of its archive that the call may see, and a chain once built stays, whatever becomes of an archive or comes to it. So each arrival keeps its `depth`, and `depthOf` goes by those."))
sub('contract.ts',
(''' or `null` when that cannot be told, which lowers that arrival too.
 *  A fetch''',''' or `null` when that cannot be told, which lowers that arrival too.
 *  It is asked of an arrival that a purge took as well: there `null` lowers it only where it came signed in, or that
 *  isn't known. A fetch'''))
sub('test/workers/removed.cases.ts',
('documentFacts(w.capturing, [document])[0] === undefined','documentFacts(w.capturing, [document])[0] === null'),
('''      const after = ["C lowered", "C lowered", "B", "B", "C", "C lowered", "C lowered"];
''','''      const after = ["C lowered", "C lowered", "B", "B", "C lowered", "C lowered", "C lowered"];
'''),
('''      const all = () => letters(''','''      // One told of as unprotected is marked, and unmarked, as any other.
      assert.deepEqual(letters(unsafe), ["C"]);
      marked.add(leaky.document);
      const all = () => letters('''),
('''      marked.delete(removed.document);
      assert.deepEqual(all(), after);
''','''      marked.delete(removed.document);
      assert.deepEqual(all(), after);
      marked.delete(leaky.document);
      assert.deepEqual(letters(unsafe), ["C"]);
'''),
('''      assert.deepEqual(await told("bo", only), ["C", null, 0, ["C"]]);
''','''      assert.deepEqual(await told("bo", only), ["C", null, 0, ["C"]]);
      const other = await w.captured("ann", "another archive", given({ limitedTo: [TIPS, DUES], letter: "B" }));
      const last = await w.captured(SCHEDULER, "a last file", { ...cutOf("c.txt"), observed: unpacked(other).observed });
      await w.purge(other.document);
      assert.deepEqual(await told("ann", last), ["B", "ann", 0, ["B"]]);
      assert.deepEqual(await told("bo", last), ["C", null, 0, ["C"]]);
'''))
sub('test/workers/filing.cases.ts',
('''    let deep = await w.captured("ann", "box 0", given());
    for (let i = 1; i < 4; i += 1) deep = await w.captured(SCHEDULER, `box ${i}`, unpacked(deep));
''','''    const nested = async (name: string) => {
      const boxes = [await w.captured("ann", `${name} 0`, given())];
      for (let i = 1; i < 4; i += 1)
        boxes.push(await w.captured(SCHEDULER, `${name} ${i}`, unpacked(boxes[i - 1] as Captured)));
      return boxes as unknown as readonly [Captured, Captured, Captured, Captured];
    };
    const [, , , deep] = await nested("box");
    // A receipt keeps its chain, though an archive of it is gone, or has come by itself since.
    const [, gone, , cutOff] = await nested("crate");
    await w.purge(gone.document);
    const [, , , sunk] = await nested("chest");
    await w.again("bo", "chest 1", given());
    w.here.keptAway.set("bo", [DUES]);
    const sealed = await w.captured("ann", "a sealed box", given({ limitedTo: [TIPS, DUES] }));
    const within = { limitedTo: [TIPS], member: actor("ann") };
    const unsealed = await w.captured(SCHEDULER, "out of the sealed box", unpacked(sealed, "one.txt", within));
'''),
('''      [SCHEDULER, "container_too_deep", unpacked(deep)],
''','''      [SCHEDULER, "container_too_deep", unpacked(deep)],
      [SCHEDULER, "container_too_deep", unpacked(cutOff)],
      [SCHEDULER, "container_too_deep", unpacked(sunk)],
      ["bo", "document_unknown", unpacked(unsealed)],
      ["bo", "document_unknown", redacted(w, "bo", unsealed, { limitedTo: "as_source" })],
'''))
