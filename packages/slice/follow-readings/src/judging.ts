// Judging a look, and settling a reading. A look is judged once what it brought may be read, against the version served
// just before it; what follows of it is written on the document in the same transaction. The looks of one address are
// judged in the order they were made, and the readings of one thing settled in the order they were taken.

import { textStatesOf } from "@civicsmith/intake-acquisition";
import { recordSourceStatus } from "@civicsmith/intake-capture";
import { requestsUnder } from "@civicsmith/intake-gathering";
import { type ChangeShown, compareCaptures } from "@civicsmith/intake-interpretation";
import { heldDocuments } from "@civicsmith/intake-review";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { captureCame, documentWaits, type Found, REMOVAL_WINDOW_HOURS } from "@civicsmith/slice-operations";
import { addressKey } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { isBodyWhole, recordRead, takeRecords } from "./bodies.ts";
import { PACKAGE_NAME } from "./declare.ts";
import { whileReadable } from "./files.ts";
import { type HandedNow, handAgain, handDue, handsOn, leftOutNow } from "./handing.ts";
import { takeListing } from "./listings.ts";
import {
  type Base,
  goneSince,
  isHeld,
  isSame,
  isVersion,
  keptOf,
  type LookKept,
  lastFailed,
  lookKept,
  looksAfter,
  looksBefore,
  moveLook,
  moveReading,
  noteCame,
  placeOf,
  saidBy,
  servedAt,
  servedBefore,
} from "./looks.ts";
import { judgeRows } from "./rows.ts";
import { isTeamWide, keep, runIn, type State, standingOf } from "./state.ts";
import { DUE } from "./states.ts";
import { addressesOf } from "./subjects.ts";
import { ADDRESS, KEPT, LOOK, READING, SETTLED } from "./tables.ts";
import { readOrWhy } from "./told.ts";
import { accept, atOf, msOf, refuse } from "./values.ts";

/** What directs whatever is asked for something followed. */
export const directedBy = (followed: C.FollowedId) => ({ directed: "act", kind: "follow", act: followed }) as const;

// ---- what a look comes to ----

/** What a look comes to now: judged, with the version it was judged against; that it waits still, and what for; or
 *  `later`, where something of the team's own failed that may pass. `again` says that the version was met and judged
 *  before, and could not be told of then. */
type Comes =
  | {
      readonly found: Found;
      readonly before: string | null;
      readonly rows?: C.FollowReading["rows"];
      readonly again?: boolean;
      /** Whether its file was read, or is to be, as a version not met right before. */
      readonly isRead?: boolean;
    }
  | { readonly waits: Found | null }
  | "later";

/** What a judged look comes to. */
type Judged = Exclude<Comes, { waits: unknown } | "later">;

const SAME = { found: "unchanged", by: "same_bytes" } as const satisfies Found;
/** A version of which nobody can say whether what it says differs. */
// canon:8ghvb1 — Undetermined is a first-class answer
const UNTOLD = { found: "changed", judged: "undetermined", significance: null, changes: [] } as const satisfies Found;

/** What a comparison of two texts found, in the words of a look. */
function foundOf(shown: ChangeShown): Found {
  switch (shown.verdict) {
    case "unwatchable":
      return { found: "indeterminate", why: "shell" };
    case "identical":
      return SAME;
    case "unchanged":
    case "restyled":
      return { found: "unchanged", by: shown.why === "only_machinery" ? "only_machinery" : "only_surroundings" };
    default: {
      const kinds = [...new Set(shown.changes.map(({ type }) => type))];
      return {
        found: "changed",
        judged: shown.verdict,
        significance: shown.significance,
        changes: kinds.map((kind) => ({
          kind: kind as Extract<Found, { found: "changed" }>["changes"][number]["kind"],
          count: shown.changes.filter(({ type }) => type === kind).length,
        })),
      };
    }
  }
}

/** Whether a text will be read by itself, or never. */
type Readable = "read" | "coming" | "never";
function readable(state: State, ctx: CallContext, documents: readonly string[]): Readable {
  const stands = textStatesOf(state.given.acquiring, ctx, documents as readonly Id<string>[]).map((one): Readable => {
    const text = one?.state;
    if (text?.text === "read") return "read";
    // One that stands still because this copy reads nothing is read by no later try.
    if (text?.text === "waiting" || text?.text === "reading") return text.stalled?.next === null ? "never" : "coming";
    return "never";
  });
  return stands.includes("never") ? "never" : stands.includes("coming") ? "coming" : "read";
}

/** Compares the version a look met with the one before it: by their rows, or by their text once that is read. */
// canon:e7asd4 — How a follow's reads are taken and handed on
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
async function compared(
  state: State,
  ctx: CallContext,
  one: C.Followed,
  look: LookKept,
  before: string,
  document: string,
): Promise<Comes> {
  const { address, found: said, at } = look.look;
  const isPolicy = one.reads.of === "policy";
  const unread = { found: UNTOLD, before, rows: { why: "not_readable" } } as const;
  // The version before is held out of use by now, or was removed.
  if (documentWaits(state.given.operating, ctx, before as Id<string>) !== null) return unread;
  const byRows = isPolicy ? null : await judgeRows(state, ctx, one, { address, before, document });
  if (byRows === "later") return byRows;
  if (byRows !== null && "rows" in byRows) {
    const { judged, rows } = byRows;
    // The bytes differ and no row does: what differs is what stands round them.
    const found = judged === null ? ({ found: "unchanged", by: "only_surroundings" } as const) : { ...UNTOLD, judged };
    return { found, before, rows };
  }
  switch (readable(state, ctx, [before, document])) {
    case "never":
      return unread;
    case "coming":
      return { waits: { found: "waiting", for: "reading", since: said.found === "waiting" ? said.since : at } };
    case "read": {
      const shown = await call(state.given.ops, ctx, compareCaptures, { before, after: document });
      const rows = byRows === null ? null : { why: byRows.byText };
      if (shown.ok) return { found: foundOf(shown.value), before, rows };
      switch (shown.code) {
        // Something moved on since it was asked above: it is judged once that is done.
        case "text_waiting":
        case "reading_under_way":
        case "files_unavailable":
        case "document_not_in_use":
        case "document_unknown":
          return "later";
        default:
          return { found: UNTOLD, before, rows };
      }
    }
  }
}

/** What a look comes to now that nothing before it at its address waits. In a member's own call only what needs no file
 *  read is judged (`compares` is `false`), and the rest is left to the consumer. */
async function comesTo(
  state: State,
  ctx: CallContext,
  one: C.Followed,
  look: LookKept,
  compares: boolean,
): Promise<Comes> {
  const { found, document, route } = look.look;
  const place = placeOf(look);
  const base = servedBefore(state, ctx, one, place);
  if (document === null) {
    if (found.found !== "removed") return { waits: null };
    const { first, isConfirmed } = goneSince(state, place);
    const confirmed = isConfirmed || msOf(place.at) - msOf(first) >= REMOVAL_WINDOW_HOURS * 3_600_000;
    return { found: { ...found, first, confirmed }, before: base?.document ?? null };
  }
  const waits = documentWaits(state.given.operating, ctx, document);
  if (waits?.found === "indeterminate" && waits.why === "version_removed")
    return { found: waits, before: base?.document ?? null };
  const isAsBefore = base !== null && isSame(state, ctx, base.document, document);
  // An archive's copy that is no newer than what the source last served is none of its word, and leaves its failure as
  // it stood.
  if (route === "archive" && base !== null) {
    const failed = lastFailed(state, place);
    if (failed !== null && msOf(servedAt(state, ctx, look)) <= msOf(base.served))
      return { found: failed.look.found, before: base.document };
  }
  const met = base?.met?.look;
  // One of which it could not be told is compared anew, for more of it may be read by now.
  const isUntold = met?.found.found === "changed" && met.found.judged === "undetermined" && waits === null;
  const before = isAsBefore ? (isUntold ? met.before : null) : (base?.document ?? null);
  if (base !== null && isAsBefore && (before === null || !isHeld(state, before))) {
    // What a portal's page lists is read again, though it says nothing new, where the portal names other policies now.
    const isRead = one.reads.of === "policy_portal" && isAgain(state, look);
    return isRead && !compares ? { waits: null } : { found: SAME, before: base.document, isRead };
  }
  if (waits !== null) return waits.found === "waiting" ? { waits } : { found: waits, before };
  // What a portal's page or a body's list gives is read in it, though there is nothing to compare it with.
  if (before === null && (compares || !givesMore(one))) return { found: { found: "first" }, before, isRead: true };
  if (before === null || !compares) return { waits: null };
  const came = await compared(state, ctx, one, look, before, document);
  return came === "later" || "waits" in came ? came : { ...came, again: isAsBefore, isRead: true };
}

const isAgain = (state: State, { address }: LookKept): boolean =>
  state.rows(sql`SELECT n FROM ${ADDRESS} WHERE n = ${address} AND again = 1`).length > 0;
/** Whether the versions of what is followed give what is asked for next, or listed, beside what they say. */
const givesMore = ({ reads }: C.Followed): boolean => reads.of === "body" || reads.of === "policy_portal";
type Take = ((tx: Transaction) => void) | null;
/** Reads what a version gives, and answers what writes it in the transaction that judges the look; `null` for nothing. */
async function taken(
  state: State,
  ctx: CallContext,
  one: C.Followed,
  look: LookKept,
  came: Judged,
): Promise<Take | "later"> {
  const { document } = look.look;
  if (came.isRead !== true || document === null || !givesMore(one)) return null;
  // One held out of use since, or one that couldn't be compared, gives nothing that can be read either.
  if (documentWaits(state.given.operating, ctx, document) !== null) return null;
  return whileReadable(async () =>
    one.reads.of === "policy_portal"
      ? takeListing(state, ctx, one.reads, look, document)
      : takeRecords(state, ctx, one, look, document),
  );
}

// ---- what is written of it ----

/** How the source of a policy's text stands once its address answers again after it was gone: as it was served before, or
 *  changed since, as the looks before told it. */
function textStands(state: State, ctx: CallContext, look: LookKept, text: string): "unchanged" | "modified" {
  const { document } = look.look;
  if (document !== null && isSame(state, ctx, text, document)) return "unchanged";
  for (const { look: earlier } of looksBefore(state, placeOf(look))) {
    if (earlier.wrote === "modified") return "modified";
    if (earlier.document !== null && isSame(state, ctx, text, earlier.document)) return "unchanged";
  }
  return "unchanged";
}

/** Writes on the documents how their source stands, by what a look found, and answers what it wrote. Of one judged late,
 *  the looks made after it say what is served now, and whether that is gone. */
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
// canon:m3nb22 — A count is a disclosure
function tellDocuments(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  one: C.Followed,
  look: LookKept,
  came: Judged,
): C.FollowWrote | null {
  const { found, before } = came;
  const { document } = look.look;
  const text = one.reads.of === "policy" ? one.reads.text : null;
  const later = saidBy(looksAfter(state, placeOf(look)));
  const saidOf = (held: string) => heldDocuments(state.given.reviewing, ctx, [held as Id<string>])[0]?.source ?? null;
  const heldOf = (on: readonly (string | null)[]) =>
    [...new Set(on)].filter((held): held is string => held !== null && isHeld(state, held));
  /** Writes that the source of documents stands again as they are. */
  const undo = (on: readonly (string | null)[]): boolean =>
    heldOf(on)
      .map((held) => recordSourceStatus(state.given.capturing, tx, ctx, held as Id<string>, "unchanged").ok)
      .includes(true);
  /** Tells documents that their source is gone, or serves the version met instead, which flags what cites each. A look
   *  judged again tells a policy's text of that no second time. Where the looks made after this one say otherwise, what
   *  it found is flagged alone, and how the source stands is left as they told it. */
  const tell = (on: readonly (string | null)[], status: "modified" | "removed"): boolean => {
    const isOver =
      status === "removed"
        ? later.document !== null && !later.isGone
        : later.isGone ||
          (later.document !== null && document !== null && !isSame(state, ctx, later.document, document));
    const told = heldOf(on).filter((held) => {
      if (held === text && look.told === text) return true;
      const isAnew = (then: Instant) => stoodOtherwise(state, ctx, look, { held, status, then });
      const served = status === "modified" && document !== null ? { served: document } : {};
      const met = { by: PACKAGE_NAME, at: servedAt(state, ctx, look), isAnew, ...served };
      const only = isOver ? "flag" : undefined;
      return recordSourceStatus(state.given.capturing, tx, ctx, held as Id<string>, status, only, met).ok;
    });
    if (text !== null && told.includes(text)) runIn(tx, sql`UPDATE ${LOOK} SET told = ${text} WHERE n = ${look.n}`);
    return told.length > 0;
  };
  if (found.found === "removed") {
    const isTold = !found.confirmed || goneSince(state, placeOf(look)).isConfirmed;
    return !isTold && tell([before, text], "removed") ? "removed" : null;
  }
  if (document === null || (found.found !== "changed" && found.found !== "unchanged" && found.found !== "first"))
    return null;
  const isArchives = look.look.route === "archive";
  const isServed = (held: string): boolean =>
    !later.isGone && (later.document === null || isSame(state, ctx, later.document, held));
  /** Whether the document was told as changed or gone, which this look's finding of it ends. */
  const isUndone = (held: string): boolean => {
    if (!isServed(held)) return false;
    const said = saidOf(held);
    if (said?.status === "modified") return !isArchives || msOf(servedAt(state, ctx, look)) > msOf(said.at);
    return said?.status === "removed" && !isArchives;
  };
  /** Whether a document that isn't what is served now was told as gone, though its address answers again. */
  const isBackFor = (held: string | null): held is string =>
    held !== null && !isArchives && !later.isGone && saidOf(held)?.status === "removed";
  const back = found.found === "unchanged" ? [document, before] : [document];
  const undone = back.filter((held): held is string => held !== null && isUndone(held));
  const isRoutine = found.found === "changed" && found.judged === "routine";
  if (isRoutine && isBackFor(before)) undone.push(before);
  if (text !== null && text !== document && (isRoutine || found.found === "unchanged") && isBackFor(text)) {
    const stands = textStands(state, ctx, look, text);
    if (stands === "unchanged") undone.push(text);
    else {
      undone.splice(0, undone.length, ...undone.filter((held) => held !== text));
      tell([text], stands);
    }
  }
  if (found.found === "changed" && found.judged !== "routine") {
    const isBack = undo(undone);
    const isFlagged = came.again === true && isFlaggedBefore(state, look, before);
    const changed = [before, text].filter((held) => held !== document);
    if (!isFlagged && tell(changed, "modified")) return "modified";
    return isBack ? "unchanged" : null;
  }
  // An ordinary confirmation is told for the whole team alone: a project's would tell others that somebody looks.
  const isOrdinary = found.found === "unchanged" && !isArchives && isTeamWide(one) && isServed(document);
  return undo(isOrdinary ? [...undone, document] : undone) ? "unchanged" : null;
}

/** Whether the looks at an address show that, between a look and another moment, the source of a document stood otherwise
 *  than the look finds it, so that what it finds is another change or removal than one told of that moment: one gone was
 *  served, or one changed served that document again or was gone. In between is by when the source served or answered
 *  each, since a look may be judged late, and an archive's copy is older than the look that met it. */
function stoodOtherwise(
  state: State,
  ctx: CallContext,
  look: LookKept,
  { held, status, then }: { readonly held: string; readonly status: "modified" | "removed"; readonly then: Instant },
): boolean {
  const [from, to] = [msOf(then), msOf(servedAt(state, ctx, look))].sort((a, b) => a - b) as [number, number];
  const isOtherwise = (one: LookKept): boolean => {
    const { document, found } = one.look;
    const served = msOf(servedAt(state, ctx, one));
    if (one.state !== "judged" || served < from || served > to) return false;
    const isMet = isVersion(one) && document !== null;
    if (status === "removed" ? isMet : isMet && isSame(state, ctx, document, held)) return true;
    return status === "modified" && found.found === "removed" && found.confirmed;
  };
  if (looksAfter(state, placeOf(look)).some(isOtherwise)) return true;
  for (const earlier of looksBefore(state, placeOf(look))) {
    // Nothing is served after the look that met it.
    if (msOf(earlier.look.at) < from) return false;
    if (isOtherwise(earlier)) return true;
  }
  return false;
}

/** Whether a version was flagged as another met it, since the source last served something else. */
function isFlaggedBefore(state: State, look: LookKept, before: string | null): boolean {
  for (const { look: earlier } of looksBefore(state, placeOf(look))) {
    if (earlier.document === null) continue;
    if (earlier.document !== look.look.document || earlier.before !== before) return false;
    if (earlier.wrote === "modified") return true;
  }
  return false;
}

/** Has the looks judged already that were made after one just judged be judged again where they rested on the version
 *  before it: each up to the next that met a version of which it can be told, and, where a version gives what is listed or
 *  asked for next, each that met another since. The rest name the version now served before them. Answers whether there
 *  is one. */
// canon:xrm1nx — On every change both versions are kept, and a newer copy never replaces an earlier one
function judgeAgainAfter(state: State, tx: Transaction, one: C.Followed, look: LookKept): boolean {
  let before = look.look.document;
  let rests = true;
  let isAny = false;
  for (const later of looksAfter(state, placeOf(look))) {
    const { found, document } = later.look;
    const isMet = isVersion(later);
    const isOther = later.look.before !== before;
    const isStale = rests
      ? (isMet || found.found === "removed") && (isOther || !look.stale)
      : !look.stale && givesMore(one) && isMet && found.found !== "unchanged";
    if (isStale) runIn(tx, sql`UPDATE ${LOOK} SET stale = 1 WHERE n = ${later.n}`);
    else if (rests && isOther) runIn(tx, sql`UPDATE ${LOOK} SET before = ${before} WHERE n = ${later.n}`);
    isAny ||= isStale;
    if (!isMet) continue;
    // One of which it couldn't be told is compared anew at each look, with the version before the first of them.
    rests &&= found.found === "changed" && found.judged === "undetermined";
    before = document;
  }
  return isAny;
}

/** Writes what a look came to, unless something it rests on has changed meanwhile. Answers whether it did, and whether
 *  looks made after it are to be judged again. */
// canon:rmtktn — The consequences of a change are written before the record of the change
function writeJudged(
  state: State,
  ctx: CallContext,
  one: C.Followed,
  look: LookKept,
  came: Judged,
  base: Base | null,
  take: Take,
): "written" | "moved_on" | "others_again" {
  let isOvertaken = false;
  const written = state.transact(ctx.caller, (tx) => {
    const stands = lookKept(state, look.n);
    const isSameLook =
      stands !== null && stands.state === look.state && stands.look.found.found === look.look.found.found;
    // What the version gave was read for what was followed then.
    const isSameSubject = JSON.stringify(standingOf(state, [one.followed])[0]?.reads) === JSON.stringify(one.reads);
    const now = servedBefore(state, ctx, one, placeOf(look));
    const { document } = look.look;
    const isGone = came.found.found !== "indeterminate" && document !== null && !isHeld(state, document);
    if (!isSameLook || !isSameSubject || now?.document !== base?.document || isGone)
      return { ok: false, code: "moved_on" } as const;
    const { found, before, rows = null } = came;
    // One judged again that comes out as it did has written, and is told, already.
    const isAlike =
      look.stale && before === look.look.before && JSON.stringify(found) === JSON.stringify(look.look.found);
    const wrote = isAlike ? look.look.wrote : tellDocuments(state, tx, ctx, one, look, came);
    // Only another version states anything that wasn't handed on before.
    const isDue = came.isRead === true && document !== before && handsOn(one);
    const isHanded =
      look.stale && runIn(tx, sql`SELECT n FROM ${LOOK} WHERE n = ${look.n} AND handed IS NOT NULL`).length > 0;
    moveLook(tx, look, "judged", { found, before, wrote, rows, ...(isHanded ? {} : { isDue }) });
    take?.(tx);
    if (document !== null && isVersion({ ...look, look: { ...look.look, found } }))
      isOvertaken = judgeAgainAfter(state, tx, one, look);
    const isAnswered = found.found === "first" || found.found === "unchanged" || found.found === "removed";
    if (one.reads.of === "body" && (isAnswered || (found.found === "changed" && (rows === null || !("why" in rows)))))
      recordRead(tx, look);
    // A file released after its reading was settled is told by an entry of its own.
    const [reading] = runIn(tx, sql`SELECT settled FROM ${READING} WHERE reading = ${look.reading}`);
    if (reading?.settled != null && !isAlike && (came.found.found === "changed" || came.found.found === "first")) {
      runIn(tx, sql`DELETE FROM ${SETTLED} WHERE reading = ${look.reading} AND look = ${look.n}`);
      runIn(
        tx,
        sql`INSERT INTO ${SETTLED} (of, reading, look, at) VALUES (${look.followed}, ${look.reading}, ${look.n}, ${state.now()})`,
      );
    }
    return accept(true);
  });
  return !written.ok ? "moved_on" : isOvertaken ? "others_again" : "written";
}

// ---- judging what waits ----

/** The looks of something followed that aren't judged, those to be judged again, and those whose file was held out of use,
 *  by when each was made, address by address. */
function waiting(state: State, followed: string): readonly (readonly LookKept[])[] {
  const byAddress = new Map<string, LookKept[]>();
  for (const row of state.rows(
    sql`SELECT l.*, a.address AS asked FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address WHERE l.followed = ${followed} AND (l.state <> 'judged' OR l.came = 'held_from_use' OR l.stale = 1) ORDER BY l.at, l.n`,
  )) {
    const look = keptOf(row);
    const key = addressKey(look.look.address);
    byAddress.set(key, [...(byAddress.get(key) ?? []), look]);
  }
  return [...byAddress.values()];
}

/** What became of the capture that a look waits on, where that is known by now, written on it. */
function resolveAsked(state: State, ctx: CallContext, one: C.Followed, look: LookKept): LookKept | null {
  if (look.request === null) return null;
  const { gathering, operating } = state.given;
  const before = servedBefore(state, ctx, one, placeOf(look))?.document ?? null;
  for (let after: string | null = null; ; ) {
    const page = requestsUnder(gathering, directedBy(look.followed), after, 50);
    const asked = page.ok ? page.value.items.find(({ request }) => request === look.request) : undefined;
    if (asked === undefined && page.ok && page.value.next !== null) {
      after = page.value.next;
      continue;
    }
    const came =
      asked === undefined
        ? ({ came: "refused", code: "act_not_in_force" } as const)
        : captureCame(operating, ctx, asked, null);
    if (came === null || came.came === "open") return null;
    state.transact(ctx.caller, (tx) => accept(noteCame(tx, look, came, before)));
    return lookKept(state, look.n);
  }
}

/** When a file that waits for its safety check is asked of again, by how long it has waited: no feed tells that one was
 *  found to hold a threat, or that none could clear it. */
function askedAgain(state: State, since: Instant): Instant {
  const now = state.given.clock.now();
  return atOf(now + Math.min(Math.max(now - msOf(since), 60_000), 24 * 3_600_000));
}
/** What a look waits for, since it first did: a file that isn't known to the scanner yet is told as waiting since now. */
function waitsSince(had: Found, waits: Found): Found {
  const isSame = had.found === "waiting" && waits.found === "waiting" && had.for === waits.for;
  return isSame && had.since < waits.since ? had : waits;
}
/** When something of the team's own that failed is tried again. */
const TRIED_AFTER = 10 * 60_000;

/** Judges whatever may be judged now of something followed, and settles what is then judged whole. Answers when what is
 *  left is to be asked of again though nothing tells of it, `null` for never. */
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
export async function judgeWaiting(
  state: State,
  ctx: CallContext,
  followed: C.FollowedId,
  compares: boolean,
): Promise<Instant | null> {
  let again: Instant | null = null;
  const askAgain = (at: Instant): void => {
    if (again === null || at < again) again = at;
  };
  const later = () => askAgain(atOf(state.given.clock.now() + TRIED_AFTER));
  const queue = [...waiting(state, followed)];
  for (let looks = queue.shift(); looks !== undefined; looks = queue.shift()) {
    // A file held out of use still, met at look after look, is asked of once.
    const held = new Set<string | null>();
    for (const kept of looks) {
      const one = standingOf(state, [followed])[0] ?? null;
      if (one === null) return again;
      const wasHeld = kept.state === "judged" && !kept.stale;
      if (wasHeld && held.has(kept.look.document)) continue;
      const look = kept.state === "asked" ? resolveAsked(state, ctx, one, kept) : kept;
      if (look === null || look.state === "asked") break;
      if (look.state === "judged" && !wasHeld && !look.stale) continue;
      const base = servedBefore(state, ctx, one, placeOf(look));
      const came = await comesTo(state, ctx, one, look, compares);
      if (came === "later") {
        later();
        break;
      }
      if ("waits" in came) {
        const waits = came.waits === null ? null : waitsSince(look.look.found, came.waits);
        if (waits?.found === "waiting" && waits.for === "safety_check") askAgain(askedAgain(state, waits.since));
        // One held out of use that is only being scanned again keeps nothing after it waiting.
        if (wasHeld && waits?.found === "waiting" && waits.for === "safety_check") continue;
        if (look.state !== "judged" && waits !== null && JSON.stringify(waits) !== JSON.stringify(look.look.found))
          state.transact(ctx.caller, (tx) => accept(moveLook(tx, look, "waiting", { found: waits })));
        break;
      }
      if (wasHeld && JSON.stringify(came.found) === JSON.stringify(look.look.found)) {
        held.add(look.look.document);
        continue;
      }
      const take = await taken(state, ctx, one, look, came);
      const written = take === "later" ? "moved_on" : writeJudged(state, ctx, one, look, came, base, take);
      if (written === "moved_on") {
        later();
        break;
      }
      if (written === "others_again") {
        // Those made after it are judged again in their order, before any that waits behind them.
        const key = addressKey(look.look.address);
        const those = waiting(state, followed).find(([first]) => first && addressKey(first.look.address) === key);
        if (those !== undefined) queue.unshift(those);
        break;
      }
    }
  }
  // What has to be handed on is left to the consumer in a member's own call too.
  const done = (compares ? await handDue(state, ctx, followed) : "done") as HandedNow;
  const settled = done === "done" ? await settle(state, ctx, followed, compares) : done;
  if (settled === "more") askAgain(state.now());
  if (settled === "later")
    state.transact(ctx.caller, (tx) => accept(keep(tx, HANDS_FROM, atOf(state.given.clock.now() + TRIED_AFTER))));
  return again;
}

// ---- settling a reading ----

/** Settles each reading of something followed whose looks are all judged, and what they state handed on, in the order they
 *  were taken, until one that goes on or waits. A whole one hands on again what was left out before, which a member's own
 *  call leaves to the consumer (`hands`). */
// canon:18rb1g — The marker that says a piece of work is complete is written last
async function settle(state: State, ctx: CallContext, followed: C.FollowedId, hands: boolean): Promise<HandedNow> {
  for (;;) {
    const one = standingOf(state, [followed])[0] ?? null;
    const [reading] = one === null ? [] : settleable(state, one);
    // Of what is stopped nothing is handed on until it is set going again, and its reading doesn't wait for that.
    const handsNow = one !== null && handsOn(one) && one.stands === "standing";
    if (one === null || reading === undefined || (!hands && handsNow)) return "done";
    const again = handsNow && isWhole(state, one, reading) ? await handAgain(state, ctx, one, reading) : "done";
    if (again !== "done") return again;
    const settled = state.transact(ctx.caller, (tx) => {
      const at = state.now();
      const whole = isWhole(state, one, reading);
      if (!moveReading(tx, reading, "settled", at, whole)) return refuse("moved_on");
      runIn(tx, sql`INSERT INTO ${SETTLED} (of, reading, at) VALUES (${followed}, ${reading}, ${at})`);
      if (whole) leftOutNow(tx, followed, reading);
      return accept(true);
    });
    if (!settled.ok) return "later";
  }
}
/** The readings that wait for nothing more, in order, of one thing followed. What a look states is waited for only while
 *  it is handed on, as of what stands. */
function settleable(state: State, { followed, stands }: C.Followed): readonly string[] {
  const hands = stands === "standing" ? 1 : 0;
  const rows = state.rows(
    sql`SELECT r.reading, r.state, EXISTS (SELECT 1 FROM ${LOOK} l WHERE l.reading = r.reading AND (l.state <> 'judged' OR l.stale = 1 OR (${hands} AND l.handed = ${DUE}))) AS open
        FROM ${READING} r WHERE r.followed = ${followed} AND r.settled IS NULL ORDER BY r.taken, r.n`,
  );
  const first = rows.findIndex((row) => row.state !== "waiting" || Number(row.open) === 1);
  return rows.slice(0, first === -1 ? rows.length : first).map((row) => String(row.reading));
}
/** Whether every address of what is followed, as it is named now, was read. */
function isWhole(state: State, one: C.Followed, reading: string): boolean {
  if (one.reads.of === "body") return isBodyWhole(state, one, reading);
  const named = addressesOf(state, one.reads);
  if (typeof named === "string") return false;
  const read = new Set(
    state
      .rows(
        sql`SELECT l.*, a.address AS asked FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address WHERE l.reading = ${reading}`,
      )
      .map(keptOf)
      .filter((look) => readOrWhy(look) === "read")
      .map(({ look }) => addressKey(look.address)),
  );
  return named.every((address) => read.has(addressKey(address)));
}

/** What is followed of which a look or a reading waits, or a file was held out of use, or something is to be handed on. */
export function outstanding(state: State): readonly C.FollowedId[] {
  return state
    .rows(
      sql`SELECT followed FROM ${LOOK} WHERE state <> 'judged' OR came = 'held_from_use' OR handed = ${DUE} OR stale = 1
          UNION SELECT followed FROM ${READING} WHERE settled IS NULL AND state = 'waiting' ORDER BY followed`,
    )
    .map((row) => String(row.followed) as C.FollowedId);
}
/** The name in `kept` of the instant from which handing on is tried again, where it couldn't be done. */
const HANDS_FROM = "hands_from";
/** When what waits for nothing but to be handed on or settled is, now or once handing on is tried again; `null` where
 *  there is nothing. What isn't followed now has what it states handed on once it is again. */
export function settlesAt(state: State, now: Instant): Instant | null {
  const due = state
    .rows(sql`SELECT DISTINCT followed FROM ${LOOK} WHERE handed = ${DUE}`)
    .map((row) => String(row.followed));
  const waits = state
    .rows(sql`SELECT DISTINCT followed FROM ${READING} WHERE settled IS NULL AND state = 'waiting'`)
    .map((row) => String(row.followed));
  const isAny =
    standingOf(state, due).some((one) => one?.stands === "standing") ||
    standingOf(state, waits).some((one) => one !== null && settleable(state, one).length > 0);
  if (!isAny) return null;
  const [row] = state.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${HANDS_FROM}`);
  return row !== undefined && String(row.value) > now ? (String(row.value) as Instant) : now;
}
