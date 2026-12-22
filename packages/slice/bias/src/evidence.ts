// Evidence accruing to statements: the measure of each statement of an adopted set, computed again on its cadence
// whoever adopted the set, so its standing tells nobody of an adoption; a member's keeping of one whose measure fell;
// and the feed of those that fell.
import { canonicalJson, type Instant, instantAt, type Outcome, parseInstant, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, append, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Page } from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  Bias,
  BiasSetId,
  EvidenceFeedPosition,
  EvidenceUnknown,
  Kept,
  MeasureAsked,
  NotAMember,
  NothingFallen,
  Observation,
  ReasonMissing,
  ReasonOver,
  SetContent,
  Standing,
  StandingStale,
  Statement,
  StatementEvidence,
  StatementId,
} from "../contract.ts";
import { ADOPTION_REASON_MAX, MEASURE_CADENCE_HOURS } from "./declare.ts";
import { type HeldSet, seenSet, wordsOf } from "./held.ts";
import { type Core, coreOf, levelsOf } from "./lens.ts";
import { inWorkOrder } from "./order.ts";
import { accept, must, refuse } from "./outcome.ts";
import { numberAt, positionAt } from "./positions.ts";
import { mayWrite, reasonOf } from "./powers.ts";
import { isLimit, json, jsonOrNull, plain, projectOf, text } from "./shapes.ts";
import { BiasState, isMember, runIn, sees } from "./state.ts";
import { ADOPTION, EVIDENCE, FELL, KEPT, SET } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;
type PositionCode = "project_absent" | "not_a_participant" | "not_joined" | "not_an_owner";

const CADENCE_MS = MEASURE_CADENCE_HOURS * 3_600_000;
/** How many measures one firing computes. */
const MEASURE_BATCH = 50;
const FEED = "fallen";
/** A fall told of whoever adopted the set, as against one told of because a level put the statement in force. */
const EVERY_LEVEL = "*";
/** The team's level, as an adoption names it. */
const TEAM = "";

/** The words and the measure a standing is of: what it says, of whom and how it is counted. A new justification or a
 *  new passage leaves the standing as it is. */
const wordsKey = (one: Statement): string =>
  sha256(canonicalJson(plain([one.kind, one.effect, one.subject, one.text, one.measure])));

// ---- how a measure stands ----

const settled = (one: Standing): number => one.of - one.undetermined;

/** Whether the share of settled cases that bear a statement out is lower at one standing than at another. A standing
 *  with no settled case has no share, so nothing is lower than it, nor it than anything. */
// canon:aexa3z — A measure has fallen when the share of cases bearing the statement out is lower than when its words were adopted
function lower(one: Standing | null, than: Standing | null): boolean {
  if (one === null || than === null || settled(one) === 0 || settled(than) === 0) return false;
  return one.holds * settled(than) < than.holds * settled(one);
}

/** Whether a fall stands to be raised: one a member kept is raised again only once the share falls below that. */
// canon:fq134w — A member is not asked the same question twice
const isRaised = (first: Standing | null, latest: Standing | null, kept: Kept | null): boolean =>
  lower(latest, first) && (kept === null || lower(latest, kept.standing));

function latestKept(state: BiasState, set: string, statement: string, words: string): Kept | null {
  const row = state.row(
    sql`SELECT * FROM ${KEPT} WHERE set_id = ${set} AND statement = ${statement} AND words = ${words} ORDER BY n DESC LIMIT 1`,
  );
  return row === null
    ? null
    : {
        standing: json<Standing>(row.standing),
        by: text(row.author) as Actor,
        at: text(row.made_at) as Instant,
        reason: text(row.reason),
      };
}

const evidenceRow = (state: BiasState, set: string, statement: string, words: string): Row | null =>
  state.row(sql`SELECT * FROM ${EVIDENCE} WHERE set_id = ${set} AND statement = ${statement} AND words = ${words}`);

/** A statement's evidence by the row that holds it, or, where no revision holding these words ever stood at `adopted`,
 *  with nothing computed. */
// canon:q38tsa — A measure is reported whichever way it cuts
function evidenceOf(
  state: BiasState,
  set: BiasSetId,
  statement: StatementId,
  words: string,
  asked: MeasureAsked,
  row: Row | null,
): StatementEvidence {
  const first = row === null ? null : jsonOrNull<Standing>(row.first);
  const latest = row === null ? null : jsonOrNull<Standing>(row.latest);
  return {
    statement: { set, statement },
    asked,
    first,
    latest,
    readable: row === null || Number(row.readable) === 1,
    fallen: lower(latest, first),
    kept: latestKept(state, set, statement, words),
  };
}

/** A measured statement of a set's standing revision that the call sees. */
type Measured = {
  readonly held: HeldSet;
  readonly one: Statement & { readonly measure: MeasureAsked };
  readonly words: string;
};

function measured(state: BiasState, ctx: CallContext, set: string, statement: string): Measured | null {
  const held = seenSet(state, ctx, set);
  const content = held === null ? null : wordsOf(state, held.set, held.standing);
  const one = content?.statements.find((held) => held.id === statement);
  if (held === null || one === undefined || one.measure === null) return null;
  return { held, one: { ...one, measure: one.measure }, words: wordsKey(one) };
}

// ---- what a set's words set going ----

function fell(tx: Transaction, set: string, statement: string, words: string, level: string): void {
  const [row] = runIn(
    tx,
    sql`SELECT count(*) AS n FROM ${FELL} WHERE set_id = ${set} AND statement = ${statement} AND words = ${words}`,
  );
  must(append(tx, FELL, { set_id: set, statement, words, n: Number(row?.n) + 1, level }), "a fall's entry");
}

/** Sets a set's measures going for the words that stand at `adopted` now, or all of them at rest (`null`). Words that
 *  come back keep the standings they had. */
export function activateMeasures(state: BiasState, tx: Transaction, set: string, content: SetContent | null): void {
  runIn(tx, sql`UPDATE ${EVIDENCE} SET active = 0 WHERE set_id = ${set} AND active = 1`);
  for (const one of content?.statements ?? []) {
    if (one.measure === null) continue;
    runIn(
      tx,
      sql`INSERT INTO ${EVIDENCE} (set_id, statement, words, asked, active, next_ms, first, latest, readable, raised) VALUES (${set}, ${one.id}, ${wordsKey(one)}, ${canonicalJson(plain(one.measure))}, 1, ${Date.parse(state.now())}, NULL, NULL, 1, 0) ON CONFLICT (set_id, statement, words) DO UPDATE SET active = 1`,
    );
  }
}

type Fallen = { readonly set: string; readonly statement: string; readonly words: string };
const fallenKey = (one: Fallen): string => canonicalJson([one.set, one.statement, one.words]);

/** The statements in force at each level whose fall stands to be raised, by their words. Only the levels that adopted
 *  the set of one are looked at: every other has it by the team's. */
function fallenAt(state: BiasState): ReadonlyMap<string, ReadonlyMap<string, Fallen>> {
  const at = new Map<string, ReadonlyMap<string, Fallen>>();
  const raised = new Set(
    state
      .rows(sql`SELECT set_id, statement, words FROM ${EVIDENCE} WHERE raised = 1`)
      .map((row) => fallenKey({ set: text(row.set_id), statement: text(row.statement), words: text(row.words) })),
  );
  if (raised.size === 0) return at;
  for (const { project } of state.rows(
    sql`SELECT DISTINCT project FROM ${ADOPTION} WHERE set_id IN (SELECT set_id FROM ${EVIDENCE} WHERE raised = 1)`,
  )) {
    const core = coreOf(state, projectOf(project));
    const inForce = core.inForce === true ? core.statements.filter((one) => one.measure !== null) : [];
    const fallen = inForce.map((one) => ({ set: one.set, statement: one.id, words: wordsKey(one) }));
    at.set(
      text(project),
      new Map(fallen.map((one) => [fallenKey(one), one] as const).filter(([key]) => raised.has(key))),
    );
  }
  return at;
}

/** Runs an act that may move a lens, as one transaction, and tells of each statement already fallen that it brings into
 *  force, whichever way it does. Each is told of at the level it came into force at and no other, so that nobody learns
 *  of an adoption they do not see. One in force by the team's adoption is told of there alone, once for everybody. */
// canon:ews8td — Decay is loud and never blocking
// canon:67za9c — A project the viewer may not see answers as a project with no lens
export function movingLens<R extends Outcome<unknown, string, object>>(
  state: BiasState,
  ctx: CallContext,
  act: (tx: Transaction) => R,
): R {
  return state.transact(ctx, (tx) => {
    const before = fallenAt(state);
    const done = act(tx);
    if (!done.ok) return done;
    const after = fallenAt(state);
    for (const [level, fallen] of after)
      for (const [key, one] of fallen) {
        const byTeam = level !== TEAM && after.get(TEAM)?.has(key) === true;
        if (!byTeam && before.get(level)?.has(key) !== true) fell(tx, one.set, one.statement, one.words, level);
      }
    return done;
  });
}

// ---- the consumer ----

/** A measure's answer held to its shape, or `null` where it cannot be computed. */
function computed(state: BiasState, ctx: CallContext, asked: MeasureAsked, at: Instant): Standing | null {
  const answer = state.measures.get(asked.kind)?.measure(ctx, asked, at) ?? null;
  if (answer === null) return null;
  const { holds, of, undetermined } = answer;
  const whole = [holds, of, undetermined].every((n) => Number.isSafeInteger(n) && n >= 0);
  if (!whole || holds + undetermined > of)
    throw new TypeError(`bias: the measure ${asked.kind} answers no such figures`);
  return { holds, of, undetermined, at };
}

/** Computes one measure again and holds what came of it. The next computing is a cadence on, whatever came of this. */
function measureAgain(state: BiasState, ctx: CallContext, row: Row, began: Instant): void {
  const asked = json<MeasureAsked>(row.asked);
  let latest: Standing | null = null;
  let thrown: unknown = null;
  try {
    latest = computed(state, ctx, asked, began);
  } catch (error) {
    thrown = error;
  }
  const [set, statement, words] = [text(row.set_id), text(row.statement), text(row.words)];
  const first = jsonOrNull<Standing>(row.first) ?? latest;
  const now = latest ?? jsonOrNull<Standing>(row.latest);
  const raised = isRaised(first, now, latestKept(state, set, statement, words));
  const kept = (one: Standing | null) => (one === null ? null : canonicalJson(plain(one)));
  state.write(ctx, (tx) => {
    runIn(
      tx,
      sql`UPDATE ${EVIDENCE} SET first = ${kept(first)}, latest = ${kept(now)}, readable = ${latest === null ? 0 : 1}, raised = ${raised ? 1 : 0}, next_ms = ${Date.parse(began) + CADENCE_MS} WHERE set_id = ${set} AND statement = ${statement} AND words = ${words}`,
    );
    if (raised && Number(row.raised) === 0) fell(tx, set, statement, words, EVERY_LEVEL);
  });
  if (thrown !== null) throw thrown;
}

/** Computes the measures due, at most a batch. One that throws is held as not computed, so that it does not keep the
 *  others waiting, and is thrown again once they are done. */
// canon:s8eqge — A measure never edits the statement
// canon:47x5ac — The machine never blocks on its own
function measureDue(state: BiasState, ctx: CallContext, began: Instant): { readonly endedRows: boolean } {
  state.serve();
  const now = Date.parse(began);
  const due = state
    .rows(
      sql`SELECT e.*, s.project FROM ${EVIDENCE} e JOIN ${SET} s ON s.set_id = e.set_id WHERE e.active = 1 AND e.next_ms <= ${now} ORDER BY e.next_ms, e.set_id, e.statement`,
    )
    .map((row) => ({ row, since: Number(row.next_ms), over: projectOf(row.project), project: projectOf(row.project) }));
  let thrown: unknown = null;
  for (const { row } of inWorkOrder(state, due, now, CADENCE_MS).slice(0, MEASURE_BATCH)) {
    try {
      measureAgain(state, ctx, row, began);
    } catch (error) {
      thrown ??= error;
    }
  }
  if (thrown !== null) throw thrown;
  return { endedRows: due.length > 0 };
}

/** The consumer `bias-measures`: it runs after `bias-debt` and wants no wake while no adopted set has a measure. */
export function measuresConsumer(state: BiasState, phase: number): ConsumerSpec {
  const next = (now: Instant): Instant | null => {
    const row = state.row(sql`SELECT min(next_ms) AS at FROM ${EVIDENCE} WHERE active = 1`);
    if (row === null || row.at === null) return null;
    return instantAt(Math.max(Number(row.at), Date.parse(now)), "millisecond");
  };
  return {
    name: "bias-measures",
    phase: must(parsePhase(phase), "the measures' phase"),
    wake: next,
    due: next,
    run: async (ctx, began) => measureDue(state, ctx, began),
    holdsItself: false,
  };
}

// ---- reading and keeping ----

/** The most cases one page answers. */
const PAGE_MAX = 200;

// canon:mqr6sw — Observations the record generates attach to the statements they bear on
export async function evidenceRun(
  state: BiasState,
  ctx: CallContext,
  args: { readonly set: string; readonly statement: string; readonly after: string | null; readonly limit: number },
): Answer<
  { readonly evidence: StatementEvidence; readonly observations: Page<Observation> },
  ArgumentsMalformed | EvidenceUnknown | "position_malformed"
> {
  if (!isLimit(args.limit, PAGE_MAX)) return refuse("arguments_malformed");
  const found = measured(state, ctx, args.set, args.statement);
  if (found === null) return refuse("evidence_unknown");
  const { held, one, words } = found;
  const row = evidenceRow(state, held.set, one.id, words);
  const evidence = evidenceOf(state, held.set, one.id, words, one.measure, row);
  const source = state.measures.get(one.measure.kind);
  if (source === undefined)
    return args.after === null
      ? accept({ evidence, observations: { items: [], next: null } })
      : refuse("position_malformed");
  const observations = source.observations(ctx, one.measure, args.after, args.limit);
  return observations.ok ? accept({ evidence, observations: observations.value }) : refuse("position_malformed");
}

// canon:ews8td — Decay is loud and never blocking
export async function keepRun(
  state: BiasState,
  ctx: CallContext,
  args: { readonly set: string; readonly statement: string; readonly seen: string; readonly reason: string },
): Answer<
  StatementEvidence,
  | ArgumentsMalformed
  | NotAMember
  | EvidenceUnknown
  | PositionCode
  | "capability_missing"
  | NothingFallen
  | StandingStale
  | ReasonMissing
  | ReasonOver
> {
  if (!parseInstant(args.seen).ok) return refuse("arguments_malformed");
  if (!isMember(ctx)) return refuse("not_a_member");
  return state.transact(ctx, (tx) => {
    const found = measured(state, ctx, args.set, args.statement);
    if (found === null) return refuse("evidence_unknown");
    const { held, one, words } = found;
    const may = mayWrite(state, ctx, held.project);
    if (may !== null) return refuse(may);
    const row = evidenceRow(state, held.set, one.id, words);
    if (row === null || Number(row.raised) === 0 || Number(row.active) === 0) return refuse("nothing_fallen");
    const latest = json<Standing>(row.latest);
    if (Date.parse(latest.at) !== Date.parse(args.seen)) return refuse("standing_stale");
    const reason = reasonOf(args.reason, ADOPTION_REASON_MAX);
    if (!reason.ok) return reason;
    const [n] = runIn(
      tx,
      sql`SELECT count(*) AS n FROM ${KEPT} WHERE set_id = ${held.set} AND statement = ${one.id} AND words = ${words}`,
    );
    must(
      append(tx, KEPT, {
        set_id: held.set,
        statement: one.id,
        words,
        n: Number(n?.n) + 1,
        standing: canonicalJson(plain(latest)),
        author: ctx.caller,
        made_at: state.now(),
        reason: reason.value,
      }),
      "a keeping",
    );
    runIn(
      tx,
      sql`UPDATE ${EVIDENCE} SET raised = 0 WHERE set_id = ${held.set} AND statement = ${one.id} AND words = ${words}`,
    );
    return accept(evidenceOf(state, held.set, one.id, words, one.measure, evidenceRow(state, held.set, one.id, words)));
  });
}

// ---- the feed ----

export function evidenceFallen(
  bias: Bias,
  ctx: CallContext,
  after: EvidenceFeedPosition | null,
  limit: number,
): { readonly fallen: readonly StatementEvidence[]; readonly next: EvidenceFeedPosition | null } {
  const state = BiasState.serving(bias);
  // A position no longer known, as after a purge, is read as the start: nothing that stands is passed over.
  const from = after === null ? 0 : (numberAt(state, FEED, after) ?? 0);
  const lenses = new Map<string, Core>();
  /** Whether a level the call sees has the statement in force. */
  const inForceAt = (level: string, set: string, statement: string): boolean => {
    if (!sees(ctx, projectOf(level))) return false;
    const core = lenses.get(level) ?? coreOf(state, projectOf(level));
    lenses.set(level, core);
    return core.inForce === true && core.statements.some((one) => one.set === set && one.id === statement);
  };
  const told = state
    .rows(
      sql`SELECT f.write_order AS place, f.level, e.*, s.standing FROM ${FELL} f JOIN ${EVIDENCE} e ON e.set_id = f.set_id AND e.statement = f.statement AND e.words = f.words JOIN ${SET} s ON s.set_id = f.set_id WHERE f.write_order > ${from} AND e.active = 1 AND e.raised = 1 ORDER BY f.write_order`,
    )
    .filter((row) => {
      const [set, statement, level] = [text(row.set_id), text(row.statement), text(row.level)];
      const levels = level === EVERY_LEVEL ? levelsOf(state, set, Number(row.standing)) : [level];
      return levels.some((one) => inForceAt(one, set, statement));
    });
  // A statement told of more than once is answered where it was told of last.
  const last = new Map(told.map((row, i) => [`${text(row.set_id)}:${text(row.statement)}`, i]));
  const rows = told.filter((row, i) => last.get(`${text(row.set_id)}:${text(row.statement)}`) === i);
  const page = rows.slice(0, Math.max(0, Math.floor(limit)));
  const end = page.at(-1);
  return {
    fallen: page.map((row) =>
      evidenceOf(
        state,
        text(row.set_id) as BiasSetId,
        text(row.statement) as StatementId,
        text(row.words),
        json<MeasureAsked>(row.asked),
        row,
      ),
    ),
    next: end === undefined ? after : (positionAt(state, FEED, Number(end.place)) as EvidenceFeedPosition),
  };
}
