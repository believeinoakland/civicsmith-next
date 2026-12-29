// The fixed steps from the answers to what is stated (rule: the outcome). All the ways that what isn't known may be are
// held in one reduced decision diagram: a thing stands in it if, and only if, two ways that are alike in all else come to
// different ends by it. So no way is counted out one by one, and what makes no difference isn't there.
import type {
  Asked,
  AskedNothing,
  Day,
  Missing,
  Needed,
  NotReadCode,
  OutcomeKind,
  QuestionRead,
  RuleList,
  RuleQuestion,
  Stated,
  StoodRead,
  Told,
  Turn,
  Worked,
} from "../contract.ts";
import { daysBetween } from "./days.ts";
import { type Diagram, diagrams, within } from "./diagram.ts";
import { type Rests, restOf } from "./rests.ts";
import { inOrder } from "./told.ts";

type Known = { readonly reads: "yes" | "no" | "not_known"; readonly why: readonly NotReadCode[] };
const known = (reads: "yes" | "no"): Known => ({ reads, why: [] });
const unknown = (why: NotReadCode): Known => ({ reads: "not_known", why: [why] });

/** Whether a law was in force: what the record says, held beside the days on which the list knows its wording to have
 *  been, which can take an answer away and never give one. */
// canon:k1g17w — A determination reads each norm it names as in force at the date of the act
function inForce(
  said: Told | undefined,
  stood: { readonly from: Day | null; readonly to: Day | null },
  act: Asked["by"]["act"],
  untold: "rule_untold" | "law_untold",
): Known {
  if (!act) return unknown("act_undated");
  if (!said || said.reads === "not_known") return unknown(untold);
  const { from, to } = stood;
  const outside = (from !== null && act.first < from) || (to !== null && act.last > to);
  const inside = from !== null && to !== null && act.last >= from && act.first <= to;
  return (said.reads === "yes" ? outside : inside) ? unknown(untold) : known(said.reads);
}

/** Everything the steps are taken by, each known or not. */
type Taken = {
  readonly list: RuleList;
  readonly inForce: Known;
  readonly binds: Known;
  readonly overridden: Known;
  readonly laws: ReadonlyMap<string, Known>;
  readonly reads: readonly QuestionRead[];
};
type Thing = { readonly needs: Needed; readonly known: Known };

/** The things in the order in which they are named: the rule's own, the questions, the other laws. */
const things = (t: Taken): readonly Thing[] => [
  { needs: "in_force", known: t.inForce },
  { needs: "binds", known: t.binds },
  { needs: "overridden", known: t.overridden },
  ...t.reads.map((r) => ({
    needs: { question: r.question },
    known: { reads: r.reads === "day_only" ? ("not_known" as const) : r.reads, why: r.why },
  })),
  ...[...t.laws].map(([law, k]) => ({ needs: { law }, known: k })),
];
const keyOf = (n: Needed) => JSON.stringify(n);

/** What the steps were taken by: of each step up to the one that ended it, what made it so. */
function restsOn(t: Taken, named: readonly Thing[]): readonly Needed[] {
  const single = ({ needs, known: k }: Thing): Rests => {
    const own = new Set([keyOf(needs)]);
    return { yes: k.reads === "no" ? null : own, no: k.reads === "yes" ? null : own };
  };
  const by = new Map(named.map((x) => [keyOf(x.needs), single(x)]));
  const of = (question: string) => by.get(keyOf({ question })) as Rests;
  const found = new Set<string>([keyOf("in_force")]);
  const add = (...sets: (ReadonlySet<string> | null)[]) => {
    for (const s of sets) for (const x of s ?? []) found.add(x);
  };
  const steps = () => {
    if (t.inForce.reads === "no") return;
    found.add(keyOf("binds"));
    if (t.binds.reads === "no") return;
    if (t.list.covers) {
      const covers = restOf(t.list.covers, of);
      add(covers.no, covers.yes);
      if (covers.yes === null) return;
    }
    const kept = restOf(t.list.kept, of);
    add(kept.yes, kept.no);
    if (kept.no === null) return;
    const each = t.list.excepted.map((e): Rests => {
      const when = restOf(e.when, of);
      if (e.by === null) return when;
      const law = by.get(keyOf({ law: e.by })) as Rests;
      const no = [when.no, law.no].filter((s) => s !== null);
      return {
        yes: when.yes && law.yes ? new Set([...when.yes, ...law.yes]) : null,
        no: no.length > 0 ? new Set(no.flatMap((s) => [...s])) : null,
      };
    });
    add(...each.map((x) => x.yes));
    if (each.every((x) => x.no !== null)) add(...each.map((x) => x.no));
  };
  steps();
  const bare = new Set(t.reads.filter((r) => r.shown.length === 0).map((r) => keyOf({ question: r.question })));
  return named.map((x) => x.needs).filter((n) => found.has(keyOf(n)) && !bare.has(keyOf(n)));
}

const questionOf = (n: Needed): string | null => (typeof n === "object" && "question" in n ? n.question : null);

/** The steps from whether the act is covered on, as a diagram. */
function actSteps(
  d: Diagram,
  covers: ReturnType<Diagram["free"]>,
  kept: typeof covers,
  holds: readonly (typeof covers)[],
) {
  const excepted = holds.reduce((sum, h) => d.choose(sum, d.yes, h), d.no);
  const nothing = d.end("asked_nothing");
  return d.choose(
    covers,
    d.choose(kept, d.end("followed"), d.choose(excepted, nothing, d.end("not_followed"))),
    nothing,
  );
}

/** Takes the steps, and returns what is stated. */
// canon:0bwqpp — What a norm turns on is asked in one published list of questions, the same for everybody
// canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
function state(t: Taken): Stated {
  const named = things(t);
  const d = diagrams();
  const nodes = new Map(
    named.map(({ needs, known: k }, v) => [
      keyOf(needs),
      k.reads === "not_known" ? d.free(v) : k.reads === "yes" ? d.yes : d.no,
    ]),
  );
  type Node = ReturnType<Diagram["free"]>;
  const of = (needs: Needed) => nodes.get(keyOf(needs)) as Node;
  const turn = (x: Turn) => d.turn(x, (question) => of({ question }));
  const covers = t.list.covers ? turn(t.list.covers) : d.yes;
  const kept = turn(t.list.kept);
  const holds = t.list.excepted.map((e) => d.choose(turn(e.when), e.by === null ? d.yes : of({ law: e.by }), d.no));
  const nothing = d.end("asked_nothing");
  const act = actSteps(d, covers, kept, holds);
  const bound = d.choose(of("in_force"), d.choose(of("binds"), act, nothing), nothing);
  const all = within(d.choose(of("overridden"), d.end("none"), bound));
  const on = [...all.on].sort((a, b) => a - b).map((v) => named[v] as Thing);

  const rests = restsOn(t, named);
  const matters = new Set(on.map((x) => keyOf(x.needs)));
  const bothWays = rests.flatMap((n) => {
    const read = t.reads.find((r) => r.question === questionOf(n));
    return read && !matters.has(keyOf(n)) && new Set(read.shown.map((s) => s.reads)).size > 1 ? [read.question] : [];
  });
  const compared = within(act).ends;
  const beside = t.binds.reads !== "yes" && t.inForce.reads === "yes" && t.overridden.reads === "no";
  const alone = beside && compared.size === 1 ? [...compared][0] : null;
  const compares = alone === "followed" ? "as_it_asks" : alone === "not_followed" ? "not_as_it_asks" : null;
  const base = { restsOn: rests, bothWays, compares } as const;

  if (on.length === 0) {
    const is = [...all.ends][0];
    if (is === "followed" || is === "not_followed") return { ...base, is };
    const may = (...steps: readonly Node[]) => steps.reduce((sum, s) => d.choose(sum, s, d.no), d.yes) !== d.no;
    const not = (n: Node) => d.choose(n, d.no, d.yes);
    const reached = [of("in_force"), of("binds")];
    const because: AskedNothing[] = [];
    if (may(not(of("in_force")))) because.push("not_in_force");
    if (may(of("in_force"), not(of("binds")))) because.push("not_bound");
    if (may(...reached, not(covers))) because.push("not_covered");
    for (const [i, e] of t.list.excepted.entries())
      if (may(...reached, covers, not(kept), holds[i] as Node)) because.push({ excepted: e.exception });
    return { ...base, is: "asked_nothing", because };
  }
  const judged = on.flatMap((x) => {
    const q = t.list.questions.find((one) => one.question === questionOf(x.needs));
    return q?.takes.kind === "judgment" ? [{ question: q.question, days: spanOf(t, q) }] : [];
  });
  if (judged.length === on.length) return { ...base, is: "no_measure", judgments: judged };
  return { ...base, is: "undetermined", missing: on.map((x) => missingOf(t, x)) };
}

/** The days counted between the two readings that a judgment names, where each is one day. */
function spanOf(t: Taken, q: RuleQuestion): number | null {
  if (q.takes.kind !== "judgment" || !q.takes.span) return null;
  const day = (key: string): Day | null => {
    const read = t.reads.find((r) => r.question === key);
    const days = new Set(read?.reads === "not_known" ? [] : read?.shown.map((s) => s.day));
    return days.size === 1 ? ([...days][0] ?? null) : null;
  };
  const [from, to] = [day(q.takes.span.from), day(q.takes.span.to)];
  return from && to ? daysBetween(from, to) : null;
}

function missingOf(t: Taken, { needs, known: k }: Thing): Missing {
  const q = t.list.questions.find((x) => x.question === questionOf(needs));
  const read = t.reads.find((r) => r.question === questionOf(needs));
  const absence = q && "absence" in q.takes ? q.takes.absence : null;
  const kinds = [...(q?.settledBy ?? []), ...(absence ? [absence.each, absence.listed, absence.keeper?.by] : [])];
  const calls = [...new Set(kinds.flatMap((s) => (s ? [s.calls] : [])))];
  return { needs, why: inOrder(k.why), days: read?.missing ?? [], calls };
}

/** Works out what is stated from how the questions read and how the rule stood; or that another rule, in which no
 *  exception of the list stands, overrode it. */
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
// canon:qqqxdc — A norm without a published list gets no outcome: its words stand beside the facts
export function stated(
  { list, stands, by }: Asked,
  reads: readonly QuestionRead[],
): Pick<Worked, "states" | "stood"> | "rule_overridden" {
  const { overriding, binds } = stands;
  if (overriding?.some((o) => !list.excepted.some((e) => e.by !== null && e.by === o.law))) return "rule_overridden";
  const taken: Taken = {
    list,
    inForce: inForce(stands.inForce, list.rule.stood, by.act, "rule_untold"),
    binds: !by.act ? unknown("act_undated") : binds.reads === "not_known" ? unknown("rule_untold") : known(binds.reads),
    overridden: overriding ? known("no") : unknown(by.act ? "rule_untold" : "act_undated"),
    laws: new Map(
      list.laws.map((l) => {
        const said = Object.hasOwn(stands.laws, l.law) ? stands.laws[l.law] : undefined;
        return [l.law, inForce(said, l.stood, by.act, "law_untold")] as const;
      }),
    ),
    reads,
  };
  const stood: StoodRead[] = [
    { needs: "in_force", reads: taken.inForce.reads },
    { needs: "binds", reads: taken.binds.reads },
    { needs: "overridden", reads: taken.overridden.reads },
    ...[...taken.laws].map(([law, k]) => ({ needs: { law }, reads: k.reads })),
  ];
  return { states: state(taken), stood };
}

type Turning = Pick<RuleList, "covers" | "kept" | "excepted"> & {
  readonly questions: readonly {
    readonly question: string;
    readonly takes: { readonly kind: RuleQuestion["takes"]["kind"] };
  }[];
};
/** Which words without a measure are taken as if a document could answer them: none, as it is; `all`; or those of
 *  `covers` and the exceptions, though the same words stand in `kept` too. */
type Answered = "none" | "all" | "outside_kept";

/** A list's turns as diagrams, whatever the documents say. `level` tells of a thing whether a document answers it (0), a
 *  judgment would (1), or the list leaves it open (2). */
function laidOut(list: Turning, answered: Answered) {
  const d = diagrams();
  // What a document answers comes first, so that beneath it stands only what nobody answers. A judgment is there twice.
  const levels = { judgment: 1, open: 2 } as Partial<Record<string, number>>;
  const inTurn = list.questions.flatMap(({ question, takes: { kind } }) => {
    const level = levels[kind] ?? 0;
    return level === 1
      ? [
          { question, level },
          { question, level: 0 },
        ]
      : [{ question, level }];
  });
  inTurn.sort((a, b) => a.level - b.level);
  const turn = (x: Turn, isAnswered: boolean) =>
    d.turn(x, (question) => {
      const places = inTurn.flatMap((q, v) => (q.question === question ? [v] : []));
      const v = isAnswered ? places[0] : places.at(-1);
      return v === undefined ? d.no : d.free(v);
    });
  const covers = list.covers ? turn(list.covers, answered !== "none") : d.yes;
  const kept = turn(list.kept, answered === "all");
  const holds = list.excepted.map((e) => turn(e.when, answered !== "none"));
  return { d, covers, kept, holds, level: (v: number) => inTurn[v]?.level };
}
type Laid = ReturnType<typeof laidOut>;

/** What is left where the documents have answered all they can, in each way they can. */
function leftOpen(from: Laid["kept"], level: Laid["level"]): ReadonlySet<Laid["kept"]> {
  const [seen, left] = [new Set<Laid["kept"]>(), new Set<Laid["kept"]>()];
  const walk = (n: Laid["kept"]) => {
    if (seen.has(n)) return;
    seen.add(n);
    if ("end" in n || level(n.on) !== 0) left.add(n);
    else {
      walk(n.yes);
      walk(n.no);
    }
  };
  walk(from);
  return left;
}

/** The outcomes that a list's questions can lead to, whatever the documents say: for the check that its examples end
 *  each way. */
export function reachable(list: Turning, answered: Answered = "none"): ReadonlySet<OutcomeKind> {
  const { d, covers, kept, holds, level } = laidOut(list, answered);
  const out = new Set<OutcomeKind>(["undetermined"]);
  for (const n of leftOpen(actSteps(d, covers, kept, holds), level))
    if ("end" in n) out.add(n.end as OutcomeKind);
    else if ([...within(n).on].every((v) => level(v) === 1)) out.add("no_measure");
  return out;
}

/** Whether an act can come to `asked_nothing` with a list's exception, by its place, among the reasons: only then can an
 *  example show it. */
export function canExcuse(list: Turning, exception: number, answered: Answered = "none"): boolean {
  const { d, covers, kept, holds, level } = laidOut(list, answered);
  const excused = d.choose(covers, d.choose(kept, d.no, holds[exception] ?? d.no), d.no);
  const steps = d.choose(excused, d.end("excused"), actSteps(d, covers, kept, holds));
  return [...leftOpen(steps, level)].some((n) => {
    const { ends } = within(n);
    return ends.has("excused") && [...ends].every((e) => e === "excused" || e === "asked_nothing");
  });
}
