// The looks as they are kept: how one is told to a call, how a run of failures stands, and since when a source has
// answered that there is nothing at an address.
import type { InformationId } from "@civicsmith/intake-capture";
import { fallbackFigures } from "@civicsmith/intake-fetch";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { ActUnknown, Found, FoundRemoved, Look, OperationsPage, PositionMalformed, Watch } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { seenAct, seesDocument } from "./sight.ts";
import type { OperationsState } from "./state.ts";
import { LOOK } from "./tables.ts";
import { at, DAY, HOUR, isSet, json, pageOf, REMOVAL_WINDOW_HOURS, textOrNull } from "./values.ts";

export const foundOf = (row: Row): Found => json<Found>(row.found);

/** A look as the call is told it, or `null` where it names a document the call may not see. */
// canon:jkjtqp — A row of the log is shown only when the viewer may see every document it names, and rows about things mentioned are fenced alike
export function lookOf(state: OperationsState, ctx: CallContext, row: Row): Look | null {
  const [against, document] = [textOrNull(row.against), textOrNull(row.document)];
  if (against !== null && !seesDocument(state, ctx, against)) return null;
  if (document !== null && document !== against && !seesDocument(state, ctx, document)) return null;
  return {
    at: String(row.at) as Instant,
    as: String(row.as_member) as Actor,
    because: String(row.because) as Look["because"],
    address: String(row.address),
    movedTo: textOrNull(row.moved_to),
    route: textOrNull<NonNullable<Look["route"]>>(row.route),
    found: foundOf(row),
    against: against as InformationId | null,
    document: document as InformationId | null,
    isNew: isSet(row.is_new),
    rendered: isSet(row.rendered),
    flagged: isSet(row.flagged),
  };
}

/** How many looks are read from storage at a time. */
const BATCH = 50;

/** An act's looks, newest first, from before the one given. */
export function* looksBefore(state: OperationsState, act: string, before: number): Generator<Row> {
  for (let from = before; ; ) {
    const rows = state.rows(
      sql`SELECT * FROM ${LOOK} WHERE act = ${act} AND look < ${from} ORDER BY look DESC LIMIT ${BATCH}`,
    );
    yield* rows;
    const last = rows.at(-1);
    if (last === undefined || rows.length < BATCH) return;
    from = Number(last.look);
  }
}

// canon:sygewt — Every look is recorded, including one that found nothing
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export async function looksFor(
  state: OperationsState,
  ctx: CallContext,
  { act, after, limit }: { readonly act: string; readonly after: string | null; readonly limit: number },
): Promise<Outcome<OperationsPage<Look>, ActUnknown | PositionMalformed>> {
  if (seenAct(state, ctx, act, "watch", "request") === null) return refuse("act_unknown");
  const from = after === null ? Number.MAX_SAFE_INTEGER : state.orderOf(after);
  if (from === null) return refuse("position_malformed");
  const page = pageOf(
    looksBefore(state, act, from),
    limit,
    (row) => lookOf(state, ctx, row),
    (row) => state.shown(Number(row.look)),
  );
  return accept({ ...page, paused: pauseNow(state) });
}

/** The last look of an act that the call may be told of. */
export function lastLook(state: OperationsState, ctx: CallContext, act: string): Look | null {
  for (const row of looksBefore(state, act, Number.MAX_SAFE_INTEGER)) {
    const look = lookOf(state, ctx, row);
    if (look !== null) return look;
  }
  return null;
}

// ---- a run of failures ----

/** Findings that say a source could not be had. */
const FAILED: readonly string[] = ["refused", "unreachable"];
/** Findings that say nothing of the source, which neither end a run of failures nor lengthen it. */
const SILENT: readonly string[] = ["held_back", "not_sent"];

/** How a look counts in a run of failures. One that waits for its capture has not been answered yet, and an archive's
 *  copy says nothing of the publisher. */
const countOf = (row: Row): "failed" | "held" | "silent" | "reached" => {
  const word = String(row.word);
  if (FAILED.includes(word)) return "failed";
  if (word === "held_back") return "held";
  if (SILENT.includes(word) || row.route === "archive") return "silent";
  return word === "waiting" && row.document === null ? "silent" : "reached";
};

export type Failing = { readonly times: number; readonly heldBack: number; readonly since: Instant | null };

/** How many looks in a row have not reached the source at an address of an act, or at any where `key` is `null`, and
 *  when it was last reached. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:fyjjkw — The governor records capacity signals only, and its refusal is never counted as the source failing
export function failingAt(
  state: OperationsState,
  act: string,
  key: string | null,
): Failing & { readonly reached: Instant | null } {
  let times = 0;
  let heldBack = 0;
  let since: Instant | null = null;
  for (const row of looksBefore(state, act, Number.MAX_SAFE_INTEGER)) {
    if (key !== null && row.address_key !== key) continue;
    const counts = countOf(row);
    if (counts === "reached") return { times, heldBack, since, reached: String(row.at) as Instant };
    if (counts === "silent") continue;
    if (counts === "failed") times += 1;
    else heldBack += 1;
    since = String(row.at) as Instant;
  }
  return { times, heldBack, since, reached: null };
}

/** What a watch says of its last looks: the last that reached the source, and how many in a row have not. */
export function reachOf(state: OperationsState, act: string): Pick<Watch, "lastReached" | "failing"> {
  const { times, heldBack, since, reached } = failingAt(state, act, null);
  return { lastReached: reached, failing: since === null ? null : { times, since, heldBack } };
}

/** From when the archive fallback of an address is due by the act's own looks, or `null` while it is not. */
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
export function fallbackFrom(state: OperationsState, act: string, key: string): number | null {
  const { afterFailures, afterFewerFailures, afterDays } = fallbackFigures(state.given.fetching);
  const failures: number[] = [];
  for (const row of looksBefore(state, act, Number.MAX_SAFE_INTEGER)) {
    if (row.address_key !== key) continue;
    const counts = countOf(row);
    if (counts === "reached") break;
    if (counts === "failed") failures.push(Number(row.at_ms));
  }
  const first = failures.at(-1);
  if (first === undefined) return null;
  if (failures.length >= afterFailures) return failures[0] as number;
  return failures.length >= afterFewerFailures ? first + afterDays * DAY : null;
}

// ---- a removal ----

/** What a source that answered "not found" or "gone" now is said to have done: removed first when it first answered so
 *  with no look between that found the document there, and confirmed once a day has passed since. */
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
export function removedAs(
  state: OperationsState,
  look: { readonly act: string; readonly key: string; readonly at: number },
  status: 404 | 410,
): FoundRemoved {
  let first = look.at;
  for (const row of looksBefore(state, look.act, Number.MAX_SAFE_INTEGER)) {
    if (row.address_key !== look.key || Number(row.at_ms) > look.at) continue;
    if (row.word === "removed") first = Number(row.at_ms);
    else if (row.document !== null && row.route !== "archive") break;
  }
  return {
    found: "removed",
    status,
    first: at(first),
    confirmed: look.at - first >= REMOVAL_WINDOW_HOURS * HOUR,
  };
}

/** Whether a removal that a look of the act confirmed at the address still stands, no look since having found the
 *  document there. */
export function isRemovalTold(state: OperationsState, act: string, key: string): boolean {
  for (const row of looksBefore(state, act, Number.MAX_SAFE_INTEGER)) {
    if (row.address_key !== key) continue;
    if (row.word === "removed" && (foundOf(row) as FoundRemoved).confirmed && isSet(row.flagged)) return true;
    if (row.document !== null && row.route !== "archive") return false;
  }
  return false;
}
