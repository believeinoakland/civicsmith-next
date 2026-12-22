// Expunging a bundle's history: a member's act that removes versions, and the texts only they held, through the store,
// in the caller's transaction, each removal leaving its tombstone; and those tombstones read back for one bundle.
import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type TableDeclaration,
  type Tombstone,
  type Transaction,
  tombstones,
} from "@civicsmith/kernel-store";
import type {
  BundleUnknown,
  EditionsStand,
  ExpungedEntry,
  ExpungingUnauthored,
  HeldFile,
  HistoryExpunged,
  HistoryExpunging,
  RecordHold,
  TypeNotOwned,
  VersionKey,
  VersionLive,
  VersionUnknown,
} from "../contract.ts";
import { Hold } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { bundleRow, query, type Reach, restrictionOf, type VersionRow, versionRows, visible } from "./rows.ts";
import { ADDRESSINGS, ANNOTATIONS, DELETIONS, FEED, RECORD_PACKAGE, TEXTS, VERSIONS } from "./tables.ts";
import { writeReach, writerReader } from "./write.ts";

const digestsOf = (versions: readonly VersionRow[], held: HeldFile["held"]): Set<Sha256Hex> =>
  new Set(versions.flatMap((version) => version.files.filter((file) => file.held === held).map((file) => file.sha256)));

const holdsRows = (reach: Reach, table: TableDeclaration, bundle: string): boolean =>
  query(reach, sql`SELECT 1 AS held FROM ${table} WHERE bundle = ${bundle} LIMIT 1`).length > 0;

/** One removal: a table of the record's and the key of the rows to go. */
type Removal = readonly [TableDeclaration, Row];

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function expungeHistory(
  given: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  { bundle, versions: asked, ground, hold: answer }: HistoryExpunging,
): Outcome<
  HistoryExpunged,
  | BundleUnknown
  | TypeNotOwned
  | ExpungingUnauthored
  | EditionsStand
  | GroundIncomplete
  | HoldInPlace
  | HoldUnknown
  | VersionUnknown
  | VersionLive,
  { readonly version?: VersionKey }
> {
  const hold = Hold.of(given);
  const reach = writeReach(hold, tx);
  const live = bundleRow(reach, bundle);
  const type = live?.type ?? deletedType(reach, bundle);
  if (type === null || !visible(ctx.sight, reach.project, restrictionOf(reach, bundle))) {
    return refuse("bundle_unknown");
  }
  if (!hold.pkg.types.has(type)) return refuse("type_not_owned");
  if (ctx.class !== "interface") return refuse("expunging_unauthored");
  if (reach.scope === "published") return refuse("editions_stand");
  const held = versionRows(reach, bundle, writerReader(hold.kernel));
  if (asked !== "every") {
    const unknown = asked.find((version) => !held.some((one) => one.version === version));
    if (unknown !== undefined) return refuse("version_unknown", { version: unknown });
  }
  const going = asked === "every" ? held : held.filter((one) => asked.includes(one.version));
  // What rests on a live bundle is flagged by its deletion's cascade, which an expunging has none of.
  // canon:tnxf4b — The removal of cited material is never silent
  if (live !== null && (asked === "every" || going.some((one) => one.version === live.version))) {
    return refuse("version_live");
  }
  const staying = held.filter((one) => !going.includes(one));
  const texts = digestsOf(staying, "inline");
  const removals: readonly Removal[] =
    asked === "every"
      ? [VERSIONS, TEXTS, ANNOTATIONS, ADDRESSINGS]
          .filter((table) => holdsRows(reach, table, bundle))
          .map((table): Removal => [table, { bundle }])
      : [
          ...going.map((one): Removal => [VERSIONS, { bundle, version: one.version }]),
          ...[...digestsOf(going, "inline")]
            .filter((sha256) => !texts.has(sha256))
            .map((sha256): Removal => [TEXTS, { bundle, sha256 }]),
        ];
  // Of a deleted bundle whose versions were each expunged by name, the annotations are left for this to remove.
  if (removals.length === 0) return refuse("version_unknown");
  for (const [table, key] of removals) {
    const removed = expungeRows(reach, table, key, ground, answer, ctx);
    if (!removed.ok) return removed;
  }
  const kept = digestsOf(staying, "large");
  const largeFiles = [...digestsOf(going, "large")].filter((sha256) => !kept.has(sha256)).sort();
  return accept(Object.freeze({ landed: "history_expunged", bundle, largeFiles: Object.freeze(largeFiles) }));
}

function expungeRows(
  reach: Reach,
  table: TableDeclaration,
  key: Row,
  ground: ExpungeGround,
  hold: HoldAnswer,
  ctx: CallContext,
): Outcome<true, GroundIncomplete | HoldInPlace | HoldUnknown> {
  if (reach.tx === null) throw new Error("record: an expunging goes through a transaction");
  const removed = expunge(reach.tx, table, key, ground, ctx.caller, hold);
  if (removed.ok) return accept(true);
  if (removed.code === "ground_incomplete" || removed.code === "hold_in_place" || removed.code === "hold_unknown") {
    return refuse(removed.code);
  }
  throw new Error(`record: an expunging of rows it holds is refused (${removed.code})`);
}

// The type of a bundle a gated deletion removed where the reach is, or `null`.
function deletedType(reach: Reach, bundle: string): string | null {
  const [row] = query(
    reach,
    sql`SELECT type FROM ${DELETIONS} WHERE bundle = ${bundle} AND project IS ${reach.project}`,
  );
  return row === undefined ? null : String(row.type);
}

// Whether a version the bundle had is held no longer: its rows of the feed name every version, and no expunging removes
// them.
const versionsGone = (reach: Reach, bundle: string): boolean =>
  query(
    reach,
    sql`SELECT 1 AS gone FROM ${FEED} AS f WHERE f.bundle = ${bundle} AND NOT EXISTS (SELECT 1 FROM ${VERSIONS} AS v WHERE v.bundle = f.bundle AND v.version = f.version) LIMIT 1`,
  ).length > 0;

const TOMBSTONES_PAGE = 1000;

/** What expunging removed of the bundle's history where the reach is, oldest first. The scope's tombstones, which the
 *  store gives only by page, are read only for a bundle that a version is gone from. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function expungedOf(reach: Reach, bundle: Id<string>): readonly ExpungedEntry[] {
  if (!versionsGone(reach, bundle)) return Object.freeze([]);
  const found: ExpungedEntry[] = [];
  let after = 0;
  for (;;) {
    const page = tombstones(reach.store, after, TOMBSTONES_PAGE);
    if (page.tombstones.length === 0) return Object.freeze(found);
    for (const one of page.tombstones) if (isOfHistory(one, bundle)) found.push(entryOf(one));
    after = page.next;
  }
}

const isOfHistory = (one: Tombstone, bundle: string): boolean =>
  one.owner === RECORD_PACKAGE.name && one.table === VERSIONS.name && one.key.bundle === bundle;

const entryOf = ({ key, ground, by, at }: Tombstone): ExpungedEntry =>
  Object.freeze({ version: key.version === undefined ? null : (String(key.version) as VersionKey), ground, by, at });
