// The feeds beneath by which the consumer learns that something moved: how a page of each is read, and which questions a
// thing told in it reaches. Each is read on from a position of its own, which moves in the commit that keeps what was
// read, so that a stop at any instant loses nothing and tells nothing twice.

import { documentsGone } from "@civicsmith/intake-withholding";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Actor, ExpungeGround, Transaction } from "@civicsmith/kernel-store";
import { observationsChangedAfter } from "@civicsmith/slice-content";
import { contradictionsChangedAfter, type Side } from "@civicsmith/slice-contradiction";
import { docketMovedAfter } from "@civicsmith/slice-docket";
import { importChangesAfter } from "@civicsmith/slice-import";
import { questionsChangedAfter } from "@civicsmith/slice-inquiry";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { movesAfter } from "@civicsmith/slice-publication";
import { staleSince } from "@civicsmith/substrate-analysis";
import { normsChangedAfter } from "@civicsmith/substrate-norms";
import { obligationsChangedAfter } from "@civicsmith/substrate-obligations";
import { CAUSES, type Feed } from "./causes.ts";
import { editionsOf, signedAt } from "./editions.ts";
import { hearDocket, hearImport, positionOf } from "./heard.ts";
import { leave } from "./leaving.ts";
import { owe } from "./met.ts";
import { questionsAbove, questionsOn } from "./rests.ts";
import { keep, type State } from "./state.ts";
import { tell } from "./telling.ts";
import { accept, must } from "./values.ts";

/** What one thing told in a feed comes to here. */
type Told = {
  /** What moved, by the ids that a leg or a published case is found by. */
  readonly ids: readonly string[];
  /** The questions it is about themselves. */
  readonly itself?: readonly string[];
  /** What else is kept of it, in the commit that moves the position. */
  readonly keeps?: (tx: Transaction) => void;
};
type Page = { readonly told: readonly Told[]; readonly next: unknown };
/** One page of a feed after a position, as each owner gives it: `null` for the start. */
type Read = (state: State, after: never, limit: number, ctx: CallContext | null) => Page;

/** Where a feed is read on from: what its owner says, and else after the last thing it told. */
const page = <T extends object>(items: readonly T[], next: unknown, told: (one: T) => Told | null): Page => ({
  told: items.flatMap((one) => told(one) ?? []),
  next: next ?? (items.at(-1) as { readonly position?: unknown } | undefined)?.position ?? null,
});
/** What a question's own change may alter of what is told of it, or of what rests on it. */
const MOVES: ReadonlySet<string> = new Set([
  "state",
  "conclusion",
  "basis",
  "subjects",
  "version",
  "version_expunged",
  "flagged",
]);
/** The ids by which a side of a conflict is rested on: a claim's question, and every case it is published in. */
function idsOfSide(state: State, side: Side): readonly string[] {
  if ("passage" in side) return [side.passage.document];
  if ("rule" in side) return [side.rule.norm];
  if ("amount" in side) return [];
  const { question } = "claim" in side ? side.claim : side.conclusion;
  return [question, ...editionsOf(state, question).map(({ at }) => at.case)];
}
const goes = (state: State, id: string, { ground, by }: { readonly ground: ExpungeGround; readonly by: Actor }) => ({
  ids: [id],
  keeps: (tx: Transaction) => leave(state, tx, id, ground, by),
});

const FEEDS: Readonly<Record<Feed, Read>> = {
  // First, since what a question rests on is known to the others only once it was looked at itself.
  questions: (state, after, limit) => {
    const { changes, next } = questionsChangedAfter(state.given.inquiries, after, limit);
    return page(changes, next, ({ question, what }) =>
      MOVES.has(what) ? { ids: [question], itself: [question] } : null,
    );
  },
  observations: (state, after, limit) => {
    const { changes, next } = observationsChangedAfter(state.given.contents, after, limit);
    return page(changes, next, (one) =>
      one.did === "expunged" ? goes(state, one.observation, one) : { ids: [one.observation] },
    );
  },
  documents_gone: (state, after, limit) => {
    const { gone, next } = documentsGone(state.given.withholding, after, limit);
    return page(gone, next, (one) => goes(state, one.document, one));
  },
  norms: (state, after, limit) => {
    const { changes, next } = normsChangedAfter(state.given.norms, after, limit);
    return page(changes, next, (one) => ({ ids: "norm" in one ? [one.norm] : one.norms }));
  },
  calculations: (state, after, limit, ctx) => {
    if (ctx === null) return { told: [], next: after };
    const { items, next } = must(staleSince(state.given.analysis, ctx, after, limit), "the calculations gone stale");
    return page(items, next, ({ calculation }) => ({ ids: [calculation] }));
  },
  editions: (state, after, limit) => {
    const { items, next } = movesAfter(state.given.publication, after, limit);
    return page(items, next, (one) => {
      if (one.happened === "withdrawn") return { ids: [one.case] };
      if (one.happened !== "published") return null;
      const at: EditionRef = { case: one.case, edition: one.edition };
      return { ids: [one.case], itself: [...(signedAt(state, at)?.chain.keys() ?? [])] };
    });
  },
  imports: (state, after, limit) => {
    const { items, next } = importChangesAfter(state.given.importing, after, limit);
    return page(items, next, (one) => ({
      ids: [one.edition],
      keeps: (tx) => {
        hearImport(tx, one);
        // Only a member may read a flag, so no look of the consumer's meets one.
        if (one.happened === "flagged")
          for (const question of questionsOn(state, [one.edition], "leg"))
            tell(state, tx, "finding_moved", question, null);
      },
    }));
  },
  obligations: (state, after, limit) => {
    const { changes, next } = obligationsChangedAfter(state.given.obligations, after, limit);
    return page(changes, next, ({ obligation }) => ({ ids: [obligation] }));
  },
  contradictions: (state, after, limit) => {
    const { changes, next } = contradictionsChangedAfter(state.given.contradictions, after, limit);
    return page(changes, next, ({ a, b }) => ({ ids: [...idsOfSide(state, a), ...idsOfSide(state, b)] }));
  },
  docket: (state, after, limit) => {
    const { moved, next } = docketMovedAfter(state.given.docket, after, limit);
    return page(moved, next, (one) =>
      one.happened === "contests" ? { ids: [one.case], keeps: (tx) => hearDocket(tx, one) } : null,
    );
  },
};
export const FEED_NAMES = Object.keys(FEEDS) as readonly Feed[];

/** The feeds that tell of a cause by which a strength may fall, which every question further up may read weaker by. */
const MAY_WEAKEN: ReadonlySet<Feed> = new Set(
  Object.values(CAUSES).flatMap(({ told, mayWeaken }) => (mayWeaken && typeof told !== "string" ? told : [])),
);

const positionHeld = (state: State, feed: Feed): string | number | null => {
  const held = state.kept(positionOf(feed));
  return held === null || feed === "calculations" || feed === "editions" ? held : Number(held);
};
const isPast = (next: unknown, held: string | number | null): boolean => next !== null && String(next) !== String(held);

/** Whether a feed has told something since it was last read. That of the calculations can't be asked without a call. */
export const hasTold = (state: State, feed: Feed): boolean => {
  const held = positionHeld(state, feed);
  return isPast(FEEDS[feed](state, held as never, 1, null).next, held);
};

/** Reads a feed on by one page, and has every question looked at that something told in it reaches. Answers whether there
 *  was anything to read. */
// canon:rmtktn — The consequences of a change are written before the record of the change
export function hear(state: State, ctx: CallContext, feed: Feed, limit: number, at: Instant): boolean {
  return state.transact(null, (tx) => {
    const held = positionHeld(state, feed);
    const { told, next } = FEEDS[feed](state, held as never, limit, ctx);
    const reaches = MAY_WEAKEN.has(feed) ? questionsAbove : questionsOn;
    const owed = new Set<string>();
    for (const { ids, itself = [], keeps } of told) {
      for (const question of itself) owed.add(question);
      for (const question of reaches(state, ids)) owed.add(question);
      keeps?.(tx);
    }
    owe(tx, owed, at);
    if (isPast(next, held)) keep(tx, positionOf(feed), String(next));
    return accept(isPast(next, held));
  }).value;
}
