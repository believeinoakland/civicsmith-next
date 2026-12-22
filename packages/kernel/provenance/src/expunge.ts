// Expunging what provenance holds of a document: a member's act that removes every row naming it, through the store, in
// the caller's transaction, each table's removal leaving its tombstone.
import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  expunge,
  type GroundIncomplete,
  joinTransaction,
  type Row,
  sql,
  type Transaction,
} from "@civicsmith/kernel-store";
import type {
  DocumentExpunged,
  DocumentExpunging,
  DocumentLive,
  DocumentUnheld,
  ExpungingUnauthored,
  Provenance,
} from "../contract.ts";
import { documentProject, Kernel, runIn, seenBy, visible } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { listingOf, projectOf, text } from "./rows.ts";
import { DETERMINATIONS, PARTS, RAISED, RECEIPTS, REGISTER } from "./tables.ts";

/** Every table that holds rows of a document, each keyed by it in its `document` column. */
const OF_A_DOCUMENT = [REGISTER, PARTS, RECEIPTS, DETERMINATIONS, RAISED] as const;

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:p832q6 — No transaction spans two scopes
export function expungeDocument(
  provenance: Provenance,
  tx: Transaction,
  ctx: CallContext,
  { document, ground }: DocumentExpunging,
): Outcome<DocumentExpunged, ExpungingUnauthored | DocumentUnheld | DocumentLive | GroundIncomplete> {
  const kernel = Kernel.of(provenance);
  const own = joinTransaction(tx, kernel.store);
  if (ctx.class !== "interface") return refuse("expunging_unauthored");
  if (!seesRows(kernel, own, ctx, document)) return refuse("document_unheld");
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home
  if (documentProject(kernel, ctx, document) !== null) return refuse("document_live");
  const named = digestsNamed(own, document);
  for (const table of OF_A_DOCUMENT) {
    if (runIn(own, sql`SELECT 1 AS held FROM ${table} WHERE document = ${document} LIMIT 1`).length === 0) continue;
    const removed = expunge(own, table, { document }, ground, ctx.caller);
    if (removed.ok) continue;
    if (removed.code === "ground_incomplete") return refuse(removed.code);
    throw new Error(`provenance: an expunging of rows it holds was refused (${removed.code})`);
  }
  const bytes = [...named].filter((digest) => !stillNamed(own, digest)).sort();
  return accept(Object.freeze({ expunged: "document", bytes: Object.freeze(bytes) }));
}

// Whether the caller may see the document through a row that carries its sight; a document whose rows it may not see is
// answered as one of which none is held.
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
function seesRows(kernel: Kernel, own: Transaction, ctx: CallContext, document: Id<string>): boolean {
  const seen = seenBy(kernel, ctx);
  const inSight = (row: Row): boolean => visible(ctx.sight, projectOf(row)) && seen(row);
  return (
    runIn(own, sql`SELECT * FROM ${REGISTER} WHERE document = ${document}`).some(inSight) ||
    runIn(own, sql`SELECT * FROM ${RECEIPTS} WHERE document = ${document}`).some(inSight)
  );
}

// The digest of every capture homed at the document and of every part any of its lists states.
function digestsNamed(own: Transaction, document: Id<string>): Set<Sha256Hex> {
  const named = new Set<Sha256Hex>();
  for (const row of runIn(own, sql`SELECT capture FROM ${REGISTER} WHERE document = ${document}`)) {
    named.add(text(row, "capture") as Sha256Hex);
  }
  for (const row of runIn(own, sql`SELECT * FROM ${PARTS} WHERE document = ${document}`)) {
    for (const part of listingOf(row).parts) named.add(part.sha256);
  }
  return named;
}

// Whether a row left still names the bytes, as a capture or as a part: two wholes may share a part.
const stillNamed = (own: Transaction, digest: Sha256Hex): boolean =>
  runIn(
    own,
    sql`SELECT 1 AS held FROM ${REGISTER} WHERE capture = ${digest} UNION ALL SELECT 1 AS held FROM ${PARTS} AS p WHERE EXISTS (SELECT 1 FROM json_each(p.parts) AS j WHERE json_extract(j.value, '$.sha256') = ${digest}) LIMIT 1`,
  ).length > 0;
