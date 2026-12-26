// What a team's copy put back can't tell of a case's docket, worked out here alone, and at each reading. An entry may
// have become public after a table was read into the copy. Then it is held here and nothing says of what it is
// (unnamed), or the copy lacks the entry itself (lacking; `entriesLacking` of `slice/public-docket`), and a row here, or the
// filing that stands by it, may name it all the same. This is the contract's table (rule: what a copy put back can't tell), and each kind is one
// method of `Unsure`: `listing`, `quoting`, `disclosing` and `takingBack`.
//
// What is asked about may be what an entry is of only where it was there by the time the entry was public, and where
// nothing is known of it from a later entry: `after` is the number of the last by which something is.
//
// In a team that never put a copy back there is no `Unsure`, and nothing more is read: whoever asks what an entry was
// asks `putBackAt` first.
// canon:8ghvb1 — Undetermined is a first-class answer
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import {
  DOCKET_PAGE_MAX,
  type DocketPageOf,
  type FilingFits,
  type FilingId,
  type FilingShown,
  filings,
  filingsFitting,
  readFiling,
} from "@civicsmith/slice-docket";
import {
  type EntriesLacking,
  type EntryBody,
  entriesLacking,
  type PublishedEntry,
  putBackAt,
} from "@civicsmith/slice-public-docket";
import type * as C from "../contract.ts";
import { entriesOf, takenBackIn } from "./entries.ts";
import type { State } from "./state.ts";
import { ANSWERED, PLACED } from "./tables.ts";
import { must } from "./values.ts";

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
/** What an owner signs that owes something again once it is taken back. */
const OWES_AGAIN: ReadonlySet<C.EntryAsked["place"]> = new Set([
  "filing",
  "receipt",
  "response_withdrawn",
  "new_edition",
  "disclosure",
]);

type Fit = { readonly filing: FilingId; readonly fits: FilingFits };
type Unnamed = { readonly entry: PublishedEntry; readonly fit: readonly Fit[] };
const mayBe = ({ fits }: Fit): boolean => fits !== "stated_otherwise";

/** An entry that the copy lacks and that something here names all the same: as what it was signed, and when it was
 *  public, `null` where only what it answered is kept, or the filing that stands by it. */
type Named = {
  readonly place: C.EntryAsked["place"];
  readonly filing: FilingId | null;
  readonly at: Instant | null;
};

/** The entries that may have done something already, as an owner is told of them. */
export type MayBe = Pick<C.EntryTold, "mayBeListedAs" | "notAllNamed">;
export const NONE: MayBe = Object.freeze({ mayBeListedAs: [], notAllNamed: false });
export const isUnsure = ({ mayBeListedAs, notAllNamed }: MayBe): boolean => mayBeListedAs.length > 0 || notAllNamed;
/** The most entries that the copy lacks that are named for one thing. */
const MOST_NAMED = 100;

/** Whether something that came at an instant, `null` where that isn't known, was there by another, `null` for never. */
export const mayAnswer = (untold: Instant | null, came: Instant | null): boolean =>
  untold !== null && (came === null || compareInstants(came, untold) <= 0);

type Standing = ReadonlyMap<number, Named>;
const NOTHING_STANDS: Standing = new Map();
/** What a filing's entry was signed as, by how the filing stands. */
const SIGNED_AS = { placed: "filing", received: "receipt", withdrawal_listed: "response_withdrawn" } as const;
/** The entries by which filings of a case stand listed, by number, of those filings that the call may see. */
export async function filingsStanding(state: State, ctx: CallContext, of: Id<"CASE">): Promise<Standing> {
  const standing = new Map<number, Named>();
  for (let after: string | null = null; ; ) {
    const asked = { case: of, stands: null, after, limit: DOCKET_PAGE_MAX };
    const page: DocketPageOf<FilingShown> = must(await call(state.given.ops, ctx, filings, asked), "a case's filings");
    for (const { filing, stands } of page.items)
      if ("entry" in stands) standing.set(stands.entry, { place: SIGNED_AS[stands.is], filing, at: null });
    if (page.next === null) return standing;
    after = page.next;
  }
}
/** The last entry of a case that is known here to have been public, though a copy put back may lack it: a row names it,
 *  or a filing that the call may see stands by it; 0 for none. */
export async function lastNamed(state: State, ctx: CallContext, of: Id<"CASE">): Promise<number> {
  if (putBackAt(state.given.publicDocket) === null) return 0;
  const rows = state.rows(
    sql`SELECT entry FROM ${PLACED} WHERE case_id = ${of} UNION SELECT entry FROM ${ANSWERED} WHERE case_id = ${of}`,
  );
  const standing = await filingsStanding(state, ctx, of);
  return [...rows.map((row) => Number(row.entry)), ...standing.keys()].reduce((a, b) => Math.max(a, b), 0);
}

export class Unsure {
  readonly #state: State;
  readonly #putBack: Instant;
  readonly #entries: readonly PublishedEntry[];
  readonly #lacking: EntriesLacking;
  /** The entries that the copy lacks and something here names, by number, but for those taken back. */
  readonly #named: ReadonlyMap<number, Named>;
  /** Each entry taken back, with that which takes it back, by their numbers. */
  readonly #takenBack: ReadonlyMap<number, number>;
  /** The last entry by which something is known here of a filing that an entry taken back since listed. */
  readonly #listedOnce: ReadonlyMap<FilingId, number>;
  /** The disclosures that were placed and of which nothing says what they answered: what one answered is kept in a table
   *  of its own, which may have been read into the copy before the row of its placing was. */
  readonly #answersUnsaid: ReadonlySet<number>;
  /** The entries held that nothing here names, each with the filings it may list. */
  readonly #unnamed: readonly Unnamed[];

  /** What can't be told of a case's docket, `null` where no copy of the team was ever put back. It goes by the rows here
   *  alone; `seenBy` goes by how the filings stand too. */
  static of(state: State, of: Id<"CASE">): Unsure | null {
    const at = putBackAt(state.given.publicDocket);
    if (at === null) return null;
    return new Unsure(state, of, at, entriesLacking(state.given.publicDocket, of), NOTHING_STANDS);
  }
  /** What can't be told of it for a call, which knows an entry by the filing that stands by it too, where it may see
   *  that. The filings are read only where the copy may lack an entry. */
  static async seenBy(state: State, ctx: CallContext, of: Id<"CASE">): Promise<Unsure | null> {
    const at = putBackAt(state.given.publicDocket);
    if (at === null) return null;
    const lacking = entriesLacking(state.given.publicDocket, of);
    const isWhole = lacking.runs.length === 0 && lacking.later === null;
    return new Unsure(state, of, at, lacking, isWhole ? NOTHING_STANDS : await filingsStanding(state, ctx, of));
  }
  private constructor(state: State, of: Id<"CASE">, putBack: Instant, lacking: EntriesLacking, standing: Standing) {
    this.#state = state;
    this.#putBack = putBack;
    this.#entries = [...entriesOf(state, of)];
    this.#lacking = lacking;
    this.#takenBack = new Map([...takenBackIn(this.#entries)].map(([entry, by]) => [entry, by.entry]));
    const placed = state.rows(sql`SELECT entry, place, filing, placed_at FROM ${PLACED} WHERE case_id = ${of}`);
    const answered = new Set(
      state.rows(sql`SELECT entry FROM ${ANSWERED} WHERE case_id = ${of}`).map((row) => Number(row.entry)),
    );
    const known = new Map<number, Named>([...answered].map((one) => [one, ANSWERS]));
    for (const row of placed)
      known.set(Number(row.entry), {
        place: String(row.place) as Named["place"],
        filing: row.filing === null ? null : (String(row.filing) as FilingId),
        at: String(row.placed_at) as Instant,
      });
    this.#answersUnsaid = new Set(
      [...known].flatMap(([entry, { place }]) => (place === "disclosure" && !answered.has(entry) ? [entry] : [])),
    );
    this.#unnamed = this.#unnamedOf(of, known);
    for (const [entry, one] of standing) if (!known.has(entry)) known.set(entry, one);
    for (const { entry } of this.#entries) known.delete(entry);
    const once = new Map<FilingId, number>();
    for (const [entry, by] of this.#takenBack) {
      const filing = known.get(entry)?.filing ?? null;
      if (filing !== null) once.set(filing, Math.max(by, once.get(filing) ?? 0));
      known.delete(entry);
    }
    this.#listedOnce = once;
    this.#named = known;
  }
  /** One taken back since lists and answers nothing. One that is known to have answered something is an owner's own, and
   *  lists no filing: the copy may have read what it answered after it read who placed it. */
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  #unnamedOf(of: Id<"CASE">, known: ReadonlyMap<number, Named>): readonly Unnamed[] {
    const { docket, whole } = this.#state.given;
    return this.#entries.flatMap((entry) => {
      if (!LISTS.has(entry.kind) || entry.takenBack !== null || known.has(entry.entry)) return [];
      if (compareInstants(entry.publishedAt, this.#putBack) > 0) return [];
      const { listed, fit } = filingsFitting(docket, whole(), of, entry.entry);
      return listed === null ? [{ entry, fit }] : [];
    });
  }

  /** The entries after a number that the copy lacks and that may be of what came by an instant: each of which nothing
   *  here tells what it is, and of the others those that `isOne` takes. */
  #lackingFor(came: Instant | null, after: number, isOne: (named: Named) => boolean): MayBe {
    const { runs, later } = this.#lacking;
    const entries: number[] = [];
    for (const { first, last, before } of [...runs].reverse()) {
      if (!mayAnswer(before, came)) continue;
      // From the last down, so that a number an owner mistyped costs no more than the rest.
      for (let entry = last; entry >= first && entry > after; entry -= 1) {
        const named = this.#named.get(entry);
        const isLeftOut = named !== undefined && !(isOne(named) && mayAnswer(named.at ?? before, came));
        if (this.#takenBack.has(entry) || isLeftOut) continue;
        if (entries.length === MOST_NAMED) return { mayBeListedAs: entries.reverse(), notAllNamed: true };
        entries.push(entry);
      }
    }
    return { mayBeListedAs: entries.reverse(), notAllNamed: mayAnswer(later, came) };
  }

  /** Which filing each unnamed entry lists, where one alone may be it and fits by all that the entry carries, and that
   *  one may be listed by no other of them. Of a disclosure it is never said: an owner may have written the same words
   *  themselves, to answer something else that is owed. */
  listed(): readonly { readonly entry: PublishedEntry; readonly filing: FilingId }[] {
    return this.#unnamed.flatMap(({ entry, fit }) => {
      if (entry.kind === "disclosure") return [];
      const [one, ...more] = fit.filter(mayBe);
      if (one === undefined || more.length > 0 || one.fits !== "as_stated") return [];
      const { filing } = one;
      const claims = this.#unnamed.filter((other) => other.fit.some((its) => its.filing === filing && mayBe(its)));
      return claims.length === 1 ? [{ entry, filing }] : [];
    });
  }

  /** By which entries a filing may be listed already, for a call that may see it; and `isListed`, that one which the copy
   *  lacks is known to list it. It goes by when the filing was first filed: one kept to the record and made public again
   *  waits only since then, and may have been listed before. */
  async listing(ctx: CallContext, filing: FilingId): Promise<MayBe & { readonly isListed: boolean }> {
    const fitting = this.#unnamed.flatMap(({ entry, fit }) =>
      fit.some((one) => one.filing === filing) ? [entry.entry] : [],
    );
    const { runs, later } = this.#lacking;
    if (runs.length === 0 && later === null) return { ...NONE, mayBeListedAs: fitting, isListed: false };
    const read = await call(this.#state.given.ops, ctx, readFiling, { filing });
    const stands = read.ok ? read.value.stands : null;
    const takenBackBy = stands !== null && "takenBackBy" in stands ? (stands.takenBackBy ?? 0) : 0;
    const taken = Math.max(takenBackBy, this.#listedOnce.get(filing) ?? 0);
    const naming = [...this.#named].flatMap(([entry, one]) => (one.filing === filing && entry > taken ? [entry] : []));
    const filed = read.ok ? (read.value.history[0]?.at ?? null) : null;
    const lacking = this.#lackingFor(filed, Math.max(taken, ...naming), () => false);
    const all = [...fitting, ...naming, ...lacking.mayBeListedAs].sort((a, b) => a - b);
    return { mayBeListedAs: all, notAllNamed: lacking.notAllNamed, isListed: naming.length > 0 };
  }

  /** By which entries an edition may be quoted already that was published at an instant. No row says which edition an
   *  entry quotes, and one that is held says it itself. */
  quoting(publishedAt: Instant, after: number): MayBe {
    return this.#lackingFor(publishedAt, after, ({ place }) => place === "new_edition");
  }

  /** The last instant by which a disclosure was public, on whichever edition, of which nothing here says what of what is
   *  owed it answered, if anything; `null` for none. An entry answers for its whole case (`answeredOn`), so one on an
   *  earlier edition counts. It may have answered what there was by then, and nothing that came later. */
  disclosing(): Instant | null {
    const { runs, later } = this.#lacking;
    const held = this.#entries.flatMap(({ entry, kind, takenBack, publishedAt }) =>
      kind === "disclosure" &&
      takenBack === null &&
      compareInstants(publishedAt, this.#putBack) <= 0 &&
      (this.#answersUnsaid.has(entry) || this.#unnamed.some((one) => one.entry.entry === entry))
        ? [publishedAt]
        : [],
    );
    const named = [...this.#named].flatMap(([entry, { at }]) =>
      this.#answersUnsaid.has(entry) && at !== null ? [at] : [],
    );
    const unknown = runs.flatMap(({ first, last, before }) => {
      for (let entry = last; entry >= first; entry -= 1)
        if (!this.#named.has(entry) && !this.#takenBack.has(entry)) return [before];
      return [];
    });
    return [...held, ...named, ...unknown, ...(later === null ? [] : [later])].reduce<Instant | null>(
      (last, one) => (last === null || compareInstants(one, last) > 0 ? one : last),
      null,
    );
  }

  /** Whether an entry that the copy lacks may have taken back an earlier one that stands here, or is known here to have
   *  been placed, and that owes something again then. */
  takingBack(): boolean {
    const standing = [
      ...this.#entries.flatMap(({ entry, kind, takenBack }) =>
        takenBack === null && (LISTS.has(kind) || kind === "new_edition") ? [entry] : [],
      ),
      ...[...this.#named].flatMap(([entry, { place }]) => (OWES_AGAIN.has(place) ? [entry] : [])),
    ];
    return (
      standing.length > 0 &&
      isUnsure(
        this.#lackingFor(
          null,
          standing.reduce((a, b) => Math.min(a, b)),
          ({ place }) => place === "take_back",
        ),
      )
    );
  }
}
/** What is known of an entry of which only what it answered is kept. */
const ANSWERS: Named = { place: "disclosure", filing: null, at: null };
