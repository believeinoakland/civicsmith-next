// Expunging what provenance holds of a document: a member's act that removes every row naming it, through the store, in
// the caller's transaction, each table's removal leaving its tombstone.
import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  expunge,
  type GroundIncomplete,
  type HoldInPlace,
  type HoldUnknown,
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
import { isHolding } from "./holding.ts";
import { documentProject, Kernel, runIn, seenBy, visible } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { couldSee, keepRemovals } from "./removals.ts";
import { listingOf, projectOf, text } from "./rows.ts";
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

/** Every table that holds rows of a document, each keyed by it in its `document` column. */
const OF_A_DOCUMENT = [REGISTER, PARTS, RECEIPTS, GIVERS, DIRECTIONS, DETERMINATIONS, RAISED, REMOVALS] as const;

// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
// canon:p832q6 — No transaction spans two scopes
export function expungeDocument(
  provenance: Provenance,
  tx: Transaction,
  ctx: CallContext,
  { document, ground, hold }: DocumentExpunging,
): Outcome<
  DocumentExpunged,
  ExpungingUnauthored | DocumentUnheld | DocumentLive | GroundIncomplete | HoldInPlace | HoldUnknown
> {
  const kernel = Kernel.of(provenance);
  const own = joinTransaction(tx, kernel.store);
  if (ctx.class !== "interface" || ctx.session === null) return refuse("expunging_unauthored");
  if (!seesRows(kernel, own, ctx, document)) return refuse("document_unheld");
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  if (documentProject(kernel, ctx, document) !== null) return refuse("document_live");
  const { captures, parts } = digestsHeld(kernel, own, document);
  const first = firstHomed(own, document);
  const seenBefore = couldSee(kernel, own, ctx, document, ground);
  forgetDigests(own, document, null);
  for (const table of OF_A_DOCUMENT) {
    if (runIn(own, sql`SELECT 1 AS held FROM ${table} WHERE document = ${document} LIMIT 1`).length === 0) continue;
    const removed = expunge(own, table, { document }, ground, ctx.caller, hold);
    if (removed.ok) continue;
    if (removed.code === "ground_incomplete" || removed.code === "hold_in_place" || removed.code === "hold_unknown") {
      return refuse(removed.code);
    }
    throw new Error(`provenance: an expunging of rows it holds was refused (${removed.code})`);
  }
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  runIn(own, sql`DELETE FROM ${REMOVALS_TOLD} WHERE document = ${document}`);
  const named = [...new Set([...captures, ...parts])];
  const still = stillHeld(kernel, own, named);
  const bytes = named.filter((digest) => !still.has(digest)).sort();
  const cutFrom = documentsCut(kernel, own, ctx, document, first);
  const removals = keepRemovals(kernel, own, captures, ground, seenBefore);
  return accept(
    Object.freeze({
      expunged: "document",
      bytes: Object.freeze(bytes),
      cutFrom: Object.freeze(cutFrom),
      removals: Object.freeze(removals),
    }),
  );
}

// Whether the caller may see a row that carries its document's sight. Made per call.
function inSightOf(kernel: Kernel, ctx: CallContext): (row: Row) => boolean {
  const seen = seenBy(kernel, ctx);
  return (row) => visible(ctx.sight, projectOf(row)) && seen(row);
}

// Whether the caller may see the document through a row that carries its sight; a document whose rows it may not see is
// answered as one of which none is held.
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
function seesRows(kernel: Kernel, own: Transaction, ctx: CallContext, document: Id<string>): boolean {
  const inSight = inSightOf(kernel, ctx);
  return (
    runIn(own, sql`SELECT * FROM ${REGISTER} WHERE document = ${document}`).some(inSight) ||
    runIn(own, sql`SELECT * FROM ${RECEIPTS} WHERE document = ${document}`).some(inSight)
  );
}

// The digests of the captures that the document holds, and of the parts any of its lists of them states. What gave way in
// it before went then, and this removal is none of that.
function digestsHeld(
  kernel: Kernel,
  own: Transaction,
  document: Id<string>,
): { readonly captures: readonly Sha256Hex[]; readonly parts: readonly Sha256Hex[] } {
  return {
    captures: runIn(own, sql`SELECT document, capture FROM ${REGISTER} WHERE document = ${document}`)
      .filter((row) => isHolding(kernel, row))
      .map((row) => text(row, "capture") as Sha256Hex),
    parts: runIn(own, sql`SELECT * FROM ${PARTS} WHERE document = ${document}`)
      .filter((row) => isHolding(kernel, row))
      .flatMap((row) => listingOf(row).parts.map((part) => part.sha256)),
  };
}

// Those of the digests that a home left holds yet, as a capture or as a part: two wholes may share a part. One statement
// over them all, so the lists of parts are read through once whatever number the document named.
function stillHeld(kernel: Kernel, own: Transaction, digests: readonly Sha256Hex[]): ReadonlySet<string> {
  const asked = JSON.stringify(digests);
  return new Set(
    runIn(
      own,
      sql`SELECT capture AS digest, document, capture FROM ${REGISTER} WHERE capture IN (SELECT value FROM json_each(${asked})) UNION SELECT json_extract(j.value, '$.sha256') AS digest, p.document, p.capture FROM ${PARTS} AS p, json_each(p.parts) AS j WHERE json_extract(j.value, '$.sha256') IN (SELECT value FROM json_each(${asked}))`,
    )
      .filter((row) => isHolding(kernel, row))
      .map((row) => text(row, "digest")),
  );
}

// The digests of the captures whose first home still registered is the document.
function firstHomed(own: Transaction, document: Id<string>): readonly string[] {
  return runIn(
    own,
    sql`SELECT capture FROM ${REGISTER} AS r WHERE document = ${document} AND write_order = (SELECT min(write_order) FROM ${REGISTER} AS q WHERE q.capture = r.capture)`,
  ).map((row) => text(row, "capture"));
}

// The documents the caller may see that were cut from the document, at any depth: a receipt of a file cut from a
// container names the document of each container it lies inside. One that lists fewer than it lies inside rests on a
// row written before they were listed, when bytes had one home: the hops it repeats assert each container's bytes, and
// the container is the document that was their first home.
// canon:h6t7f0 — Every change to a package's tables ships with its migration
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
function documentsCut(
  kernel: Kernel,
  own: Transaction,
  ctx: CallContext,
  document: Id<string>,
  first: readonly string[],
): readonly Id<string>[] {
  const cut = runIn(
    own,
    sql`SELECT * FROM ${RECEIPTS} AS r WHERE r.depth > 0 AND (EXISTS (SELECT 1 FROM json_each(r.cut_from) AS j WHERE j.value = ${document}) OR (coalesce(json_array_length(r.cut_from), 0) < r.depth AND EXISTS (SELECT 1 FROM json_each(r.hops) AS j WHERE j.key > 0 AND json_extract(j.value, '$.asserts.sha256') IN (SELECT value FROM json_each(${JSON.stringify(first)})))))`,
  ).filter(inSightOf(kernel, ctx));
  return [...new Set(cut.map((row) => text(row, "document") as Id<string>))].sort();
}
