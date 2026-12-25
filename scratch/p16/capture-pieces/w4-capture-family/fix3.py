exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-capture-family/fix1.py').read().split('# V1')[0])
sub('app/plane/src/compose.ts',[
('  registerRestingReader,\n','  registerPublishedReader,\n  registerRestingReader,\n'),
('''RestingReader));

''','''RestingReader));
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  kept(
    registerPublishedReader(withholding, (capture) =>
      placesCarrying(publication, [capture]).flatMap(({ at }) => at.flatMap(placeNamed)),
    ),
  );

'''),
])
sub('app/plane/CLAUDE.md',[("| `src/door.ts`      |","| `src/published.ts` | Which places in public carry a removed document's bytes                                                        |\n| `src/door.ts`      |")])
sub('intake/review/src/fitting.ts',[('import type { Id } from "@civicsmith/kernel-grammar";\n','import type { Id } from "@civicsmith/kernel-grammar";\nimport { isSameAddress } from "@civicsmith/kernel-provenance";\n')])
sub('intake/capture/test/workers/filing.cases.ts',[('''b.org%2F&z=%zz"),
''','''b.org%2F&z=%zz"),
      typed("https://a.org/x?u=https%3A%2F%2Fbo%26co%3Apw%40b.org%2F"),
''')])
sub('intake/withholding/test/workers/cutting.cases.ts',[
('''    const removals = [SEARCH, ` ${SEARCH.replace("https://", "")} `, `Found at ${SEARCH}`].map(
''','''    const others = [SEARCH.replace("J+Doe", "J%20Doe"), "https://records.example.com/people/search/?page=2&name=J+Doe"];
    const removals = [SEARCH, ` ${SEARCH.replace("https://", "")} `, ...others, `Found at ${SEARCH}`].map(
'''),
('      [PATH, PATH, `Found at','      [PATH, PATH, PATH, PATH, `Found at'),
])
sub('slice/operations/test/workers/judging.cases.ts',[
('''  // canon:m3nb22 — A count is a disclosure
  // canon:2x4bv8''','''  // canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
  "a source that changes again is told again where an archive alone showed that it had gone back": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", MINUTES, text(40));
    const { watch } = await watchOf(w, "ann", document);
    serve(w, text(55));
    assert.equal((await look(w, watch)).flagged, true);
    // Before that change was met, the archive's copy says nothing of it.
    w.pages.set(MINUTES, { status: 403 });
    w.archive(MINUTES, text(40), START + 1);
    for (let n = 0; n < 3; n += 1) await look(w, watch);
    await w.pass(HOUR);
    const [older] = await looks(w, "ann", watch);
    assert.deepEqual([older?.route, older?.found.found], ["archive", "unchanged"]);
    serve(w, text(55));
    assert.equal((await look(w, watch)).flagged, false);

    const back = w.clock.now();
    w.pages.set(MINUTES, { status: 403 });
    w.archive(MINUTES, text(40), back);
    for (let n = 0; n < 3; n += 1) await look(w, watch);
    await w.pass(3 * DAY);
    const met = (await looks(w, "ann", watch)).find((one) => one.route === "archive");
    assert.deepEqual([met?.found.found, met?.look !== older?.look], ["unchanged", true]);
    serve(w, text(55));
    assert.equal((await look(w, watch)).flagged, true);
  },
  // canon:m3nb22 — A count is a disclosure
  // canon:2x4bv8'''),
])
# V2 test
sub('intake/withholding/test/workers/world.ts',[
('''  const active = new Set<string>(["ann", "bo", "cy", "dee"]);
''','''  const active = new Set<string>(["ann", "bo", "cy", "dee"]);
  /** Whose projects' material is kept away from whom. */
  const keptAway = new Map<string, readonly Id<string>[]>();
'''),
('''        skeleton: [],
        administers''','''        skeleton: [],
        keptAway: keptAway.get(caller.actsFor ?? "") ?? [],
        administers'''),
('''    active,
    ask,''','''    active,
    keptAway,
    ask,'''),
])
sub('intake/withholding/test/workers/redacting.cases.ts',[
('''  "a redaction is not told to who may no longer''','''  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  "a copy of a file whose archive is kept from the caller is refused to them, and made by who sees both": async (
    state,
    env,
  ) => {
    const w = await world(state, env, { redactor: redactorOf().redactor });
    const archive = await w.bring("ann", zip({ "plan.txt": WORDS }), { name: "a.zip", limitedTo: [TIPS, DUES] });
    await w.settle();
    const file = madeFrom(w.capturing, archive)[0]?.document ?? assert.fail("no file");
    await w.done("ann", openToTeam, { documents: [file], reason: "They let me." });
    await w.done("ann", limitToProjects, { documents: [file], projects: [TIPS], reason: "In confidence." });
    w.keptAway.set("bo", [DUES]);
    const { redaction } = await made(w, "bo", file);
    const refused = { ok: false, code: "document_unknown" };
    assert.deepEqual(await approve(w, "bo", redaction, "as_original"), refused);
    const ground = { ground: "confidential" } as const;
    const way = { document: file, ground, reason: "It names her.", removed: { class: "other", reason: "A name." } } as const;
    const copy = stream(bytesOf("the rest"));
    assert.deepEqual(await giveWayToCopy(w.withholding, await w.as("bo"), way, copy, () => {}), refused);
    assert.ok(await approved(w, "ann", redaction, "as_original"));
  },

  "a redaction is not told to who may no longer'''),
])
