// Running the detectors: every current version, by the scheduler, over the standing facts held, each result held apart
// until a project reads it. A subject's facts, and the population it is measured against, go through the one rule of what
// counts in a sum; nobody is there to choose, so what a member would have to settle makes the subject undetermined.
import { evaluate, type Figure, type Recipe, type TableInput } from "@civicsmith/found-calc";
import { comparePeriods } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type Instant, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql, transact } from "@civicsmith/kernel-store";
import { entityOf } from "@civicsmith/substrate-entities";
import { factsListed, type MoneyFact, type MoneyFactId, moneyMoved, setsIncluding } from "@civicsmith/substrate-money";
import type { CheckParameter, Noticed, Population } from "../contract.ts";
import { NOTHING_CHOSEN } from "./chosen.ts";
import { PRODUCED_BY } from "./declare.ts";
import { currentVersions } from "./detectors.ts";
import { accept, must } from "./outcome.ts";
import { Reading, type Stated } from "./reading.ts";
import { asJson, json, text } from "./shapes.ts";
import { runIn, type SumsState } from "./state.ts";
import { axesOf, sumRefused, type Taken, take } from "./sums.ts";
import { DETECTOR_RESULT, DETECTOR_VERSION, DETECTORS_RUN } from "./tables.ts";

/** The consumer's phase, after the kernel's own, and its budget for one run. */
const PHASE = 60;
const BUDGET_MS = 1000;
/** How many facts are asked of money at a time. */
const FACTS_PAGE = 1000;

/** The fields each fact is bound to a recipe with. */
const FACT_FIELDS: TableInput["fields"] = [
  { name: "fact", type: "string" },
  { name: "amount", type: "number" },
  { name: "currency", type: "string" },
  { name: "kind", type: "string" },
  { name: "phase", type: "string" },
  { name: "stage", type: "string" },
  { name: "basis", type: "string" },
  { name: "period", type: "string" },
  { name: "payer", type: "string" },
  { name: "payee", type: "string" },
];

/** A result as its row holds it: the version and when it was found stand in columns of their own. */
export type HeldNoticed = Omit<Noticed, "version" | "found">;

/** A held figure as the amount cell a recipe reads: the figure itself, already read and held as canonical decimals, so it
 *  is never read again as text in any locale; its currency stands in its own field. */
// canon:xn3q5q — A figure two locales would read differently, with no locale stated, is undetermined
function amountCell(figure: MoneyFact["figure"]): JsonValue {
  const { asRead: _read, unit: _unit, currency: _currency, ...amount } = figure;
  return amount as unknown as JsonValue;
}

/** A figure, by the state of it that counts, as a row of the table a recipe reads; what that state leaves open, another
 *  may state. */
const boundFact = (figure: Stated, fact: MoneyFact): { readonly [field: string]: JsonValue } => ({
  fact: fact.id,
  amount: amountCell(fact.figure),
  currency: fact.figure.currency ?? "",
  kind: fact.kind,
  phase: fact.phase,
  stage: fact.stage ?? "",
  basis: figure.basis,
  period: figure.periodKey ?? "undetermined",
  payer: figure.end("payer") ?? "",
  payee: figure.end("payee") ?? "",
});

/** A subject of a run: the figures it groups within one set of the summation rule's axes, and the part of the population
 *  that lies in the same, or can't be told not to. `among` names that part. */
type Subject = {
  readonly subject: string;
  readonly figures: ReadonlySet<Stated>;
  readonly among: string;
  readonly population: readonly Stated[];
};

/** Whether a figure whose period isn't placed, or whose bounds aren't known, may lie in a group's period: it can't be told
 *  that it doesn't. */
// canon:8ghvb1 — Undetermined is a first-class answer
function mayLieIn(figure: Stated, group: Stated): boolean {
  const [one, other] = [figure.period?.period ?? null, group.period?.period ?? null];
  if (one === null) return true;
  if (other === null) return false;
  const compared = comparePeriods(one, other);
  return "refused" in compared || compared.same !== "no";
}

/** Adds to the list under a key. */
function put<K, V>(lists: Map<K, V[]>, key: K, value: V): void {
  const list = lists.get(key);
  if (list === undefined) lists.set(key, [value]);
  else list.push(value);
}

/** What each figure of a population is grouped under: itself; each set that includes a state of it; each contract it
 *  concerns; or who was paid, a payee that is a person never a subject. */
// canon:qqdv3m — A detector's subject is never a person, and no result says "violation", "breach", "conflict" or "suspicious"
function groupedUnder(
  state: SumsState,
  ctx: CallContext,
  { subject }: Population,
  reading: Reading,
  figures: readonly Stated[],
): (figure: Stated) => readonly string[] {
  if (subject === "fact") return ({ ids }) => ids.slice(0, 1);
  if (subject === "set") {
    const sets = new Map<Stated, Set<string>>();
    for (const { set, facts } of setsIncluding(
      state.money,
      ctx,
      figures.flatMap(({ ids }) => ids),
    ))
      for (const figure of reading.figuresOf(facts)) sets.set(figure, (sets.get(figure) ?? new Set()).add(set));
    return (figure) => [...(sets.get(figure) ?? [])];
  }
  const kinds = new Map<string, string | null>();
  const kindOf = (id: string): string | null => {
    const known = kinds.get(id);
    if (known !== undefined) return known;
    const entity = entityOf(state.entities, ctx, id);
    const kind = entity.ok ? entity.value.kind : null;
    kinds.set(id, kind);
    return kind;
  };
  if (subject === "contract")
    return ({ states }) =>
      [...new Set(states.flatMap(({ fact }) => fact.concerns as readonly string[]))].filter(
        (id) => kindOf(id) === "contract",
      );
  return (figure) => {
    const payee = figure.end("payee");
    const kind = payee === null ? null : kindOf(payee);
    return payee === null || kind === null || kind === "person" ? [] : [payee];
  };
}

/** The population's subjects, in one order that stays, each with the figures it groups within one kind, phase or stage,
 *  basis, currency and period, as a sum must; a figure whose period isn't placed is grouped with no other. */
// canon:hjgryg — A total is given only within one kind, phase or stage, basis, currency and period
function subjectsOf(
  state: SumsState,
  ctx: CallContext,
  population: Population,
  reading: Reading,
  figures: readonly Stated[],
): readonly Subject[] {
  const under = groupedUnder(state, ctx, population, reading, figures);
  // Of one set of axes, by its period, and apart those that may lie in more than one.
  const placed = new Map<string, Stated[]>();
  const loose = new Map<string, Stated[]>();
  const of = figures.map((figure) => {
    const axes = axesOf(figure);
    const among = JSON.stringify([axes, figure.periodKey ?? ["undetermined", figure.ids[0] ?? ""]]);
    if (figure.isSettled) put(placed, among, figure);
    else put(loose, axes, figure);
    return { figure, axes, among };
  });
  const groups = new Map<string, Subject & { readonly figures: Set<Stated> }>();
  const populations = new Map<string, readonly Stated[]>();
  for (const { figure, axes, among } of of)
    for (const subject of under(figure)) {
      const key = JSON.stringify([subject, among]);
      const within =
        populations.get(among) ??
        (figure.isSettled
          ? [...(placed.get(among) ?? []), ...(loose.get(axes) ?? []).filter((one) => mayLieIn(one, figure))]
          : of
              .filter((one) => one.axes === axes && (one.figure === figure || mayLieIn(one.figure, figure)))
              .map((one) => one.figure));
      populations.set(among, within);
      const group = groups.get(key) ?? { subject, figures: new Set<Stated>(), among, population: within };
      group.figures.add(figure);
      groups.set(key, group);
    }
  return [...groups.entries()].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, group]) => group);
}

type Result = {
  readonly key: string;
  readonly noticed: HeldNoticed;
  readonly undetermined: string | null;
  readonly rests: readonly MoneyFactId[];
};

/** A subject's result under a version: noticed where the comparison answers "higher" and its ratio or share has a
 *  denominator that is a figure other than zero; undetermined, with why, where what it reads can't be taken together, or
 *  `found/calc` refuses the evaluation or cannot settle it; `null` where the condition raises nothing, or none of the
 *  subject's facts counts. `taken` is what it reads, taken together: the population's facts, where the condition reads
 *  them, else the subject's own. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:qpafme — Where the states of a figure differ in amount, a detector notices nothing and counts the case as undetermined
function evaluateSubject(version: Row, { subject, figures }: Subject, reading: Reading, taken: Taken): Result | null {
  const recipe = json<Recipe>(version.condition);
  const inputs = [...taken.read].sort();
  const detector = text(version.detector);
  const counted = taken.counted.filter(({ figure }) => figures.has(figure));
  // A single figure is named by the state of it that counts.
  const of = subject.startsWith("MNY-") ? (counted[0]?.fact.id ?? subject) : subject;
  const key = sha256(canonicalJson({ detector, version: Number(version.version), subject: of, inputs }));
  const shown = (figure: unknown) => canonicalJson(asJson(figure) ?? null);
  const result = (derivation: string, undetermined: string | null): Result => ({
    key,
    noticed: {
      check: detector,
      subject: of as Id<string>,
      derivation: `${text(version.derivation)};${derivation}`,
      denominator: text(version.denominator),
      facts: inputs,
      level: "meaning" as const,
    },
    undetermined,
    rests: reading.withAdjusted(inputs),
  });
  const undetermined = (why: string) => result(`undetermined=${why}`, why);
  const refused = sumRefused(taken, "none_counts");
  if (refused !== null && refused !== "none_counts") return undetermined(refused);
  if (counted.length === 0) return null;
  const table = (rows: Taken["counted"]): TableInput => ({
    fields: FACT_FIELDS,
    rows: rows.map(({ figure, fact }) => boundFact(figure, fact)),
  });
  const bindings: Record<string, TableInput | Figure> = { facts: table(counted), population: table(taken.counted) };
  for (const parameter of json<CheckParameter[]>(version.parameters))
    bindings[parameter.name] = parameter.value as Figure;
  const evaluated = evaluate(recipe, bindings, {});
  if (!evaluated.ok) return undetermined(evaluated.code);
  if (typeof evaluated.result === "object" && "undetermined" in evaluated.result)
    return undetermined(evaluated.result.why);
  if (evaluated.result !== "higher") return null;
  const output = recipe.steps.find((step) => step.as === recipe.output);
  const first = output?.op === "compare" ? output.a : null;
  const ratio = evaluated.trace.find((step) => step.step === first)?.output;
  if (ratio === undefined || typeof ratio !== "object" || !("denominator" in ratio)) return null;
  const denominator = ratio.denominator;
  if ("undetermined" in denominator) return undetermined(denominator.why);
  if ("value" in denominator && /^0*\.?0*$/.test(denominator.value)) return undetermined("division_by_zero");
  return result(
    `ratio=${shown(ratio.value)};numerator=${shown(ratio.numerator)};denominator=${shown(denominator)}`,
    null,
  );
}

/** Every standing fact that the scheduler's context sees, which is every one, each with its period read afresh. */
function standingFacts(state: SumsState, ctx: CallContext): readonly MoneyFact[] {
  const facts: MoneyFact[] = [];
  let after: string | null = null;
  do {
    const page: ReturnType<typeof factsListed> = factsListed(state.money, ctx, after, FACTS_PAGE);
    const { items, next } = must(page, "a page of money's facts");
    for (const fact of items) facts.push(fact);
    after = next;
  } while (after !== null);
  return facts;
}

/** Whether the detectors must run: one was defined since their last run, or what money holds has moved since then, a
 *  fiscal year that places a period included; or detectors are held and have never run in this copy. */
function mustRun(state: SumsState): boolean {
  if (state.rows(sql`SELECT 1 AS held FROM ${DETECTOR_VERSION} LIMIT 1`).length === 0) return false;
  const [last] = state.rows(sql`SELECT moved, defined FROM ${DETECTORS_RUN}`);
  return last === undefined || Number(last.defined) === 1 || last.moved !== moneyMoved(state.money, state.whole);
}

/** Runs every detector's current version over the facts held and holds each result once, from when it was first raised;
 *  one that answers otherwise now over the same facts is held anew. A result its subject no longer raises, or of a
 *  version no longer current, is removed. Stops at its budget, leaving the run due. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
function runDetectors(state: SumsState, ctx: CallContext, began: number): void {
  const kept = new Set<string>();
  // Read before the facts are, so that what moves after brings on the next run.
  const moved = moneyMoved(state.money, state.whole);
  const reading = new Reading(state, ctx, standingFacts(state, ctx));
  const all = reading.figuresOf(reading.restsOn).filter(({ states }) => states.length > 0);
  for (const version of currentVersions(state)) {
    if (state.nowMs() - began > BUDGET_MS) return;
    const population = json<Population>(version.population);
    const figures = all.filter(
      ({ states: [first] }) =>
        first !== undefined &&
        (population.kinds?.includes(first.fact.kind) ?? true) &&
        (population.phases?.includes(first.fact.phase) ?? true),
    );
    const isOverAll = json<Recipe>(version.condition).inputs.some(({ name }) => name === "population");
    const populations = new Map<string, Taken>();
    for (const subject of subjectsOf(state, ctx, population, reading, figures)) {
      const reads = isOverAll ? subject.population : [...subject.figures];
      const known = isOverAll ? populations.get(subject.among) : undefined;
      const taken =
        known ??
        take(
          state,
          reading,
          reads.flatMap(({ ids }) => ids),
          NOTHING_CHOSEN,
        );
      if (isOverAll) populations.set(subject.among, taken);
      const result = evaluateSubject(version, subject, reading, taken);
      if (result === null) continue;
      kept.add(result.key);
      must(
        transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
          runIn(
            tx,
            sql`INSERT INTO ${DETECTOR_RESULT} (result_key, detector, version, subject, noticed, undetermined, rests, made_at) VALUES (${result.key}, ${text(version.detector)}, ${Number(version.version)}, ${result.noticed.subject}, ${canonicalJson(result.noticed as unknown as JsonValue)}, ${result.undetermined}, ${canonicalJson(result.rests as unknown as JsonValue)}, ${state.now()}) ON CONFLICT (result_key) DO UPDATE SET noticed = excluded.noticed, undetermined = excluded.undetermined, made_at = excluded.made_at WHERE noticed IS NOT excluded.noticed`,
          );
          return accept(true);
        }),
        "a detector's result",
      );
    }
  }
  must(
    transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
      for (const row of runIn(tx, sql`SELECT result_key FROM ${DETECTOR_RESULT}`))
        if (!kept.has(text(row.result_key)))
          runIn(tx, sql`DELETE FROM ${DETECTOR_RESULT} WHERE result_key = ${text(row.result_key)}`);
      runIn(
        tx,
        sql`INSERT INTO ${DETECTORS_RUN} (one, moved, defined) VALUES (1, ${moved}, 0) ON CONFLICT (one) DO UPDATE SET moved = excluded.moved, defined = 0`,
      );
      return accept(true);
    }),
    "the detectors' run",
  );
}

/** The consumer `money-detectors`: due while the detectors must run (`mustRun`). */
export function detectorsConsumer(state: SumsState): ConsumerSpec {
  const due = (now: Instant) => (mustRun(state) ? now : null);
  return {
    name: "money-detectors",
    phase: must(parsePhase(PHASE), "the detectors' phase"),
    wake: due,
    due,
    run: async (ctx) => {
      runDetectors(state, ctx, state.nowMs());
      return { endedRows: false };
    },
    holdsItself: false,
  };
}
