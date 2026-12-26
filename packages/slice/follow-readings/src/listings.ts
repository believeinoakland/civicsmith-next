// What a policy portal lists: the entries of its listing pages that lie under the prefixes followed. Which entry is
// listed, and since when, is kept as each version of a page is judged; its words are read from the page when asked for.
import { pageBounds, readListing } from "@civicsmith/found-html-capture";
import { documentsAt } from "@civicsmith/intake-capture";
import { readPublicAddress } from "@civicsmith/intake-fetch";
import { heldLater } from "@civicsmith/intake-gathering";
import { keptFrom } from "@civicsmith/intake-text";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { addressKey, OPERATIONS_PAGE_MAX } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { markupOf, over, type Unread, unread, whileReadable } from "./files.ts";
import type { LookKept } from "./looks.ts";
import { followedSeen, pauseNow, placeAfter, positionAt, runIn, type State } from "./state.ts";
import { isPolicyOf } from "./subjects.ts";
import { ADDRESS, LOOK, PORTAL, READING } from "./tables.ts";
import { accept, limitOf, refuse } from "./values.ts";

/** One policy that a listing page links to: its address, the form it is compared in, the words of its link, and where it
 *  stands among all that the page links to. */
export type Listed = {
  readonly address: string;
  readonly form: string;
  readonly words: string | null;
  readonly place: number;
};
type Portal = Extract<C.FollowSubject, { of: "policy_portal" }>;

/** Reads what a listing page lists of a portal: each policy once, however often it is linked to; and whether more may
 *  have been listed, the file having been cut short. */
// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
export async function listingOf(
  state: State,
  ctx: CallContext,
  portal: Portal,
  followed: string,
  document: string,
): Promise<{ readonly ok: true; readonly entries: readonly Listed[]; readonly endless: boolean } | Unread> {
  const read = await markupOf(state, ctx, document, pageBounds.bytes.bound);
  if (!read.ok) return read;
  const listing = readListing({ text: read.text, base: servedFrom(state, followed, document) });
  if (!listing.ok) return "bound" in listing ? over(listing.size, listing.bound) : unread("no_rows");
  // An index lists more sitemaps and no document.
  if (listing.form === "sitemap_index") return unread("no_rows");
  const isPolicy = isPolicyOf(portal);
  const entries = new Map<string, Listed>();
  for (const [place, { url, text }] of listing.entries.entries()) {
    const form = addressKey(url);
    if (!isPolicy(form) || !readPublicAddress(url).ok) continue;
    const held = entries.get(form);
    // Of several links to one policy the first that has words speaks for it.
    if (held === undefined || (held.words === null && text !== null))
      entries.set(form, { address: url, form, words: text, place });
  }
  return { ok: true, entries: [...entries.values()], endless: listing.endless };
}

/** The address at which a page was served to something followed, against which what it links to resolves. */
function servedFrom(state: State, followed: string, document: string): string {
  const [row] = state.rows(
    sql`SELECT coalesce(l.moved_to, a.address) AS served FROM ${LOOK} l JOIN ${ADDRESS} a ON a.n = l.address
        WHERE l.followed = ${followed} AND l.document = ${document} ORDER BY l.at DESC, l.n DESC LIMIT 1`,
  );
  return String(row?.served ?? "");
}

/** Reads what a listing page's version lists, for the prefixes that the portal names now, and answers what writes it, in
 *  the transaction that judges the look. A page that lists nothing at all denies nothing, since an outage looks the
 *  same. */
export async function takeListing(
  state: State,
  ctx: CallContext,
  portal: Portal,
  look: LookKept,
  document: string,
): Promise<(tx: Transaction) => void> {
  const { followed } = look;
  const read = await listingOf(state, ctx, portal, followed, document);
  const { entries, endless } = read.ok ? read : { entries: [], endless: true };
  const { at } = look.look;
  return (tx) => {
    runIn(tx, sql`UPDATE ${ADDRESS} SET again = 0 WHERE n = ${look.address}`);
    if (entries.length === 0) return;
    const [reading] = runIn(tx, sql`SELECT began FROM ${READING} WHERE reading = ${look.reading}`);
    for (const { address, form, place } of entries) {
      // Another page of the portal lists it already, or did until this very reading, in which it only changed its page.
      const [elsewhere] = runIn(
        tx,
        sql`SELECT min(since) AS since FROM ${PORTAL} WHERE followed = ${followed} AND form = ${form} AND listing <> ${look.address}
            AND (listed = 1 OR gone >= ${String(reading?.began)})`,
      );
      const since = String(elsewhere?.since ?? at);
      runIn(
        tx,
        sql`INSERT INTO ${PORTAL} (followed, listing, address, form, document, place, listed, since)
            VALUES (${followed}, ${look.address}, ${address}, ${form}, ${document}, ${place}, 1, ${since})
            ON CONFLICT (followed, listing, form) DO UPDATE SET address = excluded.address, document = excluded.document, place = excluded.place,
            since = CASE WHEN listed = 1 THEN since ELSE excluded.since END, listed = 1, gone = NULL`,
      );
    }
    if (endless) return;
    runIn(
      tx,
      sql`UPDATE ${PORTAL} SET listed = 0, gone = ${at} WHERE followed = ${followed} AND listing = ${look.address} AND listed = 1
          AND form NOT IN (SELECT value FROM json_each(${JSON.stringify(entries.map(({ form }) => form))}))`,
    );
  };
}

// ---- what a call is told ----

/** One policy as a call sees it, before its words are read. */
type Entry = Omit<C.PortalEntry, "words" | "held" | "later"> & { readonly form: string; readonly place: number };

/** Each policy that a portal lists or listed, once, by the pages that the call sees: listed where one of them does, since
 *  the first of those did; else by the page that listed it last. */
export function entriesOf(state: State, ctx: CallContext, followed: string): readonly Entry[] {
  const seen = new Map<string, boolean>();
  const sees = (document: string): boolean => {
    const held = seen.get(document) ?? heldAndVisible(state.given.record, ctx, document as Id<string>).ok;
    seen.set(document, held);
    return held;
  };
  const byForm = new Map<string, Entry>();
  for (const row of state.rows(sql`SELECT * FROM ${PORTAL} WHERE followed = ${followed} ORDER BY listed DESC, n`)) {
    if (!sees(String(row.document))) continue;
    const entry: Entry = {
      address: String(row.address),
      listing: String(row.document) as Entry["listing"],
      listed: Number(row.listed) === 1,
      since: String(row.since) as Instant,
      form: String(row.form),
      place: Number(row.place),
    };
    const held = byForm.get(entry.form);
    const isBetter =
      held === undefined ||
      (held.listed === entry.listed && (entry.listed ? entry.since < held.since : entry.since > held.since));
    if (isBetter) byForm.set(entry.form, entry);
  }
  return [...byForm.values()];
}
/** The document held at an address that a call may see, the last served first. */
export const heldAt = (state: State, ctx: CallContext, address: string): C.PortalEntry["held"] =>
  documentsAt(state.given.capturing, address).find((one) => heldAndVisible(state.given.record, ctx, one).ok) ?? null;

type EntriesAsked = {
  readonly follow: string;
  readonly which: "listed" | "not_held" | "gone";
  readonly after: string | null;
  readonly limit: number;
};
/** Where an entry stands in the order, the latest listed first; its address holds none but one-byte characters here. */
const placeOf = ({ since, address }: Entry): string => JSON.stringify([since, encodeURIComponent(address)]);
const isAfter = (entry: Entry, [since, address]: readonly [string, string]): boolean =>
  entry.since < since || (entry.since === since && encodeURIComponent(entry.address) > address);

// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
// canon:b7098j — What a search or a standing request finds is listed, not brought in, where the team holds the same data in a later or more final state
export async function entriesRun(state: State, ctx: CallContext, { follow, which, after, limit }: EntriesAsked) {
  const one = followedSeen(state, ctx, follow);
  if (one === null) return refuse("follow_unknown");
  const { reads } = one;
  if (reads.of !== "policy_portal") return refuse("not_of_that_kind");
  const list = `entries\n${follow}\n${which}`;
  const from = placeAfter(state, list, after);
  if (!from.ok) return from;
  const start = from.value === null ? null : (JSON.parse(from.value) as readonly [string, string]);
  const ordered = entriesOf(state, ctx, follow)
    .filter((entry) => entry.listed === (which !== "gone") && (start === null || isAfter(entry, start)))
    .sort((a, b) => (isAfter(b, [a.since, encodeURIComponent(a.address)]) ? -1 : 1));
  const most = limitOf(limit, OPERATIONS_PAGE_MAX);
  const page: { readonly entry: Entry; readonly held: C.PortalEntry["held"] }[] = [];
  let next: string | null = null;
  for (const entry of ordered) {
    const held = heldAt(state, ctx, entry.address);
    if (which === "not_held" && held !== null) continue;
    const last = page.at(-1);
    if (page.length === most && last !== undefined) {
      next = positionAt(state, list, placeOf(last.entry));
      break;
    }
    page.push({ entry, held });
  }
  const words = new Map<string, ReadonlyMap<number, string | null>>();
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  const keptIn = keptFrom(state.given.text, ctx);
  let isLeftOut = false;
  for (const listing of new Set(page.map(({ entry }) => entry.listing))) {
    if (keptIn(listing) !== null) {
      isLeftOut = true;
      continue;
    }
    const read = await whileReadable(() => listingOf(state, ctx, reads, follow, listing));
    // The words of a page that is out of use for now are told once it is back.
    words.set(
      listing,
      new Map(read === "later" || !read.ok ? [] : read.entries.map((each) => [each.place, each.words])),
    );
  }
  const items: C.PortalEntry[] = [];
  for (const { entry, held } of page) {
    const { form: _, place, ...told } = entry;
    const said = words.get(entry.listing)?.get(place) ?? null;
    const later = held === null && said !== null ? await heldLater(state.given.gathering, ctx, said) : null;
    items.push({ ...told, words: said, held, later });
  }
  const told = { items, next, paused: pauseNow(state) };
  return accept(isLeftOut ? { ...told, membersOnly: true as const } : told);
}
