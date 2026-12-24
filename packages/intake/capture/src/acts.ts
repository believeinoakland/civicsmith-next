// What members say of a held document, and what other packages state on one. A member's words stand in this package's
// own rows, which go with the document; releasing and retiring, whose reason the record keeps, are in `release.ts`.
import { captureAccountStatement, NS_RATIFY, verifySshsig } from "@civicsmith/found-signatures";
import { keyStanding } from "@civicsmith/kernel-credentials";
import { type Id, type SchemaStamp, writeDocument } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type CorroboratingEdge, receiptsOf } from "@civicsmith/kernel-provenance";
import {
  type BundleView,
  type CheckSpec,
  cascade,
  heldAndVisible,
  promote,
  readBundle,
} from "@civicsmith/kernel-record";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { INFORMATION } from "./ids.ts";
import { insert, rowOf, update } from "./rows.ts";
import { arrivalRows, documentStanding, inUse, limitsOf, seenDoc, seesQuestion } from "./sight.ts";
import { changed, latestAct, nextNumber, page, type Run, type Standing, State, writeAct } from "./state.ts";
import { ACCOUNT, ACT, type ActRow, DOCUMENT, type DocRow, PURPOSE } from "./tables.ts";
import { accept, must, refuse, WORDS_MAX, wordsOf } from "./values.ts";

export { releaseRun, releaseStanding, retireRun, retireStanding, reviewRun, reviewStanding } from "./release.ts";
export { registerContested } from "./slots.ts";

// ---- weighing ----

/** The weighing a document carries now, and whose it is: a supporting fact, by nobody, where none was given. */
// canon:rwrmga — Every submission carries its classification and its criticality
export function weighingOf(state: State, document: C.InformationId): C.WeighingHeld {
  const last = latestAct(state, document, "weighed");
  return last === null
    ? { classification: "fact", criticality: "supporting", by: null }
    : { ...last.detail, by: last.by_actor };
}
export const weighStanding: Standing<typeof C.weighDocument> = (state, ctx, target) =>
  documentStanding(state, ctx, target, "contribute");
// canon:yyjr09 — Classify material as fact, analysis or judgment
export const weighRun: Run<typeof C.weighDocument> = async (state, ctx, { document: asked, weighing, reason }) =>
  state.transact(ctx, (tx) => {
    const [refused] = weighStanding(state, ctx, asked as Id<string>);
    if (refused !== undefined) return refuse(refused.code);
    const words = wordsOf(reason);
    if (words === null) return refuse("words_malformed");
    const document = asked as C.InformationId;
    writeAct(tx, state, { document, act: "weighed", by: ctx.caller, reason: words, detail: weighing });
    return accept({ document, weighing: weighingOf(state, document) });
  });

// ---- setting aside ----

/** That a document is set aside now, or `null`. */
// canon:y9eaj0 — Set aside
export function asideOf(state: State, document: C.InformationId): C.SetAside | null {
  const last = latestAct(state, document, "set_aside", "restored");
  if (last === null || last.act === "restored") return null;
  return { by: last.by_actor as Actor, at: last.at, reason: last.reason ?? "" };
}

type AsideCode = C.NotCollected | C.AsideAlready | C.NotAside;
/** Why one document the call sees can't be set aside, or restored; `null` where it can. */
function asideRefused(state: State, ctx: CallContext, row: DocRow, act: C.AsideAct["act"]): AsideCode | null {
  const aside = asideOf(state, row.document) !== null;
  if (act === "restored") return aside ? null : "not_aside";
  if (recordState(state, ctx, row.document) !== "collected") return "not_collected";
  return aside ? "aside_already" : null;
}
/** A document's state as the record has it, for a call that sees the document. */
export const recordState = (state: State, ctx: CallContext, document: C.InformationId): C.InformationState =>
  viewOf(state, ctx, document).state as string as C.InformationState;
const viewOf = (state: State, ctx: CallContext, document: C.InformationId): BundleView =>
  must(readBundle(state.given.record, ctx, document), "a document the call sees");

/** Sets documents aside or restores them, all or none: each act is a row, and none is ever removed or changed. */
// canon:bav9kq — Material held for a stated reason stays held with the reason, never silently parked and never deleted
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
function asideAll<K extends AsideCode>(
  state: State,
  ctx: CallContext,
  asked: readonly string[],
  reason: string,
  act: C.AsideAct["act"],
) {
  return state.transact(ctx, (tx) => {
    const [caller] = documentStanding(state, ctx, asked[0] ?? "", "contribute");
    if (caller !== undefined && caller.code !== "document_unknown") return refuse(caller.code);
    const found = asked.map((one) => ({ one, row: seenDoc(state, ctx, one) }));
    const unknown = found.flatMap(({ one, row }) => (row === null ? (one as Id<string>) : []));
    if (unknown.length > 0) return refuse("document_unknown", { items: unknown });
    const rows = found.flatMap(({ row }) => row ?? []);
    const refused = rows.map((row) => ({ item: row.document, code: asideRefused(state, ctx, row, act) }));
    for (const code of ["not_collected", "aside_already", "not_aside"] as const) {
      const items = refused.filter((one) => one.code === code).map((one) => one.item);
      if (items.length > 0) return refuse(code as K, { items });
    }
    const words = wordsOf(reason);
    if (words === null) return refuse("words_malformed");
    const at = state.instant();
    const documents = rows.map((row) => row.document);
    for (const document of documents) {
      writeAct(tx, state, { document, act, by: ctx.caller, reason: words, detail: null, at });
      changed(tx, state, document);
    }
    return accept({ documents });
  });
}
const asideStanding = (state: State, ctx: CallContext, target: string, act: C.AsideAct["act"]) => {
  const refused = documentStanding(state, ctx, target, "contribute");
  const row = refused.length > 0 ? null : seenDoc(state, ctx, target);
  const code = row === null ? null : asideRefused(state, ctx, row, act);
  return code === null ? refused : [{ code }];
};
export const setAsideStanding: Standing<typeof C.setAsideDocuments> = (state, ctx, target) =>
  asideStanding(state, ctx, target, "set_aside") as ReturnType<Standing<typeof C.setAsideDocuments>>;
export const setAsideRun: Run<typeof C.setAsideDocuments> = async (state, ctx, { documents, reason }) =>
  asideAll<C.NotCollected | C.AsideAlready>(state, ctx, documents, reason, "set_aside");
export const restoreStanding: Standing<typeof C.restoreDocuments> = (state, ctx, target) =>
  asideStanding(state, ctx, target, "restored") as ReturnType<Standing<typeof C.restoreDocuments>>;
export const restoreRun: Run<typeof C.restoreDocuments> = async (state, ctx, { documents, reason }) =>
  asideAll<C.NotAside>(state, ctx, documents, reason, "restored");

// canon:46dfe4 — A capture for one member's question set aside by another is never silent
export const asideActsOf: typeof C.asideActsOf = (capturing, ctx, question, after, limit) => {
  const state = State.of(capturing);
  // canon:ceh9dm — A question the viewer may not see is withheld whole from the list
  if (!seesQuestion(state, ctx, question)) return refuse("purpose_unknown");
  const read = (from: number | null, most: number) =>
    state
      .rows(
        sql`SELECT a.* FROM ${ACT} AS a WHERE a.act IN ('set_aside', 'restored') AND a.n > ${from ?? 0}
            AND EXISTS (SELECT 1 FROM ${PURPOSE} AS p WHERE p.document = a.document AND p.question = ${question})
            ORDER BY a.n LIMIT ${most}`,
      )
      .map((row) => rowOf(ACT, row));
  const see = ({ document, act, by_actor: by, at, reason }: ActRow): C.AsideAct | null =>
    seenDoc(state, ctx, document) === null
      ? null
      : { document, act: act as C.AsideAct["act"], by: by as Actor, at, reason: reason ?? "" };
  return page(state, `aside ${question}`, after, limit, read, see, (one) => one.n);
};

// ---- origin ----

export const declareOriginStanding: Standing<typeof C.declareOrigin> = (state, ctx, target) =>
  documentStanding(state, ctx, target, "contribute");
export const declareOriginRun: Run<typeof C.declareOrigin> = async (state, ctx, { document: asked, system, reason }) =>
  state.transact(ctx, (tx) => {
    const [refused] = declareOriginStanding(state, ctx, asked as Id<string>);
    if (refused !== undefined) return refuse(refused.code);
    if (!state.given.systemKnown(system)) return refuse("system_unknown");
    const words = wordsOf(reason);
    if (words === null) return refuse("words_malformed");
    const document = asked as C.InformationId;
    writeAct(tx, state, { document, act: "origin", by: ctx.caller, reason: words, detail: { system } });
    return accept({ document, system });
  });
// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
export const originReader: typeof C.originReader = (capturing) => (ctx, asked) => {
  const state = State.of(capturing);
  const row = seenDoc(state, ctx, asked);
  if (row === null) return { origin: null };
  const declared = latestAct(state, row.document, "origin");
  if (declared !== null) return { origin: declared.detail.system };
  const addresses = arrivalRows(state, row.document).flatMap((one) => one.address ?? []);
  const systems = [...new Set(addresses.flatMap((address) => state.given.systemOf(address) ?? []))];
  // Two addresses that name two systems leave it undetermined.
  return { origin: systems.length === 1 ? (systems[0] ?? null) : null };
};

// ---- matching a paper with its posted copy ----

/** Whether a document was received or obtained in person: a file cut from what was received has that as its source. */
const inHand = (state: State, ctx: CallContext, row: DocRow): boolean =>
  row.capture !== null &&
  receiptsOf(state.given.provenance, ctx, row.capture).some(
    (one) => one.document === row.document && (one.source !== null || one.route === "in_person"),
  );
/** Whether a document is a copy that its publisher or an archive served, and is open to the team. */
const isPosted = (state: State, row: DocRow): boolean =>
  limitsOf(state, row.document) === null && arrivalRows(state, row.document).some((one) => one.came === "fetched");

export const corroborateStanding: Standing<typeof C.corroborateCopy> = (state, ctx, target) => {
  const refused = documentStanding(state, ctx, target, "contribute");
  const row = refused.length > 0 ? null : seenDoc(state, ctx, target);
  return row !== null && !inHand(state, ctx, row) ? [{ code: "not_in_hand" }] : refused;
};
/** What the edge says of itself. The member's own words are kept beside it, since they could never be taken out of the
 *  record's history, and it goes with the document. */
const MATCHES = "The posted copy matches the document in hand";
// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
// canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
export const corroborateRun: Run<typeof C.corroborateCopy> = async (state, ctx, asked) =>
  state.transact(ctx, (tx) => {
    const [refused] = corroborateStanding(state, ctx, asked.held as Id<string>);
    if (refused !== undefined && refused.code !== "not_in_hand") {
      const items = refused.code === "document_unknown" ? { items: [asked.held as Id<string>] } : {};
      return refuse(refused.code, items);
    }
    const copy = seenDoc(state, ctx, asked.posted);
    if (copy === null) return refuse("document_unknown", { items: [asked.posted as Id<string>] });
    if (refused !== undefined) return refuse(refused.code);
    const { document: posted } = copy;
    const held = asked.held as C.InformationId;
    // Nothing is made to rest on a copy that was retired, and the record refuses to have it so.
    const isRetired = recordState(state, ctx, posted) === "retired";
    if (posted === held || isRetired || !isPosted(state, copy)) return refuse("not_posted");
    const words = wordsOf(asked.reason);
    if (words === null) return refuse("words_malformed");
    writeMatch(state, tx, ctx, held, posted);
    writeAct(tx, state, { document: held, act: "matched", by: ctx.caller, reason: words, detail: { posted } });
    return accept({ held, posted });
  });
/** Writes the edge from a document to the posted copy, unless it stands already: matched again, only the words add. */
// canon:b09rhd — Every relationship is an edge with a kind, a target, a status and a note
function writeMatch(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  held: C.InformationId,
  posted: C.InformationId,
): void {
  const { corroborates: kind } = state.registered;
  const { version, fields, body, edges, files } = viewOf(state, ctx, held);
  if (edges.some((edge) => edge.kind === kind && edge.target === posted && edge.status === "confirmed")) return;
  const edge = { kind, target: posted, status: "confirmed", note: MATCHES };
  const references = [...((fields.references ?? []) as readonly (typeof edge)[]), edge];
  const text = writeDocument({ ...fields, references } as unknown as Parameters<typeof writeDocument>[0], body);
  const written = promote(state.given.record, tx, ctx, {
    target: { bundle: held, base: version },
    writer: { writer: "authored" },
    files: [
      { held: "inline", path: "bundle.md", text, sha256: null },
      ...files.flatMap((file) =>
        file.held === "large" ? { held: file.held, path: file.path, sha256: file.sha256, bytes: file.bytes } : [],
      ),
    ],
    resolves: [],
  });
  if (must(written, "a match").landed !== "promoted") throw new TypeError("capture: a match was kept as a branch");
}
/** The edges that corroborate a document the call sees, to those it may see too: a bundle's own edges name their targets
 *  to all who see it, whatever became of those. */
export const matchesOf = (state: State, ctx: CallContext, document: C.InformationId): readonly CorroboratingEdge[] =>
  viewOf(state, ctx, document)
    .edges.filter(
      ({ kind, target }) =>
        kind === state.registered.corroborates && heldAndVisible(state.given.record, ctx, target).ok,
    )
    .map((edge) => ({ record: edge.target, edge }));
// canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
// canon:2mfdr7 — Weight is source authority, chain integrity and corroboration, side by side and never combined
export const corroborationOf: typeof C.corroborationOf = (capturing, ctx, document) => {
  const state = State.of(capturing);
  const row = seenDoc(state, ctx, document);
  return row === null ? refuse("document_unknown") : accept(matchesOf(state, ctx, row.document));
};

// ---- a signed account of a capture ----

export const addAccountStanding: Standing<typeof C.addCaptureAccount> = (state, ctx, target) => {
  const refused = documentStanding(state, ctx, target, "session");
  const row = refused.length > 0 ? null : seenDoc(state, ctx, target);
  if (row === null) return refused as ReturnType<Standing<typeof C.addCaptureAccount>>;
  // An arrival that is told of without a receipt brought no capture.
  const captured = arrivalRows(state, row.document).some(
    (one) => one.by_actor === ctx.caller && (one.receipt || one.came === "cited"),
  );
  return captured ? [] : [{ code: "not_the_capturer" }];
};
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export const addAccountRun: Run<typeof C.addCaptureAccount> = async (state, ctx, asked) => {
  const { words, signature, key } = asked;
  const document = asked.document as C.InformationId;
  const [refused] = addAccountStanding(state, ctx, document);
  if (refused !== undefined) return refuse(refused.code);
  if (wordsOf(words) === null || [...words].length > WORDS_MAX) return refuse("words_malformed");
  const capture = seenDoc(state, ctx, document)?.capture ?? null;
  // A source that was cited and not captured has nothing to sign over.
  if (capture === null) return refuse("signature_refused");
  // The words are signed as they were given, to the last space, and are kept so.
  const statement = captureAccountStatement(capture as string as Parameters<typeof captureAccountStatement>[0], words);
  const verified = await verifySshsig(signature, statement, NS_RATIFY, [key]);
  if (!verified.ok) {
    if (verified.code === "crypto-unavailable") throw new Error("capture: signatures can't be checked here");
    return refuse("signature_refused");
  }
  const standing = must(
    await call(state.given.ops, ctx, keyStanding, { member: ctx.caller, key }),
    "whether a key is accepted",
  );
  if (!standing.accepted) return refuse("signature_refused");
  return state.transact(ctx, (tx) => {
    // It may have been removed, or gone from the member's sight, while the signature was checked.
    const [since] = addAccountStanding(state, ctx, document);
    if (since !== undefined) return refuse(since.code);
    const at = state.instant();
    const by = ctx.caller;
    insert(tx, ACCOUNT, {
      n: nextNumber(tx, "account"),
      document,
      by_actor: by,
      at,
      words,
      signature,
      key_json: key,
    });
    return accept({ by, at, words, signature, key });
  });
};
export const accountsStanding: Standing<typeof C.captureAccounts> = (state, ctx, target) =>
  documentStanding(state, ctx, target, "session") as ReturnType<Standing<typeof C.captureAccounts>>;
// canon:a91wgz — Document
export const accountsRun: Run<typeof C.captureAccounts> = async (state, ctx, { document }) => {
  const [refused] = accountsStanding(state, ctx, document as Id<string>);
  if (refused !== undefined) return refuse(refused.code);
  return accept(
    state
      .rows(sql`SELECT * FROM ${ACCOUNT} WHERE document = ${document} ORDER BY n`)
      .map((row) => rowOf(ACCOUNT, row))
      .map(({ by_actor: by, at, words, signature, key_json: key }) => ({ by, at, words, signature, key })),
  );
};

// ---- what other packages state ----

// canon:e395cv — An information item's source status
// canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
export const recordSourceStatus: typeof C.recordSourceStatus = (capturing, given, ctx, document, status) => {
  const state = State.of(capturing);
  const tx = state.join(given);
  const row = seenDoc(state, ctx, document);
  if (row === null) return refuse("document_unknown");
  update(
    tx,
    DOCUMENT,
    { document: row.document },
    { source_status: status, source_at: state.instant(), source_team: true },
  );
  // Told the same again, only the instant is new: a cascade set off once more would flag everything anew.
  if (row.source_status === status) return accept({ flagged: [] });
  changed(tx, state, row.document);
  if (status !== "modified" && status !== "removed") return accept({ flagged: [] });
  const reached = cascade(state.given.record, tx, ctx, { cause: "source_status", source: row.document });
  return accept({ flagged: must(reached, "the flags on what cites a document").flagged });
};

// canon:djfzcv — Structured content travels as a normalized dataset with that dataset's content hash
export const stateContentHash: typeof C.stateContentHash = (capturing, given, ctx, document, hash) => {
  const state = State.of(capturing);
  const tx = state.join(given);
  const row = seenDoc(state, ctx, document);
  if (row === null) return refuse("document_unknown");
  if (inUse(state, ctx, row.document) !== null) return refuse("document_not_in_use");
  update(tx, DOCUMENT, { document: row.document }, { hash_of: hash.of, hash_digest: hash.digest });
  return accept(true);
};

/** The checks this package adds to the record's own, which the start registers: a released document has its capture.
 *  What may change since, its letter or whether it may be used, is judged at the release alone: the record's audit runs
 *  a check again on what is held, and would report a release that was sound. */
// canon:4emk46 — The invariant set: identity, contract, state and references
export const checks = (_state: State): readonly CheckSpec<string>[] => [
  {
    name: "released_with_capture",
    invariant: 8,
    appliesTo: [{ type: INFORMATION.name, version: 1 } as SchemaStamp],
    scopes: ["corpus"],
    readsAcross: [],
    codes: ["released_without_capture"],
    judge: ({ fields, files }) =>
      fields.current_state === "verified" && !files.some((file) => file.held === "large")
        ? [{ code: "released_without_capture", severity: "error", path: null }]
        : [],
  },
];
