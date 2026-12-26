// The conflicts of the record that a published finding would have to disclose today and that nothing public discloses:
// the one function that `docketOwes`, `undisclosedOf` and an entry prepared go by.
import { compareInstants, type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CaseMoment } from "@civicsmith/slice-case-facts";
import {
  type ContradictionChanged,
  type ContradictionPosition,
  conflictsToDisclose,
  contradictionsChangedAfter,
  type ToDisclose,
} from "@civicsmith/slice-contradiction";
import { docketEntryAt, type EditionRef } from "@civicsmith/slice-public-docket";
import { findingAt, type PublishedEdition, publishedEdition } from "@civicsmith/slice-publication";
import { certainlyMeant, meaningOf, placesOf, type Read, type Stated, sideKey, sidesHeld } from "./meant.ts";
import { runIn, type State } from "./state.ts";
import { ANSWERED, CONFLICTS } from "./tables.ts";
import { must } from "./values.ts";

// ---- how a conflict has stood ----

/** The changes read of the feed at a time. */
const FEED = 200;
const KEPT_AS = "contradictions";

/** How a conflict stood as it was read: it was to be disclosed; it was resolved, which is to be disclosed too where the
 *  two are held irreconcilable; or it obliged nobody. */
type Stood = "stands" | "resolved" | "not";
const stoodAs = ({ weight, state }: Pick<ContradictionChanged, "weight" | "state">): Stood =>
  state === "resolved" ? "resolved" : weight === "duty" ? "stands" : "not";
/** One change of a conflict: when it was, and how the conflict stood when the change was read, which may be later. */
type Change = { readonly candidate: string; readonly stood: Stood; readonly at: Instant; readonly read: Instant };

/** Every change the feed holds after a position. */
function* changesAfter(state: State, from: ContradictionPosition | null): Generator<ContradictionChanged> {
  let after = from;
  for (;;) {
    const { changes, next } = contradictionsChangedAfter(state.given.contradictions, after, FEED);
    yield* changes;
    if (next === null || next === after) return;
    after = next;
  }
}
const readTo = (state: State): ContradictionPosition | null => {
  const held = state.kept(KEPT_AS);
  return held === null ? null : (Number(held) as ContradictionPosition);
};

const placesIn = ({ a, b, readFrom }: ContradictionChanged): readonly string[] => [
  ...placesOf(a, readFrom.a),
  ...placesOf(b, readFrom.b),
];

/** The next changes that aren't kept yet, and what keeps them in the commit that says they were read; `null` for none. */
export function conflictsToKeep(state: State): { readonly keepIn: (tx: Transaction) => string } | null {
  const after = readTo(state);
  const { changes, next } = contradictionsChangedAfter(state.given.contradictions, after, FEED);
  const last = next ?? changes.at(-1)?.position ?? null;
  if (last === null || last === after) return null;
  const now = state.instant();
  return {
    keepIn: (tx) => {
      for (const one of changes)
        runIn(
          tx,
          sql`INSERT INTO ${CONFLICTS} (n, candidate, a, b, places, stood, at, read_at) VALUES (${one.position}, ${one.candidate}, ${sideKey(one.a)}, ${sideKey(one.b)}, ${placesIn(one).join(" ")}, ${stoodAs(one)}, ${one.at}, ${now}) ON CONFLICT (n) DO NOTHING`,
        );
      return String(last);
    },
  };
}
export const CONFLICTS_READ = KEPT_AS;

/** What is known of how conflicts stood: what is kept, and what the feed has since. */
export class Standings {
  readonly #state: State;
  readonly #since: readonly (Change & { readonly known: readonly string[] })[];
  constructor(state: State) {
    this.#state = state;
    const read = state.instant();
    this.#since = [...changesAfter(state, readTo(state))].map((one) => ({
      candidate: one.candidate,
      stood: stoodAs(one),
      at: one.at,
      read,
      known: [sideKey(one.a), sideKey(one.b), ...placesIn(one)],
    }));
  }
  /** The changes of a conflict, the first first. */
  #of(candidate: string): readonly Change[] {
    const kept = this.#state
      .rows(sql`SELECT stood, at, read_at FROM ${CONFLICTS} WHERE candidate = ${candidate} ORDER BY n`)
      .map((row: Row) => ({
        candidate,
        stood: String(row.stood) as Stood,
        at: String(row.at) as Instant,
        read: String(row.read_at) as Instant,
      }));
    return [...kept, ...this.#since.filter((one) => one.candidate === candidate)];
  }
  /** Every conflict that a side known by one of these was ever in, or one that is in one of these places. */
  withSide(keys: readonly string[], places: readonly string[]): readonly string[] {
    const kept = [
      ...keys.map((key) => sql`SELECT DISTINCT candidate FROM ${CONFLICTS} WHERE a = ${key} OR b = ${key}`),
      ...places.map((one) => sql`SELECT DISTINCT candidate FROM ${CONFLICTS} WHERE instr(places, ${one}) > 0`),
    ].flatMap((asked) => this.#state.rows(asked));
    const since = this.#since.filter(({ known }) => known.some((one) => keys.includes(one) || places.includes(one)));
    return [...new Set([...kept.map((row) => String(row.candidate)), ...since.map((one) => one.candidate)])];
  }
  /** Whether a conflict stood after each of its changes until the next: `null` where that can't be told, since a later
   *  change had come before this one was read, or since it was resolved nobody knows how. `isOwed` is whether it is to
   *  be disclosed now, `null` where that wasn't asked. */
  #spells(candidate: string, isOwed: boolean | null) {
    const changes = this.#of(candidate);
    return changes.map((one, i) => {
      const next = changes[i + 1];
      const isKnown = next === undefined || compareInstants(next.at, one.read) > 0;
      const stood = one.stood === "resolved" ? (next === undefined ? isOwed : null) : one.stood === "stands";
      return { from: one.at, to: next?.at ?? null, stood: isKnown ? stood : null };
    });
  }
  /** Since when a conflict that is to be disclosed has stood without a break, as far as that can be told. */
  since(candidate: string): Instant | null {
    let since: Instant | null = null;
    for (const spell of this.#spells(candidate, true).reverse()) {
      if (spell.stood !== true) break;
      since = spell.from;
    }
    return since;
  }
  /** Whether a conflict stood all the while between two instants; `null` where that can't be told. */
  stoodThrough(candidate: string, from: Instant, to: Instant, isOwed: boolean | null): boolean | null {
    const spells = this.#spells(candidate, isOwed);
    const met = spells.filter(
      (one) => compareInstants(one.from, to) <= 0 && (one.to === null || compareInstants(one.to, from) > 0),
    );
    const isBegun = spells[0] !== undefined && compareInstants(spells[0].from, from) <= 0;
    if (met.length === 0) return false;
    if (isBegun && met.every((one) => one.stood === true)) return true;
    return isBegun && met.every((one) => one.stood === false) ? false : null;
  }
}

// ---- what is not disclosed ----

const HOUR = 3_600_000;
/** The first and the last instant at which something dated by its instant or its day alone may have been, wherever on
 *  earth the day was. */
function around(moment: CaseMoment): readonly [Instant, Instant] {
  const written = String(moment);
  const at = Date.parse(written);
  const [before, after] = written.length === 10 ? [14 * HOUR, 36 * HOUR] : [0, written.includes(".") ? 0 : 999];
  return [instantAt(at - before, "millisecond"), instantAt(at + after, "millisecond")];
}

type Pinned = Parameters<typeof conflictsToDisclose>[2];

/** All that a finding has to disclose today, with both sides' words as the record holds them, and whether that is all of
 *  it. It is read in the context that sees everything, since what is public is so for whoever asks. It is used here to
 *  tell what the edition discloses, and leaves this file in nothing. `page` is what the call given read. */
async function allRead(state: State, pinned: Pinned, page: Page, isAll: boolean) {
  const read = new Map<string, Read>();
  const add = (items: readonly ToDisclose[]) => {
    for (const one of items) {
      const { candidate, held } = one;
      const other = "other" in one ? one.other.words : null;
      read.set(candidate, { candidate, side: held.side.side as Read["side"], words: held.side.words, other });
    }
  };
  add(page.items);
  let isWhole = page.whole;
  let after: string | null = null;
  if (isAll && page.items.every((one) => one.standing !== "unseen")) return { read: [...read.values()], isWhole };
  do {
    const next: Awaited<ReturnType<typeof conflictsToDisclose>> = await conflictsToDisclose(
      state.given.contradictions,
      state.given.whole(),
      pinned,
      after,
    );
    if (!next.ok) return { read: [...read.values()], isWhole: false };
    add(next.value.items);
    isWhole &&= next.value.whole;
    after = next.value.next;
  } while (after !== null);
  return { read: [...read.values()], isWhole };
}
type Page = Extract<Awaited<ReturnType<typeof conflictsToDisclose>>, { readonly ok: true }>["value"];

/** What an edition discloses of a finding's conflicts: those it certainly does, and all that one of its disclosures may be
 *  of. A disclosure may be of any conflict of a side it states that stood, or may have, as it was acknowledged, one
 *  settled since among them, unless the words of the other side say otherwise. One that states no other side counts only
 *  for a conflict that is known to have stood as the edition was signed. It goes by nothing that one caller sees and
 *  another doesn't. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
function disclosedByEdition(
  standings: Standings,
  { document: { document }, signedAt }: PublishedEdition,
  finding: Id<"INQ">,
  stated: readonly Stated[],
  { read, isWhole }: { readonly read: readonly Read[]; readonly isWhole: boolean },
): { readonly certain: ReadonlySet<string>; readonly possible: ReadonlySet<string> } {
  const owed = new Set(read.map((one) => one.candidate));
  const stoodAt = (candidate: string, at: CaseMoment) =>
    standings.stoodThrough(candidate, ...around(at), owed.has(candidate) || (isWhole ? false : null));
  const held = sidesHeld(document, chained(document, finding));
  const whole = new Set<string>();
  const meant = stated.map((one) => {
    const meaning = meaningOf(document, held, one, read);
    const unread = standings.withSide(meaning.keys, meaning.in).filter((candidate) => !owed.has(candidate));
    const may = [...meaning.read, ...unread].filter((of) => stoodAt(of, one.acknowledged.at) !== false);
    for (const of of meaning.whole) if (may.includes(of)) whole.add(of);
    return may;
  });
  const certain = [...certainlyMeant(meant)].filter((of) => whole.has(of) || stoodAt(of, signedAt) === true);
  return { certain: new Set(certain), possible: new Set(meant.flat()) };
}

/** The last instant at which an entry that answered something was taken back, `null` where none did; or `answered` while
 *  one stands. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export function answeredOn(
  state: State,
  of: Id<"CASE">,
  what: { readonly late: string } | { readonly finding: string; readonly candidate: string },
): Instant | "answered" | null {
  const rows =
    "late" in what
      ? state.rows(sql`SELECT entry FROM ${ANSWERED} WHERE case_id = ${of} AND late = ${what.late}`)
      : state.rows(
          sql`SELECT entry FROM ${ANSWERED} WHERE case_id = ${of} AND finding = ${what.finding} AND candidate = ${what.candidate}`,
        );
  let last: Instant | null = null;
  for (const row of rows) {
    const entry = docketEntryAt(state.given.publicDocket, of, Number(row.entry));
    // A copy put back may lack an entry that it says was placed: it was public, and nothing here says it was taken back.
    if (!entry.ok || entry.value.takenBack === null) return "answered";
    const { by } = entry.value.takenBack;
    const { publishedAt } = must(docketEntryAt(state.given.publicDocket, of, by), "a taking back");
    last = later(last, publishedAt);
  }
  return last;
}
/** The later of two instants, of which some may be none. */
export function later<T extends Instant | null>(a: Instant | null, b: T): T | Instant {
  return a !== null && (b === null || compareInstants(a, b) > 0) ? a : b;
}

/** A conflict that nothing public is known to disclose, with what the call it was read in may be told of it.
 *  `mayBeDisclosed`: a disclosure of the edition may be of it, or of another. */
export type Undisclosed = {
  readonly told: ToDisclose;
  readonly since: Instant;
  readonly mayBeDisclosed: boolean;
};
/** A page of a finding's conflicts that neither its edition nor an entry of its docket discloses, as they are read in the
 *  call given: one whose other side that call may not see is among them, and nothing here says which. */
export async function undisclosedPage(
  state: State,
  ctx: CallContext,
  ref: EditionRef,
  finding: Id<"INQ">,
  after: string | null,
): Promise<{ readonly conflicts: readonly Undisclosed[]; readonly next: string | null; readonly whole: boolean }> {
  const edition = must(publishedEdition(state.given.publication, ref), "a published edition");
  const { key } = must(findingAt(state.given.publication, ref, finding), "a finding of the edition");
  const pinned = pinnedOf(edition, finding);
  const page = await conflictsToDisclose(state.given.contradictions, ctx, pinned, after);
  if (!page.ok) {
    if (page.code === "position_malformed") throw new TypeError("docket-signing: no such position of these conflicts");
    // The question or its version is held no more, or isn't the call's to read, so nothing can be told of it.
    return { conflicts: [], next: null, whole: false };
  }
  const { items, next, whole } = page.value;
  const stated = edition.document.document.contradictions.filter((one) => one.findings.includes(key));
  const isAll = after === null && next === null;
  const all = stated.length === 0 ? null : await allRead(state, pinned, page.value, isAll);
  const standings = new Standings(state);
  const disclosed = all === null ? null : disclosedByEdition(standings, edition, finding, stated, all);
  const conflicts = items.flatMap((told): readonly Undisclosed[] => {
    const { candidate } = told;
    const answered = answeredOn(state, ref.case, { finding, candidate });
    if (disclosed?.certain.has(candidate) || answered === "answered") return [];
    const stands = later(standings.since(candidate), edition.publishedAt);
    const mayBeDisclosed = disclosed?.possible.has(candidate) ?? false;
    return [{ told, since: later(answered, stands), mayBeDisclosed }];
  });
  return { conflicts, next, whole };
}

/** A finding as its edition pins it. */
function chained({ chain }: PublishedEdition["document"]["document"], finding: Id<"INQ">) {
  const pinned = chain.find((one) => one.inquiry === finding);
  if (pinned === undefined) throw new TypeError("docket-signing: a finding is in its edition's chain");
  return pinned;
}
const pinnedOf = ({ project, document }: PublishedEdition, finding: Id<"INQ">): Pinned => ({
  project,
  question: finding as Id<string>,
  version: chained(document.document, finding).version,
});
