// The address of a paid result, cut back: what followed is destroyed in every place that kept it for an arrival that
// was the member's own or came signed in, here and in the packages below.
import { cutAddress } from "@civicsmith/intake-attestations";
import { readPublicAddress } from "@civicsmith/intake-fetch";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { cutReceiptAddress, isCutBack } from "@civicsmith/kernel-provenance";
import {
  type Actor,
  expunge,
  type HoldAnswer,
  type HoldInPlace,
  type HoldUnknown,
  joinTransaction,
  type Row,
  type SqlValue,
  sql,
  type TableDeclaration,
  type Transaction,
} from "@civicsmith/kernel-store";
import { cutLookAddress } from "@civicsmith/slice-looks";
import type {
  AddressKept,
  AddressNotCut,
  Capturing,
  DocumentUnknown,
  NotTheCapturer,
  PaidReader,
  PaidReaderRegistered,
  Transport,
} from "../contract.ts";
import { keyOf } from "./address.ts";
import type { Work } from "./advance.ts";
import { forRequest, loosen, unname } from "./keep.ts";
import { noteChanged } from "./numbers.ts";
import { accept, must, refuse } from "./outcome.ts";
import { giveUpParts } from "./parts.ts";
import { servedPage } from "./replan.ts";
import { endRequest } from "./requests.ts";
import { mustBePresent, sees } from "./sight.ts";
import { CaptureState, runIn } from "./state.ts";
import { ARRIVAL, BESIDE, COMPANION, DOCUMENT, HELD_FILE, LINK, PAGE_PLAN, PART, REQUEST } from "./tables.ts";
import { flagOf, jsonOrNull, textOrNull, written } from "./values.ts";

export function registerPaidReader(capturing: Capturing, reader: PaidReader): Outcome<true, PaidReaderRegistered> {
  const { slots } = CaptureState.of(capturing);
  if (slots.paid !== null) return refuse("paid_reader_registered");
  slots.paid = reader;
  return accept(true);
}

/** An address as far as its path ends. */
const pathOf = (address: string): string => address.replace(/[?#].*$/s, "");

/** What is still said of a fetch whose address was cut back: the route, the shorter address, the status and when. */
function transportCut(transport: Transport, kept: string): Transport {
  const { through, status, at } = transport;
  return {
    through:
      through.route === "publisher"
        ? through
        : through.route === "archive"
          ? { ...through, original: kept }
          : { ...through, address: kept as typeof through.address },
    sent: [],
    presented: false,
    redirects: [],
    servedFrom: kept,
    status,
    headers: [],
    at,
  };
}

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export function cutPaidAddress(
  capturing: Capturing,
  tx: Transaction,
  hold: HoldAnswer,
  ctx: CallContext,
  document: Id<string>,
  arrived: Instant,
  keep: string | null,
): Outcome<AddressKept, DocumentUnknown | NotTheCapturer | AddressNotCut | HoldInPlace | HoldUnknown> {
  mustBePresent(ctx);
  const state = CaptureState.of(capturing);
  const own = joinTransaction(tx, state.given.store);
  if (!sees(state, ctx, document)) return refuse("document_unknown");
  const arrivals = runIn(own, sql`SELECT * FROM ${ARRIVAL} WHERE document = ${document} AND at = ${arrived}`);
  if (arrivals.length === 0) throw new TypeError("capture: an address was to be cut of an arrival that is not held");
  const arrival = arrivals.find((row) => row.by_member === ctx.caller);
  if (ctx.class !== "interface" || arrival === undefined) return refuse("not_the_capturer");
  if (arrival.address === null)
    return keep === null ? accept({ address: null, wholeElsewhere: false }) : refuse("address_not_cut");
  const address = String(arrival.address);
  const kept = keep ?? pathOf(address);
  if (!isCutBack(address, kept)) return refuse("address_not_cut");
  if (hold.stands !== false) return refuse(hold.stands === true ? "hold_in_place" : "hold_unknown");
  if (kept === address) return accept({ address, wholeElsewhere: false });

  const { reached, whole } = reachOf(state, own, ctx, address, Number(arrival.address_cut) === 1);
  const documents = new Set(reached.map((row) => String(row.document)));
  // Read before the arrivals that say it are cut.
  const bases = new Map([...documents].map((held) => [held, servedPage(own, held)?.base ?? null]));
  const cutting: Cutting = { state, own, ctx, hold, address, kept, bases };
  must(
    cutReceiptAddress(state.given.provenance, own, ctx, {
      arrivals: reached.map((row) => ({ document: String(row.document) as Id<string>, at: String(row.at) as Instant })),
      kept,
      hold,
    }),
    "the cut of a receipt's address",
  );
  for (const row of reached) cutArrival(cutting, row);
  for (const held of documents) cutDocument(cutting, held);
  cutRequests(cutting, whole);
  if (!whole) {
    const [from, to] = [readPublicAddress(address), readPublicAddress(kept)];
    if (from.ok && to.ok) cutAddress(state.given.attesting, own, from.value, to.value);
    must(cutLookAddress(state.given.looks, own, ctx, { address, kept, hold }), "the cut of the log's address");
  }
  return accept({ address: kept, wholeElsewhere: whole });
}

type Cutting = {
  readonly state: CaptureState;
  readonly own: Transaction;
  readonly ctx: CallContext;
  readonly hold: HoldAnswer;
  readonly address: string;
  readonly kept: string;
  /** The address each document's page was read against, `null` for one the system never fetched. */
  readonly bases: ReadonlyMap<string, string | null>;
};

/** The arrivals of an address that a mark reaches, and whether one it does not keeps the address whole: one that is
 *  not the member's, was not signed in and nobody marked. */
function reachOf(
  state: CaptureState,
  own: Transaction,
  ctx: CallContext,
  address: string,
  cutBefore: boolean,
): { readonly reached: readonly Row[]; readonly whole: boolean } {
  const rows = runIn(
    own,
    sql`SELECT * FROM ${ARRIVAL} WHERE address_key = ${keyOf(address)} AND address_cut = ${cutBefore ? 1 : 0} ORDER BY arrival`,
  );
  const isMarked = (row: Row): boolean => {
    if (state.slots.paid === null || row.by_member === null) return false;
    try {
      const at = String(row.at) as Instant;
      const by = String(row.by_member) as Actor;
      return state.slots.paid(String(row.document) as Id<string>, { by, at }) === true;
    } catch {
      return false;
    }
  };
  const isReached = (row: Row): boolean =>
    row.by_member === ctx.caller || flagOf(row.signed_in) !== false || isMarked(row);
  const reached = rows.filter(isReached);
  return { reached, whole: rows.length > reached.length };
}

/** Writes a row anew in its own place: what it held before is expunged, leaving a tombstone that names it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
function rewrite({ own, ctx, hold }: Cutting, table: TableDeclaration, row: Row, changed: Row): void {
  const key = Object.fromEntries(table.key.map((column) => [String(column), row[String(column)] as SqlValue]));
  must(
    expunge(own, table, key, { ground: "confidential" }, ctx.caller, hold),
    `the expunging of a row of ${table.name}`,
  );
  const next = { ...row, ...changed };
  insert(own, table, next);
}

/** Puts back a row of one of the three tables that keep an address, every column as given. */
function insert(own: Transaction, table: TableDeclaration, row: Row): void {
  const of = (column: string): SqlValue => row[column] ?? null;
  if (table === ARRIVAL)
    runIn(
      own,
      sql`INSERT INTO ${ARRIVAL} (arrival, document, turn, at, by_member, came, note, from_document, from_at, signed_in, route, confirmed, receipt, letter, letter_by, lowered, rests, address, address_key, address_cut, served_by, served_at, transport, etag, last_modified, published, unprotected) VALUES (${of("arrival")}, ${of("document")}, ${of("turn")}, ${of("at")}, ${of("by_member")}, ${of("came")}, ${of("note")}, ${of("from_document")}, ${of("from_at")}, ${of("signed_in")}, ${of("route")}, ${of("confirmed")}, ${of("receipt")}, ${of("letter")}, ${of("letter_by")}, ${of("lowered")}, ${of("rests")}, ${of("address")}, ${of("address_key")}, ${of("address_cut")}, ${of("served_by")}, ${of("served_at")}, ${of("transport")}, ${of("etag")}, ${of("last_modified")}, ${of("published")}, ${of("unprotected")})`,
    );
  else if (table === HELD_FILE)
    runIn(
      own,
      sql`INSERT INTO ${HELD_FILE} (document, holds, capture, bytes, name, media_type, fetched, at, given) VALUES (${of("document")}, ${of("holds")}, ${of("capture")}, ${of("bytes")}, ${of("name")}, ${of("media_type")}, ${of("fetched")}, ${of("at")}, ${of("given")})`,
    );
  else
    runIn(
      own,
      sql`INSERT INTO ${DOCUMENT} (seq, document, capture, bytes, uncaptured, name, name_from_address, media_type, address, address_key, address_cut, entered, sized, archive, page, evidence, brought_by, captured_by, parent, made, redacted, limited, source_status, source_at, content_of, content_digest, derive_due, held_by) VALUES (${of("seq")}, ${of("document")}, ${of("capture")}, ${of("bytes")}, ${of("uncaptured")}, ${of("name")}, ${of("name_from_address")}, ${of("media_type")}, ${of("address")}, ${of("address_key")}, ${of("address_cut")}, ${of("entered")}, ${of("sized")}, ${of("archive")}, ${of("page")}, ${of("evidence")}, ${of("brought_by")}, ${of("captured_by")}, ${of("parent")}, ${of("made")}, ${of("redacted")}, ${of("limited")}, ${of("source_status")}, ${of("source_at")}, ${of("content_of")}, ${of("content_digest")}, ${of("derive_due")}, ${of("held_by")})`,
    );
}

function cutArrival(cutting: Cutting, row: Row): void {
  const { kept } = cutting;
  const transport = jsonOrNull<Transport>(row.transport);
  rewrite(cutting, ARRIVAL, row, {
    address: kept,
    address_key: keyOf(kept),
    address_cut: 1,
    transport: transport === null ? null : written(transportCut(transport, kept)),
    etag: null,
    last_modified: null,
  });
}

/** Cuts the address of a document no other arrival of which keeps it whole, with the name taken from it, the
 *  addresses beside it, and those its page was read against. */
function cutDocument(cutting: Cutting, document: string): void {
  const { state, own, address, kept } = cutting;
  const [row] = runIn(own, sql`SELECT * FROM ${DOCUMENT} WHERE document = ${document}`);
  if (row === undefined || row.address === null || keyOf(String(row.address)) !== keyOf(address)) return;
  const [public_] = runIn(
    own,
    sql`SELECT arrival FROM ${ARRIVAL} WHERE document = ${document} AND address_key = ${keyOf(address)} AND address_cut = 0 LIMIT 1`,
  );
  if (public_ !== undefined) return;
  const named = Number(row.name_from_address) === 1;
  rewrite(cutting, DOCUMENT, row, {
    address: kept,
    address_key: keyOf(kept),
    address_cut: 1,
    ...(named ? { name: null, name_from_address: 0 } : {}),
    derive_due: state.now(),
  });
  noteChanged(own, document);
  if (named)
    for (const file of runIn(own, sql`SELECT * FROM ${HELD_FILE} WHERE document = ${document} AND holds = 'document'`))
      rewrite(cutting, HELD_FILE, file, { name: null });
  runIn(own, sql`DELETE FROM ${BESIDE} WHERE document = ${document}`);
  cutPage(cutting, document);
}

/** Cuts what a page's plan, its parts and its links say of the page's own address. The page as it looked is made
 *  again from what is left. The words of the page itself stay. In a copy put back the parts may be held before the plan
 *  is made again from them. */
function cutPage({ own, address, kept, bases }: Cutting, document: string): void {
  const [plan] = runIn(own, sql`SELECT * FROM ${PAGE_PLAN} WHERE document = ${document}`);
  const base = textOrNull(plan?.base) ?? bases.get(document) ?? address;
  const spelled = [...new Set([address, base, keyOf(address), keyOf(base)])].sort((a, b) => b.length - a.length);
  if (plan !== undefined) {
    let text = String(plan.plan);
    for (const one of spelled)
      text = text.split(JSON.stringify(one).slice(1, -1)).join(JSON.stringify(kept).slice(1, -1));
    runIn(own, sql`UPDATE ${PAGE_PLAN} SET base = ${kept}, plan = ${text} WHERE document = ${document}`);
  }
  for (const each of spelled)
    runIn(
      own,
      sql`UPDATE ${PART} SET address = ${kept}, address_key = ${keyOf(kept)} WHERE document = ${document} AND address = ${each}`,
    );
  for (const made of runIn(own, sql`DELETE FROM ${COMPANION} WHERE document = ${document} RETURNING digest`))
    loosen(own, String(made.digest), "derived");
  runIn(own, sql`DELETE FROM ${LINK} WHERE document = ${document}`);
}

/** Cuts the requests of an address: all of them where nothing keeps it whole, and else the member's own and those that
 *  were signed in. Each asks its source nothing more, since what is left names another page. */
function cutRequests({ state, own, ctx, address, kept }: Cutting, whole: boolean): void {
  const rows = runIn(own, sql`SELECT * FROM ${REQUEST} WHERE address_key = ${keyOf(address)} AND address_cut = 0`);
  for (const row of rows) {
    if (whole && row.member !== ctx.caller && Number(row.signed) !== 1) continue;
    const request = String(row.request);
    const refusal = jsonOrNull<object | string>(row.refusal);
    const told = refusal !== null && typeof refusal === "object" ? { ...refusal, target: null } : refusal;
    runIn(
      own,
      sql`UPDATE ${REQUEST} SET address = ${kept}, address_key = ${keyOf(kept)}, address_cut = 1, refusal = ${told === null ? null : written(told)} WHERE request = ${request}`,
    );
    const work = jsonOrNull<Work>(row.work);
    if (work === null) continue;
    unname(own, forRequest(request));
    if (row.document === null) {
      endRequest(state, own, request, "withdrawn", { inCall: false });
      continue;
    }
    if (work.stage === "parts") giveUpParts(state, own, work, "address_cut_back");
    runIn(
      own,
      sql`UPDATE ${REQUEST} SET work = NULL, outstanding = 0, due = NULL, mark = NULL, state = 'captured', until_ms = NULL WHERE request = ${request}`,
    );
  }
}
