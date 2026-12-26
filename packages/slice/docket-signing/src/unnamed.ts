// The entries of a public docket, from before a team's copy was put back, of which nothing here says who placed them or
// of what: they became public after this package's tables were read into the copy. What each may list or answer, so that
// nothing is signed a second time unawares. In a team that never put a copy back there are none.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { type FilingFits, type FilingId, filingsFitting } from "@civicsmith/slice-docket";
import {
  docketEntryAt,
  type EntryBody,
  numbersOf,
  type PublishedEntry,
  putBackAt,
} from "@civicsmith/slice-public-docket";
import { entriesOf } from "./entries.ts";
import type { State } from "./state.ts";
import { ANSWERED, PLACED } from "./tables.ts";

/** The kinds of entry that list a filing, a disclosure among them, which an owner may have written instead. */
const LISTS: ReadonlySet<EntryBody["kind"]> = new Set([
  "response",
  "statement",
  "reaction",
  "receipt",
  "response_withdrawn",
  "outcome",
  "disclosure",
]);

type Fit = { readonly filing: FilingId; readonly fits: FilingFits };
export type Unnamed = { readonly entry: PublishedEntry; readonly fit: readonly Fit[] };

/** The entries of a case's docket that nothing names, each with the filings it may list. One taken back since lists and
 *  answers nothing. One that is known to have answered something is an owner's own, and lists no filing: the copy may
 *  have read what it answered after it read who placed it. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export function unnamedOn(state: State, of: Id<"CASE">): readonly Unnamed[] {
  const at = putBackAt(state.given.publicDocket);
  if (at === null) return [];
  const named = new Set(
    state
      .rows(
        sql`SELECT entry FROM ${PLACED} WHERE case_id = ${of} UNION SELECT entry FROM ${ANSWERED} WHERE case_id = ${of}`,
      )
      .map((row) => row.entry),
  );
  const unnamed: Unnamed[] = [];
  for (const entry of entriesOf(state, of)) {
    if (!LISTS.has(entry.kind) || entry.takenBack !== null || named.has(entry.entry)) continue;
    if (compareInstants(entry.publishedAt, at) > 0) continue;
    const { listed, fit } = filingsFitting(state.given.docket, state.given.whole(), of, entry.entry);
    if (listed === null) unnamed.push({ entry, fit });
  }
  return unnamed;
}

const mayBe = ({ fits }: Fit): boolean => fits !== "stated_otherwise";
/** Which filing each of these lists, where one alone may be it and fits by all that the entry carries, and that one may
 *  be listed by no other of them. Of a disclosure it is never said: an owner may have written the same words themselves,
 *  to answer something else that is owed. */
export function listedBy(
  unnamed: readonly Unnamed[],
): readonly { readonly entry: PublishedEntry; readonly filing: FilingId }[] {
  return unnamed.flatMap(({ entry, fit }) => {
    if (entry.kind === "disclosure") return [];
    const [one, ...more] = fit.filter(mayBe);
    if (one === undefined || more.length > 0 || one.fits !== "as_stated") return [];
    const { filing } = one;
    const claims = unnamed.filter((other) => other.fit.some((its) => its.filing === filing && mayBe(its)));
    return claims.length === 1 ? [{ entry, filing }] : [];
  });
}

/** How many entries of which nothing is known are named to an owner. */
const LOST_NAMED = 100;
/** The entries of a case that became public and that this copy lacks, but for those known here to have answered
 *  something: `placed`, those that it says were placed, as each table is read into a copy at a moment of its own;
 *  `unknown`, the numbers of those that an owner found or that are missing before the last, the last `LOST_NAMED` of
 *  them, of which nothing is known; and `isCompared`, `false` until an owner has said whether there are any. All of them
 *  were public before the copy was put back. */
// canon:8ghvb1 — Undetermined is a first-class answer
function lostOn(state: State, of: Id<"CASE">) {
  const held = new Set<number>();
  for (const { entry } of entriesOf(state, of)) held.add(entry);
  const placed = state
    .rows(sql`SELECT entry, filing FROM ${PLACED} WHERE case_id = ${of}`)
    .filter((row) => !held.has(Number(row.entry)));
  const answered = state.rows(sql`SELECT entry FROM ${ANSWERED} WHERE case_id = ${of}`);
  const known = new Set([...held, ...[...placed, ...answered].map((row) => Number(row.entry))]);
  const stand = numbersOf(state.given.publicDocket, of);
  const unknown: number[] = [];
  // From the last down, so that a number an owner mistyped costs no more than the rest.
  if (stand.numbers === "later_lost")
    for (let one = Math.max(stand.entry, ...held); one > 0 && unknown.length < LOST_NAMED; one--)
      if (!known.has(one)) unknown.unshift(one);
  return { placed, unknown, isCompared: stand.numbers !== "to_compare" };
}
/** Says of a filing of a case by which of its docket's entries it may be listed already, though nothing says so: one held
 *  here that it fits, or one that this copy lacks, where the filing waited by the time the copy was put back. `since` is
 *  when it came to wait, `null` where that isn't known. */
export function mayBeListed(
  state: State,
  of: Id<"CASE">,
): (filing: FilingId, since: Instant | null) => readonly number[] {
  const at = putBackAt(state.given.publicDocket);
  if (at === null) return () => [];
  const unnamed = unnamedOn(state, of);
  const { placed, unknown } = lostOn(state, of);
  return (filing, since) => {
    const fitting = unnamed
      .filter(({ fit }) => fit.some((one) => one.filing === filing))
      .map(({ entry }) => entry.entry);
    const saidOf = placed.filter((row) => row.filing === filing).map((row) => Number(row.entry));
    const lost = since === null || compareInstants(since, at) <= 0 ? unknown : [];
    return [...fitting, ...saidOf, ...lost].sort((a, b) => a - b);
  };
}

/** When the last disclosure of a case was published, on whichever edition, from before a copy was put back, of which
 *  nothing here says what of what is owed it answered, if anything; `null` for none. An entry answers for its whole case
 *  (`answeredOn`), so one on an earlier edition counts. It may have answered what there was by then, and nothing that
 *  came later. What one answered is kept in a table of its own, which may have been read into the copy before the row of
 *  its placing was. While an entry may be public that this copy lacks and nothing is known of, it is when the copy was
 *  put back. */
export function lastUntold(state: State, of: Id<"CASE">): Instant | null {
  const at = putBackAt(state.given.publicDocket);
  if (at === null) return null;
  const { unknown, isCompared } = lostOn(state, of);
  if (!isCompared || unknown.length > 0) return at;
  const unsaid = state
    .rows(
      sql`SELECT entry, placed_at FROM ${PLACED} WHERE case_id = ${of} AND place = 'disclosure' AND placing NOT IN (SELECT placing FROM ${ANSWERED})`,
    )
    .flatMap((row): readonly Instant[] => {
      const entry = docketEntryAt(state.given.publicDocket, of, Number(row.entry));
      if (!entry.ok) return [String(row.placed_at) as Instant];
      return entry.value.takenBack === null ? [entry.value.publishedAt] : [];
    });
  const unnamed = unnamedOn(state, of).flatMap(({ entry }) => (entry.kind === "disclosure" ? [entry.publishedAt] : []));
  let last: Instant | null = null;
  for (const one of [...unsaid, ...unnamed])
    if (compareInstants(one, at) <= 0 && (last === null || compareInstants(one, last) > 0)) last = one;
  return last;
}
/** Whether something that came at an instant, `null` where that isn't known, may be what such a disclosure answered. */
export const mayAnswer = (untold: Instant | null, came: Instant | null): boolean =>
  untold !== null && (came === null || compareInstants(came, untold) <= 0);
