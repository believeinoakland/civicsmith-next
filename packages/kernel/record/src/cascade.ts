// The cascade: an event flags every direct dependent of its source, one hop; a recorded re-evaluation alone clears a
// flag; and a flag older than an age is surfaced.
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  BaseStale,
  BundleUnknown,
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
import { anyError } from "./checks.ts";
import { edgesTo } from "./edges.ts";
import { Hold, type Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { PAGE_LIMIT } from "./reads.ts";
import { bundleRow, bundleRows, query, type Reach, restrictionOf, visible } from "./rows.ts";
import { BUNDLES, FEED } from "./tables.ts";
import { isOneSentence } from "./words.ts";
import { feed, land, liveOf, prepareOwnWrite, readReach, write, writeReach } from "./write.ts";

/** Sets the re-evaluation flag on every live bundle with an edge of any status to the source, held where the reach
 *  is, and returns them, with the dependents seen in another scope, which this commit cannot flag. A bundle already
 *  flagged keeps the flag it has, which says what set it first; the later event is kept in its feed row. */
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
  const sources = new Set<Id<string>>();
  const unreached = new Set<Id<string>>();
  for (const held of edgesTo(kernel, reach, event.source)) {
    if (held.derived.from === event.source) continue;
    if (held.project === reach.project && bundleRow(reach, held.derived.from) !== null) sources.add(held.derived.from);
    else if (visible(ctx.sight, held.project, held.restrictedTo)) unreached.add(held.derived.from);
  }
  // Every dependent is flagged; those the caller may not see are flagged and not named.
  const flagged: Id<string>[] = [];
  for (const id of [...sources].sort()) {
    const row = bundleRow(reach, id);
    if (row === null) throw new Error("record: a dependent found where the reach is is held there");
    write(
      reach,
      sql`UPDATE ${BUNDLES} SET flag_at = ${at}, flag_cause = ${event.cause}, flag_source = ${event.source} WHERE id = ${id} AND flag_at IS NULL`,
    );
    feed(
      reach,
      ctx,
      { bundle: id, type: row.type, change: "flagged", entry: `${event.cause}:${event.source}:${at}` },
      row.version,
      at,
    );
    if (visible(ctx.sight, reach.project, restrictionOf(reach, id))) flagged.push(id);
  }
  return { flagged, unreached: [...unreached].sort() };
}

// canon:aef3q8 — What sets off a cascade
// canon:b6n2zv — Distributed copies are immutable
export function cascade(
  given: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  event: CascadeEvent,
): Outcome<readonly Id<string>[], BundleUnknown> {
  const hold = Hold.of(given);
  const reach = writeReach(hold, tx);
  if (liveOf(hold, reach, ctx, event.source) === null) return refuse("bundle_unknown");
  const at = instantAt(hold.kernel.clock.now(), "millisecond");
  return accept(flagDependents(hold.kernel, reach, ctx, event, at).flagged);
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
  const reach = writeReach(hold, tx);
  const live = liveOf(hold, reach, ctx, bundle);
  if (live === null) return refuse("bundle_unknown");
  if (!hold.pkg.types.has(live.row.type)) return refuse("type_not_owned");
  if (live.row.flagAt === null) return refuse("not_flagged");
  if (base !== live.row.version) return refuse("base_stale", { live: live.row.version });
  if (!isOneSentence(note)) return refuse("reason_missing");
  const { landing, findings } = prepareOwnWrite(hold, reach, ctx, live, (fields) => fields, "reevaluated", note);
  if (anyError(findings)) return refuse("checks_failed", { findings });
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
  const rows = bundleRows(
    reach,
    sql`SELECT * FROM ${BUNDLES} WHERE project IS ${reach.project} AND flag_at IS NOT NULL AND flag_at < ${cutoff} ORDER BY flag_at, id LIMIT ${size} OFFSET ${from}`,
  );
  // A flag on a bundle the caller may not see is not surfaced to it.
  const seen = rows.filter((row) => visible(ctx.sight, reach.project, restrictionOf(reach, row.id)));
  const flags: ReevaluationFlag[] = seen.map((row) => {
    const setAt = row.flagAt as Instant;
    const event: CascadeEvent = Object.freeze({
      cause: row.flagCause as CascadeEvent["cause"],
      source: row.flagSource as Id<string>,
    });
    return Object.freeze({ bundle: row.id, setAt, event, later: laterEvents(reach, row.id, setAt, event) });
  });
  return { flags, next: from + rows.length };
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
  const setting = `${first.cause}:${first.source}:${setAt}`;
  return rows
    .filter((row) => String(row.entry) !== setting)
    .map((row) => {
      const [cause, source] = String(row.entry).split(":");
      return Object.freeze({
        at: String(row.at) as Instant,
        event: Object.freeze({ cause: cause as CascadeEvent["cause"], source: source as Id<string> }),
      });
    });
}
