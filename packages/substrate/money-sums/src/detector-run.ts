// Running the detectors: every current version, by the scheduler, over the standing facts held, each result held apart
// until a project reads it. A subject's facts, and the population it is measured against, go through the one rule of what
// counts in a sum; nobody is there to choose, so what a member would have to settle makes the subject undetermined.
import { evaluate, type Figure, type Recipe, type TableInput } from "@civicsmith/found-calc";
import { comparePeriods } from "@civicsmith/found-civil-time";
import { canonicalJson, type Id, type Instant, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql, type Transaction, transact } from "@civicsmith/kernel-store";
import { entityOf } from "@civicsmith/substrate-entities";
import { factsListed, type MoneyFact, type MoneyFactId, moneyMoved, setsIncluding } from "@civicsmith/substrate-money";
import type { Noticed, Population } from "../contract.ts";
import { NOTHING_CHOSEN } from "./chosen.ts";
import { PRODUCED_BY } from "./declare.ts";
import { currentVersions, type HeldParameter, isStatedWhole } from "./detectors.ts";
import { accept, must } from "./outcome.ts";
import { Reading, type Stated } from "./reading.ts";
import { asJson, json, text } from "./shapes.ts";
import { runIn, type SumsState } from "./state.ts";
import { axesOf, judgedAmong, sumRefused, type Taken, take, unsaidIn } from "./sums.ts";
import { DETECTOR_RESULT, DETECTOR_VERSION, DETECTORS_RUN } from "./tables.ts";

/** The consumer's phase, after the kernel's own. */
const PHASE = 60;
/** How long one firing evaluates, once it has read the facts, before it leaves its run due: the scheduler's own budget is
 *  shared by every consumer. */
// canon:cmsynw — At a firing the due consumers run in registry order while the budget lasts, then the alarm is set outright
const BUDGET_MS = 3000;
/** How many facts are asked of money at a time. */
const FACTS_PAGE = 1000;
/** How much is evaluated in one go, in facts gone over, and how many of these a subject costs by itself. */
const SLICE_FACTS = 10_000;
const SUBJECT_FACTS = 50;

/** Lets whatever else waits on this object go first; and the clock moves only then. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
// canon:0c8ee4 — The clock does not move during synchronous work, only at the next await, so a Worker cannot time its own compute
const pause = (): Promise<void> => new Promise((resolve) => void platform.setTimeout(resolve, 0));
const platform = globalThis as unknown as { setTimeout(call: () => void, milliseconds: number): unknown };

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

/** What a reader has to see for a result to be shown, as its row holds it: the facts that it read and what they adjust;
 *  and what the run was told that each of these concerned, and each other fact of the subject that might be one payment
 *  with one of them but for that, where it concerned anything. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export type HeldRests = {
  readonly facts: readonly MoneyFactId[];
  readonly concerned: readonly (readonly [MoneyFactId, readonly Id<string>[]])[];
};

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

/** A subject of a run: the figures it groups within one set of the summation rule's axes, by a key that puts the groups
 *  in an order that stays; the part of the population that lies in the same, or can't be told not to, which `among`
 *  names; and of all that the subject groups, which facts may state one payment, though nobody has said so, and the
 *  figures that concern anything, by which alone two are told apart that else might. */
type Subject = {
  readonly subject: string;
  readonly key: string;
  readonly figures: ReadonlySet<Stated>;
  readonly among: string;
  readonly population: () => readonly Stated[];
  readonly unsaid: () => readonly (readonly MoneyFactId[])[];
  readonly concerning: () => readonly Stated[];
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

/** Of the figures given, and those that they adjust, the ones that concern an event, an entity or a line. */
const concerningIn = (reading: Reading, figures: Iterable<Stated>): readonly Stated[] =>
  [...judgedAmong(reading, figures)].filter(({ states }) => states.some(({ fact }) => fact.concerns.length > 0));

/** Whether two figures might be one payment but for what they concern, as far as their kind, phase, currency and period
 *  tell: only money tells it whole, so this holds too of some that it tells apart by something else. */
function mightBeOne(a: Stated, b: Stated): boolean {
  const [one, other] = [a.states[0]?.fact, b.states[0]?.fact];
  if (one === undefined || other === undefined || one.kind !== other.kind || one.phase !== other.phase) return false;
  return one.figure.currency === other.figure.currency && (mayLieIn(a, b) || mayLieIn(b, a));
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
  const alike = new Map<string, Stated[]>();
  const of = figures.map((figure) => {
    const axes = axesOf(figure);
    const among = JSON.stringify([axes, figure.periodKey ?? ["undetermined", figure.ids[0] ?? ""]]);
    if (figure.isSettled) put(placed, among, figure);
    else put(loose, axes, figure);
    put(alike, axes, figure);
    return { figure, axes, among };
  });
  const groups = new Map<string, Subject & { readonly figures: Set<Stated> }>();
  const whole = new Map<string, Stated[]>();
  const open = new Map<string, readonly (readonly MoneyFactId[])[]>();
  const concerning = new Map<string, readonly Stated[]>();
  for (const { figure, axes, among } of of)
    for (const subject of under(figure)) {
      put(whole, subject, figure);
      const key = JSON.stringify([subject, among]);
      const group = groups.get(key) ?? {
        subject,
        key,
        figures: new Set<Stated>(),
        among,
        population: () =>
          figure.isSettled
            ? [...(placed.get(among) ?? []), ...(loose.get(axes) ?? []).filter((one) => mayLieIn(one, figure))]
            : (alike.get(axes) ?? []).filter((one) => one === figure || mayLieIn(one, figure)),
        unsaid: () => {
          const known = open.get(subject) ?? unsaidIn(reading, whole.get(subject) ?? []);
          open.set(subject, known);
          return known;
        },
        concerning: () => {
          const known = concerning.get(subject) ?? concerningIn(reading, whole.get(subject) ?? []);
          concerning.set(subject, known);
          return known;
        },
      };
      group.figures.add(figure);
      groups.set(key, group);
    }
  return [...groups.values()].sort((a, b) => (a.key < b.key ? -1 : 1));
}

/** Facts that count, as the table a recipe reads. */
const tableOf = (rows: Taken["counted"]): TableInput => ({
  fields: FACT_FIELDS,
  rows: rows.map(({ figure, fact }) => boundFact(figure, fact)),
});

type Result = {
  readonly key: string;
  readonly grouped: string;
  readonly noticed: HeldNoticed;
  readonly undetermined: string | null;
  readonly rests: HeldRests;
};

/** A version's parameters by name, or `null` where one states nothing any more, so that the version states no
 *  threshold. */
// canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
function statedIn(state: SumsState, version: Row): Readonly<Record<string, Figure>> | null {
  if (!isStatedWhole(state, version)) return null;
  const parameters = json<readonly HeldParameter[]>(version.parameters);
  return Object.fromEntries(parameters.map(({ name, value }) => [name, value as Figure]));
}

/** A subject's result under a version: noticed where the comparison answers "higher" and its ratio or share has a
 *  denominator that is a figure other than zero; undetermined, with why, where the version states no threshold, what it reads can't be taken together, one
 *  of its facts may be one payment with a fact of the subject that another group of it holds, or `found/calc` refuses the
 *  evaluation or cannot settle it; `null` where the condition raises nothing, or none of the subject's facts counts.
 *  `taken` is what it reads, taken together: the population's facts, where the condition reads them, else the subject's
 *  own; and `population` those of it that count, as a table. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
// canon:qpafme — Where the states of a figure differ in amount, a detector notices nothing and counts the case as undetermined
// canon:2hwcny — Two amounts that two documents seem to state of one payment aren't added until a member says whether it is one or two
function evaluateSubject(
  version: Row,
  stated: Readonly<Record<string, Figure>> | null,
  { subject, key: grouped, figures, unsaid, concerning }: Subject,
  reading: Reading,
  taken: Taken,
  population: TableInput,
): Result | null {
  const recipe = json<Recipe>(version.condition);
  const isIn = (id: string) => {
    const figure = reading.figureOf(id);
    return figure !== null && figures.has(figure);
  };
  const across = unsaid().filter((facts) => facts.some(isIn) && !facts.every(isIn));
  const inputs = [...new Set([...taken.read, ...across.flat()])].sort();
  const detector = text(version.detector);
  const counted = taken.counted.filter(({ figure }) => figures.has(figure));
  // A single figure is named by the state of it that counts.
  const of = subject.startsWith("MNY-") ? (counted[0]?.fact.id ?? subject) : subject;
  const key = sha256(canonicalJson({ detector, version: Number(version.version), subject: of, inputs }));
  const shown = (figure: unknown) => canonicalJson(asJson(figure) ?? null);
  const rests = (): HeldRests => {
    const facts = reading.withAdjusted(inputs);
    // One of those that it is asked of alike.
    const own = new Map(concerningIn(reading, figures).map((one) => [`${axesOf(one)}${one.periodKey}`, one]));
    const beside =
      own.size === 0 ? [] : concerning().filter((one) => [...own.values()].some((mine) => mightBeOne(mine, one)));
    const told = [...new Set([...facts, ...beside.flatMap(({ ids }) => ids)])];
    return {
      facts,
      concerned: told.flatMap((id) => {
        const concerns = reading.fact(id)?.concerns ?? [];
        return concerns.length === 0 ? [] : [[id, concerns] as const];
      }),
    };
  };
  const result = (derivation: string, undetermined: string | null): Result => ({
    key,
    grouped,
    noticed: {
      check: detector,
      subject: of as Id<string>,
      derivation: `${text(version.derivation)};${derivation}`,
      denominator: text(version.denominator),
      facts: inputs,
      level: "meaning" as const,
    },
    undetermined,
    rests: rests(),
  });
  const undetermined = (why: string) => result(`undetermined=${why}`, why);
  const refused = sumRefused(taken, "nothing_counts");
  if (refused !== null && refused !== "nothing_counts") return undetermined(refused);
  if (counted.length === 0) return null;
  if (across.length > 0) return undetermined("one_or_two_unsaid");
  if (stated === null) return undetermined("no_threshold_stated");
  const bindings: Record<string, TableInput | Figure> = { facts: tableOf(counted), population, ...stated };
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
async function standingFacts(state: SumsState, ctx: CallContext): Promise<readonly MoneyFact[]> {
  const facts: MoneyFact[] = [];
  let after: string | null = null;
  do {
    const page: ReturnType<typeof factsListed> = factsListed(state.money, ctx, after, FACTS_PAGE);
    const { items, next } = must(page, "a page of money's facts");
    for (const fact of items) facts.push(fact);
    after = next;
    await pause();
  } while (after !== null);
  return facts;
}

/** A run under way: the text of money's `moneyMoved` as it was read when it began, and the last group that it came to,
 *  by the detector and the group's key; both empty at the start. */
type Going = { readonly moved: string; readonly detector: string; readonly grouped: string };

function runHeld(state: SumsState): { readonly isDue: boolean; readonly going: Going | null } {
  const [last] = state.rows(sql`SELECT * FROM ${DETECTORS_RUN}`);
  if (last === undefined) return { isDue: true, going: null };
  const going =
    last.going === null
      ? null
      : { moved: text(last.going), detector: text(last.detector), grouped: text(last.grouped) };
  const isDue = going !== null || Number(last.defined) === 1 || last.moved !== moneyMoved(state.money, state.whole);
  return { isDue, going };
}

/** Whether the detectors must run: one was defined since their last run began, or what money holds has moved since then, a
 *  fiscal year that places a period included; or that run is still to go on; or detectors are held and have never run in
 *  this copy. */
const mustRun = (state: SumsState): boolean =>
  state.rows(sql`SELECT 1 AS held FROM ${DETECTOR_VERSION} LIMIT 1`).length > 0 && runHeld(state).isDue;

const written = (state: SumsState, ctx: CallContext, what: string, write: (tx: Transaction) => unknown): void => {
  must(
    transact(state.store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx) => {
      write(tx);
      return accept(true);
    }),
    what,
  );
};

/** What one firing may still evaluate: counts what it goes over, lets others go first after each slice of it, and then
 *  says whether the firing must stop; so that it always gets some done. */
class Budget {
  readonly #state: SumsState;
  readonly #began: number;
  #facts = 0;

  constructor(state: SumsState) {
    this.#state = state;
    this.#began = state.nowMs();
  }

  async isSpentBy(facts: number): Promise<boolean> {
    this.#facts += facts;
    if (this.#facts < SLICE_FACTS) return false;
    this.#facts = 0;
    await pause();
    return this.#state.nowMs() - this.#began > BUDGET_MS;
  }
}

/** Evaluates a version's subjects in their order, from the one after the group given, and holds each result once, from
 *  when it was first raised; one that a group gone through raises no longer is removed. Answers the last group done where
 *  the firing must stop, else `null`. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
async function runVersion(
  state: SumsState,
  ctx: CallContext,
  version: Row,
  reading: Reading,
  all: readonly Stated[],
  after: string,
  budget: Budget,
): Promise<string | null> {
  const population = json<Population>(version.population);
  const figures = all.filter(
    ({ states: [first] }) =>
      first !== undefined &&
      (population.kinds?.includes(first.fact.kind) ?? true) &&
      (population.phases?.includes(first.fact.phase) ?? true),
  );
  const isOverAll = json<Recipe>(version.condition).inputs.some(({ name }) => name === "population");
  // What the subjects of one part of the population read in common.
  const shared = new Map<string, { readonly taken: Taken; readonly table: TableInput }>();
  const readBy = (subject: Subject) => {
    const known = isOverAll ? shared.get(subject.among) : undefined;
    if (known !== undefined) return known;
    const facts = (isOverAll ? subject.population() : [...subject.figures]).flatMap(({ ids }) => ids);
    const taken = take(state, reading, facts, NOTHING_CHOSEN);
    const read = { taken, table: tableOf(taken.counted) };
    if (isOverAll) shared.set(subject.among, read);
    return read;
  };
  const stated = statedIn(state, version);
  const results = new Map<string, Result>();
  let stopped: string | null = null;
  const subjects = subjectsOf(state, ctx, population, reading, figures);
  await pause();
  for (const subject of subjects) {
    if (subject.key <= after) continue;
    const { taken, table } = readBy(subject);
    const result = evaluateSubject(version, stated, subject, reading, taken, table);
    // Two groups that wait for one another's facts are one evaluation that can't be made.
    if (result !== null && !results.has(result.key)) results.set(result.key, result);
    if (!(await budget.isSpentBy(taken.read.length + SUBJECT_FACTS))) continue;
    stopped = subject.key;
    break;
  }
  const [detector, number] = [text(version.detector), Number(version.version)];
  written(state, ctx, "the detectors' results", (tx) => {
    for (const { key, grouped, noticed, undetermined, rests } of results.values())
      runIn(
        tx,
        sql`INSERT INTO ${DETECTOR_RESULT} (result_key, detector, version, subject, grouped, noticed, undetermined, rests, made_at) VALUES (${key}, ${detector}, ${number}, ${noticed.subject}, ${grouped}, ${canonicalJson(noticed as unknown as JsonValue)}, ${undetermined}, ${canonicalJson(rests as unknown as JsonValue)}, ${state.now()}) ON CONFLICT (result_key) DO UPDATE SET grouped = excluded.grouped, made_at = CASE WHEN noticed IS excluded.noticed THEN made_at ELSE excluded.made_at END, noticed = excluded.noticed, undetermined = excluded.undetermined, rests = excluded.rests WHERE noticed IS NOT excluded.noticed OR grouped IS NOT excluded.grouped OR rests IS NOT excluded.rests`,
      );
    for (const row of runIn(
      tx,
      sql`SELECT result_key, grouped FROM ${DETECTOR_RESULT} WHERE detector = ${detector} AND version = ${number}`,
    )) {
      const [key, grouped] = [text(row.result_key), text(row.grouped)];
      if (grouped > after && (stopped === null || grouped <= stopped) && !results.has(key))
        runIn(tx, sql`DELETE FROM ${DETECTOR_RESULT} WHERE result_key = ${key}`);
    }
  });
  return stopped;
}

/** Runs every detector's current version over the facts held, until its budget is spent: then the run goes on from there
 *  at the next firing, over the facts as they stand by then, and what moved while it was under way brings on another.
 *  Answers whether it came to its end. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
async function runDetectors(state: SumsState, ctx: CallContext): Promise<boolean> {
  let { going } = runHeld(state);
  if (going === null) {
    // Read before the facts are, so that what moves after brings on the next run, as does a detector defined after.
    const begun = { moved: moneyMoved(state.money, state.whole), detector: "", grouped: "" };
    written(state, ctx, "the detectors' run", (tx) =>
      runIn(
        tx,
        sql`INSERT INTO ${DETECTORS_RUN} (one, moved, defined, going, detector, grouped) VALUES (1, NULL, 0, ${begun.moved}, '', '') ON CONFLICT (one) DO UPDATE SET defined = 0, going = excluded.going, detector = '', grouped = ''`,
      ),
    );
    going = begun;
  }
  const reading = new Reading(state, ctx, await standingFacts(state, ctx));
  const all = reading.figuresOf(reading.restsOn).filter(({ states }) => states.length > 0);
  await pause();
  const budget = new Budget(state);
  for (const version of currentVersions(state)) {
    const detector = text(version.detector);
    if (detector < going.detector) continue;
    const after = detector === going.detector ? going.grouped : "";
    const stopped = await runVersion(state, ctx, version, reading, all, after, budget);
    if (stopped === null) continue;
    written(state, ctx, "the detectors' run", (tx) =>
      runIn(tx, sql`UPDATE ${DETECTORS_RUN} SET detector = ${detector}, grouped = ${stopped}`),
    );
    return false;
  }
  written(state, ctx, "the detectors' run", (tx) => {
    runIn(
      tx,
      sql`DELETE FROM ${DETECTOR_RESULT} WHERE (detector, version) NOT IN (SELECT detector, max(version) FROM ${DETECTOR_VERSION} GROUP BY detector)`,
    );
    runIn(tx, sql`UPDATE ${DETECTORS_RUN} SET moved = going, going = NULL, detector = NULL, grouped = NULL`);
  });
  return true;
}

/** The consumer `money-detectors`: due while the detectors must run (`mustRun`). A run that its budget stopped has ended
 *  a part of its work, so the scheduler goes on with it. */
export function detectorsConsumer(state: SumsState): ConsumerSpec {
  const due = (now: Instant) => (mustRun(state) ? now : null);
  return {
    name: "money-detectors",
    phase: must(parsePhase(PHASE), "the detectors' phase"),
    wake: due,
    due,
    run: async (ctx) => ({ endedRows: !(await runDetectors(state, ctx)) }),
    holdsItself: false,
  };
}
