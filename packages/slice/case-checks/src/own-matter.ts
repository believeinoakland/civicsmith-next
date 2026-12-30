// A member's own matter with a public body, whose owner says of the case as it stands that nothing in it is about the
// private person concerned.
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { type Making, thingKey } from "./making.ts";
import { standingOf } from "./standing.ts";

/** How the case stands, for one who read it: all it says, but for when it was composed, which moves at every look, and
 *  which edition it came to be. Of what was searched only the searches it names are its words. */
export function saidBy(document: Partial<CaseDocument>): unknown {
  const { preparedAt: _, case: _case, searched, ties, acknowledgments, ...rest } = document;
  const said = {
    ...rest,
    looks: searched?.looks ?? null,
    ties: ties?.map(({ at, ...tie }) => (tie.signs ? tie : { ...tie, at })) ?? null,
    acknowledgments: acknowledgments === undefined ? null : { ...acknowledgments, draft: null },
  };
  return JSON.parse(
    JSON.stringify(said, (key, value: unknown) => (typeof value === "string" ? withoutAskedOn(key, value) : value)),
  );
}
/** A text, by the path at which it stands, without the day on which a standard was found to bind a body: it is that of the
 *  look, unless it was read as of the body's acts, of which no day is given (`ASKED_ON` of `said.ts`). */
export const withoutAskedOn = (at: string, text: string): string =>
  /(?:^|\.)because$/.test(at) ? text.replace(/^as of \d{4}-\d\d-\d\d, /, "") : text;

/** Wants the owner's word on a member's own matter until one gives it of the case as it stands. It is asked of every
 *  such case, since no check can read whom the words are about. */
// canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
export function ownMatterStated(making: Making, made: Partial<CaseDocument>): void {
  const { state, project, asked } = making;
  if (!state.given.ownMatter(project)) return;
  const how = state.how(project, "own_matter", saidBy(made));
  const of = { kind: "own_matter", thing: "", finding: "" } as const;
  making.acknowledgeable.set(thingKey(of), { ...how, asked: true });
  const standing = standingOf(state, project, asked.draft.draft, of, how);
  if (standing.is === "stands") making.rests.acknowledged.push(standing.of.act);
  else making.want({ want: "own_matter_stated", shown: how.shown });
}
