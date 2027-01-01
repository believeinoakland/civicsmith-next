// The conflicts of the record that a published finding would have to disclose today and that nothing public discloses:
// the one function that `docketOwes`, `undisclosedOf` and an entry prepared go by.
import { compareInstants, type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CaseMoment } from "@civicsmith/slice-case-facts";
import {
  type ConflictGone,
  type ContradictionChanged,
  type ContradictionPosition,
  conflictsGone,
  conflictsToDisclose,
  contradictionsChangedAfter,
  passagesNow,
  type Side,
  type SideNamed,
  type ToDisclose,
} from "@civicsmith/slice-contradiction";
import { docketEntryAt, type EditionRef, putBackAt, takenBackBy } from "@civicsmith/slice-public-docket";
import { findingAt, type PublishedEdition, publishedEdition } from "@civicsmith/slice-publication";
import {
  type Conflict,
  certainlyMeant,
  isOfLaw,
  type Known,
  knownBy,
  meaningOf,
  type Names,
  namesIn,
  placesOf,
  RULE_ANYWHERE,
  type Stated,
  sideKey,
  sidesHeld,
} from "./meant.ts";
import { runIn, type State } from "./state.ts";
import { ANSWERED, CONFLICTS } from "./tables.ts";
import { Unsure } from "./unsure.ts";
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
/** One change of a conflict, by its place in the feed: when the conflict was raised, when the change was, and how the
 *  conflict stood when it was read, which may be later. */
type Change = {
  readonly n: ContradictionPosition;
  readonly candidate: string;
  readonly stood: Stood;
  readonly raised: Instant;
  readonly at: Instant;
  readonly read: Instant;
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

/** Both sides of a conflict as the feed tells them, which gives the words of neither. */
type Sides = { readonly candidate: string; readonly a: Known; readonly b: Known };
const sidesOf = ({ candidate, a, b, readFrom }: ContradictionChanged): Sides => ({
  candidate,
  a: { key: sideKey(a), in: placesOf(a, readFrom.a), words: null },
  b: { key: sideKey(b), in: placesOf(b, readFrom.b), words: null },
});

/** The next changes that aren't kept yet, and what keeps them in the commit that says they were read; `null` for none. */
export function conflictsToKeep(state: State): { readonly keepIn: (tx: Transaction) => string } | null {
  const after = readTo(state);
  const { changes, next } = contradictionsChangedAfter(state.given.contradictions, after, FEED);
  const last = next ?? changes.at(-1)?.position ?? null;
  if (last === null || last === after) return null;
  const now = state.instant();
  return {
    keepIn: (tx) => {
      for (const one of changes) {
        const { a, b } = sidesOf(one);
        runIn(
          tx,
          sql`INSERT INTO ${CONFLICTS} (n, candidate, a, b, in_a, in_b, stood, raised, at, read_at) VALUES (${one.position}, ${one.candidate}, ${a.key}, ${b.key}, ${a.in.join(" ")}, ${b.in.join(" ")}, ${stoodAs(one)}, ${one.raised}, ${one.at}, ${now}) ON CONFLICT (n) DO NOTHING`,
        );
      }
      return String(last);
    },
  };
}
export const CONFLICTS_READ = KEPT_AS;

type Spell = { readonly from: Instant; readonly to: Instant | null; readonly stood: boolean | null };
/** How one that went had stood after each of its changes, after which it stood no more; with the changes of it that were read. */
function spellsOfGone({ changes, wasOwed, raised, went }: ConflictGone, read: readonly Change[]): readonly Spell[] {
  const known = changes.map(({ position, at }, i): Spell => {
    const next = changes[i + 1];
    if (next === undefined) return { from: at, to: went, stood: wasOwed };
    const one = read.find(({ n }) => n === position);
    const isKnown = one !== undefined && one.stood !== "resolved" && compareInstants(next.at, one.read) > 0;
    return { from: at, to: next.at, stood: isKnown ? one.stood === "stands" : null };
  });
  const first = changes[0]?.at ?? went;
  const before: Spell = { from: raised, to: first, stood: null };
  const after: readonly Spell[] = went === null ? [] : [{ from: went, to: null, stood: false }];
  return [...(first === raised ? [] : [before]), ...known, ...after];
}

/** What is known of how conflicts stood: what is kept, and what the feed has since. */
export class Standings {
  readonly #state: State;
  readonly #since: readonly (Change & Sides)[];
  /** When the copy this is was put back, before which nothing is known of how a conflict stood; `null` for no copy. */
  readonly #putBack: Instant | null;
  /** The conflicts that went, each by its candidate, or, where nothing was read of it, by a name of its own. */
  #gone: ReadonlyMap<string, ConflictGone> = new Map();
  constructor(state: State) {
    this.#state = state;
    this.#putBack = putBackAt(state.given.publicDocket);
    const read = state.instant();
    this.#since = [...changesAfter(state, readTo(state))].map((one) => ({
      ...sidesOf(one),
      n: one.position,
      stood: stoodAs(one),
      raised: one.raised,
      at: one.at,
      read,
    }));
  }
  /** The changes of a conflict, the first first. */
  #of(candidate: string): readonly Change[] {
    const kept = this.#state
      .rows(sql`SELECT n, stood, raised, at, read_at FROM ${CONFLICTS} WHERE candidate = ${candidate} ORDER BY n`)
      .map((row: Row) => ({
        n: Number(row.n) as ContradictionPosition,
        candidate,
        stood: String(row.stood) as Stood,
        raised: String(row.raised) as Instant,
        at: String(row.at) as Instant,
        read: String(row.read_at) as Instant,
      }));
    return [...kept, ...this.#since.filter((one) => one.candidate === candidate)];
  }
  /** Every conflict that a side known by one of these was ever in, or one that is in one of these places, with both its
   *  sides as each change gave them. */
  withSide(keys: readonly string[], places: readonly string[]): readonly Sides[] {
    const known = (key: unknown, within: unknown): Known => ({
      key: String(key),
      in: String(within).split(" "),
      words: null,
    });
    const kept = [
      ...keys.map(
        (key) => sql`SELECT DISTINCT candidate, a, b, in_a, in_b FROM ${CONFLICTS} WHERE a = ${key} OR b = ${key}`,
      ),
      ...places.map(
        (one) =>
          sql`SELECT DISTINCT candidate, a, b, in_a, in_b FROM ${CONFLICTS} WHERE instr(in_a, ${one}) > 0 OR instr(in_b, ${one}) > 0`,
      ),
    ].flatMap((asked) => this.#state.rows(asked));
    const gone = [...this.#gone].map(([candidate, one]) => ({ candidate, a: knownBy(one.a), b: knownBy(one.b) }));
    const isMet = (one: Known) => keys.includes(one.key) || one.in.some((place) => places.includes(place));
    return [
      ...kept.map((row) => ({
        candidate: String(row.candidate),
        a: known(row.a, row.in_a),
        b: known(row.b, row.in_b),
      })),
      ...[...this.#since, ...gone].filter(({ a, b }) => isMet(a) || isMet(b)),
    ];
  }
  /** Learns which conflicts went of which a side is known by one of some names. */
  hearGone(names: readonly SideNamed[]): void {
    this.#gone = new Map(
      conflictsGone(this.#state.given.contradictions, names).map((one, i) => {
        const positions = JSON.stringify(one.changes.map(({ position }) => position));
        const read = this.#state.rows(
          sql`SELECT candidate FROM ${CONFLICTS} WHERE n IN (SELECT value FROM json_each(${positions})) LIMIT 1`,
        )[0];
        return [read === undefined ? `gone ${i}` : String(read.candidate), one];
      }),
    );
  }
  /** What a disclosure acknowledged at an instant may be of though nothing here tells of it: before this copy was put
   *  back, any conflict there was, by a name of its own for each disclosure. */
  unknownAt(one: number, from: Instant): readonly string[] {
    return this.#putBack !== null && compareInstants(from, this.#putBack) <= 0 ? [`before the copy ${one}`] : [];
  }
  /** Whether a conflict stood after each of its changes until the next: `null` where that can't be told, since a later
   *  change had come before this one was read, since it was resolved nobody knows how, or since it was raised before
   *  this copy was put back, for the time before the first change heard of here. `isOwed` is whether it is to
   *  be disclosed now, `null` where that wasn't asked. A resolved one that is owed now was so since every change after
   *  which it was read as resolved, one that took a side's words with a letter's old file among them. */
  #spells(candidate: string, isOwed: boolean | null): readonly Spell[] {
    const changes = this.#of(candidate);
    const gone = this.#gone.get(candidate);
    if (gone !== undefined) return spellsOfGone(gone, changes);
    const [first] = changes;
    // One that nothing was heard of here stood already as the copy was put back.
    if (first === undefined) return [{ from: instantAt(0, "millisecond"), to: null, stood: null }];
    const isOlder = this.#putBack !== null && compareInstants(first.raised, this.#putBack) <= 0;
    const before = isOlder ? [{ from: first.raised, to: first.at, stood: null }] : [];
    // Whether this and every later change is known to have left it resolved: worked out from the last back.
    let isStill = true;
    const known = [...changes.entries()].reverse().map(([i, one]) => {
      const next = changes[i + 1];
      const isKnown = next === undefined || compareInstants(next.at, one.read) > 0;
      isStill &&= isKnown && one.stood === "resolved";
      const ofResolved = next === undefined ? isOwed : isStill && isOwed === true ? true : null;
      const stood = one.stood === "resolved" ? ofResolved : one.stood === "stands";
      return { from: one.at, to: next?.at ?? null, stood: isKnown ? stood : null };
    });
    known.reverse();
    return [...before, ...known];
  }
  /** When a conflict was raised, `null` where nothing was heard of it here. It may have stood, and been answered, at any
   *  time from then on, whenever it last came to stand. */
  raised(candidate: string): Instant | null {
    return this.#of(candidate)[0]?.raised ?? null;
  }
  /** Since when a conflict that is to be disclosed has stood without a break, as far as that can be told. */
  since(candidate: string): Instant | null {
    let since: Instant | null = null;
    for (const spell of [...this.#spells(candidate, true)].reverse()) {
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
    // Before the first of them it wasn't there.
    if (met.every((one) => one.stood === false)) return false;
    return isBegun && met.every((one) => one.stood === true) ? true : null;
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

/** The instants between which a disclosure was acknowledged. It was before the edition was signed and published, and where
 *  a day alone is known of it, either may say more. */
function acknowledgedIn(at: CaseMoment, { signedAt, publishedAt }: PublishedEdition): readonly [Instant, Instant] {
  const [from, last] = around(at);
  const by = [around(signedAt)[1], publishedAt].reduce(earlier, last);
  return [from, later(from, by)];
}
const earlier = (a: Instant, b: Instant): Instant => (compareInstants(a, b) < 0 ? a : b);

type Pinned = Parameters<typeof conflictsToDisclose>[2];

type Page = Extract<Awaited<ReturnType<typeof conflictsToDisclose>>, { readonly ok: true }>["value"];
/** All that a finding has to disclose today as a call is told it, and whether that is all of it. `page` is what was read
 *  already, and `null` where nothing was. */
async function pagesOf(state: State, ctx: CallContext, pinned: Pinned, page: Page | null) {
  const items: ToDisclose[] = [];
  if (page !== null) return { items: page.items, isWhole: page.whole };
  let isWhole = true;
  let after: string | null = null;
  do {
    const next: Awaited<ReturnType<typeof conflictsToDisclose>> = await conflictsToDisclose(
      state.given.contradictions,
      ctx,
      pinned,
      after,
    );
    if (!next.ok) return { items, isWhole: false };
    items.push(...next.value.items);
    isWhole &&= next.value.whole;
    after = next.value.next;
  } while (after !== null);
  return { items, isWhole };
}
const shownAs = ({ side, words, document }: ToDisclose["held"]["side"]): Known => ({
  key: sideKey(side as Side),
  in: placesOf(side as Side, document === null ? [] : [document.id]),
  words,
});
const nameOf = (side: Side): SideNamed => {
  if (!("conclusion" in side)) return side;
  const { question, project, version } = side.conclusion;
  return { conclusion: { question, project, version } };
};
const readAs = (one: ToDisclose): Conflict => ({
  candidate: one.candidate,
  isRead: true,
  ways: [{ held: shownAs(one.held.side), other: "other" in one ? shownAs(one.other) : null }],
});

/** Every conflict a finding has to disclose today, with both sides as the context that sees everything has them, and
 *  whether that is all; in `sides`, the side of each that the finding holds; and in `seen` those the call given was told
 *  both sides of, `null` for what tells nobody. The words read so are used here to tell what the edition discloses, and
 *  leave this file in nothing. */
type Read = {
  readonly conflicts: readonly Conflict[];
  readonly sides: readonly SideNamed[];
  readonly isWhole: boolean;
  readonly seen: ReadonlySet<string> | null;
};
async function readTold(
  state: State,
  ctx: CallContext | null,
  pinned: Pinned,
  page: Page,
  isAll: boolean,
): Promise<Read> {
  const all = state.given.whole();
  const mine = await pagesOf(state, ctx ?? all, pinned, isAll ? page : null);
  const seen = mine.items.filter((one) => one.standing !== "unseen");
  const isSeen = seen.length === mine.items.length;
  const { items, isWhole } = isSeen ? mine : await pagesOf(state, all, pinned, null);
  return {
    conflicts: items.map(readAs),
    sides: items.map(({ held }) => nameOf(held.side.side as Side)),
    isWhole: isWhole && page.whole,
    seen: ctx === null ? null : new Set(seen.map((one) => one.candidate)),
  };
}
/** What an edition discloses of a finding's conflicts: those it certainly does, and all that one of its disclosures may be
 *  of. A disclosure may be of any conflict that stood, or may have, as it was acknowledged, one settled since among them,
 *  unless the words of a side, or where the edition cites it, say otherwise; one purged since is among them; and before
 *  a copy was put back, of one of which nothing is known here, whatever it states. One whose two sides' words it doesn't
 *  state counts only where it is known to have stood as the edition was signed. */
// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
function disclosedByEdition(
  standings: Standings,
  edition: PublishedEdition,
  finding: Id<"INQ">,
  stated: readonly Stated[],
  { conflicts: shown, sides, isWhole, seen }: Read,
  named: Names,
): { readonly certain: ReadonlySet<string>; readonly possible: ReadonlySet<string> } {
  const { document } = edition.document;
  const owed = new Set(shown.map((one) => one.candidate));
  const stoodIn = (candidate: string, [from, to]: readonly [Instant, Instant]) =>
    standings.stoodThrough(candidate, from, to, owed.has(candidate) || (isWhole ? false : null));
  const held = sidesHeld(document, chained(document, finding), named);
  standings.hearGone([...namesIn(document), ...sides]);
  const read = shown.flatMap((one) => one.ways.map((way) => way.held.key));
  const keys = new Set([...held.flatMap((one) => one.keys), ...read]);
  const fed = standings.withSide([...keys], [...new Set(held.flatMap((one) => one.in))]);
  const settled = fed.filter((one) => !owed.has(one.candidate));
  // An amount may have been read from several documents, and a side shown names one.
  const inAll = (candidate: string, side: Known): Known => {
    const its = fed.filter((one) => one.candidate === candidate).flatMap(({ a, b }) => [a, b]);
    const places = its.flatMap((one) => (one.key === side.key ? one.in : [])).filter((one) => one !== RULE_ANYWHERE);
    return { ...side, in: [...side.in, ...places] };
  };
  const conflicts = shown.map((one): Conflict => {
    const all = (side: Known) => inAll(one.candidate, side);
    return { ...one, ways: one.ways.map(({ held, other }) => ({ held: all(held), other: other && all(other) })) };
  });
  /** What each disclosure may be of, by all that the record holds, or by what a call that was told of both sides of these
   *  alone may be told: of any other conflict it is told no more than that it is there. */
  const meant = (told: ReadonlySet<string> | null) => {
    const known = conflicts.map((one) =>
      told === null || told.has(one.candidate)
        ? one
        : { ...one, ways: one.ways.map(({ held }) => ({ held, other: null })) },
    );
    const others = settled.map(({ candidate, a, b }): Conflict => {
      const isTold = told === null;
      return {
        candidate,
        isRead: false,
        ways: [
          { held: a, other: isTold ? b : null },
          { held: b, other: isTold ? a : null },
        ],
      };
    });
    return stated.map((one, i) => {
      const { may, whole } = meaningOf(document, held, one, [...known, ...others], named);
      const when = acknowledgedIn(one.acknowledged.at, edition);
      const stood = may.filter((of) => stoodIn(of, when) !== false);
      return { may: [...stood, ...standings.unknownAt(i, when[0])], whole };
    });
  };
  const all = meant(null);
  const whole = new Set(all.flatMap((one) => one.whole));
  const certain = new Set(
    [...certainlyMeant(all.map((one) => one.may))].filter(
      (of) => whole.has(of) || stoodIn(of, around(edition.signedAt)) === true,
    ),
  );
  if (seen === null) return { certain, possible: new Set(all.flatMap((one) => one.may)) };
  // One that all the record holds shows not to be disclosed is told, whatever the call could take it for.
  const told = meant(seen).map((one) => one.may);
  const sure = certainlyMeant(told);
  return { certain: new Set([...certain].filter((of) => sure.has(of))), possible: new Set(told.flat()) };
}

/** What is known of the entries that answered something and were all taken back since: `until` is when the last was, `null`
 *  where none answered it; and `after` the last of them that shows that none before it did, 0 for none. Whoever signed
 *  that one was told of those before it. One that answered several, whose other side its signer couldn't see, shows
 *  nothing: they were told of all together (`Owed`). `otherwise` is the last entry known to stand on the same thing, which
 *  tells it another way, with the edition it was of; `null` where none does. */
type Answered = {
  readonly until: Instant | null;
  readonly after: number;
  readonly otherwise: { readonly entry: number; readonly edition: number } | null;
};
/** What is known of the entries that answered something, or `answered` while one stands; of a late disclosure that is one way
 *  in which a thing is told (`of`), only while the last that stands of all on that thing answers this way. */
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export function answeredOn(
  state: State,
  of: Id<"CASE">,
  what:
    | { readonly late: string; readonly of?: string | undefined }
    | { readonly finding: string; readonly candidate: string },
): Answered | "answered" {
  const thing = "late" in what ? (what.of ?? null) : null;
  const rows =
    "late" in what
      ? state
          .rows(
            sql`SELECT entry, edition, 1 AS answers, late FROM ${ANSWERED} WHERE case_id = ${of} AND late IS NOT NULL ORDER BY entry`,
          )
          .filter(({ late }) => late === what.late || (thing !== null && `${late} `.startsWith(`${thing} `)))
      : state.rows(
          sql`SELECT entry, (SELECT count(*) FROM ${ANSWERED} b WHERE b.placing = a.placing) AS answers FROM ${ANSWERED} a WHERE case_id = ${of} AND finding = ${what.finding} AND candidate = ${what.candidate}`,
        );
  let until: Instant | null = null;
  let after = 0;
  let last: { readonly isIt: boolean; readonly entry: number; readonly edition: number } | null = null;
  for (const row of rows) {
    const number = Number(row.entry);
    const isIt = !("late" in what) || row.late === what.late;
    // A copy put back may lack an entry that it says was placed: it was public, and one held here may take it back.
    // Whether one that the copy lacks does is told by itself (`takingBack` of `Unsure`).
    const back = takenBackBy(state.given.publicDocket, { case: of, entry: number });
    if (back === null) {
      if (thing === null) return "answered";
      last = { isIt, entry: number, edition: Number(row.edition) };
      // Whatever an entry before this one said of the thing, this one says it otherwise.
      if (!isIt) after = Math.max(after, number);
      continue;
    }
    if (!isIt) continue;
    const { publishedAt } = must(docketEntryAt(state.given.publicDocket, of, back.by), "a taking back");
    until = later(until, publishedAt);
    if (Number(row.answers) === 1) after = Math.max(after, number);
  }
  if (last?.isIt === true) return "answered";
  return { until, after, otherwise: last === null ? null : { entry: last.entry, edition: last.edition } };
}
/** The later of two instants, of which some may be none. */
export function later<T extends Instant | null>(a: Instant | null, b: T): T | Instant {
  return a !== null && (b === null || compareInstants(a, b) > 0) ? a : b;
}

/** A conflict that nothing public is known to disclose, with what the call it was read in may be told of it.
 *  `mayBeDisclosed`: by what that call may be told, a disclosure of the edition may be of it, or of another; or an entry
 *  may disclose it of which a copy put back doesn't say what it answered. */
export type Undisclosed = {
  readonly told: ToDisclose;
  readonly since: Instant;
  readonly mayBeDisclosed: boolean;
};
/** A page of a finding's conflicts that neither its edition nor an entry of its docket discloses, as they are read in the
 *  call given, or in the context that sees everything for `null`, which is for what tells nobody. One whose other side
 *  the call may not see is among them, and what is said of any goes by nothing of a side that the call may not see. */
export async function undisclosedPage(
  state: State,
  ctx: CallContext | null,
  ref: EditionRef,
  finding: Id<"INQ">,
  after: string | null,
): Promise<{ readonly conflicts: readonly Undisclosed[]; readonly next: string | null; readonly whole: boolean }> {
  const edition = must(publishedEdition(state.given.publication, ref), "a published edition");
  const { key } = must(findingAt(state.given.publication, ref, finding), "a finding of the edition");
  const pinned = pinnedOf(edition, finding);
  const all = state.given.whole();
  const page = await conflictsToDisclose(state.given.contradictions, ctx ?? all, pinned, after);
  if (!page.ok) {
    if (page.code === "position_malformed") throw new TypeError("docket-signing: no such position of these conflicts");
    // The question or its version is held no more, or isn't the call's to read, so nothing can be told of it.
    return { conflicts: [], next: null, whole: false };
  }
  const { items, next, whole } = page.value;
  const { document } = edition.document;
  const stated = document.contradictions.filter((one) => one.findings.includes(key) && !isOfLaw(document, one));
  const isAll = after === null && next === null;
  const standings = new Standings(state);
  const named: Names = (passage) => passagesNow(state.given.contradictions, passage);
  const disclosed =
    stated.length === 0
      ? null
      : disclosedByEdition(
          standings,
          edition,
          finding,
          stated,
          await readTold(state, ctx, pinned, page.value, isAll),
          named,
        );
  const unsure = ctx === null ? Unsure.of(state, ref.case) : await Unsure.seenBy(state, ctx, ref.case);
  const conflicts = items.flatMap((told): readonly Undisclosed[] => {
    const { candidate } = told;
    const answered = answeredOn(state, ref.case, { finding, candidate });
    if (disclosed?.certain.has(candidate) || answered === "answered") return [];
    const stands = later(standings.since(candidate), edition.publishedAt);
    const mayBeDisclosed =
      (unsure?.disclosing(standings.raised(candidate), answered.after) ?? false) ||
      (disclosed?.possible.has(candidate) ?? false);
    return [{ told, since: later(answered.until, stands), mayBeDisclosed }];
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
