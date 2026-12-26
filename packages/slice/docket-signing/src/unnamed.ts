// The entries of a public docket, from before a team's copy was put back, of which nothing here says who placed them or
// of what: they became public after this package's tables were read into the copy. What each may list or answer, so that
// nothing is signed a second time unawares. In a team that never put a copy back there are none.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { type FilingFits, type FilingId, filingsFitting } from "@civicsmith/slice-docket";
import { docketEntryAt, type EntryBody, type PublishedEntry, putBackAt } from "@civicsmith/slice-public-docket";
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

/** By which of its docket's entries each filing of a case may be listed already, though nothing says so. */
export function mayBeListed(state: State, of: Id<"CASE">): ReadonlyMap<FilingId, readonly number[]> {
  const entries = new Map<FilingId, number[]>();
  for (const { entry, fit } of unnamedOn(state, of))
    for (const { filing } of fit) entries.set(filing, [...(entries.get(filing) ?? []), entry.entry]);
  return entries;
}

/** When the last disclosure of a case that is held here was published, on whichever edition, from before a copy was put
 *  back, of which nothing here says what of what is owed it answered, if anything; `null` for none. An entry answers for
 *  its whole case (`answeredOn`), so one on an earlier edition counts. It may have answered what there was by then, and
 *  nothing that came later. What one answered is kept in a table of its own, which may have been read into the copy
 *  before the row of its placing was. */
export function lastUntold(state: State, of: Id<"CASE">): Instant | null {
  const at = putBackAt(state.given.publicDocket);
  if (at === null) return null;
  const unsaid = state
    .rows(
      sql`SELECT entry FROM ${PLACED} WHERE case_id = ${of} AND place = 'disclosure' AND placing NOT IN (SELECT placing FROM ${ANSWERED})`,
    )
    .flatMap((row) => {
      const entry = docketEntryAt(state.given.publicDocket, of, Number(row.entry));
      return entry.ok ? [entry.value] : [];
    });
  let last: Instant | null = null;
  for (const { kind, takenBack, publishedAt } of [...unsaid, ...unnamedOn(state, of).map((one) => one.entry)]) {
    if (kind !== "disclosure" || takenBack !== null) continue;
    if (compareInstants(publishedAt, at) <= 0 && (last === null || compareInstants(publishedAt, last) > 0))
      last = publishedAt;
  }
  return last;
}
/** Whether something that came at an instant, `null` where that isn't known, may be what such a disclosure answered. */
export const mayAnswer = (untold: Instant | null, came: Instant | null): boolean =>
  untold !== null && (came === null || compareInstants(came, untold) <= 0);
