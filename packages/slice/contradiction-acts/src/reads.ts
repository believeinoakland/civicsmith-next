// What one call reads of the packages the sides are of, each thing asked of once, under that call's own sight.

import { isEstablished } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type AboutAsked, pairsStanding, type Side, type SideShown, sidesShown } from "@civicsmith/slice-contradiction";
import { type Question, questionOf } from "@civicsmith/slice-inquiry";
import { referencesIn } from "@civicsmith/substrate-entities";
import { factOf, type MoneyFact } from "@civicsmith/substrate-money";
import { SOURCES_MOST } from "./limits.ts";
import type { ActsState } from "./state.ts";
import { idOf } from "./values.ts";

export type Passage = Extract<MoneyFact["source"], { readonly passage: unknown }>["passage"];

/** The entities a document names by a resolution that is established and that nobody disputes, those named in a text kept
 *  inside the team among them: whether a call may be told of one is for `pairsStanding` to say, which every pair is asked
 *  of before this. */
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
export const concernsOf = (state: ActsState, ctx: CallContext, document: string): readonly Id<string>[] => {
  const found = referencesIn(state.given.entities, ctx, idOf(document)).flatMap((one) =>
    "entity" in one && one.stale === undefined && one.disputed === null && isEstablished(one.grade)
      ? [idOf(one.entity)]
      : [],
  );
  return [...new Set(found)].sort();
};

/** The passage an amount was read from, through whatever facts it was taken from; `null` for one read from none, as in
 *  a table's row, or that the call may not see. */
export function readFrom(state: ActsState, ctx: CallContext, fact: string): Passage | null {
  let at = fact;
  for (let i = 0; i < SOURCES_MOST; i += 1) {
    const read = factOf(state.given.money, ctx, at);
    if (!read.ok) return null;
    const { source } = read.value;
    if ("passage" in source) return source.passage;
    if ("tableRow" in source) return null;
    at = source.fact;
  }
  return null;
}

export class Reads {
  readonly state: ActsState;
  readonly ctx: CallContext;
  readonly #kept = new Map<string, unknown>();

  constructor(state: ActsState, ctx: CallContext) {
    this.state = state;
    this.ctx = ctx;
  }
  #once<T>(name: string, ask: () => T): T {
    if (this.#kept.has(name)) return this.#kept.get(name) as T;
    const found = ask();
    this.#kept.set(name, found);
    return found;
  }

  question(id: string): Question | null {
    return this.#once(`question ${id}`, () => {
      const read = questionOf(this.state.given.inquiries, this.ctx, id);
      return read.ok ? read.value : null;
    });
  }
  fact(id: string): MoneyFact | null {
    return this.#once(`fact ${id}`, () => {
      const read = factOf(this.state.given.money, this.ctx, id);
      return read.ok ? read.value : null;
    });
  }
  concerns(document: string): readonly Id<string>[] {
    return this.#once(`concerns ${document}`, () => concernsOf(this.state, this.ctx, document));
  }
  /** What answers how pairs stand for the call, of what is asked about, or that it may not see that; with `forAnyone`,
   *  for any caller there may be. */
  standings(about: AboutAsked | null, forAnyone = false): ReturnType<typeof pairsStanding> {
    return this.#once(`standings ${forAnyone} ${JSON.stringify(about)}`, () =>
      pairsStanding(this.state.given.acting, this.ctx, about, forAnyone),
    );
  }
  /** A side as a member meets it, `null` where the call may not see it. */
  side(side: Side): Promise<SideShown | null> {
    return this.#once(`side ${JSON.stringify(side)}`, async () => {
      const [shown = null] = await sidesShown(this.state.given.acting, this.ctx, [side]);
      return shown;
    });
  }
}
