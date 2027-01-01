// Receipts: each arrival of a capture, with the chain the system builds, written in the caller's transaction beside the
// promotion of its document; and the reads of them, of what awaits a member, and of the queue the task inbox reads.

import { boundOf } from "@civicsmith/found-runtime-limits";
import {
  canonicalJson,
  type Id,
  type Instant,
  instantAt,
  type JsonValue,
  type Outcome,
  type Sha256Hex,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { append, joinTransaction, type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  ArrivalStated,
  AssistantCapture,
  AuthorityRaised,
  CapturerAsSource,
  CaptureUnhomed,
  ContainerRestricted,
  ContainerTooDeep,
  ContainerUnregistered,
  DocumentUnknown,
  EvidenceClass,
  Fetch,
  Observation,
  ObservationMalformed,
  ParentRestricted,
  ParentUnregistered,
  Provenance,
  RaisedPosition,
  Receipt,
} from "../contract.ts";
import { buildChain, capturerStatedAsSource, observationSound, type Parent } from "./chain.ts";
import { fetchSeenBy } from "./direction.ts";
import {
  type DocumentSight,
  documentProject,
  Kernel,
  limitedTo,
  must,
  numbered,
  pageSize,
  rows,
  runIn,
  seenBy,
  seenPage,
  shownAt,
  sightValues,
  startingAfter,
} from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { attestedIn, type HeldReceipt, isAddressCut, raisedOf, receiptsWhole, withholding } from "./rows.ts";
import { hopsBare, hopsWith, keepDigests, madeFromKept, sourceSeenBy, sourcesObserved } from "./sources.ts";
import { DETERMINATIONS, DIRECTIONS, GIVERS, RAISED, RECEIPT_COUNT, RECEIPTS, REGISTER, SYSTEM } from "./tables.ts";

/** The most containers an unpacked capture may lie inside: the platform's bound on how deep archives nest. */
export const ARCHIVE_DEPTH: number = boundOf("archive", "depth");

// The receipts of a capture at one of its homes that the caller may see, read in the transaction in the order given, or
// none where that document is no home of it: another home's receipts would tell of a document this one's readers may
// not see.
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
function receiptsAtHome(
  kernel: Kernel,
  own: Transaction,
  ctx: CallContext,
  capture: Sha256Hex,
  document: Id<string>,
): readonly HeldReceipt[] {
  if (!isHome(own, capture, document)) return [];
  const { all, seen } = sightValues(ctx.sight);
  const found = runIn(
    own,
    sql`SELECT * FROM ${RECEIPTS} WHERE capture = ${capture} AND document = ${document} AND (project IS NULL OR ${all} = 1 OR project IN (SELECT value FROM json_each(${seen}))) ORDER BY fetched DESC, depth, seq`,
  ).filter(seenBy(kernel, ctx));
  return receiptsWhole((statement) => runIn(own, statement), found);
}

const isHome = (own: Transaction, capture: Sha256Hex, document: Id<string>): boolean =>
  runIn(own, sql`SELECT 1 AS home FROM ${REGISTER} WHERE capture = ${capture} AND document = ${document}`).length > 0;

// Whether everyone who may see the document may see the container or the page too, whose facts the receipt of what was
// made from it states. Sight is read as it stands now, so one opened to the team limits nothing.
// canon:wtjztg — The evidence stays shared, with named exceptions
function within(document: DocumentSight, container: DocumentSight): boolean {
  const allowed = limitedTo(container);
  if (allowed === null) return true;
  const seers = limitedTo(document);
  return seers?.every((project) => allowed.includes(project)) ?? false;
}

// The document of the page whose fetch a container's receipt states, which the receipt of a file cut from it states
// too.
const pageOf = (parent: Parent): Id<string> | null =>
  parent !== null && "container" in parent ? parent.container.page : null;

// The number of the container's receipt a file's own is built from.
const containerOf = (parent: Parent): number | null =>
  parent !== null && "container" in parent ? parent.container.receipt : null;

// The number of the receipt whose giver a file's own repeats.
const giverOf = (parent: Parent): number | null =>
  parent !== null && "container" in parent ? parent.container.giverReceipt : null;

// Whether a part served with either of two fetches made for one member would be recorded alike.
const madeAlike = (one: Fetch, other: Fetch): boolean =>
  one.signedInAs === other.signedInAs && canonicalJson(one.directedBy) === canonicalJson(other.directedBy);

/** What an observation names that the capture was made from, checked, with its chain read from its receipts at the
 *  document named: of a container, a fetched receipt before one that was not, then the one inside the fewest
 *  containers, then the oldest; of a page, that of the arrival named. An original is only checked. */
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:xqn32w — An uploaded archive is opened as a fetched one is, and its files take the upload's received grade
// canon:japjnn — A capture's route is a chain of hops, and its grade tracks directness
function parentOf(
  kernel: Kernel,
  own: Transaction,
  ctx: CallContext,
  capture: Sha256Hex,
  seen: DocumentSight,
  observed: Observation,
): Outcome<
  Parent,
  ContainerUnregistered | ContainerRestricted | ParentUnregistered | ParentRestricted | ObservationMalformed
> {
  if (observed.route === "unpacked") {
    const document = observed.containerDocument;
    const [held] = receiptsAtHome(kernel, own, ctx, observed.container, document);
    const outer = documentProject(kernel, ctx, document);
    if (held === undefined || outer === null) return refuse("container_unregistered");
    if (!within(seen, outer)) return refuse("container_restricted");
    const { hops, fetched, source, addressCut } = held.receipt;
    const documents = [document, ...held.cutFrom];
    const { fetch, depth, page, seq: receipt, giverReceipt, sources } = held;
    return accept({
      container: { hops, fetched, fetch, source, depth, documents, page, addressCut, receipt, giverReceipt, sources },
    });
  }
  if (observed.route === "with_page") {
    const document = observed.pageDocument;
    const outer = documentProject(kernel, ctx, document);
    const { by, at } = observed.pageArrival;
    const arrivals = receiptsAtHome(kernel, own, ctx, observed.page, document).flatMap(({ fetch, receipt }) => {
      const { route } = receipt;
      if (fetch === null || (route !== "direct" && route !== "archive")) return [];
      return fetch.onBehalfOf === by && receipt.at === at ? [{ through: route, fetch }] : [];
    });
    if (outer === null || arrivals.length === 0) return refuse("parent_unregistered");
    if (!within(seen, outer)) return refuse("parent_restricted");
    const [served, ...others] = arrivals.filter(
      ({ through }) => (through === "archive") === (observed.archivedAt !== null),
    );
    if (served === undefined) return refuse("observation_malformed");
    return others.every((other) => madeAlike(served.fetch, other.fetch))
      ? accept({ page: served })
      : refuse("parent_unregistered");
  }
  if (observed.route === "redacted") {
    if (observed.original === capture) return refuse("observation_malformed");
    const held = receiptsAtHome(kernel, own, ctx, observed.original, observed.originalDocument);
    if (held.length === 0) return refuse("parent_unregistered");
  }
  return accept(null);
}

/** Answers held receipts as the caller may see them, each with how it was fetched and what it was made from. Made per
 *  call. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export function receiptSeen(
  kernel: Kernel,
  ctx: CallContext,
): (held: Pick<HeldReceipt, "fetch" | "receipt" | "sources" | "depth">) => Receipt {
  const seen = fetchSeenBy(kernel, ctx);
  const stated = sourceSeenBy(kernel, ctx);
  return ({ fetch, receipt, sources, depth }) => {
    const madeFrom = Object.freeze(sources.map((source) => stated(source, receipt)));
    const digests = madeFrom.map((one) => (one.said === "digest" ? one.sha256 : null));
    const hops = Object.freeze(hopsWith(receipt.hops, depth, digests).map((hop) => Object.freeze(hop)));
    return Object.freeze({ ...receipt, hops, madeFrom, fetch: fetch === null ? null : seen(fetch) });
  };
}

/** The instant given, or the next millisecond at which the document has no receipt: a cut and a page's part name a receipt
 *  by its document and its instant, and the clock may stand still between two. */
function instantAlone(own: Transaction, document: Id<string>, now: Instant): Instant {
  const isTaken = (at: Instant): boolean =>
    runIn(
      own,
      sql`SELECT 1 AS taken FROM ${RECEIPTS} WHERE capture IN (SELECT capture FROM ${REGISTER} WHERE document = ${document}) AND document = ${document} AND at = ${at} LIMIT 1`,
    ).length > 0;
  let at = now;
  while (isTaken(at)) at = instantAt(Date.parse(at) + 1, "millisecond");
  return at;
}

// canon:p832q6 — No transaction spans two scopes
// canon:y0cd3w — An undetermined authority raises a task
// canon:q9dbj2 — A capture whose authority is undetermined creates a task automatically, at the moment of capture, through a queue
// canon:dxxr73 — The system builds the chain of hops and never accepts one from a caller
// canon:52ezj9 — Material also enters the record by received routes, which earn no fetched grade
// canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
// canon:9hp1m2 — The assistant never touches the provenance chain and never performs a capture
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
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
  | ParentUnregistered
  | ParentRestricted
> {
  const kernel = Kernel.of(provenance);
  const own = joinTransaction(tx, kernel.store);
  if (ctx.class === "assistant") return refuse("assistant_capture");
  if (!observationSound(observed, ctx)) return refuse("observation_malformed");
  if (capturerStatedAsSource(observed, ctx.caller)) return refuse("capturer_as_source");
  const seen = documentProject(kernel, ctx, document);
  if (seen === null) return refuse("document_unknown");
  if (!isHome(own, capture, document)) return refuse("capture_unhomed");
  const parent = parentOf(kernel, own, ctx, capture, seen, observed);
  if (!parent.ok) return parent;
  const at = instantAlone(own, document, kernel.now());
  const built = buildChain(capture, observed, at, ctx.caller, SYSTEM, parent.value);
  if (built.depth > ARCHIVE_DEPTH) return refuse("container_too_deep");
  const seq = numbered(
    own,
    RECEIPT_COUNT,
    sql`SELECT max((SELECT coalesce(max(seq), 0) FROM ${RECEIPTS}),
      (SELECT coalesce(max(after_receipt), 0) FROM ${DETERMINATIONS})) AS last`,
  );
  const container = parent.value !== null && "container" in parent.value ? parent.value.container : null;
  const sources = sourcesObserved(observed, container?.sources ?? []);
  const hops = hopsBare(built.hops, built.depth, sources);
  const { cutFrom, depth } = built;
  const receipt: HeldReceipt["receipt"] = Object.freeze({
    capture,
    document,
    route: observed.route,
    fetched: built.fetched,
    source: built.source,
    hops: Object.freeze([...hops]),
    at,
    by: ctx.caller,
    class: ctx.class,
    evidence,
    authority: built.authority,
    addressCut: isAddressCut(built),
  });
  const { kept, withheld } = withholding({ ...built, hops });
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
      depth,
      cut_from: cutFrom.length === 0 ? null : canonicalJson(cutFrom),
      page_document: observed.route === "with_page" ? observed.pageDocument : pageOf(parent.value),
      container_receipt: containerOf(parent.value),
      giver_receipt: giverOf(parent.value),
      made_from: madeFromKept(sources),
    }),
    "a receipt's row",
  );
  keepDigests(own, seq, sources);
  if (withheld.giver !== null) must(append(own, GIVERS, { seq, document, ...withheld.giver }), "a giver's row");
  if (withheld.direction !== null) {
    const { direction } = withheld;
    const varied = "varied" in direction ? canonicalJson(direction.varied) : null;
    const { kind, act } = direction;
    must(append(own, DIRECTIONS, { seq, document, kind, act, varied }), "a directing act's row");
  }
  if (receipt.authority.status === "undetermined") {
    must(append(own, RAISED, { position: seq, capture, document, project: seen.project, at }), "a raised row");
  }
  return accept(receiptSeen(kernel, ctx)({ fetch: built.fetch, receipt, sources, depth }));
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

// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:y8kt8x — A record a member makes or obtains in person is original evidence, with a chain of custody
export function arrivalStated(provenance: Provenance, document: Id<string>, at: Instant): ArrivalStated | null {
  const kernel = Kernel.of(provenance);
  const query = (statement: Statement) => rows(kernel, statement);
  const found = query(
    sql`SELECT * FROM ${RECEIPTS} WHERE capture IN (SELECT capture FROM ${REGISTER} WHERE document = ${document}) AND document = ${document} AND at <= ${at} ORDER BY seq DESC LIMIT 1`,
  );
  const receipt = receiptsWhole(query, found)[0]?.receipt;
  if (receipt === undefined) return null;
  const { source, hops, route } = receipt;
  const origin = hops.at(-1);
  const locator = origin?.asserts.locator;
  const custody = locator?.locator === "in_hand" ? locator.custody : "";
  const made = route === "in_person" && origin !== undefined ? attestedIn(origin) : null;
  const isHere = source?.source !== "not_carried" && custody !== null && (made !== null || route !== "in_person");
  return { source, custody: custody || null, made, isHere };
}

// A page of receipts read by number, as the caller may see them, with the position to read the next page after: that of
// the last one answered, or the one given where none is. It names no number, and stays where it was when only receipts
// the caller may not see came after it. A copy put back whose scope has recorded nothing since answers none yet, as the
// record's own feed does.
// canon:m3nb22 — A count is a disclosure
function page(
  kernel: Kernel,
  ctx: CallContext,
  after: number,
  read: { readonly found: readonly Row[]; readonly last: number },
): {
  readonly receipts: readonly Receipt[];
  readonly next: number;
} {
  const next = shownAt(kernel, read.last);
  if (read.found.length === 0 || next === null) return { receipts: [], next: after };
  const held = receiptsWhole((statement) => rows(kernel, statement), read.found);
  return { receipts: held.map(receiptSeen(kernel, ctx)), next };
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
  const from = startingAfter(kernel, after);
  const { all, seen } = sightValues(ctx.sight);
  return page(
    kernel,
    ctx,
    after,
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
  const from = startingAfter(kernel, after);
  const { all, seen } = sightValues(ctx.sight);
  return page(
    kernel,
    ctx,
    after,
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
  const from = startingAfter(kernel, after);
  const raised = rows(
    kernel,
    sql`SELECT * FROM ${RAISED} WHERE position > ${from} ORDER BY position LIMIT ${pageSize(limit)}`,
  ).flatMap((row) => {
    const position = shownAt(kernel, Number(row.position));
    return position === null ? [] : [raisedOf(row, position as RaisedPosition)];
  });
  return { raised, next: raised.at(-1)?.position ?? after };
}
