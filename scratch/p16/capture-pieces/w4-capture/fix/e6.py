exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-capture/fix/e1.py').read().split("sub('observed.ts'")[0])
sub('filing.cases.ts',[
('''    const { untold, ...rest } = w.held();
    const { untold: _, ...was } = before;
''','''    const { above, ...rest } = w.held();
    const { above: _, ...was } = before;
'''),
('''    assert.deepEqual(untold, [JSON.stringify({ document: open.document, source: box.document })]);
''','''    assert.deepEqual(above, [JSON.stringify({ document: open.document, above: box.document, untold: 1 })]);

    // Whoever reads an open archive reads the files in it.
    const zip = await w.captured("ann", "an open archive", given());
    w.nameEntry(zip.document, (await w.keep("in the archive")).capture);
    const within = await w.file("bo", "in the archive", limited());
    assert.deepEqual([codeOf(within), within.items], ["held_openly", [zip.document]]);
'''),
('''    const copyOf = redacted(w, "bo", page);
    const cases''','''    const copyOf = redacted(w, "bo", page);
    const typed = (address: string) => ["bo", "observation_malformed", given({}, "x", address)] as const;
    const request = { directed: "act", kind: "request", act: id("REQ-1") } as const;
    const seal = (over: Partial<ServedWithPage>) =>
      [SCHEDULER, "observation_malformed", servedWith(w, page, arrivedAt, over)] as const;
    const cases'''),
('''    const hidden = await w.captured("ann", "in confidence", given({ limitedTo: [MINE] }));
    const question''','''    const arrivedAt = arrivalsOf(w.capturing, page.document)[0]?.at ?? assert.fail("it came");
    const hidden = await w.captured("ann", "in confidence", given({ limitedTo: [MINE] }));
    const question'''),
('''      [SCHEDULER, "restriction_unseen", given({ member: actor("bo"), limitedTo: [DUES] })],
''','''      [SCHEDULER, "restriction_unseen", given({ member: actor("bo"), limitedTo: [DUES] })],
      // `kernel/provenance` refuses each of these too, when a document would be written already.
      typed("https:/bo:secret@a.org/x"),
      typed("https:bo:secret@a.org/x"),
      typed("bo:secret@a.org/x"),
      typed("https:\\\\\\\\bo:secret@a.org/x"),
      typed("mailto:bo@b.org"),
      typed("https://a.org/x?u=https%3A%2F%2Fbo%3Apw%40b.org%2F&z=%zz"),
      ["bo", "observation_malformed", { ...direct, observed: { ...direct.observed, servedBy: "bo:pw@a.org" } as never }],
      seal({ archivedAt: at(w.now()) }),
      seal({ pageArrival: { by: actor("bo"), at: arrivedAt } }),
      seal({ pageArrival: { by: actor("ann"), at: at(0) } }),
      ["ann", "observation_malformed", fetched(w, "ann", PAGE, { fetch: { signedInAs: "member" } })],
      [SCHEDULER, "member_gone", fetched(w, "eve", PAGE, { fetch: { directedBy: request } })],
      [
        SCHEDULER,
        "observation_malformed",
        fetched(w, "bo", PAGE, { member: actor("ann"), fetch: { directedBy: request } }),
      ],
      [SCHEDULER, "restriction_unseen", given({ limitedTo: [TIPS] })],
      [SCHEDULER, "restriction_malformed", unpacked(hidden, "a.txt", { limitedTo: null })],
      ["bo", "document_unknown", given({ limitedTo: "as_source" })],
      ["bo", "public_not_limited", { ...copyOf, limitedTo: [TIPS] }],
'''),
('''    const own = ownBrowser("https://city.example.org/x");
''','''    const own = ownBrowser("https://city.example.org/x");
    const direct = fetched(w, "bo", PAGE);
'''),
('''  // canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
  "what follows a filing''','''  "nothing is filed for a member who is away": async (state, env) => {
    const w = await started(state, env);
    const page = await w.captured("ann", "a page", fetched(w, "ann", PAGE));
    const away = { ...(await w.as("ann")), away: true };
    const ready = await w.ready("a page");
    const before = w.held();
    const [stated, unchanged] = [given(), fetched(w, "ann", PAGE)];
    assert.throws(() => w.act(away, (tx) => fileDocument(w.hold, tx, away, ready, stated)), /away/);
    assert.throws(() => w.act(away, (tx) => fileUnchanged(w.hold, tx, away, page.document, unchanged)), /away/);
    assert.deepEqual(w.held(), before);
  },

  // canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
  "what follows a filing'''),
('''    const served = await w.captured(
      "bo",
      "a picture",
      filing({
        route: "with_page",
        page: capture,
        pageDocument: document,
        pageArrival: { by: actor("ann"), at: second.at },
        locator: place("https://city.example.org/seal.png"),
        retrievedFrom: "https://city.example.org/seal.png",
        servedBy: "city.example.org",
        servedAt: at(w.now()),
        archivedAt: null,
      }),
    );
''','''    const served = await w.captured("bo", "a picture", servedWith(w, { document, capture }, second.at));
'''),
('''  // canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
  // canon:1aq6vs''','''  // canon:2vvmf0 — Wherever the source permits, the system requests two co-attestations at capture
  // canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
  "what is owed over an arrival is owed over its own receipt, whatever came between": async (state, env) => {
    const w = await started(state, env);
    const ann = await w.as("ann");
    const headers = [{ name: "etag", value: '"1"' }];
    const publicly = (over = {}) => fetched(w, "ann", PAGE, { served: { headers }, ...over });
    const signed = { directedBy: { directed: "none" }, signedInAs: "member" } as const;
    const { document, capture } = await w.captured("ann", "a page", publicly());
    const place = { site: "city.example.org", whose: "own" } as const;
    await w.again("ann", "a page", fetched(w, "ann", PAGE, { fetch: signed, place }));
    await w.again("ann", "a page", publicly());
    await w.again("bo", "a page", given());
    assert.equal((await w.again("ann", "a page", publicly({ archiveSave: "ask" }))).grade.owed.includes("archive_save"), true);

    // Whoever asked, and that nothing had changed, is evidence of its own.
    const count = () => receiptsOf(w.provenance, ann, capture).length;
    const before = count();
    const bo = await w.as("bo");
    const stated = fetched(w, "bo", PAGE, { served: { status: 304 } });
    value(w.act(bo, (tx) => fileUnchanged(w.hold, tx, bo, document, stated)));
    assert.equal(count(), before + 1);
  },

  // canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
  // canon:1aq6vs'''),
('''    assert.deepEqual([back.confirmed, back.served?.from], ["same_bytes", PAGE]);
''','''    assert.deepEqual([back.confirmed, back.served?.from], ["same_bytes", PAGE]);

    // A source cited there holds no version.
    const [cy, vault] = [await w.as("cy"), "https://city.example.org/vault"];
    value(w.act(cy, (tx) => cite(w, cy, tx, { address: vault })));
    assert.deepEqual(documentsAt(w.capturing, vault), []);
    assert.equal((await w.captured("cy", "the vault", fetched(w, "cy", vault))).earlier, null);
'''),
('''      // No bytes came, so nothing was received.
''','''      // It states what the receipt before it did.
'''),
('''codeOf(w.act(ann, (tx) => cite(w, ann, tx, " "), true))''','''codeOf(w.act(ann, (tx) => cite(w, ann, tx, { words: " " }), true))'''),
('''cite(w, bo, tx, "a map", purpose)''','''cite(w, bo, tx, { words: "a map" }, purpose)'''),
('''  words = "the bound volume at the county recorder",
''','''  source: Parameters<typeof fileCitation>[3] = { words: "the bound volume at the county recorder" },
'''),
('''    { words },
''','''    source,
'''),
('''      assert.equal(observed.unprotected, letter === "C");
      w.pass(60_000);
    }
''','''      assert.equal(observed.unprotected, letter === "C");
      w.pass(60_000);
    }
    // Said to be unchanged, it is no safer; come once more by itself, it is.
    const plain = "http://bare.example.org/x";
    const led = { redirects: [{ status: 301, from: plain, to: plain.replace("http", "https") }] as never };
    const made = { retrievedFrom: plain.replace("http", "https") };
    const servedFrom = made.retrievedFrom;
    const { document } = await w.captured("ann", "bare", fetched(w, "ann", plain, { fetch: made, served: { servedFrom, ...led } }));
    const safely = () => fetched(w, "ann", plain, { fetch: made, served: { servedFrom } });
    const same = value(w.act(ann, (tx) => fileUnchanged(w.hold, tx, ann, document, safely())));
    assert.deepEqual([same.grade.letter, same.grade.unprotected], ["C", true]);
    const { grade } = await w.again("ann", "bare", safely());
    assert.deepEqual([grade.letter, grade.unprotected], ["B", false]);
'''),
('''const cite = (
''','''/** A part served with an arrival of a page. */
const servedWith = (
  w: World,
  page: Pick<Captured, "document" | "capture">,
  arrived: Instant,
  over: Partial<ServedWithPage> = {},
) =>
  filing({
    route: "with_page",
    page: page.capture,
    pageDocument: page.document,
    pageArrival: { by: actor("ann"), at: arrived },
    locator: place("https://city.example.org/seal.png"),
    retrievedFrom: "https://city.example.org/seal.png",
    servedBy: "city.example.org",
    servedAt: at(w.now()),
    archivedAt: null,
    ...over,
  });
const cite = (
'''),
('import type { Outcome } from "@civicsmith/kernel-grammar";\nimport { homesOf, receiptsOf }','import type { Instant, Outcome } from "@civicsmith/kernel-grammar";\nimport { homesOf, receiptsOf, type ServedWithPage }'),
('import {\n  askedUnchanged,','import {\n  arrivalsOf,\n  askedUnchanged,'),
('  type DocumentFiling,\n  fileCitation,','  type DocumentFiling,\n  documentsAt,\n  fileCitation,'),
])
sub('grade.cases.ts',[
('''    assert.equal(page.grade.coAttested, false);
''','''    assert.equal(page.grade.coAttested, false);
    // Nobody gave what a member made in person.
    const made = await w.captured("ann", "a picture", filing(madeInPerson(w), { letter: "B" }));
    assert.deepEqual(made.grade.owed, ["timestamp"]);
    // Of two archives a file was cut from, the one that gives the letter gives what is owed.
    const weak = await w.captured("bo", "a weak archive", given({ letter: "C" }));
    const strong = await w.captured("ann", "a strong archive", fetched(w, "ann", PAGE, { archiveSave: "ask" }));
    await w.captured(SCHEDULER, "a file", unpacked(weak));
    const { letter, owed } = (await w.again(SCHEDULER, "a file", unpacked(strong))).grade;
    assert.deepEqual([letter, [...owed].sort()], ["B", ["archive_save", "timestamp"]]);
'''),
('''    const inPerson = {
      route: "in_person",
      locator: { locator: "in_hand", custody: "kept in my desk" },
      madeAt: at(w.now()),
      deviceOrSetting: "my phone, at the meeting",
      attestation: "I made it myself.",
    } as const;
''',''),
('filing(inPerson,','filing(madeInPerson(w),'),
('''
export const Cases''','''const madeInPerson = (w: World) =>
  ({
    route: "in_person",
    locator: { locator: "in_hand", custody: "kept in my desk" },
    madeAt: at(w.now()),
    deviceOrSetting: "my phone, at the meeting",
    attestation: "I made it myself.",
  }) as const;

export const Cases'''),
])
s=open('removed.cases.ts').read()
i=s.index('  "whoever an archive is kept away from'); i=s.rindex('  // canon:72kdx3',0,i); j=s.index('  // canon:j69h1r',i)
s=s[:i]+'''  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:m3nb22 — A count is a disclosure
  "whoever an archive is kept away from is told of a file of it as if it had come by no archive, until it is opened":
    async (state, env) => {
      const w = await started(state, env);
      const [ann, bo] = [await w.as("ann"), (w.here.keptAway.set("bo", [DUES]), await w.as("bo"))];
      const box = await w.captured("ann", "an archive", given({ limitedTo: [TIPS, DUES], letter: "B" }));
      const cutOf = (inside: string) => unpacked(box, inside, { limitedTo: [TIPS], member: ann.caller });
      const file = await w.captured("ann", "a file", given({ limitedTo: [TIPS], letter: "C" }));
      await w.again(SCHEDULER, "a file", cutOf("a.txt"));
      const only = await w.captured(SCHEDULER, "another file", cutOf("b.txt"));
      const told = async (who: string, { document }: Captured) => {
        const { letter, by } = value(gradeOf(w.capturing, await w.as(who), document));
        const { items } = value(await w.call(who, observationsOf, { document, after: null, limit: 9 }));
        const course = documentCourse(w.hold, await w.as(who), document)?.map((one) => "letter" in one && one.letter);
        return [letter, by, items.length, course];
      };
      assert.deepEqual(await told("ann", file), ["B", "ann", 1, ["C", "B"]]);
      assert.deepEqual(await told("bo", file), ["C", "ann", 0, ["C"]]);
      assert.deepEqual(await told("ann", only), ["B", "ann", 0, ["B"]]);
      assert.deepEqual(await told("bo", only), ["C", null, 0, ["C"]]);
      // Opened to the team, it is told of with all that its receipts state, as they are themselves.
      const open = (tx: Parameters<Parameters<typeof w.act>[1]>[0]) =>
        openDocuments(w.hold, tx, ann, [file.document], "They agreed.");
      value(w.act(ann, (tx) => (open(tx), { ok: true, value: true })));
      assert.deepEqual(await told("bo", file), await told("ann", file));
      assert.equal(receiptsOf(w.provenance, bo, file.capture).length, 2);
    },

'''+s[j:]
open('removed.cases.ts','w').write(s)
sub('removed.cases.ts',[
('  documentFacts,\n  documentsAt,','  documentCourse,\n  documentFacts,\n  documentsAt,'),
('  factsChanged,\n','  factsChanged,\n  filesArrived,\n'),
('  given,\n  ownBrowser,','  given,\n  ownBrowser,\n  part,'),
('''    // Where one of the ways it came by is gone''','''    // An archive that brings in the outer one once more is told of too, though what lay between is gone.
    const outer = await w.captured("ann", "an outer box", given());
    const middle = await w.captured(SCHEDULER, "a middle box", unpacked(outer));
    const deep = await w.captured(SCHEDULER, "a deep file", unpacked(middle));
    await forget(w, "ann", middle.document);
    value(await w.file(SCHEDULER, "an outer box", unpacked(secret)));
    assert.deepEqual(arrivalsUntold(w.capturing, deep.document), [secret.document]);
    // Where one of the ways it came by is gone'''),
('''    assert.equal(value(gradeOf(w.capturing, ann, box.document)).letter, "B");
    const file = await w.captured(SCHEDULER, "a file", unpacked(box));
''','''    assert.equal(value(gradeOf(w.capturing, ann, box.document)).letter, "B");
    const file = await w.captured(SCHEDULER, "a file", unpacked(box));
'''),
('''    assert.equal(value(transportOf(w.capturing, ann, plain.document))[0]?.redirects.length, 0);
''','''    assert.equal(value(transportOf(w.capturing, ann, plain.document))[0]?.redirects.length, 0);

    // What the longer one was named after, what it led to, and what was made from it, keep nothing of it.
    const other = "https://paid.example.org/";
    const run = { directed: "act", kind: "run", act: "RUN-1" as Id<string> } as const;
    const varied = { from: LONG, changed: [{ was: "find/jane+doe?page=2", now: "" }] };
    const list = await w.captured("ann", "a new list", fetched(w, "ann", LONG, { name: "jane-doe.html" }));
    const own = await w.captured("ann", "made", fetched(w, "ann", other, { fetch: { directedBy: { ...run, varied } } }));
    const led = { servedFrom: LONG, redirects: [{ status: 302, from: other, to: LONG }] as never };
    const short = await w.captured(
      "ann",
      "led there",
      fetched(w, "ann", other, { fetch: { retrievedFrom: LONG }, served: led }),
    );
    const within = await w.captured(SCHEDULER, "led there within", unpacked(short));
    assert.equal((await cut(w, "ann", list.document, SHORT)).wholeElsewhere, false);
    assert.deepEqual(documentsAt(w.capturing, other).toSorted(), [own.document, short.document].toSorted());
    const left = [...Object.values(w.held()).flat(), ...filesArrived(w.capturing, null, 200).files.map(text)];
    for (const { capture } of [list, own, short, within]) left.push(...receiptsOf(w.provenance, ann, capture).map(text));
    assert.deepEqual(
      left.filter((row) => /jane/i.test(row)),
      [],
    );
'''),
('''    const file = await w.captured(SCHEDULER, "a file of the list", box);
''','''    const file = await w.captured(SCHEDULER, "a file of the list", box);
    const rows = part(team);
    const kept0 = await w.captured("bo", "rows of it", {
      ...rows,
      observed: { ...rows.observed, locator: { locator: "address", address: LONG } } as never,
    });
'''),
('''    const gone = [mine, older, byBrowser, team].map''','''    const gone = [mine, older, byBrowser, team, kept0].map'''),
])
s=open('removed.cases.ts').read().replace('kept0','rowsKept'); open('removed.cases.ts','w').write(s)
sub('moved.cases.ts',[
('''    // A purge leaves no name, and what was cut has what it was filed with.
''','''    // A purge leaves no name, and what was cut has what the last arrival made of it.
'''),
('''    for (const one of [cleared.document, document]) await w.purge(one);
    assert.equal(letter(kept), "C");
''','''    for (const one of [cleared.document, document]) await w.purge(one);
    assert.equal(letter(kept), "B");
'''),
])
