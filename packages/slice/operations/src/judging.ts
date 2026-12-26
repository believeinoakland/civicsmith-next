// What a look found, judged against the version a member accepted, in two steps: equal bytes at once, and other bytes
// once their safety check cleared them and their first reading ended. Everything a finding sets off is written with it,
// and the look is marked settled last.
import type { ChangeKind } from "@civicsmith/found-recognisers";
import { recordSourceStatus, type SourceStatus, transportOf } from "@civicsmith/intake-capture";
import { type HeldWhy, useOf } from "@civicsmith/intake-file-safety";
import { compareCaptures, kindsTold } from "@civicsmith/intake-interpretation";
import { type HeldDocument, heldDocuments } from "@civicsmith/intake-review";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Found, FoundChanged, FoundIndeterminate, FoundWaiting, SourceNews } from "../contract.ts";
import {
  fallbackFrom,
  foundOf,
  isDocumentTold,
  isOvertaken,
  isRemovalTold,
  servedAt,
  standsOtherwise,
} from "./looks.ts";
import { PACKAGE_NAME } from "./names.ts";
import { type Asking, heldAsking } from "./sight.ts";
import { type OperationsState, plan, runIn, setReached } from "./state.ts";
import { ADDRESS, LOOK, NEWS, SOURCE } from "./tables.ts";
import { at, bit, isSet, msOf, nextCheck, numberOrNull, textOrNull, written } from "./values.ts";

/** A judgment of a document a look met: what was found, and whether either version was drawn by a browser. */
export type Judged = { readonly found: Found; readonly rendered: boolean };

/** The causes for which a file is asked about again by itself, so that a look waits on it. For any other it stays held
 *  until a member acts, and the look could not tell. */
// canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
const STILL_CHECKED: ReadonlySet<HeldWhy> = new Set<HeldWhy>([
  "awaiting_scan",
  "scanner_absent",
  "scanner_unreachable",
  "signatures_absent",
  "signatures_stale",
  "scan_undecided",
  "file_unreadable",
]);

const waiting = (on: FoundWaiting["for"], since: Instant): FoundWaiting => ({ found: "waiting", for: on, since });

/** Whether a document may be read, or what a look that met it says until it may. */
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export function readable(
  state: OperationsState,
  ctx: CallContext,
  document: string,
): FoundWaiting | FoundIndeterminate | null {
  const use = useOf(state.given.safety, ctx, document as Id<string>, null);
  // A file that nobody has looked at yet, as a large one is for a moment after its capture, waits like any other.
  if (!use.ok)
    return use.code === "file_unknown"
      ? waiting("safety_check", state.instant())
      : { found: "indeterminate", why: "version_removed" };
  if (use.value.use === "released") return null;
  return STILL_CHECKED.has(use.value.why)
    ? waiting("safety_check", use.value.since)
    : { found: "indeterminate", why: "held_from_use" };
}

export const isShell = (document: HeldDocument | null): boolean => document?.page?.shell === true;
const isRendered = (document: HeldDocument | null): boolean => (document?.page?.rendered ?? null) !== null;

/** An earlier settled look of the act that judged this version against the same one. One that could not tell settled
 *  nothing: what was not read then may be read now, so the two are compared anew. */
// canon:6c70ab — When the stack was only likely, the answer is "undetermined"
function judgedBefore(state: OperationsState, act: string, against: string, document: string): Found | null {
  const row = state.row(
    sql`SELECT found FROM ${LOOK} WHERE act = ${act} AND document = ${document} AND against = ${against} AND settled = 1 AND word IN ('changed', 'unchanged') AND json_extract(found, '$.judged') IS NOT 'undetermined' ORDER BY look DESC LIMIT 1`,
  );
  return row === null ? null : foundOf(row);
}

type Met = { readonly document: string; readonly key: string; readonly at: Instant };

/** Judges a document a look met against the version the act has. */
// canon:9jg1bq — A removal is confirmed only by a look 24 hours after the first, and a redirect is recorded as a move
export async function judge(
  state: OperationsState,
  ctx: CallContext,
  { act, row }: Asking,
  against: string | null,
  { document, key, at }: Met,
): Promise<Judged> {
  const asked = [document, against].filter((one) => one !== null) as Id<string>[];
  const [met = null, accepted = null] = heldDocuments(state.given.reviewing, ctx, asked);
  const rendered = isRendered(met) || isRendered(accepted);
  const said = (found: Found): Judged => ({ found, rendered });
  if (met === null) return said({ found: "indeterminate", why: "version_removed" });
  if (against === null) return said({ found: "first" });
  if (accepted === null) return said({ found: "indeterminate", why: "version_removed" });
  // canon:k02as2 — A shell's match never reads "unchanged"
  // canon:ah7554 — A shell with stable bytes and absent content is "unwatchable", and a check on a shell grades no change
  if (isShell(met) || isShell(accepted)) return said({ found: "indeterminate", why: "shell" });
  // canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
  if (document === against || (met.capture !== null && met.capture === accepted.capture))
    return said({ found: "unchanged", by: "same_bytes" });
  if (act.kind === "request" && row.against_key !== null && row.against_key !== key)
    return said({ found: "indeterminate", why: "other_address" });
  const before = judgedBefore(state, act.act, against, document);
  if (before !== null) return said(before);
  const held = readable(state, ctx, document) ?? readable(state, ctx, against);
  if (held !== null) return said(held);
  return said(await compared(state, ctx, against, document, at));
}

/** What moved between two versions in use, as the package that reads them says. */
// canon:vxyv0j — Detecting change is mechanical, what a change means is not, and a change raises a flag for a member
async function compared(
  state: OperationsState,
  ctx: CallContext,
  before: string,
  after: string,
  since: Instant,
): Promise<Found> {
  const answer = await call(state.given.ops, ctx, compareCaptures, { before, after });
  if (!answer.ok) {
    switch (answer.code) {
      case "text_waiting":
      case "reading_under_way":
      case "files_unavailable":
        return waiting("reading", since);
      case "document_not_in_use":
        // It went out of use since it was asked about.
        return readable(state, ctx, after) ?? readable(state, ctx, before) ?? waiting("reading", since);
      case "addresses_differ":
        return { found: "indeterminate", why: "other_address" };
      case "document_unknown":
      case "nothing_captured":
        return { found: "indeterminate", why: "version_removed" };
      default:
        throw new TypeError(`operations: two versions were not compared (${answer.code})`);
    }
  }
  const { verdict, significance, changes } = answer.value;
  const changed = (judged: FoundChanged["judged"]): FoundChanged => {
    const counts = new Map<string, number>();
    for (const { type } of changes) counts.set(type, (counts.get(type) ?? 0) + 1);
    const counted = [...counts].map(([kind, count]) => ({ kind: kind as ChangeKind, count }));
    return { found: "changed", judged, significance, changes: counted };
  };
  switch (verdict) {
    case "identical":
      return { found: "unchanged", by: "same_bytes" };
    // canon:2x3pt2 — When only machinery moved the answer is "unchanged", when only furniture moved "restyled", and both are confirmations
    case "unchanged":
      return { found: "unchanged", by: "only_machinery" };
    case "restyled":
      return { found: "unchanged", by: "only_surroundings" };
    case "routine":
      return changed("routine");
    case "changed":
      return changed("changed");
    // canon:6c70ab — When the stack was only likely, the answer is "undetermined"
    // canon:vv9nz7 — When uncertain, monitoring is noisy
    case "undetermined":
      return changed("undetermined");
    case "unwatchable":
      return { found: "indeterminate", why: "shell" };
  }
}

// ---- what an act watches for ----

/** Notes anew what the document judged against is, by which a watch's frequency is governed. */
// canon:3ws79s — An address's own authored frequency governs how often it is checked; otherwise its contract does
// canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
export function noteKind(state: OperationsState, tx: Transaction, ctx: CallContext, act: string): void {
  const against = textOrNull(state.row(sql`SELECT against FROM ${SOURCE} WHERE act = ${act}`)?.against);
  let watching: string | null = null;
  let degraded = false;
  if (against !== null) {
    const [held = null] = heldDocuments(state.given.reviewing, ctx, [against as Id<string>]);
    const [told = null] = kindsTold(state.given.interpreting, ctx, [against as Id<string>]);
    if (isShell(held)) watching = "unmonitorable";
    else if (told !== null && typeof told === "object") {
      watching = told.kind.watching;
      degraded = told.entries !== null && told.entries !== "read" && told.entries !== "not_yet";
    }
  }
  runIn(tx, sql`UPDATE ${SOURCE} SET watching = ${watching}, degraded = ${bit(degraded)} WHERE act = ${act}`);
}

/** Has later looks of an act judged against another version. Its next turn is worked out by whoever asks it. */
// canon:raxyqd — A changed watched address is captured anew, and a watch never advances the baseline
export function judgeAgainst(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  act: string,
  document: string | null,
  key: string | null,
): void {
  runIn(
    tx,
    sql`UPDATE ${SOURCE} SET against = ${document}, against_key = ${key}, against_from = CASE WHEN against IS ${document} THEN against_from ELSE (SELECT COALESCE(MAX(look), 0) FROM ${LOOK} WHERE act = ${act}) END, quiet = 0 WHERE act = ${act}`,
  );
  noteKind(state, tx, ctx, act);
}

// ---- settling a look ----

/** Whether a finding makes its look quiet, resets the count of quiet looks, or leaves it as it was. */
// canon:79x0sj — A quiet source earns a longer interval step by step, never past monthly, and only from a contract default
function quietness(look: Row, found: Found, standing: number): "quiet" | "reset" | "as_it_was" {
  // The count of an act set going again since is its own.
  if (Number(look.standing) !== standing) return "as_it_was";
  if (["held_back", "not_sent", "first", "waiting"].includes(found.found)) return "as_it_was";
  if (found.found !== "unchanged" || look.route === "archive") return "reset";
  return look.because === "due" ? "quiet" : "as_it_was";
}

/** Writes how a document's source stands, where the document is still held, and what was `found` of it. */
const stand = (
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  document: string,
  status: SourceStatus["status"],
  only?: "status" | "flag",
  found?: { readonly served: string | null; readonly at: Instant; readonly isAnew: (last: Instant) => boolean },
): void =>
  void recordSourceStatus(
    state.given.capturing,
    tx,
    ctx,
    document as Id<string>,
    status,
    only,
    found && {
      by: PACKAGE_NAME,
      at: found.at,
      isAnew: found.isAnew,
      ...(found.served !== null && { served: found.served as Id<string> }),
    },
  );

/** The version a source itself served just before a look, where it is neither the one met now nor the one judged
 *  against. */
function servedBefore(state: OperationsState, look: Row, document: string | null): string | null {
  const row = state.row(
    sql`SELECT document FROM ${LOOK} WHERE act = ${String(look.act)} AND address_key = ${String(look.address_key)} AND look < ${Number(look.look)} AND document IS NOT NULL AND route IS NOT 'archive' ORDER BY look DESC LIMIT 1`,
  );
  const before = textOrNull(row?.document);
  return before === document || before === look.against ? null : before;
}

/** When the source of the version judged against last served it, as its own fetches and the act's looks have it: of an
 *  archive's copy, when the archive took it. `null` where nothing says, as of a file that somebody gave. */
function lastServed(state: OperationsState, ctx: CallContext, look: Row): number | null {
  const fetches = transportOf(state.given.capturing, ctx, String(look.against) as Id<string>);
  const times = fetches.ok
    ? fetches.value.map(({ through, at }) => msOf(through.route === "archive" ? through.archivedAt : at))
    : [];
  const found = state.row(
    sql`SELECT MAX(CASE WHEN route IS 'archive' THEN served_ms ELSE COALESCE(served_ms, at_ms) END) AS last FROM ${LOOK} WHERE act = ${String(look.act)} AND address_key = ${String(look.address_key)} AND against = ${String(look.against)} AND word = 'unchanged'`,
  )?.last;
  if (found != null) times.push(Number(found));
  return times.length === 0 ? null : Math.max(...times);
}

/** Whether what a look met is an archive's copy no newer than the version judged against, so that it says of no change.
 *  Where either date cannot be told, it is not taken for one. */
// canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
// canon:vv9nz7 — When uncertain, monitoring is noisy
function isOlderCopy(state: OperationsState, ctx: CallContext, look: Row): boolean {
  if (look.route !== "archive" || look.document === null || look.against === null) return false;
  const [taken, served] = [numberOrNull(look.served_ms), lastServed(state, ctx, look)];
  return taken !== null && served !== null && taken <= served;
}

/** When the source last served another version at a look's address than the one that look was judged against, as the
 *  looks of its act before it have that. For `every`, as every act's looks have it, whenever they were made; and then
 *  any other answer counts too, one that nothing was taken in from, or that there is nothing there. A version counts
 *  as another until a look finds that the two say the same: what waits or is held from use may be one. `0` for never. */
// canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
// canon:hdw49z — The wait for a scan has no promised length, and the document says that it is waiting and since when
// canon:vv9nz7 — When uncertain, monitoring is noisy
function lastOther(state: OperationsState, look: Row, every: boolean): number {
  const [act, number, all] = [String(look.act), Number(look.look), bit(every)];
  const against = textOrNull(look.against);
  const met = textOrNull(look.document) ?? against;
  const other = state.row(
    sql`SELECT MAX(COALESCE(l.served_ms, l.at_ms)) AS last FROM ${LOOK} l WHERE l.address_key = ${String(look.address_key)} AND l.look <> ${number} AND (${all} = 1 OR (l.act = ${act} AND l.look < ${number})) AND ((l.document NOT IN (${against}, ${met}) AND NOT EXISTS (SELECT 1 FROM ${LOOK} s WHERE s.word = 'unchanged' AND (${all} = 1 OR s.act = ${act}) AND ((s.document = l.document AND s.against = ${against}) OR (s.document = ${against} AND s.against = l.document)))) OR (${all} = 1 AND l.document IS NULL AND (l.word IN ('removed', 'not_taken', 'not_followed') OR json_extract(l.found, '$.why') IN ('not_rendered', 'version_removed'))))`,
  );
  return Number(other?.last ?? 0);
}

/** Whether a look that found the version judged against shows that its source serves it: at that look, or, by an
 *  archive's copy, since the source last served another (`lastOther`). A copy that nothing dates shows no such thing. */
// canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
const showsStanding = (state: OperationsState, look: Row, every: boolean): boolean =>
  look.route !== "archive" || Number(look.served_ms ?? 0) > lastOther(state, look, every);

/** Whether an earlier look flagged the same since the version judged against was taken for that, and none between found
 *  that the source served that one again since (`showsStanding`), nor flagged that it was gone from there before what is
 *  met now was served. Of a change the same is this very version flagged as one; of a version that nobody can tell from
 *  the one judged against, any flagged, whether or not it could be told: where part of the text is not read each new
 *  copy would else raise the same doubt again. */
// canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
// canon:vxyv0j — Detecting change is mechanical, what a change means is not, and a change raises a flag for a member
// canon:6c70ab — When the stack was only likely, the answer is "undetermined"
function isTold(state: OperationsState, { row }: Asking, look: Row, { judged }: FoundChanged): boolean {
  const [name, number, against] = [String(look.act), Number(look.look), textOrNull(look.against)];
  const served = look.route === "archive" ? numberOrNull(look.served_ms) : servedAt(look);
  const isUntold = judged === "undetermined";
  const told = state.row(
    sql`SELECT look, COALESCE(served_ms, at_ms) AS served FROM ${LOOK} WHERE act = ${name} AND word = 'changed' AND (${bit(isUntold)} = 1 OR (document = ${textOrNull(look.document)} AND json_extract(found, '$.judged') IS NOT 'undetermined')) AND against = ${against} AND flagged = 1 AND look > ${Number(row.against_from)} AND look <> ${number} ORDER BY look DESC LIMIT 1`,
  );
  if (told === null) return false;
  const since = state.rows(
    sql`SELECT * FROM ${LOOK} WHERE act = ${name} AND address_key = ${String(look.address_key)} AND against = ${against} AND (word = 'unchanged' OR (word = 'removed' AND flagged = 1 AND COALESCE(served_ms, at_ms) < ${served})) AND look > ${Number(told.look)} AND look < ${number}`,
  );
  return !since.some(
    (one) =>
      one.word === "removed" ||
      (showsStanding(state, one, false) && (one.route !== "archive" || Number(one.served_ms) > Number(told.served))),
  );
}

type Telling = {
  /** Whether the look flags what cites the document. */
  readonly flagged: boolean;
  /** Whether the look is of the address the version judged against came from. */
  readonly isItsSource: boolean;
  /** Whether the source serves another version than the one judged against, whether or not that was told before. */
  readonly moved: boolean;
};

/** Whether an archive's copy shows that a source went back to its document since that was said to be changed, removed or
 *  unwatchable, and since any look had another answer of it. */
// canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
function wentBack(state: OperationsState, look: Row, held: HeldDocument | null): boolean {
  const said = held?.source ?? null;
  if (said === null || said.status === "unchanged") return false;
  return Number(look.served_ms) > msOf(said.at) && showsStanding(state, look, true);
}

/** Writes on the documents what a finding says of their source. A project's own ordinary confirmation is not written:
 *  a fresh date there would tell others that someone watches it. Nor is anything that an address the version did not
 *  come from answers, which says nothing of its source; nor what a look that settles late found, where another found the
 *  source later. Answers the documents told of a change or a removal, each act's look telling only what no other told
 *  before. */
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:e395cv — An information item's source status
// canon:m3nb22 — A count is a disclosure
function writeSource(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  { act }: Asking,
  look: Row,
  found: Found,
  { flagged, isItsSource, moved }: Telling,
): readonly string[] {
  const [document, against] = [textOrNull(look.document), textOrNull(look.against)];
  const heldAs = (one: string) => heldDocuments(state.given.reviewing, ctx, [one as Id<string>])[0] ?? null;
  const told: string[] = [];
  if ((flagged || moved) && (found.found === "removed" || found.found === "changed")) {
    const status = found.found === "removed" ? "removed" : "modified";
    for (const one of [against, servedBefore(state, look, document)]) {
      if (one === null) continue;
      const source = heldAs(one)?.source ?? null;
      const isOtherwise = source !== null && source.status !== status;
      const isAnew = (last: Instant) => standsOtherwise(state, look, found, one, msOf(last));
      const finding = { served: document, at: at(servedAt(look)), isAnew };
      const isLate = isOvertaken(state, look, one, status);
      if ((flagged || isOtherwise) && !isDocumentTold(state, look, found, one)) {
        stand(state, tx, ctx, one, status, isLate ? "flag" : undefined, finding);
        told.push(one);
      } else if (isOtherwise && !isLate) stand(state, tx, ctx, one, status, "status", finding);
    }
  }
  // canon:ah7554 — A shell with stable bytes and absent content is "unwatchable", and a check on a shell grades no change
  if (found.found === "indeterminate" && against !== null && (found.why === "shell" || found.why === "not_rendered"))
    if ((isItsSource || isShell(heldAs(against))) && !isOvertaken(state, look, against, "unwatchable"))
      stand(state, tx, ctx, against, "unwatchable");
  if (document === null || !isItsSource) return told;
  if (found.found !== "unchanged" && found.found !== "changed") return told;
  if (look.route === "archive") {
    if (found.found === "unchanged" && against !== null && wentBack(state, look, heldAs(against)))
      stand(state, tx, ctx, against, "unchanged");
    return told;
  }
  const isLate = (one: string) => isOvertaken(state, look, one, "unchanged");
  const wasOther = (one: string) => (heldAs(one)?.source?.status ?? "unchanged") !== "unchanged";
  if ((wasOther(document) || (found.found === "unchanged" && act.project === null)) && !isLate(document))
    stand(state, tx, ctx, document, "unchanged");
  // Another copy that says the same shows that the source still serves the version judged against.
  if (found.found === "unchanged" && against !== null && against !== document && wasOther(against) && !isLate(against))
    stand(state, tx, ctx, against, "unchanged");
  return told;
}

/** What a look tells the feed of news. A version served again is none, and nor is an archive's older copy. */
function newsOf(state: OperationsState, look: Row, found: Found, tells: { flagged: boolean; isOlder: boolean }) {
  const news = (what: SourceNews["news"]) => what;
  if (found.found === "first") return news("first");
  if (found.found === "removed") return tells.flagged ? news("removed") : null;
  if (found.found !== "changed" || tells.isOlder) return null;
  const given = state.row(
    sql`SELECT n.look FROM ${NEWS} n JOIN ${LOOK} l ON l.look = n.look WHERE n.act = ${String(look.act)} AND n.news = 'changed' AND l.document = ${textOrNull(look.document)} AND l.against = ${textOrNull(look.against)} LIMIT 1`,
  );
  return given === null ? news("changed") : null;
}

/** Settles a look: writes what its finding sets off, then marks it settled. A look settled already, by an overlapping
 *  run, is left. */
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:18rb1g — The marker that says a piece of work is complete is written last
export function settle(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  number: number,
  { found, rendered }: Judged,
): void {
  const [look] = runIn(tx, sql`SELECT * FROM ${LOOK} WHERE look = ${number} AND settled = 0`);
  if (look === undefined) return;
  const name = String(look.act);
  const asking = heldAsking(state, name);
  if (asking === null) return;
  const { act, row } = asking;
  if (found.found === "waiting") {
    runIn(
      tx,
      sql`UPDATE ${LOOK} SET word = 'waiting', found = ${written(found)}, rendered = ${bit(rendered)}, check_ms = ${nextCheck(state.now(), Number(look.at_ms))} WHERE look = ${number}`,
    );
    return;
  }
  const key = String(look.address_key);
  // A mirror's "not found" says nothing of a version that came from elsewhere.
  const isItsSource = act.kind === "watch" || row.against_key === key;
  const isOlder = found.found === "changed" && isOlderCopy(state, ctx, look);
  const moved = found.found === "changed" && found.judged !== "routine" && look.against !== null && !isOlder;
  const flagged =
    (moved && !isTold(state, asking, look, found)) ||
    (found.found === "removed" &&
      found.confirmed &&
      look.against !== null &&
      isItsSource &&
      !isRemovalTold(state, asking, look));
  const told = writeSource(state, tx, ctx, asking, look, found, { flagged, isItsSource, moved });
  if (found.found === "first" && row.against === null) judgeAgainst(state, tx, ctx, name, String(look.document), key);
  const news = newsOf(state, look, found, { flagged, isOlder });
  if (news !== null) {
    const position = state.reached("news") + 1;
    runIn(tx, sql`INSERT INTO ${NEWS} (position, act, look, news) VALUES (${position}, ${name}, ${number}, ${news})`);
    setReached(tx, "news", position);
  }
  const quiet = quietness(look, found, act.standing);
  if (quiet !== "as_it_was")
    runIn(tx, sql`UPDATE ${SOURCE} SET quiet = ${quiet === "quiet" ? Number(row.quiet) + 1 : 0} WHERE act = ${name}`);
  runIn(
    tx,
    sql`UPDATE ${LOOK} SET word = ${found.found}, found = ${written(found)}, rendered = ${bit(rendered)}, flagged = ${bit(flagged)}, told = ${bit(told.some((one) => one === look.against))}, told_before = ${told.find((one) => one !== look.against) ?? null}, settled = 1, check_ms = NULL WHERE look = ${number}`,
  );
  noteFallback(state, tx, name, key);
  plan(state, tx, act);
}

/** Notes from when the archive fallback of an address is due, asked for once in each run of failures. */
// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
function noteFallback(state: OperationsState, tx: Transaction, act: string, key: string): void {
  const from = fallbackFrom(state, act, key);
  const [held] = runIn(tx, sql`SELECT fallback_asked FROM ${ADDRESS} WHERE act = ${act} AND address_key = ${key}`);
  if (held === undefined) return;
  const isAsked = isSet(held.fallback_asked) && from !== null;
  runIn(
    tx,
    sql`UPDATE ${ADDRESS} SET fallback = ${isAsked ? null : from}, fallback_asked = ${bit(isAsked)} WHERE act = ${act} AND address_key = ${key}`,
  );
}
