// What a policy portal's listing pages list: the policies that lie under its prefixes; since when each has been listed;
// and how a member is told of those the team does not hold.
import { pageBounds, readListing } from "@civicsmith/found-html-capture";
import { documentsAt, type InformationId } from "@civicsmith/intake-capture";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { PositionMalformed } from "@civicsmith/slice-standing-acts";
import type {
  FollowingPage,
  FollowSubject,
  FollowUnknown,
  NotOfThatKind,
  PortalEntry,
  RowsUnread,
} from "../contract.ts";
import { isUnder, keyOf } from "./address.ts";
import { bytesOf, pageText, readable } from "./bytes.ts";
import { instantIn } from "./counting.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import type { Row as Fields } from "./rows/values.ts";
import { subjectOf } from "./schedule.ts";
import { seenFollowed, seesDocument } from "./sight.ts";
import { type FollowingState, runIn } from "./state.ts";
import { LISTED, LOOK, READING } from "./tables.ts";
import { isSet, pageOf } from "./values.ts";

/** What a listing page lists under the portal's prefixes: each address by its key, with the words of its link; and
 *  whether one that is listed no longer is known to be gone, which a feed never says. */
export type ListingRead = { readonly entries: ReadonlyMap<string, Listed>; readonly tellsGone: boolean };
type Listed = { readonly address: string; readonly words: string | null };

/** Reads a listing page as it was served at an address, or answers why it cannot be. */
// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
export async function listingIn(
  state: FollowingState,
  ctx: CallContext,
  document: string,
  base: string,
  under: readonly string[],
): Promise<ListingRead | RowsUnread> {
  const bytes = await bytesOf(state, ctx, document, pageBounds.bytes.bound);
  if (typeof bytes === "string") return bytes;
  const listing = readListing({ text: pageText(bytes), base });
  if (!listing.ok) return "bound" in listing ? "over_limit" : "no_rows";
  if (listing.form === "sitemap_index") return "no_rows";
  const entries = new Map<string, Listed>();
  for (const { url, text } of listing.entries) {
    const key = keyOf(url);
    if (!isUnder(url, under)) continue;
    const held = entries.get(key);
    if (held === undefined || held.words === null) entries.set(key, { address: held?.address ?? url, words: text });
  }
  return { entries, tellsGone: listing.form !== "feed" && !listing.endless };
}

/** A listing's entries as rows, for setting two against each other. */
export const asRows = ({ entries }: ListingRead): ReadonlyMap<string, Fields> =>
  new Map([...entries].map(([key, { words }]) => [key, { words }]));

/** Whether the page a look is of listed something when it was last read. */
export const listsAny = (state: FollowingState, look: Row): boolean =>
  state.row(
    sql`SELECT 1 AS some FROM ${LISTED} WHERE followed = ${String(look.followed)} AND page_key = ${String(look.address_key)} AND listed = 1 LIMIT 1`,
  ) !== null;

/** Has what a portal no longer follows listed no longer: what stood on a listing page that was taken out of it, or lies
 *  under none of its prefixes now. */
// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
export function takeOut(
  tx: Transaction,
  followed: string,
  { listings, under }: Extract<FollowSubject, { readonly of: "policy_portal" }>,
): void {
  const pages = listings.map(keyOf);
  const [last] = runIn(tx, sql`SELECT MAX(reading) AS reading FROM ${READING} WHERE followed = ${followed}`);
  for (const { n, address, page_key } of runIn(
    tx,
    sql`SELECT n, address, page_key FROM ${LISTED} WHERE followed = ${followed} AND listed = 1`,
  ))
    if (!pages.includes(String(page_key)) || !isUnder(String(address), under))
      runIn(tx, sql`UPDATE ${LISTED} SET listed = 0, gone = ${Number(last?.reading ?? 0)} WHERE n = ${Number(n)}`);
}

/** Forgets what a listing page that is expunged named: an address may say as much as a page does. Where another page
 *  lists the same, it is listed since the first of the two did, so that nobody is told of it anew. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function forgetListed(tx: Transaction, document: string): void {
  for (const { followed, address_key, since, reading } of runIn(
    tx,
    sql`DELETE FROM ${LISTED} WHERE document = ${document} RETURNING followed, address_key, since, reading, listed`,
  ))
    runIn(
      tx,
      sql`UPDATE ${LISTED} SET since = ${since ?? null}, reading = ${reading ?? null} WHERE followed = ${followed ?? null} AND address_key = ${address_key ?? null} AND reading > ${reading ?? null}`,
    );
}

/** Keeps what a listing page lists now, and since when it lists each. */
export function noteListed(tx: Transaction, followed: string, look: Row, { entries, tellsGone }: ListingRead): void {
  const [page, reading, document] = [String(look.address_key), Number(look.reading), String(look.document)];
  const at = String(look.at);
  for (const [key, { address }] of entries) {
    const [held] = runIn(
      tx,
      sql`SELECT n, listed FROM ${LISTED} WHERE followed = ${followed} AND address_key = ${key} AND page_key = ${page}`,
    );
    if (held === undefined)
      runIn(
        tx,
        sql`INSERT INTO ${LISTED} (followed, address, address_key, page_key, document, since, reading) VALUES (${followed}, ${address}, ${key}, ${page}, ${document}, ${at}, ${reading})`,
      );
    else if (isSet(held.listed))
      runIn(tx, sql`UPDATE ${LISTED} SET document = ${document} WHERE n = ${Number(held.n)}`);
    else
      runIn(
        tx,
        sql`UPDATE ${LISTED} SET document = ${document}, since = ${at}, reading = ${reading}, listed = 1, gone = NULL WHERE n = ${Number(held.n)}`,
      );
  }
  if (!tellsGone) return;
  for (const { n, address_key } of runIn(
    tx,
    sql`SELECT n, address_key FROM ${LISTED} WHERE followed = ${followed} AND page_key = ${page} AND listed = 1`,
  ))
    if (!entries.has(String(address_key)))
      runIn(tx, sql`UPDATE ${LISTED} SET listed = 0, gone = ${reading} WHERE n = ${Number(n)}`);
}

/** The documents held at an address that a call may see, the last served first. */
const heldAt = (state: FollowingState, ctx: CallContext, address: string): InformationId | null =>
  documentsAt(state.given.capturing, address).find((document) => seesDocument(state, ctx, document)) ?? null;

/** How many addresses a reading found newly listed of which the call sees no copy: no page of the portal listed them as
 *  that reading began. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function newlyListed(state: FollowingState, ctx: CallContext, followed: string, reading: number): number {
  const rows = state.rows(
    sql`SELECT address FROM ${LISTED} l WHERE followed = ${followed} AND reading = ${reading} AND listed = 1 AND NOT EXISTS (SELECT 1 FROM ${LISTED} o WHERE o.followed = l.followed AND o.address_key = l.address_key AND o.reading < ${reading} AND (o.listed = 1 OR o.gone >= ${reading})) GROUP BY address_key`,
  );
  return rows.filter(({ address }) => heldAt(state, ctx, String(address)) === null).length;
}

type Asked = {
  readonly follow: string;
  readonly which: "listed" | "not_held" | "gone";
  readonly after: string | null;
  readonly limit: number;
};

/** The entries of a portal, each once: by the page that has listed it longest, or, of one listed no longer, that listed
 *  it last. The latest listed come first. */
const entriesOf = (state: FollowingState, followed: string, isGone: boolean, before: number): readonly Row[] =>
  state.rows(
    isGone
      ? sql`SELECT * FROM (SELECT *, MAX(n) AS place FROM ${LISTED} l WHERE followed = ${followed} AND NOT EXISTS (SELECT 1 FROM ${LISTED} o WHERE o.followed = l.followed AND o.address_key = l.address_key AND o.listed = 1) GROUP BY address_key) WHERE place < ${before} ORDER BY place DESC`
      : sql`SELECT * FROM (SELECT *, MIN(reading * 1000000000 + n) AS place FROM ${LISTED} WHERE followed = ${followed} AND listed = 1 GROUP BY address_key) WHERE place < ${before} ORDER BY place DESC`,
  );

// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
export async function portalEntries(
  state: FollowingState,
  ctx: CallContext,
  { follow, which, after, limit }: Asked,
): Promise<Outcome<FollowingPage<PortalEntry>, FollowUnknown | NotOfThatKind | PositionMalformed>> {
  const row = seenFollowed(state, ctx, follow, "follow");
  if (row === null) return refuse("follow_unknown");
  const subject = subjectOf(row);
  if (subject.of !== "policy_portal") return refuse("not_of_that_kind");
  const from = after === null ? Number.MAX_SAFE_INTEGER : state.orderOf(after);
  if (from === null) return refuse("position_malformed");
  const page = pageOf(
    entriesOf(state, follow, which === "gone", from),
    limit,
    (one) => {
      const held = heldAt(state, ctx, String(one.address));
      if (which === "not_held" && held !== null) return null;
      return seesDocument(state, ctx, String(one.document)) ? { one, held } : null;
    },
    ({ place }) => state.shown(Number(place)),
  );
  const words = await wordsIn(state, ctx, follow, subject.under, page.items);
  const items = page.items.map(
    ({ one, held }): PortalEntry => ({
      address: String(one.address),
      words: words(one),
      listing: String(one.document) as InformationId,
      listed: isSet(one.listed),
      since: instantIn(one.since),
      held,
    }),
  );
  return accept({ items, next: page.next, paused: pauseNow(state) });
}

/** The words of the links to some entries, quoted from the listings that hold them, which are read once each. */
async function wordsIn(
  state: FollowingState,
  ctx: CallContext,
  followed: string,
  under: readonly string[],
  items: readonly { readonly one: Row }[],
): Promise<(entry: Row) => string | null> {
  const listings = new Map<string, ListingRead | null>();
  for (const { one } of items) {
    const document = String(one.document);
    if (listings.has(document)) continue;
    const look = state.row(
      sql`SELECT address, moved_to FROM ${LOOK} WHERE followed = ${followed} AND document = ${document} ORDER BY look DESC LIMIT 1`,
    );
    const base = String(look?.moved_to ?? look?.address ?? one.address);
    const read =
      readable(state, ctx, document) === null ? await listingIn(state, ctx, document, base, under) : "not_readable";
    listings.set(document, typeof read === "string" ? null : read);
  }
  return (entry) => listings.get(String(entry.document))?.entries.get(String(entry.address_key))?.words ?? null;
}
