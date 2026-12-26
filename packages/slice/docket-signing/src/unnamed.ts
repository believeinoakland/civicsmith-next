// The entries of a public docket, from before a team's copy was put back, of which nothing here says who placed them or
// of what: they became public after this package's tables were read into the copy. What each may list or answer, so that
// nothing is signed a second time unawares. In a team that never put a copy back there are none.
import { compareInstants, type Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { type FilingFits, type FilingId, filingsFitting } from "@civicsmith/slice-docket";
import {
  docketEntryAt,
  type EditionRef,
  type EntryBody,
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
 *  answers nothing. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export function unnamedOn(state: State, of: Id<"CASE">): readonly Unnamed[] {
  const at = putBackAt(state.given.publicDocket);
  if (at === null) return [];
  const named = new Set(state.rows(sql`SELECT entry FROM ${PLACED} WHERE case_id = ${of}`).map((row) => row.entry));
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
 *  be listed by no other of them. */
export function listedBy(
  unnamed: readonly Unnamed[],
): readonly { readonly entry: PublishedEntry; readonly filing: FilingId }[] {
  return unnamed.flatMap(({ entry, fit }) => {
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

/** Whether a disclosure stands on an edition's docket, from before a copy was put back, of which nothing here says what
 *  of what is owed it answered, if anything. What one answered is kept in a table of its own, which may have been read
 *  into the copy before the row of its placing was. */
export function mayBeAnswered(state: State, { case: of, edition }: EditionRef): boolean {
  const at = putBackAt(state.given.publicDocket);
  if (at === null) return false;
  const isOf = ({ kind, says, takenBack, publishedAt }: PublishedEntry): boolean =>
    kind === "disclosure" &&
    says.entry.edition === edition &&
    takenBack === null &&
    compareInstants(publishedAt, at) <= 0;
  const unsaid = state.rows(
    sql`SELECT entry FROM ${PLACED} WHERE case_id = ${of} AND place = 'disclosure' AND placing NOT IN (SELECT placing FROM ${ANSWERED})`,
  );
  return (
    unsaid.some((row) => {
      const entry = docketEntryAt(state.given.publicDocket, of, Number(row.entry));
      return entry.ok && isOf(entry.value);
    }) || unnamedOn(state, of).some(({ entry }) => isOf(entry))
  );
}
