// Expunging a bundle's history: a member's act that removes versions, and the texts only they held, through the store,
// in the caller's transaction, each removal leaving its tombstone.
import { type Id, type Instant, type Outcome, readDocument, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  type ExpungeGround,
  expunge,
  type GroundIncomplete,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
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
import { COMPUTED_FIELDS } from "./own-checks.ts";
import { onlyRemoves } from "./removal.ts";
import {
  bundleRow,
  DOCUMENT,
  deletedType,
  namesBundle,
  query,
  type Reach,
  restrictionOf,
  textOf,
  type VersionRow,
  versionRows,
  visible,
} from "./rows.ts";
import { ADDRESSINGS, ANNOTATIONS, TEXTS, VERSIONS } from "./tables.ts";
import { expungedIn, followedIn, wholeExpungingIn } from "./tombstones.ts";
import { readReaches, writeReach, writerReader } from "./write.ts";

const digestsOf = (versions: readonly VersionRow[], held: HeldFile["held"]): Set<Sha256Hex> =>
  new Set(versions.flatMap((version) => version.files.filter((file) => file.held === held).map((file) => file.sha256)));

const holdsRows = (reach: Reach, table: TableDeclaration, bundle: string): boolean =>
  query(reach, sql`SELECT 1 AS held FROM ${table} WHERE bundle = ${bundle} LIMIT 1`).length > 0;

/** On what ground and by which member an expunging is. */
type Act = { readonly ground: ExpungeGround; readonly by: Actor };

/** The act a call makes of its own on that ground, or `null` where no member makes it. */
export const ownAct = (ctx: CallContext, ground: ExpungeGround): Act | null =>
  ctx.class === "interface" ? { ground, by: ctx.caller } : null;

/** The act an expunging is by: the call's own; or, of one that follows a document's, the one that expunged that document
 *  or that its file gave way by, so that no machine names a member. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
function actOf(hold: Hold, ctx: CallContext, asked: HistoryExpunging): Act | null {
  if (!("follows" in asked)) return ownAct(ctx, asked.ground);
  return ctx.class === "interface" || ctx.class === "scheduler"
    ? followedIn(readReaches(hold), asked.follows, asked.until)
    : null;
}

/** Whether a bundle of the hold's package that the caller sees, live or deleted, may be expunged by that act, before any
 *  hold is weighed. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export function expungeable(
  hold: Hold,
  reach: Reach,
  ctx: CallContext,
  bundle: Id<string>,
  act: Act | null,
): Outcome<Act, BundleUnknown | TypeNotOwned | ExpungingUnauthored | EditionsStand> {
  if (!visible(ctx.sight, reach.project, restrictionOf(reach, bundle))) return refuse("bundle_unknown");
  return expungeableUnseen(hold, reach, bundle, act);
}

/** The same of a bundle that the caller may not see, for an act that tells its package's own code nothing of it. */
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export function expungeableUnseen(
  hold: Hold,
  reach: Reach,
  bundle: Id<string>,
  act: Act | null,
): Outcome<Act, BundleUnknown | TypeNotOwned | ExpungingUnauthored | EditionsStand> {
  const type = bundleRow(reach, bundle)?.type ?? deletedType(reach, bundle);
  if (type === null) return refuse("bundle_unknown");
  if (hold.typeOf(type) === null) return refuse("type_not_owned");
  if (act === null) return refuse("expunging_unauthored");
  // The one ground on which the store too lets something published go (`expunge`).
  if (reach.scope === "published" && act.ground.ground !== "unlawful_to_hold") return refuse("editions_stand");
  return accept(act);
}

const COMPUTED = new RegExp(`^(?:${COMPUTED_FIELDS.join("|")}):.*$`, "gmu");
/** A bundle's document without the fields that the record computes at every write. A line of its body that begins like
 *  one is the writer's, and stays. */
function withoutComputed(document: string): string {
  const { body } = readDocument(document);
  return document.slice(0, document.length - body.length).replace(COMPUTED, "") + body;
}

/** Whether a version goes with a file that gave way at that instant: one written by then does, and a later one where a
 *  file of it says anything that the live version doesn't: a large one, whose words the record can't read, unless it is
 *  the same. Of a deleted bundle every one goes. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
function goesWith(reach: Reach, one: VersionRow, until: Instant, live: VersionRow | undefined): boolean {
  if (live === undefined || Date.parse(one.at) <= Date.parse(until)) return true;
  return one.files.some((file) => {
    const now = live.files.find(({ path }) => path === file.path);
    if (now?.sha256 === file.sha256) return false;
    if (file.held !== "inline" || now?.held !== "inline") return true;
    const [said, left] = [textOf(reach, one.bundle, file.sha256), textOf(reach, one.bundle, now.sha256)];
    if (said === null || left === null) return true;
    if (file.path !== DOCUMENT) return !onlyRemoves(said, left);
    return !onlyRemoves(withoutComputed(said), withoutComputed(left));
  });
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
  expunging: HistoryExpunging,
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
  const { bundle, hold: answer } = expunging;
  const admitted = expungeable(hold, reach, ctx, bundle, actOf(hold, ctx, expunging));
  if (!admitted.ok) return admitted;
  const live = bundleRow(reach, bundle);
  const held = versionRows(reach, bundle, writerReader(hold.kernel));
  const following = ({ follows, until }: { readonly follows: Id<string>; readonly until?: Instant }) => {
    const now = held.find(({ version }) => version === live?.version);
    return held
      .filter((one) => one !== now && namesBundle(reach, bundle, one.files, follows))
      .filter((one) => until === undefined || goesWith(reach, one, until, now))
      .map(({ version }) => version);
  };
  const asked = "follows" in expunging ? following(expunging) : expunging.versions;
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
    const removed = expungeRows(reach, table, key, admitted.value, answer);
    if (!removed.ok) return removed;
  }
  // What a call was told before of which bundles went holds no more.
  hold.kernel.gaveWay = new WeakMap();
  const kept = digestsOf(staying, "large");
  const largeFiles = [...digestsOf(going, "large")].filter((sha256) => !kept.has(sha256)).sort();
  return accept(Object.freeze({ landed: "history_expunged", bundle, largeFiles: Object.freeze(largeFiles) }));
}

export function expungeRows(
  reach: Reach,
  table: TableDeclaration,
  key: Row,
  { ground, by }: Act,
  hold: HoldAnswer,
): Outcome<true, GroundIncomplete | HoldInPlace | HoldUnknown> {
  if (reach.tx === null) throw new Error("record: an expunging goes through a transaction");
  const removed = expunge(reach.tx, table, key, ground, by, hold);
  if (removed.ok) return accept(true);
  if (removed.code === "ground_incomplete" || removed.code === "hold_in_place" || removed.code === "hold_unknown") {
    return refuse(removed.code);
  }
  throw new Error(`record: an expunging of rows it holds is refused (${removed.code})`);
}

export const wholeExpunging = (given: RecordHold, bundle: Id<string>): ExpungedEntry | null =>
  wholeExpungingIn(readReaches(Hold.of(given)), bundle);

export const expungedAt = (given: RecordHold, bundle: Id<string>): Instant | null =>
  expungedIn(readReaches(Hold.of(given)), bundle)?.at ?? null;

// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function expungedSeen(given: RecordHold, ctx: CallContext, bundle: Id<string>): Instant | null {
  const gone = expungedIn(readReaches(Hold.of(given)), bundle);
  if (gone === null || !visible(ctx.sight, gone.reach.project, restrictionOf(gone.reach, bundle))) return null;
  return gone.at;
}
