// Whether the owner who prepares a case has confirmed how each part of it is marked, as fact or as somebody's own.
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { seemsMismarked, textsMarked } from "@civicsmith/slice-case-judging";
import { type Making, thingKey } from "./making.ts";
import { withoutAskedOn } from "./own-matter.ts";
import { standingOf, type Thing } from "./standing.ts";

/** The marking of a draft's case as one owner confirms it: another's word doesn't serve, nor end theirs. */
export const markingBy = (owner: string): Thing => ({ kind: "marking", thing: owner, finding: "" });

/** Wants the word of whoever prepares the case on how its parts are marked, until they give it of every text as it stands,
 *  where it stands and as what. It is asked of a case whose text is whole, for that is what would be signed; and it isn't
 *  pinned, since the text of one prepared is fixed, and the same owner may confirm a newer draft. */
// canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
export function markingAsked(making: Making, document: CaseDocument): void {
  const { state, project, asked, ctx } = making;
  const all = textsMarked(document);
  const texts = all.map(({ at, as, says }) => [at, as, withoutAskedOn(at, says)] as const);
  const how = state.how(
    project,
    "marking",
    texts.toSorted(([one], [other]) => (one < other ? -1 : 1)),
  );
  const of = markingBy(ctx.caller);
  making.acknowledgeable.set(thingKey(of), { ...how, asked: true });
  if (standingOf(state, project, asked.draft.draft, of, how).is === "stands") return;
  const own = all.filter(({ as }) => as !== "fact");
  making.want({ want: "marking_confirmed", own, seems: seemsMismarked(document), shown: how.shown });
}
