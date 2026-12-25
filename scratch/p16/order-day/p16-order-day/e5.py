def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:90])
        s=s.replace(a,b)
    open(path,'w').write(s)
t='packages/substrate/obligations/test/workers/'
sub(t+'citations.cases.ts',[
("""  "an exception": (d) =>""","""  "the day an order states": (d) => ({
    due: { basis: "rule", statedBy: "law", date: day("2026-04-01"), cites: page(d) },
  }),
  "an exception": (d) =>"""),
])
sub(t+'acts.cases.ts',[
("""  "a revision holds the next version, checked again, every earlier kept": async""","""  // canon:f1g411 — Every due date carries its basis kind from the start
  // canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
  "a day is held as law's only under a law or an order, never under a contract's clause, and as a report's only under a recommendation":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const order = await norm(w, { kind: "court", citation: "In re Harbour, 2025" });
      const policy = await norm(w, { kind: "policy", citation: "Clerk's policy 4" });
      const { contract, clause } = await contractClause(w);
      const passage = page(captured(w));
      const law = { basis: "rule", statedBy: "law", date: day("2026-04-01"), cites: passage };
      const report = { basis: "commitment", statedBy: "report", date: day("2026-04-01"), cites: passage };
      const under = {
        order: { kind: "court", norm: order.id, path: null },
        bylaw: { kind: "norm", norm: n.id, path: null },
        policy: { kind: "norm", norm: policy.id, path: null },
        clause: { kind: "clause", clause, contract },
        recommendation: { kind: "recommendation", cites: passage, by: null },
        practice: { kind: "practice", statement: "it replies", cites: [passage] },
      };
      const declare = (source: unknown, due: unknown) =>
        act(w, declareObligation, { fields: fields(clerk, n, { source, due }), clause: CLAUSE });
      const taken = async (due: unknown) => {
        const out: string[] = [];
        for (const [name, source] of Object.entries(under)) {
          const answer = await declare(source, due);
          if (answer.ok) out.push(name);
          else refusedWith(answer, "stated_day_refused", name);
        }
        return out;
      };
      assert.deepEqual([await taken(law), await taken(report)], [["order", "bylaw"], ["recommendation"]]);
      refusedWith(await declare(under.recommendation, { ...report, statedBy: "law" }), "arguments_malformed");
      const id = value(await declare(under.order, law)).written.obligation;
      const revise = (changes: unknown) => act(w, reviseObligation, { obligation: id, changes, reason: "read again" });
      refusedWith(await revise({ source: under.clause }), "stated_day_refused");
      const { basis, date, cites } = report;
      value(await revise({ source: under.clause, due: { basis, date, cites } }));
    },

  // canon:f1g411 — Every due date carries its basis kind from the start
  // canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
  "a lead given as an amount of business days is held, being no amount of money": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const due = { basis: "dependency", lead: { amount: 3, count: "business" }, why: "before the vote" };
    const id = await declared(w, fields(clerk, await norm(w), { due }));
    assert.deepEqual((await looked(w, readObligation, { obligation: id, at: "2026-03-01" })).fields.due, due);
    const paid = { ...due, lead: 3, total: "$5" };
    refusedWith(
      await act(w, declareObligation, { fields: fields(clerk, await norm(w), { due: paid }), clause: CLAUSE }),
      "amount_held",
    );
  },

  "a revision holds the next version, checked again, every earlier kept": async"""),
])
sub(t+'proposals.cases.ts',[
("""      const proposed = value(
        await act(w, proposeToNorms, { request: requestId(41), proposal: proposedNorm }, w.ctx.assistant),
      ).proposal;
      const proposal = (source: unknown) => ({
        fields: fields(clerk, n, { source }),""","""      const proposed = value(
        await act(w, proposeToNorms, { request: requestId(41), proposal: proposedNorm }, w.ctx.assistant),
      ).proposal;
      const proposal = (source: unknown, over: Record<string, unknown> = {}) => ({
        fields: fields(clerk, n, { source, ...over }),"""),
("""      refusedWith(await propose({ ...pending, colour: 1 }), "arguments_malformed");
    },
""","""      refusedWith(await propose({ ...pending, colour: 1 }), "arguments_malformed");
    },

  // canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
  "a proposal gives a day as law's only where its source, held or still proposed, is a law or an order": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const n = await norm(w);
    const doc = captured(w);
    const due = { basis: "rule", statedBy: "law", date: null, cites: page(doc) };
    const propose = (source: unknown) => {
      const proposal = { fields: fields(clerk, n, { source, due }), clause: "§ 30", from: page(doc), why: "it says so" };
      return act(w, proposeToObligations, { request: requestId(1), proposal }, w.ctx.assistant);
    };
    const { contract, clause } = await contractClause(w);
    refusedWith(await propose({ kind: "clause", clause, contract }), "stated_day_refused");
    const pending = async (kind: string | null) => {
      const issuer = { name: "Port Ellery Selectboard" };
      const said = { citation: "P.E.B.L. § 30", kind, issuer, text: [page(doc)], why: "Cited.", project: null };
      const sent = { request: requestId(41), proposal: { norm: said } };
      const { proposal } = value(await act(w, proposeToNorms, sent, w.ctx.assistant));
      return { kind: "norm_proposal", proposal, path: null };
    };
    refusedWith(await propose(await pending("policy")), "stated_day_refused");
    // Of what kind it is may be left to whoever adopts it, and is judged then.
    for (const kind of ["ordinance", null]) value(await propose(await pending(kind)));
  },
"""),
])
sub(t+'resting.cases.ts',[
("""      const byFact = await declared(""","""      const byDay = await declared(
        w,
        fields(office, n, { due: { basis: "rule", statedBy: "law", date: null, cites: page(doc) } }),
      );
      const byFact = await declared("""),
])
sub(t+'find.cases.ts',[
("""        fields(clerk, n, { due: { basis: "commitment", date: day("2026-04-01"), cites: page(hidden) } }),
      );
      const asked = { document: hidden as never, extents: [whole] as never, limit: 10 };
      assert.equal(value(recordedAtIn(w.reader, w.ctx.ann, OWNER, asked)).items.length, 1);
      assert.deepEqual(""","""        fields(clerk, n, { due: { basis: "commitment", date: day("2026-04-01"), cites: page(hidden) } }),
      );
      const asked = { document: hidden as never, extents: [whole] as never, limit: 10 };
      assert.equal(value(recordedAtIn(w.reader, w.ctx.ann, OWNER, asked)).items.length, 1);
      // The passage by which an order states a day is one of them.
      const law = { basis: "rule", statedBy: "law", date: day("2026-04-01"), cites: page(hidden, 1) };
      await declared(w, fields(clerk, n, { due: law }));
      assert.equal(value(recordedAtIn(w.reader, w.ctx.ann, OWNER, asked)).items.length, 2);
      assert.deepEqual("""),
("""  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "the obligations citing a passage""","""  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  // canon:f1g411 — Every due date carries its basis kind from the start
  "a search tells a day that a report recommends from the body's own, and one that an order states from one counted":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const cites = page(captured(w));
      const source = { kind: "recommendation", cites, by: null };
      const due = (over: object) => ({ due: { date: day("2026-04-01"), cites, ...over } });
      const counted = await declared(w, fields(clerk, n));
      const law = await declared(w, fields(clerk, n, due({ basis: "rule", statedBy: "law" })));
      const report = await declared(
        w,
        fields(clerk, n, { source, ...due({ basis: "commitment", statedBy: "report" }) }),
      );
      const own = await declared(w, fields(clerk, n, due({ basis: "commitment" })));
      const by = (field: string, value: string) => ids(w, { fields: [{ field, is: "=", value }] });
      assert.deepEqual(by("basis", "rule"), [counted, law].sort());
      assert.deepEqual(by("basis", "commitment"), [report, own].sort());
      assert.deepEqual([by("stated_by", "law"), by("stated_by", "report"), by("stated_by", "body")], [
        [law],
        [report],
        [own],
      ]);
    },

  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  "the obligations citing a passage"""),
])
sub(t+'occurrences.cases.ts',[
("""  "a recurrence derives an occurrence per instance,""","""  // canon:f1g411 — Every due date carries its basis kind from the start
  // canon:fgdedr — Only a rule may be called a deadline the law sets
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a day an order states is due as law's, with its citation and nothing counted, and one a report recommends as the report's":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const order = await norm(w, { kind: "court", citation: "In re Harbour, 2025" });
      const cites = page(captured(w), 3);
      const court = { source: { kind: "court", norm: order.id, path: null } };
      const law = { basis: "rule", statedBy: "law", cites };
      const read = async (over: Record<string, unknown>) => {
        const id = await declared(w, fields(clerk, order, over));
        const all = await occurrences(w, id);
        return [...all.occurrences, ...all.undated][0] as Occurrence;
      };
      const told = ({ due, derivation, state }: Occurrence) => {
        const { trace, ...answer } = due as unknown as Record<string, unknown>;
        const { runtime: _, ...steps } = (trace ?? {}) as Record<string, unknown>;
        const { basis, lawSet, statedBy, dueDate } = derivation;
        return { answer, steps, derived: [basis, lawSet, statedBy, dueDate?.value ?? null], state };
      };
      const day1 = day("2026-02-20");
      assert.deepEqual(told(await read({ ...court, due: { ...law, date: day1 } })), {
        answer: { due: day1, basisKind: "rule", lawSet: true, statedBy: "law" },
        steps: { basisKind: "rule", statedBy: "law", date: day1, citation: cites },
        derived: ["rule", true, "law", "2026-02-20"],
        state: "overdue",
      });
      const recommended = {
        source: { kind: "recommendation", cites, by: null },
        due: { basis: "commitment", statedBy: "report", date: null, cites },
      };
      const own = day("2026-02-02");
      assert.deepEqual(told(await read(recommended)), {
        answer: { due: own, basisKind: "commitment", lawSet: false, statedBy: "report" },
        steps: { basisKind: "commitment", statedBy: "report", date: own, citation: cites },
        derived: ["commitment", false, "report", "2026-02-02"],
        state: "overdue",
      });
      // Where the day is that of an event, the event put off or canceled leaves none, and it is still the order's.
      const hearing = await event(w, "hearing", "2026-02-10", [clerk]);
      const trigger = { kind: "event", eventKind: "hearing", entity: clerk };
      for (const [status, state] of [
        ["postponed", "undetermined"],
        ["canceled", "discharged"],
      ] as const) {
        await wrote(w, setStatus, { event: hearing.id, status, attestation: said });
        const off = told(await read({ ...court, trigger, due: { ...law, date: null } }));
        assert.deepEqual([off.derived, off.state], [["rule", true, "law", null], state]);
      }
    },

  "a recurrence derives an occurrence per instance,"""),
])
