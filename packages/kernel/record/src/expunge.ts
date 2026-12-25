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
  tombstonesFor,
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
  VersionCut,
  VersionKey,
  VersionLive,
  VersionUnknown,
} from "../contract.ts";
import { Hold } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import {
  bundleRow,
  deletedType,
  query,
  type Reach,
  restrictionOf,
  type VersionRow,
  versionRows,
  visible,
} from "./rows.ts";
import { ADDRESSINGS, ANNOTATIONS, TEXTS, VERSIONS } from "./tables.ts";
import { writeReach, writerReader } from "./write.ts";

const digestsOf = (versions: readonly VersionRow[], held: HeldFile["held"]): Set<Sha256Hex> =>
  new Set(versions.flatMap((version) => version.files.filter((file) => file.held === held).map((file) => file.sha256)));

const holdsRows = (reach: Reach, table: TableDeclaration, bundle: string): boolean =>
  query(reach, sql`SELECT 1 AS held FROM ${table} WHERE bundle = ${bundle} LIMIT 1`).length > 0;

/** The grounds on which something in the published scope may be removed, which are the store's own (`expunge`). */
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
const DELETES_EDITIONS: readonly ExpungeGround["ground"][] = ["court_order", "unlawful_to_hold"];

/** Whether the caller may expunge on that ground of a bundle of the hold's package, live or deleted, before any hold is
 *  weighed. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export function expungeable(
  hold: Hold,
  reach: Reach,
  ctx: CallContext,
  bundle: Id<string>,
  { ground }: ExpungeGround,
): Outcome<true, BundleUnknown | TypeNotOwned | ExpungingUnauthored | EditionsStand> {
  const type = bundleRow(reach, bundle)?.type ?? deletedType(reach, bundle);
  if (type === null || !visible(ctx.sight, reach.project, restrictionOf(reach, bundle))) {
    return refuse("bundle_unknown");
  }
  if (hold.typeOf(type) === null) return refuse("type_not_owned");
  if (ctx.class !== "interface") return refuse("expunging_unauthored");
  if (reach.scope === "published" && !DELETES_EDITIONS.includes(ground)) return refuse("editions_stand");
  return accept(true);
}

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
  const reach = writeReach(hold, tx, ctx);
  const admitted = expungeable(hold, reach, ctx, bundle, ground);
  if (!admitted.ok) return admitted;
  const live = bundleRow(reach, bundle);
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
  // A version once cut goes by its own name, so that the last tombstone naming it is always its removal (`tombstonesTold`).
  const { cut } = tombstonesTold(reach, bundle, held);
  const cutBefore = held.filter((one) => cut.some(({ version }) => version === one.version));
  const removals: readonly Removal[] =
    asked === "every"
      ? [
          ...cutBefore.map((one): Removal => [VERSIONS, { bundle, version: one.version }]),
          ...[
            ...(cutBefore.length < held.length ? [VERSIONS] : []),
            ...[TEXTS, ANNOTATIONS, ADDRESSINGS].filter((table) => holdsRows(reach, table, bundle)),
          ].map((table): Removal => [table, { bundle }]),
        ]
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

export function expungeRows(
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

const TOMBSTONES_PAGE = 1000;

/** What the tombstones of the bundle's versions tell where the reach is, oldest first: what was removed, and which
 *  versions had words cut and stood on. One that names a version still held is a cut, and so is each but the last that
 *  names one gone, since a version is removed once. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function tombstonesTold(
  reach: Reach,
  bundle: Id<string>,
  held: readonly VersionRow[],
): { readonly expunged: readonly ExpungedEntry[]; readonly cut: readonly VersionCut[] } {
  const last = new Map<VersionKey, ExpungedEntry>();
  const all = tombstonesOf(reach, bundle).map(entryOf);
  for (const entry of all) if (entry.version !== null) last.set(entry.version, entry);
  for (const { version } of held) last.delete(version);
  const expunged: ExpungedEntry[] = [];
  const cut: VersionCut[] = [];
  for (const entry of all) {
    const { version, by, at } = entry;
    if (version === null || last.get(version) === entry) expunged.push(entry);
    else cut.push(Object.freeze({ version, by, at }));
  }
  return { expunged: Object.freeze(expunged), cut: Object.freeze(cut) };
}

function tombstonesOf(reach: Reach, bundle: Id<string>): readonly Tombstone[] {
  const found: Tombstone[] = [];
  let after = 0;
  for (;;) {
    const page = tombstonesFor(reach.store, VERSIONS, { bundle }, after, TOMBSTONES_PAGE);
    if (!page.ok) throw new Error(`record: its own tombstones are refused (${page.code})`);
    if (page.value.tombstones.length === 0) return found;
    found.push(...page.value.tombstones);
    after = page.value.next;
  }
}

const entryOf = ({ key, ground, by, at }: Tombstone): ExpungedEntry =>
  Object.freeze({ version: key.version === undefined ? null : (String(key.version) as VersionKey), ground, by, at });
