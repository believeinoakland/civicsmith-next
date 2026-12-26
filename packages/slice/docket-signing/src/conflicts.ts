// The conflicts of the record that a published finding would have to disclose today and that nothing public discloses:
// the one function that `docketOwes`, `undisclosedOf` and an entry prepared go by.
import { compareInstants, type Id, type Instant, instantAt, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CaseMoment } from "@civicsmith/slice-case-facts";
import {
  type CandidateId,
  type ContradictionChanged,
  type ContradictionPosition,
  conflictsToDisclose,
  contradictionsChangedAfter,
  type Side,
  type ToDisclose,
} from "@civicsmith/slice-contradiction";
import { docketEntryAt, type EditionRef } from "@civicsmith/slice-public-docket";
import { findingAt, type PublishedEdition, publishedEdition } from "@civicsmith/slice-publication";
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

/** The digest of a side's own name, which is the same words whenever it is read. */
const digestOfSide = (side: unknown): string => {
  const plain = (one: unknown): unknown =>
    typeof one === "object" && one !== null
      ? Object.entries(one)
          .map(([name, value]) => [name, plain(value)] as const)
          .sort(([a], [b]) => (a < b ? -1 : 1))
      : one;
  return sha256(JSON.stringify(plain(side)));
};
/** What a side is known by here. A conclusion holds the words of the claim it stood on, whatever else it said, so it is
 *  known by its project, its question and its version. */
const sideKey = (side: Side): string => {
  if (!("conclusion" in side)) return digestOfSide(side);
  const { question, project, version } = side.conclusion;
  return digestOfSide({ conclusion: { question, project, version } });
};
/** What each side is known by that a project's finding may hold in the same words as this one: a claim and that
 *  project's conclusion on it are two sides, and a case that states either states the same words. */
const keysOf = (side: Side, project: Id<string>): readonly string[] => {
  const { question, version } = "claim" in side ? side.claim : "conclusion" in side ? side.conclusion : {};
  if (question === undefined) return [sideKey(side)];
  return [digestOfSide({ claim: { question, version } }), digestOfSide({ conclusion: { question, project, version } })];
};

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
          sql`INSERT INTO ${CONFLICTS} (n, candidate, a, b, stood, at, read_at) VALUES (${one.position}, ${one.candidate}, ${sideKey(one.a)}, ${sideKey(one.b)}, ${stoodAs(one)}, ${one.at}, ${now}) ON CONFLICT (n) DO NOTHING`,
        );
      return String(last);
    },
  };
}
export const CONFLICTS_READ = KEPT_AS;

/** What is known of how conflicts stood: what is kept, and what the feed has since. */
export class Standings {
  readonly #state: State;
  readonly #since: readonly (Change & { readonly sides: readonly string[] })[];
  constructor(state: State) {
    this.#state = state;
    const read = state.instant();
    this.#since = [...changesAfter(state, readTo(state))].map((one) => ({
      candidate: one.candidate,
      stood: stoodAs(one),
      at: one.at,
      read,
      sides: [sideKey(one.a), sideKey(one.b)],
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
  /** Every conflict that a side known by one of these was ever in. */
  withSide(keys: readonly string[]): readonly string[] {
    const kept = keys.flatMap((key) =>
      this.#state.rows(sql`SELECT DISTINCT candidate FROM ${CONFLICTS} WHERE a = ${key} OR b = ${key}`),
    );
    const since = this.#since.filter((one) => one.sides.some((side) => keys.includes(side)));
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

type Conflict = { readonly candidate: CandidateId; readonly held: ToDisclose["held"]; readonly other: string | null };
type Pinned = Parameters<typeof conflictsToDisclose>[2];
type Stated = PublishedEdition["document"]["document"]["contradictions"][number];
const saysOf = (stated: Stated): readonly string[] =>
  stated.sides.flatMap((side) => ("notCarried" in side ? [] : [side.says]));
/** Whether a disclosure states these two sides, in either order. */
const statesBoth = (stated: Stated, a: string | null, b: string | null): boolean => {
  const [first, second, ...more] = saysOf(stated);
  if (a === null || b === null || second === undefined || more.length > 0) return false;
  return (first === a && second === b) || (first === b && second === a);
};

/** The conflicts read, each with its other side's words as the record holds them: those the call may not see are asked of
 *  the context that sees everything, where the edition may state them, since what is public is so for whoever asks.
 *  They are used here to tell what the edition discloses, and leave this file in nothing. Where they can't be had the
 *  other side is unknown, and the conflict is then owed. */
async function conflictsRead(
  state: State,
  pinned: Pinned,
  items: readonly ToDisclose[],
  stated: readonly Stated[],
): Promise<readonly Conflict[]> {
  const both = stated.map(saysOf).filter((says) => says.length === 2);
  const isAsked = items.some(
    ({ standing, held }) => standing === "unseen" && both.some((says) => says.some((one) => one === held.side.words)),
  );
  const words = new Map<string, string | null>();
  for (let after: string | null = null, isMore = isAsked; isMore; ) {
    const page: Awaited<ReturnType<typeof conflictsToDisclose>> = await conflictsToDisclose(
      state.given.contradictions,
      state.given.whole(),
      pinned,
      after,
    );
    if (!page.ok) break;
    for (const one of page.value.items) if ("other" in one) words.set(one.candidate, one.other.words);
    after = page.value.next;
    isMore = after !== null;
  }
  return items.map((one) => ({
    candidate: one.candidate,
    held: one.held,
    other: "other" in one ? one.other.words : (words.get(one.candidate) ?? null),
  }));
}
/** Which of a finding's conflicts its edition discloses. A disclosure that states both sides is of the conflict of these
 *  words. One that states the finding's own side alone may be of any conflict of that side that stood, or may have, as
 *  the edition was signed; so these are taken to be disclosed only where there are as many such disclosures as such
 *  conflicts. A conflict that has ended since can be read for nobody any more, so which one it was that a disclosure of
 *  both sides states isn't known then; but each such disclosure that is of no conflict read here is of one that can't
 *  be read, and so accounts for one of these. It goes by nothing that one caller sees and another doesn't. `isAll`: the
 *  conflicts given are all that the finding has. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
function disclosedByEdition(
  state: State,
  edition: PublishedEdition,
  stated: readonly Stated[],
  conflicts: readonly Conflict[],
  isAll: boolean,
): ReadonlySet<string> {
  const isOf = (one: Stated, { held, other }: Conflict) => statesBoth(one, held.side.words, other);
  const disclosed = new Set<string>(
    conflicts.filter((conflict) => stated.some((one) => isOf(one, conflict))).map((one) => one.candidate),
  );
  const standings = new Standings(state);
  const [from, to] = around(edition.signedAt);
  for (const words of new Set(conflicts.map((one) => one.held.side.words))) {
    const alone = stated.filter((one) => saysOf(one).length === 1 && saysOf(one)[0] === words).length;
    if (words === null || alone === 0) continue;
    const of = conflicts.filter((one) => one.held.side.words === words);
    const keys = new Set(of.flatMap((one) => keysOf(one.held.side.side as Side, edition.project)));
    const possible: { readonly candidate: string; readonly stood: boolean | null }[] = [];
    for (const candidate of standings.withSide([...keys])) {
      if (disclosed.has(candidate)) continue;
      const isOwed = of.some((one) => one.candidate === candidate) || (isAll ? false : null);
      const stood = standings.stoodThrough(candidate, from, to, isOwed);
      if (stood !== false) possible.push({ candidate, stood });
    }
    const unread = possible.filter(
      ({ candidate }) => !of.some((one) => one.candidate === candidate && one.other !== null),
    );
    const unmet = stated.filter(
      (one) =>
        saysOf(one).length === 2 && saysOf(one).includes(words) && !conflicts.some((conflict) => isOf(one, conflict)),
    );
    // More of them than there are conflicts to state would be of something nobody can place, and tells nothing then.
    const elsewhere = unmet.length > unread.length ? 0 : unmet.length;
    if (possible.length - elsewhere > alone) continue;
    for (const one of possible) if (one.stood === true) disclosed.add(one.candidate);
  }
  return disclosed;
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

/** A conflict nothing public discloses, with what the call it was read in may be told of it. */
export type Undisclosed = { readonly told: ToDisclose; readonly since: Instant };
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
  const isAll = after === null && next === null && whole;
  const stated = edition.document.document.contradictions.filter((one) => one.findings.includes(key));
  const read = await conflictsRead(state, pinned, items, stated);
  const disclosed = disclosedByEdition(state, edition, stated, read, isAll);
  const standings = new Standings(state);
  const conflicts = items.flatMap((told): readonly Undisclosed[] => {
    const { candidate } = told;
    const answered = answeredOn(state, ref.case, { finding, candidate });
    if (disclosed.has(candidate) || answered === "answered") return [];
    const stands = later(standings.since(candidate), edition.publishedAt);
    return [{ told, since: later(answered, stands) }];
  });
  return { conflicts, next, whole };
}

/** A finding as its edition pins it. */
function pinnedOf({ project, document }: PublishedEdition, finding: Id<"INQ">): Pinned {
  const pinned = document.document.chain.find((one) => one.inquiry === finding);
  if (pinned === undefined) throw new TypeError("docket-signing: a finding is in its edition's chain");
  const { version } = pinned;
  return { project, question: finding as Id<string>, version };
}
