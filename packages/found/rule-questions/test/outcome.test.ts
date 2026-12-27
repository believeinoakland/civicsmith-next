// The fixed steps: what each combination of answers comes to, held against the ways counted out one by one; what is
// missing; how the rule stood; and that no order of laying changes anything.
import assert from "node:assert/strict";
import { test } from "node:test";
import * as rq from "../contract.ts";
import { answer, asking, by, contracts, kind, laid, look, orders, stands, work, yes } from "./support.ts";

type Three = "yes" | "no" | "not_known";
const no = { reads: "no" } as const;
const told = (reads: Three): rq.Told => (reads === "not_known" ? { reads, why: "x" } : { reads });
const three: readonly Three[] = ["yes", "no", "not_known"];

/** A list whose questions read as they are told to, by the name a document gives itself. */
const named = (key: string, takes?: rq.Takes): rq.RuleQuestion => ({
  ...(contracts().questions[0] as rq.RuleQuestion),
  question: key,
  takes: takes ?? { kind: "named", yes: ["yes"], no: ["no"] },
  settledBy: takes ? [] : [kind("paper", "the paper")],
  samples: [],
});
const given = (reads: Readonly<Record<string, Three>>) =>
  Object.entries(reads).flatMap(([q, r]) => (r === "not_known" ? [] : [answer(q, { laid: [laid(q, "paper", r)] })]));
const waiver = { ...contracts().rule, law: "waiver" };
const steps: rq.RuleList = {
  ...contracts(),
  laws: [waiver],
  questions: ["covers", "kept", "except"].map((k) => named(k)),
  covers: { question: "covers" },
  kept: { question: "kept" },
  excepted: [{ exception: "waived", quotes: [], when: { question: "except" }, by: "waiver" }],
};

test("the six steps, by every combination of what is known: an outcome only where every way comes to it", () => {
  const keys = ["overridden", "in_force", "binds", "covers", "kept", "except", "law"] as const;
  type Way = Record<(typeof keys)[number], boolean>;
  const ends = (w: Way) =>
    w.overridden
      ? "none"
      : !w.in_force || !w.binds || !w.covers
        ? "asked_nothing"
        : w.kept
          ? "followed"
          : w.except && w.law
            ? "asked_nothing"
            : "not_followed";
  const all = (n: number): Three[][] => (n === 0 ? [[]] : all(n - 1).flatMap((x) => three.map((t) => [...x, t])));
  let seen = 0;
  for (const combination of all(keys.length)) {
    const known = Object.fromEntries(keys.map((k, i) => [k, combination[i]])) as Record<keyof Way, Three>;
    if (known.overridden === "yes") continue;
    const ways = keys.reduce<Way[]>(
      (some, k) =>
        some.flatMap((w) =>
          (known[k] === "not_known" ? [true, false] : [known[k] === "yes"]).map((v) => ({ ...w, [k]: v })),
        ),
      [{} as Way],
    );
    const can = new Set(ways.map(ends));
    const matters = keys.filter(
      (k) => known[k] === "not_known" && ways.some((w) => ends(w) !== ends({ ...w, [k]: !w[k] })),
    );
    const { states } = work(steps, given({ covers: known.covers, kept: known.kept, except: known.except }), {
      stands: {
        overriding: known.overridden === "no" ? [] : null,
        inForce: told(known.in_force),
        binds: told(known.binds),
        laws: { waiver: told(known.law) },
      },
    });
    assert.equal(states.is, can.size === 1 ? [...can][0] : "undetermined", JSON.stringify(known));
    if (states.is === "undetermined") {
      const name = (n: rq.Needed) => (typeof n === "string" ? n : "law" in n ? "law" : n.question);
      assert.deepEqual(states.missing.map((m) => name(m.needs)).sort(), [...matters].sort(), JSON.stringify(known));
    }
    seen++;
  }
  assert.equal(seen, 2 * 3 ** 6);
});

test("why the rule asked nothing, and what an outcome rests on", () => {
  const state = (reads: Record<string, Three>, over: Partial<rq.RuleStands> = {}) =>
    work(steps, given(reads), { stands: { laws: { waiver: yes }, ...over } }).states;
  const why = (s: rq.Stated) => (s.is === "asked_nothing" ? s.because : s.is);
  assert.deepEqual(why(state({}, { inForce: no })), ["not_in_force"]);
  assert.deepEqual(why(state({}, { binds: no })), ["not_bound"]);
  assert.deepEqual(why(state({ covers: "no" }, { binds: told("not_known") })), ["not_bound", "not_covered"]);
  assert.deepEqual(why(state({ covers: "yes", kept: "no", except: "yes" })), [{ excepted: "waived" }]);
  assert.deepEqual(state({ covers: "no", kept: "yes" }).restsOn, ["in_force", "binds", { question: "covers" }]);
  assert.deepEqual(state({ covers: "yes", kept: "no", except: "yes" }).restsOn, [
    "in_force",
    "binds",
    { question: "covers" },
    { question: "kept" },
    { question: "except" },
    { law: "waiver" },
  ]);
  // A thing shown two ways that makes no difference is printed both ways, and the outcome stands.
  const both = [
    answer("covers", { laid: [laid("a", "paper", "yes")] }),
    answer("except", { laid: [laid("b", "paper", "yes"), laid("c", "paper", "no")] }),
    answer("kept", { laid: [laid("d", "paper", "yes")] }),
  ];
  assert.deepEqual(work(steps, both, { stands: { laws: { waiver: yes } } }).states.bothWays, []);
  const any = {
    ...steps,
    excepted: [],
    kept: { any: [{ question: "kept" }, { question: "except" }, { not: { question: "except" } }] },
  };
  const w = work(any, [both[0] as rq.AnswerGiven, both[1] as rq.AnswerGiven], { stands: { laws: { waiver: yes } } });
  assert.deepEqual([w.states.is, w.states.bothWays], ["followed", ["except"]]);
  assert.equal(rq.sayings(any, w).filter((s) => s.question === "except").length, 2);
});

test("beside a rule that doesn't bind the office stands the difference, and never that it wasn't followed", () => {
  const at = (binds: Three, reads: Record<string, Three>, over = {}) => {
    const s = work(steps, given(reads), { stands: { binds: told(binds), laws: { waiver: yes }, ...over } }).states;
    return [s.is, s.compares];
  };
  const short = { covers: "yes", kept: "no", except: "no" } as const;
  assert.deepEqual(at("no", short), ["asked_nothing", "not_as_it_asks"]);
  assert.deepEqual(at("not_known", short), ["undetermined", "not_as_it_asks"]);
  assert.deepEqual(at("not_known", { covers: "yes", kept: "yes" }), ["undetermined", "as_it_asks"]);
  assert.deepEqual(at("yes", short), ["not_followed", null]);
  assert.deepEqual(at("no", { ...short, except: "yes" }), ["asked_nothing", null]);
  assert.deepEqual(at("no", { covers: "yes" }), ["asked_nothing", null]);
  assert.deepEqual(at("no", short, { inForce: told("not_known") }), ["asked_nothing", null]);
  assert.deepEqual(at("no", short, { overriding: null }), ["undetermined", null]);
});

test("the list's own days of the law take an outcome away and give none", () => {
  const list = contracts();
  list.rule.stood = { from: "2026-01-01", to: "2026-12-31" };
  const of = (reads: "yes" | "no", first: string, last = first) =>
    work(list, [], { stands: { inForce: { reads } }, by: { act: { first, last } } }).stood[0]?.reads;
  assert.equal(of("yes", "2026-03-03"), "yes");
  assert.equal(of("yes", "2025-12-31", "2026-01-01"), "not_known");
  assert.equal(of("no", "2026-03-03"), "not_known");
  assert.equal(of("no", "2025-12-31"), "no");
  assert.equal(
    work(list, [], { by: { act: null } }).stood.every((s) => s.needs === "overridden" || s.reads === "not_known"),
    true,
  );
});

test("a rule that another overrode gets no outcome, but where an exception of the list stands in that one", () => {
  const out = (overriding: rq.RuleStands["overriding"]) =>
    rq.workOut({
      list: steps,
      answers: given({ covers: "yes", kept: "yes" }),
      stands: { ...stands, laws: { waiver: yes }, overriding },
      by,
    });
  assert.deepEqual(out([{ law: null, citation: "Act 7" }]), { ok: false, code: "rule_overridden" });
  assert.equal(out([{ law: "waiver", citation: "Act 8" }]).ok, true);
});

test("no measure only where a judgment alone is in the way", () => {
  const judged: rq.Takes = { kind: "judgment", beside: [], span: null };
  const list: rq.RuleList = {
    ...steps,
    excepted: [],
    questions: [named("covers"), named("kept"), named("fair", judged)],
    kept: { all: [{ question: "kept" }, { question: "fair" }] },
  };
  const is = (reads: Record<string, Three>) => work(list, given(reads)).states.is;
  assert.equal(is({ covers: "yes", kept: "yes" }), "no_measure");
  assert.equal(is({ covers: "yes" }), "undetermined");
  assert.equal(is({ covers: "yes", kept: "no" }), "not_followed");
  assert.equal(is({ covers: "no" }), "asked_nothing");
});

test("every order of laying gives the same, and what is malformed is refused", () => {
  const v = (id: string, words: string, day: string) =>
    laid(id, "minutes", words, { doc: { document: `minutes ${day}` } });
  const contract = (id: string, sum: string) => laid(id, "contract", `Total price: ${sum}`, { doc: { document: id } });
  const parts = {
    amount: [
      contract("a", "$72,000"),
      contract("b", "$72,000.00"),
      contract("c", "$48,000"),
      laid("r", "report", "$1"),
    ],
    vote: [
      v("x", "approved 24 February 2026", "2026-02-24"),
      v("y", "10 February 2026: motion failed", "2026-02-10"),
      v("z", "item 5", "2026-01-13"),
    ],
    looks: [look({ without: ["2026-02-10"] }), look({ id: "other", items: { "2026-01-13": "24-118" } })],
  };
  const orders2 = <T>(all: readonly T[]): T[][] =>
    all.length < 2 ? [[...all]] : all.flatMap((x, i) => orders2(all.toSpliced(i, 1)).map((rest) => [x, ...rest]));
  const at = (amount: rq.Laid[], vote: rq.Laid[], looks: rq.RecordLooked[], turned: boolean) => {
    const all = [
      answer("amount", { laid: amount }),
      answer("vote", { laid: vote, looks }),
      answer("emergency", { looks: [orders()] }),
    ];
    return work(contracts(), turned ? all.reverse() : all);
  };
  const first = at(parts.amount, parts.vote, parts.looks, false);
  for (const amount of orders2(parts.amount))
    for (const vote of orders2(parts.vote))
      for (const looks of orders2(parts.looks)) assert.deepEqual(at(amount, vote, looks, true), first);

  const refused = (answers: rq.AnswerGiven[], method?: string) => {
    const r = rq.workOut({ list: contracts(), answers, stands, by }, method);
    return r.ok ? null : r.code;
  };
  const one = answer("amount", { laid: [contract("a", "$1")] });
  assert.equal(refused([one, answer("amount")]), "answers_malformed");
  assert.equal(refused([answer("weight")]), "answers_malformed");
  assert.equal(refused([one, answer("vote", { looks: [look({ id: "a" })] })]), "answers_malformed");
  assert.equal(refused([one], "civicsmith-outcome/0"), "outcome_method_unknown");
});

test("two teams' answers side by side", () => {
  const at = (sum: string | null, voted: boolean, over = {}) =>
    work(
      contracts(),
      [
        ...(sum ? [answer("amount", { laid: [laid("a", "contract", `Total price: ${sum}`)] })] : []),
        ...(voted
          ? [answer("vote", { laid: [laid("v", "minutes", "approved 24 February 2026")] })]
          : [answer("vote", { looks: [look()] })]),
      ],
      over,
    );
  assert.deepEqual(rq.setBeside(at("$72,000", true), at("$90,000", true)), { is: "same" });
  assert.deepEqual(rq.setBeside(at("$72,000", true), at(null, true)), {
    is: "one_knows_more",
    first: [{ question: "amount" }],
    second: [],
  });
  const differ = rq.setBeside(at("$72,000", true), at(null, false, { stands: { binds: no } }));
  assert.ok(differ.is === "differ");
  assert.deepEqual(
    differ.on.map((d) => [d.needs, d.first.reads, d.second.reads]),
    [
      ["binds", "yes", "no"],
      [{ question: "vote" }, "yes", "no"],
    ],
  );
  assert.deepEqual(rq.setBeside(at("$72,000", true), { ...at("$72,000", true), version: 2 }), { is: "not_alike" });
  const day = asking({ kind: "judgment", beside: ["on"], span: null }, { settledBy: [] }, [
    { ...named("on"), takes: { kind: "day", test: null, called: [] } },
  ]);
  const on = (d: string) => work(day, [answer("on", { laid: [laid("p", "paper", d)] })]);
  assert.equal(rq.setBeside(on("3 March 2026"), on("4 March 2026")).is, "differ");
});
