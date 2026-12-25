// The machine's patterns: shipped as data, each a recipe in the closed grammar with its denominator and derivation,
// run by the consumer `patterns` within its budget into their own results, held apart from every fact; gated
// by an administrator's recorded false-alarm rate and switched per project by a member taking part.
import {
  compareDecimals,
  evaluate,
  methodVersion,
  parseDecimal,
  type Recipe,
  type TableInput,
} from "@civicsmith/found-calc";
import { canonicalJson, type Id, type Instant, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { Value } from "@civicsmith/substrate-analysis";
import type { AsJson, Page } from "@civicsmith/substrate-entities";
import { type HeldUse, heldUses } from "@civicsmith/substrate-obligations";
import type { Pattern, PatternId, PatternResult, Patterns } from "../contract.ts";
import { parsePatternResults, parseRecordGate, parseSwitchPattern } from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { json, memberText, text, wholeIn } from "./shapes.ts";
import { isMember, PatternsState, runIn, seesProject } from "./state.ts";
import { PATTERN_GATE, PATTERN_RESULT, PATTERN_SWITCH, PATTERNS_RUN } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The highest false-alarm rate at which a pattern's results are answered. */
// canon:8bpbsz — A pattern's results are answered only once an administrator records its false-alarm rate, on a gold set, at no more than 20%
const GATE_MAX = parseDecimal("0.2");

/** Whether a recorded false-alarm rate, as the administrator's decimal text, opens the gate: at most 20%, compared
 *  exactly, never as a float. */
// canon:8amwgg — Arithmetic on a figure is exact decimal arithmetic, never floating point
function opens(rate: string): boolean {
  const read = parseDecimal(rate);
  return read !== null && GATE_MAX !== null && compareDecimals(read, GATE_MAX) <= 0;
}
/** How many units one pattern gathers in a run; a gathering stopped at it is a sample. */
// canon:qeqmja — When a pattern's gathering stops at its bound, its denominator says it is a sample
const UNITS_MAX = 2000;
/** How long after a run the next is due, in milliseconds. */
const EVERY = 60 * 60 * 1000;
const PHASE = 50;
/** The most characters a gold set's name, or a rate, holds. */
const NAME_MAX = 200;
/** The most results a page answers. */
const PAGE_MAX = 500;

/** A use of a power as a run read it: the power, the act, and the kind of act it read there. */
type Use = Pick<HeldUse, "power" | "event" | "kind">;

/** What a pattern is worked out over: the uses, and whether more were held than it gathers. */
type Gathered = { readonly uses: readonly Use[]; readonly more: boolean };

/** A shipped pattern: its data, what it gathers its units from, and those as a table its recipe reads. */
type Shipped = {
  readonly pattern: Omit<Pattern, "gate">;
  readonly gather: (state: PatternsState, ctx: CallContext) => Gathered;
  readonly table: (uses: readonly Use[]) => TableInput;
};

/** The uses of powers a call may see, each once, though two links name one act since a merge, and in the order of their
 *  ids: an order of days would tell of a day that a document hidden from a reader states, and would move when a day is
 *  corrected, though nothing of the answer did. */
// canon:m3nb22 — A count is a disclosure
function usesGathered(state: PatternsState, ctx: CallContext): Gathered {
  // Asked for every office and every day, it has nothing to refuse.
  const { uses, more } = must(
    heldUses(state.obligations, ctx, { office: null, from: null, to: null, limit: UNITS_MAX }),
    "the held uses of powers",
  );
  const once = new Map(uses.map(({ power, event, kind }) => [`${event} ${power}`, { power, event, kind }]));
  return { uses: [...once].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, use]) => use), more };
}

/** The shipped patterns. Their label, population, denominator and derivation are codes the interface words. */
// canon:tm2vfh — A pattern the machine runs on its own is data-defined, with a denominator and a cited derivation
// canon:r6raqx — A pattern about an office carries a denominator defined by the registry
// canon:y30j5f — Repeated reasons are a measured quantity, never called boilerplate, and no result says why a pattern exists
const SHIPPED: readonly Shipped[] = [
  {
    pattern: {
      id: "waiver_share" as PatternId,
      version: 1,
      label: "waiver_share",
      population: "held_uses_of_powers",
      denominator: "held_uses_counted",
      derivation: "share_of_uses_of_kind_waiver",
      recipe: {
        method: methodVersion,
        inputs: [{ name: "uses", kind: "table" }],
        steps: [
          { as: "waivers", op: "select", from: "uses", where: [{ field: "kind", test: "eq", value: "waiver" }] },
          { as: "share", op: "share", part: "waivers", whole: "uses" },
        ],
        output: "share",
      } as AsJson<Recipe>,
    },
    gather: usesGathered,
    table: (uses) => ({
      fields: [
        { name: "event", type: "string" },
        { name: "kind", type: "string" },
      ],
      rows: uses.map(({ event, kind }) => ({ event, kind })),
    }),
  },
];

const shippedOf = (id: string): Shipped | undefined => SHIPPED.find((one) => one.pattern.id === id);

/** A pattern version's governing gate: its latest. */
function gateOf(state: PatternsState, pattern: string, version: number): Pattern["gate"] {
  const [row] = state.rows(
    sql`SELECT * FROM ${PATTERN_GATE} WHERE pattern = ${pattern} AND version = ${version} ORDER BY seq DESC LIMIT 1`,
  );
  return row === undefined
    ? null
    : { goldSet: text(row.gold_set), falseAlarmRate: text(row.rate), by: text(row.author) as never };
}

/** Answers every shipped pattern's current version, with its gate. */
export async function patternsRun(state: PatternsState): Answer<readonly Pattern[], never> {
  return accept(SHIPPED.map(({ pattern }) => ({ ...pattern, gate: gateOf(state, pattern.id, pattern.version) })));
}

/** Records a pattern's gate, as an administrator's act; a later measurement governs, the earlier kept. */
// canon:v5ew0a — An administrator records a pattern's false-alarm rate
export async function recordGateRun(
  state: PatternsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly pattern: PatternId; readonly version: number; readonly open: boolean },
  "arguments_malformed" | "not_an_administrator" | "pattern_unknown" | "gate_malformed"
> {
  const args = parseRecordGate(given);
  if (!args.ok) return args;
  if (!isMember(ctx) || !ctx.sight.administers) return refuse("not_an_administrator");
  const shipped = shippedOf(args.value.pattern);
  if (shipped === undefined) return refuse("pattern_unknown");
  const goldSet = memberText(args.value.goldSet, NAME_MAX);
  const rate = args.value.falseAlarmRate.trim();
  if (goldSet === null || rate.length > NAME_MAX || !/^(0(\.\d+)?|1(\.0+)?)$/.test(rate))
    return refuse("gate_malformed");
  const { id, version } = shipped.pattern;
  state.write(ctx, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${PATTERN_GATE} (pattern, version, gold_set, rate, author, made_at) VALUES (${id}, ${version}, ${goldSet}, ${rate}, ${ctx.caller}, ${state.now()})`,
    ),
  );
  return accept({ pattern: id, version, open: opens(rate) });
}

/** Switches a pattern for a project, as the act of a joined participant who holds contribute; the latest act governs,
 *  and with none a pattern is on. */
// canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
// canon:m659tj — A pattern's result is labeled the machine's, in the hypothesis layer, shown as "Noticed"; a pattern runs in every project unless a member taking part switches it off
export async function switchPatternRun(
  state: PatternsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly pattern: PatternId; readonly project: Id<string>; readonly on: boolean },
  "arguments_malformed" | "pattern_unknown" | "not_a_contributor"
> {
  const args = parseSwitchPattern(given);
  if (!args.ok) return args;
  const shipped = shippedOf(args.value.pattern);
  if (shipped === undefined) return refuse("pattern_unknown");
  const project = args.value.project;
  if (!isMember(ctx) || !state.joined(ctx, project) || !state.contribute(ctx)) return refuse("not_a_contributor");
  state.write(ctx, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${PATTERN_SWITCH} (pattern, project, switched_on, author, made_at) VALUES (${shipped.pattern.id}, ${project}, ${args.value.on ? 1 : 0}, ${ctx.caller}, ${state.now()})`,
    ),
  );
  return accept({ pattern: shipped.pattern.id, project: project as Id<string>, on: args.value.on });
}

/** Whether a pattern is on for a project: the latest switch, or on with none. */
function switchedOn(state: PatternsState, pattern: string, project: string): boolean {
  const [row] = state.rows(
    sql`SELECT switched_on FROM ${PATTERN_SWITCH} WHERE pattern = ${pattern} AND project = ${project} ORDER BY seq DESC LIMIT 1`,
  );
  return row === undefined || Number(row.switched_on) === 1;
}

/** Whether the call reads a result's uses as the run did: it sees each act and the power it used, and reads the act as of
 *  the same kind, which a document hidden from it may state otherwise. Of a sample, whose choice tells of days and of
 *  uses beyond it, it gathers the same itself. */
// canon:n6sz2x — A pattern's result resting on a row the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
function readsAlike(state: PatternsState, ctx: CallContext, shipped: Shipped, row: Row): boolean {
  const uses = json<readonly Use[]>(row.rests_on);
  if (![...new Set(uses.map(({ power }) => power))].every((power) => state.sees(ctx, power))) return false;
  if (!uses.every(({ event, kind }) => state.kindOf(ctx, event) === kind)) return false;
  if (!json<PatternResult>(row.result).denominator.sample) return true;
  const own = shipped.gather(state, ctx);
  return own.more && JSON.stringify(own.uses) === JSON.stringify(uses);
}

/** Tells, for a call and a project, whether a result kept is shown: only one from a version whose gate is open, of a
 *  pattern the project has on, resting on rows the call may see and reads as the run did. Both readers of results ask
 *  it, so what one page answers, the other does. */
// canon:8bpbsz — A pattern's results are answered only once an administrator records its false-alarm rate, on a gold set, at no more than 20%
// canon:n6sz2x — A pattern's result resting on a row the viewer may not see is withheld whole and not counted
// canon:yw3b6b — A hidden project answers as an id that names nothing
function shownTo(
  state: PatternsState,
  ctx: CallContext,
  project: string,
  asked: readonly Shipped[],
): (row: Row) => boolean {
  // A project the call doesn't see answers as an id that names nothing: its members' switches are not read.
  const seen = seesProject(ctx, project);
  const open = asked.filter(({ pattern }) => {
    const gate = gateOf(state, pattern.id, pattern.version);
    return gate !== null && opens(gate.falseAlarmRate) && (!seen || switchedOn(state, pattern.id, project));
  });
  return (row) => {
    const shipped = open.find(({ pattern: { id, version } }) => id === row.pattern && version === Number(row.version));
    return shipped !== undefined && readsAlike(state, ctx, shipped, row);
  };
}

/** The result a position names, `null` for the first page. A position is the last result's own key, a digest of what it
 *  answers, never its number, which would tell how many were made before it; one of a result withheld is refused as one
 *  of none. */
// canon:m3nb22 — A count is a disclosure
function positioned(
  state: PatternsState,
  after: string | null,
  shown: (row: Row) => boolean,
): Outcome<Row | null, "position_malformed"> {
  if (after === null) return accept(null);
  const [last] = state.rows(sql`SELECT * FROM ${PATTERN_RESULT} WHERE result_key = ${after}`);
  return last === undefined || !shown(last) ? refuse("position_malformed") : accept(last);
}

/** A page of the rows that are shown, in the order given, each with when it was found. */
function paged(rows: readonly Row[], shown: (row: Row) => boolean, limit: number): Page<PatternResult> {
  const items: PatternResult[] = [];
  let next: string | null = null;
  for (const row of rows) {
    if (!shown(row)) continue;
    if (items.length === limit) return { items, next };
    items.push({ ...json<Omit<PatternResult, "found">>(row.result), found: text(row.made_at) as Instant });
    next = text(row.result_key);
  }
  return { items, next: null };
}

/** Answers a page of the results of the patterns switched on for the project that the call is shown. */
// canon:9wcqqv — A member's own recipe over the same data is an ordinary calculation and is not gated
// canon:ged3aq — A pattern's result is never a fact, never cited by a claim, and never moves a grade or a finding
export async function patternResultsRun(
  state: PatternsState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<PatternResult>, "arguments_malformed" | "pattern_unknown" | "position_malformed"> {
  const args = parsePatternResults(given);
  if (!args.ok) return args;
  const limit = wholeIn(args.value.limit, 1, PAGE_MAX);
  if (limit === null) return refuse("arguments_malformed");
  const asked = args.value.pattern === null ? SHIPPED : SHIPPED.filter((one) => one.pattern.id === args.value.pattern);
  if (asked.length === 0) return refuse("pattern_unknown");
  const shown = shownTo(state, ctx, args.value.project, asked);
  const last = positioned(state, args.value.after, shown);
  if (!last.ok) return last;
  const after = last.value === null ? 0 : Number(last.value.seq);
  const rows = state.rows(sql`SELECT * FROM ${PATTERN_RESULT} WHERE seq > ${after} ORDER BY seq`);
  return accept(paged(rows, shown, limit));
}

/** Answers a page of what one pattern at one version found, the latest found first. */
export function patternNoticedBy(
  patterns: Patterns,
  ctx: CallContext,
  asked: {
    readonly project: Id<string>;
    readonly pattern: PatternId;
    readonly version: number;
    readonly after: string | null;
    readonly limit: number;
  },
): Outcome<Page<PatternResult>, "arguments_malformed" | "pattern_unknown" | "position_malformed"> {
  const state = PatternsState.of(patterns);
  const limit = wholeIn(asked.limit, 1, PAGE_MAX);
  if (limit === null) return refuse("arguments_malformed");
  const shipped = shippedOf(asked.pattern);
  if (shipped === undefined || shipped.pattern.version !== asked.version) return refuse("pattern_unknown");
  const shown = shownTo(state, ctx, asked.project, [shipped]);
  const last = positioned(state, asked.after, shown);
  if (!last.ok) return last;
  const { made_at: at, result_key: key } = last.value ?? {};
  const rows = state.rows(
    at === undefined || key === undefined
      ? sql`SELECT * FROM ${PATTERN_RESULT} WHERE pattern = ${asked.pattern} AND version = ${asked.version} ORDER BY made_at DESC, result_key`
      : sql`SELECT * FROM ${PATTERN_RESULT} WHERE pattern = ${asked.pattern} AND version = ${asked.version} AND (made_at < ${at} OR (made_at = ${at} AND result_key > ${key})) ORDER BY made_at DESC, result_key`,
  );
  return accept(paged(rows, shown, limit));
}

/** Runs one shipped pattern over what it gathers, through the evaluator, into its own results, replacing what its
 *  version held; a run that finds what stands keeps when it was found, and how it read each use now. A result
 *  attaches to the pattern, never to a person or an organisation. */
// canon:0wghqb — A pattern's result attaches to a pattern or a transaction, never stored on a person or an organization
// canon:30kbnz — A pattern is raised as a question with its derivation shown, never as a violation
function runOne(state: PatternsState, ctx: CallContext, shipped: Shipped): void {
  const { uses, more } = shipped.gather(state, ctx);
  const results: { readonly key: string; readonly result: Omit<PatternResult, "found"> }[] = [];
  const counted = uses.length;
  if (counted > 0) {
    const evaluated = evaluate(shipped.pattern.recipe as unknown as Recipe, { uses: shipped.table(uses) }, {});
    if (evaluated.ok) {
      const output = evaluated.result as { readonly value?: unknown };
      const value: Value =
        typeof output === "object" && output !== null && "value" in output
          ? (output.value as { undetermined?: true }).undetermined === true
            ? { undetermined: output.value as never }
            : { figure: output.value as never }
          : { undetermined: { undetermined: true, why: "input_undetermined" } };
      const result: Omit<PatternResult, "found"> = {
        pattern: shipped.pattern.id,
        version: shipped.pattern.version,
        subject: null,
        value,
        denominator: { counted, sample: more, whole: more ? null : counted },
        derivation: shipped.pattern.derivation,
        // The power says that the act is a use of it, so a result rests on both.
        restsOn: [...new Set(uses.flatMap(({ event, power }): readonly Id<string>[] => [event, power]))],
      };
      results.push({ key: sha256(canonicalJson(result as unknown as JsonValue)), result });
    }
  }
  const { id, version } = shipped.pattern;
  state.write(ctx, (tx) => {
    const keep = new Set(results.map((one) => one.key));
    for (const held of runIn(
      tx,
      sql`SELECT result_key FROM ${PATTERN_RESULT} WHERE pattern = ${id} AND version = ${version}`,
    ))
      if (!keep.has(text(held.result_key)))
        runIn(tx, sql`DELETE FROM ${PATTERN_RESULT} WHERE result_key = ${text(held.result_key)}`);
    for (const one of results)
      runIn(
        tx,
        sql`INSERT INTO ${PATTERN_RESULT} (result_key, pattern, version, result, rests_on, made_at) VALUES (${one.key}, ${id}, ${version}, ${JSON.stringify(one.result)}, ${JSON.stringify(uses)}, ${state.now()}) ON CONFLICT (result_key) DO UPDATE SET rests_on = excluded.rests_on`,
      );
  });
}

/** The consumer that runs the shipped patterns, an hour after the last run, each within the firing's budget. */
// canon:rd9d8p — The system runs shipped patterns within a budget and holds them behind their gate
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function patternsConsumer(state: PatternsState): ConsumerSpec {
  const due = (now: Instant): Instant => {
    const [row] = state.rows(sql`SELECT at FROM ${PATTERNS_RUN}`);
    if (row === undefined) return now;
    const next = Date.parse(text(row.at)) + EVERY;
    return new Date(Math.max(next, Date.parse(now))).toISOString() as Instant;
  };
  return {
    name: "patterns",
    phase: must(parsePhase(PHASE), "the patterns' phase"),
    wake: due,
    due: (now) => {
      const at = due(now);
      return Date.parse(at) <= Date.parse(now) ? now : at;
    },
    run: async (ctx, began) => {
      for (const shipped of SHIPPED) runOne(state, ctx, shipped);
      state.write(ctx, (tx) =>
        runIn(
          tx,
          sql`INSERT INTO ${PATTERNS_RUN} (one, at) VALUES (1, ${began}) ON CONFLICT (one) DO UPDATE SET at = excluded.at`,
        ),
      );
      return { endedRows: false };
    },
    holdsItself: false,
  };
}
