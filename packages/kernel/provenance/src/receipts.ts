// Receipts: each arrival of a capture, with the chain the system builds, written in the caller's transaction beside the
// promotion of its document; and the reads of them, of what awaits a member, and of the queue the task inbox reads.

import { boundOf } from "@civicsmith/found-runtime-limits";
import { canonicalJson, type Id, type JsonValue, type Outcome, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { append, joinTransaction, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  AssistantCapture,
  AuthorityRaised,
  CapturerAsSource,
  CaptureUnhomed,
  ContainerRestricted,
  ContainerTooDeep,
  ContainerUnregistered,
  DocumentUnknown,
  EvidenceClass,
  Observation,
  ObservationMalformed,
  Provenance,
  RaisedPosition,
  Receipt,
} from "../contract.ts";
import { buildChain, type ContainerChain, capturerStatedAsSource, observationSound } from "./chain.ts";
import { fetchSeenBy } from "./direction.ts";
import {
  type DocumentSight,
  documentProject,
  Kernel,
  must,
  pageSize,
  rows,
  runIn,
  seenBy,
  seenPage,
  sightValues,
  wholeAtLeast,
} from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { type HeldReceipt, raisedOf, receiptsWhole, withholding } from "./rows.ts";
import { DETERMINATIONS, DIRECTIONS, GIVERS, RAISED, RECEIPT_COUNT, RECEIPTS, REGISTER, SYSTEM } from "./tables.ts";

/** The most containers an unpacked capture may lie inside: the platform's bound on how deep archives nest. */
export const ARCHIVE_DEPTH: number = boundOf("archive", "depth");

// The chain of the container an unpacked capture was cut from, read in the transaction from the container's receipts
// the caller may see: a fetched receipt before one that was not, then the one inside the fewest containers, then the
// oldest; `null` when the caller may see none, so the depth and the route are never read from nothing.
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:xqn32w — An uploaded archive is opened as a fetched one is, and its files take the upload's received grade
// canon:japjnn — A capture's route is a chain of hops, and its grade tracks directness
function containerChain(
  kernel: Kernel,
  own: Transaction,
  ctx: CallContext,
  container: Sha256Hex,
): ContainerChain | null {
  const { all, seen } = sightValues(ctx.sight);
  const row = runIn(
    own,
    sql`SELECT * FROM ${RECEIPTS} WHERE capture = ${container} AND (project IS NULL OR ${all} = 1 OR project IN (SELECT value FROM json_each(${seen}))) ORDER BY fetched DESC, depth, seq`,
  ).find(seenBy(kernel, ctx));
  if (row === undefined) return null;
  const [held] = receiptsWhole((statement) => runIn(own, statement), [row]);
  if (held === undefined) return null;
  const { hops, fetched, source } = held.receipt;
  return { hops, fetched, fetch: held.fetch, source, depth: held.depth };
}

// The projects whose members alone may see a document of that sight, or `null` when the whole team may.
function limitedTo({ project, restrictedTo }: DocumentSight): readonly string[] | null {
  if (project !== null) return [project];
  return restrictedTo === null ? null : (JSON.parse(restrictedTo) as string[]);
}

// Whether everyone who may see the document may see the container too, whose giver, custody notes and hops the receipt
// of a file cut from it states. Sight is read as it stands now, so a container opened to the team limits nothing.
// canon:wtjztg — The evidence stays shared, with named exceptions
function withinContainer(document: DocumentSight, container: DocumentSight): boolean {
  const allowed = limitedTo(container);
  if (allowed === null) return true;
  const seers = limitedTo(document);
  return seers?.every((project) => allowed.includes(project)) ?? false;
}

/** Answers held receipts as the caller may see them, each with how it was fetched. Made per call. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
function receiptSeen(kernel: Kernel, ctx: CallContext): (held: Pick<HeldReceipt, "fetch" | "receipt">) => Receipt {
  const seen = fetchSeenBy(kernel, ctx);
  return ({ fetch, receipt }) => Object.freeze({ ...receipt, fetch: fetch === null ? null : seen(fetch) });
}

// canon:p832q6 — No transaction spans two scopes
// canon:y0cd3w — An undetermined authority raises a task
// canon:q9dbj2 — A capture whose authority is undetermined creates a task automatically, at the moment of capture, through a queue
// canon:dxxr73 — The system builds the chain of hops and never accepts one from a caller
// canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
// canon:jar177 — The register is keyed by the bytes, and a capture has one home
// canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
export function recordReceipt(
  provenance: Provenance,
  tx: Transaction,
  ctx: CallContext,
  capture: Sha256Hex,
  document: Id<string>,
  evidence: EvidenceClass,
  observed: Observation,
): Outcome<
  Receipt,
  | AssistantCapture
  | ObservationMalformed
  | CapturerAsSource
  | DocumentUnknown
  | CaptureUnhomed
  | ContainerUnregistered
  | ContainerRestricted
  | ContainerTooDeep
> {
  const kernel = Kernel.of(provenance);
  const own = joinTransaction(tx, kernel.store);
  if (ctx.class === "assistant") return refuse("assistant_capture");
  if (!observationSound(observed, ctx)) return refuse("observation_malformed");
  if (capturerStatedAsSource(observed, ctx.caller)) return refuse("capturer_as_source");
  const seen = documentProject(kernel, ctx, document);
  if (seen === null) return refuse("document_unknown");
  const [home] = runIn(own, sql`SELECT document FROM ${REGISTER} WHERE capture = ${capture}`);
  if (home === undefined || home.document !== document) return refuse("capture_unhomed");
  let container: ContainerChain | null = null;
  if (observed.route === "unpacked") {
    const [registered] = runIn(own, sql`SELECT document FROM ${REGISTER} WHERE capture = ${observed.container}`);
    if (typeof registered?.document !== "string") return refuse("container_unregistered");
    container = containerChain(kernel, own, ctx, observed.container);
    const outer = documentProject(kernel, ctx, registered.document as Id<string>);
    if (container === null || outer === null) return refuse("container_unregistered");
    if (!withinContainer(seen, outer)) return refuse("container_restricted");
  }
  const at = kernel.now();
  const built = buildChain(capture, observed, at, ctx.caller, SYSTEM, container);
  if (built.depth > ARCHIVE_DEPTH) return refuse("container_too_deep");
  const [last] = runIn(
    own,
    sql`INSERT INTO ${RECEIPT_COUNT} (only, last) VALUES (1, 1) ON CONFLICT (only) DO UPDATE SET last = last + 1 RETURNING last`,
  );
  const seq = Number(last?.last);
  const receipt: HeldReceipt["receipt"] = Object.freeze({
    capture,
    document,
    route: observed.route,
    fetched: built.fetched,
    source: built.source,
    hops: Object.freeze([...built.hops]),
    at,
    by: ctx.caller,
    class: ctx.class,
    evidence,
    authority: built.authority,
  });
  const { kept, withheld } = withholding(built);
  must(
    append(own, RECEIPTS, {
      seq,
      capture,
      document,
      project: seen.project,
      restricted_to: seen.restrictedTo,
      route: receipt.route,
      fetched: receipt.fetched ? 1 : 0,
      fetch: kept.fetch === null ? null : canonicalJson(kept.fetch),
      source: kept.source === null ? null : canonicalJson(kept.source),
      hops: canonicalJson(kept.hops),
      at,
      by_actor: receipt.by,
      class: receipt.class,
      evidence,
      authority: canonicalJson(receipt.authority as unknown as JsonValue),
      authority_status: receipt.authority.status,
      address: built.address,
      depth: built.depth,
    }),
    "a receipt's row",
  );
  if (withheld.giver !== null) must(append(own, GIVERS, { seq, document, ...withheld.giver }), "a giver's row");
  if (withheld.direction !== null) {
    const { kind, act } = withheld.direction;
    must(append(own, DIRECTIONS, { seq, document, kind, act }), "a directing act's row");
  }
  if (receipt.authority.status === "undetermined") {
    must(append(own, RAISED, { position: seq, capture, document, project: seen.project, at }), "a raised row");
  }
  return accept(receiptSeen(kernel, ctx)({ fetch: built.fetch, receipt }));
}

/** Every receipt of the capture the context may see, oldest first, with what its row holds beside it. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function heldReceiptsOf(kernel: Kernel, ctx: CallContext, capture: Sha256Hex): readonly HeldReceipt[] {
  const { all, seen } = sightValues(ctx.sight);
  const found = rows(
    kernel,
    sql`SELECT * FROM ${RECEIPTS} WHERE capture = ${capture} AND (project IS NULL OR ${all} = 1 OR project IN (SELECT value FROM json_each(${seen}))) ORDER BY seq`,
  ).filter(seenBy(kernel, ctx));
  return receiptsWhole((statement) => rows(kernel, statement), found);
}

// canon:pspvfz — Provenance
export function receiptsOf(provenance: Provenance, ctx: CallContext, capture: Sha256Hex): readonly Receipt[] {
  const kernel = Kernel.of(provenance);
  return heldReceiptsOf(kernel, ctx, capture).map(receiptSeen(kernel, ctx));
}

// A page of receipts read by number, as the caller may see them, and the number to read the next page after: the last
// read, seen or not, or where it started.
function page(
  kernel: Kernel,
  ctx: CallContext,
  read: { readonly found: readonly Row[]; readonly last: number },
): {
  readonly receipts: readonly Receipt[];
  readonly next: number;
} {
  const held = receiptsWhole((statement) => rows(kernel, statement), read.found);
  return { receipts: held.map(receiptSeen(kernel, ctx)), next: read.last };
}

const seqOf = (row: Row): number => Number(row.seq);

// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function receiptsAt(
  provenance: Provenance,
  ctx: CallContext,
  address: string,
  after: number,
  limit: number,
): { readonly receipts: readonly Receipt[]; readonly next: number } {
  const kernel = Kernel.of(provenance);
  const from = wholeAtLeast(after, 0);
  const { all, seen } = sightValues(ctx.sight);
  return page(
    kernel,
    ctx,
    seenPage(
      kernel,
      ctx,
      limit,
      from,
      (after, size) =>
        sql`SELECT * FROM ${RECEIPTS} WHERE address = ${address} AND seq > ${after} AND (project IS NULL OR ${all} = 1 OR project IN (SELECT value FROM json_each(${seen}))) ORDER BY seq LIMIT ${size}`,
      seqOf,
    ),
  );
}

// A receipt awaits a member while its authority was recorded undetermined at capture and no member has determined its
// document's authority of that capture since.
// canon:z9awmb — Authority is assigned at capture where it can be; otherwise marked for a person to determine
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function awaitingDetermination(
  provenance: Provenance,
  ctx: CallContext,
  after: number,
  limit: number,
): { readonly receipts: readonly Receipt[]; readonly next: number } {
  const kernel = Kernel.of(provenance);
  const from = wholeAtLeast(after, 0);
  const { all, seen } = sightValues(ctx.sight);
  return page(
    kernel,
    ctx,
    seenPage(
      kernel,
      ctx,
      limit,
      from,
      (after, size) =>
        sql`SELECT * FROM ${RECEIPTS} AS r WHERE r.authority_status = 'undetermined' AND r.seq > ${after} AND (r.project IS NULL OR ${all} = 1 OR r.project IN (SELECT value FROM json_each(${seen}))) AND NOT EXISTS (SELECT 1 FROM ${DETERMINATIONS} AS d WHERE d.capture = r.capture AND d.document = r.document AND d.after_receipt >= r.seq) ORDER BY r.seq LIMIT ${size}`,
      seqOf,
    ),
  );
}

// canon:y0cd3w — An undetermined authority raises a task
export function undeterminedRaised(
  provenance: Provenance,
  after: RaisedPosition | null,
  limit: number,
): { readonly raised: readonly AuthorityRaised[]; readonly next: RaisedPosition | null } {
  const kernel = Kernel.of(provenance);
  const from = wholeAtLeast(after, 0);
  const raised = rows(
    kernel,
    sql`SELECT * FROM ${RAISED} WHERE position > ${from} ORDER BY position LIMIT ${pageSize(limit)}`,
  ).map(raisedOf);
  return { raised, next: raised.at(-1)?.position ?? after };
}
