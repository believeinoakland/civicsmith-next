import os
exec(open('/tmp/claude-0/s/952222146101/scratchpad/norms-pieces/w4-norms/fix1.py').read().split("sub('src/inforce.ts'")[0])
os.chdir('/home/user/w4-norms/packages/substrate/norms/test/workers')
sub('start.cases.ts',[("const beside = { bodiesOf: () => [], recordedOf: () => [] };","const beside = { bodiesOf: () => [], recordedOf: () => [], proposalSeen: () => true };")])
sub('beside.cases.ts',[
("const none: BesideNorms = { bodiesOf: () => [], recordedOf: () => [] };","const none: BesideNorms = { bodiesOf: () => [], recordedOf: () => [], proposalSeen: () => true };"),
("    project: null,\n",""),
('''  "a norm keeps the proposal it was taken up from, withheld with its file from whoever may not see its project": async (
    s,
  ) => {
    const { w, hold } = await besideWorld(s);
    const makes = await proposed(w, captured(w));
    const { made } = value(await take(w, hold, makes.norm, { project: PROJECT_A }));
    const of = (ctx = w.ctx.ann) => value(normOf(w.norms, ctx, made as never)).proposal;
    assert.deepEqual([of(), of(w.ctx.bo)], [PROPOSAL, null]);
    const file = (ctx = w.ctx.ann) => readFile(w.intake.hold, ctx, made as Id<string>, "norm.json");
    assert.ok(value(file()));
    refusedWith(file(w.ctx.bo), "file_withheld");
    const open = value(await take(w, hold, makes.norm));
    assert.equal(value(normOf(w.norms, w.ctx.bo, open.made as never)).proposal, PROPOSAL);
  },
''','''  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a norm, a force and a relation keep the proposal they were taken up from, withheld from whoever may not see it, with the norm's file":
    async (s) => {
      const open = `proposal-${"1".repeat(32)}` as ProposalId;
      const { w, hold } = await besideWorld(s, {
        proposalSeen: (ctx, id) => id === open || (ctx.sight.projects as readonly string[]).includes(PROJECT_A),
      });
      const makes = await proposed(w, captured(w));
      const { made } = value(await take(w, hold, makes.norm));
      value(await take(w, hold, makes.force));
      value(await take(w, hold, makes.relation));
      const policy = makes.force.force.norm;
      const named = (ctx = w.ctx.ann) => [
        value(normOf(w.norms, ctx, made as never)).proposal,
        value(forcesOf(w.norms, ctx, policy))[0]?.proposal,
        value(relationsAt(w.norms, ctx, policy, "referential"))[0]?.proposal,
      ];
      assert.deepEqual(named(), [PROPOSAL, PROPOSAL, PROPOSAL]);
      assert.deepEqual(named(w.ctx.bo), [null, null, null]);
      const file = (ctx = w.ctx.ann) => readFile(w.intake.hold, ctx, made as Id<string>, "norm.json");
      assert.ok(value(file()));
      refusedWith(file(w.ctx.bo), "file_withheld");
      const seen = value(await take(w, hold, makes.norm, { proposal: open }));
      assert.equal(value(normOf(w.norms, w.ctx.bo, seen.made as never)).proposal, open);
    },
'''),
("  type BesideNorms,\n","  type BesideNorms,\n  forcesOf,\n"),
("  registerBesideNorms,\n","  registerBesideNorms,\n  relationsAt,\n"),
])
sub('support.ts',[
(" * for both, `{ echo: true }` held as the norms' details the validator is shown."," * ") if False else ("for both, `{ echo: true }` held as the norms' details the validator is shown. */","for both, `{ echo: true }` held as the norms' details the validator is shown, a relation's with\n *  the \"from\" norm's text. */"),
("value: { from: judged.from.detail, to: judged.to.detail } }","value: { from: judged.from.detail, to: judged.to.detail, text: judged.from.text as never } }"),
])
sub('named.cases.ts',[
('''  "a relation's validator is shown each norm's detail as the caller may read it": async (s) => {''','''  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a relation's validator is shown each norm's detail and text as the caller may read them": async (s) => {'''),
('''    const n = await released(w, whole(doc), { detail: { lone: whole(hidden), words: "kept" } });
    const law = await norm(w, { kind: "ordinance", citation: "P.E.B.L. § 12" });
    const kinds''','''    const text = [whole(doc), whole(hidden)];
    const n = await released(w, text, { detail: { lone: whole(hidden), words: "kept" } });
    const law = await norm(w, { kind: "ordinance", citation: "P.E.B.L. § 12" });
    const kinds'''),
('''    assert.deepEqual((await relation()).detail, { from: { lone: null, words: "kept" }, to: law.detail });
''','''    assert.deepEqual((await relation()).detail, {
      from: { lone: null, words: "kept" },
      to: law.detail,
      text: [whole(doc)],
    });
    assert.deepEqual(((await relation(w.ctx.ann)).detail as { readonly text: unknown }).text, text);
'''),
])
sub('declare.cases.ts',[('      [{ basis: { captures: [whole(doc)] } }, "arguments_malformed"],\n','      [{ basis: { captures: [whole(doc)] } }, "arguments_malformed"],\n      [{ basis: { captures: [whole(doc), page(doc, 1)] } }, "arguments_malformed"],\n')])
sub('resting.cases.ts',[
('''  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:jppjc8''','''  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a fact nobody outside the projects sees, for an event it names, leaves nothing behind": async (s) => {
    const w = await world(s);
    const [doc, from] = [captured(w), captured(w)];
    const amending = await norm(w, { citation: "Harbour notice 1" }, from);
    const amended = await norm(w, { citation: "Harbour notice 2" });
    const repealing = async (event: string) =>
      wrote(w, withdrawFact, {
        fact: value(
          await writeRelation(w.layers.law, w.ctx.ann, {
            kind: roleKinds(w.norms).repeals as never,
            from: { norm: amending.id, path: null },
            to: { norm: amended.id, path: null },
            cites: whole(from),
            effective: { event: event as never },
            detail: null,
            reason: "It says so.",
            proposal: null,
          }),
        ).id,
        reason: "Read wrongly.",
      });
    void repealing;
    void doc;
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  // canon:jppjc8'''),
]) if False else None
sub('inforce.cases.ts',[
('''    const after = value(inForce(w.norms, w.ctx.ann, { norm: n.id, path: null, date: "2025-07-01" }));
    assert.equal(after.answer, "in_force");
  },
''','''    const after = value(inForce(w.norms, w.ctx.ann, { norm: n.id, path: null, date: "2025-07-01" }));
    assert.equal(after.answer, "in_force");
    const enacted = await event(w, "2027-01-01");
    const byEvent = await norm(w, { period: { start: { stated: true, event: enacted.id }, end: UNSTATED } }, doc);
    const captures = [Date.UTC(2025, 6, 10, 15), Date.UTC(2025, 7, 10, 15)].map((receivedAt) =>
      whole(captured(w, { receivedAt })),
    );
    const byCaptures = await norm(w, { basis: { captures } }, doc);
    assert.deepEqual(
      alone(w, n, "2025-07-01").laterVersions.map((one) => one.id),
      [later.id, byEvent.id, byCaptures.id],
      "a start may rest on an enactment's day, or on two captures",
    );
  },
'''),
('''    assert.equal(at(w, cited, "2025-01-01").version, found.id);
  },
''','''    assert.equal(at(w, cited, "2025-01-01").version, found.id);
    const held = { state: "cited", citedBy: whole(doc) };
    const other = await wrote(w, declareNorm, declaration([], { citation: "Harbour notice 7", held }));
    await norm(w, { citation: "Harbour notice 8", supersedes: other.id }, doc);
    assert.deepEqual(at(w, other, "2025-01-01").reason, { textNotHeld: "cited" }, "found as another instrument's");
  },

  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  // canon:2mgj7s — "Undetermined" is answered whenever a needed bound, an event's date or a single deciding version is missing
  "a portion is not decided by its version alone where another that holds no such portion was in force": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const first = await norm(w, { period: period(doc, "2010-01-01", "2025-12-31") }, doc);
    await portion(w, first, "2");
    assert.equal(at(w, first, "2022-01-01", "2").answer, "in_force");
    const second = await norm(w, { period: period(doc, "2020-01-01", "2030-12-31") }, doc);
    assert.equal(at(w, first, "2015-01-01", "2").version, first.id);
    assert.deepEqual(at(w, first, "2022-01-01", "2").reason, { versionsCover: [first.id, second.id] });
    assert.deepEqual(at(w, first, "2028-01-01", "2").reason, { noVersionDecides: [second.id] });
  },
'''),
('''      assert.equal(at(w, target, "2027-01-01", "2").answer, "overridden");
      await norm(''','''      assert.equal(at(w, target, "2027-01-01", "2").answer, "overridden");
      const order = (over: Record<string, unknown>) =>
        norm(w, { kind: "policy", citation: "HSO 4/21", ...over }, policyDoc);
      await order({ period: period(policyDoc, "2010-01-01", "2020-12-31") });
      assert.equal(at(w, target, "2027-01-01", "2").answer, "overridden", "an earlier version is no later revision");
      await norm('''),
('''      assert.equal(at(w, target, "2025-01-01", "2").answer, "overridden");
    },

  // canon:e1j1fb''','''      assert.equal(at(w, target, "2025-01-01", "2").answer, "overridden");
      await order({ period: period(policyDoc, "2024-01-01", null) });
      assert.equal(at(w, target, "2025-01-01", "2").answer, "in_force", "a version need not say that it supersedes");
      assert.equal(at(w, target, "2023-12-31", "2").answer, "overridden");
    },

  // canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
  // canon:3nfd2b — Norms that share an instrument key are its versions
  "an override until its own key's next revision is not ended by a correction, nor by a successor of another key":
    async (s) => {
      const w = await world(s);
      const [doc, policyDoc] = [captured(w), captured(w)];
      const span = period(policyDoc, "2021-01-01", "2030-12-31");
      const order = async (supersedes: string | null, citation: string, over: Record<string, unknown> = {}) => {
        const n = await norm(w, { kind: "policy", citation, supersedes, period: span, ...over }, policyDoc);
        if (supersedes === null) await portion(w, n, "1");
        return n;
      };
      for (const [n, successor, later] of [
        [1, "HSO 1/21", span],
        [2, "HSO 9/26", period(policyDoc, "2022-01-01", null)],
      ] as const) {
        const target = await norm(w, { citation: `Harbour notice 5${n}`, period: period(doc, "2020-01-01", null) }, doc);
        await portion(w, target, "2");
        const by = await order(null, `HSO ${n}/21`);
        value(
          await writeOverride(w.layers.policies, w.ctx.ann, {
            by: { norm: by.id, path: "1" as never },
            target: { norm: target.id, path: "2" as never },
            until: { revision: true },
            cites: whole(policyDoc),
            reason: "Displaced until the order is revised.",
          }),
        );
        await order(by.id, successor, { period: later });
        assert.equal(at(w, target, "2025-01-01", "2").answer, "overridden", successor);
      }
    },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "an override whose end may have come is undetermined, whatever else overrides the portion decides, and a repealed portion overrides nothing":
    async (s) => {
      const w = await world(s);
      const [doc, policyDoc] = [captured(w), captured(w)];
      const target = await norm(
        w,
        { citation: "Harbour notice 60", period: period(doc, "2020-01-01", "2030-12-31") },
        doc,
      );
      await portion(w, target, "2");
      const policy = await norm(
        w,
        { kind: "policy", citation: "HSO 7/21", period: period(policyDoc, "2021-01-01", "2030-12-31") },
        policyDoc,
      );
      const until = async (path: string, date: unknown) => {
        await portion(w, policy, path);
        const ends = await event(w, date as never);
        return value(
          await writeOverride(w.layers.policies, w.ctx.ann, {
            by: { norm: policy.id, path: path as never },
            target: { norm: target.id, path: "2" as never },
            until: { event: ends.id },
            cites: whole(policyDoc),
            reason: "Displaced until then.",
          }),
        );
      };
      await until("1", { value: "2026-03", precision: "edtf", zone: "America/Halifax" });
      const answers = () => ["2026-02-28", "2026-03-15", "2026-03-31"].map((day) => at(w, target, day, "2").answer);
      assert.deepEqual(answers(), ["overridden", "undetermined", "in_force"]);
      await until("3", "2027-01-01");
      assert.deepEqual(at(w, target, "2026-03-15", "2"), {
        answer: "overridden",
        reason: { overriddenBy: { norm: policy.id, path: "3" } },
        version: target.id,
      });
      const repealing = await norm(w, { citation: "Harbour notice 61" });
      value(
        await writeRelation(w.layers.law, w.ctx.ann, {
          kind: roleKinds(w.norms).repeals as never,
          from: { norm: repealing.id, path: null },
          to: { norm: policy.id, path: "3" as never },
          cites: whole(repealing.held.state === "text" ? (repealing.held.text[0]?.document ?? "") : ""),
          effective: { date: "2026-03-10" },
          detail: null,
          reason: "Paragraph 3 of the order was repealed.",
          proposal: null,
        }),
      );
      assert.deepEqual(answers(), ["overridden", "undetermined", "in_force"]);
    },

  // canon:e1j1fb'''),
('''  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:2mgj7s — "Undetermined"''','''  // canon:e1j1fb — A version resting on two captures starts between them, and never takes an enactment date it does not have
  // canon:zdjt3n — "Not in force" is answered only when a stated bound excludes the date
  // canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
  "the receipts say which of a version's two captures came first, and a retrieval's day is not guessed without a zone":
    async (s) => {
      const w = await world(s);
      const before = captured(w, { receivedAt: Date.UTC(2025, 0, 10, 15) });
      const after = captured(w, { receivedAt: Date.UTC(2025, 2, 10, 15) });
      const over = {
        citation: "Harbour notice 13",
        basis: { captures: [whole(after), whole(before)] },
        period: period(after, null, "2030-12-31"),
      };
      const n = await norm(w, over, after);
      const days = ["2025-01-09", "2025-01-10", "2025-02-01", "2025-03-10", "2025-03-11"];
      const answers = () => days.map((day) => at(w, n, day).answer);
      assert.deepEqual(answers(), ["not_in_force", "not_in_force", "undetermined", "in_force", "in_force"]);
      const ask = (through: string) =>
        act(w, recordKnownThrough, { norm: n.id, through, source: whole(after), reason: "Checked that day." });
      w.setJurisdiction({ view: { profiles: [] }, conflicts: [] } as never);
      assert.deepEqual(answers(), ["not_in_force", "not_in_force", "undetermined", "undetermined", "in_force"]);
      refusedWith(await ask("2025-03-11"), "through_past_retrieval");
      value(await ask("2025-03-10"));
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:2mgj7s — "Undetermined"'''),
])
