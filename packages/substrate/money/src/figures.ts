// Which facts state one figure, by what members said of them (the contract's rule "when two facts are one figure"), the
// order of a figure's states by their sources' own dates, and which facts may state one payment though nobody has said
// so. All of it is worked out as it is read, over the acts and the facts that the call may see; nothing of it is held
// but the acts.
import { canonicalJson, type Id, type Instant, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { ReadThen } from "@civicsmith/kernel-passages";
import { append, type Row, sql } from "@civicsmith/kernel-store";
import type { DocumentId } from "@civicsmith/substrate-entities";
import { type DocumentDated, statedOrder } from "@civicsmith/substrate-time";
import type { FigureState, MayBeOne, Money, MoneyFactId, SameSaid, StatesAnswered, StatesHeld } from "../contract.ts";
import { inTransaction, isMember } from "./acts.ts";
import { Alike, type Axis } from "./alike.ts";
import { parseSayWhetherSame } from "./declare.ts";
import {
  boundOf,
  concernsSeen,
  factRow,
  factSight,
  figureOf,
  foundOf,
  isBeforeSight,
  isUnquoted,
  type SourceSight,
  seenRow,
  sourceSight,
  withdrawnOf,
} from "./facts.ts";
import { isGivenAll, unprinted } from "./kept.ts";
import { accept, must, refuse } from "./outcome.ts";
import { rowNow } from "./period.ts";
import { type Read, statesRemoved } from "./removed.ts";
import { idText, memberReason, text, textOrNull } from "./shapes.ts";
import { standingOf, standingRemoved } from "./standing.ts";
import { MoneyState, runIn, type Standing } from "./state.ts";
import { FACT, SAME_FACT, SAME_SAID, WITHDRAWAL } from "./tables.ts";
import { axis, textTold } from "./told.ts";

/** The most facts one act says one thing of. */
const SAID_MAX = 100;
/** The most facts told as ones that may state the same payment as a fact. */
const MAY_BE_ONE_MAX = 100;
/** How many ids, and how many facts that may be alike, one statement is given or reads. */
const IDS = 10_000;
const ROWS = 500;
/** Past how many others, that a fact must be set beside, what the facts concern is looked at too: it takes a read of
 *  each. */
const CROWD = 100;

type Act = SameSaid & { readonly seq: number };

const inList = (ids: readonly string[]): string => canonicalJson(ids as unknown as JsonValue);

/** By what facts have one source, as `sourceSight` tells it. */
const sourceKey = (row: Row): string =>
  [row.sight_document, row.sight_table, row.sight_binding, row.table_document].join("|");

/** Every two of a list, each pair once. */
function* pairs<T>(of: readonly T[]): Iterable<readonly [T, T]> {
  for (const [at, one] of of.entries()) for (const other of of.slice(at + 1)) yield [one, other];
}

/** Sets joined as they are found to be one. */
class Joined {
  readonly #above = new Map<string, string>();
  readonly #members = new Map<string, string[]>();

  root(id: string): string {
    let at = id;
    for (let up = this.#above.get(at); up !== undefined; up = this.#above.get(at)) at = up;
    return at;
  }

  /** All that is one with an id, itself among them. */
  members(id: string): readonly string[] {
    const root = this.root(id);
    return this.#members.get(root) ?? [root];
  }

  join(a: string, b: string): void {
    const [one, other] = [this.root(a), this.root(b)];
    if (one === other) return;
    const [into, from] = this.members(one).length < this.members(other).length ? [other, one] : [one, other];
    this.#members.set(into, [...this.members(into), ...this.members(from)]);
    this.#members.delete(from);
    this.#above.set(from, into);
  }
}

/** By what whether two facts may be one payment is told to a call: a side held only in words that are kept from it is as
 *  one left open, or the facts that it is told may be one with a kept fact would tell what stands there. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
const alikeTold = (state: MoneyState, ctx: CallContext, whole: Alike): Alike =>
  isGivenAll(ctx) ? whole : new Alike(state, (row) => isUnquoted(state, ctx, row));

/** The figures that the facts asked state, as the call sees them. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:5hqfdw — Whether two figures count as one is judged only when they are used, at the resolution asked for
export class Figures {
  readonly #state: MoneyState;
  readonly #ctx: CallContext;
  readonly #alike: Alike;
  /** By what it is told which may be one. */
  readonly #told: Alike;
  /** The facts read that the call may see, those withdrawn among them, and the ids of those it may not, and of those gone
   *  for everybody with what they were read from. */
  readonly #facts = new Map<string, Row>();
  readonly #hidden = new Set<string>();
  readonly #gone = new Map<string, Read | null>();
  /** By each fact read, what an act on it named that is gone for everybody, and what it took to see that act. */
  readonly #lost = new Map<string, ReadThen[]>();
  readonly #withdrawn = new Set<string>();
  readonly #sight = new Map<string, SourceSight>();
  /** Since when the call could read each fact read that rests on a table's row. */
  readonly #since = new Map<string, Instant>();
  readonly #stands: Standing;
  /** The acts that name a fact read, by its id: those whose facts the call may all see, and whether there are others. */
  readonly #acts = new Map<string, Act[]>();
  readonly #actHidden = new Set<string>();
  readonly #joined = new Joined();
  /** The facts said to be another figure than a fact, by an act that holds. */
  readonly #parted = new Map<string, Set<string>>();
  readonly #concerns = new Map<string, readonly (readonly string[])[]>();
  readonly #gathered = new Set<string>();
  #order: ReturnType<typeof statedOrder> | null = null;

  constructor(state: MoneyState, ctx: CallContext, asked: readonly string[], told?: Alike) {
    this.#state = state;
    this.#ctx = ctx;
    this.#alike = new Alike(state);
    this.#stands = state.standing();
    this.#told = told ?? alikeTold(state, ctx, this.#alike);
    this.#judge(this.#gather(asked));
  }

  // ---- what is read ----

  /** Reads the facts not read yet of those named, each with its period afresh, the ones the call may not see apart. */
  #load(ids: readonly string[]): void {
    const missing = [...new Set(ids)].filter(
      (id) => !this.#facts.has(id) && !this.#hidden.has(id) && !this.#gone.has(id),
    );
    for (let at = 0; at < missing.length; at += IDS) {
      const listed = inList(missing.slice(at, at + IDS));
      for (const row of this.#state.rows(
        sql`SELECT * FROM ${FACT} WHERE id IN (SELECT value FROM json_each(${listed}))`,
      )) {
        const [id, sight] = [text(row.id), sourceKey(row)];
        const source = this.#sight.get(sight) ?? sourceSight(this.#state, this.#ctx, row);
        this.#sight.set(sight, source);
        if (source.since !== null) this.#since.set(id, source.since);
        const is = factSight(this.#state, this.#ctx, row, this.#stands, source);
        if (is === "seen") this.#facts.set(id, rowNow(this.#state, this.#ctx, row));
        else if (is === "gone")
          this.#gone.set(
            id,
            source.document === null ? null : { document: source.document, at: text(row.made_at) as Instant },
          );
        else this.#hidden.add(id);
      }
      for (const row of this.#state.rows(
        sql`SELECT fact FROM ${WITHDRAWAL} WHERE fact IN (SELECT value FROM json_each(${listed}))`,
      ))
        this.#withdrawn.add(text(row.fact));
    }
  }

  /** The acts on any of the facts, whole, that weren't read yet. */
  #actsOn(facts: readonly string[], read: ReadonlySet<number>): readonly Act[] {
    const acts = new Map<number, Omit<Act, "facts"> & { facts: MoneyFactId[] }>();
    for (let at = 0; at < facts.length; at += IDS)
      for (const row of this.#state.rows(
        sql`SELECT s.seq, s.same, s.reason, s.author, s.made_at, f.fact FROM ${SAME_SAID} s JOIN ${SAME_FACT} f ON f.said = s.seq WHERE s.seq IN (SELECT said FROM ${SAME_FACT} WHERE fact IN (SELECT value FROM json_each(${inList(facts.slice(at, at + IDS))}))) ORDER BY s.seq, f.write_order`,
      )) {
        const seq = Number(row.seq);
        if (read.has(seq)) continue;
        const act = acts.get(seq) ?? {
          seq,
          facts: [],
          same: Number(row.same) === 1,
          reason: text(row.reason),
          by: text(row.author) as SameSaid["by"],
          at: text(row.made_at) as Instant,
        };
        const fact = text(row.fact) as MoneyFactId;
        if (!act.facts.includes(fact)) act.facts.push(fact);
        acts.set(seq, act);
      }
    return [...acts.values()];
  }

  /** Reads the facts asked, and from each the acts on it, the facts that they name and the fact it adjusts, until nothing
   *  new is named; and answers the acts that the call may see, the latest first. An act that names a fact out of the
   *  call's sight, or was made before the call could read one of them, is, for it, none: only that there was one is kept,
   *  for whom it is told to. One that names a fact gone
   *  with what it was read from is none for anybody, which each other fact that it named tells (`removed`). */
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  #gather(asked: readonly string[]): readonly Act[] {
    const read = new Set<number>();
    const acts: Act[] = [];
    let next: readonly string[] = [...new Set(asked)];
    while (next.length > 0) {
      const from = next;
      this.#load(from);
      const seen = from.filter((id) => this.#facts.has(id));
      const found = this.#actsOn(seen, read);
      this.#load(found.flatMap((act) => act.facts));
      const named = new Set<string>();
      for (const act of found) {
        read.add(act.seq);
        // Before what went is told of, since a note of that would tell of the act.
        if (act.facts.some((fact) => isBeforeSight(act.at, this.#since.get(fact) ?? null))) {
          for (const fact of act.facts) this.#actHidden.add(fact);
          continue;
        }
        if (!act.facts.every((fact) => this.#facts.has(fact))) {
          if (act.facts.some((fact) => this.#hidden.has(fact))) for (const fact of act.facts) this.#actHidden.add(fact);
          else this.#lose(act);
          continue;
        }
        acts.push(act);
        for (const fact of act.facts) {
          this.#acts.set(fact, [...(this.#acts.get(fact) ?? []), act]);
          named.add(fact);
        }
      }
      for (const id of seen) {
        const adjusted = textOrNull(this.#facts.get(id)?.adjusts);
        if (adjusted !== null) named.add(adjusted);
      }
      for (const id of from) this.#gathered.add(id);
      next = [...named].filter((id) => !this.#gathered.has(id));
    }
    return acts.sort((a, b) => b.seq - a.seq);
  }

  /** Keeps, for each fact of an act that stays, what the act named that is gone; one withdrawn before is missed by
   *  nobody. Whoever saw the act saw the document of every fact in it. */
  #lose({ facts }: Act): void {
    const gone = facts.flatMap((fact) => (this.#withdrawn.has(fact) ? [] : (this.#gone.get(fact) ?? [])));
    const documents = new Set([
      ...facts.flatMap((fact) => this.#gone.get(fact)?.document ?? []),
      ...facts.flatMap((fact) => {
        const row = this.#facts.get(fact);
        return (row === undefined ? null : this.#sight.get(sourceKey(row))?.document) ?? [];
      }),
    ]);
    const rests = gone.map(
      ({ document, at }): ReadThen => ({
        readIn: [document as Id<string>],
        seenBy: [...documents].filter((one) => one !== document) as Id<string>[],
        at,
      }),
    );
    for (const fact of facts)
      if (this.#facts.has(fact)) this.#lost.set(fact, [...(this.#lost.get(fact) ?? []), ...rests]);
  }

  // ---- which are one ----

  #row(id: string): Row {
    const row = this.#facts.get(id);
    if (row === undefined) throw new TypeError("money: a fact was judged that was not read");
    return row;
  }

  #apart(a: string, b: string, first: boolean, by = this.#alike): readonly Axis[] {
    const [one, other] = [this.#row(a), this.#row(b)];
    return by.apart(one, other, () => this.areOne(text(one.adjusts), text(other.adjusts)), first);
  }

  /** How many facts stand under a fact, each adjusting the next. Alike facts adjust alike ones, so they stand at one
   *  height, and what a fact adjusts is judged before the fact is. */
  #height(id: string, known: Map<string, number>): number {
    const under: string[] = [];
    let at: string | null = id;
    while (at !== null && !known.has(at)) {
      under.push(at);
      at = textOrNull((this.#facts.get(at) ?? factRow(this.#state, at))?.adjusts);
    }
    let height = at === null ? -1 : (known.get(at) as number);
    for (const one of under.reverse()) known.set(one, ++height);
    return known.get(id) as number;
  }

  #part(a: string, b: string): void {
    for (const [one, other] of [
      [a, b],
      [b, a],
    ] as const)
      this.#parted.set(one, (this.#parted.get(one) ?? new Set()).add(other));
  }

  /** Whether an act that holds says that a fact, or one that is one with it, is another figure than the other. */
  #saidApart(a: string, b: string): boolean {
    const other = this.#joined.root(b);
    return this.#joined
      .members(a)
      .some((one) => [...(this.#parted.get(one) ?? [])].some((two) => this.#joined.root(two) === other));
  }

  /** Goes through the acts from the latest to the earliest, so that what was said last holds first. An act that says two
   *  parts every two of its facts that aren't one already. One that says one joins those that are kept apart from none
   *  of the others it names, whether by a later act or since a state of the one isn't alike to a state of the other, and
   *  so doesn't turn on the order they are named in. A withdrawn fact links as it did and, since it is no state any
   *  more, keeps nothing apart by what it states. */
  #judge(acts: readonly Act[]): void {
    const heights = new Map<string, number>();
    const height = (id: string) => this.#height(id, heights);
    const levels = [...new Set(acts.flatMap((act) => act.facts.map(height)))].sort((a, b) => a - b);
    for (const level of levels)
      for (const act of acts) {
        const here = act.facts.filter((id) => height(id) === level);
        if (!act.same) {
          for (const [a, b] of pairs(here)) if (!this.areOne(a, b)) this.#part(a, b);
          continue;
        }
        // Facts of two heights aren't alike, so each keeps the other from being joined.
        if (here.length < act.facts.length) continue;
        const figures = [...new Set(here.map((id) => this.#joined.root(id)))];
        const kept = new Set<string>();
        for (const [a, b] of pairs(figures))
          if (this.#saidApart(a, b) || this.unlike(a, b) !== null) kept.add(a).add(b);
        const [first, ...rest] = figures.filter((id) => !kept.has(id));
        if (first !== undefined) for (const one of rest) this.#joined.join(first, one);
      }
    for (const act of acts)
      if (!act.same) for (const [a, b] of pairs(act.facts)) if (height(a) !== height(b)) this.#part(a, b);
  }

  // ---- what is answered ----

  /** Whether two facts are one figure. */
  areOne(a: string, b: string): boolean {
    return a === b || this.#joined.root(a) === this.#joined.root(b);
  }

  /** Whether an act that holds says that two facts are two figures. */
  areTwo(a: string, b: string): boolean {
    return !this.areOne(a, b) && this.#saidApart(a, b);
  }

  /** The states of a fact's figure: the facts that are one with it, itself among them, but for those withdrawn. */
  states(id: string): readonly string[] {
    return this.#joined.members(id).filter((one) => !this.#withdrawn.has(one));
  }

  /** The first two states of the two facts' figures that aren't alike, with all that they differ in, or `null`. */
  unlike(
    a: string,
    b: string,
    by = this.#alike,
  ): { readonly facts: readonly [string, string]; readonly axes: readonly Axis[] } | null {
    for (const one of this.states(a))
      for (const other of this.states(b))
        if (this.#apart(one, other, true, by).length > 0)
          return { facts: [one, other], axes: this.#apart(one, other, false, by) };
    return null;
  }

  /** The document a fact rests on in the end, with the date a member gave a table's source; `null` where none is told. */
  #document(row: Row): DocumentDated | null {
    if (row.sight_document !== null) return { document: text(row.sight_document) as DocumentId, byMember: null };
    const bound = boundOf(this.#state, this.#ctx, row);
    if (bound?.passage === undefined) return null;
    return { document: bound.passage.document as DocumentId, byMember: bound.dated ?? null };
  }

  /** Whether two facts come from two documents; two from tables whose documents aren't told do, unless the table is
   *  one. */
  #fromTwo(a: Row, b: Row): boolean {
    const [one, other] = [this.#document(a), this.#document(b)];
    return one === null && other === null ? a.sight_table !== b.sight_table : one?.document !== other?.document;
  }

  /** The events, the lines and the entities a fact concerns, as the call sees them. */
  #concerned(id: string): readonly (readonly string[])[] {
    const known = this.#concerns.get(id);
    if (known !== undefined) return known;
    const all = concernsSeen(this.#state, this.#ctx, id) as readonly string[];
    const kinds = ["EVT-", "LIN-"].map((prefix) => all.filter((one) => one.startsWith(prefix)));
    const parted = [...kinds, all.filter((one) => !kinds.flat().includes(one))];
    this.#concerns.set(id, parted);
    return parted;
  }

  /** Whether what two facts concern tells them apart: of events, of lines or of entities, each names one that the other,
   *  which names some, doesn't. Where all that the one names is among what the other does, it only states less. */
  #concernsApart(a: string, b: string): boolean {
    const other = this.#concerned(b);
    return this.#concerned(a).some((of, at) => {
      const others = other[at] ?? [];
      return of.some((one) => !others.includes(one)) && others.some((one) => !of.includes(one));
    });
  }

  /** Whether two facts may state one payment though nobody has said whether they do, as the contract's `StatesAnswered`
   *  has it. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  mayBeOne(a: string, b: string): boolean {
    if (this.#withdrawn.has(a) || this.#withdrawn.has(b) || this.areOne(a, b)) return false;
    if (this.#apart(a, b, true, this.#told).length > 0 || this.areTwo(a, b)) return false;
    const [one, other] = [this.#row(a), this.#row(b)];
    // Said to be one, and left open by what was said later.
    const leftOpen = (this.#acts.get(a) ?? []).some((act) => act.same && (act.facts as readonly string[]).includes(b));
    if (!leftOpen && (!this.#fromTwo(one, other) || this.#told.wordsApart(one, other) || this.#concernsApart(a, b)))
      return false;
    return this.unlike(a, b, this.#told) === null;
  }

  /** Whether a fact was read, and the call may see it. */
  holds(id: string): boolean {
    return this.#facts.has(id);
  }

  /** Whether the call may not see the fact, or one that an act on it, or on another of its figure, names. */
  unseen(id: string): boolean {
    return this.#hidden.has(id) || this.#joined.members(id).some((one) => this.#actHidden.has(one));
  }

  /** The order of every two of a figure's states, by their documents' own dates. The documents of all the figures read
   *  are asked of together. */
  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  #later(states: readonly string[]): ReadonlyMap<string, readonly string[]> {
    if (states.length < 2) return new Map();
    const sourceOf = (id: string) => this.#document(this.#row(id));
    this.#order ??= statedOrder(this.#state.time, this.#ctx, [
      ...new Set(
        [...this.#facts.keys()]
          .filter((id) => this.states(id).length > 1)
          .flatMap((id) => sourceOf(id)?.document ?? []),
      ),
    ]);
    const order = this.#order;
    const sources = new Map(states.map((id) => [id, sourceOf(id)]));
    return new Map(
      states.map((id) => {
        const own = sources.get(id) ?? null;
        const earlier = states.filter((other) => {
          const its = sources.get(other) ?? null;
          return own !== null && its !== null && own.document !== its.document && order(own, its) === "later";
        });
        return [id, earlier];
      }),
    );
  }

  /** The states of a fact's figure, the later first and those out of order last. */
  ordered(id: string): readonly Pick<FigureState, "fact" | "place" | "laterThan">[] {
    const states = [...this.states(id)].sort();
    const later = this.#later(states);
    const under = (one: string) => later.get(one) ?? [];
    const placed = states.filter((one) => under(one).length > 0 || states.some((other) => under(other).includes(one)));
    const places = placesOf(placed, under);
    return states
      .map((one) => ({
        fact: one as MoneyFactId,
        place: places.get(one) ?? null,
        laterThan: under(one) as MoneyFactId[],
      }))
      .sort((a, b) => (b.place ?? 0) - (a.place ?? 0) || b.laterThan.length - a.laterThan.length);
  }

  /** The figure a fact states. */
  held(id: string): StatesHeld {
    const own = this.#joined.members(id);
    const others = new Set(
      own.flatMap((one) => [...(this.#parted.get(one) ?? [])]).flatMap((one) => this.#joined.members(one)),
    );
    const acts = new Map(
      [...own, ...others].flatMap((one) => (this.#acts.get(one) ?? []).map((act) => [act.seq, act])),
    );
    return {
      states: this.ordered(id).map((state) => {
        const row = this.#row(state.fact);
        const isKept = isUnquoted(this.#state, this.#ctx, row);
        return {
          fact: state.fact,
          figure: (isKept ? unprinted(figureOf(row)) : figureOf(row)) as FigureState["figure"],
          standing: standingOf(this.#state, this.#ctx, row),
          standingRemoved: standingRemoved(this.#state, this.#ctx, row),
          place: state.place,
          laterThan: state.laterThan,
          ...foundOf(this.#state, row),
          ...(isKept ? { membersOnly: true as const } : {}),
        };
      }),
      others: [...others].filter((one) => !this.#withdrawn.has(one)).sort() as MoneyFactId[],
      said: [...acts.values()].sort((a, b) => a.seq - b.seq).map(({ seq: _seq, ...said }) => said),
      removed: statesRemoved(
        this.#state,
        this.#ctx,
        this.#row(id),
        own.flatMap((one) => this.#lost.get(one) ?? []),
      ),
    };
  }

  /** Where a fact comes from, as one text: two facts come from two documents (`#fromTwo`) where it differs. */
  #source(row: Row): string {
    const own = this.#document(row);
    return own === null ? `table ${row.sight_table}` : `document ${own.document}`;
  }

  /** Of facts of one kind, phase, stage and currency, every two from two documents, but for those that something both
   *  state tells apart. Facts by the thousand are of one kind, so a fact is set beside those alone that say the same as it
   *  of one thing, or leave that open: of the thing for which these are the fewest. */
  *#near(ids: readonly string[]): Iterable<readonly [string, string]> {
    const rows = ids.map((id) => this.#row(id));
    const numbered = new Map<string, number>();
    const source = rows.map((row) => {
      const from = this.#source(row);
      const at = numbered.get(from) ?? numbered.size;
      numbered.set(from, at);
      return at;
    });
    if (numbered.size < 2) return;
    const things = new Things();
    for (const [at, row] of rows.entries())
      things.add(at, [...this.#told.keysOf(row), [row.adjusts === null ? "" : this.#joined.root(text(row.adjusts))]]);
    if (rows.some((_, at) => things.fewest(at) > CROWD))
      for (const [at, id] of ids.entries()) things.add(at, this.#concerned(id));
    for (const [at, one] of ids.entries())
      for (const place of things.beside(at)) {
        const other = ids[place];
        if (place > at && source[place] !== source[at] && other !== undefined) yield [one, other];
      }
  }

  /** Of the facts named, those that may state one payment, in groups that hang together. */
  unsaid(ids: readonly string[]): readonly (readonly MoneyFactId[])[] {
    const asked = new Set([...ids].filter((id) => this.#facts.has(id) && !this.#withdrawn.has(id)));
    const hang = new Joined();
    const found = new Set<string>();
    const look = (a: string, b: string): void => {
      if (hang.root(a) === hang.root(b) || !this.mayBeOne(a, b)) return;
      hang.join(a, b);
      found.add(a);
    };
    // Two that were said to be one may be left open wherever they come from.
    for (const act of new Set([...this.#acts.values()].flat()))
      if (act.same) for (const [a, b] of pairs(act.facts.filter((id) => asked.has(id)))) look(a, b);
    const like = new Map<string, string[]>();
    for (const id of asked) {
      const key = bucketOf(this.#row(id));
      const some = like.get(key);
      if (some === undefined) like.set(key, [id]);
      else some.push(id);
    }
    for (const some of like.values()) for (const [a, b] of this.#near(some)) look(a, b);
    return [...new Set([...found].map((id) => hang.root(id)))].map(
      (id) => [...hang.members(id)].sort() as MoneyFactId[],
    );
  }
}

/** One thing that tells facts apart: the keys that each gives of it, by its place; the places by key; and those of the
 *  facts that leave it open. */
type Thing = {
  readonly given: Map<number, readonly string[]>;
  readonly by: Map<string, number[]>;
  readonly open: number[];
};

/** What facts state of the things that tell two of them apart, by the place of each in a list. Of a thing, a fact gives
 *  keys, or none where it leaves it open; and two that both give some, and none the same, are told apart by it. */
class Things {
  readonly #things: Thing[] = [];
  readonly #first = new Map<number, number>();

  /** Adds what the fact at a place gives of further things, one list of keys for each. */
  add(at: number, given: readonly (readonly string[])[]): void {
    const first = this.#first.get(at) ?? 0;
    this.#first.set(at, first + given.length);
    for (const [nth, keys] of given.entries()) {
      const thing: Thing = this.#things[first + nth] ?? { given: new Map(), by: new Map(), open: [] };
      this.#things[first + nth] = thing;
      if (keys.length === 0) thing.open.push(at);
      else thing.given.set(at, keys);
      for (const key of keys) {
        const some = thing.by.get(key);
        if (some === undefined) thing.by.set(key, [at]);
        else some.push(at);
      }
    }
  }

  /** The places of the facts that a thing doesn't tell apart from the one at a place, by the thing for which these are
   *  the fewest; every place where the fact leaves all open. */
  #least(at: number): readonly (readonly number[])[] | null {
    let least: readonly (readonly number[])[] | null = null;
    let fewest = this.#first.size;
    for (const { given, by, open } of this.#things) {
      const keys = given.get(at);
      if (keys === undefined) continue;
      const lists = [...keys.map((key) => by.get(key) ?? []), open];
      const many = lists.reduce((sum, list) => sum + list.length, 0);
      if (many < fewest) [least, fewest] = [lists, many];
    }
    return least;
  }

  /** How many places `beside` gives. */
  fewest(at: number): number {
    return this.#least(at)?.reduce((sum, list) => sum + list.length, 0) ?? this.#first.size;
  }

  *beside(at: number): Iterable<number> {
    const least = this.#least(at);
    if (least === null) yield* this.#first.keys();
    else for (const list of least) yield* list;
  }
}

/** What two alike facts hold the same of whatever their sources leave open, as one key. */
const bucketOf = (row: Row): string => JSON.stringify([row.kind, row.phase, row.stage, row.currency]);

/** States in one row, by whom each is later than: as many places as keep every state of a higher one later than every
 *  one of a lower. Such a parting puts first the states that are later than the fewest, so only a row sorted so can be
 *  parted, and it is wherever each of the rest is later than each before. */
function placesOf(states: readonly string[], under: (id: string) => readonly string[]): ReadonlyMap<string, number> {
  const sorted = [...states].sort((a, b) => under(a).length - under(b).length);
  const places = new Map<string, number>();
  let place = 1;
  for (const [at, id] of sorted.entries()) {
    const before = sorted.slice(0, at);
    if (at > 0 && sorted.slice(at).every((one) => before.every((other) => under(one).includes(other)))) place++;
    places.set(id, place);
  }
  return places;
}

// canon:m3nb22 — A count is a disclosure
const listedOf = (ids: readonly string[]): MayBeOne => ({
  facts: ids.slice(0, MAY_BE_ONE_MAX) as MoneyFactId[],
  more: ids.length > MAY_BE_ONE_MAX,
});

/** The facts that may state the same payment as one, of all that the call may see, looked for in the order of their ids
 *  and no further than one past those told. */
export function mayBeOneOfAll(state: MoneyState, ctx: CallContext, row: Row): MayBeOne {
  const id = text(row.id);
  if (withdrawnOf(state, id) !== null) return listedOf([]);
  const alike = alikeTold(state, ctx, new Alike(state));
  const found: string[] = [];
  let after = "";
  for (;;) {
    const rows = state.rows(
      sql`SELECT * FROM ${FACT} WHERE id > ${after} AND id <> ${id} AND figure <> 'null' AND kind = ${text(row.kind)} AND phase = ${text(row.phase)} AND stage IS ${textOrNull(row.stage)} AND currency = ${text(row.currency)} AND (adjusts IS NULL) = ${row.adjusts === null ? 1 : 0} AND coalesce(payer_entity = ${textOrNull(row.payer_entity)}, 1) AND coalesce(payee_entity = ${textOrNull(row.payee_entity)}, 1) AND id NOT IN (SELECT fact FROM ${WITHDRAWAL}) ORDER BY id LIMIT ${ROWS}`,
    );
    const near = rows
      .map((one) => rowNow(state, ctx, one))
      .filter((one) => alike.apart(row, one, () => true, true).length === 0)
      .map((one) => text(one.id));
    if (near.length > 0) {
      const beside = new Figures(state, ctx, [id, ...near], alike);
      found.push(...near.filter((one) => beside.holds(one) && beside.mayBeOne(id, one)));
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < ROWS || found.length > MAY_BE_ONE_MAX) return listedOf(found);
    after = text(last.id);
  }
}

/** For each of some facts, those of a list that may state the same payment. */
export function mayBeOneAmong(
  state: MoneyState,
  ctx: CallContext,
  some: readonly Row[],
  list: readonly Row[],
): (id: string) => MayBeOne {
  const alike = alikeTold(state, ctx, new Alike(state));
  const like = new Map<string, Row[]>();
  for (const row of list) {
    const key = bucketOf(row);
    const some = like.get(key);
    if (some === undefined) like.set(key, [row]);
    else some.push(row);
  }
  const near = new Map(
    some.map((row) => [
      text(row.id),
      (like.get(bucketOf(row)) ?? [])
        .filter((one) => one.id !== row.id && alike.apart(row, one, () => true, true).length === 0)
        .map((one) => text(one.id)),
    ]),
  );
  const figures = new Figures(
    state,
    ctx,
    [...near].flatMap(([id, beside]) => (beside.length > 0 ? [id, ...beside] : [])),
    alike,
  );
  return (id) => listedOf((near.get(id) ?? []).filter((one) => figures.mayBeOne(id, one)).sort());
}

/** The figures that some facts state with others; a fact nobody spoke of states its own alone. */
export function figuresSaid(state: MoneyState, ctx: CallContext, facts: readonly Row[]): Figures {
  const said = new Set(state.rows(sql`SELECT DISTINCT fact FROM ${SAME_FACT}`).map((row) => text(row.fact)));
  return new Figures(
    state,
    ctx,
    facts.map((row) => text(row.id)).filter((id) => said.has(id)),
  );
}

// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:5hqfdw — Whether two figures count as one is judged only when they are used, at the resolution asked for
export function statesOf(money: Money, ctx: CallContext, facts: readonly Id<string>[], words?: "all"): StatesAnswered {
  const state = MoneyState.of(money).serve();
  const figures = new Figures(state, ctx, facts, words === "all" ? new Alike(state) : undefined);
  return {
    held: facts.map((id) => (figures.holds(id) ? figures.held(id) : null)),
    unsaid: figures.unsaid(facts),
    unseen: facts.some((id) => figures.unseen(id)),
  };
}

/** Records what a member said of some facts: that they state one figure, where they and all that is one with any of them
 *  are alike, or each its own. */
// canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, concludes, files and sends
export async function sayWhetherSameRun(
  state: MoneyState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<
    SameSaid,
    | "arguments_malformed"
    | "not_a_member"
    | "text_malformed"
    | "fact_unknown"
    | "fact_withdrawn"
    | "not_one_figure"
    | "same_standing",
    OffendingItems
  >
> {
  const args = parseSayWhetherSame(given);
  if (!args.ok) return args;
  if (!isMember(ctx)) return refuse("not_a_member");
  const reason = memberReason(args.value.reason);
  if (reason === null) return refuse("text_malformed", textTold("reason", args.value.reason));
  const { same } = args.value;
  const facts = [...new Set(args.value.facts)] as MoneyFactId[];
  if (facts.length < 2 || facts.length > SAID_MAX) return refuse("arguments_malformed");
  for (const id of facts) {
    if (seenRow(state, ctx, id) === null) return refuse("fact_unknown", idText(id) === null ? {} : { items: [id] });
    if (withdrawnOf(state, id) !== null) return refuse("fact_withdrawn", { items: [id] });
  }
  const figures = new Figures(state, ctx, facts);
  if (same)
    for (const [a, b] of pairs(facts)) {
      const unlike = figures.areOne(a, b) ? null : figures.unlike(a, b);
      if (unlike !== null)
        return refuse("not_one_figure", {
          items: unlike.facts as readonly string[] as readonly MoneyFactId[],
          facts: unlike.axes.map(axis),
        });
    }
  if ([...pairs(facts)].every(([a, b]) => (same ? figures.areOne(a, b) : figures.areTwo(a, b))))
    return refuse("same_standing");
  const at = state.now();
  return inTransaction(state, ctx, (tx) => {
    const [made] = runIn(
      tx,
      sql`INSERT INTO ${SAME_SAID} (same, reason, author, made_at) VALUES (${same ? 1 : 0}, ${reason}, ${ctx.caller}, ${at}) RETURNING seq`,
    );
    const said = Number(made?.seq);
    for (const fact of facts) must(append(tx, SAME_FACT, { said, fact }), "a fact an act names");
    return accept({ facts, same, reason, by: ctx.caller as SameSaid["by"], at });
  });
}
