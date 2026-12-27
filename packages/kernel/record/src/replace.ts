// Putting another file in the place of the captured original of a live bundle, as what follows the expunging of another
// bundle, a passage of which stood in that file: the live version is written anew over the new file alone, and every
// version before it goes, with its tombstone.
import { type Id, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type HoldInPlace, type HoldUnknown, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  BundleUnknown,
  CaptureUnknown,
  ChecksFailed,
  EditionsStand,
  ExpungingUnauthored,
  Finding,
  OriginalReplaced,
  OriginalReplacing,
  OriginalsOf,
  RecordHold,
  TypeNotOwned,
} from "../contract.ts";
import { expungeable, expungeRows } from "./expunge.ts";
import { bundleSeen } from "./held.ts";
import { Hold } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { bundleRow, versionRow, versionRows } from "./rows.ts";
import { BUNDLES, REPLACED, TEXTS, VERSIONS } from "./tables.ts";
import { bundlesGaveWayIn, originalsGoneIn, wholeExpungingIn } from "./tombstones.ts";
import { machineEdgesOf } from "./withdraw.ts";
import { add, land, liveOf, prepareOwnWrite, readReaches, write, writeReach, writerReader } from "./write.ts";

// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function replaceOriginal(
  given: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  { bundle, follows, file, operation, hold: answer }: OriginalReplacing,
): Outcome<
  OriginalReplaced,
  | BundleUnknown
  | TypeNotOwned
  | ExpungingUnauthored
  | EditionsStand
  | CaptureUnknown
  | ChecksFailed
  | HoldInPlace
  | HoldUnknown,
  { readonly findings?: readonly Finding[] }
> {
  const hold = Hold.of(given);
  const { kernel } = hold;
  const reach = writeReach(hold, tx, ctx);
  if (kernel.declared.operation(hold.owner, operation.name) !== operation)
    throw new TypeError("record: a mechanical write names an operation its own package declared");
  const isAdmitted = ctx.class === "interface" || ctx.class === "scheduler";
  const act = isAdmitted ? wholeExpungingIn(readReaches(hold), follows) : null;
  const admitted = expungeable(hold, reach, ctx, bundle, act);
  if (!admitted.ok) return admitted;
  const live = liveOf(hold, reach, ctx, bundle);
  if (live === null) return refuse("bundle_unknown");
  const { capture } = live.version;
  if (capture === null) return refuse("capture_unknown");
  // Judged before anything is written, since the store judges each removal only as it is made.
  if (admitted.value.ground.ground === "confidential" && answer.stands !== false)
    return refuse(answer.stands === null ? "hold_unknown" : "hold_in_place");

  const prepared = prepareOwnWrite(
    hold,
    reach,
    ctx,
    live,
    (fields) => fields,
    "revised",
    null,
    { writer: "mechanical", operation },
    null,
    { gone: capture, file },
  );
  if (!prepared.ok) return prepared;
  const held = versionRows(reach, bundle, writerReader(kernel));
  const version = land(hold, reach, ctx, prepared.value.landing);
  // Which edges a machine made is told by the versions that go, so it is kept with the bundle first.
  const now = bundleRow(reach, bundle);
  if (now === null) throw new Error("record: a bundle just written is held");
  const machine = machineEdgesOf(reach, now, versionRows(reach, bundle, writerReader(kernel)));
  write(reach, sql`UPDATE ${BUNDLES} SET machine_edges = ${JSON.stringify(machine)} WHERE id = ${bundle}`);

  const remove = (table: typeof VERSIONS, key: Row): void => {
    const removed = expungeRows(reach, table, key, admitted.value, answer);
    if (!removed.ok) throw new Error(`record: a removal is refused midway (${removed.code})`);
  };
  const inline = (of: (typeof held)[number]["files"]) =>
    of.flatMap((one) => (one.held === "inline" ? [one.sha256] : []));
  const kept = new Set(inline(prepared.value.landing.files));
  const last = originalsGoneIn([reach], bundle).at(-1);
  const { at: landed } = prepared.value.landing;
  const at =
    last === undefined || Date.parse(last.at) < Date.parse(landed)
      ? landed
      : instantAt(Date.parse(last.at) + 1, "millisecond");
  for (const one of held) {
    remove(VERSIONS, { bundle, version: one.version });
    add(reach, REPLACED, { bundle, project: reach.project, version: one.version, at });
  }
  for (const sha256 of new Set(held.flatMap((one) => inline(one.files))))
    if (!kept.has(sha256)) remove(TEXTS, { bundle, sha256 });
  // What a call was told before of which originals gave way holds no more.
  kernel.gaveWay = new WeakMap();
  return accept(Object.freeze({ landed: "original_replaced", bundle, version }));
}

export function originalsOf(given: RecordHold, bundle: Id<string>): OriginalsOf {
  const hold = Hold.of(given);
  const seen = typeof bundle === "string" ? bundleSeen(hold, null, bundle) : null;
  const live = seen && versionRow(seen.reach, bundle, seen.row.version, writerReader(hold.kernel));
  const now = live?.files.find(({ path }) => path === live.capture)?.sha256 ?? null;
  return Object.freeze({ now, gone: originalsGone(given, bundle) });
}

export const originalsGone = (given: RecordHold, bundle: Id<string>): OriginalsOf["gone"] =>
  typeof bundle === "string" ? originalsGoneIn(readReaches(Hold.of(given)), bundle) : [];

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function bundlesGaveWay(given: RecordHold, ctx: CallContext): ReadonlySet<Id<string>> {
  const hold = Hold.of(given);
  const { kernel } = hold;
  const place = `${hold.scope} ${hold.project ?? ""}`;
  const known = kernel.gaveWay.get(ctx) ?? new Map<string, ReadonlySet<Id<string>>>();
  const told = known.get(place) ?? bundlesGaveWayIn(readReaches(hold));
  known.set(place, told);
  kernel.gaveWay.set(ctx, known);
  return told;
}
