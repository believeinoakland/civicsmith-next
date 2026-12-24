// Cutting a paid result's address back, in every place that kept it: in this package's own rows, and through the
// packages that keep it elsewhere. It is a member's act on one arrival, made in the transaction of the package that
// keeps the marks, and reaches every other arrival of the same address that isn't a public one.
import { planJson, readPlan } from "@civicsmith/found-html-capture";
import { cutAddress, type PublicAddress, readPublicAddress, type Through } from "@civicsmith/intake-fetch";
import type { Outcome } from "@civicsmith/kernel-grammar";
import { cutReceiptAddress, isCutBack, type ReceiptCut } from "@civicsmith/kernel-provenance";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import { cutLookAddress } from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { nameFrom, normOf } from "./address.ts";
import { cutRequests } from "./advance.ts";
import { baseOf, cutPage } from "./companion.ts";
import { cutBeside } from "./frontier.ts";
import { tellLinking } from "./links.ts";
import { planHeld } from "./parts.ts";
import { writePlan } from "./plan.ts";
import { rowOf, update } from "./rows.ts";
import { bringing, closeUnbrought, signedIn } from "./settle.ts";
import { arrivalOf, docRow, ownSession, seenDoc } from "./sight.ts";
import { runMember } from "./slots.ts";
import { paidStanding } from "./standing.ts";
import { changed, State } from "./state.ts";
import {
  ACT,
  ARRIVAL,
  type ArrivalRow,
  CANDIDATE,
  COPY_TOLD,
  DOCUMENT,
  FILE_GIVEN,
  LOOK_OWED,
  PART,
  REDACTION,
  REQUEST,
  type RequestRow,
  SUGGESTION,
  UPLOAD,
} from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

export { registerPaidReader } from "./slots.ts";

// ---- the shorter address ----

type Cut = {
  readonly address: string;
  readonly kept: string;
  /** What the address is compared by, `null` for one that is no public address: it is then its own text. */
  readonly norm: string | null;
  /** Nothing followed the path, so the address itself stays as it is. */
  readonly nothing: boolean;
  /** Whether a text is the address that is cut, however it is spelled. What follows `#` tells two apart only where that
   *  alone is cut. */
  readonly is: (text: string) => boolean;
};
const fragmentOf = (address: string): string => /#.*$/s.exec(address)?.[0] ?? "";

/** The shorter address an arrival is to be kept under, `null` for the address as far as its path ends; or that it isn't
 *  this one cut back. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function shorter(address: string, keep: string | null): Outcome<Cut, C.AddressNotCut> {
  const given = (keep ?? address.replace(/[?#].*$/s, "")).trim();
  if (given === "" || /[?#]/.test(given) || !isCutBack(address, given)) return refuse("address_not_cut");
  const scheme = /^https?:\/\//i;
  const own = scheme.exec(address)?.[0];
  const kept = own === undefined || scheme.test(given) ? given : `${own}${given}`;
  const norm = normOf(address);
  const same = norm === null ? address.replace(/#.*$/s, "") === kept : norm === normOf(kept);
  const fragment = same ? fragmentOf(address) : "";
  const is = (text: string): boolean =>
    (norm === null ? text === address : normOf(text) === norm) && (fragment === "" || fragmentOf(text) === fragment);
  return accept({ address, kept, norm, nothing: same && fragment === "", is });
}

// ---- which arrivals it reaches ----

type Reached = { readonly cut: readonly ArrivalRow[]; readonly whole: readonly ArrivalRow[] };
/** The arrivals of the address, in any document and of whatever sight: those that are cut, and those that keep it whole,
 *  being public. A file cut from an archive goes with the archive's own arrival, by what was kept of that on it. */
function arrivalsOf(state: State, member: Actor, { address, norm, is }: Cut): Reached {
  const rows = (
    norm === null
      ? state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE address = ${address} OR through_address = ${address} ORDER BY n`)
      : state.rows(sql`SELECT * FROM ${ARRIVAL} WHERE address_norm = ${norm} OR through_norm = ${norm} ORDER BY n`)
  ).map((row) => rowOf(ARRIVAL, row));
  const own = rows.filter((one) => one.address !== null && is(one.address));
  const isCut = (one: ArrivalRow): boolean => one.by_actor === member || paidStanding(state, one) !== "public";
  const ofArchive = (one: ArrivalRow): boolean => {
    const from = own.find((arrival) => arrival.arrival === one.through_arrival);
    return from === undefined ? one.through_by === member || one.through_signed !== false : isCut(from);
  };
  const files = rows.filter((one) => one.address === null && one.through_address !== null && is(one.through_address));
  const judged = [
    ...own.map((one) => ({ one, goes: isCut(one) })),
    ...files.map((one) => ({ one, goes: ofArchive(one) })),
  ];
  const which = (goes: boolean) => judged.filter((each) => each.goes === goes).map((each) => each.one);
  return { cut: which(true), whole: which(false) };
}

// ---- the act ----

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const cutPaidAddress: typeof C.cutPaidAddress = (capturing, given, hold, ctx, document, arrived, keep) => {
  const state = State.of(capturing);
  if (hold.over.form !== "whole") throw new TypeError("capture: a cut needs the hold asked of the whole store");
  if (!ownSession(ctx)) throw new TypeError("capture: an address is cut back in a member's own session alone");
  const row = seenDoc(state, ctx, document);
  if (row === null) return refuse("document_unknown");
  const arrival = arrivalOf(state, { document: row.document, at: arrived });
  if (arrival === null) throw new TypeError("capture: the document has no arrival of that instant");
  if (arrival.by_actor !== ctx.caller) return refuse("not_the_capturer");
  if (arrival.address === null)
    return keep === null ? accept({ address: null, wholeElsewhere: false }) : refuse("address_not_cut");
  const read = shorter(arrival.address, keep);
  if (!read.ok) return read;
  // Asked last, so that a member who can't cut it at all is told that and not to wait for a hold's end.
  if (hold.stands !== false) return refuse(hold.stands === null ? "hold_unknown" : "hold_in_place");

  const tx = state.join(given);
  const cut = read.value;
  const { address, kept, norm, nothing } = cut;
  const found = arrivalsOf(state, ctx.caller, cut);
  const wholeElsewhere = !nothing && found.whole.length > 0;
  // A file whose archive is held is found by its receipt, which provenance follows from the archive's. Receipts of one
  // document and one instant are named to it once.
  const receipts = new Map<string, ReceiptCut["arrivals"][number]>();
  for (const { document: of, receipt_at: at, address: own, from_document: from } of found.cut)
    if (at !== null && (own !== null || from === null || docRow(state, from) === null))
      receipts.set(`${of} ${at}`, { document: of, at });
  if (receipts.size > 0)
    must(
      cutReceiptAddress(state.given.provenance, given, ctx, { arrivals: [...receipts.values()], kept, hold }),
      "the cut of the receipts",
    );
  for (const one of found.cut) cutArrival(tx, one, cut);
  if (nothing) return accept({ address: kept, wholeElsewhere });

  // Where the document came publicly at the address too, what was made of it stands on that.
  const publicly = new Set(found.whole.map((one) => one.document));
  const documents = [...new Set(found.cut.map((one) => one.document))].filter((one) => !publicly.has(one));
  const theirs = new Set<string>(documents);
  /** Whether a request goes: the member's own; one signed in; one whose document stands by what is cut, or that came by
   *  an arrival that is; and one of a run's with nothing in, unless it is known to work for another member. */
  const goes = (one: RequestRow): boolean => {
    if (one.member === ctx.caller || one.first_member === ctx.caller || signedIn(one)) return true;
    const { document: of, arrived: by, run } = one;
    if (of !== null) return theirs.has(of) || found.cut.some((arrival) => arrival.document === of && arrival.at === by);
    return run !== null && (runMember(state, ctx, run) ?? ctx.caller) === ctx.caller;
  };
  if (norm !== null) cutRequests(tx, state, norm, kept, (one) => cut.is(one.address) && goes(one));
  for (const one of documents) {
    cutNames(tx, state, one, found.cut, cut);
    cutWords(tx, state, one, cut);
    cutPart(tx, state, one, cut);
    if (norm === null || !found.cut.some((arrival) => arrival.document === one && arrival.address !== null)) continue;
    cutPlan(tx, state, one, found.cut);
    tellLinking(tx, state, [norm]);
  }
  for (const one of new Set(found.cut.map((arrival) => arrival.document))) changed(tx, state, one);
  cutUploads(tx, state, ctx.caller, cut);
  if (norm !== null) cutBeside(tx, state, wholeElsewhere ? null : norm, documents);
  if (!wholeElsewhere) {
    cutLooks(tx, state, cut);
    // Fetch reads an address as it is spelled, so each spelling that was held is told to it.
    const spelled = found.cut.flatMap((one) => one.address ?? one.through_address ?? []);
    const long = new Set(spelled.flatMap((one) => publicOf(one) ?? []));
    const short = publicOf(kept);
    for (const one of long) if (short !== null && one !== short) cutAddress(state.given.fetching, given, one, short);
    must(cutLookAddress(state.given.looks, given, ctx, { address, kept, hold }), "the cut of the looks");
  }
  return accept({ address: kept, wholeElsewhere });
};
const publicOf = (address: string): PublicAddress | null => {
  const read = readPublicAddress(address);
  return read.ok ? read.value : null;
};

// ---- this package's own places ----

/** An arrival's own row: its address, or that of the archive it was cut from, and what was observed of its fetch. */
function cutArrival(tx: Transaction, one: ArrivalRow, { kept, nothing }: Cut): void {
  const transport = one.transport === null ? null : cutTransport(one.transport, kept);
  // What a source said a copy may be checked by was said of the longer address.
  const observed = { transport, validators: null };
  const at = nothing ? {} : { address: kept, address_norm: normOf(kept), cut: true };
  const through = nothing ? {} : { through_address: kept, through_norm: normOf(kept) };
  update(tx, ARRIVAL, { n: one.n }, one.address === null ? through : { ...at, ...observed });
}
/** The route, the shorter address, the status and the instant, and nothing else: where a longer one led, or what was
 *  sent and answered under it, may hold the same words. */
const cutTransport = ({ through, status, at }: C.Transport, kept: string): C.Transport => ({
  through: cutThrough(through, kept as PublicAddress),
  sent: [],
  presented: false,
  redirects: [],
  servedFrom: kept,
  status,
  headers: [],
  at,
});
function cutThrough(through: Through, address: PublicAddress): Through {
  if (through.route === "publisher") return through;
  if (through.route === "archive") return { ...through, original: address, claimedDigest: null };
  return { ...through, address };
}

/** What was made of a page as of the longer address, which holds it: its links, its companion and its plan. The parts
 *  still to come are given up, but not where a request of another address, at which the page stands whole, still brings
 *  them in. The plan then goes on as that of a page of that address, and whoever is at work by the longer one stops:
 *  what it has in hand would write that back. */
function cutPlan(tx: Transaction, state: State, document: C.InformationId, arrivals: readonly ArrivalRow[]): void {
  const row = docRow(state, document);
  if (row?.page !== true) return;
  const held = closeUnbrought(tx, state, document, "address_cut_back", null) ? null : planHeld(state, document);
  cutPage(tx, state, document);
  if (held?.open !== true) return;
  const long = new Set<string>();
  // Where a longer address led is cut with it.
  const keep = (value: unknown): void => {
    const as = typeof value === "string" ? normOf(value) : null;
    if (as !== null) long.add(as);
    if (typeof value === "object" && value !== null) for (const one of Object.values(value)) keep(one);
  };
  for (const { document: of, address, transport } of arrivals)
    if (of === document) keep([address, transport?.servedFrom, transport?.redirects]);
  const is = (text: string): boolean => long.has(normOf(text) ?? "");
  const read = readPlan(cutIn(planJson(held.plan), { is, kept: baseOf(state, row) }));
  if (!read.ok) throw new TypeError("capture: a page's plan could not be read once an address was cut out of it");
  writePlan(tx, document, read.plan, true);
  for (const { n, state: stands, claim_mark } of bringing(state, document))
    if (claim_mark !== null) {
      const until_at = stands === "captured" ? state.instant() : null;
      update(tx, REQUEST, { n }, { claim_mark: null, claim_until: null, until_at });
    }
}
/** The name a document took from the address, or from that of its archive, where the words of it were cut. */
function cutNames(
  tx: Transaction,
  state: State,
  document: C.InformationId,
  arrivals: readonly ArrivalRow[],
  { address, kept }: Cut,
): void {
  const row = docRow(state, document);
  const first = arrivals.find((one) => one.document === document && one.first);
  if (row === null || row.name === null || !row.name_from_address || first === undefined) return;
  if (nameFrom(address as PublicAddress) === nameFrom(kept as PublicAddress)) return;
  update(tx, DOCUMENT, { document }, { name: null, name_from_address: false });
  update(tx, FILE_GIVEN, { document, name: row.name }, { name: null });
}
/** Words kept on a document that are the address and nothing more. A sentence that holds it stays as it was written. */
function cutWords(tx: Transaction, state: State, document: C.InformationId, { kept, is }: Cut): void {
  const isIt = (words: string | null): boolean => words !== null && is(words.trim());
  const row = docRow(state, document);
  if (isIt(row?.uncaptured ?? null)) update(tx, DOCUMENT, { document }, { uncaptured: kept });
  const acts = state.rows(sql`SELECT * FROM ${ACT} WHERE document = ${document} AND reason IS NOT NULL`);
  for (const one of acts.map((act) => rowOf(ACT, act)))
    if (isIt(one.reason)) update(tx, ACT, { n: one.n }, { reason: kept });
  const suggested = state.rows(sql`SELECT * FROM ${SUGGESTION} WHERE document = ${document}`);
  for (const one of suggested.map((suggestion) => rowOf(SUGGESTION, suggestion)))
    if (isIt(one.reason)) update(tx, SUGGESTION, { n: one.n }, { reason: kept });
  // Why a place is to be removed, was removed in a copy, and is withheld from the readers of one.
  const cutReasons = <T extends { readonly reason: string }>(all: readonly T[]): readonly T[] | null =>
    all.some((one) => isIt(one.reason)) ? all.map((one) => (isIt(one.reason) ? { ...one, reason: kept } : one)) : null;
  const flagged = state.rows(sql`SELECT * FROM ${CANDIDATE} WHERE document = ${document}`);
  for (const one of flagged.map((place) => rowOf(CANDIDATE, place)))
    if (isIt(one.reason)) update(tx, CANDIDATE, { n: one.n }, { reason: kept });
  const redacted = state.rows(sql`SELECT * FROM ${REDACTION} WHERE document = ${document}`);
  for (const { n, removals } of redacted.map((one) => rowOf(REDACTION, one))) {
    const anew = cutReasons(removals);
    if (anew !== null) update(tx, REDACTION, { n }, { removals: anew });
  }
  const copies = state.rows(
    sql`SELECT * FROM ${COPY_TOLD} WHERE document = ${document} OR from_document = ${document}`,
  );
  for (const { document: copy, withheld } of copies.map((one) => rowOf(COPY_TOLD, one))) {
    const anew = cutReasons(withheld);
    if (anew !== null) update(tx, COPY_TOLD, { document: copy }, { withheld: anew });
  }
}
/** What the source sent for a page, kept as a part of it at the page's own address; and the part of a page that this
 *  document was filed of. It is found by no address any more, since its bytes are not what the shorter one serves. */
function cutPart(tx: Transaction, state: State, document: C.InformationId, { kept, is }: Cut): void {
  const rows = state.rows(sql`SELECT * FROM ${PART} WHERE document = ${document} OR filed_as = ${document}`);
  for (const { document: page, seq, address } of rows.map((row) => rowOf(PART, row)))
    if (is(address)) update(tx, PART, { document: page, seq }, { address: kept, address_norm: null, fetched_by: null });
}
/** The member's own files that are still coming, said to be from the address. */
function cutUploads(tx: Transaction, state: State, member: Actor, cut: Cut): void {
  const rows = state.rows(sql`SELECT * FROM ${UPLOAD} WHERE member = ${member}`).map((row) => rowOf(UPLOAD, row));
  for (const { upload, stated, handed } of rows)
    update(tx, UPLOAD, { upload }, { stated: cutIn(stated, cut), handed: cutIn(handed, cut) });
}
/** Looks still to be recorded at the address, which the log then has as it has those it holds: at the shorter one. */
function cutLooks(tx: Transaction, state: State, cut: Cut): void {
  const rows = state.rows(sql`SELECT * FROM ${LOOK_OWED}`).map((row) => rowOf(LOOK_OWED, row));
  for (const { n, look } of rows) update(tx, LOOK_OWED, { n }, { look: cutIn(look, cut) });
}
/** A value with the shorter address wherever the longer one stands in it as a text of its own. */
function cutIn<T>(value: T, cut: Pick<Cut, "is" | "kept">): T {
  if (typeof value === "string") return (cut.is(value) ? cut.kept : value) as T;
  if (Array.isArray(value)) return value.map((one) => cutIn(one, cut)) as T;
  if (typeof value !== "object" || value === null) return value;
  return Object.fromEntries(Object.entries(value).map(([name, one]) => [name, cutIn(one, cut)])) as T;
}
