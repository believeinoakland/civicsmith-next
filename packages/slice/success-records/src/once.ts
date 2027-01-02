// What a call works out once and hands on, found again until anything is written: the work of `kernel/ops`. A case asks of
// each of its rules again in every round in which it is settled, and once more as it is stated. What is so and what the
// call sees are two answers, kept under two keys; and what turns on which documents may go is kept beside what was asked
// of them, and given again only where all of that is answered as it was.

import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, onceInCall } from "@civicsmith/kernel-ops";
import { type Content, contentNamed, type PieceNamed } from "@civicsmith/slice-content";
import {
  type DeterminationHeld,
  determinationJudged,
  determinationOf,
  determinationsOnFindings,
} from "@civicsmith/slice-determinations";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { ownSight } from "./own-acts.ts";
import type { State } from "./state.ts";

type Held = DeterminationHeld | null;
const read = ({ given, within }: State, ctx: CallContext, determination: string): Held => {
  const found = determinationOf(given.determinations, ctx, determination, within ?? undefined);
  return found.ok ? found.value : null;
};
/** A determination as the whole record has it, for what is shown to nobody; `null` where it can't be read. */
export const heldWhole = (state: State, determination: string): Held =>
  onceInCall(state.given.ops, state.within, `held ${determination}`, () =>
    read(state, state.given.whole(), determination),
  );
/** A determination as a case of a project goes by it, whoever prepares it, for what is shown to nobody: by the whole record,
 *  but where nothing that all of the project sees attests its act any more, or ever did, as though nothing attested it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const heldFor = (state: State, project: Id<string>, determination: string): Held =>
  onceInCall(state.given.ops, state.within, `held for ${JSON.stringify([project, determination])}`, () =>
    determinationJudged(state.given.determinations, ownSight(state, project), determination, state.within ?? undefined),
  );
/** The same as the call sees it; `null` for one that it may not. */
export const heldSeen = (state: State, ctx: CallContext, determination: string): Held =>
  onceInCall(state.given.ops, ctx, `seen ${determination}`, () => read(state, ctx, determination));
/** The determinations on findings of a project, each with how it stands by what all there are told. */
export const onFindingsHeld = (state: State, project: Id<string>, findings: readonly QuestionId[]) =>
  onceInCall(state.given.ops, state.within, `on findings ${JSON.stringify([project, findings])}`, () =>
    determinationsOnFindings(state.given.determinations, project, findings, state.within ?? undefined).map(
      ({ determination, standing }) => ({
        determination,
        standing,
      }),
    ),
  );

/** A piece of content as the whole record has it, `null` for one that isn't held. */
export const pieceHeld = (state: State, { document, address }: PieceNamed): Content | null =>
  onceInCall(state.given.ops, state.within, `piece ${JSON.stringify([document, address])}`, () => {
    const [held = null] = contentNamed(state.given.contents, state.given.whole(), [{ document, address }]);
    return held;
  });

type Goes = (document: Id<string>) => boolean;
/** The answer of `work`, which turns on the record and on what `goes` answers it of each document, and on nothing else that
 *  the key doesn't name. One kept is given again only where `goes`, asked anew of all that the work had asked it, answers
 *  the same; so whoever learns by being asked which documents count is asked each time. */
export function onceGoing<T>(state: State, key: string, goes: Goes, work: (goes: Goes) => T): T {
  let isNew = false;
  let its = key;
  for (;;) {
    const { asked, answer } = onceInCall(state.given.ops, state.within, its, () => {
      isNew = true;
      const all = new Map<Id<string>, boolean>();
      const made = work((document) => {
        const does = goes(document);
        all.set(document, does);
        return does;
      });
      return { asked: [...all], answer: made };
    });
    if (isNew) return answer;
    const at = asked.findIndex(([document, did]) => goes(document) !== did);
    if (at < 0) return answer;
    // Up to there the work goes as it went; from there on it is another, kept by what it was answered.
    const until = asked.slice(0, at + 1).map(([document, did], n) => [document, n === at ? !did : did]);
    its = `${key} where ${JSON.stringify(until)}`;
  }
}
