def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:80])
        s=s.replace(a,b)
    open(path,'w').write(s)
T='test/workers/'
sub(T+'lines.cases.ts',[
('''    refusedWith(await ok({ basis: null }), "basis_refused", "no basis");
''','''    refusedWith(
      await ok({ valid: { valid: { from: { value: { value: "2020-01-01" } }, to: null } } }),
      "validity_malformed",
      "a value that is no text",
    );
    refusedWith(await ok({ kind: "associate_of", capacity: null }), "basis_refused", "an associate no document states");
    value(await ok({ kind: "associate_of", capacity: null, basis: { passage: onPage(doc) } }));
    refusedWith(await ok({ basis: null }), "basis_refused", "no basis");
'''),
('''    refusedWith(await titled("Clerk, tel. 555-0100"), "phone_in_text");
''','''    refusedWith(await titled("Clerk, tel. 555-0100"), "phone_in_text");
    const stated = { testimony: { author: "ann", statement: "He lives at 12 Oak Street." } };
    refusedWith(await act(w, recordLine, lineArgs(pat, office, { basis: stated })), "street_address_in_text");
'''),
('''"no telephone number is taken into a line's title, and a title that only resembles an address is"''','''"no telephone number is taken into a line's title, nor an address into what a member states of it, and a title that only resembles one is"'''),
('''  // canon:tnxf4b — The removal of cited material is never silent
  "a row's days read''','''  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  "a source's row writes no line again once one from it was expunged, whatever it states, and what stands from it stays":
    async (s) => {
      const w = await world(s);
      const { importing } = await seated(w);
      const ended = { valid: days("2022-01-01", "2024-06-30") };
      const gone = async (line: string | undefined) =>
        wrote(w, expunge, { item: { line }, ground: { ground: "unlawful_to_hold" } });
      const refused = { key: "row-1", refused: "line_expunged", detail: null };
      const { written: first } = await importing({});
      const { corrected } = await importing(ended);
      await gone(first);
      assert.deepEqual(await importing(ended), { key: "row-1", held: corrected });
      assert.deepEqual(await importing({}), refused, "what the one expunged said");
      await gone(corrected);
      for (const fields of [ended, {}]) assert.deepEqual(await importing(fields), refused);
      const { written: other } = await importing({ key: "row-2" });
      await importing({ key: "row-2", ...ended });
      const { items } = await looked<unknown, { readonly items: readonly Line[] }, string>(w, linesOf, {
        entity: (await looked<unknown, Line, string>(w, readLine, { line: other })).to.entity,
        kinds: null,
        direction: "to",
        withdrawn: false,
        after: null,
        limit: 9,
      });
      await gone(items[0]?.id);
      assert.deepEqual(
        await importing({ key: "row-2" }),
        { ...refused, key: "row-2" },
        "one that a correction withdrew is not said to be held",
      );
    },

  // canon:az72de — An appointment or a departure is an event, and may bound a "holds" line
  "a row that says what it said is held, though the event bounding its line has since moved past its end": async (s) => {
    const w = await world(s);
    const { importing } = await seated(w);
    const appointed = await event(w, "appointment", "2022-01-01");
    const from = { event: appointed.id, edge: "start" };
    const bounded = { valid: { valid: { from, to: "2024-06-30", precision: "day", zone: ZONE } } };
    const { written } = await importing(bounded);
    const moved = await wrote(w, attest, {
      event: appointed.id,
      attestation: { testimony: { basis: "The minutes say so.", date: "2025-01-01" } },
    });
    const attestation = moved.attestations.at(-1)?.id;
    await wrote(w, chooseGoverning, { event: appointed.id, attestation, reason: "The minutes." });
    assert.deepEqual(await importing(bounded), { key: "row-1", held: written });
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "a row's days read'''),
])
sub(T+'expunge.cases.ts',[
('''  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "while any hold''','''  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  "expunging a line taken up from a proposal leaves nothing it said in what was proposed": async (s) => {
    const w = await world(s);
    const [from, to] = [await entity(w, "person", "Pat Lee"), await entity(w, "office", "Town Clerk")];
    const line = { kind: "holds", from, to, role: null, capacity: "elected", passage: onPage(document(w)) };
    const proposals = () => {
      const [table] = s.storage.sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%organisations%\\\\_proposal' ESCAPE '\\\\'")
        .toArray();
      return s.storage.sql.exec(`SELECT id FROM "${table?.name}"`).toArray().map(({ id }) => id);
    };
    const propose = () => looked(w, proposeToOrganisations, { request: null, proposal: { line } }, w.ctx.assistant);
    const [{ proposal }, open] = [await propose(), await propose()];
    const { made } = await wrote(w, acceptOrganisationsProposal, { proposal, taken: { uptake: "as_proposed" } });
    assert.deepEqual(proposals(), [proposal, open.proposal]);
    await wrote(w, expunge, { item: { line: made }, ground: { ground: "unlawful_to_hold" } });
    assert.deepEqual(proposals(), [open.proposal]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "while any hold'''),
('import {\n  declareTie,','import {\n  acceptOrganisationsProposal,\n  declareTie,'),
('  linesRemovedOf,\n  type Rem','  linesRemovedOf,\n  proposeToOrganisations,\n  type Rem'),
])
sub(T+'proposals.cases.ts',[
('''    refusedWith(await propose(6, { thing: {} }), "arguments_malformed");
''','''    refusedWith(await propose(6, { thing: {} }), "arguments_malformed");
    refusedWith(await propose(6, { line: { ...lineProposal, capacity: "boss" } }), "arguments_malformed", "off its list");
    const candidate = { person: kim, fields: [], earns: { scale: "connection", letter: "C" } };
    for (const odd of [
      { probability: 0.93 },
      { fields: "anything" },
      { fields: [{ field: "name", here: "Pat" }] },
      { earns: 1 },
    ])
      refusedWith(
        await propose(6, { match: { a: pat, candidate: { ...candidate, ...odd } } }),
        "arguments_malformed",
        `a match explained by ${JSON.stringify(odd)}`,
      );
    const about = async (proposal: unknown) => {
      const refused = await propose(5, proposal);
      return refused.ok || !("facts" in refused) ? null : refused.facts;
    };
    // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
    const nobody = "ENT-2026-9999";
    for (const [proposal, field] of [
      [{ line: { ...lineProposal, from: nobody } }, "from"],
      [{ line: { ...lineProposal, to: nobody } }, "to"],
      [{ match: { a: nobody, candidate } }, "a"],
      [{ match: { a: pat, candidate: { ...candidate, person: nobody } } }, "person"],
    ] as const)
      assert.deepEqual(await about(proposal), [{ name: "field", value: field }]);
'''),
('''    const misfit = value(await propose(7, { line: { ...lineProposal, capacity: "boss" } })).proposal;
    refusedWith(await accept(misfit), "vocabulary_unknown", "accepting refuses as recordLine does");
''','''    const misfit = value(await propose(7, { line: { ...lineProposal, capacity: null } })).proposal;
    refusedWith(await accept(misfit), "vocabulary_unknown", "accepting refuses as recordLine does");
    refusedWith(
      await accept(misfit, { uptake: "edited", content: { line: { ...lineProposal, capacity: "boss" } } }),
      "vocabulary_unknown",
      "an edited one too",
    );
'''),
])
sub(T+'ties.cases.ts',[
('''    refusedWith(await act(w, attestTies, { work: "WP-2026-0001", entities: ["ENT-2026-9999"] }), "entity_refused");
''','''    const unheld = await act(w, attestTies, { work: "WP-2026-0001", entities: [firm, "ENT-2026-9999"] });
    refusedWith(unheld, "entity_refused");
    assert.deepEqual("items" in unheld ? unheld.items : null, ["ENT-2026-9999"], "which of them it is");
'''),
('''      const values = { member: "ann", entity: "Paving Co", kinds: "holds, belongs_to", ties: 2, told: 0 };
''','''      const others0 = { educated_at: 0, credentialed_by: 0, owns_interest_in: 0, related_to: 0, associate_of: 0 };
      const ofKinds = { holds: 1, belongs_to: 1, acts_for: 0, ...others0 };
      const values = { member: "ann", entity: "Paving Co", ...ofKinds, ties: 2, told: 0 };
'''),
])
s=open(T+'ties.cases.ts').read().replace("others0","none"); open(T+'ties.cases.ts','w').write(s)
sub(T+'structure.cases.ts',[
('''    await line(w, kim, office, { valid: days("2021-01-01", null) });
''','''    const second = await line(w, kim, office, { valid: days("2021-01-01", null) });
'''),
('undetermined: "no_line_covers", lines: [] });','undetermined: "no_line_covers", lines: [first, second] });'),
('''    assert.deepEqual((asked as { units: readonly string[] }).units, [town, dept]);
''','''    assert.deepEqual((asked as { units: readonly string[] }).units, [town, dept]);
    const yard = await entity(w, "body", "Town Yard");
    const crew = await entity(w, "body", "Yard Crew");
    await line(w, yard, town, { kind: "part_of", capacity: null, valid: days("2000-01-01", null) });
    await line(w, crew, yard, { kind: "part_of", capacity: null, valid: days("2000-01-01", "2030-01-01") });
    const post = await line(w, pat, crew, { valid: days("2020-01-01", "2025-01-01") });
    const wider = await looked<unknown, Staffing, string>(w, staffingAt, { organisation: town, at: "2022-01-01" });
    assert.deepEqual([wider.units, wider.staff.length], [[town, dept], 1]);
    assert.deepEqual(
      wider.undetermined.map((one) => [one.line.id, one.why]),
      [[post, "end_unstated"]],
      "whoever is of what may be a part of it",
    );
'''),
])
sub('test/workers/bounds.cases.ts',[]) 
