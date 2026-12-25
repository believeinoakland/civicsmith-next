// The cascade: an event flags every direct dependent of its source, one hop; a recorded re-evaluation alone clears a
// flag; and a flag older than an age is surfaced.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Scope, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  BaseStale,
  BundleUnknown,
  Cascaded,
  CascadeEvent,
  ChecksFailed,
  Finding,
  NotFlagged,
  Promoted,
  ReasonMissing,
  RecordHold,
  ReevaluationFlag,
  TypeNotOwned,
  VersionKey,
} from "../contract.ts";
import { edgesTo } from "./edges.ts";
import { bundleSeen } from "./held.ts";
import { Hold, type Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { feedKey, keepFeedKey, nextPosition } from "./positions.ts";
import { PAGE_LIMIT } from "./reads.ts";
import { rowSeen } from "./row-kinds.ts";
import {
  type BundleRow,
  bundleRow,
  bundleRows,
  inSight,
  query,
  type Reach,
  restrictionOf,
  statement,
  visible,
} from "./rows.ts";
import { BUNDLES, CASCADES, FEED } from "./tables.ts";
import { isOneSentence } from "./words.ts";
import { add, feed, land, liveOf, prepareOwnWrite, readReach, write, writeReach } from "./write.ts";

/** One cascade set off: its event, when, in which scope and its number there, which no other of that scope has, though
 *  it be of the same cause and source in the same instant. */
export type SetOff = {
  readonly event: CascadeEvent;
  readonly at: Instant;
  readonly scope: Scope;
  readonly number: number;
};

// Keeps the cascade in its scope's feed, in the commit that sets it off, and numbers it by its position there. Nothing
// outside a project cites into it, so a project's cascades have nowhere to be replayed and are kept in none: one takes
// a position of the project's feed for its number, or 0 where that feed has no change yet and so nothing to flag.
// canon:3w8gyg — A write commits in the scope that owns the record, with an outbox row saying what changed
function keepCascade(kernel: Kernel, reach: Reach, event: CascadeEvent, at: Instant): SetOff {
  const { scope } = reach;
  if (reach.project !== null) return { event, at, scope, number: feedKey(reach) === null ? 0 : nextPosition(reach) };
  keepFeedKey(reach, kernel.randomness);
  const number = nextPosition(reach);
  add(reach, CASCADES, { position: number, cause: event.cause, source: event.source, at });
  return { event, at, scope, number };
}

/** Keeps the cascade in its scope's feed, sets the re-evaluation flag on every live bundle with an edge of any status
 *  to the source, held where the reach is, and returns them, with the dependents seen in another scope, which this
 *  commit cannot flag. A bundle already flagged keeps the flag it has, which says what set it first; the later event is
 *  kept in its feed row. */
// canon:cqpe2q — A cascade flags every direct dependent
// canon:byg757 — A cascade goes one hop
// canon:75741y — Severing an edge discharges support, never connection
// canon:tnxf4b — The removal of cited material is never silent
export function flagDependents(
  kernel: Kernel,
  reach: Reach,
  ctx: CallContext,
  event: CascadeEvent,
  at: Instant,
): { readonly flagged: readonly Id<string>[]; readonly unreached: readonly Id<string>[] } {
  const setOff = keepCascade(kernel, reach, event, at);
  const sources = new Set<Id<string>>();
  const unreached = new Set<Id<string>>();
  for (const held of edgesTo(kernel, reach, event.source, null)) {
    if (held.derived.from === event.source) continue;
    if (held.project === reach.project && bundleRow(reach, held.derived.from) !== null) sources.add(held.derived.from);
    else if (visible(ctx.sight, held.project, held.restrictedTo)) unreached.add(held.derived.from);
  }
  // Every dependent is flagged; those the caller may not see are flagged and not named.
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  const flagged: Id<string>[] = [];
  for (const id of [...sources].sort()) {
    flagOne(reach, ctx, id, setOff, at);
    if (visible(ctx.sight, reach.project, restrictionOf(reach, id))) flagged.push(id);
  }
  return { flagged, unreached: [...unreached].sort() };
}

/** What the feed row of a bundle's flagging names the cascade by: its cause, its source, when it was set off, and the
 *  scope and number that are its own. */
export const flagEntry = ({ event, at, scope, number }: SetOff): string =>
  `${event.cause}:${event.source}:${at}:${scope}:${number}`;

/** Sets the flag on one live bundle where the reach is, unless it carries one, and adds its feed row, at the instant
 *  given, for a cascade set off then or, replayed from another scope, before. */
export function flagOne(reach: Reach, ctx: CallContext, id: string, setOff: SetOff, at: Instant): void {
  const { event } = setOff;
  const row = bundleRow(reach, id);
  if (row === null) throw new Error("record: a dependent found where the reach is is held there");
  write(
    reach,
    sql`UPDATE ${BUNDLES} SET flag_at = ${at}, flag_cause = ${event.cause}, flag_source = ${event.source} WHERE id = ${id} AND flag_at IS NULL`,
  );
  feed(
    reach,
    ctx,
    { bundle: id, type: row.type, change: "flagged", entry: flagEntry(setOff), writer: null },
    row.version,
    at,
  );
}

/** Keeps a retirement's cascade in its scope's feed and flags, in its commit, each live citer of the retired bundle
 *  held where the reach is that the caller may not see: its retirement was not refused on their account, so those who
 *  see them re-evaluate what they rest on. The cause is the change in the retired bundle's status. A citer held in
 *  another scope is reached by the feed's replay there. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:gse9ge — Retirement is refused while a live edge cites the item
// canon:cqpe2q — A cascade flags every direct dependent
export function flagUnseenCiters(kernel: Kernel, reach: Reach, ctx: CallContext, bundle: string, at: Instant): void {
  const event: CascadeEvent = { cause: "source_status", source: bundle as Id<string> };
  const setOff = keepCascade(kernel, reach, event, at);
  const unseen = new Set<string>();
  for (const held of edgesTo(kernel, reach, bundle, null)) {
    const from = held.derived.from;
    if (from === bundle || held.derived.edge.status === "severed") continue;
    if (visible(ctx.sight, held.project, held.restrictedTo)) continue;
    if (held.project === reach.project && bundleRow(reach, from) !== null) unseen.add(from);
  }
  for (const id of [...unseen].sort()) flagOne(reach, ctx, id, setOff, at);
}

// canon:aef3q8 — What sets off a cascade
// canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
// canon:b6n2zv — Distributed copies are immutable
export function cascade(
  given: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  event: CascadeEvent,
): Outcome<Cascaded, BundleUnknown> {
  const hold = Hold.of(given);
  const reach = writeReach(hold, tx, ctx);
  // The source is a bundle where the hold is or in a team-wide scope, or a row its owner answers held and seen; the
  // record holds no row. A row of the hold's own package's kind is its owner's to name, seen or not: an act on what the
  // caller sees (an event's every attestation the caller sees split off) or a purge can leave a moved row seen through
  // nothing the caller sees, and what rests on it is flagged all the same. None of them is taken through a hold on a
  // project the caller does not see: the flag would be written there, and the answer would name it.
  // canon:aj9ta0 — Every edge's target resolves
  // canon:cqpe2q — A cascade flags every direct dependent
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  const source = typeof event.source === "string" ? event.source : "";
  const held =
    visible(ctx.sight, reach.project) &&
    (bundleSeen(hold, ctx.sight, source) !== null ||
      hold.kernel.declared.rowKind(source)?.owner === hold.owner ||
      rowSeen(hold.kernel, source, ctx) !== null);
  if (!held) return refuse("bundle_unknown");
  const at = instantAt(hold.kernel.clock.now(), "millisecond");
  const { flagged, unreached } = flagDependents(hold.kernel, reach, ctx, event, at);
  const projectsRead = reach.project === null ? [] : [reach.project as Id<string>];
  return accept(Object.freeze({ flagged, unreached, projectsRead: Object.freeze(projectsRead) }));
}

// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export function recordReevaluation(
  given: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  bundle: Id<string>,
  base: VersionKey,
  note: string,
): Outcome<
  Promoted,
  BundleUnknown | TypeNotOwned | NotFlagged | ReasonMissing | BaseStale | ChecksFailed,
  { readonly live?: VersionKey; readonly findings?: readonly Finding[] }
> {
  const hold = Hold.of(given);
  const reach = writeReach(hold, tx, ctx);
  const live = liveOf(hold, reach, ctx, bundle);
  if (live === null) return refuse("bundle_unknown");
  if (hold.typeOf(live.row.type) === null) return refuse("type_not_owned");
  if (live.row.flagAt === null) return refuse("not_flagged");
  if (base !== live.row.version) return refuse("base_stale", { live: live.row.version });
  if (!isOneSentence(note)) return refuse("reason_missing");
  const prepared = prepareOwnWrite(hold, reach, ctx, live, (fields) => fields, "reevaluated", note);
  if (!prepared.ok) return prepared;
  const { landing, findings } = prepared.value;
  const version = land(hold, reach, ctx, landing);
  return accept(
    Object.freeze({
      landed: "promoted",
      bundle,
      version,
      at: landing.at,
      files: landing.files,
      warnings: findings.filter((finding) => finding.severity === "warning"),
    }),
  );
}

// canon:92rbqw — A flag older than the policy age is a surfaced finding
export function agedFlags(
  given: RecordHold,
  ctx: CallContext,
  ageMilliseconds: number,
  after: number,
  limit: number,
): { readonly flags: readonly ReevaluationFlag[]; readonly next: number } {
  const hold = Hold.of(given);
  const reach = readReach(hold);
  const from = Number.isSafeInteger(after) && after > 0 ? after : 0;
  const size = Number.isSafeInteger(limit) && limit > 0 ? Math.min(limit, PAGE_LIMIT) : 0;
  if (reach === null || size === 0 || !visible(ctx.sight, reach.project) || !(ageMilliseconds >= 0)) {
    return { flags: [], next: from };
  }
  const cutoff = instantAt(hold.kernel.clock.now() - ageMilliseconds, "millisecond");
  // A flag on a bundle the caller may not see is not surfaced to it, nor counted in the page or its position.
  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  const rows = bundleRows(
    reach,
    statement`SELECT b.* FROM ${BUNDLES} AS b WHERE b.project IS ${reach.project} AND b.flag_at IS NOT NULL AND b.flag_at < ${cutoff} AND ${inSight(ctx.sight, "b.id")} ORDER BY b.flag_at, b.id LIMIT ${size} OFFSET ${from}`,
  );
  return { flags: rows.map((row) => flagFrom(reach, row)), next: from + rows.length };
}

/** The flag a bundle's row holds, with every event that reached the bundle since. */
function flagFrom(reach: Reach, row: BundleRow): ReevaluationFlag {
  const setAt = row.flagAt as Instant;
  const event: CascadeEvent = Object.freeze({
    cause: row.flagCause as CascadeEvent["cause"],
    source: row.flagSource as Id<string>,
  });
  return Object.freeze({ bundle: row.id, setAt, event, later: laterEvents(reach, row.id, setAt, event) });
}

// canon:cqpe2q — A cascade flags every direct dependent
export function flagOn(
  given: RecordHold,
  ctx: CallContext,
  bundle: Id<string>,
): Outcome<ReevaluationFlag | null, BundleUnknown> {
  const found = bundleSeen(Hold.of(given), ctx.sight, bundle);
  if (found === null) return refuse("bundle_unknown");
  return accept(found.row.flagAt === null ? null : flagFrom(found.reach, found.row));
}

// The events that reached a flagged bundle after the one that set its flag, oldest first, from its feed rows.
// canon:cqpe2q — A cascade flags every direct dependent
// canon:tnxf4b — The removal of cited material is never silent
function laterEvents(
  reach: Reach,
  bundle: string,
  setAt: Instant,
  first: CascadeEvent,
): readonly { readonly at: Instant; readonly event: CascadeEvent }[] {
  const rows = query(
    reach,
    sql`SELECT entry, at FROM ${FEED} WHERE bundle = ${bundle} AND project IS ${reach.project} AND change = ${"flagged"} AND at >= ${setAt} ORDER BY write_order`,
  );
  // The row that set the flag is the first of its event at the flag's own instant; the event may have been set off
  // earlier, in another scope, and one of the same cause and source may have followed it in the same instant.
  const setting = rows.findIndex(
    (row) => String(row.at) === setAt && String(row.entry).startsWith(`${first.cause}:${first.source}:`),
  );
  return rows
    .filter((_row, i) => i !== setting)
    .map((row) => {
      const [cause, source] = String(row.entry).split(":");
      return Object.freeze({
        at: String(row.at) as Instant,
        event: Object.freeze({ cause: cause as CascadeEvent["cause"], source: source as Id<string> }),
      });
    });
}
