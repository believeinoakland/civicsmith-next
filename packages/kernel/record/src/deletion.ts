// Gated deletion: a reason in the append-only deletion record, every version kept in history, the bundle taken out of
// the live record, and the cascade over every bundle that refers to it.
import { instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  BaseStale,
  BundleUnknown,
  Deleted,
  Deletion,
  DeletionEntry,
  ReasonMissing,
  RecordHold,
  TypeNotOwned,
  VersionKey,
} from "../contract.ts";
import { flagDependents } from "./cascade.ts";
import { edgesInSeenProjects } from "./edges.ts";
import { Hold } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { BUNDLES, DELETIONS, EDGES, REMOVED } from "./tables.ts";
import { isReason } from "./words.ts";
import { AUTHORED, add, feed, liveOf, write, writeReach } from "./write.ts";

// canon:y4j8sg — Gated deletion
// canon:vts0jw — A deletion needs a reason, preservation and a cascade
// canon:tnxf4b — The removal of cited material is never silent
export function deleteBundle(
  given: RecordHold,
  tx: Transaction,
  ctx: CallContext,
  deletion: Deletion,
): Outcome<Deleted, BundleUnknown | TypeNotOwned | ReasonMissing | BaseStale, { readonly live?: VersionKey }> {
  const hold = Hold.of(given);
  const reach = writeReach(hold, tx, ctx);
  const live = liveOf(hold, reach, ctx, deletion.bundle);
  if (live === null) return refuse("bundle_unknown");
  if (hold.typeOf(live.row.type) === null) return refuse("type_not_owned");
  if (deletion.base !== live.row.version) return refuse("base_stale", { live: live.row.version });
  if (!isReason(deletion.reason)) return refuse("reason_missing");
  const at = instantAt(hold.kernel.clock.now(), "millisecond");
  const inProjects = edgesInSeenProjects(hold.kernel, reach, deletion.bundle, ctx.sight).map(
    ({ derived }) => derived.from,
  );
  const { flagged, unreached } = flagDependents(
    hold.kernel,
    reach,
    ctx,
    { cause: "gated_deletion", source: deletion.bundle },
    at,
  );
  const named = [...new Set([...unreached, ...inProjects])].sort();
  const entry: DeletionEntry = Object.freeze({
    bundle: deletion.bundle,
    version: live.row.version,
    at,
    by: ctx.caller,
    reason: deletion.reason,
  });
  add(reach, DELETIONS, {
    bundle: deletion.bundle,
    project: reach.project,
    owner: live.row.owner,
    type: live.row.type,
    version: live.row.version,
    at,
    by_actor: ctx.caller,
    reason: deletion.reason,
  });
  write(reach, sql`DELETE FROM ${EDGES} WHERE source = ${deletion.bundle}`);
  write(reach, sql`INSERT INTO ${REMOVED} (bundle, project) VALUES (${deletion.bundle}, ${reach.project})`);
  write(reach, sql`DELETE FROM ${BUNDLES} WHERE id = ${deletion.bundle}`);
  feed(
    reach,
    ctx,
    { bundle: deletion.bundle, type: live.row.type, change: "deleted", entry: live.row.version, writer: AUTHORED },
    live.row.version,
    at,
  );
  return accept(Object.freeze({ landed: "deleted", entry, flagged, unreached: named }));
}
