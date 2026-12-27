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
import { forgetDigests, uncite } from "./sources.ts";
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

/** The file a document came as, once its fingerprint may not be told: a stand-in takes the place of its digest in all that
 *  is kept of the document, and nothing in the receipts of what was cut or made from it (`uncite`). Its list of parts goes,
 *  since each is a fingerprint too. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function coverFile(
  provenance: Provenance,
  tx: Transaction,
  document: Id<string>,
  { capture, standIn }: { readonly capture: Sha256Hex; readonly standIn: Sha256Hex },
  hold: HoldAnswer,
): void {
  const kernel = Kernel.of(provenance);
  const own = joinTransaction(tx, kernel.store);
  const act = originalsOf(kernel.hold, document).gone.at(-1);
  const homes = runIn(own, sql`SELECT * FROM ${REGISTER} WHERE document = ${document} ORDER BY write_order`);
  if (act === undefined || holdsBytes(kernel, document, capture) || homes[0]?.capture !== capture)
    throw new TypeError("provenance: a file to be covered is one that a document came as and holds no more");
  const remove = (table: Parameters<typeof expunge>[1], key: Row): void =>
    void must(expunge(own, table, key, act.ground, act.by, hold), "the removal of what states a file's digest");
  const covered = ({ write_order: _, ...row }: Row): Row =>
    Object.fromEntries(
      Object.entries(row).map(([name, value]) => [
        name,
        typeof value === "string" ? value.replaceAll(capture, standIn) : value,
      ]),
    );
  remove(REGISTER, { document });
  for (const row of homes)
    must(
      append(own, REGISTER, { ...covered(row), ...(row.capture === capture ? { covered: 1 } : {}) }),
      "a home by its stand-in",
    );
  uncite(own, document, capture);
  const parts = runIn(own, sql`SELECT * FROM ${PARTS} WHERE document = ${document} ORDER BY write_order`);
  if (parts.some((row) => row.capture === capture)) {
    remove(PARTS, { document });
    for (const { write_order: _, ...row } of parts)
      if (row.capture !== capture) must(append(own, PARTS, row), "a row that stays");
  }
  for (const row of runIn(own, sql`SELECT * FROM ${RECEIPTS} WHERE document = ${document} ORDER BY seq`)) {
    if (row.capture !== capture && !String(row.hops).includes(capture)) continue;
    remove(RECEIPTS, { seq: row.seq ?? null });
    must(append(own, RECEIPTS, covered(row)), "a receipt by its stand-in");
  }
  for (const [table, column] of [
    [DETERMINATIONS, "seq"],
    [RAISED, "position"],
  ] as const)
    for (const row of runIn(own, sql`SELECT * FROM ${table} WHERE document = ${document} AND capture = ${capture}`)) {
      remove(table, { [column]: row[column] ?? null, document });
      must(append(own, table, covered(row)), "what was determined of a stand-in");
    }
}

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
  const receipts = runIn(
    own,
    sql`SELECT seq FROM ${RECEIPTS} WHERE document = ${document} AND capture = ${capture} ORDER BY seq`,
  );
  forgetDigests(
    own,
    document,
    capture,
    receipts.map(({ seq }) => Number(seq)),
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
