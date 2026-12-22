// Each change of an occurrence's state, recorded append-only in obligations' own scope by the consumer
// `obligation-transitions` alone, and the reads of what was recorded: by date (`transitionsOf`, `stateKnownOn`), the feed
// of overdue occurrences that reaches members once as "Noticed" (`overdueNoticed`), and the live deadlines time reads.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { append, sql } from "@civicsmith/kernel-store";
import type { Page } from "@civicsmith/substrate-entities";
import type { LiveDeadline } from "@civicsmith/substrate-time";
import type {
  ObligationId,
  Occurrence,
  OccurrenceKey,
  OccurrenceTrigger,
  OverduePosition,
  Transition,
  TransitionCause,
} from "../contract.ts";
import { parseTransitions } from "./declare.ts";
import { fieldsOf, heldIds, seenHeld } from "./held.ts";
import { askOf, dayOf, deriveAll, isKey, transitionOf, windowStart } from "./occurrences.ts";
import { accept, must, refuse } from "./outcome.ts";
import { isCalendarDateText, json, pageLimit, secondOf, text } from "./shapes.ts";
import { inTransaction, type ObligationsState, runIn } from "./state.ts";
import { RUN, TRANSITION } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** How long one firing works before it stops and leaves its pass due: the firing's budget is shared by every
 *  consumer. */
// canon:cmsynw — At a firing the due consumers run in registry order while the budget lasts, then the alarm is set outright
const BUDGET_MS = 1000;
/** How long after a pass ends the next is due while any obligation is held, so an occurrence's due date passing is
 *  recorded within this interval: an hour. */
const INTERVAL_MS = 3_600_000;
/** The consumer's phase: after the packages whose facts it reads. */
const PHASE = 40;
/** The most transitions `overdueNoticed` answers at once. */
const NOTICED_MAX = 500;

/** Why a state changed, from the last recorded and what is derived now. */
// canon:35b01g — Transition, of an occurrence
function causeOf(last: Transition | undefined, now: Occurrence): TransitionCause {
  if (last === undefined) return "first_derived";
  if (now.match !== null && now.match.at > last.at) return "matched";
  if (now.match === null && (now.state === "met" || now.state === "met_late")) return "evidence_read";
  if (last.state === "pending" && now.state === "overdue") return "due_passed";
  return "source_changed";
}

/** Derives one obligation's occurrences as of the firing's instant and appends a transition for each whose state
 *  differs from the last recorded. A firing repeated appends nothing more. Occurrences whose trigger source could not
 *  be read are not derived, so nothing is recorded for them. */
// canon:5zj7n7 — Each change of an occurrence's state is recorded, append-only, the one stored exception to deriving occurrences on read
// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
async function recordFor(state: ObligationsState, ctx: CallContext, id: string, asOf: Instant): Promise<void> {
  const held = seenHeld(state, ctx, id);
  if (held === null) return;
  const derived = await deriveAll(state, ctx, held, windowStart(state, held), dayOf(state, asOf), asOf, null);
  const at = state.now();
  inTransaction(state, ctx, (tx) => {
    for (const occurrence of derived.occurrences) {
      const last = occurrence.transitions.at(-1);
      if (last !== undefined && last.state === occurrence.state) continue;
      must(
        append(tx, TRANSITION, {
          obligation: id,
          occurrence: occurrence.key,
          state: occurrence.state,
          as_of: asOf,
          recorded_at: at,
          cause: causeOf(last, occurrence),
          trigger: JSON.stringify(occurrence.trigger),
          derivation: JSON.stringify(occurrence.derivation),
          author: ctx.caller,
        }),
        "a transition",
      );
    }
    return accept(true);
  });
}

/** The consumer `obligation-transitions`: due at once while a pass is under way or an act marked it, else an interval
 *  after the last pass while any obligation is held. Each firing works through the obligations in id order from where
 *  the last stopped, within its budget, at least one a firing. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export function transitionsConsumer(state: ObligationsState): ConsumerSpec {
  const due = (now: Instant): Instant | null => {
    const [run] = state.rows(sql`SELECT * FROM ${RUN}`);
    if (run !== undefined && (run.cursor !== null || Number(run.due) === 1)) return now;
    if (heldIds(state).length === 0) return null;
    const last = run === undefined ? 0 : Number(run.last_ms);
    return new Date(last + INTERVAL_MS).toISOString().replace(/\.\d{3}Z$/, "Z") as Instant;
  };
  return {
    name: "obligation-transitions",
    phase: must(parsePhase(PHASE), "the transitions' phase"),
    wake: due,
    due,
    run: async (ctx, began) => {
      const served = state.serve();
      const startMs = served.nowMs();
      const [run] = served.rows(sql`SELECT * FROM ${RUN}`);
      const cursor = run === undefined || run.cursor === null ? "" : text(run.cursor);
      if (cursor === "")
        inTransaction(served, ctx, (tx) => {
          runIn(
            tx,
            sql`INSERT INTO ${RUN} (one, cursor, due, last_ms) VALUES (1, '', 0, 0) ON CONFLICT (one) DO UPDATE SET cursor = '', due = 0`,
          );
          return accept(true);
        });
      let done = 0;
      for (const id of heldIds(served)) {
        if (id <= cursor) continue;
        if (done > 0 && served.nowMs() - startMs > BUDGET_MS) return { endedRows: false };
        done += 1;
        await recordFor(served, ctx, id, secondOf(Date.parse(began)) as Instant);
        inTransaction(served, ctx, (tx) => {
          runIn(tx, sql`UPDATE ${RUN} SET cursor = ${id} WHERE one = 1`);
          return accept(true);
        });
      }
      inTransaction(served, ctx, (tx) => {
        runIn(tx, sql`UPDATE ${RUN} SET cursor = NULL, last_ms = ${served.nowMs()} WHERE one = 1`);
        return accept(true);
      });
      return { endedRows: false };
    },
    holdsItself: false,
  };
}

/** Whether the call may see the obligation a transition belongs to, memoised for one read. */
function seenBy(state: ObligationsState, ctx: CallContext): (obligation: string) => boolean {
  const memo = new Map<string, boolean>();
  return (obligation) => {
    let seen = memo.get(obligation);
    if (seen === undefined) {
      seen = seenHeld(state, ctx, obligation) !== null;
      memo.set(obligation, seen);
    }
    return seen;
  };
}

/** Takes an obligation (or every one the call may see), an occurrence's key (or every one), a day (or every one), a
 *  position and a limit, and answers a page of the transitions recorded on or before that day, in the order recorded. */
// canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
export async function transitionsRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<Transition>, "arguments_malformed" | "date_malformed" | "obligation_unknown" | "position_malformed"> {
  const args = parseTransitions(given);
  if (!args.ok) return args;
  const a = args.value;
  const limit = pageLimit(a.limit);
  if (limit === null) return refuse("arguments_malformed");
  if (a.knownOn !== null && !isCalendarDateText(a.knownOn)) return refuse("date_malformed");
  const after = a.after === null ? 0 : Number(a.after);
  if (a.after !== null && (!/^(0|[1-9]\d{0,15})$/.test(a.after) || !Number.isSafeInteger(after)))
    return refuse("position_malformed");
  if (a.obligation !== null && seenHeld(state, ctx, a.obligation) === null) return refuse("obligation_unknown");
  const seen = seenBy(state, ctx);
  const rows = state
    .rows(sql`SELECT * FROM ${TRANSITION} WHERE write_order > ${after} ORDER BY write_order`)
    .filter((row) => a.obligation === null || text(row.obligation) === a.obligation)
    .filter((row) => a.occurrence === null || text(row.occurrence) === a.occurrence)
    .filter((row) => a.knownOn === null || dayOf(state, text(row.recorded_at)) <= a.knownOn)
    .filter((row) => seen(text(row.obligation)));
  const page = rows.slice(0, limit);
  const last = page.at(-1);
  return accept({
    items: page.map(transitionOf),
    next: rows.length > limit && last !== undefined ? String(last.write_order) : null,
  });
}

/** The state recorded as known on a day: the latest transition recorded on or before it, or `null`. */
// canon:3w3fb6 — A recorded change of state commits in the obligations' own scope, and a plan step reads it by date
// canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
export function stateKnownOnRead(
  state: ObligationsState,
  ctx: CallContext,
  obligation: ObligationId,
  occurrence: OccurrenceKey,
  day: string,
): Outcome<Transition | null, "date_malformed" | "obligation_unknown" | "occurrence_unknown"> {
  if (!isCalendarDateText(day)) return refuse("date_malformed");
  if (seenHeld(state, ctx, obligation) === null) return refuse("obligation_unknown");
  if (!isKey(occurrence)) return refuse("occurrence_unknown");
  const rows = state.rows(
    sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${obligation} AND occurrence = ${occurrence} ORDER BY write_order`,
  );
  if (rows.length === 0) return refuse("occurrence_unknown");
  const known = rows.filter((row) => dayOf(state, text(row.recorded_at)) <= day).at(-1);
  return accept(known === undefined ? null : transitionOf(known));
}

/** The transitions to overdue recorded after the position that the call may see, each once, with the position to read
 *  after: the feed the slice that shows "Noticed" reads. */
// canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
export function overdueNoticedRead(
  state: ObligationsState,
  ctx: CallContext,
  after: OverduePosition | null,
  limit: number,
): Outcome<
  { readonly items: readonly Transition[]; readonly next: OverduePosition | null },
  "arguments_malformed" | "position_malformed"
> {
  if (pageLimit(limit, NOTICED_MAX) === null) return refuse("arguments_malformed");
  if (after !== null) {
    if (!Number.isSafeInteger(after) || after < 0) return refuse("position_malformed");
    const made = state.rows(
      sql`SELECT 1 AS made FROM ${TRANSITION} WHERE write_order = ${after} AND state = 'overdue'`,
    );
    if (made.length === 0) return refuse("position_malformed");
  }
  const seen = seenBy(state, ctx);
  const rows = state
    .rows(sql`SELECT * FROM ${TRANSITION} WHERE state = 'overdue' AND write_order > ${after ?? 0} ORDER BY write_order`)
    .filter((row) => seen(text(row.obligation)));
  const page = rows.slice(0, limit);
  const last = page.at(-1);
  return accept({
    items: page.map(transitionOf),
    next: last === undefined ? after : (Number(last.write_order) as OverduePosition),
  });
}

/** The live deadlines time reads under the name `obligations`: each occurrence of a standing obligation the call may
 *  see whose last recorded transition leaves it pending, overdue or undetermined, with what its due date is counted
 *  from, read from the recorded transitions alone. */
// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
export function liveDeadlinesRead(
  state: ObligationsState,
  ctx: CallContext,
): Outcome<readonly LiveDeadline[], ForeignCode> {
  const last = new Map<string, Record<string, unknown>>();
  for (const row of state.rows(sql`SELECT * FROM ${TRANSITION} ORDER BY write_order`))
    last.set(`${text(row.obligation)} ${text(row.occurrence)}`, row);
  const out: LiveDeadline[] = [];
  const fieldsByObligation = new Map<string, ReturnType<typeof fieldsOf> | null>();
  for (const row of last.values()) {
    const state_ = text(row.state);
    if (state_ !== "pending" && state_ !== "overdue" && state_ !== "undetermined") continue;
    const obligation = text(row.obligation);
    if (!fieldsByObligation.has(obligation)) {
      const held = seenHeld(state, ctx, obligation);
      fieldsByObligation.set(obligation, held === null || held.row.withdrawn_at !== null ? null : fieldsOf(held));
    }
    const fields = fieldsByObligation.get(obligation);
    if (fields === null || fields === undefined) continue;
    const ask = askOf(fields, json<OccurrenceTrigger>(row.trigger));
    if (ask !== null) out.push({ deadline: text(row.occurrence), ask });
  }
  return accept(out);
}
