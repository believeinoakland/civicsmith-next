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
import { obligorBinding } from "./fields.ts";
import { fieldsOf, heldIds, periodOf, seenHeld } from "./held.ts";
import { askOf, dayOf, deriveAll, isKey, transitionOf, windowStart } from "./occurrences.ts";
import { accept, must, refuse } from "./outcome.ts";
import { type Rests, sameMatch, transitionSight } from "./rests.ts";
import { canonical, isCalendarDateText, json, pageLimit, secondOf, text } from "./shapes.ts";
import { inTransaction, type ObligationsState, runIn } from "./state.ts";
import { EVENTS_UNREAD, OBLIGATION, RUN, TRANSITION } from "./tables.ts";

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

/** How many recorded changes a read takes from storage at once while it fills a page with those the call may see. */
const BATCH = 200;

/** Why a state changed, from the last recorded (its state and what it rested on) and what is derived now: a match is
 *  the cause where the governing match differs from the one the last change rested on, whatever second it was made in. */
// canon:35b01g — Transition, of an occurrence
function causeOf(
  last: { readonly state: string; readonly rests: Rests } | undefined,
  now: Occurrence,
  rests: Rests,
): TransitionCause {
  if (last === undefined) return "first_derived";
  if (rests.match !== null && !sameMatch(rests.match, last.rests.match)) return "matched";
  if (rests.evidence !== null && (now.state === "met" || now.state === "met_late")) return "evidence_read";
  if (last.state === "pending" && now.state === "overdue") return "due_passed";
  return "source_changed";
}

/** The last change recorded for an occurrence, whoever may see it: its state and what it rested on. */
function lastRecorded(
  state: ObligationsState,
  obligation: string,
  key: string,
): { readonly state: string; readonly rests: Rests } | undefined {
  const [row] = state.rows(
    sql`SELECT state, rests FROM ${TRANSITION} WHERE obligation = ${obligation} AND occurrence = ${key} ORDER BY write_order DESC LIMIT 1`,
  );
  return row === undefined ? undefined : { state: text(row.state), rests: json<Rests>(row.rests) };
}

/** Derives one standing obligation's occurrences as of the firing's instant and appends a transition for each whose
 *  state differs from the last recorded, with what that state rests on. A firing repeated appends nothing more. A
 *  withdrawn obligation is no longer adopted, so nothing more is recorded for it. Occurrences whose trigger source
 *  could not be read are not derived, so nothing is recorded for them. An event trigger's events are read through
 *  time's synchronous read, within its cut; where that read is cut or refused, the pass records so for the obligation,
 *  and a pass that reads them whole clears it. A contract's period is read beside a clause's obligation. */
// canon:5zj7n7 — Each change of an occurrence's state is recorded, append-only, the one stored exception to deriving occurrences on read
// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
// canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
async function recordFor(state: ObligationsState, ctx: CallContext, id: string, asOf: Instant): Promise<void> {
  const held = seenHeld(state, ctx, id);
  if (held === null || held.row.withdrawn_at !== null) return;
  const today = dayOf(state, asOf);
  const derived = await deriveAll(
    state,
    ctx,
    held,
    windowStart(state, held, today),
    today,
    asOf,
    periodOf(state, ctx, fieldsOf(held)),
    "concerning",
  );
  const at = state.now();
  const cut = derived.unread.find((one) => one.source === "events");
  inTransaction(state, ctx, (tx) => {
    if (cut === undefined) runIn(tx, sql`DELETE FROM ${EVENTS_UNREAD} WHERE obligation = ${id}`);
    else
      runIn(
        tx,
        sql`INSERT INTO ${EVENTS_UNREAD} (obligation, why, code, as_of) VALUES (${id}, ${cut.why}, ${cut.code}, ${asOf}) ON CONFLICT (obligation) DO UPDATE SET why = excluded.why, code = excluded.code, as_of = excluded.as_of`,
      );
    for (const occurrence of derived.occurrences) {
      const last = lastRecorded(state, id, occurrence.key);
      if (last !== undefined && last.state === occurrence.state) continue;
      const rests = derived.rests.get(occurrence.key) as Rests;
      must(
        append(tx, TRANSITION, {
          obligation: id,
          occurrence: occurrence.key,
          state: occurrence.state,
          as_of: asOf,
          recorded_at: at,
          cause: causeOf(last, occurrence, rests),
          trigger: JSON.stringify(occurrence.trigger),
          derivation: JSON.stringify(occurrence.derivation),
          rests: JSON.stringify(rests),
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

/** The position of a recorded change in every page of them: what the change says of itself, its table's own key, so
 *  that it names one change and tells nothing of how many were recorded before it, those the call may not see among
 *  them. */
// canon:m3nb22 — A count is a disclosure
const positionOf = (row: Record<string, unknown>): string =>
  canonical([text(row.obligation), text(row.occurrence), text(row.state), text(row.as_of)]);

/** Where in the order recorded a page after the position goes on from, or `null` where the position names no recorded
 *  change the call may see. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function placeAfter(
  state: ObligationsState,
  seen: (row: Record<string, unknown>) => boolean,
  position: string,
): number | null {
  let named: unknown;
  try {
    named = JSON.parse(position);
  } catch {
    return null;
  }
  if (!Array.isArray(named) || named.length !== 4 || !named.every((one) => typeof one === "string")) return null;
  const [obligation, occurrence, reached, asOf] = named as [string, string, string, string];
  const [made] = state
    .rows(
      sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${obligation} AND occurrence = ${occurrence} AND state = ${reached} AND as_of = ${asOf}`,
    )
    .filter(seen);
  return made === undefined ? null : Number(made.write_order);
}

/** Reads recorded changes in write order after a position, a batch at a time, keeping those the filter takes, until
 *  the page holds one more than its limit or the rows end; a filter that answers `"stop"` ends the read. */
function scan(
  state: ObligationsState,
  after: number,
  limit: number,
  batch: (after: number) => readonly Record<string, unknown>[],
  take: (row: Record<string, unknown>) => boolean | "stop",
): Record<string, unknown>[] {
  const out: Record<string, unknown>[] = [];
  let from = after;
  for (;;) {
    const rows = batch(from);
    for (const row of rows) {
      const taken = take(row);
      if (taken === "stop") return out;
      if (taken) out.push(row);
      if (out.length > limit) return out;
    }
    const last = rows.at(-1);
    if (rows.length < BATCH || last === undefined) return out;
    from = Number(last.write_order);
  }
}

/** Takes an obligation (or every one the call may see), an occurrence's key (or every one), a day (or every one), a
 *  position and a limit, and answers a page of the transitions recorded on or before that day that the call may see,
 *  in the order recorded. Read from storage a batch at a time, by obligation and occurrence where named. */
// canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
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
  if (a.obligation !== null && seenHeld(state, ctx, a.obligation) === null) return refuse("obligation_unknown");
  const seen = transitionSight(state, ctx);
  const after = a.after === null ? 0 : placeAfter(state, seen, a.after);
  if (after === null) return refuse("position_malformed");
  const obligation = a.obligation;
  const occurrence = a.occurrence;
  const batch = (from: number) =>
    obligation === null
      ? state.rows(
          sql`SELECT * FROM ${TRANSITION} WHERE write_order > ${from} AND (${occurrence} IS NULL OR occurrence = ${occurrence}) ORDER BY write_order LIMIT ${BATCH}`,
        )
      : state.rows(
          sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${obligation} AND (${occurrence} IS NULL OR occurrence = ${occurrence}) AND write_order > ${from} ORDER BY write_order LIMIT ${BATCH}`,
        );
  // Rows are recorded in time order, so the first recorded after the day ends the read.
  const rows = scan(state, after, limit, batch, (row) =>
    a.knownOn !== null && dayOf(state, text(row.recorded_at)) > a.knownOn ? "stop" : seen(row),
  );
  const page = rows.slice(0, limit);
  const last = page.at(-1);
  return accept({
    items: page.map(transitionOf),
    next: rows.length > limit && last !== undefined ? positionOf(last) : null,
  });
}

/** The state recorded as known on a day that the call may see: the latest such transition recorded on or before it,
 *  or `null` where none was recorded (for an occurrence just derived too). */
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
  const seen = transitionSight(state, ctx);
  const known = state
    .rows(
      sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${obligation} AND occurrence = ${occurrence} ORDER BY write_order`,
    )
    .filter((row) => dayOf(state, text(row.recorded_at)) <= day && seen(row))
    .at(-1);
  return accept(known === undefined ? null : transitionOf(known));
}

/** Whether an obligation is withdrawn, memoised for one read. */
function withdrawnBy(state: ObligationsState): (obligation: string) => boolean {
  const memo = new Map<string, boolean>();
  return (obligation) => {
    let withdrawn = memo.get(obligation);
    if (withdrawn === undefined) {
      const [row] = state.rows(sql`SELECT withdrawn_at FROM ${OBLIGATION} WHERE id = ${obligation}`);
      withdrawn = row === undefined || row.withdrawn_at !== null;
      memo.set(obligation, withdrawn);
    }
    return withdrawn;
  };
}

/** Whether a person named obligor is, on the day the read is made, under a law the norms core answers is a benchmark
 *  for them, memoised for one read: such an obligation could not be declared now, and the binding reader leaves it
 *  out, so its recorded changes reach no "Noticed" and no live deadline while that stands. */
// canon:zwe76n — A person may be the obligor only where a law binds them by name or role
// canon:sdy0jj — A departure is called nonconforming or violated only against a norm that binds the body; against a benchmark it is a comparison
function benchmarkedFor(state: ObligationsState, ctx: CallContext): (obligation: string) => boolean {
  const today = dayOf(state, state.now());
  const memo = new Map<string, boolean>();
  return (obligation) => {
    let benchmarked = memo.get(obligation);
    if (benchmarked === undefined) {
      const held = seenHeld(state, ctx, obligation);
      benchmarked = held !== null && obligorBinding(state, ctx, fieldsOf(held), today)?.answer === "benchmark";
      memo.set(obligation, benchmarked);
    }
    return benchmarked;
  };
}

/** The transitions to overdue of adopted obligations recorded after the position that the call may see, each once,
 *  with the position to read after: the feed the slice that shows "Noticed" reads. A position is one this read made
 *  for a call that may see it, so one naming a transition the call may not see is refused as one this package did not
 *  make. An obligation withdrawn, or a person's under a law that is a benchmark for them today, is left out. */
// canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
// canon:p80hn5 — A fact from a public document follows that document's visibility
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
  const seen = transitionSight(state, ctx);
  const from = after === null ? 0 : placeAfter(state, (row) => row.state === "overdue" && seen(row), after);
  if (from === null) return refuse("position_malformed");
  const withdrawn = withdrawnBy(state);
  const benchmarked = benchmarkedFor(state, ctx);
  const rows = scan(
    state,
    from,
    limit - 1,
    (from) =>
      state.rows(
        sql`SELECT * FROM ${TRANSITION} WHERE state = 'overdue' AND write_order > ${from} ORDER BY write_order LIMIT ${BATCH}`,
      ),
    (row) => !withdrawn(text(row.obligation)) && !benchmarked(text(row.obligation)) && seen(row),
  );
  const page = rows.slice(0, limit);
  const last = page.at(-1);
  return accept({
    items: page.map(transitionOf),
    next: last === undefined ? after : (positionOf(last) as OverduePosition),
  });
}

/** The live deadlines time reads under the name `obligations`: each occurrence of a standing obligation whose last
 *  recorded transition leaves it pending, overdue or undetermined, where the call may see that transition and the
 *  obligation is not a person's under a law that is a benchmark for them today, with what
 *  its due date is counted from, read from the recorded transitions alone: the last of each occurrence, picked in
 *  storage. */
// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export function liveDeadlinesRead(
  state: ObligationsState,
  ctx: CallContext,
): Outcome<readonly LiveDeadline[], ForeignCode> {
  const seen = transitionSight(state, ctx);
  const benchmarked = benchmarkedFor(state, ctx);
  const out: LiveDeadline[] = [];
  const fieldsByObligation = new Map<string, ReturnType<typeof fieldsOf> | null>();
  for (const row of state.rows(
    sql`SELECT t.*, MAX(t.write_order) AS last FROM ${TRANSITION} AS t JOIN ${OBLIGATION} AS o ON o.id = t.obligation WHERE o.withdrawn_at IS NULL GROUP BY t.obligation, t.occurrence ORDER BY t.obligation, t.occurrence`,
  )) {
    const state_ = text(row.state);
    if (state_ !== "pending" && state_ !== "overdue" && state_ !== "undetermined") continue;
    const obligation = text(row.obligation);
    if (!fieldsByObligation.has(obligation)) {
      const held = seenHeld(state, ctx, obligation);
      fieldsByObligation.set(obligation, held === null ? null : fieldsOf(held));
    }
    const fields = fieldsByObligation.get(obligation);
    if (fields === null || fields === undefined || benchmarked(obligation) || !seen(row)) continue;
    const ask = askOf(fields, json<OccurrenceTrigger>(row.trigger));
    if (ask !== null) out.push({ deadline: text(row.occurrence), ask });
  }
  return accept(out);
}
