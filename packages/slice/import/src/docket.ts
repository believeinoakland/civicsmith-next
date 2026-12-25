// Reading a publisher's docket: every entry is read from its start at each reading, and held to its listed digest, its
// signature and the entry before it, so that one left out, altered or taken away shows. Only a verified entry, or the
// signed text of an edition, moves anything here.
import { type Id, type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { readCaseDocument } from "@civicsmith/slice-case-document";
import {
  type DocketEntry,
  type EntryBody,
  type PublishedEntry,
  readDocketEntry,
} from "@civicsmith/slice-public-docket";
import type { PulledPage } from "@civicsmith/slice-public-read";
import type { DocketRead, DocketUnread, EntryFault, EntrySeen } from "../contract.ts";
import { type Asking, askPage, type Nothing, nextTry, type PageCame } from "./asking.ts";
import { editionsOf, type Imported } from "./editions.ts";
import { whatChanged } from "./findings.ts";
import { keepLists, keepSaid } from "./keeping.ts";
import {
  betterKeys,
  hasUnknownKey,
  isEntrySigned,
  type KeysRead,
  keepKeys,
  keyStanding,
  keysOf,
  keysOn,
  rekey,
  signerOf,
} from "./keys.ts";
import { DOCKET_CADENCE_MS, RETRY_MS } from "./limits.ts";
import { isAnnounced, keepMove, type Moving, takeBackMove, unverifiedPast } from "./moves.ts";
import { type ImportState, runIn } from "./state.ts";
import { DOCKET, ENTRY, ENTRY_SAYS } from "./tables.ts";
import { cut, goneAs } from "./texts.ts";
import { json, jsonOrNull, numberOrNull, written } from "./values.ts";

/** Whose copy is asked for a docket, and who gave its address. */
export type Publisher = { readonly address: string; readonly givenBy: KeysRead["givenBy"] };

type PulledDocket = Extract<PulledPage, { readonly at: "docket" }>;
/** Every page of a docket, in order, or why it can't be read to its end, with the pages before that. */
type Pages = {
  readonly pages: readonly PulledDocket[];
  readonly unread: { readonly why: DocketUnread; readonly until: Instant | null } | null;
};
async function pagesOf(asking: Asking, copy: string, of: Id<"CASE">): Promise<Pages> {
  const pages: PulledDocket[] = [];
  const positions = new Set<string>();
  for (let after: string | null = null; ; ) {
    const came: PageCame<PulledDocket> = await askPage(asking, copy, { at: "docket", case: of, after });
    if ("nothing" in came) return { pages, unread: { why: came.nothing.why, until: untilOf(came.nothing) } };
    if ("unread" in came) return { pages, unread: { why: came.unread, until: null } };
    pages.push(came.page);
    after = came.page.next;
    if (after === null) return { pages, unread: null };
    // A docket that leads back to a page read before is no docket, and would be read for ever.
    if (positions.has(after)) return { pages, unread: { why: "public_page_malformed", until: null } };
    positions.add(after);
  }
}
const untilOf = ({ waits }: Nothing): Instant | null => waits?.until ?? null;

// ---- judging an entry ----

type Judged = PublishedEntry & {
  readonly text: string | null;
  readonly fault: EntryFault | null;
  readonly said: DocketEntry | null;
};
/** The kinds of entry this release tells of. One that `slice/public-docket` adds compiles before it is told of here, and
 *  is refused until then as an entry of a format not read here, as it is by a release that can't read it at all. */
export const ENTRY_KINDS = [
  "response",
  "statement",
  "reaction",
  "receipt",
  "new_edition",
  "disclosure",
  "outcome",
  "withdrawal",
  "deletion",
  "copy_deletion",
  "standing_granted",
  "standing_withdrawn",
  "take_back",
  "court_order",
] as const satisfies readonly EntryBody["kind"][];
const isToldOf = (kind: string): boolean => ENTRY_KINDS.some((one) => one === kind);

/** Judges an entry by itself and by the one listed before it. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
async function judged(one: PublishedEntry, before: PublishedEntry | null, of: Imported): Promise<Judged> {
  const { says } = one;
  if ("withheld" in says) return { ...one, text: null, fault: null, said: null };
  const { text } = says;
  const faulty = (fault: EntryFault): Judged => ({ ...one, text, fault, said: null });
  if (sha256(text) !== one.sha256) return faulty("entry_other");
  const read = readDocketEntry(text);
  if (!read.ok) return faulty("entry_malformed");
  const entry = read.value;
  const isThis = entry.case === of.case && entry.team === of.team && entry.entry === one.entry;
  if (!isThis || entry.body.kind !== one.kind) return faulty("entry_other");
  if (!isToldOf(one.kind)) return faulty("entry_malformed");
  const signed = { case: of.case, entry: one.entry, sha256: one.sha256 };
  if (!(await isEntrySigned(signed, says.signature, one.key))) return faulty("signature_fails");
  const isChained = one.entry === 1 ? entry.previous === null : entry.previous === before?.sha256;
  if (!isChained || (one.entry > 1 && before?.entry !== one.entry - 1)) return faulty("chain_breaks");
  return { ...one, text, fault: null, said: entry };
}

/** The kinds of entry that are never taken back. */
// canon:yq38zd — A withdrawal is never lifted; standing behind the case again needs a new edition
const FINAL: readonly string[] = [
  "withdrawal",
  "deletion",
  "copy_deletion",
  "court_order",
  "standing_granted",
  "standing_withdrawn",
  "take_back",
];

// ---- writing what was read ----

const rowOf = (state: ImportState, imported: string, entry: number, sha: string): Row | null =>
  state.row(sql`SELECT * FROM ${ENTRY} WHERE imported = ${imported} AND entry = ${entry} AND sha = ${sha}`);
/** The entry of a number that stands: the first read with a text that was verified, or withheld. */
const standingOf = (state: ImportState, imported: string, entry: number): Row | null =>
  state.row(
    sql`SELECT * FROM ${ENTRY} WHERE imported = ${imported} AND entry = ${entry} AND state <> 'refused' ORDER BY n LIMIT 1`,
  );

/** Keeps one entry as it is judged now, answering whether it is new here. One verified stands as it was read. One that
 *  was withheld or refused is judged again at each reading, since an order ends, and since a page that left an entry out
 *  makes a sound one after it look as though it did not follow. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
function keepEntry(
  state: ImportState,
  tx: Transaction,
  ctx: CallContext,
  of: Imported,
  one: Judged,
  isFirst: boolean,
): boolean {
  const imported = of.id;
  const held = rowOf(state, imported, one.entry, one.sha256);
  if (held !== null && held.state === "verified") return false;
  const other = standingOf(state, imported, one.entry);
  const isOther = other !== null && other.sha !== one.sha256;
  const fault = isOther ? "entry_replaced" : (one.fault ?? takesBackNothing(state, imported, one.said));
  const stands = one.text === null && !isOther ? "withheld" : fault !== null ? "refused" : "verified";
  const key = keyStanding(state, imported, of.team, one.key);
  const withheld = "withheld" in one.says ? written(one.says.withheld) : null;
  // What a later entry took back while an order withheld it moves nothing, once it is read; but a kind that is never
  // taken back stands, whatever it was listed as.
  const takenBack = FINAL.includes(one.kind) ? null : numberOrNull(held?.taken_back);
  if (held === null)
    runIn(
      tx,
      sql`INSERT INTO ${ENTRY} (imported, entry, sha, day, kind, seen_at, at_first, signed_by, key, state, why, withheld) VALUES (${imported}, ${one.entry}, ${one.sha256}, ${one.date}, ${one.kind}, ${state.instant()}, ${isFirst ? 1 : 0}, ${one.key}, ${key}, ${stands}, ${fault}, ${withheld})`,
    );
  else
    runIn(
      tx,
      sql`UPDATE ${ENTRY} SET day = ${one.date}, kind = ${one.kind}, signed_by = ${one.key}, state = ${stands}, why = ${fault}, withheld = ${withheld}, key = ${key}, taken_back = ${takenBack} WHERE n = ${held.n ?? null}`,
    );
  // An entry an order withheld is news once it can be read; one refused was told of as it came.
  const isNew = held === null || (held.state === "withheld" && one.text !== null);
  if (stands !== "verified" || one.said === null) return isNew;
  for (const [place, words] of cut(written(one.said)).entries())
    runIn(
      tx,
      sql`INSERT INTO ${ENTRY_SAYS} (imported, entry, place, words) VALUES (${imported}, ${one.entry}, ${place}, ${words})`,
    );
  const { body } = one.said;
  if (body.kind === "take_back") {
    runIn(
      tx,
      sql`UPDATE ${ENTRY} SET taken_back = ${one.entry} WHERE imported = ${imported} AND entry = ${body.entry} AND state <> 'refused'`,
    );
    takeBackMove(state, tx, imported, body.entry, one.entry);
    return isNew;
  }
  const move = takenBack === null ? moveOf(one.said) : null;
  if (move !== null)
    keepMove(state, tx, ctx, imported, { ...move, entry: one.entry, signedBy: one.key, key } as Moving);
  return isNew;
}
/** That an entry takes back one that is not there, was taken back, or is never taken back. */
function takesBackNothing(state: ImportState, imported: string, said: DocketEntry | null): EntryFault | null {
  if (said === null || said.body.kind !== "take_back") return null;
  const named = standingOf(state, imported, said.body.entry);
  return named === null || named.taken_back !== null || FINAL.includes(String(named.kind))
    ? "takes_back_nothing"
    : null;
}
type Unplaced<M> = M extends Moving ? Omit<M, "entry" | "signedBy" | "key"> : never;
/** What an entry does to editions, `null` for the kinds that do nothing. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
function moveOf(said: DocketEntry): Unplaced<Moving> | null {
  const { body, edition } = said;
  switch (body.kind) {
    case "new_edition":
      return {
        happened: "new_edition",
        edition: body.newer,
        whatChanged: body.whatChanged,
        verifiedBy: "entry",
      };
    case "withdrawal":
      return { happened: "withdrawn", editions: edition, reason: body.reason };
    case "deletion":
      return {
        happened: "deleted",
        edition: typeof edition === "number" ? edition : edition.through,
        ground: body.ground.is,
        reason: body.reason,
      };
    default:
      return null;
  }
}

// ---- a reading ----

/** The keys of the publisher's, read again while anything on its docket is signed by one that no page read here lists. */
async function keysFor(
  asking: Asking,
  of: Imported,
  publisher: Publisher,
  entries: readonly PublishedEntry[],
): Promise<KeysRead | null> {
  const { state } = asking;
  const isKnown = ({ key }: PublishedEntry): boolean =>
    !["not_listed", "not_told"].includes(keyStanding(state, of.id, of.team, key));
  if (entries.every(isKnown) && !hasUnknownKey(state, of.id)) return null;
  const came = await askPage(asking, publisher.address, { at: "team" });
  return "page" in came ? keysOn(came.page, publisher.address, publisher.givenBy, came.at) : null;
}

/** An edition newer than any held or told of that the publisher lists, verified by its own signed text. It is asked for
 *  unless an entry announces it that is sound and was not taken back: one that is refused shows nothing. */
// canon:pvj60k — A copy can watch the published cases it cites or follows, and tells the members whose work rests on a cited edition
async function newerShown(
  asking: Asking,
  of: Imported,
  publisher: Publisher,
  pages: readonly PulledDocket[],
  entries: readonly Judged[],
): Promise<{
  readonly edition: number;
  readonly whatChanged: readonly string[];
  readonly signer: KeysRead["keys"][number]["key"];
} | null> {
  const { state } = asking;
  const listed = pages.at(-1)?.editions.map(({ edition }) => edition) ?? [];
  const newest = Math.max(0, ...listed);
  const sound = entries.filter(({ entry, sha256: sha }) => {
    const stands = standingOf(state, of.id, entry);
    return stands === null || stands.sha === sha;
  });
  const takenBack = new Set(
    sound.flatMap(({ said }) => (said?.body.kind === "take_back" ? [said.body.entry as number] : [])),
  );
  const announced = sound.some(
    ({ entry, said }) => said?.body.kind === "new_edition" && said.body.newer === newest && !takenBack.has(entry),
  );
  const held = newestHeld(state, of.id);
  if (newest <= held || announced || isAnnounced(state, of.id, newest)) return null;
  const came = await askPage(asking, publisher.address, { at: "case", case: of.case, edition: newest });
  if (!("page" in came) || came.page.edition.document.shown !== "whole") return null;
  const { edition, signatures } = came.page;
  const text = came.page.edition.document.shown === "whole" ? came.page.edition.document.text : "";
  const read = readCaseDocument(text);
  if (!read.ok || read.value.team.slug !== of.team || read.value.case !== of.case || read.value.edition !== newest)
    return null;
  const signature = Array.isArray(signatures)
    ? signatures.find((one) => "over" in one && one.over === "case")?.signature
    : null;
  const document = sha256(text) as Sha256Hex;
  const signer = await signerOf({ case: of.case, edition: newest, document }, signature ?? null, [edition.key]);
  return signer === null ? null : { edition: newest, whatChanged: whatChanged(read.value), signer };
}

/** Reads a docket to its end and keeps what is new in it, answering what came of the reading. */
// canon:72gswq — A citing copy that cannot reach a publisher's docket says so, never that nothing changed
export async function readDocket(asking: Asking, of: Imported, publisher: Publisher): Promise<DocketRead> {
  const { state, ctx } = asking;
  const { pages, unread } = await pagesOf(asking, publisher.address, of.case);
  const listed = pages.flatMap(({ entries }) => entries);
  const keys = await keysFor(asking, of, publisher, listed);
  const entries: Judged[] = [];
  for (const [i, one] of listed.entries()) entries.push(await judged(one, listed[i - 1] ?? null, of));
  const newer = unread === null ? await newerShown(asking, of, publisher, pages, entries) : null;
  return state.write(ctx, (tx): DocketRead => {
    const at = state.instant();
    const docket = state.row(sql`SELECT * FROM ${DOCKET} WHERE imported = ${of.id}`);
    const held = keysOf(state, of.id);
    const better = betterKeys(held, keys);
    if (keys !== null && better !== null) keepKeys(tx, of.id, better);
    const isFirst =
      !state.has(sql`SELECT 1 AS read FROM ${ENTRY} WHERE imported = ${of.id} LIMIT 1`) && docket?.last_whole == null;
    let fresh = 0;
    for (const one of entries) if (keepEntry(state, tx, ctx, of, one, isFirst)) fresh += 1;
    if (newer !== null)
      keepMove(state, tx, ctx, of.id, {
        happened: "new_edition",
        entry: null,
        signedBy: newer.signer,
        key: keyStanding(state, of.id, of.team, newer.signer),
        edition: newer.edition,
        whatChanged: newer.whatChanged,
        verifiedBy: "signed_text",
      });
    const last = pages.at(-1);
    if (last !== undefined) {
      keepLists(
        tx,
        of.id,
        Object.fromEntries(last.editions.map(({ edition, document }) => [String(edition), document])),
      );
      keepSaid(state, tx, of.id, {
        identity: last.identity,
        stake: last.matterStake,
        address: publisher.address,
        at,
        lists: null,
      });
    }
    rekey(state, tx, of.id, of.team);
    const gone = unread === null && lacksOne(state, of.id, listed);
    const why: DocketUnread | null = unread?.why ?? (gone ? "entries_gone" : null);
    const tries = why === null ? 0 : unreadDays(state, docket);
    const next = why === null ? null : nextTry(state, unread?.until ?? null, tries, RETRY_MS * 12);
    const read: DocketRead =
      why === null
        ? { at, outcome: "read", newEntries: fresh, unverified: unverifiedPast(state, of.id, newestHeld(state, of.id)) }
        : { at, outcome: "unread", why, next };
    const due = Math.min(state.now() + DOCKET_CADENCE_MS, next === null ? Number.POSITIVE_INFINITY : Date.parse(next));
    runIn(
      tx,
      sql`INSERT INTO ${DOCKET} (imported, last, last_whole, unread_since, due) VALUES (${of.id}, ${written(read)}, ${why === null ? at : null}, ${why === null ? null : at}, ${due}) ON CONFLICT (imported) DO UPDATE SET last = excluded.last, last_whole = coalesce(excluded.last_whole, last_whole), unread_since = CASE WHEN excluded.last_whole IS NULL THEN coalesce(unread_since, excluded.unread_since) END, due = excluded.due`,
    );
    return read;
  });
}
const newestHeld = (state: ImportState, imported: string): number =>
  Math.max(0, ...editionsOf(state, imported).map(({ number }) => number));
/** Whether a docket read to its end lacks an entry that was read of it before. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
function lacksOne(state: ImportState, imported: string, listed: readonly PublishedEntry[]): boolean {
  const there = new Set(listed.map(({ entry }) => entry));
  return state
    .rows(sql`SELECT DISTINCT entry FROM ${ENTRY} WHERE imported = ${imported}`)
    .some((row) => !there.has(Number(row.entry)));
}
/** How many days a docket has gone unread, by which it is asked again less often. */
const unreadDays = (state: ImportState, docket: Row | null): number =>
  docket?.unread_since == null
    ? 0
    : Math.floor((state.now() - Date.parse(String(docket.unread_since))) / DOCKET_CADENCE_MS);

// ---- as it is told ----

/** The last reading of a docket as it was kept, with when it would be tried next if it is watched. */
export function lastRead(state: ImportState, imported: string): DocketRead | null {
  return jsonOrNull(state.row(sql`SELECT last FROM ${DOCKET} WHERE imported = ${imported}`)?.last);
}
export function entryRead(state: ImportState, row: Row): EntrySeen {
  const base = {
    entry: Number(row.entry),
    date: String(row.day),
    kind: String(row.kind) as EntrySeen["kind"],
    sha256: String(row.sha) as Sha256Hex,
    seenAt: String(row.seen_at) as Instant,
    takenBack: numberOrNull(row.taken_back),
    signedBy: String(row.signed_by) as EntrySeen["signedBy"],
    key: String(row.key) as EntrySeen["key"],
  };
  const gone = jsonOrNull<Row>(row.gone);
  if (gone !== null) return { ...base, is: "expunged", ...goneAs(gone) };
  if (row.state === "refused") return { ...base, is: "refused", why: String(row.why) as EntryFault };
  if (row.state === "withheld") return { ...base, is: "withheld", by: json(row.withheld) };
  const says = state
    .rows(
      sql`SELECT words FROM ${ENTRY_SAYS} WHERE imported = ${row.imported ?? null} AND entry = ${base.entry} ORDER BY place`,
    )
    .map((one) => String(one.words))
    .join("");
  return { ...base, is: "verified", says: json(says) };
}
