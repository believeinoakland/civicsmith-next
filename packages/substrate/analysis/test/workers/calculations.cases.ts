// Creating, trying, accepting, reading, listing and exporting calculations; their grades, what is withheld, and
// what the packages above read of them.
import assert from "node:assert/strict";
import { readWorkbook as readEnvelope } from "@civicsmith/found-formats";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { readFact, sayWhetherSame, stateStanding, withdrawFact } from "@civicsmith/substrate-money";
import {
  declareBenchmark,
  recordAdoption,
  recordImposition,
  recordOutside,
  withdrawBinding,
} from "@civicsmith/substrate-norm-binding";
import { declareNorm, recordKnownThrough } from "@civicsmith/substrate-norms";
import { releasePolicy } from "@civicsmith/substrate-policies";
import { chooseGoverning, datedFactsFor, markDatedFactsStale } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  ANALYSIS_PACKAGE,
  acceptCalculation,
  type Calculation,
  calculationForCase,
  calculationsOf,
  createCalculation,
  exportCalculation,
  gradeFactsOf,
  readCalculation,
  staleSince,
  suggestResolution,
  trialEvaluation,
} from "../../contract.ts";
import {
  act,
  attested,
  captured,
  column,
  day,
  entity,
  event,
  fireOnce,
  forgetFigures,
  hiddenEvent,
  issued,
  issuedOn,
  later,
  looked,
  PROJECT_A,
  page,
  payment,
  portEllery,
  refusedWith,
  table,
  targetPolicy,
  value,
  world,
  wrote,
  YEAR,
  ZONE,
} from "./support.ts";

const CSV = "office,closed\r\nClerk,yes\r\nClerk,no\r\nPorts,yes\r\nPorts,\r\n";
const COLUMNS = [column("office"), column("closed")];
const TERMS = { counts: "requests closed within the year", population: null, definition: null, measuresOn: null };

/** A calculation's arguments over the inputs given, of the kind given, each field overridable. */
const args = (inputs: readonly unknown[], over: Record<string, unknown> = {}) => ({
  question: "How many requests were closed in 2025?",
  terms: TERMS,
  period: YEAR,
  kind: "count",
  inputs,
  recipe: null,
  threshold: null,
  methodNote: null,
  evidenceOf: [],
  focus: null,
  ...over,
});

/** What a trial takes of a calculation's arguments. */
const asked = (inputs: readonly unknown[], over: Record<string, unknown> = {}) => {
  const { methodNote: _, evidenceOf: __, focus: ___, ...rest } = args(inputs, over);
  return rest;
};

const figure = (value: string) => ({ value, sign: "+", precision: "exact" });

/** A target's arguments: the share of the part's rows in the whole's, against a norm, its population and definition
 *  stated; each field overridable. */
const targetArgs = (part: string, whole: string, norm: string, over: Record<string, unknown> = {}) =>
  args(
    [
      { name: "closed", ref: { table: part } },
      { name: "all", ref: { table: whole } },
    ],
    {
      kind: "target",
      terms: { ...TERMS, population: "requests to the clerk", definition: "closed means answered" },
      recipe: {
        method: "bio-calc/1",
        inputs: [
          { name: "closed", kind: "table" },
          { name: "all", kind: "table" },
        ],
        steps: [
          { as: "n", op: "count", from: "closed" },
          { as: "d", op: "count", from: "all" },
          { as: "share", op: "ratio", numerator: "n", denominator: "d" },
        ],
        output: "share",
      },
      threshold: { norm, path: null },
      ...over,
    },
  );
const valueOf = (c: { readonly results: Calculation["results"] }) =>
  "figure" in c.results.value ? (c.results.value.figure as { value: string }).value : JSON.stringify(c.results.value);

export const Cases = casesObject({
  // canon:37329b — A calculation is evaluated when it is created, and its results are stored under the result key
  // canon:h3d8hy — Each input states the fingerprint of the bytes it was computed over
  // canon:bqt7qs — Each input carries its capture grade, capped by derivation, and the calculation's grade is its weakest input's
  // canon:akrcn1 — A read answers the stored results, with when they were computed and under which method version
  "a count over a table is evaluated at creation, keyed, graded by its weakest input, and read as stored": async (
    s,
  ) => {
    const w = await world(s);
    const t = value(await table(w, CSV, COLUMNS)).written;
    const made = await wrote(w, createCalculation, args([{ name: "requests", ref: { table: t.key } }]));
    assert.equal(valueOf(made), "4");
    assert.deepEqual(made.inputs, [{ name: "requests", ref: { table: t.key }, fingerprint: t.key }]);
    assert.deepEqual(made.grade.inputs, [
      { name: "requests", grade: { scale: "capture", letter: "C" }, why: "derivation_cap", parties: null },
    ]);
    assert.deepEqual(made.grade.grade, { scale: "capture", letter: "C" });
    assert.deepEqual(
      [made.engine, made.kind, made.status, made.accepted, made.method],
      ["recipe", "count", "unchecked", null, "bio-calc/1"],
    );
    assert.match(made.resultKey ?? "", /^[0-9a-f]{64}$/);
    assert.deepEqual(await looked(w, readCalculation, { calculation: made.id }), made);
    assert.equal(made.results.trace.length, 1);

    // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
    const cites = page(captured(w));
    const says = { measures: "Requests closed", period: YEAR, standing: { standing: "final", words: "As adopted" } };
    const cited = { name: "cited", ref: { figure: { ...figure("4"), asRead: "four" }, cites, says } };
    const over = [{ name: "requests", ref: { table: t.key } }, cited];
    const recipe = {
      method: "bio-calc/1",
      inputs: [
        { name: "requests", kind: "table" },
        { name: "cited", kind: "figure" },
      ],
      steps: [
        { as: "yes", op: "select", from: "requests", where: [{ field: "closed", test: "eq", value: "yes" }] },
        { as: "n", op: "count", from: "yes" },
        { as: "share", op: "ratio", numerator: "n", denominator: "cited" },
      ],
      output: "share",
    };
    const whole = await wrote(w, createCalculation, args(over, { kind: "ratio", recipe }));
    const reads = (ctx: typeof w.ctx.ann) => looked(w, readCalculation, { calculation: whole.id }, ctx);
    const assistant = w.ctx.assistant;
    assert.deepEqual(await reads(assistant), whole);
    w.fakes.kept.set(w.fakes.captures.get(t.capture ?? "")?.document ?? "", () => true);
    w.fakes.kept.set(cites.document, () => true);
    const told = await reads(assistant);
    assert.deepEqual(
      [valueOf(told), told.membersOnly, told.recipe, told.results.trace],
      [valueOf(whole), true, null, []],
    );
    assert.notEqual(whole.results.figures?.[1]?.span, null);
    for (const [at, one] of (told.results.figures ?? []).entries()) {
      const count = whole.results.figures?.[at]?.count;
      assert.deepEqual([one.count, one.unplaced, one.span, one.listed], [count, count, null, []]);
    }
    assert.deepEqual(told.inputs[1]?.ref, { ...cited.ref, figure: figure("4"), says: null });
    // By a digest a guess at what is kept could be confirmed.
    assert.deepEqual([told.resultKey, ...told.inputs.map(({ fingerprint }) => fingerprint)], [null, null, null]);
    const trial = asked([{ name: "requests", ref: { table: t.key } }]);
    refusedWith(await act(w, trialEvaluation, trial, assistant), "not_a_session");
    refusedWith(await act(w, suggestResolution, { inputs: trial.inputs }, assistant), "not_a_session");
    refusedWith(await act(w, exportCalculation, { calculation: whole.id }, assistant), "not_a_session");
    assert.deepEqual(await reads(w.ctx.ann), whole);
  },

  // canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
  "a column's figures held in canonical form under its stated locale are summed exactly, never read as two-way": async (
    s,
  ) => {
    const w = await world(s);
    const csv = 'name,amount\r\nAcme,"12,345"\r\nBolt,"1.234,5"\r\nCove,"0,5"\r\n';
    const declared = async (locale: string) =>
      value(await table(w, csv, [column("name"), column("amount", "number", { locale })])).written;
    const total = (key: string) =>
      wrote(
        w,
        createCalculation,
        args([{ name: "t", ref: { table: key } }], {
          kind: "total",
          recipe: {
            method: "bio-calc/1",
            inputs: [{ name: "t", kind: "table" }],
            steps: [{ as: "sum", op: "sum", from: "t", field: "amount" }],
            output: "sum",
          },
        }),
      );
    assert.equal(valueOf(await total((await declared("decimal_comma")).key)), "1247.345");
    const csv2 = 'name,amount\r\nAcme,12.345\r\nBolt,"1,000.5"\r\n';
    const plain = value(
      await table(w, csv2, [column("name"), column("amount", "number", { locale: "decimal_point" })]),
    ).written;
    assert.equal(valueOf(await total(plain.key)), "1012.845");
  },

  // canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
  "a total of a table is refused over rows of different periods, whatever its column of periods is named": async (
    s,
  ) => {
    const w = await world(s);
    const columns = [column("paid", "date", { role: "period" }), column("amount", "number")];
    const total = async (csv: string) => {
      const { key } = value(await table(w, csv, columns)).written;
      return await act(w, createCalculation, args([{ name: "t", ref: { table: key } }], { kind: "total" }));
    };
    const mixed = await total("paid,amount\r\n2025-01-02,1\r\n2025-02-02,2\r\n");
    refusedWith(mixed, "recipe_refused");
    const [why] = (mixed as { readonly facts?: readonly { readonly code?: string }[] }).facts ?? [];
    assert.equal(why?.code, "sum_mixed_period");
    const made = value(await total("paid,amount\r\n2025-01-02,1\r\n2025-01-02,2\r\n")).written;
    assert.deepEqual([valueOf(made), made.method], ["3", "bio-calc/2"]);
    // A recipe given in the older version, which can't tell them, is held to them too.
    const { key } = value(await table(w, "paid,amount\r\n2025-01-02,1\r\n2025-02-02,2\r\n", columns)).written;
    const given = { ...made.recipe, method: "bio-calc/1" };
    refusedWith(
      await act(w, createCalculation, args([{ name: "t", ref: { table: key } }], { kind: "total", recipe: given })),
      "recipe_refused",
    );
  },

  // canon:93c765 — A trial evaluation answers what creation would store, and writes nothing
  "a trial answers what creation would store and writes nothing": async (s) => {
    const w = await world(s);
    const t = value(await table(w, CSV, COLUMNS)).written;
    const asked = args([{ name: "requests", ref: { table: t.key } }]);
    const { methodNote: _n, evidenceOf: _e, focus: _f, ...trialArgs } = asked;
    const trial = await looked(w, trialEvaluation, trialArgs);
    const page1 = await looked(w, calculationsOf, { focus: null, input: t.key, after: null, limit: 10 });
    assert.deepEqual(page1.items, []);
    const made = await wrote(w, createCalculation, asked);
    const { results, grade } = made;
    assert.deepEqual(trial, { results, target: null, figuresRemoved: [], grade, passagesUndetermined: [] });
  },

  // canon:resv46 — A share and a ratio always carry their denominator, and a denominator of zero is undetermined
  // canon:xx49fh — Checking a claim: terms and period first, a table, a recipe, a result with its denominator, then acceptance
  "a built-in share, ratio and difference compose their recipe, and a share carries its denominator": async (s) => {
    const w = await world(s);
    const whole = value(await table(w, CSV, COLUMNS)).written;
    const part = value(await table(w, "office,closed\r\nClerk,yes\r\n", COLUMNS)).written;
    const inputs = [
      { name: "closed", ref: { table: part.key } },
      { name: "all", ref: { table: whole.key } },
    ];
    const share = await wrote(w, createCalculation, args(inputs, { kind: "share" }));
    assert.deepEqual(share.results.denominator, figure("4"));
    assert.equal(valueOf(share), "0.250000000000");
    const ratio = await wrote(w, createCalculation, args(inputs, { kind: "ratio" }));
    assert.equal(valueOf(ratio), "0.250000000000");
    const difference = await wrote(w, createCalculation, args(inputs, { kind: "difference" }));
    assert.deepEqual(difference.results.value, { figure: { value: "3", sign: "-", precision: "exact" } });
    const none = await wrote(
      w,
      createCalculation,
      args(
        [
          { name: "closed", ref: { figure: figure("1"), cites: page(captured(w)) } },
          { name: "all", ref: { figure: figure("0"), cites: page(captured(w)) } },
        ],
        { kind: "ratio" },
      ),
    );
    assert.deepEqual(none.results.value, { undetermined: { undetermined: true, why: "division_by_zero" } });
  },

  // canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
  // canon:1mzf2x — A total across funds that includes interfund transfers is answered with a flag saying so
  "a total over money facts counts a withdrawn fact apart, never as zero": async (s) => {
    const w = await world(s);
    const town = await entity(w, "body", "Town of Ellery");
    const vendor = await entity(w, "institution", "Acme Paving");
    const one = await payment(w, town, vendor, "$1,000.00");
    const two = await payment(w, town, vendor, "$250.50");
    await wrote(w, withdrawFact, { fact: two, reason: "a duplicate" });
    const made = await wrote(
      w,
      createCalculation,
      args([{ name: "paid", ref: { moneyFacts: [one, two] } }], { kind: "total" }),
    );
    assert.equal(valueOf(made), "1000.00");
    assert.deepEqual(made.results.apart, { undetermined: 0, outOfView: 0, withdrawn: 1 });
    assert.equal(made.results.transfersBetweenFunds, false);
  },

  // canon:1mzf2x — A total across funds that includes interfund transfers is answered with a flag saying so
  // canon:s0qr67 — Values that could not be counted are counted apart and stated, never counted as zero
  "a total over another total says what that one says of its transfers and withdrawn facts": async (s) => {
    const w = await world(s);
    const town = await entity(w, "body", "Town of Ellery");
    const side = async (label: string) => ({
      stated: true,
      entity: town,
      fund: await entity(w, "fund", label),
      account: null,
      asWritten: null,
      identifier: null,
    });
    const moved = await payment(w, town, town, "$1,000.00", false, {
      kind: "transfer",
      payer: await side("Sewer Fund"),
      payee: await side("Street Fund"),
    });
    const vendor = await entity(w, "institution", "Acme Paving");
    const gone = await payment(w, town, vendor, "$250.50");
    await wrote(w, withdrawFact, { fact: gone, reason: "a duplicate" });
    const difference = (ref: unknown) => {
      const goal = { name: "goal", ref: { figure: { ...figure("900"), currency: "USD" }, cites: page(captured(w)) } };
      return wrote(w, createCalculation, args([{ name: "paid", ref }, goal], { kind: "difference" }));
    };
    const total = await wrote(
      w,
      createCalculation,
      args([{ name: "paid", ref: { moneyFacts: [moved, gone] } }], { kind: "total" }),
    );
    const over = await difference({ calculation: total.id });
    const twice = await difference({ calculation: over.id });
    for (const { results } of [total, over, twice])
      assert.deepEqual([results.transfersBetweenFunds, results.apart.withdrawn], [true, 1]);
  },

  // canon:qqjv86 — A money fact's grade has two parts: the reading and the parties
  // canon:49gm19 — A calculation adds no new scale, and its grade is on the capture axis
  "a total says how surely its money's parties are who they are said to be, beside its grade and never in it": async (
    s,
  ) => {
    const w = await world(s);
    const town = await entity(w, "body", "Town of Ellery");
    const vendor = await entity(w, "institution", "Acme Paving");
    const fact = await payment(w, town, vendor);
    const parties = (await looked(w, readFact, { fact })).fact.grade.parties?.weaker;
    assert.notEqual(parties, undefined);
    const total = (ref: unknown, over: Record<string, unknown> = {}) =>
      wrote(w, createCalculation, args([{ name: "paid", ref }], { kind: "total", ...over }));
    const made = await total({ moneyFacts: [fact] });
    assert.deepEqual(made.grade.parties, parties);
    assert.deepEqual(
      made.grade.inputs.map((one) => one.parties),
      [parties],
    );
    assert.equal(made.grade.grade.scale, "capture");
    // Carried by what is computed from it, and told of by nothing that names no party.
    const goal = { name: "goal", ref: { figure: { ...figure("900"), currency: "USD" }, cites: page(captured(w)) } };
    const over = await wrote(
      w,
      createCalculation,
      args([{ name: "paid", ref: { calculation: made.id } }, goal], { kind: "difference" }),
    );
    // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
    const { source } = (await looked(w, readFact, { fact })).fact;
    w.fakes.kept.set("passage" in source ? source.passage.document : "", () => true);
    const digests = async (calculation: string) => {
      const told = await looked(w, readCalculation, { calculation }, w.ctx.assistant);
      return [told.resultKey, ...told.inputs.map(({ fingerprint }) => fingerprint), told.recipe !== null];
    };
    assert.deepEqual(await digests(made.id), [null, null, true]);
    assert.deepEqual(await digests(over.id), [null, null, over.inputs[1]?.fingerprint, true]);
    // How surely the text names its parties is told of what is computed from it no more than of the fact.
    for (const { id } of [made, over]) {
      const { grade } = await looked(w, readCalculation, { calculation: id }, w.ctx.assistant);
      assert.deepEqual([grade.parties?.letter, grade.inputs[0]?.parties?.letter], [null, null]);
    }
    // It rests on the same words whoever asks, so it hasn't moved for a call that they are kept from.
    assert.equal(value(calculationForCase(w.analysis, w.ctx.assistant, made.id)).calculation.status, made.status);
    w.fakes.kept.clear();
    assert.deepEqual(over.grade.parties, parties);
    assert.deepEqual(
      over.grade.inputs.map((one) => one.parties),
      [parties, null],
    );
    assert.deepEqual(value(gradeFactsOf(w.analysis, w.ctx.ann, over.id)).grade, over.grade);
  },

  // canon:0fw818 — The grammar is closed, and any other step is refused by name
  // canon:fynbp4 — A recipe is data only: no code is evaluated and there is no general expression language
  // canon:cmyks7 — Operands of different currencies, or of different units where the step needs one, are refused, naming both
  // canon:3m3nmn — A measure of what an office does shows what it counted and out of how many
  // canon:k1agqy — Every measure over uses of powers states its denominator, its population and its derivation
  // canon:fvwqew — A ranking names its quantity or formula, scope and period, cites its inputs and states what it could not count
  // canon:ygbqxy — No input and no threshold of a calculation may name a hypothesis
  "creating a calculation refuses each malformed part, an unseen input, a recipe outside the grammar, and a hypothesis":
    async (s) => {
      const w = await world(s);
      const t = value(await table(w, CSV, COLUMNS)).written;
      const input = [{ name: "requests", ref: { table: t.key } }];
      const recipe = (steps: readonly unknown[], output: string) => ({
        method: "bio-calc/1",
        inputs: [{ name: "requests", kind: "table" }],
        steps,
        output,
      });
      const make = (over: Record<string, unknown>, ctx = w.ctx.ann) =>
        act(w, createCalculation, args(input, over), ctx);
      refusedWith(await act(w, createCalculation, args([])), "arguments_malformed");
      refusedWith(await make({ question: " " }), "text_malformed");
      refusedWith(await make({}, w.ctx.sessionless), "not_a_member");
      refusedWith(await make({ kind: "score" }), "vocabulary_unknown");
      refusedWith(
        await make({ period: { value: "2025-13-40", precision: "day", zone: "America/Halifax" } }),
        "date_malformed",
      );
      refusedWith(
        await act(w, createCalculation, args([{ name: "x", ref: { table: "0".repeat(64) } }])),
        "input_unknown",
      );
      const hidden = captured(w, true);
      refusedWith(
        await act(
          w,
          createCalculation,
          args([{ name: "x", ref: { figure: figure("3"), cites: page(hidden) } }], { kind: "total", recipe: null }),
          w.ctx.bo,
        ),
        "passage_unknown",
      );
      refusedWith(
        await make({ recipe: recipe([{ as: "m", op: "multiply", from: "requests" }], "m") }),
        "recipe_refused",
      );
      refusedWith(await make({ kind: "span" }), "recipe_refused");
      refusedWith(
        await act(
          w,
          createCalculation,
          args(
            [
              { name: "a", ref: { figure: { ...figure("3"), currency: "USD" }, cites: page(captured(w)) } },
              { name: "b", ref: { figure: { ...figure("4"), currency: "CAD" }, cites: page(captured(w)) } },
            ],
            { kind: "difference" },
          ),
        ),
        "recipe_refused",
      );
      refusedWith(await make({ threshold: { norm: "STD-2026-9999", path: null } }), "threshold_refused");
      const share = recipe(
        [
          { as: "yes", op: "select", from: "requests", where: [{ field: "closed", test: "eq", value: "yes" }] },
          { as: "share", op: "share", part: "yes", whole: "requests" },
        ],
        "share",
      );
      refusedWith(await make({ kind: "outcome_share", recipe: share }), "population_missing");
      refusedWith(await make({ kind: "ranking", recipe: share }), "ranking_refused");
      refusedWith(
        await make({ evidenceOf: [{ obligation: "DUT-2026-0001", occurrence: "OCC-nothing" }] }),
        "evidence_refused",
      );
      refusedWith(await make({ focus: PROJECT_A }, w.ctx.bo), "focus_refused");
      w.fakes.hypotheses.add("HYP-2026-0001");
      refusedWith(
        await act(w, createCalculation, args([{ name: "h", ref: { calculation: "HYP-2026-0001" } }])),
        "hypothesis_cited",
      );
      const untested = await world(s, { hypothesisTest: false });
      refusedWith(await act(untested, createCalculation, args(input)), "hypotheses_unreadable");
      const measured = await wrote(
        w,
        createCalculation,
        args(input, {
          kind: "outcome_share",
          recipe: share,
          terms: { ...TERMS, population: "requests to the clerk", definition: "closed means answered" },
        }),
      );
      // The row whose cell is empty may be closed or not, so the share is undetermined and the row counted apart.
      assert.deepEqual(measured.results.value, { undetermined: { undetermined: true, why: "total_undetermined" } });
      const traced = measured.results.trace.reduce((sum, one) => sum + (one.setAside as readonly unknown[]).length, 0);
      assert.deepEqual([measured.results.apart.undetermined > 0, measured.results.apart.undetermined], [true, traced]);
    },

  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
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
        ["recipe_refused", reason("draw_required", own)],
      ],
    );
  },

  "a recipe that would make more than an evaluation may is refused, and nothing is held": async (s) => {
    const w = await world(s);
    const same = `id\r\n${"V-000500\r\n".repeat(2_100)}`;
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

  // canon:dd3db8 — Acceptance recomputes, and a recompute that differs refuses acceptance with nothing written
  // canon:jcjy2y — Results are recomputed at acceptance, at publication and in the checker, never on a read
  "acceptance recomputes and is recorded where it agrees, and is refused with nothing written where it differs": async (
    s,
  ) => {
    const w = await world(s);
    const t = value(await table(w, CSV, COLUMNS)).written;
    const made = await wrote(w, createCalculation, args([{ name: "requests", ref: { table: t.key } }]));
    const accepted = await wrote(w, acceptCalculation, { calculation: made.id, reason: "It is so." });
    assert.deepEqual([accepted.calculation, accepted.by, accepted.recompute], [made.id, "ann", null]);
    const read = await looked(w, readCalculation, { calculation: made.id });
    assert.deepEqual([read.status, read.accepted?.by], ["agrees", "ann"]);
    refusedWith(await act(w, acceptCalculation, { calculation: made.id, reason: "It is so." }), "already_accepted");
    const town = await entity(w, "body", "Town of Ellery");
    const vendor = await entity(w, "institution", "Acme Paving");
    const fact = await payment(w, town, vendor);
    const paid = await wrote(
      w,
      createCalculation,
      args([{ name: "paid", ref: { moneyFacts: [fact] } }], { kind: "total" }),
    );
    await wrote(w, withdrawFact, { fact, reason: "a duplicate" });
    assert.deepEqual(await act(w, acceptCalculation, { calculation: paid.id, reason: "It is so." }), {
      ok: false,
      code: "recompute_differs",
      facts: [{ name: "result", code: "result_key", owner: ANALYSIS_PACKAGE.name }],
    });
    assert.equal((await looked(w, readCalculation, { calculation: paid.id })).accepted, null);
    refusedWith(
      await act(w, acceptCalculation, { calculation: paid.id, reason: "It is so." }, w.ctx.sessionless),
      "not_a_member",
    );
    refusedWith(
      await act(w, acceptCalculation, { calculation: "CALC-2026-9999", reason: "It is so." }),
      "calculation_unknown",
    );
  },

  // canon:dd3db8 — Acceptance recomputes, and a recompute that differs refuses acceptance with nothing written
  "a table answered of as many rows that no longer reads alike, its body's fiscal year changed since, is not accepted":
    async (s) => {
      const w = await world(s);
      const columns = [column("paid", "date", { role: "period" }), column("amount", "number")];
      const { key } = value(await table(w, "paid,amount\r\n2025-05-02,1\r\n", columns)).written;
      const over = { unit: "fiscal_year", body: "*" };
      const step = { as: "r", op: "group", from: "t", by: [], over, measure: { op: "sum", field: "amount" } };
      const recipe = { method: "bio-calc/2", inputs: [{ name: "t", kind: "table" }], steps: [step], output: "r" };
      const terms = { ...TERMS, figures: { resolution: { by: "asked", over }, combining: "sum" } };
      const made = () => wrote(w, createCalculation, args([{ name: "t", ref: { table: key } }], { recipe, terms }));
      const [same, changed] = [await made(), await made()];
      await wrote(w, acceptCalculation, { calculation: same.id, reason: "It is so." });
      const profile = portEllery() as ReturnType<typeof portEllery> & {
        fiscal_year: { body: string; start: string }[];
      };
      for (const one of profile.fiscal_year) if (one.body === "*") one.start = "05-01";
      w.reprofile(profile);
      assert.deepEqual(await act(w, acceptCalculation, { calculation: changed.id, reason: "It is so." }), {
        ok: false,
        code: "recompute_differs",
        facts: [{ name: "result", code: "results", owner: ANALYSIS_PACKAGE.name }],
      });
    },

  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  // canon:j5jjrt — Calculations, tables, frozen sets, draws and workbooks are records of the team, with the project they were made in as focus
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a calculation with any input a caller may not see is answered to them exactly as an absent one": async (s) => {
    const w = await world(s);
    const open = value(await table(w, CSV, COLUMNS)).written;
    const hiddenDoc = captured(w, true);
    const made = await wrote(
      w,
      createCalculation,
      args(
        [
          { name: "requests", ref: { table: open.key } },
          { name: "goal", ref: { figure: figure("3"), cites: page(hiddenDoc) } },
        ],
        {
          focus: PROJECT_A,
          recipe: {
            method: "bio-calc/1",
            inputs: [{ name: "requests", kind: "table" }],
            steps: [{ as: "n", op: "count", from: "requests" }],
            output: "n",
          },
        },
      ),
    );
    refusedWith(await act(w, readCalculation, { calculation: made.id }, w.ctx.bo), "calculation_unknown");
    refusedWith(gradeFactsOf(w.analysis, w.ctx.bo, made.id), "calculation_unknown");
    // The record's gate answers a calculation as a row only to a call that may see it whole.
    assert.equal(value(heldAndVisible(w.intake.hold, w.ctx.ann, made.id as never)).held, "row");
    refusedWith(heldAndVisible(w.intake.hold, w.ctx.bo, made.id as never), "id_unknown");
    refusedWith(gradeFactsOf(w.analysis, w.ctx.ann, "CALC-2026-9999"), "calculation_unknown");
    const { grade, accepted, status } = value(gradeFactsOf(w.analysis, w.ctx.ann, made.id));
    assert.deepEqual([grade, accepted, status], [made.grade, false, "unchecked"]);
    const shared = await wrote(
      w,
      createCalculation,
      args([{ name: "requests", ref: { table: open.key } }], { focus: PROJECT_A }),
    );
    // Made in a project Bo may learn of but does not see in full, it is answered to him without its project.
    w.fakes.discoverable.add(PROJECT_A);
    assert.equal((await looked(w, readCalculation, { calculation: shared.id }, w.ctx.bo)).focus, null);
    assert.equal(shared.focus, PROJECT_A);
    // Listed by the project's id, a caller who has not joined it is answered as for an id that names nothing.
    const byFocus = (focus: string, ctx = w.ctx.bo) =>
      looked(w, calculationsOf, { focus, input: null, after: null, limit: 10 }, ctx);
    assert.deepEqual(await byFocus(PROJECT_A), await byFocus("PRJ-2026-0999"));
    assert.deepEqual(await byFocus(PROJECT_A), { items: [], next: null, removed: [] });
    assert.deepEqual(
      (await byFocus(PROJECT_A, w.ctx.ann)).items.map((one) => one.id),
      [made.id, shared.id],
    );
  },

  "calculations are listed by focus or by input, a page at a time, in the order made": async (s) => {
    const w = await world(s);
    const t = value(await table(w, CSV, COLUMNS)).written;
    const ids: string[] = [];
    for (let i = 0; i < 3; i++)
      ids.push(
        (await wrote(w, createCalculation, args([{ name: `r${i}`, ref: { table: t.key } }], { focus: PROJECT_A }))).id,
      );
    const first = await looked(w, calculationsOf, { focus: null, input: t.key, after: null, limit: 2 });
    assert.deepEqual(
      first.items.map((one) => one.id),
      ids.slice(0, 2),
    );
    const rest = await looked(w, calculationsOf, { focus: PROJECT_A, input: null, after: first.next, limit: 2 });
    assert.deepEqual([rest.items.map((one) => one.id), rest.next], [ids.slice(2), null]);
    refusedWith(
      await act(w, calculationsOf, { focus: PROJECT_A, input: t.key, after: null, limit: 2 }),
      "arguments_malformed",
    );
    refusedWith(
      await act(w, calculationsOf, { focus: PROJECT_A, input: null, after: "z", limit: 2 }),
      "position_malformed",
    );
  },

  // canon:4994gh — A recipe calculation can be exported as a spreadsheet that opens anywhere and recomputes to the stored results
  "a recipe calculation exports as a spreadsheet of its inputs and steps, each step the formula that recomputes it":
    async (s) => {
      const w = await world(s);
      const t = value(await table(w, CSV, COLUMNS)).written;
      const made = await wrote(
        w,
        createCalculation,
        args(
          [
            { name: "requests", ref: { table: t.key } },
            { name: "goal", ref: { figure: figure("3"), cites: page(captured(w)) } },
          ],
          {
            kind: "ratio",
            recipe: {
              method: "bio-calc/1",
              inputs: [
                { name: "requests", kind: "table" },
                { name: "goal", kind: "figure" },
              ],
              steps: [
                {
                  as: "ports",
                  op: "select",
                  from: "requests",
                  where: [{ field: "office", test: "eq", value: "Ports" }],
                },
                { as: "n", op: "count", from: "requests" },
                { as: "p", op: "count", from: "ports" },
                { as: "gap", op: "difference", a: "n", b: "goal" },
                { as: "rate", op: "ratio", numerator: "p", denominator: "n" },
                { as: "against", op: "compare", a: "n", b: "goal" },
              ],
              output: "rate",
            },
          },
        ),
      );
      const file = await looked(w, exportCalculation, { calculation: made.id });
      assert.equal(file.name, `${made.id}.xlsx`);
      const read = await readEnvelope(Uint8Array.from(atob(file.file), (ch) => ch.charCodeAt(0)));
      if (!read.ok) assert.fail(`the export was not read: ${read.code}`);
      const steps = read.formulas
        .filter((one) => one.sheet === "steps")
        .map((one) => [one.cell, one.formula, one.cached]);
      assert.deepEqual(steps, [
        ["B2", "ROWS('requests'!A2:A5)", "4"],
        ["B3", "SUMPRODUCT(--EXACT('requests'!A2:A5,\"Ports\"))", "2"],
        ["B4", "B2-'figures'!B1", "1"],
        ["B5", "ROUND((B3)/(B2),12)", "0.500000000000"],
        ["B6", 'IF(B2<\'figures\'!B1,"lower",IF(B2=\'figures\'!B1,"equal","higher"))', "higher"],
      ]);
      refusedWith(await act(w, exportCalculation, { calculation: "CALC-2026-9999" }), "calculation_unknown");
      const town = await entity(w, "body", "Town of Ellery");
      const vendor = await entity(w, "institution", "Acme Paving");
      const fact = await payment(w, town, vendor);
      const paid = await wrote(
        w,
        createCalculation,
        args([{ name: "paid", ref: { moneyFacts: [fact] } }], { kind: "total" }),
      );
      await wrote(w, withdrawFact, { fact, reason: "a duplicate" });
      refusedWith(await act(w, exportCalculation, { calculation: paid.id }), "export_refused");
    },

  // canon:4994gh — A recipe calculation can be exported as a spreadsheet that opens anywhere and recomputes to the stored results
  "an exported table's figures are numbers, tested as the evaluator tests them, on sheets whose names never collide":
    async (s) => {
      const w = await world(s);
      const pay = value(
        await table(w, 'unit,paid,amount\r\nPorts,2025-01-02,"$1,000.50"\r\nports,2025-03-04,50\r\n', [
          column("unit"),
          column("paid", "date"),
          column("amount", "number", { unit: "USD" }),
        ]),
      ).written.key;
      const names = ["steps", "Steps", "x".repeat(40), `${"x".repeat(40)}y`];
      const [named] = names;
      const chosen = (as: string, field: string, test: string, value: unknown) => [
        { as, op: "select", from: named, where: [{ field, test, value }] },
        { as: `${as}_sum`, op: "sum", from: as, field: "amount" },
      ];
      const made = await wrote(
        w,
        createCalculation,
        args(
          names.map((name) => ({ name, ref: { table: pay } })),
          {
            recipe: {
              method: "bio-calc/1",
              inputs: names.map((name) => ({ name, kind: "table" })),
              steps: [
                { as: "all", op: "sum", from: named, field: "amount" },
                ...chosen("exact", "unit", "eq", "Ports"),
                ...chosen("late", "paid", "ge", "2025-02-01"),
                ...chosen("small", "amount", "lt", 100),
                ...chosen("either", "unit", "in", ["Ports"]),
              ],
              output: "all",
            },
          },
        ),
      );
      const { file } = await looked(w, exportCalculation, { calculation: made.id });
      const bytes = Uint8Array.from(atob(file), (ch) => ch.charCodeAt(0));
      const read = await readEnvelope(bytes);
      if (!read.ok) assert.fail(`the export was not read: ${read.code}`);
      assert.deepEqual(
        read.sheets.map((one) => one.name),
        ["steps_2", "Steps_3", "x".repeat(31), `${"x".repeat(29)}_2`, "chosen", "steps"],
      );
      assert.deepEqual(
        read.formulas.map((one) => [one.formula, one.cached]),
        [
          ["SUM('steps_2'!C2:C3)", "1050.50"],
          ["SUMPRODUCT(--EXACT('steps_2'!A2:A3,\"Ports\"),'steps_2'!C2:C3)", "1000.50"],
          ["SUMPRODUCT(--('steps_2'!B2:B3>=\"2025-02-01\"),'steps_2'!C2:C3)", "50"],
          ["SUMPRODUCT(--('steps_2'!C2:C3<100),'steps_2'!C2:C3)", "50"],
        ],
      );
      // The parts are stored as they are, so the cells a sum reads are seen to be numbers and not text.
      const parts = new TextDecoder("latin1").decode(bytes);
      assert.match(parts, /<c r="C2"[^>]*><v>1000\.50<\/v>/);
      assert.match(parts, /<c r="C3"[^>]*><v>50<\/v>/);
    },

  // canon:4994gh — A recipe calculation can be exported as a spreadsheet that opens anywhere and recomputes to the stored results
  "a rounding whose tie a spreadsheet takes the other way is exported as its stored value": async (s) => {
    const w = await world(s);
    const cites = page(captured(w));
    const names = ["low", "high", "one", "many"];
    const inputs = ["2.5", "3.5", "1", "8192"].map((one, i) => ({
      name: names[i],
      ref: { figure: figure(one), cites },
    }));
    const recipe = {
      method: "bio-calc/1",
      inputs: names.map((name) => ({ name, kind: "figure" })),
      steps: [
        { as: "to_even", op: "round", of: "low", places: 0, mode: "half_even" },
        { as: "to_even_up", op: "round", of: "high", places: 0, mode: "half_even" },
        { as: "up", op: "round", of: "low", places: 0, mode: "half_up" },
        { as: "part", op: "ratio", numerator: "one", denominator: "many" },
      ],
      output: "part",
    };
    const made = await wrote(w, createCalculation, args(inputs, { kind: "ratio", recipe }));
    const { file } = await looked(w, exportCalculation, { calculation: made.id });
    const read = await readEnvelope(Uint8Array.from(atob(file), (ch) => ch.charCodeAt(0)));
    if (!read.ok) assert.fail(`the export was not read: ${read.code}`);
    assert.deepEqual(
      read.formulas.map((one) => [one.cell, one.formula, one.cached]),
      [
        ["B2", "ROUND('figures'!B2,0)", "4"],
        ["B3", "ROUND('figures'!B1,0)", "3"],
      ],
    );
    assert.deepEqual(
      read.constants.filter((one) => one.sheet === "steps" && !one.cell.startsWith("A")).map((one) => one.value),
      ["2", "0.000122070312"],
    );
  },

  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "a calculation measured against a released policy is absent to a caller who may not read the policy's text": async (
    s,
  ) => {
    const w = await world(s);
    const policy = await targetPolicy(w, await entity(w), "at_least", undefined, false, true);
    await wrote(w, releasePolicy, { policy: policy.id, reason: "It may be public." }, w.ctx.ada);
    const [part, whole] = [
      value(await table(w, "office\r\nPorts\r\n", [column("office")])).written.key,
      value(await table(w, CSV, COLUMNS)).written.key,
    ];
    const made = await wrote(w, createCalculation, targetArgs(part, whole, policy.id));
    assert.equal((await looked(w, readCalculation, { calculation: made.id })).id, made.id);
    refusedWith(await act(w, readCalculation, { calculation: made.id }, w.ctx.bo), "calculation_unknown");
    refusedWith(gradeFactsOf(w.analysis, w.ctx.bo, made.id), "calculation_unknown");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  "a target's reading is absent to who may not see the adoption by which it binds, or what dates that": async (s) => {
    const w = await world(s);
    const harbour = await entity(w, "body", "Harbour Board");
    const [part, whole] = [
      value(await table(w, "office\r\nPorts\r\n", [column("office")])).written.key,
      value(await table(w, CSV, COLUMNS)).written.key,
    ];
    const order = await targetPolicy(w, harbour, "at_least", figure("0.4"), false, true);
    const text = order.held.state === "text" ? order.held.text[0] : undefined;
    const voted = await event(w, "vote", "2020-02-01");
    const minutes = await attested(w, voted.id, "2020-03-01");
    const dated = await attested(w, voted.id, "2020-04-01", true);
    const govern = { event: voted.id, attestation: dated.attestation, reason: "The order says so." };
    await wrote(w, chooseGoverning, govern);
    const from = { date: "2020-06-01" };
    for (const adopting of [
      { body: null, act: { norm: order.id }, cites: text, from },
      { body: harbour, act: { event: voted.id }, cites: page(minutes.document), from: { event: voted.id } },
    ]) {
      const pledge = await targetPolicy(w, harbour, "at_least", figure("0.4"), true);
      const asked = targetArgs(part, whole, pledge.id);
      const before = await wrote(w, createCalculation, asked);
      assert.equal(
        (await looked(w, readCalculation, { calculation: before.id }, w.ctx.bo)).target?.reading.binds,
        "undetermined",
      );
      const reason = "The board took it up.";
      const adopted = await wrote(w, recordAdoption, {
        takes: { whole: true },
        norm: pledge.id,
        detail: null,
        reason,
        ...adopting,
      });
      const made = await wrote(w, createCalculation, asked);
      assert.deepEqual(made.target?.reading, { binds: true, met: "not_met" });
      refusedWith(await act(w, readCalculation, { calculation: made.id }, w.ctx.bo), "calculation_unknown");
      await wrote(w, withdrawBinding, { fact: adopted.id, reason: "It was read wrongly." });
      assert.deepEqual((await looked(w, readCalculation, { calculation: made.id })).target, made.target);
    }
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  "a target's reading is absent to who may not see that the norm or its imposing law was in force, or the page an adoption cites":
    async (s) => {
      const w = await world(s);
      const harbour = await entity(w, "body", "Harbour Board");
      const [part, whole] = [
        value(await table(w, "office\r\nPorts\r\n", [column("office")])).written.key,
        value(await table(w, CSV, COLUMNS)).written.key,
      ];
      const pledge = (owner: boolean, start?: unknown) =>
        targetPolicy(w, harbour, "at_least", figure("0.4"), owner, false, start);
      const start = { stated: true, event: (await hiddenEvent(w, "enactment", "2020-02-01")).id };
      const dated = await pledge(false, start);
      const adopted = await pledge(true);
      const voted = await event(w, "vote", "2020-02-01");
      const minutes = await attested(w, voted.id, "2020-02-01", true);
      const reason = "The board is held to it.";
      await wrote(w, recordAdoption, {
        takes: { whole: true },
        norm: adopted.id,
        body: harbour,
        act: { event: voted.id },
        cites: page(minutes.document),
        from: { date: "2020-06-01" },
        detail: null,
        reason,
      });
      const imposed = await pledge(true);
      const text = page(captured(w));
      const law = await wrote(w, declareNorm, {
        citation: "P.E.B.L. § 14",
        kind: "ordinance",
        issuer: { name: "Port Ellery Selectboard" },
        held: { state: "text", text: [text] },
        copy: { declared: "official", saysOfItself: [], currentThrough: null },
        period: { start, end: { stated: true, date: day("2030-12-31"), cites: text } },
        basis: null,
        supersedes: null,
        reason,
        inquiry: null,
        restrictedTo: null,
        detail: null,
      });
      const by = { norm: law.id, path: null };
      await wrote(w, recordImposition, {
        takes: { whole: true },
        norm: imposed.id,
        body: harbour,
        by,
        cites: text,
        reason,
      });
      for (const { id } of [dated, adopted, imposed]) {
        const made = await wrote(w, createCalculation, targetArgs(part, whole, id));
        assert.deepEqual(made.target?.reading, { binds: true, met: "not_met" });
        assert.equal((await looked(w, readCalculation, { calculation: made.id })).id, made.id);
        refusedWith(await act(w, readCalculation, { calculation: made.id }, w.ctx.bo), "calculation_unknown");
        refusedWith(calculationForCase(w.analysis, w.ctx.bo, made.id), "calculation_unknown");
      }
      // Of a city's pledge, the paper that shows the board to be part of the city, and the one by which it is outside.
      const city = await entity(w, "body", "Port Ellery");
      const its = { issuer: { entity: city } };
      const cityPledge = await targetPolicy(w, harbour, "at_least", figure("0.4"), true, false, undefined, its);
      const asked = targetArgs(part, whole, cityPledge.id);
      const [list, charter] = [captured(w, true), captured(w, true)];
      w.fakes.parts.push({ line: "REL-2026-0001", from: harbour, of: city, document: list });
      const reads = async (reading: object) => {
        const made = await wrote(w, createCalculation, asked);
        assert.deepEqual(made.target?.reading, reading);
        refusedWith(await act(w, readCalculation, { calculation: made.id }, w.ctx.bo), "calculation_unknown");
      };
      await reads({ binds: true, met: "not_met" });
      await wrote(w, recordOutside, {
        ...{ of: { allOf: city, kinds: null }, body: harbour, cites: page(charter), from: null, to: null, reason },
      });
      await reads({ binds: false, comparison: "below", notBindingOn: harbour });
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:zpzwpr — A member may record that a held version is known to be in force through a date
  // canon:4wr2yx — A date past a codifier's current-through date, with no later version held, is undetermined, never in force
  "a target's reading is absent to who may not see the record its norm is known in force by, or the later version that allows it":
    async (s) => {
      const w = await world(s);
      const harbour = await entity(w, "body", "Harbour Board");
      const [part, whole] = [
        value(await table(w, "office\r\nPorts\r\n", [column("office")])).written.key,
        value(await table(w, CSV, COLUMNS)).written.key,
      ];
      const kept = { restrictedTo: [PROJECT_A] };
      const pledge = (over: Record<string, unknown>) =>
        targetPolicy(w, harbour, "at_least", figure("0.4"), false, false, undefined, over);
      const cites = page(captured(w));
      const from = (start: string) => ({
        start: { stated: true, date: day(start), cites },
        end: { stated: false },
      });
      const measured = async (norm: string) => {
        const made = await wrote(w, createCalculation, targetArgs(part, whole, norm));
        assert.deepEqual(made.target?.reading, { binds: true, met: "not_met" });
        return made.id;
      };
      const reason = "The clerk was asked that day.";
      const open = await pledge({ ...kept, period: from("2020-01-01") });
      const through = { norm: open.id, through: "2026-01-01", reason };
      await wrote(w, recordKnownThrough, { ...through, source: page(captured(w, true)) });
      const byHidden = await measured(open.id);
      await wrote(w, recordKnownThrough, { ...through, source: cites });
      const byEither = await measured(open.id);
      await wrote(w, releasePolicy, { policy: open.id, reason: "It may be public." }, w.ctx.ada);
      refusedWith(await act(w, readCalculation, { calculation: byHidden }, w.ctx.bo), "calculation_unknown");
      assert.equal((await looked(w, readCalculation, { calculation: byEither }, w.ctx.bo)).id, byEither);

      const copied = await pledge({
        citation: "HSO 4/21",
        copy: { declared: "codifier", saysOfItself: [], currentThrough: { date: "2024-12-31", cites } },
      });
      await pledge({ ...kept, citation: "HSO 4/21", period: from("2026-06-01") });
      refusedWith(
        await act(w, readCalculation, { calculation: await measured(copied.id) }, w.ctx.bo),
        "calculation_unknown",
      );
    },

  // canon:m8xvcm — Whether a target was met is a calculation: met or not met where it binds, a labeled comparison where it is a benchmark
  // canon:92cya3 — Where a measure's definition differs from the target's own, that is said beside the result
  // canon:34dfr0 — A threshold is a value, or a held norm cited at its version
  // canon:3m3nmn — A measure of what an office does shows what it counted and out of how many
  "a target read against a policy that binds its own body is met or not met, its definition said beside": async (s) => {
    const w = await world(s);
    const harbour = await entity(w, "body", "Harbour Board");
    const pledge = await targetPolicy(w, harbour, "at_least", figure("0.4"));
    const whole = value(await table(w, CSV, COLUMNS)).written;
    const part = value(await table(w, "office,closed\r\nClerk,yes\r\n", COLUMNS)).written;
    const made = await wrote(w, createCalculation, targetArgs(part.key, whole.key, pledge.id));
    assert.deepEqual(made.target, {
      norm: pledge.id,
      body: harbour,
      definition: "no_definition_stated",
      reading: { binds: true, met: "not_met" },
    });
    // A target that is a range is met where all the measure may stand for lies in it, and settles nothing at its edge.
    const range = (low: string, high: string) => ({ low, high, sign: "+", precision: "range" });
    const against = async (within: Record<string, unknown>) => {
      const { id } = await targetPolicy(w, harbour, "within", within);
      const { target } = await wrote(w, createCalculation, targetArgs(part.key, whole.key, id));
      return target !== null && "met" in target.reading ? target.reading.met : null;
    };
    assert.deepEqual(
      [
        await against(range("0.2", "0.25")),
        await against(range("0.26", "0.3")),
        await against({ ...range("0.25", "0.3"), lowPrecision: "rounded" }),
        await against({ ...range("0.1", "0.3"), lowPrecision: "rounded" }),
      ],
      ["met", "not_met", "undetermined", "met"],
    );
    refusedWith(
      await act(w, createCalculation, args([{ name: "all", ref: { table: whole.key } }], { kind: "target" })),
      "threshold_refused",
    );
    // Set beside a norm, a target's measure states its population and definition, and has a denominator.
    refusedWith(
      await act(w, createCalculation, targetArgs(part.key, whole.key, pledge.id, { terms: TERMS })),
      "population_missing",
    );
    const counted = {
      method: "bio-calc/1",
      inputs: [{ name: "all", kind: "table" }],
      steps: [{ as: "n", op: "count", from: "all" }],
      output: "n",
    };
    refusedWith(
      await act(
        w,
        createCalculation,
        targetArgs(part.key, whole.key, pledge.id, {
          inputs: [{ name: "all", ref: { table: whole.key } }],
          recipe: counted,
        }),
      ),
      "population_missing",
    );
  },

  // canon:m8xvcm — Whether a target was met is a calculation: met or not met where it binds, a labeled comparison where it is a benchmark
  // canon:v1158f — No result says nonconforming, violated, breach or not met against a norm that does not bind the body measured
  // canon:7knp8b — Where it is undetermined whether a target binds the body, the result is the comparison with the reason
  // canon:yb0qf8 — A norm not in force for the calculation's period is refused as a threshold, or stated undetermined with the reason
  // canon:wsgf7m — A norm whose text is not held is not a measure, and a threshold or a policy comparison resting on it is refused
  "a target that does not bind the body is a labeled comparison, one whose binding is undetermined says why, and a norm out of force or unheld is refused":
    async (s) => {
      const w = await world(s);
      const harbour = await entity(w, "body", "Harbour Board");
      const whole = value(await table(w, CSV, COLUMNS)).written;
      const part = value(await table(w, "office,closed\r\nClerk,yes\r\n", COLUMNS)).written;
      // Owned by the board but issued by a council, nothing records whether the pledge binds the board, until a member
      // declares it a benchmark.
      const benchmark = await targetPolicy(w, harbour, "at_least", figure("0.4"), true);
      const unrecorded = await wrote(w, createCalculation, targetArgs(part.key, whole.key, benchmark.id));
      assert.deepEqual(unrecorded.target?.reading, { binds: "undetermined", comparison: "below", why: "not_recorded" });
      await wrote(w, declareBenchmark, { norm: benchmark.id, body: harbour, reason: "Compared against it." });
      const compared = await wrote(w, createCalculation, targetArgs(part.key, whole.key, benchmark.id));
      assert.deepEqual(compared.target, {
        norm: benchmark.id,
        body: harbour,
        definition: "no_definition_stated",
        reading: { binds: false, comparison: "below", notBindingOn: harbour },
      });
      // A period open at its end gives no day to judge the binding on.
      const pledge = await targetPolicy(w, harbour, "at_least", figure("0.4"));
      const open = { value: "2025/..", precision: "edtf", zone: "America/Halifax" };
      const unsettled = await wrote(w, createCalculation, targetArgs(part.key, whole.key, pledge.id, { period: open }));
      assert.deepEqual(unsettled.target?.reading, {
        binds: "undetermined",
        comparison: "below",
        why: "date_undetermined",
      });
      const late = { value: "2031", precision: "edtf", zone: "America/Halifax" };
      refusedWith(
        await act(w, createCalculation, targetArgs(part.key, whole.key, pledge.id, { period: late })),
        "threshold_refused",
      );
      const doc = captured(w);
      const stated = (day: string) => ({
        stated: true,
        date: { value: day, precision: "day", zone: "America/Halifax" },
        cites: page(doc),
      });
      const cited = await wrote(w, declareNorm, {
        citation: "Harbour Service Pledge 2021",
        kind: "policy",
        issuer: { entity: harbour },
        held: { state: "cited", citedBy: page(doc) },
        copy: { declared: "official", saysOfItself: [], currentThrough: null },
        period: { start: stated("2020-01-01"), end: stated("2030-12-31") },
        basis: null,
        supersedes: null,
        reason: "The harbour pledges its service.",
        inquiry: null,
        restrictedTo: null,
        detail: null,
      });
      refusedWith(await act(w, createCalculation, targetArgs(part.key, whole.key, cited.id)), "threshold_refused");
    },

  // canon:a7ncz0 — The id grammar
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  "a calculation's id is opaque, so it tells nothing of how many were made, withheld ones included": async (s) => {
    const w = await world(s);
    const t = value(await table(w, CSV, COLUMNS)).written;
    const one = await wrote(w, createCalculation, args([{ name: "requests", ref: { table: t.key } }]));
    const two = await wrote(w, createCalculation, args([{ name: "requests", ref: { table: t.key } }]));
    for (const id of [one.id, two.id]) assert.match(id, /^CALC-2026-[a-z0-9]{16}$/);
    assert.notEqual(one.id, two.id);
  },

  // canon:ryy53v — Only the evaluator computes, and no stored number comes from a caller or a model
  // canon:jfn9af — A result is keyed by recipe, inputs and method version together
  // canon:8t6pj7 — An input bound to no source is testimony, at grade D
  "an input never takes the threshold's name, and a figure or threshold whose passage its document does not hold is refused":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const named = (name: string) =>
        act(
          w,
          createCalculation,
          args(
            [
              { name, ref: { figure: figure("10"), cites: page(doc) } },
              { name: "y", ref: { figure: figure("1"), cites: page(doc) } },
            ],
            { kind: "difference", threshold: { value: figure("5"), cites: page(doc) } },
          ),
        );
      refusedWith(await named("threshold"), "arguments_malformed");
      assert.deepEqual((value(await named("x")).written as Calculation).results.value, {
        figure: { value: "9", sign: "+", precision: "exact" },
      });
      w.fakes.missingPassages.add(JSON.stringify(page(doc, 7).extent));
      const missing = (over: Record<string, unknown>) =>
        act(
          w,
          createCalculation,
          args([{ name: "x", ref: { figure: figure("3"), cites: page(doc) } }], { kind: "total", ...over }),
        );
      refusedWith(
        await act(
          w,
          createCalculation,
          args([{ name: "x", ref: { figure: figure("3"), cites: page(doc, 7) } }], { kind: "total" }),
        ),
        "passage_unknown",
      );
      refusedWith(await missing({ threshold: { value: figure("5"), cites: page(doc, 7) } }), "passage_unknown");
      const {
        methodNote: _n,
        evidenceOf: _e,
        focus: _f,
        ...trial
      } = args([{ name: "x", ref: { figure: figure("3"), cites: page(doc, 7) } }], { kind: "total" });
      refusedWith(await act(w, trialEvaluation, trial), "passage_unknown");
    },

  // canon:e7mmdx — A unit cost is a ratio with its unit, and budget against actuals compares two totals per fiscal period within one phase and basis
  // canon:8ghvb1 — Undetermined is a first-class answer
  "budget against actuals compares two totals within the calculation's period, the bases stated in its steps": async (
    s,
  ) => {
    const w = await world(s);
    const town = await entity(w, "body", "Town of Ellery");
    const vendor = await entity(w, "institution", "Acme Paving");
    const adopted = await payment(w, town, vendor, "$1,000.00", false, { phase: "adopted", stage: null });
    const actual = await payment(w, town, vendor, "$900.00");
    const budget = (over: Record<string, unknown> = {}) =>
      act(
        w,
        createCalculation,
        args(
          [
            { name: "adopted", ref: { moneyFacts: [adopted] } },
            { name: "actual", ref: { moneyFacts: [actual] } },
          ],
          { kind: "budget_against_actuals", ...over },
        ),
      );
    const made = value(await budget()).written as Calculation;
    assert.deepEqual(made.results.value, { comparison: "lower" });
    const stated = (made.recipe as { steps: readonly { as: string; where?: unknown }[] }).steps
      .filter((one) => one.where !== undefined)
      .map((one) => [one.as, one.where]);
    assert.deepEqual(stated, [
      ["adopted_basis", [{ field: "basis", test: "eq", value: "cash" }]],
      ["actual_basis", [{ field: "basis", test: "eq", value: "cash" }]],
    ]);
    // A fact placed outside the calculation's period is not compared in it.
    const later = await payment(w, town, vendor, "$50.00", false, {
      period: { period: { value: "2026-03-01", precision: "day", zone: "America/Halifax" }, fiscal: null },
    });
    refusedWith(
      await act(
        w,
        createCalculation,
        args(
          [
            { name: "adopted", ref: { moneyFacts: [adopted] } },
            { name: "actual", ref: { moneyFacts: [actual, later] } },
          ],
          { kind: "budget_against_actuals" },
        ),
      ),
      "recipe_refused",
    );
  },

  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  "a calculation whose money fact is withdrawn is marked stale once, its stored results unchanged": async (s) => {
    const w = await world(s);
    const town = await entity(w, "body", "Town of Ellery");
    const vendor = await entity(w, "institution", "Acme Paving");
    const fact = await payment(w, town, vendor);
    const made = await wrote(
      w,
      createCalculation,
      args([{ name: "paid", ref: { moneyFacts: [fact] } }], { kind: "total" }),
    );
    await fireOnce(w);
    assert.deepEqual(value(staleSince(w.analysis, w.ctx.ann, null, 10)).items, []);
    await wrote(w, withdrawFact, { fact, reason: "a duplicate" });
    later(w, 61);
    await fireOnce(w);
    const feed = value(staleSince(w.analysis, w.ctx.ann, null, 10));
    assert.deepEqual(
      feed.items.map((one) => [one.calculation, one.input]),
      [[made.id, "paid"]],
    );
    later(w, 61);
    await fireOnce(w);
    assert.deepEqual(value(staleSince(w.analysis, w.ctx.ann, feed.next, 10)).items, []);
    const read = await looked(w, readCalculation, { calculation: made.id });
    assert.deepEqual([read.status, read.results], ["stale", made.results]);
    refusedWith(staleSince(w.analysis, w.ctx.ann, null, 0), "arguments_malformed");
    refusedWith(staleSince(w.analysis, w.ctx.ann, 99 as never, 10), "position_malformed");
  },

  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  "a calculation is told stale once while it stays so by whatever table, and anew where a date marked stale lifted the mark and one drawn since brings it back":
    async (s) => {
      const w = await world(s);
      const valid = { from: "2025-01-01", to: "2025-12-31", precision: "day", zone: ZONE };
      const vintage = { key: "closed", valid: { valid } };
      const pass = async () => {
        later(w, 61);
        await fireOnce(w);
      };
      const over = async (key: string) =>
        (await wrote(w, createCalculation, args([{ name: "t", ref: { table: key } }]))).id;
      const states = async (csv: string, on: string) => {
        const capture = await issued(w, csv, on);
        const { key } = value(await table(w, csv, COLUMNS, { vintage, capture })).written;
        return { key, document: w.fakes.captures.get(capture)?.document ?? "" };
      };
      const unsay = async (document: string) => {
        const facts = await looked(w, datedFactsFor, { document });
        await wrote(w, markDatedFactsStale, { document, facts: facts.map((one) => one.id) });
      };
      const first = await states(CSV, "2025-02-03");
      const calculation = await over(first.key);
      const told = (after: Parameters<typeof staleSince>[2]) => {
        const { items, next } = value(staleSince(w.analysis, w.ctx.ann, after, 10));
        return { calculations: items.map((one) => one.calculation), next };
      };
      const status = () => value(gradeFactsOf(w.analysis, w.ctx.ann, calculation)).status;
      const second = await states(`${CSV}Ports,no\r\n`, "2025-03-03");
      await pass();
      const { calculations, next } = told(null);
      assert.deepEqual(calculations, [calculation]);
      // Another table supersedes too, and then alone: it was stale throughout, so it isn't told again.
      const third = await states(`${CSV}Roads,no\r\n`, "2025-04-03");
      await pass();
      await unsay(second.document);
      await pass();
      assert.deepEqual([status(), told(next).calculations, told(null).calculations], ["stale", [], [calculation]]);
      // No table supersedes, and another calculation is told meanwhile; then the date is given again.
      await unsay(third.document);
      await pass();
      assert.deepEqual([status(), told(null).calculations], ["unchecked", []]);
      const other = await over(second.key);
      await issuedOn(w, second.document, "2025-03-03");
      await issuedOn(w, third.document, "2025-04-03");
      await pass();
      const again = told(next);
      assert.deepEqual([status(), [...again.calculations].sort()], ["stale", [calculation, other].sort()]);
      assert.deepEqual(told(again.next).calculations, []);
    },

  // canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
  // canon:nszpfm — A member says over which period and in which way figures are combined, and the system may only suggest one
  // canon:rwz6hm — A coarser figure is never turned into finer ones
  // canon:avgcqd — Amounts of different periods are added only over a period a member asked for or accepted, never where their own periods overlap
  "figures are combined over the period and in the way the terms say, and the result names them, and those left out with why":
    async (s) => {
      const w = await world(s);
      const rows = ["2025-01,1", "2025-02,2", "2025-06-15/2025-07-15,9", "2025,50", "2026-01,7"];
      const columns = [column("month", "string", { role: "period" }), column("amount", "number")];
      const { key } = value(await table(w, `month,amount\r\n${rows.join("\r\n")}\r\n`, columns)).written;
      const over = { unit: "named", start: "2025-01-01", end: "2025-06-30" };
      const resolution = { by: "asked", over };
      const given = (figures: unknown, more: Record<string, unknown> = {}) =>
        args([{ name: "paid", ref: { table: key } }], { kind: "total", terms: { ...TERMS, figures }, ...more });
      const why = async (figures: unknown, more: Record<string, unknown> = {}) => {
        const refused = await act(w, createCalculation, given(figures, more));
        assert.ok(!refused.ok);
        return [refused.code, refused.facts?.[0]?.code];
      };
      assert.deepEqual(await why(null), ["recipe_refused", "sum_mixed_period"]);
      assert.deepEqual(await why({ resolution }), ["recipe_refused", "combining_needed"]);

      const made = await wrote(w, createCalculation, given({ resolution, combining: "sum" }));
      assert.deepEqual(made.results.value, { figure: { value: "3", sign: "+", precision: "exact" } });
      assert.deepEqual(made.terms.figures, { resolution, combining: "sum", states: null, named: [] });
      const row = (nth: number, written: string) => ({
        of: { row: nth },
        period: { written },
        standing: "undetermined",
      });
      assert.deepEqual(made.results.figures, [
        {
          input: "paid",
          count: 2,
          standings: { undetermined: 2 },
          span: { from: "2025-01-01", to: "2025-02-28" },
          unplaced: 0,
          listed: [row(2, "2025-01"), row(3, "2025-02")],
          leftOut: {
            count: 3,
            listed: [
              { ...row(4, "2025-06-15/2025-07-15"), why: "period_crosses_edge" },
              { ...row(5, "2025"), why: "period_coarser" },
              { ...row(6, "2026-01"), why: "period_outside" },
            ],
          },
          chosen: null,
        },
      ]);
      const last = await wrote(w, createCalculation, given({ resolution, combining: "last" }));
      assert.deepEqual(last.results.value, { figure: { value: "2", sign: "+", precision: "exact" } });
      // Steps given do what the terms say, or are refused.
      const recipe = made.recipe;
      assert.deepEqual(await why(null, { recipe }), ["recipe_refused", "resolution_differs"]);
      assert.deepEqual(await why({ resolution, combining: "last" }, { recipe }), [
        "recipe_refused",
        "resolution_differs",
      ]);
      await wrote(w, acceptCalculation, { calculation: made.id, reason: "It is so." });

      // A calculation taken as an input brings its terms, its period and its figures' standing.
      const by = await wrote(w, createCalculation, {
        ...args([{ name: "total", ref: { calculation: made.id } }]),
        recipe: {
          method: "bio-calc/1",
          inputs: [{ name: "total", kind: "figure" }],
          steps: [{ as: "rounded", op: "round", of: "total", places: 0, mode: "half_even" }],
          output: "rounded",
        },
      });
      const [brought] = by.results.figures ?? [];
      assert.deepEqual(
        [brought?.listed, brought?.chosen],
        [[{ of: null, period: YEAR, standing: "undetermined" }], made.terms.figures],
      );
    },

  // canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
  // canon:2hwcny — Two amounts that two documents seem to state of one payment aren't added until a member says whether it is one or two
  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "two amounts that may be one payment, and two states of one, wait alike in creating and trying, and the state chosen counts once":
    async (s) => {
      const w = await world(s);
      const [town, vendor] = [await entity(w, "body", "Town of Ellery"), await entity(w, "institution", "Acme Paving")];
      const documents = [captured(w), captured(w)];
      await issuedOn(w, documents[0] ?? "", "2025-04-01");
      await issuedOn(w, documents[1] ?? "", "2025-05-01");
      const [early, late] = [
        await payment(w, town, vendor, "$1,000.00", false, { source: { passage: page(documents[0] ?? "") } }),
        await payment(w, town, vendor, "$1,200.00", false, { source: { passage: page(documents[1] ?? "") } }),
      ];
      const given = (facts: readonly string[], figures: unknown = null) =>
        args([{ name: "paid", ref: { moneyFacts: facts } }], { kind: "total", terms: { ...TERMS, figures } });
      const waits = async (facts: readonly string[], figures: unknown = null) => {
        const { methodNote: _, evidenceOf: __, focus: ___, ...trial } = given(facts, figures);
        const [made, tried] = [
          await act(w, createCalculation, given(facts, figures)),
          await act(w, trialEvaluation, trial),
        ];
        assert.deepEqual(made, tried);
        assert.ok(!made.ok && made.code === "figures_wait");
        return made.facts?.map(({ value: told, code }) => told ?? code);
      };
      const [one, other] = [
        ["paid", early, "$1,000.00", "2025-03-01", "undetermined", documents[0]],
        ["paid", late, "$1,200.00", "2025-03-01", "undetermined", documents[1]],
      ];
      const told = [...[one ?? [], other ?? []].toSorted(([, a], [, b]) => (String(a) < String(b) ? -1 : 1))].flat();
      assert.deepEqual(await waits([early, late]), ["one_or_two_unsaid", ...told]);
      await wrote(w, sayWhetherSame, { facts: [early, late], same: true, reason: "One invoice." });
      // The other state is told too where only one is named.
      assert.deepEqual(await waits([early]), ["choice_needed", ...told]);

      const latest = await wrote(w, createCalculation, given([early], { states: { by: "latest" } }));
      const total = ({ results }: Calculation) => ("figure" in results.value ? results.value.figure : null);
      const read = (made: Calculation) => {
        const [money] = made.results.figures ?? [];
        return [money?.listed.map(({ of }) => of), money?.leftOut.listed.map(({ of, why }) => [of, why])];
      };
      assert.deepEqual([total(latest)?.precision, "value" in (total(latest) ?? {})], ["exact", true]);
      assert.deepEqual(read(latest), [[{ fact: late }], [[{ fact: early }, "earlier_state"]]]);
      const named = await wrote(w, createCalculation, given([early, late], { named: [early] }));
      assert.deepEqual(read(named), [[{ fact: early }], [[{ fact: late }, "other_state"]]]);
      assert.notEqual(named.resultKey, latest.resultKey);
      refusedWith(await act(w, createCalculation, given([early, late], { named: [early, late] })), "choice_unknown");
      refusedWith(await act(w, createCalculation, given([early], { named: ["other"] })), "choice_unknown");

      // What a hidden document says of a state is no news to who doesn't see it; what everybody sees said is.
      const status = (id: string, ctx = w.ctx.ann) => value(gradeFactsOf(w.analysis, ctx, id)).status;
      const pass = async () => {
        later(w, 61);
        await fireOnce(w);
      };
      const hidden = { standing: "final", words: "final", passage: page(captured(w, true)) };
      const said = await act(w, stateStanding, { fact: late, standing: hidden });
      assert.ok(said.ok);
      await pass();
      assert.deepEqual([status(latest.id, w.ctx.bo), status(latest.id)], ["unchecked", "stale"]);
      await wrote(w, sayWhetherSame, { facts: [early, late], same: false, reason: "Two invoices after all." });
      await pass();
      assert.deepEqual([status(latest.id), status(named.id)], ["stale", "stale"]);
    },

  // canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
  // canon:47tz5j — A figure is held as its source wrote it, with what it measures, its own period and its standing
  "tables and cited figures that are states of the same wait to be chosen among, one is left out whole, and two chosen are set side by side":
    async (s) => {
      const w = await world(s);
      const states = async (csv: string, standing: string) =>
        value(
          await table(w, csv, COLUMNS, {
            said: {
              standing: { standing, words: `${standing} count`, passage: page(captured(w)) },
              resolution: { whole: { start: "2025-01-01", end: "2025-12-31" } },
              sourceDate: null,
            },
          }),
        ).written.key;
      const [first, second] = [await states(CSV, "preliminary"), await states(`${CSV}Ports,no\r\n`, "final")];
      const tables = [
        { name: "first", ref: { table: first } },
        { name: "second", ref: { table: second } },
      ];
      const given = (inputs: readonly unknown[], kind: string, figures: unknown = null) =>
        args(inputs, { kind, terms: { ...TERMS, figures } });
      const settled = { states: { by: "standing", standing: "final" } };
      const waits = await act(w, createCalculation, given(tables, "difference"));
      assert.ok(!waits.ok && waits.code === "figures_wait");
      assert.deepEqual(
        waits.facts?.filter(({ name }) => name !== "source").map(({ value: told, code }) => told ?? code),
        [
          "choice_needed",
          ...["first", "2025-01-01 to 2025-12-31", "preliminary"],
          ...["second", "2025-01-01 to 2025-12-31", "final"],
        ],
      );
      const counted = await wrote(w, createCalculation, given(tables, "count", settled));
      assert.deepEqual(counted.results.value, { figure: { value: "5", sign: "+", precision: "exact" } });
      const whole = { start: "2025-01-01", end: "2025-12-31" };
      assert.deepEqual(
        counted.results.figures?.map(({ input, count, standings, leftOut }) => [
          input,
          count,
          standings,
          leftOut.listed,
        ]),
        [
          ["first", 0, {}, [{ of: null, period: whole, standing: "preliminary", why: "other_standing" }]],
          ["second", 5, { final: 5 }, []],
        ],
      );
      assert.deepEqual(
        value(calculationForCase(w.analysis, w.ctx.ann, counted.id)).inputs.map(({ name }) => name),
        ["second"],
      );
      const alone = await act(w, createCalculation, given(tables, "difference", settled));
      assert.ok(!alone.ok && alone.facts?.[0]?.code === "input_left_out");
      const both = await wrote(w, createCalculation, given(tables, "difference", { named: ["first", "second"] }));
      assert.deepEqual(both.results.value, { figure: { value: "1", sign: "-", precision: "exact" } });

      const cited = (name: string, digits: string, standing: unknown) => ({
        name,
        ref: {
          figure: figure(digits),
          cites: page(captured(w)),
          says: { measures: name === "a" ? "Requests closed" : "requests  closed", period: YEAR, standing },
        },
      });
      const undetermined = { standing: "undetermined" };
      const figures = [cited("a", "40", undetermined), cited("b", "42", { standing: "amended", words: "as amended" })];
      refusedWith(await act(w, createCalculation, given(figures, "difference")), "figures_wait");
      const beside = await wrote(w, createCalculation, given(figures, "difference", { named: ["a", "b"] }));
      assert.deepEqual(
        beside.inputs.map(({ ref }) => ("says" in ref ? ref.says : null)),
        [figures[0]?.ref.says, figures[1]?.ref.says],
      );
      assert.deepEqual(
        beside.results.figures?.map(({ listed }) => listed),
        [[{ of: null, period: YEAR, standing: "undetermined" }], [{ of: null, period: YEAR, standing: "amended" }]],
      );
      // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
      const [plain, settledOne] = figures;
      const measured = { ...plain?.ref, says: { ...plain?.ref.says, measures: "Calls to 510-555-0123" } };
      const called = { standing: "amended", words: "as amended at 12 Oak Street" };
      const over = { kind: "difference", terms: { ...TERMS, figures: { named: ["a", "b"] } } };
      for (const [inputs, code, field, input] of [
        [[{ name: "a", ref: measured }, settledOne], "phone_in_text", "measures", "a"],
        [[plain, cited("b", "42", called)], "street_address_in_text", "words", "b"],
      ] as const) {
        const facts = [
          { name: "field", code: field, owner: "@civicsmith/substrate-analysis" },
          { name: "input", value: input },
        ];
        assert.deepEqual(await act(w, createCalculation, args(inputs, over)), { ok: false, code, facts });
        assert.deepEqual(await act(w, trialEvaluation, asked(inputs, over)), { ok: false, code, facts });
      }
    },

  // canon:fg7emm — A resolution the system suggests is shown, and takes effect only when the member accepts it
  // canon:e7mmdx — A unit cost is a ratio with its unit, and budget against actuals compares two totals per fiscal period within one phase and basis
  "a period and a way are suggested for figures of several resolutions, and hold once the terms carry them as accepted":
    async (s) => {
      const w = await world(s);
      const [town, vendor] = [await entity(w, "body", "Town of Ellery"), await entity(w, "institution", "Acme Paving")];
      const of = (period: string, more: Record<string, unknown> = {}) => ({
        ...more,
        period: { period: { value: period, precision: "edtf", zone: ZONE }, fiscal: null },
      });
      const budget = await payment(w, town, vendor, "$900.00", false, of("2025", { phase: "adopted", stage: null }));
      const spent = [
        await payment(w, town, vendor, "$400.00", false, of("2025-01")),
        await payment(w, town, vendor, "$600.00", false, of("2025-02")),
      ];
      const inputs = [
        { name: "adopted", ref: { moneyFacts: [budget] } },
        { name: "actual", ref: { moneyFacts: spent } },
      ];
      const suggested = await looked(w, suggestResolution, { inputs });
      assert.deepEqual(suggested, {
        resolutions: [
          { input: "adopted", over: { unit: "year" } },
          { input: "actual", over: { unit: "month" } },
        ],
        over: { unit: "year" },
        combining: "sum",
      });
      const compared = (figures: unknown) =>
        act(w, createCalculation, args(inputs, { kind: "budget_against_actuals", terms: { ...TERMS, figures } }));
      refusedWith(await compared(null), "recipe_refused");
      const { over, combining } = suggested;
      const made = value(await compared({ resolution: { by: "accepted", over }, combining })).written;
      assert.deepEqual(made.results.value, { comparison: "higher" });
      assert.deepEqual(await looked(w, suggestResolution, { inputs: inputs.slice(0, 1) }), {
        resolutions: [{ input: "adopted", over: { unit: "year" } }],
        over: null,
        combining: "sum",
      });
    },

  // canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
  "a calculation made before anything was chosen of its figures reads as one of which nothing was, and is accepted as it was made":
    async (s) => {
      const w = await world(s);
      const [town, vendor] = [await entity(w, "body", "Town of Ellery"), await entity(w, "institution", "Acme Paving")];
      const fact = await payment(w, town, vendor);
      const made = await wrote(
        w,
        createCalculation,
        args([{ name: "paid", ref: { moneyFacts: [fact] } }], { kind: "total" }),
      );
      forgetFigures(s);
      // Another document states what may be the same payment: a later calculation would wait, and this one doesn't.
      const other = await payment(w, town, vendor, "$1,000.50");
      await wrote(w, sayWhetherSame, { facts: [fact, other], same: true, reason: "One invoice." });
      later(w, 61);
      await fireOnce(w);
      const read = await looked(w, readCalculation, { calculation: made.id });
      assert.deepEqual(read, { ...made, results: { ...made.results, figures: null } });
      await wrote(w, acceptCalculation, { calculation: made.id, reason: "It is so." });
    },
});
