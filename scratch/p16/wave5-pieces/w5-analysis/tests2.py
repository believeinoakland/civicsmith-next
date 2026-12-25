def load(p): return open(p).read()
def save(p,s): open(p,"w").write(s)
def r(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a); return s.replace(a,b)
def cut(s,a,b):
    i=s.index(a); j=s.index(b,i); return s[:i]+s[j:]
D="test/workers/"
# slots
p=D+"slots.cases.ts"; s=load(p); s=cut(s,"const ROSTER = [","export const Cases"); save(p,s)
# citations
p=D+"citations.cases.ts"; s=load(p)
s=cut(s,'      "a table\'s capture": [','      "a workbook\'s capture"')
s=cut(s,'      "a set\'s id": [','      "a proposed table\'s capture"')
s=cut(s,'    const set = await wrote(w, freezeSet, { query: "all", ids: [clear]','    const structure = {')
s=cut(s,'    // Of several, no reason is said','  },\n\n  // canon:x48v7a')
s=r(s,'    refusedWith(await act(w, declareTable, tableOf(capture(w, CSV))), "document_not_in_use");\n','')
s=r(s,'      items: [document],\n      heldFor: "not_citable_yet",','      items: [document],\n      heldFor: "not_citable_yet",\n      facts: [{ name: "input", value: "n" }],')
s=r(s,'''    const refused = { ok: false, code: "passage_unknown", items: [threshold], outside };''','''    const unheld = { ok: false, code: "passage_unknown", items: [threshold], outside };
    const refused = { ...unheld, facts: [{ name: "input", value: "threshold" }] };''')
s=r(s,'''{ ...binding(calculation, threshold), source }), refused);''','''{ ...binding(calculation, threshold), source }), unheld);''')
s=r(s,'is still read, accepted, exported and estimated over"','is still read, accepted and exported"')
s=cut(s,'      const t = await wrote(w, declareTable, tableOf(csv));','      const structure = {')
s=r(s,'''      assert.equal((await looked(w, readTable, { table: t.key, after: null, limit: 1 })).rows.items.length, 1);
      assert.equal((await looked(w, spotCheck, { draw: draw.key, confidence: null })).estimate.yes, 1);
''','')
save(p,s)
# fence
p=D+"fence.cases.ts"; s=load(p)
i=s.index('  "a table, a workbook, a set and a draw made in a hidden project'); j=s.index("  // canon:j5jjrt",i)
s=s[:i]+'''  "a workbook made in a hidden project, and what is computed over a table or a set made there, are for nobody outside it":
    async (s) => {
      const w = await world(s);
      const own = { focus: PROJECT_A };
      const t = value(await table(w, CSV, COLUMNS, own)).written;
      refusedWith(await count(w, { table: t.key }, {}, w.ctx.bo), "input_unknown");
      const set = await wrote(w, freezeSet, { query: "the project's question", ids: [captured(w)], ...own });
      refusedWith(await count(w, { set: set.key }, {}, w.ctx.bo), "input_unknown");
      const bytes = spreadsheet([{ name: "Model", rows: [[{ number: "1" }]] }]);
      const added = { capture: capture(w, bytes), question: "What is it?", period: YEAR, ...own };
      const { calculation } = await wrote(w, addWorkbook, added);
      refusedWith(await act(w, readWorkbook, { calculation }, w.ctx.bo), "workbook_unknown");
      await looked(w, readWorkbook, { calculation });
    },

'''+s[j:]
s=r(s,'''    const ids = [captured(w)];
    const set = await wrote(w, freezeSet, { query: "all", ids, focus: null });
''','')
s=r(s,'''    const declared = { capture: capture(w, CSV), extent: { whole: "file" }, columns: COLUMNS };
''','')
i=s.index("      await act(\n        w,\n        declareTable,"); j=s.index("      await act(w, addWorkbook, book, w.ctx.ada),")
s=s[:i]+s[j:]
save(p,s)
# resting
p=D+"resting.cases.ts"; s=load(p)
i=s.index('  "a set rests on each document it holds, and a draw'); j=s.index("  // canon:72kdx3",i)
s=s[:i]+'''  "what is computed over a draw rests on each document of its set, and on every visit's testimony and exhibits": async (
    s,
  ) => {
    const w = await world(s);
    const [one, two] = [captured(w), captured(w)];
    const set = await wrote(w, freezeSet, { query: "late requests", ids: [one, two], focus: null });
    const drawn = await wrote(w, recordDraw, { set: set.key, n: 2, seed: "s", question: "Was it?", focus: null });
    const [testimony, exhibit] = [captured(w, false, "ann"), captured(w)];
    const visit = (item: string, exhibits: readonly string[], said = testimony) =>
      wrote(w, recordVisit, {
        draw: drawn.key,
        item,
        testimony: said,
        finding: "yes",
        exhibits,
        observedAt: day("2025-04-02"),
      });
    await visit(one, [exhibit]);
    const judged = await counted(w, { draw: drawn.key });
    const every = [one, two, testimony, exhibit];
    assert.deepEqual(
      every.map((document) => resting(w, document)),
      every.map(() => [judged]),
    );
    await visit(two, [], captured(w, true, "ann"));
    assert.deepEqual(
      every.map((document) => resting(w, document)),
      every.map(() => []),
      "nobody outside is answered it already",
    );
  },

'''+s[j:]
s=r(s,'  "a frozen table of uses rests on each event, and nothing is told where how one stands can\'t be": async (s) => {','  "what is computed over a frozen table of uses rests on each event, and nothing is told where how one stands can\'t be":\n    async (s) => {')
s=r(s,'''    const doc = captured(w);
    const saying =''','''    const made = await counted(w, { table: uses.table.key });
    const doc = captured(w);
    const saying =''')
s=r(s,"[[uses.table.key], [], null]","[[made], [], null]")
s=r(s,'"a table resolved through a crosswalk rests on the crosswalk\'s document, and so does what is computed over it"','"what is computed over a table resolved through a crosswalk rests on the crosswalk\'s document"')
s=r(s,'[paid.key, sum].toSorted()','[sum]',2)
save(p,s)
# calculations
p=D+"calculations.cases.ts"; s=load(p)
s=r(s,'''    refusedWith(await act(w, acceptCalculation, { calculation: paid.id, reason: "It is so." }), "recompute_differs");
''','''    assert.deepEqual(await act(w, acceptCalculation, { calculation: paid.id, reason: "It is so." }), {
      ok: false,
      code: "recompute_differs",
      facts: [{ name: "result", code: "results", owner: ANALYSIS_PACKAGE.name }],
    });
''')
s=r(s,'''    assert.deepEqual([accepted.calculation, accepted.by], [made.id, "ann"]);''','''    assert.deepEqual([accepted.calculation, accepted.by, accepted.recompute], [made.id, "ann", null]);''')
s=r(s,"import {\n  acceptCalculation,\n  type Calculation,","import {\n  ANALYSIS_PACKAGE,\n  acceptCalculation,\n  type Calculation,")
a="  // canon:dd3db8 — Acceptance recomputes, and a recompute that differs refuses acceptance with nothing written\n"
s=r(s,a,'''  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a refusal says which text, list, input or step is wrong, and how far over its limit": async (s) => {
    const w = await world(s);
    const t = value(await table(w, CSV, COLUMNS)).written;
    const inputs = [{ name: "requests", ref: { table: t.key } }];
    const recipe = (step: Record<string, unknown>) => ({
      method: "bio-calc/1",
      inputs: [{ name: "requests", kind: "table" }],
      steps: [{ as: "n", ...step }],
      output: "n",
    });
    const [own, calc] = [ANALYSIS_PACKAGE.name, "@civicsmith/found-calc"];
    const told = async (given: readonly unknown[], over: Record<string, unknown>) => {
      const refused = await act(w, trialEvaluation, asked(given, over));
      return refused.ok ? null : [refused.code, ...((refused as { facts?: readonly unknown[] }).facts ?? [])];
    };
    const field = (code: string) => ({ name: "field", code, owner: own });
    const reason = (code: string, owner: string) => ({ name: "reason", code, owner });
    assert.deepEqual(
      [
        await told(inputs, { question: "x".repeat(2_001) }),
        await told(inputs, { terms: { ...TERMS, counts: " " } }),
        await told(inputs, { kind: "typo" }),
        await told(inputs, { period: { value: "2025-13", precision: "day", zone: ZONE } }),
        await told([{ name: "gone", ref: { table: "a".repeat(64) } }], {}),
        await told(inputs, { recipe: recipe({ op: "count", from: "elsewhere" }) }),
        await told(inputs, { recipe: recipe({ op: "sum", from: "requests", field: "office" }) }),
        await told(inputs, { kind: "estimate", recipe: recipe({ op: "count", from: "requests" }) }),
      ],
      [
        ["text_malformed", field("question"), { name: "size", value: 2_001 }, { name: "bound", value: 2_000 }],
        ["text_malformed", field("counts")],
        ["vocabulary_unknown", field("calculation_kinds")],
        ["date_malformed", field("period")],
        ["input_unknown", { name: "input", value: "gone" }],
        [
          "recipe_refused",
          reason("name_undefined", calc),
          { name: "step", value: "n" },
          { name: "step_part", value: "from" },
        ],
        [],
        ["recipe_refused", reason("draw_required", own)],
      ],
    );
  },

  "a recipe that would make more than an evaluation may is refused, and nothing is held": async (s) => {
    const w = await world(s);
    const same = `id\\r\\n${"V-000500\\r\\n".repeat(2_100)}`;
    const t = value(await table(w, same, [column("id")])).written;
    const inputs = ["a", "b"].map((name) => ({ name, ref: { table: t.key } }));
    const recipe = {
      method: "bio-calc/1",
      inputs: ["a", "b"].map((name) => ({ name, kind: "table" })),
      steps: [
        { as: "met", op: "join", left: "a", right: "b", on: { left: "id", right: "id" }, space: "vendor" },
        { as: "n", op: "count", from: "met" },
      ],
      output: "n",
    };
    const refused = await act(w, createCalculation, args(inputs, { recipe }));
    refusedWith(refused, "recipe_refused");
    const [why] = (refused as { readonly facts?: readonly { readonly code?: string }[] }).facts ?? [];
    assert.equal(why?.code, "work_over_bound");
    assert.deepEqual((await looked(w, calculationsOf, { focus: null, input: t.key, after: null, limit: 1 })).items, []);
  },

'''+a)
s=r(s,'''const figure = (value: string)''','''/** What a trial takes of a calculation's arguments. */
const asked = (inputs: readonly unknown[], over: Record<string, unknown> = {}) => {
  const { methodNote: _, evidenceOf: __, focus: ___, ...rest } = args(inputs, over);
  return rest;
};

const figure = (value: string)''')
s=r(s,"  YEAR,\n} from","  YEAR,\n  ZONE,\n} from")
save(p,s)
# workbooks
p=D+"workbooks.cases.ts"; s=load(p)
s=r(s,'    assert.deepEqual(book.lintNotChecked, ["number_as_text"]);\n','')
s=r(s,'''    const accepted = await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." });
    assert.equal(accepted.calculation, id);
''','')
a="  // canon:w44jb0 — Lint reports the usual spreadsheet defects, changes nothing and blocks nothing\n  // canon:8ghvb1"
s=r(s,a,'''  // canon:w44jb0 — Lint reports the usual spreadsheet defects, changes nothing and blocks nothing
  "a number stored as text is linted, and an identifier that a number would not keep is not": async (s) => {
    const w = await world(s);
    const texts = ["7", "-1.5", "0", "00123", "123456789012345", "1234567890123456", "Clerk"];
    const id = await added(w, spreadsheet([{ name: "Model", rows: [...texts.map((text) => [{ text }]), [{ number: "8" }]] }]));
    assert.deepEqual(
      (await looked(w, readWorkbook, { calculation: id })).lint.map((one) => [one.kind, one.cell]),
      ["A1", "A2", "A3", "A5"].map((cell) => ["number_as_text", cell]),
    );
  },

  "a workbook whose cells and findings are longer than a row may be is held and read whole": async (s) => {
    const w = await world(s);
    const rows = Array.from({ length: 40_000 }, (_, i) => [{ text: `${i + 1}` }]);
    const id = await added(w, spreadsheet([{ name: "Model", rows: [...rows, [{ text: "\\u{1F600}".repeat(9) }]] }]));
    const { lint } = await looked(w, readWorkbook, { calculation: id });
    assert.deepEqual([lint.length, lint.at(-1)?.cell], [40_000, "A40000"]);
    const noted = { kind: "number_as_text", sheet: "Model", cell: "A39999", note: "They are counts." };
    assert.equal((await wrote(w, noteLint, { calculation: id, ...noted })).notes.length, 1);
  },

'''+a)
a="  // canon:zwwx4j — A method note states purpose"
s=r(s,a,'''  // canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
  // canon:2r71bh — Nothing about a workbook is a gate
  "a workbook is worked out again as it is accepted, and accepted whatever that finds, which is kept and answered":
    async (s) => {
      const accept = async (sheets: SheetEngine | null, before: (w: World, id: string) => void = () => {}) => {
        const w = await world(s, { sheets });
        const id = await added(w);
        before(w, id);
        const { recompute } = await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." });
        const { status, accepted } = await looked(w, readCalculation, { calculation: id });
        assert.equal(accepted?.by, "ann");
        assert.deepEqual((await looked(w, readWorkbook, { calculation: id })).recomputes, [recompute]);
        return { status, ...recompute };
      };
      const differs = await accept(worker({ B1: "300", B2: "106" }));
      assert.deepEqual(
        [differs.status, differs.outcome, differs.differing],
        ["differs", "differs", [{ sheet: "Model", cell: "B2", cached: "105", computed: "106" }]],
      );
      const agrees = await accept(worker({ B1: "300", B2: "105" }));
      assert.deepEqual([agrees.status, agrees.outcome, agrees.differing], ["agrees", "agrees", []]);
      const without = await accept(null);
      assert.deepEqual([without.status, without.outcome, without.why], ["unchecked", "not_recomputed_here", { why: "no_worker", code: null }]);
      const unread = await accept(worker({}), (w) => w.fakes.captures.clear());
      assert.deepEqual([unread.outcome, unread.why], ["not_recomputed_here", { why: "file_unread", code: "capture_unknown" }]);
    },

  // canon:hh9c9q — The system recomputes a workbook's formulas with its own pinned engine, and compares each with the cached value
  "a workbook another member accepts while the engine works is accepted once, with one recompute": async (s) => {
    const working = worker({ B1: "300", B2: "105" });
    let meanwhile: (() => Promise<unknown>) | null = null;
    const w = await world(s, {
      sheets: {
        recompute: async (digest) => {
          const run = meanwhile;
          meanwhile = null;
          await run?.();
          return working.recompute(digest);
        },
      },
    });
    const id = await added(w);
    const given = { calculation: id, reason: "It is so." };
    meanwhile = () => wrote(w, acceptCalculation, given, w.ctx.ada);
    refusedWith(await act(w, acceptCalculation, given), "already_accepted");
    assert.equal((await looked(w, readCalculation, { calculation: id })).accepted?.by, "ada");
    assert.equal((await looked(w, readWorkbook, { calculation: id })).recomputes.length, 1);
  },

'''+a)
s=r(s,'''        ["2024-05-01", "d", "45414", "number", "differs", 0],
''','''        ["2024-05-01", "d", "45414", "number", "differs", 0],
        // The day a time at another offset falls on is not told, so nothing is compared with it.
        ["2024-05-01T12:00:00+02:00", "d", "45413.5", "number", "partial", 0],
''')
save(p,s)
