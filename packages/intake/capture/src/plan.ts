// A page's plan, and the rows of its parts: what the page names, what became of each, and how whole that leaves it. The
// rows are what is told and what travels; the plan is only what the fetching goes by. So every part the page names has
// its row from the page's filing on, and none is ever known to the plan alone.
import {
  type CapturePlan,
  type FetchOutcome,
  type FetchStep,
  finishCapture,
  nextFetch,
  type PartRecord,
  planJson,
  readPlan,
  scanPage,
  settleFetch,
} from "@civicsmith/found-html-capture";
import { fenceOf, readPublicAddress } from "@civicsmith/intake-fetch";
import { compareInstants, type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { nameFrom, normOf } from "./address.ts";
import { giveFile } from "./feed.ts";
import { isHeld } from "./keep.ts";
import type { Begun } from "./pages.ts";
import {
  movePart,
  NOBODY_AT,
  type PartGiven,
  type PartHappening,
  type PartLine,
  type PartPlace,
  type PartSettled,
  type PartTold,
} from "./part-life.ts";
import { insert, remove, rowOf, update } from "./rows.ts";
import { arrivalOf, arrivalRows, cameBy, docRow } from "./sight.ts";
import type { State } from "./state.ts";
import {
  type ArrivalRow,
  LOAD,
  type LoadRow,
  type NewPart,
  PAGE_OVER,
  PART,
  PART_AT,
  type PartAtRow,
  type PartAtTable,
  type PartRow,
  PLAN,
  REQUEST,
  type RequestRow,
} from "./tables.ts";

// ---- the plan ----

/** The most of a plan's text one row holds, in characters of up to three bytes: the store holds two megabytes in one. */
const PIECE = 600_000;

/** The text of a page's plan as it stands, `null` where there is none: another one says that a part was settled since. */
export function planText(state: State, document: string): string | null {
  const rows = state.rows(sql`SELECT plan FROM ${PLAN} WHERE document = ${document} ORDER BY idx`);
  return rows.length === 0 ? null : rows.map((row) => String(row.plan)).join("");
}
export function planOf(text: string): CapturePlan | null {
  const read = readPlan(JSON.parse(text));
  return read.ok ? read.plan : null;
}
/** A page's plan as it stands, and whether parts may still come; `null` where there is none, as in a copy put back. */
export function planHeld(
  state: State,
  document: string,
): { readonly plan: CapturePlan; readonly open: boolean } | null {
  const text = planText(state, document);
  const plan = text === null ? null : planOf(text);
  return plan === null ? null : { plan, open: isOpen(state, document) };
}
export const isOpen = (state: State, document: string): boolean =>
  state.rows(sql`SELECT 1 AS open FROM ${PLAN} WHERE document = ${document} AND open = 1 LIMIT 1`).length > 0;

/** Writes a page's plan, and answers its text. */
export function writePlan(tx: Transaction, document: C.InformationId, plan: CapturePlan, open: boolean): string {
  const text = JSON.stringify(planJson(plan));
  remove(tx, PLAN, { document });
  for (let idx = 0; idx * PIECE < text.length; idx += 1)
    insert(tx, PLAN, { document, idx, plan: text.slice(idx * PIECE, (idx + 1) * PIECE), open });
  return text;
}
/** Keeps a plan that was made again from the page itself, once it is settled by the rows. A page whose parts have no
 *  rows gets them of it; and what was still to come as its team's copy was taken is said to be not held. */
export function keepPlan(
  tx: Transaction,
  state: State,
  document: C.InformationId,
  plan: CapturePlan,
  named: readonly PartNamed[],
  open: boolean,
): void {
  writePlan(tx, document, plan, open);
  const rows = partRows(state, document);
  // The rows are not read against the plan: a page whose address was cut back since names its parts otherwise.
  if (rows.some((one) => one.kind !== "served_page")) return open ? undefined : giveUpRest(tx, document, UNASKED);
  writeParts(tx, state, document, named);
}

// ---- the rows ----

export const partRows = (state: State, document: string): readonly PartRow[] =>
  state.rows(sql`SELECT * FROM ${PART} WHERE document = ${document} ORDER BY seq`).map((row) => rowOf(PART, row));

/** Why a part isn't held that nobody asks for: of a page someone brought, or whose asking ended. */
const UNASKED = "fetch_failed" satisfies C.PartNotHeld;
/** What says why better than the plan, which has one word for whatever a caller names. */
const SAID: ReadonlySet<string> = new Set<C.PartNotHeld>([
  "source_refused",
  "too_large",
  "address_cut_back",
  "failed",
  "blocked",
  "still_open",
]);
export const whyOf = (reason: string): C.PartNotHeld => (SAID.has(reason) ? (reason as C.PartNotHeld) : UNASKED);

/** Whether a part that is not held for this reason is one the page lacks. The rest were never the document's, or are
 *  no file: another party's, furniture's, a picture offered in more sizes, a script written in an address, or a request
 *  that the rendering was not let out for. */
// canon:mqs8ht — A failed supporting file is recorded as failed
export const isLack = (why: C.PartNotHeld): boolean => !NO_LACK.has(why);
const NO_LACK: ReadonlySet<C.PartNotHeld> = new Set<C.PartNotHeld>([
  "third_party",
  "outside_the_document",
  "collapsed_srcset_family",
  "refused_scheme",
  "blocked",
]);

/** What is written in an address itself, and what a script made, is no file that was served. */
const isNoFile = (address: string): boolean => /^\s*(?:data|blob):/i.test(address);
/** One that was asked of nobody may be a text of any length. */
const WRITTEN_MOST = 2_000;
const addressKept = (address: string): string =>
  (readPublicAddress(address).ok ? address : address.slice(0, WRITTEN_MOST)).replace(/\p{Cs}/gu, "\uFFFD");
export const hostOf = (address: string): string => address.replace(/^[a-z]+:\/\/([^/?#]*).*$/is, "$1").toLowerCase();

const NOBODYS = "0".repeat(64);
/** One part a page names, as its plan has it: why it is not held, or `null` where it is, or is still to come. */
export type PartNamed = {
  readonly address: string;
  readonly kind: PartRecord["kind"];
  readonly why: C.PartNotHeld | null;
};
/** Every part a plan knows of, in the order the page names them; what a stylesheet names comes after. It is worked out
 *  on a copy: the plan goes by priority, and tells of a part that is refused, or past a bound, only as it comes to it.
 *  `html` is the page the plan was begun with. */
export function partsNamed(plan: CapturePlan, html: string, at: Instant): readonly PartNamed[] {
  const copy = readPlan(planJson(plan));
  if (!copy.ok) throw new TypeError("capture: a page's plan could not be read back");
  const coming = new Set<string>();
  drain(copy.plan, at, (url) => {
    coming.add(url);
    return UNASKED;
  });
  const place = new Map<string, number>();
  const read = scanPage(html);
  for (const { ref } of read.ok ? read.references : []) if (!place.has(ref)) place.set(ref, place.size);
  const placeOf = ({ ref, depth }: PartRecord) => (depth > 1 ? undefined : place.get(ref)) ?? place.size;
  return finishCapture(copy.plan, html, { fence: isPublic, primarySha: NOBODYS, at })
    .records.filter(({ url }) => !isNoFile(url))
    .sort((a, b) => placeOf(a) - placeOf(b))
    .map((record) => ({
      address: addressKept(record.url),
      kind: record.kind,
      why: record.ok || coming.has(record.url) ? null : whyNamed(record),
    }));
}
/** Schemes that name no file: a script, a message to somebody, or nothing. Any other that can't be asked for names one
 *  the page lacks, as a page saved from a browser or a letter names its pictures. */
const NO_FILES = /^\s*(?:javascript|vbscript|about|mailto|tel|sms|data|blob):/i;
function whyNamed({ reason = UNASKED, fetchReason, url }: PartRecord): C.PartNotHeld {
  if (reason === "refused_scheme" && !NO_FILES.test(url)) return UNASKED;
  return reason === "fetch_failed" ? whyOf(fetchReason ?? reason) : reason;
}
const isPublic = (url: string): boolean => readPublicAddress(url).ok;
/** Settles all that is still to come of a plan as not held. */
function drain(plan: CapturePlan, at: Instant, why: (url: string) => string): void {
  for (;;) {
    const step = nextFetch(plan, { fence: isPublic, at });
    if (step === null) return;
    settleFetch(plan, { outcome: "failed", reason: why(step.url), fetchedAt: at });
  }
}

/** Brings the rows up to what the plan knows: a part it has come to know of gets its row, and one that is not held its
 *  reason. A row that holds a file stays as it is. */
export function writeParts(
  tx: Transaction,
  state: State,
  document: C.InformationId,
  named: readonly PartNamed[],
): void {
  const held = new Map(partRows(state, document).map((row) => [row.address, row]));
  // Of a page that is of no known address it can't be told whose a part is, so none is said to be another party's.
  const placed = arrivalRows(state, document).some((one) => one.address !== null);
  let seq = nextSeq(state, document);
  for (const { address, kind, why: said } of named) {
    const why = said === "third_party" && !placed ? UNASKED : said;
    const row = held.get(address);
    if (row === undefined) {
      const made = { ...NEW_PART, document, seq, address, address_norm: normOf(address), kind, why };
      insert(tx, PART, made);
      held.set(address, { ...rowlike, ...made });
      seq += 1;
    } else if (row.capture === null && row.why !== why) update(tx, PART, { document, seq: row.seq }, { why });
  }
}
export const NEW_PART = { reused: false, unprotected: false, signed_in: false } as const;
const rowlike = {
  capture: null,
  bytes: null,
  media_type: null,
  filed_as: null,
  status: null,
  fetched_at: null,
  fetched_by: null,
  came_with: null,
} as const;
function nextSeq(state: State, document: string): number {
  const [row] = state.rows(sql`SELECT COALESCE(MAX(seq) + 1, 0) AS seq FROM ${PART} WHERE document = ${document}`);
  return Number(row?.seq ?? 0);
}
/** Says of every part that is still to come that it is not held. */
const giveUpRest = (tx: Transaction, document: C.InformationId, why: C.PartNotHeld): void =>
  update(tx, PART, { document, capture: null, why: null }, { why });

/** What a part's file is called: by the end of its address, but for what the source sent for the page itself. */
export function partName({ address, kind }: Pick<PartRow, "address" | "kind">): string | null {
  const read = readPublicAddress(address);
  return kind === "served_page" || !read.ok ? null : nameFrom(read.value);
}
/** Since when a part's file is held: from when it was fetched, but no earlier than the page's arrival that it came with,
 *  where it was held already then. */
export const partSince = ({ came_with, fetched_at }: Pick<NewPart, "came_with" | "fetched_at">): Instant | null =>
  came_with != null && (fetched_at == null || compareInstants(fetched_at, came_with) < 0)
    ? came_with
    : (fetched_at ?? null);
/** Writes what became of one part, in its row where it has one. Its file is one that is held, and is given to be
 *  judged for safety as a capture of its own. */
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
export function writePart(
  tx: Transaction,
  state: State,
  document: C.InformationId,
  address: string,
  part: PartSettled,
): void {
  const kept = addressKept(address);
  const row = rowAt(state, document, kept);
  // A page that names itself as a part of it holds what the source sent there already.
  if (row?.kind === "served_page" && row.capture !== null) return;
  if (row !== null) update(tx, PART, { document, seq: row.seq }, part);
  else
    insert(tx, PART, {
      ...part,
      document,
      seq: nextSeq(state, document),
      address: kept,
      address_norm: normOf(kept),
    });
  const { capture = null, bytes = null, media_type = null } = part;
  if (capture === null) return;
  const given = giveFile(tx, state, {
    is: "part",
    document,
    capture,
    bytes: bytes ?? 0,
    name: partName({ address: kept, kind: part.kind }),
    mediaType: media_type,
    fetched: true,
    at: partSince(part) ?? state.instant(),
  });
  if (!given) throw new TypeError("capture: a part's file is not held");
}
function rowAt(state: State, document: C.InformationId, kept: string): PartRow | null {
  const [row] = state.rows(sql`SELECT * FROM ${PART} WHERE document = ${document} AND address = ${kept}`);
  return row === undefined ? null : rowOf(PART, row);
}

// ---- the next part ----

const AT: PartAtTable = PART_AT;
const atRows = (rows: ReturnType<State["rows"]>): PartAtRow | null =>
  rows[0] === undefined ? null : rowOf(PART_AT, rows[0]);
/** What is known of the next part of a page, `null` where there is nothing. */
export const partAt = (state: State, document: string): PartAtRow | null =>
  atRows(state.rows(sql`SELECT * FROM ${PART_AT} WHERE document = ${document}`));
/** The part that a call is at, told by its request's claim. */
export const partOfCall = (state: State, mark: string | null): PartAtRow | null =>
  mark === null ? null : atRows(state.rows(sql`SELECT * FROM ${PART_AT} WHERE claim_mark = ${mark}`));
/** Whether the call is at this very part, by the address the plan has for it. */
export function isAtPart(state: State, document: C.InformationId, address: string, mark: string): boolean {
  const at = partOfCall(state, mark);
  return at?.document === document && at.seq === seqOf(state, document, address);
}
/** A part's number: that of its row, or the one its row will have. */
const seqOf = (state: State, document: C.InformationId, address: string): number =>
  rowAt(state, document, addressKept(address))?.seq ?? nextSeq(state, document);

/** Does to a part what the table says of an event: what is known of it, and its row where it is settled. The part is one
 *  that the page's plan still asks for, so it is not settled. An event that the table has no line for where the part
 *  stands is a defect of whoever raised it, and undoes the transaction. */
export function partHappened<E extends PartHappening>(
  tx: Transaction,
  state: State,
  { document, seq }: Pick<PartAtRow, "document" | "seq">,
  event: E,
  given: PartGiven[E],
): PartLine {
  const known = partAt(state, document);
  // What is said there is said of that part alone.
  const at = known?.seq === seq ? known : null;
  const place: PartPlace = at === null || at.claim_mark === null ? "to_come" : "asked";
  const moved = movePart(at ?? NOBODY_AT, place, event, given, state.now());
  if (moved === null) throw new TypeError(`capture: a part that is ${place} has no line for ${event}`);
  const { line, to } = moved;
  if ((line.to === "held" || line.to === "not_held") && "settles" in given)
    writePart(tx, state, document, given.settles.address, given.settles.part);
  if (to !== null) insert(tx, AT, { document, seq, ...to }, "replace");
  else if (at !== null) remove(tx, AT, { document });
  return line;
}
/** A call would take up the part that the plan asks for: whether it is at it now (`asked`), or it is settled, having been begun too often; or until
 *  when another call may be at it. */
export function takePart(
  tx: Transaction,
  state: State,
  document: C.InformationId,
  address: string,
  given: PartGiven["taken"],
): { readonly line: PartLine; readonly until: Instant | null } {
  const until = partAt(state, document)?.claim_until ?? null;
  const line = partHappened(tx, state, { document, seq: seqOf(state, document, address) }, "taken", given);
  return { line, until: line.to === "same" ? until : null };
}
/** Has a call leave the part it is at, whatever became of its request meanwhile; nothing where it is at none. */
export function leavePart(
  tx: Transaction,
  state: State,
  mark: string,
  event: "let_go" | "put_down" | "broke_off",
): void {
  const at = partOfCall(state, mark);
  if (at !== null) partHappened(tx, state, at, event, {});
}

// ---- what a rendering loaded ----

/** The files the browser gave as it rendered the page, found by the address they were loaded from. Of a page that was
 *  signed in to an address stands without its query, and is found by the digest of the whole. */
export type Loads = { readonly all: readonly LoadRow[]; readonly of: (address: string) => LoadRow | null };
export function loadsOf(state: State, statement: Statement): Loads {
  const all = state.rows(statement).map((row) => rowOf(LOAD, row));
  const by = new Map<string, LoadRow>();
  for (const load of all) {
    const key = load.address_sha256 ?? normOf(load.address);
    if (key !== null && load.capture !== null && !by.has(key)) by.set(key, load);
  }
  const of = (address: string) => by.get(sha256(address)) ?? by.get(normOf(address) ?? "") ?? null;
  return { all, of };
}
export const loadsUnder = (request: C.CaptureRequestId) =>
  sql`SELECT * FROM ${LOAD} WHERE request = ${request} ORDER BY seq`;
/** What any request of a page's loaded as it rendered the page. */
export const loadsOfPage = (document: C.InformationId) =>
  sql`SELECT l.* FROM ${LOAD} AS l JOIN ${REQUEST} AS r ON r.request = l.request
      WHERE r.document = ${document} ORDER BY l.request, l.seq`;
/** Those of them that one request may take a part from: its own first, and what came publicly, or signed in, as it did. */
export const loadsFor = ({ request, document, public_only }: RequestRow) =>
  sql`SELECT l.* FROM ${LOAD} AS l JOIN ${REQUEST} AS r ON r.request = l.request
      WHERE r.document = ${document} AND (r.request = ${request} OR r.public_only = ${public_only === null ? null : Number(public_only)})
      ORDER BY r.request <> ${request}, l.request, l.seq`;
/** What is said of a part the browser loaded. How each came is not told apart from how the rendering did. */
export function loaded(state: State, document: string, load: LoadRow) {
  const page = cameBy(state, document, load.request);
  return {
    capture: load.capture,
    bytes: load.bytes,
    media_type: load.media_type,
    status: load.status,
    reused: false,
    unprotected: page?.unprotected === true || /^http:/i.test(load.address),
    signed_in: page?.signed_in === true,
    fetched_at: page?.at ?? null,
    fetched_by: null,
    came_with: page?.at ?? null,
  };
}
/** The arrival of its page that a held part came with: signed in, public or an archive's, and for whom, as that was. */
export const pageArrival = (state: State, { document, came_with }: PartRow): ArrivalRow | null =>
  came_with === null ? null : arrivalOf(state, { document, at: came_with });

/** Writes what a rendering loaded beside the parts the page names, once those are all known. */
function writeOthers(tx: Transaction, state: State, document: C.InformationId, loads: Loads): void {
  if (loads.all.length === 0) return;
  const known = new Set<string>();
  const know = (address: string) => {
    known.add(sha256(address));
    known.add(normOf(address) ?? address);
  };
  const rows = partRows(state, document);
  for (const row of rows) know(row.address);
  for (const { address, transport } of arrivalRows(state, document))
    for (const own of [address, transport?.servedFrom ?? null]) if (own !== null) know(own);
  const whole = new Set([docRow(state, document)?.capture, ...rows.map((row) => row.capture)]);
  // One that came is told of before the same one that failed.
  const inTurn = [...loads.all].sort((a, b) => Number(a.capture === null) - Number(b.capture === null));
  for (const load of inTurn) {
    const key = load.address_sha256 ?? normOf(load.address) ?? load.address;
    if (known.has(key) || isNoFile(load.address)) continue;
    if (load.capture !== null && whole.has(load.capture)) continue;
    known.add(key);
    const holds = load.capture !== null && isHeld(state, load.capture);
    const file = holds ? {} : { capture: null, bytes: null };
    const why = holds ? null : load.outcome === "completed" ? UNASKED : load.outcome;
    insertOther(tx, state, document, load.address, { ...loaded(state, document, load), ...file, why });
  }
}
/** Two that differ only in a query that is not told have a row each. */
function insertOther(
  tx: Transaction,
  state: State,
  document: C.InformationId,
  address: string,
  part: Omit<NewPart, "document" | "seq" | "address" | "address_norm" | "kind">,
): void {
  const seq = nextSeq(state, document);
  const kept = addressKept(address);
  insert(tx, PART, { ...part, document, seq, address: kept, address_norm: normOf(kept), kind: "other" });
  if (part.capture == null) return;
  const { capture, bytes = null, media_type = null } = part;
  const name = partName({ address: kept, kind: "other" });
  const file = { capture, bytes: bytes ?? 0, name, mediaType: media_type };
  giveFile(tx, state, { is: "part", document, ...file, fetched: true, at: partSince(part) ?? state.instant() });
}

// ---- its beginning and its end ----

/** Begins a page's parts in the transaction that files the page as a new document, right after `file`, and after the
 *  request's row has the arrival it came by. It writes the
 *  plan, open while anything of it may come, and a row for each part; or the page's `page_over` row. `request` is the
 *  row whose document it is, as it stood before; what its rendering loaded stands in `LOAD` under `row.request`, each
 *  file named there until this package's machine lets the loads go, which it does once `workParts` answers `done` or
 *  the plan is closed. `request` of `null` (a page nobody asked for by an address) fetches nothing. `served` is what the
 *  source sent for a rendered page: it is held already, and is written as the part `served_page`, and given to the
 *  feed; its intent is ended by the caller. A page whose parts were begun before keeps them. */
// canon:mqs8ht — A failed supporting file is recorded as failed
// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export function beginParts(
  state: State,
  tx: Transaction,
  document: C.InformationId,
  {
    begun,
    request,
    served,
  }: {
    /** What `pageOf` read of the markup the document is: its plan, or why none of its parts is taken up. */
    readonly begun: Begun;
    readonly request: RequestRow | null;
    readonly served: {
      readonly digest: Sha256Hex;
      readonly bytes: number;
      readonly address: string;
      readonly mediaType: string | null;
      readonly unprotected: boolean;
      readonly signedIn: boolean;
      readonly status: number;
      readonly fetchedAt: Instant;
    } | null;
  },
): void {
  if (partRows(state, document).length > 0 || planHeld(state, document) !== null) return;
  if (served !== null)
    writePart(tx, state, document, served.address, {
      ...NEW_PART,
      kind: "served_page",
      capture: served.digest,
      bytes: served.bytes,
      media_type: served.mediaType,
      unprotected: served.unprotected,
      signed_in: served.signedIn,
      status: served.status,
      fetched_at: served.fetchedAt,
      came_with: request === null ? null : (cameBy(state, document, request.request)?.at ?? null),
    });
  if (!begun.ok) {
    if (!("size" in begun)) throw new TypeError(`capture: a page could not be planned (${begun.code})`);
    return insert(tx, PAGE_OVER, { document, code: begun.code, size: begun.size }, "replace");
  }
  const { plan, named } = begun;
  if (request === null) drain(plan, state.instant(), () => UNASKED);
  writeParts(tx, state, document, named);
  const comes = nextFetch(plan, { fence: fenceOf(state.given.fetching), at: state.instant() }) !== null;
  if (comes) writePlan(tx, document, plan, true);
  else endPlan(tx, state, document, plan, null, request === null ? null : loadsOf(state, loadsUnder(request.request)));
}
/** Ends a plan of which nothing is left to come: what else the page loaded as it was rendered is told of, and then the
 *  plan is closed. `named`: what the plan knows by now, where the rows don't have it yet. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
export function endPlan(
  tx: Transaction,
  state: State,
  document: C.InformationId,
  plan: CapturePlan,
  named: readonly PartNamed[] | null,
  loads: Loads | null,
): void {
  if (named !== null) writeParts(tx, state, document, named);
  giveUpRest(tx, document, UNASKED);
  if (loads !== null) writeOthers(tx, state, document, loads);
  // Of a plan that is closed nothing is next.
  remove(tx, AT, { document });
  writePlan(tx, document, plan, false);
}

/** Closes a page's plan: every part still to come is settled as not held, for the reason given, but one the page
 *  loaded as it was rendered, which is held. One that is closed, or that isn't there, stays as it is. */
// canon:mqs8ht — A failed supporting file is recorded as failed
export function closePlan(tx: Transaction, state: State, document: C.InformationId, why: C.PartNotHeld): void {
  if (!isOpen(state, document)) return;
  const held = planHeld(state, document);
  if (held === null) {
    giveUpRest(tx, document, why);
    remove(tx, AT, { document });
    return update(tx, PLAN, { document }, { open: false });
  }
  const { plan } = held;
  const loads = loadsOf(state, loadsOfPage(document));
  const at = state.instant();
  for (;;) {
    const step = nextFetch(plan, { fence: isPublic, at });
    if (step === null) break;
    const { kind } = step.reference;
    const { settles, outcome } = unread(state, document, step, loads, { ...NEW_PART, kind, why }, at);
    settleFetch(plan, outcome);
    const seq = seqOf(state, document, step.url);
    partHappened(tx, state, { document, seq }, "closed", { settles });
  }
  endPlan(tx, state, document, plan, null, loads);
}
/** How a part ends that nobody asks for, or reads, any more, and what its plan is told of that: held, where the page
 *  loaded it as it was rendered; else `lost`, whose row says why in a word that the plan may have a coarser one for. */
// canon:mqs8ht — A failed supporting file is recorded as failed
export function unread(
  state: State,
  document: C.InformationId,
  { url: address, reference: { kind } }: FetchStep,
  loads: Loads,
  lost: PartSettled & { readonly why: C.PartNotHeld },
  at: Instant,
): { readonly settles: PartTold; readonly outcome: FetchOutcome } {
  const load = loads.of(address);
  if (load?.capture == null || !isHeld(state, load.capture))
    return { settles: { address, part: lost }, outcome: { outcome: "failed", reason: lost.why, fetchedAt: at } };
  const part = { ...loaded(state, document, load), kind, why: null };
  return { settles: { address, part }, outcome: { outcome: "reused", known: knownAs(load) } };
}
/** A file the plan is told of by its digest alone. */
export const knownAs = ({ capture, bytes, media_type }: Pick<LoadRow, "capture" | "bytes" | "media_type">) => ({
  sha256: capture ?? "",
  ...(bytes === null ? {} : { size: bytes }),
  ...(media_type === null ? {} : { contentType: media_type }),
});

// ---- how whole a page is ----

type Counted = { readonly held: number; readonly toCome: number; readonly not: ReadonlyMap<C.PartNotHeld, number> };
function countOf(state: State, document: string): Counted {
  const open = isOpen(state, document);
  let held = 0;
  let toCome = 0;
  const not = new Map<C.PartNotHeld, number>();
  const more = (why: C.PartNotHeld, count: number) => not.set(why, (not.get(why) ?? 0) + count);
  const rows = state.rows(
    sql`SELECT capture IS NOT NULL AS held, why, COUNT(*) AS n FROM ${PART} WHERE document = ${document}
        GROUP BY capture IS NOT NULL, why ORDER BY MIN(seq)`,
  );
  for (const row of rows) {
    const count = Number(row.n);
    if (Number(row.held) === 1) held += count;
    else if (row.why !== null) more(row.why as C.PartNotHeld, count);
    else if (open) toCome += count;
    // No plan says that it is asked for: so in a team's copy put back, from its first moment.
    else more(UNASKED, count);
  }
  const [over] = state.rows(sql`SELECT * FROM ${PAGE_OVER} WHERE document = ${document}`);
  if (over !== undefined) {
    const { code, size } = rowOf(PAGE_OVER, over);
    // How many parts a page has that isn't read isn't known: the size there is of its bytes.
    more(code, code === "page_too_large" || code === "page_unreadable" ? 1 : size);
  }
  return { held, toCome, not };
}
/** Why a part has no file, `null` for one that is still to come. */
export const whyNot = (row: PartRow, open: boolean): C.PartNotHeld | null =>
  row.capture !== null ? null : (row.why ?? (open ? null : UNASKED));

/** How whole a document's page is, from its rows alone; `null` for one that is no page. */
// canon:61jach — A rendered capture's completeness is stated apart from its grade
// canon:mqs8ht — A failed supporting file is recorded as failed
export function completeness(state: State, document: C.InformationId): C.Completeness | null {
  const row = docRow(state, document);
  if (row?.page !== true) return null;
  const { held, toCome, not } = countOf(state, document);
  return {
    rendered: row.rendered,
    partsHeld: held,
    partsNotHeld: [...not].map(([why, count]) => ({ why, count })),
    outstanding: toCome,
    shell: row.shell,
  };
}
/** How many of a page's parts are still to come. */
export const outstanding = (state: State, document: C.InformationId): number => countOf(state, document).toCome;
