exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-capture/fix/e1.py').read().split("sub('observed.ts'")[0])
sub('moved.cases.ts',[
('''    assert.deepEqual([letter(), letter(cut)], ["B", "B"]);
''','''    assert.deepEqual([letter(), letter(cut)], ["B", "B"]);
    // The course of a file dates the letter that its archive's second sighting gave it, and it is fed anew.
    const { did: graded, at: when } = documentCourse(w.hold, ann, cut.document)?.at(-1) ?? assert.fail("it came");
    assert.deepEqual([graded, when], ["graded", arrivalsOf(w.capturing, document)[1]?.at]);
    for (const feed of fed()) assert.equal(feed.includes(cut.document), true);
'''),
('''    assert.equal(codeOf(acting(w, ann).limit([cut.document], [TIPS])), "public_not_limited");
  },
''','''    assert.equal(codeOf(acting(w, ann).limit([cut.document], [TIPS])), "public_not_limited");
    // Nor can a copy, of whose original a purge left nothing.
    const page = await w.captured("ann", "a page", fetched(w, "ann", PAGE));
    const copy = await w.captured("ann", "a copy", redacted(w, "ann", page));
    await w.purge(page.document);
    assert.equal(codeOf(acting(w, ann).limit([copy.document], [TIPS])), "public_not_limited");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "an open redacted copy is limited with its original, whoever holds the copy": async (state, env) => {
    const w = await started(state, env);
    const [ann, bo] = [acting(w, await w.as("ann")), acting(w, await w.as("bo"))];
    const { document, capture } = await w.captured("bo", "a tip", given());
    const copy = await w.captured("bo", "a copy", redacted(w, "bo", { document, capture }));
    value(bo.limit([document], [TIPS]));
    bo.pass(actor("ann"), document);
    ann.open(document);
    assert.deepEqual([document, copy.document].map((one) => holdingOf(w.hold, one).holder), ["ann", "bo"]);
    value(ann.limit([document, copy.document], [TIPS]));
    for (const one of [document, copy.document]) {
      const { holder, limitedTo } = holdingOf(w.hold, one);
      assert.deepEqual([holder, limitedTo], ["ann", [TIPS]]);
    }
  },
'''),
])
sub('removed.cases.ts',[
('''    assert.equal(value(gradeOf(w.capturing, ann, file.document)).letter, "B");
  },
''','''    assert.equal(value(gradeOf(w.capturing, ann, file.document)).letter, "B");
  },

  // canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a file is asked of no mark of its own once its archive, said not to be paid, is gone": async (state, env) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const signed = { directedBy: { directed: "none" }, signedInAs: "member" } as const;
    const place = { site: "paid.example.org", whose: "own" } as const;
    const box = await w.captured("ann", "an archive", fetched(w, "ann", LONG, { fetch: signed, place }));
    const file = await w.captured(SCHEDULER, "a file", unpacked(box));
    value(registerPaidReader(w.capturing, (document) => (document === box.document ? false : null)));
    const note = () => value(gradeOf(w.capturing, ann, file.document));
    assert.deepEqual([note().letter, note().lowered], ["B", false]);
    await forget(w, "ann", box.document);
    assert.deepEqual([note().letter, note().lowered], ["B", false]);
  },
'''),
])
