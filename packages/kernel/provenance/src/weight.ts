// Weight: a capture's source authority, the integrity of each of its receipts' chains, and its corroboration, read
// side by side when asked and never combined or stored.
import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type {
  CaptureUnseen,
  ChainIntegrity,
  ContentAuthority,
  CorroboratingEdge,
  Corroboration,
  Provenance,
  Weight,
} from "../contract.ts";
import { Kernel, rows, seenBy, sightValues } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { heldReceiptsOf, receiptSeen } from "./receipts.ts";
import { determinationOf } from "./rows.ts";
import { DETERMINATIONS, REGISTER } from "./tables.ts";

/** The capture's content authority as last recorded, among the receipts and determinations the context may see: of each
 *  document that holds it, the latest member's determination made after its latest receipt, else that receipt's; and
 *  among several documents' the last that was determined, else the last recorded, so that one more document of the
 *  bytes undoes no determination; `null` with no receipt. */
// canon:svqks2 — Content authority is determined or undetermined, with a dated basis
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function authorityOf(kernel: Kernel, ctx: CallContext, capture: Sha256Hex): ContentAuthority | null {
  const latest = new Map<Id<string>, { readonly seq: number; readonly authority: ContentAuthority }>();
  for (const { seq, receipt } of heldReceiptsOf(kernel, ctx, capture)) {
    latest.delete(receipt.document);
    latest.set(receipt.document, { seq, authority: receipt.authority });
  }
  if (latest.size === 0) return null;
  const { all, seen } = sightValues(ctx.sight);
  const made = rows(
    kernel,
    sql`SELECT * FROM ${DETERMINATIONS} WHERE capture = ${capture} AND (project IS NULL OR ${all} = 1 OR project IN (SELECT value FROM json_each(${seen}))) ORDER BY seq DESC`,
  ).filter(seenBy(kernel, ctx));
  const recorded = [...latest].map(([document, { seq, authority }]) => {
    const row = made.find((one) => one.document === document && Number(one.after_receipt) >= seq);
    return row === undefined ? authority : determinationOf(row).authority;
  });
  const inOrder = recorded.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  return inOrder.findLast((one) => one.status === "determined") ?? inOrder.at(-1) ?? null;
}

// The content a record holds and the issuer it carries: its latest registered capture, and that capture's authority
// as last recorded when determined; `null` for each that cannot be read.
function heldBy(
  kernel: Kernel,
  ctx: CallContext,
  record: Id<string>,
): { readonly content: Sha256Hex | null; readonly issuer: string | null } {
  const { all, seen } = sightValues(ctx.sight);
  const row = rows(
    kernel,
    sql`SELECT capture, document, restricted_to FROM ${REGISTER} WHERE document = ${record} AND (project IS NULL OR ${all} = 1 OR project IN (SELECT value FROM json_each(${seen}))) ORDER BY write_order DESC`,
  ).find(seenBy(kernel, ctx));
  if (row === undefined || typeof row.capture !== "string") return { content: null, issuer: null };
  const content = row.capture as Sha256Hex;
  const authority = authorityOf(kernel, ctx, content);
  return { content, issuer: authority?.status === "determined" ? authority.issuer : null };
}

/** What the weighed capture is itself, which corroborates nothing: its content, the documents its receipts belong to,
 *  and its issuer when determined. */
type Subject = {
  readonly content: Sha256Hex;
  readonly documents: ReadonlySet<string>;
  readonly issuer: string | null;
};

// Only confirmed edges are counted; each record at their other end is counted once, by its content and by its
// determined issuer, and a record for which either cannot be read is counted apart. A record that is the capture's
// own document or holds its content is not independent of it and is not counted, and its own issuer is no other
// authority.
// canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
// canon:djefh7 — A count of corroboration is over distinct content and distinct authorities
// canon:v4jmhb — No single confidence score, no ranking by density of connections, and a proposed connection is never presented as a connection
// canon:75741y — Severing an edge discharges support, never connection
function corroborationOf(
  kernel: Kernel,
  ctx: CallContext,
  subject: Subject,
  given: readonly CorroboratingEdge[],
): Corroboration {
  const edges = given.filter((one) => one.edge.status === "confirmed");
  const contents = new Set<string>();
  const issuers = new Set<string>();
  let unresolved = 0;
  for (const record of new Set(edges.map((one) => one.record))) {
    if (subject.documents.has(record)) continue;
    const held = heldBy(kernel, ctx, record);
    if (held.content === subject.content) continue;
    if (held.content !== null) contents.add(held.content);
    if (held.issuer !== null && held.issuer !== subject.issuer) issuers.add(held.issuer);
    if (held.content === null || held.issuer === null) unresolved++;
  }
  return Object.freeze({
    edges: Object.freeze(edges.map((one) => Object.freeze({ record: one.record, edge: one.edge }))),
    distinctContent: contents.size,
    distinctAuthorities: issuers.size,
    unresolved,
  });
}

// canon:2mfdr7 — Weight is source authority, chain integrity and corroboration, side by side and never combined
// canon:tx0bf8 — No dimension invents or composes a scale of its own
// canon:japjnn — A capture's route is a chain of hops, and its grade tracks directness
export function weightOf(
  provenance: Provenance,
  ctx: CallContext,
  capture: Sha256Hex,
  corroborating: readonly CorroboratingEdge[],
): Outcome<Weight, CaptureUnseen> {
  const kernel = Kernel.of(provenance);
  const receipts = heldReceiptsOf(kernel, ctx, capture);
  const sourceAuthority = authorityOf(kernel, ctx, capture);
  if (receipts.length === 0 || sourceAuthority === null) return refuse("capture_unseen");
  const chainIntegrity = receipts.map(receiptSeen(kernel, ctx)).map(
    (receipt): ChainIntegrity =>
      Object.freeze({
        document: receipt.document,
        route: receipt.route,
        fetched: receipt.fetched,
        signedInAs:
          receipt.fetch?.signedInAs ?? (receipt.source?.source === "own_browser" ? receipt.source.signedInAs : null),
        hops: receipt.hops,
        length: receipt.hops.length,
        stated: receipt.hops.filter((hop) => hop.binding === "stated").length,
      }),
  );
  return accept(
    Object.freeze({
      sourceAuthority,
      chainIntegrity: Object.freeze(chainIntegrity),
      corroboration: corroborationOf(
        kernel,
        ctx,
        {
          content: capture,
          documents: new Set(receipts.map(({ receipt }) => receipt.document)),
          issuer: sourceAuthority.status === "determined" ? sourceAuthority.issuer : null,
        },
        corroborating,
      ),
    }),
  );
}
