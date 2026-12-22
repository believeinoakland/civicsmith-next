// What members do with a held document: weigh it, set it aside, vouch for it, retire it, say where it is from, match it
// with a posted copy, account for its capture, and open to the team what was limited.
import { captureAccountStatement, NS_RATIFY, verifySshsig } from "@civicsmith/found-signatures";
import { armAttestations } from "@civicsmith/intake-fetch";
import { keyStanding, type SigningKey } from "@civicsmith/kernel-credentials";
import type { Id, Instant, JsonValue, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ItemOutcome } from "@civicsmith/kernel-ops";
import type { CorroboratingEdge } from "@civicsmith/kernel-provenance";
import { cascade, changeState, dependentsOf, type ReleaseJudge, releaseRestriction } from "@civicsmith/kernel-record";
import { type Actor, joinTransaction, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  AlreadyHeld,
  AsideAct,
  AsideAlready,
  CaptureAccount,
  Captured,
  CapturePage,
  Capturing,
  ContentHash,
  DocumentNotInUse,
  DocumentUnknown,
  FilesUnavailable,
  HeldDocument,
  InformationId,
  InformationState,
  LimitedDocument,
  NotAside,
  NotCollected,
  NotInABatch,
  NotInHand,
  NotLimited,
  NotPosted,
  NotTheReceiver,
  NotVerified,
  OpeningTells,
  PartUnknown,
  PositionMalformed,
  PurposeUnknown,
  ReleaseCaution,
  ReleaseCode,
  ReleaseGiven,
  ReviewSeen,
  SignatureRefused,
  SourceStatus,
  Weighing,
  WeighingHeld,
} from "../contract.ts";
import { viewOf, writeEdges } from "./bundle.ts";
import { fileArrival, weigh } from "./filing.ts";
import { attested, isCoAttested } from "./grade.ts";
import { asideOf, heldOf, noteWith, notInABatch, weighingOf } from "./held.ts";
import { accept, must, refuse } from "./outcome.ts";
import { filedOutcome } from "./outcomes.ts";
import { lacks, type PartServedAs } from "./parts.ts";
import { documentRow, limitedTo, mustBePresent, seenId, seenRow, sees, seesQuestion, useOf } from "./sight.ts";
import { add, CaptureState, digestOver, idOf, nextTurn, runIn } from "./state.ts";
import {
  ACCOUNT,
  ARRIVAL,
  ASIDE,
  ASKED_FOR,
  CANDIDATE,
  DOCUMENT,
  ENTRY,
  JUDGED,
  LINK_SAID,
  MATCHED,
  ORIGIN,
  PART,
  REDACTION,
  WEIGHING,
} from "./tables.ts";
import { judgeTaken } from "./take.ts";
import { jsonOrNull, oneSentence, pageOf, textOrNull } from "./values.ts";

type Items = { readonly items?: readonly Id<string>[] };

/** The state a document the call sees stands in. */
export const stateOf = (state: CaptureState, ctx: CallContext, document: string): InformationState =>
  String(viewOf(state, ctx, document)?.state) as InformationState;

// ---- weighing ----

// canon:yyjr09 — Classify material as fact, analysis or judgment
export function weighDocument(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  weighing: Weighing,
  reason: string,
): { readonly document: InformationId; readonly weighing: WeighingHeld } {
  state.write(ctx.caller, (tx) => weigh(tx, document, { ...weighing, by: ctx.caller }, state.instant(), reason));
  return { document: idOf<"INFO">(document), weighing: weighingOf(state, document) };
}

// ---- setting aside ----

/** Which of the documents given a check refuses, the first check that refuses any naming them all. */
function refusedOf<C extends string>(
  documents: readonly string[],
  checks: readonly (readonly [C, (document: string) => boolean])[],
): { readonly code: C; readonly items: readonly Id<string>[] } | null {
  for (const [code, holds] of checks) {
    const items = documents.filter((document) => !holds(document));
    if (items.length > 0) return { code, items: items.map((item) => idOf(item)) };
  }
  return null;
}

// canon:y9eaj0 — Set aside
// canon:bav9kq — Material held for a stated reason stays held with the reason, never silently parked and never deleted
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
function asideAct(
  state: CaptureState,
  ctx: CallContext,
  documents: readonly string[],
  act: AsideAct["act"],
  reason: string,
): readonly InformationId[] {
  const each = [...new Set(documents)];
  state.write(ctx.caller, (tx) => {
    for (const document of each)
      add(tx, ASIDE, {
        document,
        turn: nextTurn(tx, ASIDE, document),
        act,
        by_member: ctx.caller,
        at: state.instant(),
        reason,
      });
  });
  return each.map((document) => idOf<"INFO">(document));
}

export function setAside(
  state: CaptureState,
  ctx: CallContext,
  documents: readonly string[],
  reason: string,
): Outcome<{ readonly documents: readonly InformationId[] }, DocumentUnknown | NotCollected | AsideAlready, Items> {
  const refused = refusedOf(documents, [
    ["document_unknown", (document) => sees(state, ctx, document)],
    ["not_collected", (document) => stateOf(state, ctx, document) === "collected"],
    ["aside_already", (document) => asideOf(state, document) === null],
  ] as const);
  if (refused !== null) return refuse(refused.code, { items: refused.items });
  return accept({ documents: asideAct(state, ctx, documents, "set_aside", reason) });
}

export function restore(
  state: CaptureState,
  ctx: CallContext,
  documents: readonly string[],
  reason: string,
): Outcome<{ readonly documents: readonly InformationId[] }, DocumentUnknown | NotAside, Items> {
  const refused = refusedOf(documents, [
    ["document_unknown", (document) => sees(state, ctx, document)],
    ["not_aside", (document) => asideOf(state, document) !== null],
  ] as const);
  if (refused !== null) return refuse(refused.code, { items: refused.items });
  return accept({ documents: asideAct(state, ctx, documents, "restored", reason) });
}

// canon:46dfe4 — A capture for one member's question set aside by another is never silent
export function asideActsOf(
  capturing: Capturing,
  ctx: CallContext,
  question: Id<string>,
  after: string | null,
  limit: number,
): Outcome<CapturePage<AsideAct>, PurposeUnknown | PositionMalformed> {
  const state = CaptureState.of(capturing);
  if (!seesQuestion(state, ctx, question)) return refuse("purpose_unknown");
  const place = (row: Row): string => `${String(row.document)} ${String(row.turn)}`;
  const rows = state.rows(
    sql`SELECT * FROM ${ASIDE} WHERE document IN (SELECT document FROM ${ASKED_FOR} WHERE question = ${question}) ORDER BY write_order`,
  );
  const start = after === null ? 0 : rows.findIndex((row) => place(row) === after) + 1;
  if (after !== null && start === 0) return refuse("position_malformed");
  return accept(
    pageOf(
      rows.slice(start),
      limit,
      (row): AsideAct | null => {
        const document = seenId(state, ctx, row.document);
        return document === null
          ? null
          : {
              document,
              act: String(row.act) as AsideAct["act"],
              by: String(row.by_member) as Actor,
              at: String(row.at) as Instant,
              reason: String(row.reason),
            };
      },
      place,
    ),
  );
}

// ---- releasing ----

type Review = {
  readonly held: HeldDocument;
  readonly refusals: readonly ReleaseCode[];
  readonly cautions: readonly ReleaseCaution[];
  readonly notInABatch: readonly NotInABatch[];
  readonly attestations: readonly { readonly kind: "timestamp" | "archive_save"; readonly held: boolean }[];
  readonly matched: readonly InformationId[];
  readonly seen: ReviewSeen;
};

/** The copies a member matched a document with, of those the call may see. */
const matchedWith = (state: CaptureState, ctx: CallContext, document: string): readonly InformationId[] =>
  state
    .rows(sql`SELECT posted FROM ${MATCHED} WHERE document = ${document} ORDER BY write_order`)
    .flatMap((row) => seenId(state, ctx, row.posted) ?? []);

/** Why a document the call sees may not be released, by itself or with others. */
// canon:dv0gxq — Release requires Grade B or better on every attesting document
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
function releaseRefused(
  state: CaptureState,
  ctx: CallContext,
  held: HeldDocument,
  withOthers: boolean,
): readonly ReleaseCode[] {
  const found: ReleaseCode[] = [];
  if (held.state !== "collected") found.push("not_collected");
  if (held.setAside !== null) found.push("aside_already");
  if (useOf(state, ctx, held.document)?.inUse !== true) found.push("document_not_in_use");
  if (held.grade.letter === "C") found.push("grade_too_low");
  if (withOthers && notInABatch(state, ctx, held.document).length > 0) found.push("never_in_a_batch");
  return found;
}

/** What a reviewer needs beside the source itself. The value to give back changes with anything of it that does. */
// canon:e74h97 — Releasing crucial or contested material requires the reviewer to verify its co-attestations first
// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
export function review(state: CaptureState, ctx: CallContext, document: string): Outcome<Review, DocumentUnknown> {
  const row = seenRow(state, ctx, document);
  if (row === null) return refuse("document_unknown");
  const held = heldOf(state, ctx, row);
  const attests = attested(state, ctx, row.capture);
  const matched = matchedWith(state, ctx, document);
  const every = [...(attests?.attempts ?? []), ...(attests?.carried.flatMap(({ attempts }) => attempts) ?? [])];
  const attestations = every.map(({ kind, outcome }) => ({ kind, held: outcome === "held" }));
  const cautions: ReleaseCaution[] = [];
  if (!isCoAttested(attests) && matched.length === 0) cautions.push("neither_co_attested_nor_corroborated");
  if (held.weighing.by === null) cautions.push("never_weighed");
  if (held.page !== null && lacks(held.page)) cautions.push("page_incomplete");
  if (held.page?.shell === true) cautions.push("shell");
  const shown = { held, cautions, notInABatch: notInABatch(state, ctx, document), attestations, matched };
  const { repeatedBy: _, ...told } = held;
  const seen = digestOver({ ...shown, held: told } as unknown as JsonValue) as string as ReviewSeen;
  return accept({ ...shown, refusals: releaseRefused(state, ctx, held, false), seen });
}

// canon:1kvxym — Release asserts only that a document appears to be what it claims to be
// canon:p8n46s — Verifying a captured item is a named member's act
// canon:jxh2ye — Documents alike in trustworthiness may be released as a batch, each with its own release
export function releaseEach(
  state: CaptureState,
  ctx: CallContext,
  documents: readonly { readonly document: string; readonly seen: ReviewSeen | null }[],
  reason: string,
  alike: string | null,
): readonly ItemOutcome<ReleaseGiven, ReleaseCode>[] {
  const withOthers = documents.length > 1;
  return documents.map(({ document, seen }) => {
    const item = idOf(document);
    const reviewed = review(state, ctx, document);
    if (!reviewed.ok) return { item, outcome: reviewed };
    const [refusal] = releaseRefused(state, ctx, reviewed.value.held, withOthers);
    if (refusal !== undefined) {
      const heldFor = reviewed.value.held.heldFrom;
      return {
        item,
        outcome: refuse(refusal, refusal === "document_not_in_use" && heldFor !== null ? { heldFor } : {}),
      };
    }
    if (reviewed.value.notInABatch.length > 0 && seen !== reviewed.value.seen)
      return { item, outcome: refuse("attestations_unverified") };
    const at = state.instant();
    state.write(ctx.caller, (tx) => {
      moveTo(state, tx, ctx, document, "verified", reason);
      const batch = withOthers ? alike : null;
      add(tx, JUDGED, { document, act: "released", by_member: ctx.caller, at, reason, batch });
    });
    return {
      item,
      outcome: accept({ document: idOf<"INFO">(document), by: ctx.caller, at, batch: withOthers ? alike : null }),
    };
  });
}

function moveTo(
  state: CaptureState,
  tx: Transaction,
  ctx: CallContext,
  document: string,
  to: "verified",
  reason: string,
): void {
  const view = viewOf(state, ctx, document);
  if (view === null) throw new TypeError("capture: a document to release has no bundle the call may read");
  const change = { bundle: view.id, base: view.version, to: to as never, reason: oneSentence(reason) };
  must(changeState(state.given.record, tx, ctx, change), "a document's release");
}

/** Retires a document. A link a page's source made is no citation, so it does not hold the document: it is severed,
 *  and stays in the page's own list. */
// canon:gse9ge — Retirement is refused while a live edge cites the item
// canon:vw1p27 — A link the source made is kept apart from a citation a member makes
export function retire(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  reason: string,
): Outcome<
  { readonly document: InformationId; readonly state: InformationState },
  NotVerified | "retirement_cited",
  Items
> {
  type Retired = { readonly document: InformationId; readonly state: InformationState };
  return state.commit(ctx.caller, (tx): Outcome<Retired, NotVerified | "retirement_cited", Items> => {
    severLinksTo(state, tx, ctx, document);
    const view = viewOf(state, ctx, document);
    if (view === null || String(view.state) !== "verified") return refuse("not_verified");
    const change = {
      bundle: view.id,
      base: view.version,
      to: "retired" as never,
      reason: oneSentence(reason),
    };
    const moved = changeState(state.given.record, tx, ctx, change);
    if (!moved.ok) {
      if (moved.code !== "retirement_cited") throw new TypeError(`capture: a retirement was refused (${moved.code})`);
      return refuse("retirement_cited", { items: moved.citedBy ?? [] });
    }
    add(tx, JUDGED, { document, act: "retired", by_member: ctx.caller, at: state.instant(), reason, batch: null });
    return accept({ document: idOf<"INFO">(document), state: "retired" as const });
  });
}

function severLinksTo(state: CaptureState, tx: Transaction, ctx: CallContext, document: string): void {
  const { record, linksTo } = state.given;
  const dependents = dependentsOf(record, ctx, document as Id<string>);
  if (!dependents.ok) return;
  const links = dependents.value.filter(({ edge }) => edge.kind === linksTo && edge.status !== "severed");
  for (const from of new Set(links.map((link) => link.from))) {
    const view = viewOf(state, ctx, from);
    if (view === null) continue;
    const edges = view.edges.map((edge) =>
      edge.kind === linksTo && edge.target === document ? { ...edge, status: "severed" as const } : edge,
    );
    writeEdges(state, tx, ctx, view, edges, { writer: "mechanical", operation: state.registered.linked });
  }
}

// ---- where a document is from ----

// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
export function declareOrigin(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  system: string,
  reason: string,
): { readonly document: InformationId; readonly system: string } {
  state.write(ctx.caller, (tx) => {
    const turn = nextTurn(tx, ORIGIN, document);
    add(tx, ORIGIN, { document, turn, system, by_member: ctx.caller, at: state.instant(), reason });
  });
  return { document: idOf<"INFO">(document), system };
}

// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
export function originReader(capturing: Capturing) {
  const state = CaptureState.of(capturing);
  return (ctx: CallContext, document: Id<string>): { readonly origin: string } | { readonly origin: null } => {
    if (!sees(state, ctx, document)) return { origin: null };
    const said = state.row(sql`SELECT system FROM ${ORIGIN} WHERE document = ${document} ORDER BY turn DESC LIMIT 1`);
    if (said !== null) return { origin: String(said.system) };
    const systems = new Set(
      state
        .rows(sql`SELECT DISTINCT address FROM ${ARRIVAL} WHERE document = ${document} AND address IS NOT NULL`)
        .map((row) => state.given.systemOf(String(row.address))),
    );
    // Addresses that name two systems, or one that names none beside one that does, name none by themselves.
    const [only] = systems;
    return systems.size === 1 && typeof only === "string" ? { origin: only } : { origin: null };
  };
}

const IN_HAND: readonly string[] = ["given", "pulled", "in_person", "own_browser"];

// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
// canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
export function corroborate(
  state: CaptureState,
  ctx: CallContext,
  held: string,
  posted: string,
  reason: string,
): Outcome<{ readonly held: InformationId; readonly posted: InformationId }, DocumentUnknown | NotInHand | NotPosted> {
  if (!sees(state, ctx, held) || !sees(state, ctx, posted)) return refuse("document_unknown");
  const came = (document: string): readonly string[] =>
    state.rows(sql`SELECT DISTINCT came FROM ${ARRIVAL} WHERE document = ${document}`).map((row) => String(row.came));
  if (!came(held).some((one) => IN_HAND.includes(one))) return refuse("not_in_hand");
  if (held === posted || !came(posted).includes("fetched") || limitedTo(state, posted) !== null)
    return refuse("not_posted");
  const answer = { held: idOf<"INFO">(held), posted: idOf<"INFO">(posted) };
  if (state.row(sql`SELECT at FROM ${MATCHED} WHERE document = ${held} AND posted = ${posted}`) !== null)
    return accept(answer);
  state.write(ctx.caller, (tx) => {
    const view = viewOf(state, ctx, held);
    if (view === null) throw new TypeError("capture: a document the call sees has no bundle it may read");
    const { corroborates } = state.registered;
    const edge = { kind: corroborates, target: answer.posted, status: "confirmed", note: "" } as const;
    writeEdges(state, tx, ctx, view, [...view.edges, edge], { writer: "authored" });
    add(tx, MATCHED, { document: held, posted, by_member: ctx.caller, at: state.instant(), reason });
  });
  return accept(answer);
}

// canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
export function corroborationOf(
  capturing: Capturing,
  ctx: CallContext,
  document: Id<string>,
): Outcome<readonly CorroboratingEdge[], DocumentUnknown> {
  const state = CaptureState.of(capturing);
  const view = sees(state, ctx, document) ? viewOf(state, ctx, document) : null;
  if (view === null) return refuse("document_unknown");
  const { corroborates } = state.registered;
  const own = view.edges
    .filter((edge) => edge.kind === corroborates && sees(state, ctx, edge.target))
    .map((edge) => ({ record: edge.target, edge }));
  const others = must(dependentsOf(state.given.record, ctx, document), "a document's dependents")
    .filter(({ edge }) => edge.kind === corroborates)
    .map(({ from, edge }) => ({ record: from, edge }));
  return accept([...own, ...others]);
}

// ---- accounts of a capture ----

// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export async function addAccount(
  state: CaptureState,
  ctx: CallContext,
  document: string,
  given: { readonly words: string; readonly signature: string; readonly key: SigningKey },
): Promise<Outcome<CaptureAccount, SignatureRefused | DocumentUnknown>> {
  const { words, signature, key } = given;
  const capture = textOrNull<Sha256Hex>(documentRow(state, document)?.capture);
  if (capture === null) return refuse("signature_refused");
  const standing = await call(state.given.ops, ctx, keyStanding, { member: ctx.caller, key });
  if (!standing.ok || !standing.value.accepted) return refuse("signature_refused");
  const statement = captureAccountStatement(capture as unknown as Parameters<typeof captureAccountStatement>[0], words);
  const verified = await verifySshsig(signature, statement, NS_RATIFY, [String(key)]);
  if (!verified.ok) return refuse("signature_refused");
  const at = state.instant();
  return state.commit(ctx.caller, (tx) => {
    // The document may have been removed while the key was asked about.
    if (documentRow(state, document) === null) return refuse("document_unknown");
    const turn = nextTurn(tx, ACCOUNT, document);
    add(tx, ACCOUNT, { document, turn, by_member: ctx.caller, at, words, signature, public_key: String(key) });
    return accept({ by: ctx.caller, at, words, signature, key });
  });
}

/** Whether a member captured a document, or it was captured for them. */
export const isCapturer = (state: CaptureState, document: string, member: string): boolean =>
  state.row(sql`SELECT turn FROM ${ARRIVAL} WHERE document = ${document} AND by_member = ${member} LIMIT 1`) !== null;

export const accountsOf = (state: CaptureState, document: string): readonly CaptureAccount[] =>
  state.rows(sql`SELECT * FROM ${ACCOUNT} WHERE document = ${document} ORDER BY turn`).map((row) => ({
    by: String(row.by_member) as Actor,
    at: String(row.at) as Instant,
    words: String(row.words),
    signature: String(row.signature),
    key: String(row.public_key) as SigningKey,
  }));

// ---- a part filed on its own ----

// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
export async function filePart(
  state: CaptureState,
  ctx: CallContext,
  page: string,
  part: string,
  weighing: Weighing,
): Promise<Outcome<Captured | AlreadyHeld, DocumentUnknown | PartUnknown | FilesUnavailable>> {
  const row = state.row(
    sql`SELECT * FROM ${PART} WHERE document = ${page} AND capture = ${part} ORDER BY served IS NULL, place LIMIT 1`,
  );
  if (row === null) return refuse("part_unknown");
  const filed = textOrNull(row.filed);
  if (filed !== null && sees(state, ctx, filed)) return accept(filedOutcome(state, ctx, filed, "same_bytes"));
  const arrival = state.row(
    sql`SELECT * FROM ${ARRIVAL} WHERE document = ${page} AND receipt = 1 AND came = 'fetched' ORDER BY turn LIMIT 1`,
  );
  if (arrival === null) return refuse("part_unknown");
  const capture = String(row.capture) as Sha256Hex;
  const bytes = Number(row.bytes);
  const mediaType = textOrNull(row.media_type);
  const address = String(row.address);
  const file = { capture, bytes, parts: [] };
  const judged = await judgeTaken(state, file, null, { mediaType, address });
  if (judged === "files_unavailable") return refuse(judged);
  const archived = arrival.served_by === "archive";
  const came = jsonOrNull<PartServedAs>(row.served);
  const at = String(arrival.at) as Instant;
  const filedNow = state.commit(ctx.caller, (tx) => {
    // The page may have been removed while its part was read.
    if (documentRow(state, page) === null) return refuse("document_unknown");
    const done = fileArrival(state, tx, ctx, {
      // A part is far smaller than the largest file of any kind.
      taken: "took" in judged ? judged.took : { ...file, sized: judged.over, archive: null, page: null },
      name: null,
      mediaType,
      note: null,
      address,
      served: archived
        ? { by: "archive", at: came?.archivedAt ?? (String(arrival.served_at) as Instant) }
        : { by: "publisher", at: came?.at ?? null },
      observed: () => ({
        route: "with_page",
        page: String(documentRow(state, page)?.capture) as Sha256Hex,
        pageDocument: idOf(page),
        pageArrival: { by: String(arrival.by_member) as Actor, at },
        locator: { locator: "address", address },
        retrievedFrom: came?.from ?? address,
        servedBy: came?.host ?? hostOf(address),
        servedAt: came?.at ?? at,
        archivedAt: archived ? (came?.archivedAt ?? (String(arrival.served_at) as Instant)) : null,
      }),
      route: "with_page",
      came: "with_page",
      parent: { document: idOf<"INFO">(page), made: "page", at, limits: true },
      signedIn: arrival.signed_in === null ? null : Number(arrival.signed_in) === 1,
      member: ctx.caller,
      evidence: "document",
      letter: { letter: String(arrival.letter) as "B" | "C", by: null, rests: "page" },
      weighing: { ...weighing, by: ctx.caller },
      purpose: { question: null, project: null },
      asker: ctx.caller,
      limitedTo: null,
      archiveSave: "team_setting",
      fetched: true,
      transport: null,
      validators: null,
      rendered: null,
      redacted: null,
    });
    if (!done.ok) throw new TypeError(`capture: a page's part was refused (${done.code})`);
    runIn(tx, sql`UPDATE ${PART} SET filed = ${done.value.document} WHERE document = ${page} AND capture = ${capture}`);
    return done;
  });
  if (!filedNow.ok) return filedNow;
  await armAttestations(state.given.fetching);
  return accept(filedOutcome(state, ctx, filedNow.value.document, filedNow.value.held));
}

const hostOf = (address: string): string => /^[a-z]+:\/\/([^/?#:]+)/i.exec(address)?.[1]?.toLowerCase() ?? address;

// ---- what was limited to named projects ----

/** Whether a member may open a limited document: who brought it in, while they are active; and once they have left, an
 *  owner of one of its projects. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const releaseJudge =
  (state: CaptureState): ReleaseJudge =>
  (ctx, bundle, restrictedTo) => {
    const row = documentRow(state, bundle);
    if (row === null) return false;
    const receiver = String(row.brought_by) as Actor;
    const active = state.given.activeMember(receiver);
    if (active === true) return receiver === ctx.caller;
    return active === false && restrictedTo.some((project) => isOwner(state, project, ctx.caller));
  };

const isOwner = (state: CaptureState, project: Id<string>, member: Actor): boolean =>
  state.given.owners(project)?.owners.includes(member) === true;

/** Whether the call may open a document, or that its projects cannot be read. */
function mayOpen(state: CaptureState, ctx: CallContext, document: string): boolean | "projects_unreadable" {
  const limits = limitedTo(state, document);
  if (limits === null) return false;
  try {
    return releaseJudge(state)(ctx, document as Id<string>, limits);
  } catch {
    return "projects_unreadable";
  }
}

/** The limited documents that the files of an archive are held as, at any depth. */
function insideOf(state: CaptureState, document: string, found: Set<string> = new Set()): ReadonlySet<string> {
  for (const row of state.rows(sql`SELECT filed FROM ${ENTRY} WHERE document = ${document} AND filed IS NOT NULL`)) {
    const filed = String(row.filed);
    if (found.has(filed) || filed === document) continue;
    if (limitedTo(state, filed) !== null) found.add(filed);
    insideOf(state, filed, found);
  }
  return found;
}

export function openEach(
  state: CaptureState,
  ctx: CallContext,
  documents: readonly string[],
  reason: string,
): readonly ItemOutcome<
  { readonly opened: readonly InformationId[] },
  DocumentUnknown | NotLimited | NotTheReceiver | "projects_unreadable"
>[] {
  return documents.map((document) => {
    const item = idOf(document);
    if (!sees(state, ctx, document)) return { item, outcome: refuse("document_unknown") };
    if (limitedTo(state, document) === null) return { item, outcome: refuse("not_limited") };
    const may = mayOpen(state, ctx, document);
    if (may === "projects_unreadable") return { item, outcome: refuse(may) };
    if (!may) return { item, outcome: refuse("not_the_receiver") };
    const each = [document, ...insideOf(state, document)].filter((one) => mayOpen(state, ctx, one) === true);
    const opened = state.write(ctx.caller, (tx) => each.map((one) => openOne(state, tx, ctx, one, reason)));
    return { item, outcome: accept({ opened }) };
  });
}

/** Opens one limited document to the team, in the caller's transaction. */
export function openOne(
  state: CaptureState,
  tx: Transaction,
  ctx: CallContext,
  document: string,
  reason: string,
): InformationId {
  must(
    releaseRestriction(state.given.record, tx, ctx, { bundle: document as Id<string>, reason: oneSentence(reason) }),
    "the opening of a limited document",
  );
  add(tx, JUDGED, { document, act: "opened", by_member: ctx.caller, at: state.instant(), reason, batch: null });
  // What it may be compared with, and linked to, is judged anew.
  runIn(tx, sql`UPDATE ${DOCUMENT} SET limited = 0, derive_due = ${state.now()} WHERE document = ${document}`);
  return idOf<"INFO">(document);
}

/** What opening a document tells the team besides its bytes. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function tellsOf(state: CaptureState, row: Row): readonly OpeningTells[] {
  const document = String(row.document);
  const has = (statement: Parameters<CaptureState["row"]>[0]): boolean => state.row(statement) !== null;
  const came = state
    .rows(sql`SELECT DISTINCT came FROM ${ARRIVAL} WHERE document = ${document}`)
    .map((one) => String(one.came));
  const some = (...ways: readonly string[]): boolean => came.some((one) => ways.includes(one));
  const reasoned = [ASIDE, ORIGIN, MATCHED, LINK_SAID, CANDIDATE, REDACTION].some((table) =>
    has(sql`SELECT document FROM ${table} WHERE document = ${document} LIMIT 1`),
  );
  const cut = row.made === "container";
  const told: readonly (readonly [OpeningTells, boolean])[] = [
    ["giver", cut || some("given", "pulled")],
    ["receiver", true],
    ["custody", cut || some("given", "in_person")],
    ["note", noteWith(state, document) !== null],
    ["name", row.name !== null],
    ["setting", cut || some("in_person")],
    ["accounts", has(sql`SELECT document FROM ${ACCOUNT} WHERE document = ${document} LIMIT 1`)],
    [
      "reasons",
      reasoned ||
        has(sql`SELECT document FROM ${WEIGHING} WHERE document = ${document} AND reason IS NOT NULL LIMIT 1`),
    ],
    ["releases", true],
    ["container", cut],
    ["files", insideOf(state, document).size > 0],
  ];
  return told.filter(([, holds]) => holds).map(([what]) => what);
}

// canon:wtjztg — The evidence stays shared, with named exceptions
export function limitedDocuments(
  state: CaptureState,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Outcome<CapturePage<LimitedDocument>, PositionMalformed> {
  let from = Number.MAX_SAFE_INTEGER;
  if (after !== null) {
    const last = sees(state, ctx, after) ? documentRow(state, after) : null;
    if (last === null) return refuse("position_malformed");
    from = Number(last.seq);
  }
  const rows = state.rows(sql`SELECT * FROM ${DOCUMENT} WHERE limited = 1 AND seq < ${from} ORDER BY seq DESC`);
  return accept(
    pageOf(
      rows,
      limit,
      (row): LimitedDocument | null => {
        const document = String(row.document);
        const view = sees(state, ctx, document) ? viewOf(state, ctx, document) : null;
        if (view === null || view.restrictedTo === null) return null;
        return {
          document: idOf<"INFO">(document),
          limitedTo: view.restrictedTo,
          receivedBy: String(row.brought_by) as Actor,
          at: String(row.entered) as Instant,
          mayOpen: mayOpen(state, ctx, document) === true,
          tells: tellsOf(state, row),
        };
      },
      (row) => String(row.document),
    ),
  );
}

// ---- what another package says of a document ----

// canon:e395cv — An information item's source status
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
// canon:32mpwv — A publisher's withdrawal is a separate axis from the lifecycle state
export function recordSourceStatus(
  capturing: Capturing,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  status: SourceStatus["status"],
): Outcome<{ readonly flagged: readonly Id<string>[] }, DocumentUnknown> {
  mustBePresent(ctx);
  const state = CaptureState.of(capturing);
  const own = joinTransaction(tx, state.given.store);
  const row = seenRow(state, ctx, document);
  if (row === null) return refuse("document_unknown");
  const moved = row.source_status !== status && (status === "modified" || status === "removed");
  runIn(
    own,
    sql`UPDATE ${DOCUMENT} SET source_status = ${status}, source_at = ${state.instant()} WHERE document = ${document}`,
  );
  if (!moved) return accept({ flagged: [] });
  const set = must(
    cascade(state.given.record, own, ctx, { cause: "source_status", source: document }),
    "the flags of a changed source",
  );
  return accept({ flagged: set.flagged });
}

// canon:djfzcv — Structured content travels as a normalized dataset with that dataset's content hash
export function stateContentHash(
  capturing: Capturing,
  tx: Transaction,
  ctx: CallContext,
  document: Id<string>,
  hash: ContentHash,
): Outcome<true, DocumentUnknown | DocumentNotInUse> {
  mustBePresent(ctx);
  const state = CaptureState.of(capturing);
  const own = joinTransaction(tx, state.given.store);
  if (!sees(state, ctx, document)) return refuse("document_unknown");
  if (useOf(state, ctx, document)?.inUse !== true) return refuse("document_not_in_use");
  runIn(
    own,
    sql`UPDATE ${DOCUMENT} SET content_of = ${hash.of}, content_digest = ${hash.digest} WHERE document = ${document}`,
  );
  return accept(true);
}
