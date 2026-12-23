// How a lane is looked in: the ways its things are asked for, one after another where they cannot be asked at once;
// the documents carried over to it, some at a time; and one bounded look after another, each taken up where the last
// ended.
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import type { Cut, Lane, OrderTold } from "../contract.ts";
import type { Call } from "./call.ts";
import { documentsOf } from "./facts.ts";
import { documentParts, meets } from "./judging.ts";
import type { FieldAsked, Way } from "./plan.ts";
import type { Scope } from "./scope.ts";
import { NARROWED_MAX } from "./values.ts";

/** What is asked of one lane: its ways, where, in what order, and the days asked. */
export type LaneAsk = {
  readonly lane: Lane;
  readonly ways: readonly Way[];
  readonly scope: Scope;
  readonly order: OrderTold;
  readonly on: { readonly from: string; readonly to: string } | null;
};

/** A thing found: itself, its id by which its place in an order is kept, and what of the ask is undetermined of it. */
export type Found<T> = { readonly id: string; readonly thing: T; readonly undetermined: readonly string[] };

/** The documents carried over to a lane at once, `null` for all there are, in the order of their ids; whether a
 *  document was in an earlier batch, whose things were given then; and what cut them. */
export type Batch = {
  readonly documents: readonly Id<string>[] | null;
  readonly isFirst: boolean;
  readonly wasEarlier: (document: Id<string>) => boolean;
  readonly cuts: readonly Cut[];
  readonly more: boolean;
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

const ALL: Batch = { documents: null, isFirst: true, wasEarlier: () => false, cuts: [], more: false };

/** The part of a way that only another package can judge of a document, which is run first. */
const narrower = (ways: readonly Way[]): FieldAsked | null =>
  ways.length === 1 ? (documentParts(ways).find(({ owner }) => owner !== null) ?? null) : null;

/** The documents of a batch, by its number. */
// canon:h231mb — One search answers in lanes, each in its own order, with no ranking or total across them
function batchOf(call: Call, ways: readonly Way[], among: readonly Id<string>[] | null, number: number): Batch {
  const part = narrower(ways);
  const [from, to] = [number * NARROWED_MAX, (number + 1) * NARROWED_MAX];
  if (among !== null) {
    const asked = among.slice(from, to);
    const before = new Set<string>(among.slice(0, from));
    if (part !== null) call.facts.ready([part], asked);
    return {
      documents: part === null ? asked : asked.filter((id) => call.facts.verdict(part, id) !== false),
      isFirst: number === 0,
      wasEarlier: (id) => before.has(id),
      cuts: among.length > to ? [{ by: "within" }] : [],
      more: among.length > to,
    };
  }
  if (part === null || part.owner === null) return ALL;
  const met = new Set<Id<string>>();
  let more = false;
  for (const { document } of documentsOf(call, part, null)) {
    if (met.has(document)) continue;
    if (met.size === to) {
      more = true;
      break;
    }
    met.add(document);
  }
  const all = [...met];
  const before = new Set<string>(all.slice(0, from));
  return {
    documents: call.facts.seen(all.slice(from)),
    isFirst: number === 0,
    wasEarlier: (id) => before.has(id),
    cuts: more ? [{ by: "narrowing", lane: part.owner }] : [],
    more,
  };
}

// ---- one look after another ----

/** Where a lane is: the ways asked, the batch of documents, and where in them. */
export type Place = { readonly ways: number; readonly batch: number; readonly at: JsonValue };
export const START: Place = { ways: 0, batch: 0, at: null };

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
  readonly #documents: readonly Id<string>[] | null;

  constructor(call: Call, ask: LaneAsk, lookIn: LookIn<T>, documents: readonly Id<string>[] | null) {
    this.ask = ask;
    this.#call = call;
    this.#lookIn = lookIn;
    this.#groups = groupsOf(ask, call);
    this.#documents = documents;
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
    const batch = batchOf(this.#call, ways, this.#documents, place.batch);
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
      cuts: [...(cut ? [{ by: "own_bound" } as const] : []), ...batch.cuts],
      next:
        next !== null
          ? { ...place, at: next }
          : batch.more
            ? { ways: place.ways, batch: place.batch + 1, at: null }
            : place.ways + 1 < this.#groups.length
              ? { ways: place.ways + 1, batch: 0, at: null }
              : null,
    };
  }
}

/** Cuts, each given once. */
export const distinct = (cuts: readonly Cut[]): readonly Cut[] => [
  ...new Map(cuts.map((cut) => [cut.by === "narrowing" ? cut.lane : `(${cut.by})`, cut])).values(),
];

/** Whether a thing that rests on documents was given for one of an earlier batch. */
export const givenBefore = (
  call: Call,
  { batch, ways }: Look,
  own: Parameters<typeof meets>[2],
  documents: readonly Id<string>[],
): boolean => {
  const earlier = batch.isFirst ? [] : documents.filter(batch.wasEarlier);
  return earlier.length > 0 && ways.some((way) => meets(call, way, own, earlier) !== false);
};
