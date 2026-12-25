// What web archives hold of an address: their index, read once for each time and kept, and the copies fetched from it.
import type { Presenting } from "@civicsmith/fleet-browser";
import { readPublicAddress } from "@civicsmith/intake-addresses";
import type { Accepted, Id, Instant, Outcome, Refused } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { joinTransaction, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  ArchiveRow,
  FetchBounds,
  Fetching,
  FetchRefusal,
  FromArchive,
  Header,
  Observed,
  Order,
  OrderCode,
  PublicAddress,
} from "../contract.ts";
import { heldOwn, hostOf, withoutLogins } from "./address.ts";
import { keyOf } from "./attempts.ts";
import { type Arriving, type BodyEnd, dropBody, whole } from "./body.ts";
import { keepBrowserOf } from "./browsers.ts";
import { ask, bodyOf, failed, type Pacing, type Reached, reach, refusalOf, type Unasked } from "./exchange.ts";
import { presentingHeaders } from "./headers.ts";
import {
  ARCHIVE,
  acceptDatetime,
  type Copy,
  copyAt,
  filedAs,
  gateOf,
  httpsForm,
  type IndexRow,
  indexAddress,
  mementoOf,
  rawCopy,
  readIndex,
  type Stamp,
  stampInstant,
  stampOf,
  usable,
} from "./memento.ts";
import { covers, isPaused, type Judged, judge } from "./order.ts";
import { accept, refuse } from "./outcome.ts";
import { textOf } from "./platform.ts";
import { Sends } from "./sends.ts";
import { FetchState, runIn } from "./state.ts";
import { HELD_ADDRESS, HELD_INDEX_ROW, INDEX_READ, INDEX_ROW } from "./tables.ts";

/** How many rows one asking of the index takes, of one address and of a folder, and the most its answer may hold. */
const ROWS_MOST = { address: 1000, folder: 5000 } as const;
const INDEX_BYTES = 8 * 1024 * 1024;
/** How many times one call asks the index: each asking reads one stretch of time that was not read before. */
const ASKINGS_MOST = 3;
/** How long the index may take to begin its answer. */
const INDEX_WAIT_MS = 30_000;
/** How many copies are tried, newest first, before the archive counts as holding none. */
const COPIES_MOST = 4;

type Memento = ReturnType<typeof mementoOf>;
type AskedOf = { readonly of: "address" | "folder"; readonly address: string };

/** The form an address' index rows are kept under: one for both its schemes, since the index is asked without either. */
// canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
const indexKeyOf = (address: string): string => keyOf(httpsForm(address));

const rowKey = ({ of, address }: AskedOf): string => `${indexKeyOf(address)}${of === "address" ? "" : "*"}`;

// ---- the index kept ----

type Gap = { readonly since: Stamp; readonly until: Stamp };

/** The stretches of time up to the instant that no earlier reading covers, the latest first, and whether every one
 *  covered was read whole. */
// canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
function unread(state: FetchState, key: string, upTo: Stamp): { readonly gaps: readonly Gap[]; readonly cut: boolean } {
  const gaps: Gap[] = [];
  let top = upTo;
  let cut = false;
  const read = state.rows(
    sql`SELECT since, until_at, whole FROM ${INDEX_READ} WHERE archive = ${ARCHIVE.name} AND key = ${key} ORDER BY until_at DESC, since`,
  );
  for (const row of read) {
    const [since, until] = [String(row.since), String(row.until_at)];
    if (since >= top) continue;
    if (until < top) gaps.push({ since: until, until: top });
    cut ||= row.whole === 0;
    top = since;
    if (top === "") break;
  }
  if (top !== "") gaps.push({ since: "", until: top });
  return { gaps, cut };
}

const secondAfter = (stamp: Stamp): Stamp => stampOf(Date.parse(String(stampInstant(stamp))) + 1000);

/** Copies an address' rows to those that leave with an export, for a document held from it. */
function rowsOfHeld(tx: Transaction, key: string, document: string): void {
  runIn(
    tx,
    sql`INSERT INTO ${HELD_INDEX_ROW} (document, archive, original, archived_at, status, media_type, digest, revisit) SELECT ${document}, archive, original, archived_at, status, media_type, digest, revisit FROM ${INDEX_ROW} WHERE key = ${key} ON CONFLICT DO NOTHING`,
  );
}

export function keepIndexRows(fetching: Fetching, tx: Transaction, document: Id<string>, address: string): void {
  const own = joinTransaction(tx, FetchState.of(fetching).store);
  const key = indexKeyOf(address);
  runIn(own, sql`INSERT INTO ${HELD_ADDRESS} (key, document) VALUES (${key}, ${document}) ON CONFLICT DO NOTHING`);
  rowsOfHeld(own, key, document);
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function forgetIndexRows(fetching: Fetching, tx: Transaction, document: Id<string>): void {
  const own = joinTransaction(tx, FetchState.of(fetching).store);
  for (const table of [HELD_INDEX_ROW, HELD_ADDRESS])
    runIn(own, sql`DELETE FROM ${table} WHERE document = ${document}`);
}

function keepReading(state: FetchState, key: string, gap: Gap, rows: readonly IndexRow[], complete: boolean): void {
  const at = state.instant();
  state.write(null, (tx) => {
    for (const row of rows)
      runIn(
        tx,
        sql`INSERT INTO ${INDEX_ROW} (archive, key, original, archived_at, status, media_type, digest, revisit, read_at) VALUES (${ARCHIVE.name}, ${key}, ${withoutLogins(row.original)}, ${row.stamp}, ${row.status}, ${row.mediaType}, ${row.digest}, ${row.revisit ? 1 : 0}, ${at}) ON CONFLICT DO NOTHING`,
      );
    runIn(
      tx,
      sql`INSERT INTO ${INDEX_READ} (archive, key, since, until_at, whole) VALUES (${ARCHIVE.name}, ${key}, ${gap.since}, ${gap.until}, ${complete ? 1 : 0}) ON CONFLICT DO NOTHING`,
    );
    for (const held of runIn(tx, sql`SELECT document FROM ${HELD_ADDRESS} WHERE key = ${key}`))
      rowsOfHeld(tx, key, String(held.document));
  });
}

/** Asks the archive for one stretch of its index and keeps what it says; or answers why it could not be asked. */
async function readStretch(
  state: FetchState,
  sends: Sends,
  presenting: Presenting,
  asked: AskedOf,
  gap: Gap,
): Promise<Unasked | null> {
  const most = ROWS_MOST[asked.of];
  const from = gap.since === "" ? null : secondAfter(gap.since);
  const got = await ask(
    state,
    sends,
    {
      address: indexAddress(asked, from, gap.until, most),
      method: "GET",
      headers: [...presentingHeaders(presenting), { name: "accept", value: "application/json" }],
      body: null,
    },
    INDEX_WAIT_MS,
  );
  if ("ok" in got) return got;
  if (got.answer.status !== 200) {
    await dropBody(got.answer.body);
    return failed("source_error", got.answer.status);
  }
  const bytes = await whole(got.answer.body, INDEX_BYTES);
  if (bytes !== null && "ok" in bytes) return bytes;
  const index = bytes === null ? null : readIndex(textOf(bytes));
  if (index === null) return failed("source_error", got.answer.status);
  const { rows, answered } = index;
  const inside = rows.filter(({ original }) =>
    asked.of === "address" ? isOf(asked.address, original) : sibling(asked.address, original),
  );
  // A row that says nothing is one the archive listed and nobody read.
  const all = rows.length === answered;
  const oldest = rows.reduce((least, row) => (row.stamp < least ? row.stamp : least), gap.until);
  if (answered < most) keepReading(state, rowKey(asked), gap, inside, all);
  // The newest rows came: what lies before the oldest of them is a stretch still unread.
  else if (asked.of === "address" && oldest < gap.until)
    keepReading(state, rowKey(asked), { since: oldest, until: gap.until }, inside, all);
  else keepReading(state, rowKey(asked), gap, inside, false);
  return null;
}

/** Whether a row is of the address asked about. The index reads an address that ends in `*` as the beginning of others,
 *  so of such a one each row is judged; of any other the archive says what it files as one. */
const isOf = (address: string, original: string): boolean =>
  !address.endsWith("*") || filedAs(address) === filedAs(original);

type IndexHeld = { readonly rows: readonly Row[]; readonly whole: boolean; readonly problem: Unasked | null };

/** What the archive's index says of an address or a folder up to an instant: from the record, and from the archive for
 *  the times never read. */
async function indexUpTo(
  state: FetchState,
  sends: Sends,
  presenting: Presenting,
  asked: AskedOf,
  upTo: Stamp,
  askings = ASKINGS_MOST,
): Promise<IndexHeld> {
  const key = rowKey(asked);
  let problem: Unasked | null = null;
  for (let asking = 0; asking < askings && problem === null; asking++) {
    const [gap] = unread(state, key, upTo).gaps;
    if (gap === undefined) break;
    problem = await readStretch(state, sends, presenting, asked, gap);
  }
  const { gaps, cut } = unread(state, key, upTo);
  const rows = state.rows(
    sql`SELECT * FROM ${INDEX_ROW} WHERE archive = ${ARCHIVE.name} AND key = ${key} AND archived_at <= ${upTo} ORDER BY archived_at DESC, original, digest`,
  );
  return { rows, whole: gaps.length === 0 && !cut, problem };
}

const indexRow = (row: Row): IndexRow => ({
  stamp: String(row.archived_at),
  original: String(row.original),
  status: row.status === null ? null : Number(row.status),
  mediaType: row.media_type === null ? null : String(row.media_type),
  digest: String(row.digest),
  revisit: row.revisit === 1,
});

// canon:wy1a64 — An archive's own digest is its claim, never a check; the record is keyed on the team's own SHA-256
// canon:yd8gkb — What a web archive can attest
function shownRow(row: Row): ArchiveRow {
  const held = indexRow(row);
  return {
    archive: String(row.archive),
    original: held.original,
    archivedAt: stampInstant(held.stamp) as Instant,
    status: held.status,
    mediaType: held.mediaType,
    claimedDigest: held.digest === "" ? null : held.digest,
    sameAsEarlier: held.revisit,
    usable: usable(held),
  };
}

type RowsAnswer = Promise<
  Accepted<{ readonly rows: readonly ArchiveRow[]; readonly whole: boolean }> | Refused<OrderCode>
>;

/** Judges an order to read an index, and answers what its asking presents as. */
function presentingFor(state: FetchState, ctx: CallContext, order: Order): Outcome<Presenting, OrderCode> {
  const judged = judge(state, ctx, order);
  return judged.ok ? accept(judged.value.presenting) : judged;
}

async function askedRows(
  fetching: Fetching,
  ctx: CallContext,
  order: Order,
  upTo: Instant,
  of: (address: PublicAddress) => AskedOf,
  judgedBy: typeof presentingFor = presentingFor,
): RowsAnswer {
  const state = FetchState.of(fetching);
  const presenting = judgedBy(state, ctx, order);
  if (!presenting.ok) return presenting;
  keepBrowserOf(state, ctx);
  const until = stampOf(Math.min(Date.parse(upTo), state.now()));
  // It is no fetch of a source, so nothing is said of having asked one.
  const sends = new Sends(state, true);
  const { rows, whole } = await indexUpTo(state, sends, presenting.value, of(order.address), until);
  return accept({ rows: rows.map(shownRow), whole });
}

/** What the index is asked about for an address: the address, or the one an archived copy's own address names. */
const indexed = (address: string): string => copyAt(address)?.original ?? address;

export const archiveRows = (fetching: Fetching, ctx: CallContext, order: Order, upTo: Instant): RowsAnswer =>
  askedRows(fetching, ctx, order, upTo, (address) => ({ of: "address", address: indexed(address) }));

/** The folder an address lies in: all of it up to the last slash of its path, which a host's bare address leaves out. */
const folderOf = (address: string): string =>
  address
    .replace(/[?#].*$/s, "")
    .replace(/^(https?:\/\/[^/]+)$/i, "$1/")
    .replace(/([^/:])\/[^/]*$/, "$1/");

/** Whether an address lies in the folder itself, and in none under it. */
function sibling(folder: string, address: string): boolean {
  const bare = (text: string) =>
    text.replace(/^https?:\/\/(?:www\.)?/i, "").replace(/^([^/:]*):(?:80|443)(?=\/)/, "$1");
  const [within, of] = [bare(address), bare(folder)];
  if (!within.toLowerCase().startsWith(of.toLowerCase())) return false;
  const rest = within.slice(of.length).replace(/[?#].*$/s, "");
  return !rest.includes("/");
}

const isHeld = (state: FetchState, address: string): boolean =>
  state.row(sql`SELECT 1 FROM ${HELD_ADDRESS} WHERE key = ${indexKeyOf(address)} LIMIT 1`) !== null;

/** Judges an order to read a folder's index. The scheduler's, under no act, stands on what is kept here: that a document
 *  is held from the address. No member is behind that asking, so it presents nobody. */
// canon:rsmtt6 — The instance fetches only what the record's own state authorizes
// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
function presentingForFolder(state: FetchState, ctx: CallContext, order: Order): Outcome<Presenting, OrderCode> {
  const { address, directedBy, signIn } = order;
  if (ctx.class !== "scheduler" || directedBy.directed !== "none" || signIn !== null || !isHeld(state, address))
    return presentingFor(state, ctx, order);
  if (isPaused(state)) return refuse("unattended_paused");
  if (heldOwn(state, hostOf(address))) return refuse("own_host");
  return accept({ identification: null, hints: [] });
}

// canon:0jk819 — The frontier has two sources: derived and authored
export async function archiveFolder(fetching: Fetching, ctx: CallContext, order: Order, upTo: Instant): RowsAnswer {
  const own = keyOf(httpsForm(indexed(order.address)));
  const folder = (address: PublicAddress): AskedOf => ({ of: "folder", address: folderOf(indexed(address)) });
  const answer = await askedRows(fetching, ctx, order, upTo, folder, presentingForFolder);
  if (!answer.ok) return answer;
  // Each reading gives the first copy of each address since the one before, so an address may have several rows.
  const first = new Map<string, ArchiveRow>();
  for (const row of answer.value.rows) {
    const key = keyOf(httpsForm(row.original));
    if (key !== own) first.set(key, row);
  }
  return accept({ rows: [...first.values()], whole: answer.value.whole });
}

// ---- a copy ----

/** A copy served: what it is of, what was observed, and its bytes. */
export type CopyServed = {
  readonly through: FromArchive;
  readonly observed: Observed;
  readonly reached: Reached;
  readonly body: Arriving;
};

/** Whether the act that directs the fetch may be brought a copy of that address, which an archive's replay of an old
 *  redirect can make another than the one asked for. */
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
export function mayBring(state: FetchState, judged: Judged, asked: string, original: string): boolean {
  const read = readPublicAddress(httpsForm(original));
  if (!read.ok || heldOwn(state, hostOf(read.value))) return false;
  return keyOf(read.value) === keyOf(httpsForm(asked)) || covers(judged, read.value, "by_redirect");
}

/** Whether an address is the archive's own, which alone its redirects may lead to. */
export const withinArchive = (address: PublicAddress): boolean => hostOf(address) === ARCHIVE.name;

type CopyAsked = Pick<FetchBounds, "mostBytes" | "answerWithinMs"> & {
  readonly address: PublicAddress;
  readonly headers?: readonly Header[];
  readonly pacing?: Pacing;
  /** The address a copy is wanted of. */
  readonly of: string;
  readonly judged: Judged;
  /** Whether it is a page's part, of which the act is not asked. */
  readonly part?: boolean;
  /** What the archive's index says of the copies it holds, whichever of them it leads to. */
  readonly index?: readonly IndexRow[];
  /** Told when a body its reader was still taking ended early. */
  readonly told?: (end: BodyEnd) => void;
};

/** The digest the index states of the very copy served: the archive may lead from one copy to another, and what it
 *  claims of the first says nothing of the second. */
// canon:wy1a64 — An archive's own digest is its claim, never a check; the record is keyed on the team's own SHA-256
function digestOf(index: readonly IndexRow[], { original, archivedAt }: NonNullable<Memento>): string | null {
  const [stamp, filed] = [stampOf(archivedAt), filedAs(original)];
  const row = index.find((one) => one.stamp === stamp && filedAs(one.original) === filed);
  return row?.digest || null;
}

/** Fetches one copy as the archive took it in. Answers `nothing_held` for an answer that is no copy the fetch may
 *  bring: none there, one of a refusal or a redirect, one with no bytes, or one of an address the act does not cover. */
// canon:hq1y65 — An archive's copy is delegated attestation, and the chain says so
// canon:yy9vs7 — An archive capture names the archive as who served the bytes, and reaches the publisher by a second hop
export async function fetchCopy(
  state: FetchState,
  sends: Sends,
  asked: CopyAsked,
): Promise<CopyServed | "nothing_held" | FetchRefusal> {
  const reached = await reach(state, sends, {
    address: asked.address,
    presenting: asked.judged.presenting,
    headers: asked.headers ?? [],
    answerWithinMs: asked.answerWithinMs,
    pacing: asked.pacing ?? { spends: "documents" },
    leads: withinArchive,
    secureOnly: true,
  });
  if ("ok" in reached) return reached;
  const { answer, address, observed } = reached;
  const memento = mementoOf(answer.headers, address);
  if (memento === null || answer.status !== 200) {
    await dropBody(answer.body);
    // Only an answer that is no copy speaks for the archive itself.
    if (memento !== null || answer.status === 404 || answer.status === 200) return "nothing_held";
    return refusalOf({ ...reached.observed, until: reached.until }, false) ?? "nothing_held";
  }
  if (asked.part !== true && !mayBring(state, asked.judged, asked.of, memento.original)) {
    await dropBody(answer.body);
    return "nothing_held";
  }
  const body = await bodyOf(reached, { begins: 0, limitBytes: asked.mostBytes }, asked.told);
  if ("ok" in body) return body.code === "source_failed" && body.reason === "empty" ? "nothing_held" : body;
  const through: FromArchive = {
    route: "archive",
    archive: ARCHIVE.name,
    original: withoutLogins(memento.original),
    archivedAt: memento.archivedAt,
    status: answer.status,
    claimedDigest: digestOf(asked.index ?? [], memento),
  };
  return { through, observed, reached, body };
}

/** Finds the newest copy that may stand for the document, and fetches it: by the archive's index, whose rows say which
 *  copies hold a document; or, where the index gave no answer, by its gate, which leads to the newest. */
// canon:cevn43 — An archive index row is used only when it records a successful response with a non-empty body
// canon:6d4f1e — Archive interchange and per-document checking, the direction for the future
export async function newestCopy(
  state: FetchState,
  sends: Sends,
  judged: Judged,
  bounds: Pick<FetchBounds, "mostBytes" | "answerWithinMs">,
  told: (end: BodyEnd) => void,
): Promise<CopyServed | "nothing_held" | FetchRefusal> {
  const of = judged.order.address;
  const now = state.now();
  const asked = { of, judged, told, mostBytes: bounds.mostBytes, answerWithinMs: bounds.answerWithinMs };
  // One asking brings the newest rows, which are all this looks for.
  const index = { of: "address", address: of } as const;
  const { rows, problem } = await indexUpTo(state, sends, judged.presenting, index, stampOf(now), 1);
  const listed = rows.map(indexRow);
  const found = listed.filter(usable).slice(0, COPIES_MOST);
  for (const { stamp, original } of found) {
    const copy = await fetchCopy(state, sends, { ...asked, address: rawCopy({ stamp, original }), index: listed });
    if (copy !== "nothing_held") return copy;
  }
  if (problem === null) return "nothing_held";
  if (problem.code !== "source_failed" || found.length > 0) return problem;
  const gate = await fetchCopy(state, sends, { ...asked, address: gateOf(of), headers: [acceptDatetime(now)] });
  if (gate === "nothing_held" || "ok" in gate) return gate;
  // The gate answers a copy as the archive shows it, so the same copy is asked for as it was taken in.
  const copy: Copy | null = copyAt(gate.reached.address);
  if (copy === null || gate.reached.address === rawCopy(copy)) return gate;
  await gate.body.stop();
  return fetchCopy(state, sends, { ...asked, address: rawCopy(copy) });
}
