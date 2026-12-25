// What a look found, judged against the version served just before it. Nothing in a new document is read until its file
// is released. What is worked out here is written by `settling.ts`.
import { boundOf } from "@civicsmith/found-runtime-limits";
import { transportOf } from "@civicsmith/intake-capture";
import { compareCaptures } from "@civicsmith/intake-interpretation";
import { heldDocuments } from "@civicsmith/intake-review";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { Found, FoundChanged } from "@civicsmith/slice-operations";
import type { FollowSubject, RowCounts, RowsUnread } from "../contract.ts";
import { judgePages, type Leads, leadsOf, type Page, pageIn, type Ref, type What } from "./body.ts";
import { partsOf, readable, waiting } from "./bytes.ts";
import { servedBefore } from "./counting.ts";
import { registerIn } from "./court.ts";
import { asRows, type ListingRead, listingIn, listsAny } from "./portal.ts";
import { countDifferences, type NoRows } from "./rows/compare.ts";
import { type Differences, listingDifferences, registerDifferences } from "./rows/listed.ts";
import { readRows } from "./rows/read.ts";
import { Unreadable } from "./rows/source.ts";
import { type Rows, RowsBroken, RowTooLong } from "./rows/values.ts";
import { subjectOf } from "./schedule.ts";
import { withShelf } from "./shelving.ts";
import { isPolicy } from "./sight.ts";
import type { FollowingState } from "./state.ts";
import { LOOK, STEP } from "./tables.ts";
import { at, jsonOrNull, msOf, textOrNull } from "./values.ts";

/** A judgment of a document a look met: what was found; the version it was judged against; the counts of its rows, or why
 *  there are none; whether it is an archive's copy no newer than that version; and what its page leads to. */
export type Judged = {
  readonly found: Found;
  readonly before: string | null;
  readonly counted: RowCounts | { readonly why: RowsUnread } | null;
  readonly isOlder: boolean;
  readonly leads: Leads | null;
  readonly listing: ListingRead | null;
  /** Whether what the address was read for is had, so that the reading may be whole. */
  readonly isRead: boolean;
};

/** A finding about nothing that was read. */
export const only = (found: Found, before: string | null = null): Judged => ({
  found,
  before,
  counted: null,
  isOlder: false,
  leads: null,
  listing: null,
  isRead: false,
});

/** The address of a reading that a look is of. */
export function stepOf(state: FollowingState, reading: number, place: number): { what: What; ref: Ref | null } {
  const row = state.row(sql`SELECT what, ref FROM ${STEP} WHERE reading = ${reading} AND place = ${place}`);
  return { what: String(row?.what ?? "page") as What, ref: jsonOrNull<Ref>(row?.ref) };
}

type Compared = { readonly found: Found; readonly counted: Judged["counted"] };
type Changed = FoundChanged["judged"];
const changed = (judged: Changed, counted: Judged["counted"] = null): Compared => ({
  found: { found: "changed", judged, significance: null, changes: [] },
  counted,
});

/** How rows that differ are judged: only added, one gone or reading otherwise, or some that nothing can be told of. */
// canon:e7asd4 — How a follow's reads are taken and handed on
// canon:k96jgc — Following watches and captures, and never says what a change means
export const judgeRows = ({ removed, changed: altered, undetermined }: RowCounts): Changed =>
  removed + altered > 0 ? "changed" : undetermined > 0 ? "undetermined" : "routine";

/** What moved between two versions in use, as the package that reads them says. */
async function comparedWhole(
  state: FollowingState,
  ctx: CallContext,
  before: string,
  after: string,
  since: Instant,
): Promise<Found> {
  const answer = await call(state.given.ops, ctx, compareCaptures, { before, after });
  if (!answer.ok) {
    switch (answer.code) {
      case "text_waiting":
      case "reading_under_way":
      case "files_unavailable":
        return waiting("reading", since);
      case "document_not_in_use":
        return readable(state, ctx, after) ?? readable(state, ctx, before) ?? waiting("reading", since);
      case "document_unknown":
      case "nothing_captured":
        return { found: "indeterminate", why: "version_removed" };
      // One whose address was cut back is compared by its bytes alone.
      case "addresses_differ":
        return changed("undetermined").found;
      default:
        throw new TypeError(`following: two versions were not compared (${answer.code})`);
    }
  }
  const { verdict, significance, changes } = answer.value;
  switch (verdict) {
    case "identical":
      return { found: "unchanged", by: "same_bytes" };
    // canon:2x3pt2 — When only machinery moved the answer is "unchanged", when only furniture moved "restyled", and both are confirmations
    case "unchanged":
      return { found: "unchanged", by: "only_machinery" };
    case "restyled":
      return { found: "unchanged", by: "only_surroundings" };
    case "unwatchable":
      return { found: "indeterminate", why: "shell" };
    default: {
      const counts = new Map<string, number>();
      for (const { type } of changes) counts.set(type, (counts.get(type) ?? 0) + 1);
      const counted = [...counts].map(([kind, count]) => ({ kind, count })) as unknown as FoundChanged["changes"];
      return { found: "changed", judged: verdict, significance, changes: counted };
    }
  }
}

/** The rows of a document as a dataset, or why there are none. */
export async function datasetIn(
  state: FollowingState,
  ctx: CallContext,
  document: string,
  key: string,
): Promise<Rows | RowsUnread> {
  const rows = await readRows(partsOf(state, ctx, document), boundOf("reading", "window_bytes"), key);
  return rows ?? "no_rows";
}

/** Has two versions' rows read, answering why where a file or a row of it cannot be. */
export async function orWhy<T>(read: () => Promise<T | RowsUnread>): Promise<T | RowsUnread> {
  try {
    return await read();
  } catch (error) {
    // canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
    if (error instanceof RowTooLong) return "over_limit";
    if (error instanceof RowsBroken) return "no_rows";
    if (error instanceof Unreadable) return "not_readable";
    throw error;
  }
}

/** The digests of the files of two documents, by which their rows are told apart. */
export function filesOf(
  state: FollowingState,
  ctx: CallContext,
  before: string,
  after: string,
): readonly [string, string] {
  const [one, other] = heldDocuments(state.given.reviewing, ctx, [before, after] as unknown as Id<string>[]);
  return [String(one?.capture ?? before), String(other?.capture ?? after)];
}

/** What two versions come to by their rows: the counts, and whether those tell of the rows meant; why there are none;
 *  or `null` for what has no rows. */
type Compare = RowsUnread | NoRows | { readonly counts: RowCounts; readonly isTold: boolean } | null;

/** The rows two versions of a subject differ in, or why that cannot be told. Every difference is given to nobody but
 *  counted, since a dataset may differ in millions. */
async function rowsCompared(
  state: FollowingState,
  ctx: CallContext,
  subject: FollowSubject,
  {
    before,
    after,
    bases,
  }: { readonly before: string; readonly after: string; readonly bases: readonly [string, string] },
): Promise<Compare> {
  const counts = (told: Differences | RowsUnread | NoRows): Compare =>
    typeof told === "string" ? told : { counts: told.counts, isTold: true };
  /** What two readings are set against each other by, or why one of them has no rows to set. */
  const both = <T>(one: T | RowsUnread, other: T | RowsUnread, compare: (a: T, b: T) => Compare): Compare => {
    const isWhy = (read: T | RowsUnread): read is RowsUnread => typeof read === "string";
    if (isWhy(one) && isWhy(other)) return one === "no_rows" ? other : one;
    if (isWhy(one)) return one === "no_rows" ? "rows_in_one" : one;
    if (isWhy(other)) return other === "no_rows" ? "rows_in_one" : other;
    return compare(one, other);
  };
  switch (subject.of) {
    case "dataset": {
      const [one, other] = [
        await datasetIn(state, ctx, before, subject.key),
        await datasetIn(state, ctx, after, subject.key),
      ];
      if (typeof one === "string" || typeof other === "string") return both<Rows>(one, other, () => null);
      const files = filesOf(state, ctx, before, after);
      return await withShelf(state, (shelf) => countDifferences(one, other, subject.key, files, shelf));
    }
    case "register":
    case "register_query": {
      const [one, other] = [
        await registerIn(state, ctx, before, bases[0]),
        await registerIn(state, ctx, after, bases[1]),
      ];
      return both(one, other, (a, b) => counts(registerDifferences(a, b)));
    }
    case "policy_portal": {
      const [one, other] = [
        await listingIn(state, ctx, before, bases[0], subject.under),
        await listingIn(state, ctx, after, bases[1], subject.under),
      ];
      return both(one, other, (a, b) => counts(listingDifferences(asRows(a), asRows(b))));
    }
    default:
      return null;
  }
}

/** When the source last served a version, as its own fetches have it: of an archive's copy, when the archive took it.
 *  `null` where nothing says, as of a file that somebody gave. */
function servedAt(state: FollowingState, ctx: CallContext, document: string, route: "archive" | null): number | null {
  const fetches = transportOf(state.given.capturing, ctx, document as Id<string>);
  const times = (fetches.ok ? fetches.value : []).flatMap(({ through, at: when }) =>
    through.route === "archive" ? [msOf(through.archivedAt)] : route === "archive" ? [] : [msOf(when)],
  );
  return times.length === 0 ? null : Math.max(...times);
}

/** Whether what a look met is an archive's copy no newer than the version judged against, so that it says of no change.
 *  Where either date cannot be told, it is not taken for one. */
// canon:0904w6 — A fetch from an alternative source counts as a re-fetch for monitoring
// canon:vv9nz7 — When uncertain, monitoring is noisy
function isOlderCopy(state: FollowingState, ctx: CallContext, look: Row, before: string): boolean {
  if (look.route !== "archive") return false;
  const taken = servedAt(state, ctx, String(look.document), "archive");
  const met = state.row(
    sql`SELECT MAX(at_ms) AS last FROM ${LOOK} WHERE followed = ${String(look.followed)} AND address_key = ${String(look.address_key)} AND document = ${before} AND route IS NOT 'archive' AND look < ${Number(look.look)}`,
  )?.last;
  const served = met == null ? servedAt(state, ctx, before, null) : Number(met);
  return taken !== null && served !== null && taken <= served;
}

/** Where a look's document was served from, as its relative links are read. */
const baseOf = (look: Row | null, address: string): string => textOrNull(look?.moved_to) ?? address;

const lookAt = (state: FollowingState, look: Row, document: string): Row | null =>
  state.row(
    sql`SELECT * FROM ${LOOK} WHERE followed = ${String(look.followed)} AND address_key = ${String(look.address_key)} AND document = ${document} ORDER BY look DESC LIMIT 1`,
  );

/** The version a look is judged against: that served at its address just before; and for a policy nobody has looked at
 *  yet, the one its text rests on. */
// canon:jv4qyf — Identical bytes are recorded as a confirmation, and "nothing changed" is stored as evidence
const againstOf = (state: FollowingState, row: Row, look: Row): string | null =>
  servedBefore(state, String(look.followed), String(look.address_key), Number(look.look)) ??
  (isPolicy(row) ? textOrNull(row.text) : null);

/** Judges a document that a look met. */
// canon:e7asd4 — How a follow's reads are taken and handed on
export async function judge(state: FollowingState, ctx: CallContext, row: Row, look: Row): Promise<Judged> {
  const document = String(look.document);
  const before = againstOf(state, row, look);
  const since = at(Number(look.at_ms));
  const [met = null, accepted = null] = heldDocuments(
    state.given.reviewing,
    ctx,
    [document, before].filter((one) => one !== null) as Id<string>[],
  );
  if (met === null || (before !== null && accepted === null))
    return only({ found: "indeterminate", why: "version_removed" }, before);
  // canon:k02as2 — A shell's match never reads "unchanged"
  // canon:ah7554 — A shell with stable bytes and absent content is "unwatchable", and a check on a shell grades no change
  if (met.page?.shell === true || accepted?.page?.shell === true)
    return only({ found: "indeterminate", why: "shell" }, before);
  // Looks at one address are judged in the order they were made.
  const earlier = state.row(
    sql`SELECT 1 AS waits FROM ${LOOK} WHERE followed = ${String(look.followed)} AND address_key = ${String(look.address_key)} AND settled = 0 AND document IS NOT NULL AND look < ${Number(look.look)} LIMIT 1`,
  );
  if (earlier !== null) return only(waiting("safety_check", since), before);
  const { what, ref } = stepOf(state, Number(look.reading), Number(look.place));
  const isSame = document === before || (met.capture !== null && met.capture === accepted?.capture);
  const isRowed = what !== "page";
  const held = isSame && !isRowed ? null : readable(state, ctx, document);
  if (held !== null) return only(held, before);
  const address = baseOf(look, String(look.address));
  const subject = isPolicy(row) ? null : subjectOf(row);

  let page: Page | null = null;
  let leads: Leads | null = null;
  let listing: ListingRead | null = null;
  let isRead = true;
  if (what === "listing" && subject?.of === "policy_portal") {
    const read = await listingIn(state, ctx, document, address, subject.under);
    if (read === "not_readable") return only(waiting("safety_check", since), before);
    // A page that lists nothing, where it listed something, may be an outage's: what it listed is not told as gone.
    // canon:8ghvb1 — Undetermined is a first-class answer
    if (typeof read === "string" || (read.tellsGone && read.entries.size === 0 && listsAny(state, look)))
      isRead = false;
    else listing = read;
  } else if (isRowed && subject?.of === "body") {
    const read = await pageIn(state, ctx, document, String(look.address));
    if (read === "not_readable") return only(waiting("safety_check", since), before);
    if (read === null || read === "over_limit") isRead = false;
    else {
      page = read;
      leads = leadsOf(state, ctx, String(row.followed), subject.body, read, { ref });
    }
  }
  const told = (found: Found, counted: Judged["counted"] = null, isOlder = false): Judged => ({
    found,
    before,
    counted,
    isOlder,
    leads,
    listing,
    isRead: isRead && ["first", "unchanged", "changed"].includes(found.found),
  });
  if (before === null) return told({ found: "first" });
  if (isSame) return told({ found: "unchanged", by: "same_bytes" });
  const earlierHeld = readable(state, ctx, before);
  if (earlierHeld !== null && subject !== null)
    return told(changed("undetermined").found, subject.of === "body" ? null : { why: "not_readable" });
  if (earlierHeld !== null) return told(changed("undetermined").found);
  const isOlder = isOlderCopy(state, ctx, look, before);
  if (subject?.of === "body") {
    const was = page === null ? null : await pageIn(state, ctx, before, String(look.address));
    const kind =
      page === null || was === null || typeof was === "string" ? "undetermined" : judgePages(was.reading, page.reading);
    return told(changed(kind).found, null, isOlder);
  }
  const earlierBase = baseOf(lookAt(state, look, before), String(look.address));
  const compared =
    subject === null
      ? null
      : await orWhy(() =>
          rowsCompared(state, ctx, subject, { before, after: document, bases: [earlierBase, address] }),
        );
  if (compared === "not_readable") return only(waiting("safety_check", since), before);
  if (compared !== null && typeof compared === "object") {
    const { counts, isTold } = compared;
    return told(changed(isTold ? judgeRows(counts) : "undetermined").found, counts, isOlder);
  }
  // Where one version has rows and the other none, the two are not compared by their words: an outage served in the
  // place of a list says nothing of its rows.
  // canon:8ghvb1 — Undetermined is a first-class answer
  if (compared === "rows_in_one") return told(changed("undetermined").found, { why: "no_rows" }, isOlder);
  if (compared !== null && compared !== "no_rows" && compared !== "words_lacking")
    return told(changed("undetermined").found, { why: compared }, isOlder);
  const found = await comparedWhole(state, ctx, before, document, since);
  if (found.found === "waiting" || found.found === "indeterminate") return only(found, before);
  return told(found, compared === null || found.found !== "changed" ? null : { why: compared }, isOlder);
}
