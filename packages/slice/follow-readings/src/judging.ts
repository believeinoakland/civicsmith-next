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
import {
  type Base,
  failedBefore,
  goneSince,
  isHeld,
  keptOf,
  type LookKept,
  lookKept,
  looksBefore,
  moveLook,
  moveReading,
  noteCame,
  placeOf,
  servedAt,
  servedBefore,
} from "./looks.ts";
import { judgeRows } from "./rows.ts";
import { isTeamWide, runIn, type State, standingOf } from "./state.ts";
import { addressesOf } from "./subjects.ts";
import { ADDRESS, LOOK, READING, SETTLED } from "./tables.ts";
import { readOrWhy } from "./told.ts";
import { accept, atOf, msOf } from "./values.ts";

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
    }
  | { readonly waits: Found | null }
  | "later";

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

/** Whether two documents hold the same bytes. */
function isSame(state: State, ctx: CallContext, a: string, b: string): boolean {
  if (a === b) return true;
  const [one, other] = heldDocuments(state.given.reviewing, ctx, [a, b] as Id<string>[]);
  return one != null && other != null && one.capture !== null && one.capture === other.capture;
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
): Promise<Exclude<Comes, { waits: unknown }> | { readonly waits: Found | null }> {
  const { address, found: said, at } = look.look;
  const isPolicy = one.reads.of === "policy";
  const unread = { found: UNTOLD, before, rows: { why: "not_readable" } } as const;
  // The version before is held out of use by now, or was removed.
  if (documentWaits(state.given.operating, ctx, before as Id<string>) !== null) return unread;
  // That it waits for its text says that no rows are read of it.
  const isText = isPolicy || (said.found === "waiting" && said.for === "reading");
  const byRows = isText ? null : await judgeRows(state, ctx, one, { address, before, document });
  if (byRows !== null) return { found: { ...UNTOLD, judged: byRows.judged }, before, rows: byRows.rows };
  switch (readable(state, ctx, [before, document])) {
    case "never":
      return unread;
    case "coming":
      return { waits: { found: "waiting", for: "reading", since: said.found === "waiting" ? said.since : at } };
    case "read": {
      const shown = await call(state.given.ops, ctx, compareCaptures, { before, after: document });
      const rows = isPolicy ? null : ({ why: "no_rows" } as const);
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
    const failed = failedBefore(state, place)[0];
    if (failed !== undefined && msOf(servedAt(state, ctx, look)) <= msOf(base.served))
      return { found: failed.look.found, before: base.document };
  }
  const met = base?.met?.look;
  // One of which it could not be told is compared anew, for more of it may be read by now.
  const isUntold = met?.found.found === "changed" && met.found.judged === "undetermined" && waits === null;
  const before = isAsBefore ? (isUntold ? met.before : null) : (base?.document ?? null);
  if (base !== null && isAsBefore && (before === null || !isHeld(state, before)))
    return { found: SAME, before: base.document };
  if (waits !== null) return waits.found === "waiting" ? { waits } : { found: waits, before };
  if (before === null) return { found: { found: "first" }, before };
  if (!compares) return { waits: null };
  const came = await compared(state, ctx, one, look, before, document);
  return came === "later" || "waits" in came ? came : { ...came, again: isAsBefore };
}

// ---- what is written of it ----

/** Writes on the documents how their source stands, by what a look found, and answers what it wrote. */
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
// canon:m3nb22 — A count is a disclosure
function tellDocuments(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  one: C.Followed,
  look: LookKept,
  came: Exclude<Comes, { waits: unknown } | "later">,
): C.FollowWrote | null {
  const { found, before } = came;
  const { document } = look.look;
  const text = one.reads.of === "policy" ? one.reads.text : null;
  const write = (on: readonly (string | null)[], status: C.FollowWrote): boolean =>
    [...new Set(on)]
      .filter((held): held is string => held !== null && isHeld(state, held))
      .map((held) => recordSourceStatus(state.given.capturing, tx, ctx, held as Id<string>, status).ok)
      .includes(true);
  if (found.found === "removed") {
    const isTold = !found.confirmed || goneSince(state, placeOf(look)).isConfirmed;
    return !isTold && write([before, text], "removed") ? "removed" : null;
  }
  if (document === null || (found.found !== "changed" && found.found !== "unchanged" && found.found !== "first"))
    return null;
  const isArchives = look.look.route === "archive";
  /** Whether the document was told as changed or gone, which this look's finding of it ends. */
  const isUndone = (held: string): boolean => {
    const said = heldDocuments(state.given.reviewing, ctx, [held as Id<string>])[0]?.source ?? null;
    if (said?.status === "modified") return !isArchives || msOf(servedAt(state, ctx, look)) > msOf(said.at);
    return said?.status === "removed" && !isArchives;
  };
  const back = found.found === "unchanged" ? [document, before] : [document];
  const undone = back.filter((held): held is string => held !== null && isUndone(held));
  if (found.found === "changed" && found.judged !== "routine") {
    const isBack = write(undone, "unchanged");
    const isFlagged = came.again === true && isFlaggedBefore(state, look, before);
    const changed = [before, text].filter((held) => held !== document);
    if (!isFlagged && write(changed, "modified")) return "modified";
    return isBack ? "unchanged" : null;
  }
  // An ordinary confirmation is told for the whole team alone: a project's would tell others that somebody looks.
  const isOrdinary = found.found === "unchanged" && !isArchives && isTeamWide(one);
  return write(isOrdinary ? [...undone, document] : undone, "unchanged") ? "unchanged" : null;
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

/** Writes what a look came to, unless something it rests on has changed meanwhile, and answers whether it did. */
// canon:rmtktn — The consequences of a change are written before the record of the change
function writeJudged(
  state: State,
  ctx: CallContext,
  one: C.Followed,
  look: LookKept,
  came: Exclude<Comes, { waits: unknown } | "later">,
  base: Base | null,
): boolean {
  const written = state.transact(ctx.caller, (tx) => {
    const stands = lookKept(state, look.n);
    const isSameLook =
      stands !== null && stands.state === look.state && stands.look.found.found === look.look.found.found;
    const now = servedBefore(state, ctx, one, placeOf(look));
    const { document } = look.look;
    const isGone = came.found.found !== "indeterminate" && document !== null && !isHeld(state, document);
    if (!isSameLook || now?.document !== base?.document || isGone) return { ok: false, code: "moved_on" } as const;
    const wrote = tellDocuments(state, tx, ctx, one, look, came);
    moveLook(tx, look, "judged", { found: came.found, before: came.before, wrote, rows: came.rows ?? null });
    // A file released after its reading was settled is told by an entry of its own.
    const [reading] = runIn(tx, sql`SELECT settled FROM ${READING} WHERE reading = ${look.reading}`);
    if (reading?.settled != null && came.found.found === "changed")
      runIn(
        tx,
        sql`INSERT INTO ${SETTLED} (of, reading, look, at) VALUES (${look.followed}, ${look.reading}, ${look.n}, ${state.now()})`,
      );
    return accept(true);
  });
  return written.ok;
}

// ---- judging what waits ----

/** The looks of something followed that aren't judged, and those whose file was held out of use, by when each was made,
 *  address by address. */
function waiting(state: State, followed: string): readonly (readonly LookKept[])[] {
  const byAddress = new Map<string, LookKept[]>();
  for (const row of state.rows(
    sql`SELECT l.*, a.address AS asked FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address WHERE l.followed = ${followed} AND (l.state <> 'judged' OR l.came = 'held_from_use') ORDER BY l.at, l.n`,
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
  for (const looks of waiting(state, followed)) {
    // A file held out of use still, met at look after look, is asked of once.
    const held = new Set<string | null>();
    for (const kept of looks) {
      const one = standingOf(state, [followed])[0] ?? null;
      if (one === null) return again;
      const wasHeld = kept.state === "judged";
      if (wasHeld && held.has(kept.look.document)) continue;
      const look = kept.state === "asked" ? resolveAsked(state, ctx, one, kept) : kept;
      if (look === null || look.state === "asked") break;
      if (look.state === "judged" && !wasHeld) continue;
      const base = servedBefore(state, ctx, one, placeOf(look));
      const came = await comesTo(state, ctx, one, look, compares);
      if (came === "later") {
        later();
        break;
      }
      if ("waits" in came) {
        const { waits } = came;
        if (waits?.found === "waiting" && waits.for === "safety_check") askAgain(askedAgain(state, waits.since));
        // One held out of use that is only being scanned again keeps nothing after it waiting.
        if (wasHeld && waits?.found === "waiting" && waits.for === "safety_check") continue;
        if (!wasHeld && waits !== null && JSON.stringify(waits) !== JSON.stringify(look.look.found))
          state.transact(ctx.caller, (tx) => accept(moveLook(tx, look, "waiting", { found: waits })));
        break;
      }
      if (wasHeld && JSON.stringify(came.found) === JSON.stringify(look.look.found)) {
        held.add(look.look.document);
        continue;
      }
      if (!writeJudged(state, ctx, one, look, came, base)) {
        later();
        break;
      }
    }
  }
  settle(state, ctx, followed);
  return again;
}

// ---- settling a reading ----

/** Settles each reading of something followed whose looks are all judged, in the order they were taken, until one that
 *  goes on or waits. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function settle(state: State, ctx: CallContext, followed: C.FollowedId): void {
  for (const reading of settleable(state, followed)) {
    const one = standingOf(state, [followed])[0] ?? null;
    if (one === null) return;
    state.transact(ctx.caller, (tx) => {
      const at = state.now();
      if (moveReading(tx, reading, "settled", at, isWhole(state, one, reading)))
        runIn(tx, sql`INSERT INTO ${SETTLED} (of, reading, at) VALUES (${followed}, ${reading}, ${at})`);
      return accept(true);
    });
  }
}
/** The readings that wait for nothing more, in order, of one thing followed. */
function settleable(state: State, followed: string): readonly string[] {
  const rows = state.rows(
    sql`SELECT r.reading, r.state, EXISTS (SELECT 1 FROM ${LOOK} l WHERE l.reading = r.reading AND l.state <> 'judged') AS open
        FROM ${READING} r WHERE r.followed = ${followed} AND r.settled IS NULL ORDER BY r.taken, r.n`,
  );
  const first = rows.findIndex((row) => row.state !== "waiting" || Number(row.open) === 1);
  return rows.slice(0, first === -1 ? rows.length : first).map((row) => String(row.reading));
}
/** Whether every address of what is followed, as it is named now, was read. */
function isWhole(state: State, one: C.Followed, reading: string): boolean {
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

/** What is followed of which a look or a reading waits, or a file was held out of use. */
export function outstanding(state: State): readonly C.FollowedId[] {
  return state
    .rows(
      sql`SELECT followed FROM ${LOOK} WHERE state <> 'judged' OR came = 'held_from_use'
          UNION SELECT followed FROM ${READING} WHERE settled IS NULL AND state = 'waiting' ORDER BY followed`,
    )
    .map((row) => String(row.followed) as C.FollowedId);
}
/** Whether a reading waits for nothing but to be settled. */
export const isAnySettleable = (state: State): boolean =>
  state
    .rows(sql`SELECT DISTINCT followed FROM ${READING} WHERE settled IS NULL AND state = 'waiting'`)
    .some((row) => settleable(state, String(row.followed)).length > 0);
