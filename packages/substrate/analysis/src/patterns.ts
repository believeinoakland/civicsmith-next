// The machine's patterns: shipped as data, each a recipe in the closed grammar with its denominator and derivation,
// run by the consumer `analysis-patterns` within its budget into their own results, held apart from every fact; gated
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
import type { AsJson, Page } from "@civicsmith/substrate-entities";
import { heldUses } from "@civicsmith/substrate-obligations";
import { eventOf } from "@civicsmith/substrate-time";
import type { Pattern, PatternId, PatternResult, Value } from "../contract.ts";
import { parsePatternResults, parseRecordGate, parseSwitchPattern } from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { json, memberText, NAME_MAX, text, wholeIn } from "./shapes.ts";
import { type AnalysisState, isMember, runIn, seesProject } from "./state.ts";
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

/** A shipped pattern: its data, and what it gathers its units from as a table its recipe reads. */
type Shipped = {
  readonly pattern: Omit<Pattern, "gate">;
  readonly gather: (
    state: AnalysisState,
    ctx: CallContext,
  ) => { readonly table: TableInput; readonly restsOn: readonly string[]; readonly more: boolean };
};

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
    gather: (state, ctx) => {
      const held = heldUses(state.obligations, ctx, { office: null, from: null, to: null, limit: UNITS_MAX });
      const uses = held.ok ? held.value.uses : [];
      return {
        table: {
          fields: [
            { name: "event", type: "string" },
            { name: "kind", type: "string" },
          ],
          rows: uses.map((use) => ({ event: use.event, kind: use.kind })),
        },
        restsOn: uses.map((use) => use.event),
        more: held.ok && held.value.more,
      };
    },
  },
];

const shippedOf = (id: string): Shipped | undefined => SHIPPED.find((one) => one.pattern.id === id);

/** A pattern version's governing gate: its latest. */
function gateOf(state: AnalysisState, pattern: string, version: number): Pattern["gate"] {
  const [row] = state.rows(
    sql`SELECT * FROM ${PATTERN_GATE} WHERE pattern = ${pattern} AND version = ${version} ORDER BY seq DESC LIMIT 1`,
  );
  return row === undefined
    ? null
    : { goldSet: text(row.gold_set), falseAlarmRate: text(row.rate), by: text(row.author) as never };
}

/** Answers every shipped pattern's current version, with its gate. */
export async function patternsRun(state: AnalysisState): Answer<readonly Pattern[], never> {
  return accept(SHIPPED.map(({ pattern }) => ({ ...pattern, gate: gateOf(state, pattern.id, pattern.version) })));
}

/** Records a pattern's gate, as an administrator's act; a later measurement governs, the earlier kept. */
// canon:v5ew0a — An administrator records a pattern's false-alarm rate
export async function recordGateRun(
  state: AnalysisState,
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
  if (goldSet === null || !/^(0(\.\d+)?|1(\.0+)?)$/.test(rate)) return refuse("gate_malformed");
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
  state: AnalysisState,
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
function switchedOn(state: AnalysisState, pattern: string, project: string): boolean {
  const [row] = state.rows(
    sql`SELECT switched_on FROM ${PATTERN_SWITCH} WHERE pattern = ${pattern} AND project = ${project} ORDER BY seq DESC LIMIT 1`,
  );
  return row === undefined || Number(row.switched_on) === 1;
}

/** Whether the call may see an id a result rests on: an event through time, anything else through the record. */
function restSeen(state: AnalysisState, ctx: CallContext, id: string): boolean {
  return id.startsWith("EVT-") ? eventOf(state.time, ctx, id).ok : state.sees(ctx, id);
}

/** Answers a page of the results of the patterns switched on for the project, only from a version whose gate is open,
 *  and only those resting on rows the call may see, every other withheld whole and not counted. */
// canon:8bpbsz — A pattern's results are answered only once an administrator records its false-alarm rate, on a gold set, at no more than 20%
// canon:n6sz2x — A pattern's result resting on a row the viewer may not see is withheld whole and not counted
// canon:9wcqqv — A member's own recipe over the same data is an ordinary calculation and is not gated
// canon:ged3aq — A pattern's result is never a fact, never cited by a claim, and never moves a grade or a finding
// canon:yw3b6b — A hidden project answers as an id that names nothing
export async function patternResultsRun(
  state: AnalysisState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<PatternResult>, "arguments_malformed" | "pattern_unknown" | "position_malformed"> {
  const args = parsePatternResults(given);
  if (!args.ok) return args;
  const limit = wholeIn(args.value.limit, 1, 500);
  if (limit === null) return refuse("arguments_malformed");
  const asked = args.value.pattern === null ? SHIPPED : SHIPPED.filter((one) => one.pattern.id === args.value.pattern);
  if (asked.length === 0) return refuse("pattern_unknown");
  // A project the caller has not joined answers as an id that names nothing: its members' switches are not read.
  const joined = seesProject(ctx, args.value.project);
  const open = asked.filter(({ pattern }) => {
    const gate = gateOf(state, pattern.id, pattern.version);
    return (
      gate !== null && opens(gate.falseAlarmRate) && (!joined || switchedOn(state, pattern.id, args.value.project))
    );
  });
  const answered = (row: Row): boolean =>
    open.some(({ pattern }) => pattern.id === text(row.pattern) && pattern.version === Number(row.version)) &&
    json<readonly string[]>(row.rests_on).every((id) => restSeen(state, ctx, id));
  // A position is the last result's own key, a digest of what it answers, never its number, which would tell how many
  // were made before it; one of a result withheld is refused as one of none.
  // canon:m3nb22 — A count is a disclosure
  let after = 0;
  if (args.value.after !== null) {
    const [last] = state.rows(sql`SELECT * FROM ${PATTERN_RESULT} WHERE result_key = ${args.value.after}`);
    if (last === undefined || !answered(last)) return refuse("position_malformed");
    after = Number(last.seq);
  }
  const items: PatternResult[] = [];
  let next: string | null = null;
  for (const row of state.rows(sql`SELECT * FROM ${PATTERN_RESULT} WHERE seq > ${after} ORDER BY seq`)) {
    if (!answered(row)) continue;
    if (items.length === limit) return accept({ items, next });
    items.push(json<PatternResult>(row.result));
    next = text(row.result_key);
  }
  return accept({ items, next: null });
}

/** Runs one shipped pattern over what it gathers, through the evaluator, into its own results, replacing what its
 *  version held; a run over unchanged data writes nothing new. A result attaches to the pattern, never to a person or
 *  an organisation. */
// canon:0wghqb — A pattern's result attaches to a pattern or a transaction, never stored on a person or an organization
// canon:30kbnz — A pattern is raised as a question with its derivation shown, never as a violation
function runOne(state: AnalysisState, ctx: CallContext, shipped: Shipped): void {
  const gathered = shipped.gather(state, ctx);
  const results: { readonly key: string; readonly result: PatternResult; readonly restsOn: readonly string[] }[] = [];
  const counted = Array.isArray(gathered.table.rows) ? gathered.table.rows.length : 0;
  if (counted > 0) {
    const evaluated = evaluate(shipped.pattern.recipe as unknown as Recipe, { uses: gathered.table }, {});
    if (evaluated.ok) {
      const output = evaluated.result as { readonly value?: unknown };
      const value: Value =
        typeof output === "object" && output !== null && "value" in output
          ? (output.value as { undetermined?: true }).undetermined === true
            ? { undetermined: output.value as never }
            : { figure: output.value as never }
          : { undetermined: { undetermined: true, why: "input_undetermined" } };
      const result: PatternResult = {
        pattern: shipped.pattern.id,
        version: shipped.pattern.version,
        subject: null,
        value,
        denominator: { counted, sample: gathered.more, whole: gathered.more ? null : counted },
        derivation: shipped.pattern.derivation,
        restsOn: gathered.restsOn as readonly Id<string>[],
      };
      results.push({
        key: sha256(canonicalJson(result as unknown as JsonValue)),
        result,
        restsOn: gathered.restsOn,
      });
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
        sql`INSERT INTO ${PATTERN_RESULT} (result_key, pattern, version, result, rests_on, made_at) VALUES (${one.key}, ${id}, ${version}, ${JSON.stringify(one.result)}, ${JSON.stringify(one.restsOn)}, ${state.now()}) ON CONFLICT (result_key) DO NOTHING`,
      );
  });
}

/** The consumer that runs the shipped patterns, an hour after the last run, each within the firing's budget. */
// canon:rd9d8p — The system runs shipped patterns within a budget and holds them behind their gate
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export function patternsConsumer(state: AnalysisState): ConsumerSpec {
  const due = (now: Instant): Instant => {
    const [row] = state.rows(sql`SELECT at FROM ${PATTERNS_RUN}`);
    if (row === undefined) return now;
    const next = Date.parse(text(row.at)) + EVERY;
    return new Date(Math.max(next, Date.parse(now))).toISOString() as Instant;
  };
  return {
    name: "analysis-patterns",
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
