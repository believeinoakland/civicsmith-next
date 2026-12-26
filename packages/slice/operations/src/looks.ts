// The looks as they are kept: how one is told to a call, how a run of failures stands, and since when a source has
// answered that there is nothing at an address.
import type { InformationId, SourceStatus } from "@civicsmith/intake-capture";
import { fallbackFigures } from "@civicsmith/intake-fetch";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type { ActUnknown, OperationsPage, PositionMalformed } from "@civicsmith/slice-standing-acts";
import type {
  CannotTell,
  Found,
  FoundChanged,
  FoundCounts,
  FoundIndeterminate,
  FoundRemoved,
  Look,
  Watch,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { type Asking, seenAct, seesDocument } from "./sight.ts";
import { type OperationsState, pauseNow } from "./state.ts";
import { LOOK } from "./tables.ts";
import { at, bit, DAY, HOUR, isSet, json, pageOf, REMOVAL_WINDOW_HOURS, textOrNull } from "./values.ts";

export const foundOf = (row: Row): Found => json<Found>(row.found);

/** The stops of the team's own browser, or of its own copy, which say nothing of the source. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
export const OWN_STOPS: readonly CannotTell[] = ["browser_stopped", "capture_stopped"];
export const isOwnStop = ({ why }: FoundIndeterminate): boolean => OWN_STOPS.includes(why);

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

/** How a finding counts in a run of failures. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
// canon:fyjjkw — The governor records capacity signals only, and its refusal is never counted as the source failing
export function foundCounts(found: Found, route: Look["route"]): FoundCounts {
  switch (found.found) {
    case "refused":
    case "unreachable":
      return "failed";
    case "held_back":
      return "held";
    case "not_sent":
    case "waiting":
      return "silent";
    default:
      return route === "archive" || (found.found === "indeterminate" && isOwnStop(found)) ? "silent" : "reached";
  }
}

/** How a look counts. One that met a document was answered, though it isn't settled yet. */
const countOf = (row: Row): FoundCounts =>
  row.word === "waiting" && row.document !== null && row.route !== "archive"
    ? "reached"
    : foundCounts(foundOf(row), textOrNull<NonNullable<Look["route"]>>(row.route));

/** Whether what could not be told was the source's answer: that the team's own browser or copy stopped is none. */
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
const isAnswered = (row: Row): boolean => {
  const found = foundOf(row);
  return found.found === "indeterminate" && !isOwnStop(found);
};

const SERVED: readonly string[] = ["first", "unchanged", "changed", "not_taken"];

/** Whether a look found the source serving something at the address, whether or not it was taken in or could be told
 *  from what is held. */
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
const wasServed = (row: Row): boolean => {
  if (row.route === "archive") return false;
  const word = String(row.word);
  return SERVED.includes(word) || row.document !== null || (word === "indeterminate" && isAnswered(row));
};

/** When what a look tells of was so: when the source served or answered it, or an archive took its copy; else when the
 *  look was made. */
export const servedAt = (row: Row): number => Number(row.served_ms ?? row.at_ms);

/** When an archive took the copy a look met, `0` where it met none or nothing dates it. */
// canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
const archivedAt = (row: Row): number =>
  row.route === "archive" && row.document !== null ? Number(row.served_ms ?? 0) : 0;

export type Failing = {
  readonly times: number;
  readonly heldBack: number;
  readonly since: Instant | null;
  /** When the first of the looks that failed was, and of those our own pacing held back. */
  readonly failedSince: Instant | null;
  readonly heldSince: Instant | null;
};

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
  let [failedSince, heldSince]: (Instant | null)[] = [null, null];
  const told = () => ({ times, heldBack, since, failedSince, heldSince }) as Failing;
  for (const row of looksBefore(state, act, Number.MAX_SAFE_INTEGER)) {
    if (key !== null && row.address_key !== key) continue;
    const counts = countOf(row);
    if (counts === "reached") return { ...told(), reached: String(row.at) as Instant };
    if (counts === "silent") continue;
    since = String(row.at) as Instant;
    if (counts === "failed") [times, failedSince] = [times + 1, since];
    else [heldBack, heldSince] = [heldBack + 1, since];
  }
  return { ...told(), reached: null };
}

/** What a watch says of its last looks: the last that reached the source, and how many in a row have not. */
export function reachOf(state: OperationsState, act: string): Pick<Watch, "lastReached" | "failing"> {
  const { times, heldBack, since, reached } = failingAt(state, act, null);
  return { lastReached: reached, failing: since === null ? null : { times, since, heldBack } };
}

/** A run of failures: how many, when the first was, and when the last. */
type Failures = { readonly times: number; readonly first: number; readonly last: number };

/** From when an archive may be asked after a run of failures, or `null` while it may not. */
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
export function dueAfter(state: OperationsState, { times, first, last }: Failures): number | null {
  const { afterFailures, afterFewerFailures, afterDays } = fallbackFigures(state.given.fetching);
  if (times >= afterFailures) return last;
  return times >= afterFewerFailures ? first + afterDays * DAY : null;
}

/** From when the archive fallback of an address is due by the act's own looks, or `null` while it is not. */
export function fallbackFrom(state: OperationsState, act: string, key: string): number | null {
  const failures: number[] = [];
  for (const row of looksBefore(state, act, Number.MAX_SAFE_INTEGER)) {
    if (row.address_key !== key) continue;
    const counts = countOf(row);
    if (counts === "reached") break;
    if (counts === "failed") failures.push(Number(row.at_ms));
  }
  const [last, first] = [failures[0], failures.at(-1)];
  return last === undefined || first === undefined ? null : dueAfter(state, { times: failures.length, first, last });
}

// ---- a removal ----

/** What a source that answered "not found" or "gone" now is said to have done: removed first when it first answered so
 *  with no look between that found it there, nor an archive's copy taken since, and confirmed once a day has passed. Of
 *  an act set going since against another version, no look before that counts: that version was met later. */
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
export function removedAs(
  state: OperationsState,
  { act, row: { against } }: Asking,
  look: { readonly key: string; readonly at: number },
  status: 404 | 410,
): FoundRemoved {
  let [first, archived] = [look.at, 0];
  for (const row of looksBefore(state, act.act, Number.MAX_SAFE_INTEGER)) {
    if (Number(row.standing) < act.standing && row.against !== against) break;
    if (row.address_key !== look.key || Number(row.at_ms) > look.at) continue;
    archived = Math.max(archived, archivedAt(row));
    if (row.word === "removed") {
      if (archived > servedAt(row)) break;
      first = Number(row.at_ms);
    } else if (wasServed(row)) break;
  }
  return {
    found: "removed",
    status,
    first: at(first),
    confirmed: look.at - first >= REMOVAL_WINDOW_HOURS * HOUR,
  };
}

/** Whether a removal of the version a look is judged against was flagged at its address and still stands, no look since
 *  having found anything there, nor an archive's copy taken since it last answered so. */
export function isRemovalTold(
  state: OperationsState,
  { act, row: asked }: Asking,
  { address_key, against }: Row,
): boolean {
  let archived = 0;
  for (const row of looksBefore(state, act.act, Number.MAX_SAFE_INTEGER)) {
    if (Number(row.look) <= Number(asked.against_from)) return false;
    if (row.address_key !== address_key) continue;
    archived = Math.max(archived, archivedAt(row));
    if (row.word === "removed") {
      if (archived > servedAt(row)) return false;
      if (isSet(row.flagged) && row.against === against) return true;
      archived = 0;
    }
    if (wasServed(row)) return false;
  }
  return false;
}

/** Whether a look of any act shows that between a look and another moment the source of a document stood otherwise than
 *  the look finds it, so that what it finds is another change or removal than one told at that moment. A source found in
 *  between to serve the document, or another copy that says the same, has changed anew since; so has one of which a
 *  removal was told in between; and one found to serve anything was removed anew. In between is by when the source served
 *  or answered each, since looks that waited settle in another order. */
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
export function standsOtherwise(
  state: OperationsState,
  look: Row,
  { found }: FoundChanged | FoundRemoved,
  document: string,
  then: number,
): boolean {
  const now = servedAt(look);
  const between = state.rows(
    sql`SELECT * FROM ${LOOK} WHERE address_key = ${String(look.address_key)} AND look <> ${Number(look.look)} AND COALESCE(served_ms, at_ms) BETWEEN ${Math.min(then, now)} AND ${Math.max(then, now)} AND (route IS NOT 'archive' OR served_ms IS NOT NULL)`,
  );
  if (found === "removed") return between.some((row) => wasServed(row) || archivedAt(row) > 0);
  const copies = new Set([document]);
  for (const row of state.rows(
    sql`SELECT document, against FROM ${LOOK} WHERE word = 'unchanged' AND (document = ${document} OR against = ${document})`,
  ))
    for (const one of [row.document, row.against]) if (one !== null) copies.add(String(one));
  return between.some(
    (row) =>
      copies.has(String(row.document)) ||
      (row.word === "removed" && ((isSet(row.told) && row.against === document) || row.told_before === document)),
  );
}

/** Whether a look of any act told a document already of the very change or removal that a look now finds at its address.
 *  Of a change the same is this very version, or, where nobody can tell it from the one judged against, any version. */
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
export function isDocumentTold(
  state: OperationsState,
  look: Row,
  found: FoundChanged | FoundRemoved,
  document: string,
): boolean {
  const [key, number] = [String(look.address_key), Number(look.look)];
  const isAny = found.found === "removed" || found.judged === "undetermined";
  const told = state.rows(
    sql`SELECT * FROM ${LOOK} WHERE address_key = ${key} AND look <> ${number} AND word = ${found.found} AND ((told = 1 AND against = ${document}) OR told_before = ${document}) AND (${bit(isAny)} = 1 OR (document = ${textOrNull(look.document)} AND json_extract(found, '$.judged') IS NOT 'undetermined'))`,
  );
  return told.some((one) => !standsOtherwise(state, look, found, document, servedAt(one)));
}

/** Whether a settled look of any act found the source of a document later than the look given did, and to stand
 *  otherwise than the status given: a look that waited settles after others that were made since. */
// canon:e395cv — An information item's source status
// canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
export function isOvertaken(
  state: OperationsState,
  look: Row,
  document: string,
  status: SourceStatus["status"],
): boolean {
  const isChange = bit(status === "modified");
  return (
    state.row(
      sql`SELECT look FROM ${LOOK} WHERE address_key = ${String(look.address_key)} AND look <> ${Number(look.look)} AND settled = 1 AND COALESCE(served_ms, at_ms) > ${servedAt(look)} AND (route IS NOT 'archive' OR served_ms IS NOT NULL) AND ((document = ${document} AND word IN ('first', 'unchanged', 'changed')) OR (against = ${document} AND (word = 'unchanged' OR (word = 'removed' AND json_extract(found, '$.confirmed') = 1) OR (word = 'indeterminate' AND json_extract(found, '$.why') IN ('shell', 'not_rendered')))) OR (${isChange} = 0 AND (told_before = ${document} OR (against = ${document} AND word = 'changed' AND json_extract(found, '$.judged') IS NOT 'routine')))) LIMIT 1`,
    ) !== null
  );
}
