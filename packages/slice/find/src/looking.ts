// How a lane is looked in: the ways its things are asked for, one after another where they cannot be asked at once;
// the documents carried over to it, some at a time; and one bounded look after another, each taken up where the last
// ended.
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import type { Cut, Lane, OrderTold } from "../contract.ts";
import type { Call } from "./call.ts";
import { documentParts, meets } from "./judging.ts";
import type { NarrowedFrom } from "./narrowing.ts";
import type { FieldAsked, Way } from "./plan.ts";
import type { Scope } from "./scope.ts";
import { byText, NARROWED_MAX } from "./values.ts";

/** What is asked of one lane: its ways, where, in what order, and the days asked. */
export type LaneAsk = {
  readonly lane: Lane;
  readonly ways: readonly Way[];
  readonly scope: Scope;
  readonly order: OrderTold;
  readonly on: { readonly from: string; readonly to: string } | null;
};

/** A thing found: itself, its id, what of the ask is undetermined of it, and, where the lane's order is that of the
 *  rows it reads, where a look begins that goes on after it. */
export type Found<T> = {
  readonly id: string;
  readonly thing: T;
  readonly undetermined: readonly string[];
  readonly at?: JsonValue;
};

/** Where the documents carried over to a lane go on, `null` for the start: after one of those named where the call
 *  looks, or where an owner's records were left. */
export type BatchFrom = { readonly after: string } | NarrowedFrom | null;
/** The documents carried over to a lane at once, `null` for all there are; whether a document was in an earlier batch,
 *  whose things were given then; what cut them; and where the next batch begins, `null` for no more. */
export type Batch = {
  readonly documents: readonly Id<string>[] | null;
  readonly isFirst: boolean;
  readonly wasEarlier: (document: Id<string>) => boolean;
  readonly cuts: readonly Cut[];
  readonly next: BatchFrom;
};

/** One look at a lane: what is asked at once, the documents carried over, where it begins and how many things are
 *  enough, past which a look in the lane's own order need not go. */
export type Look = {
  readonly ask: LaneAsk;
  readonly ways: readonly Way[];
  /** The ways asked before these, whose things were given then. */
  readonly earlier: readonly Way[];
  readonly batch: Batch;
  readonly from: JsonValue;
  readonly enough: number;
};
/** What a look found, in its order; whether a bound cut it; where the next begins, `null` at the end; and whether what
 *  lies past the bound is on no page. */
export type Looked<T> = {
  readonly found: readonly Found<T>[];
  readonly cut: boolean;
  readonly next: JsonValue;
  readonly lost?: boolean;
};
export type LookIn<T> = (call: Call, look: Look) => Looked<T>;

// ---- the documents carried over ----

const ALL: Batch = { documents: null, isFirst: true, wasEarlier: () => false, cuts: [], next: null };

/** The part of a way that only another package can judge of a document, which is run first. */
const narrower = (ways: readonly Way[]): FieldAsked | null =>
  ways.length === 1 ? (documentParts(ways).find(({ owner }) => owner !== null) ?? null) : null;

/** The documents of a batch, from where the one before it ended. */
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
function batchOf(
  call: Call,
  ways: readonly Way[],
  among: readonly Id<string>[] | null,
  given: ReadonlySet<string>,
  from: BatchFrom,
): Batch {
  const part = narrower(ways);
  const isFirst = from === null;
  if (among !== null) {
    const after = from !== null && "after" in from ? from.after : null;
    const start = after === null ? 0 : among.findIndex((id) => byText(id, after) > 0);
    const rest = start < 0 ? [] : among.slice(start);
    const asked = rest.slice(0, NARROWED_MAX);
    const last = asked.at(-1);
    if (part !== null) call.facts.ready([part], asked);
    const isMore = rest.length > asked.length && last !== undefined;
    return {
      documents: part === null ? asked : asked.filter((id) => call.facts.verdict(part, id) !== false),
      isFirst,
      wasEarlier: (id) => after !== null && given.has(id) && byText(id, after) <= 0,
      cuts: isMore ? [{ by: "within" }] : [],
      next: isMore ? { after: last } : null,
    };
  }
  if (part === null || part.owner === null) return ALL;
  const { documents, wasEarlier, next } = call.facts.narrowed(part, from !== null && "carried" in from ? from : null);
  return { documents, isFirst, wasEarlier, cuts: next === null ? [] : [{ by: "narrowing", lane: part.owner }], next };
}

// ---- one look after another ----

/** Where a lane is: the ways asked, the batch of documents, and where in them. */
export type Place = { readonly ways: number; readonly batch: BatchFrom; readonly at: JsonValue };
export const START: Place = { ways: 0, batch: null, at: null };

/** The ways that are asked at once: all of them, unless one needs its documents carried over from another lane, or the
 *  lane asks its owner. */
function groupsOf({ ways, lane }: LaneAsk, call: Call): readonly (readonly Way[])[] {
  const isOwned = documentParts(ways).some(({ owner }) => owner !== null);
  const isAskedOfOwner = lane === "content" || call.words.dimensions.has(lane);
  return isOwned || isAskedOfOwner ? ways.map((way) => [way]) : [ways];
}

/** One lane as it is looked in for one call. */
export class LaneWalk<T> {
  readonly ask: LaneAsk;
  readonly #call: Call;
  readonly #lookIn: LookIn<T>;
  readonly #groups: readonly (readonly Way[])[];
  /** The documents carried over to it, in the order of their ids. */
  readonly #documents: readonly Id<string>[] | null;
  readonly #named: ReadonlySet<string>;

  constructor(call: Call, ask: LaneAsk, lookIn: LookIn<T>, documents: readonly Id<string>[] | null) {
    this.ask = ask;
    this.#call = call;
    this.#lookIn = lookIn;
    this.#groups = groupsOf(ask, call);
    this.#documents = documents === null ? null : [...documents].sort(byText);
    this.#named = new Set(documents);
  }

  /** Looks once from a place, answering what was found, what cut the look, and the place the next begins at. */
  look(
    place: Place,
    enough: number,
  ): {
    readonly found: readonly Found<T>[];
    readonly cuts: readonly Cut[];
    readonly lost: boolean;
    readonly next: Place | null;
  } {
    const ways = this.#groups[place.ways] ?? [];
    const batch = batchOf(this.#call, ways, this.#documents, this.#named, place.batch);
    const {
      found,
      cut,
      next,
      lost = false,
    } = this.#lookIn(this.#call, {
      ask: this.ask,
      ways,
      earlier: this.#groups.slice(0, place.ways).flat(),
      batch,
      from: place.at,
      enough,
    });
    return {
      found,
      lost,
      cuts: [...(cut ? [{ by: "own_bound" } as const] : []), ...batch.cuts, ...cutsOf(this.#call, this.ask.ways)],
      next:
        next !== null
          ? { ...place, at: next }
          : batch.next !== null
            ? { ways: place.ways, batch: batch.next, at: null }
            : place.ways + 1 < this.#groups.length
              ? { ways: place.ways + 1, batch: null, at: null }
              : null,
    };
  }
}

/** The lanes among those that judge what is asked whose owners had more to go through than was read. */
export const cutsOf = (call: Call, ways: readonly Way[]): readonly Cut[] =>
  documentParts(ways).flatMap(({ owner }): readonly Cut[] =>
    owner !== null && call.facts.cutBy.has(owner) ? [{ by: "narrowing", lane: owner }] : [],
  );

/** Cuts, each given once. */
export const distinct = (cuts: readonly Cut[]): readonly Cut[] => [
  ...new Map(cuts.map((cut) => [cut.by === "narrowing" ? cut.lane : `(${cut.by})`, cut])).values(),
];

/** Whether a thing was given for one of an earlier batch, of the documents it is looked for by. */
export const givenBefore = (
  call: Call,
  { batch, ways }: Look,
  own: Parameters<typeof meets>[2],
  documents: readonly Id<string>[],
): boolean => {
  const earlier = batch.isFirst ? [] : documents.filter(batch.wasEarlier);
  return earlier.length > 0 && ways.some((way) => meets(call, way, own, earlier) !== false);
};
