// What is kept, beside each document that still holds bytes expunged from another home, of that removal; and the reads
// of it: as a caller may be told, and by the package that made the removal.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { originalsOf } from "@civicsmith/kernel-record";
import { append, type ExpungeGround, joinTransaction, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Provenance, RemovalNumber, RemovedElsewhere } from "../contract.ts";
import { holdsBytes, isHolding } from "./holding.ts";
import { Kernel, limitedNow, limitedTo, must, numbered, openNow, rows, runIn, seesDocument } from "./kernel.ts";
import { projectOf, text } from "./rows.ts";
import { REGISTER, REMOVAL_COUNT, REMOVALS, REMOVALS_TOLD } from "./tables.ts";

/** The projects one of which a caller must see to have seen the document, read before its rows go: every one the record
 *  restricts it to, or those its row names where the record holds none. `null` for one open to the
 *  team, and on a ground whose removals are told whoever could see it. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function couldSee(
  kernel: Kernel,
  own: Transaction,
  ctx: CallContext,
  document: Id<string>,
  { ground }: ExpungeGround,
): readonly string[] | null {
  if (ground !== "confidential") return null;
  const [home] = runIn(own, sql`SELECT * FROM ${REGISTER} WHERE document = ${document} ORDER BY write_order LIMIT 1`);
  if (home === undefined || openNow(kernel, ctx, home)) return null;
  return (
    limitedNow(kernel, document) ??
    limitedTo({
      project: projectOf(home),
      restrictedTo: home.restricted_to === null ? null : text(home, "restricted_to"),
    })
  );
}

/** Writes, for each capture just removed that other homes hold still, a row beside each of them, and returns the
 *  number of each removal. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function keepRemovals(
  kernel: Kernel,
  own: Transaction,
  captures: readonly Sha256Hex[],
  { ground }: ExpungeGround,
  limited: readonly string[] | null,
): readonly RemovalNumber[] {
  const day = kernel.now().slice(0, 10);
  const limited_to = limited === null ? null : JSON.stringify(limited);
  return captures.flatMap((capture) => {
    const homes = runIn(
      own,
      sql`SELECT document, capture FROM ${REGISTER} WHERE capture = ${capture} ORDER BY write_order`,
    ).filter((home) => isHolding(kernel, home));
    if (homes.length === 0) return [];
    const removal = numbered(own, REMOVAL_COUNT, sql`SELECT max(removal) AS last FROM ${REMOVALS_TOLD}`);
    for (const home of homes) {
      const document = text(home, "document");
      if (ground === "confidential")
        must(append(own, REMOVALS, { removal, document, capture, ground, day, limited_to }), "a removal's row");
      else
        runIn(
          own,
          sql`INSERT INTO ${REMOVALS_TOLD} (removal, document, capture, ground, day) VALUES (${removal}, ${document}, ${capture}, ${ground}, ${day})`,
        );
    }
    return [removal as RemovalNumber];
  });
}

// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function filesUntold(provenance: Provenance, document: Id<string>): readonly Sha256Hex[] {
  const kernel = Kernel.of(provenance);
  const { gone } = originalsOf(kernel.hold, document);
  const told = gone.findLastIndex(({ ground }) => ground.ground !== "confidential");
  // The document is registered as a home of each of its files in the order that it held them.
  return rows(
    kernel,
    sql`SELECT capture FROM ${REGISTER} WHERE document = ${document} ORDER BY write_order LIMIT ${gone.length}`,
  )
    .slice(told + 1)
    .map((row) => text(row, "capture") as Sha256Hex);
}

// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:p832q6 — No transaction spans two scopes
export function tellFileGone(
  provenance: Provenance,
  tx: Transaction,
  document: Id<string>,
  capture: Sha256Hex,
): RemovalNumber | null {
  const kernel = Kernel.of(provenance);
  const own = joinTransaction(tx, kernel.store);
  const act = originalsOf(kernel.hold, document).gone.at(-1);
  if (act === undefined || holdsBytes(kernel, document, capture))
    throw new TypeError("provenance: a document's file is said to be gone that did not give way");
  if (act.ground.ground === "confidential") return null;
  const [removal] = keepRemovals(kernel, own, [capture], act.ground, null);
  return removal ?? null;
}

// Whether the caller could see the document the bytes were removed from. Which of its projects a caller is kept away
// from can no longer be asked of it, so such a caller is told of none that was limited.
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
function isTold({ sight }: CallContext, row: Row): boolean {
  if (row.limited_to === null) return true;
  const { projects, keptAway = [] } = sight;
  if (projects === "all") return true;
  if (keptAway.length > 0) return false;
  return (JSON.parse(text(row, "limited_to")) as Id<string>[]).some((project) => projects.includes(project));
}

export function removedElsewhere(
  provenance: Provenance,
  ctx: CallContext,
  document: Id<string>,
): readonly RemovedElsewhere[] {
  const kernel = Kernel.of(provenance);
  if (!seesDocument(kernel, ctx, document)) return [];
  return rows(
    kernel,
    sql`SELECT removal, capture, ground, day, limited_to FROM ${REMOVALS} WHERE document = ${document} UNION ALL SELECT removal, capture, ground, day, NULL FROM ${REMOVALS_TOLD} WHERE document = ${document} ORDER BY removal`,
  )
    .filter((row) => isTold(ctx, row) && holdsBytes(kernel, document, text(row, "capture") as Sha256Hex))
    .map((row) =>
      Object.freeze({
        capture: text(row, "capture") as Sha256Hex,
        ground: text(row, "ground") as ExpungeGround["ground"],
        on: text(row, "day"),
      }),
    );
}

export function removalHolders(provenance: Provenance, removal: RemovalNumber): readonly Id<string>[] {
  const kernel = Kernel.of(provenance);
  return rows(
    kernel,
    sql`SELECT document, capture, write_order FROM ${REMOVALS} WHERE removal = ${removal} UNION ALL SELECT document, capture, rowid FROM ${REMOVALS_TOLD} WHERE removal = ${removal} ORDER BY write_order`,
  )
    .filter((row) => isHolding(kernel, row))
    .map((row) => text(row, "document") as Id<string>);
}
