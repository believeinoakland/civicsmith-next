// A copy that stood in the place of a document's file, once another stands there: everything kept of the document by its
// digest goes. The document's first file is known on by its digest, and no other.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { originalsOf } from "@civicsmith/kernel-record";
import {
  append,
  expunge,
  type HoldAnswer,
  joinTransaction,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { Provenance } from "../contract.ts";
import { holdsBytes } from "./holding.ts";
import { Kernel, must, runIn } from "./kernel.ts";
import { forgetDigests } from "./sources.ts";
import {
  DETERMINATIONS,
  DIRECTIONS,
  GIVERS,
  PARTS,
  RAISED,
  RECEIPTS,
  REGISTER,
  REMOVALS,
  REMOVALS_TOLD,
} from "./tables.ts";

// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:p832q6 — No transaction spans two scopes
export function forgetFile(
  provenance: Provenance,
  tx: Transaction,
  document: Id<string>,
  capture: Sha256Hex,
  hold: HoldAnswer,
): void {
  const kernel = Kernel.of(provenance);
  const own = joinTransaction(tx, kernel.store);
  const act = originalsOf(kernel.hold, document).gone.at(-1);
  const homes = runIn(own, sql`SELECT * FROM ${REGISTER} WHERE document = ${document} ORDER BY write_order`);
  if (act === undefined || holdsBytes(kernel, document, capture) || homes[0]?.capture === capture)
    throw new TypeError("provenance: a file to be forgotten is one that a document holds, or that it came as");
  const remove = (table: Parameters<typeof expunge>[1], key: Row): void =>
    void must(expunge(own, table, key, act.ground, act.by, hold), "the removal of what is kept of a file");
  // A tombstone states its key, so no row is found by the digest: where that is in a table's key, all of the document's
  // rows go by its name, and the others are added again as they stood.
  for (const table of [REGISTER, PARTS]) {
    const held = runIn(own, sql`SELECT * FROM ${table} WHERE document = ${document} ORDER BY write_order`);
    if (!held.some((row) => row.capture === capture)) continue;
    remove(table, { document });
    for (const { write_order: _, ...row } of held)
      if (row.capture !== capture) must(append(own, table, row), "a row that stays");
  }
  forgetDigests(own, document, capture);
  const receipts = runIn(
    own,
    sql`SELECT seq FROM ${RECEIPTS} WHERE document = ${document} AND capture = ${capture} ORDER BY seq`,
  );
  for (const { seq = null } of receipts)
    for (const table of [GIVERS, DIRECTIONS, RECEIPTS])
      if (runIn(own, sql`SELECT 1 AS held FROM ${table} WHERE seq = ${seq}`).length > 0) remove(table, { seq });
  for (const [table, column] of [
    [DETERMINATIONS, "seq"],
    [RAISED, "position"],
    [REMOVALS, "removal"],
  ] as const)
    for (const row of runIn(own, sql`SELECT * FROM ${table} WHERE document = ${document} AND capture = ${capture}`))
      remove(table, { [column]: row[column] ?? null, document });
  runIn(own, sql`DELETE FROM ${REMOVALS_TOLD} WHERE document = ${document} AND capture = ${capture}`);
}
