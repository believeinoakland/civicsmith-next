// What is printed with a text before its words, and the exhibits beside it. Both are asked at once, through one `Eyes`,
// so that a file says what stood in its own commit; of what the call may not see the eyes say that something is
// withheld, and then no file is made.
import type { ActionHeld } from "@civicsmith/slice-action";
import { kindNow } from "@civicsmith/slice-action";
import { clockOf } from "@civicsmith/slice-action-dates";
import type * as C from "../contract.ts";
import { dayOf, dueOf } from "./blanks.ts";
import { disclosedBy } from "./disclosures.ts";
import { exhibitsSeen, piecesUnder } from "./exhibits.ts";
import { type CiteHeld, marksHeld, type TextHeld, type VersionHeld } from "./held.ts";
import { kindIn } from "./profile.ts";
import { findingsUnder } from "./rests.ts";
import type { Eyes } from "./sight.ts";
import type { State } from "./state.ts";
import { piecesPlaced } from "./statement.ts";
import { asJson } from "./values.ts";
import { standardOf, venueSeen } from "./venue.ts";

/** A text's version, by which all that is made of it is asked for. */
export type VersionOf = { readonly text: TextHeld; readonly version: VersionHeld };
/** What the sentences of a version cite, each thing once. */
export const citesUnder = (eyes: Eyes, { version }: VersionOf) => [
  ...new Map(
    marksHeld(eyes.state, version).flatMap((one) => one.cites.map((cite) => [JSON.stringify(cite), cite] as const)),
  ).values(),
];

/** Whether a text has to name a day by which an answer is asked for. */
// canon:0a4ywc — Every plan for an infraction offers the violating party the chance to fix and remediate
// canon:d349za — Documenting an infraction: an account for an audience, drafted or assembled, sent to invite a response
export const answerAsked = (purpose: C.TextPurpose): boolean => purpose.for === "chance_to_fix" || toTheOffice(purpose);
const toTheOffice = (purpose: C.TextPurpose): boolean => purpose.for === "account" && purpose.audience === "the_office";
/** A date as the whole record has it, or as a call is told it. */
const dateRead = (state: State, ctx: Eyes["ctx"] | null, clock: string) =>
  state.once(ctx, `date ${clock}`, () => clockOf(state.given.dates, ctx ?? state.given.whole(), clock));
/** Whether a version names a date of its action, still to come, whose day is known, and wasn't found missing from the
 *  words cited for it. That last is told only to who reads it of the date itself: for anybody else, who may not see all
 *  that gives the day, the file lacks something withheld. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function answerDayStands(eyes: Eyes, { text, version }: VersionOf): boolean {
  if (version.answerBy === null) return false;
  const held = dateRead(eyes.state, null, version.answerBy);
  if (!held.ok || held.value.action !== text.action || held.value.stands !== "pending") return false;
  const mine = dateRead(eyes.state, eyes.ctx, version.answerBy);
  if (mine.ok && mine.value.isDueUnfound === true) return false;
  return dayOf(dueOf(held.value)) !== null;
}
function answerBy(eyes: Eyes, of: VersionOf): readonly C.FaceLine[] {
  const clock = of.version.answerBy;
  if (clock === null || !answerDayStands(eyes, of)) return [];
  const [all, mine] = [dateRead(eyes.state, null, clock), dateRead(eyes.state, eyes.ctx, clock)];
  const isUnfound = all.ok && all.value.isDueUnfound === true;
  const due = mine.ok && !isUnfound ? mine.value.due : null;
  if (due !== null) return [{ line: "answer_by", clock, due: asJson(due) as never }];
  eyes.withheld = true;
  return [];
}

/** What the profile advises for a filing of the second tier, and the terms and the stake its action states. */
// canon:a99j6g — A tier 2 filing carries its advisory note recommending legal review before filing
function advice(eyes: Eyes, action: ActionHeld): readonly C.FaceLine[] {
  const { state } = eyes;
  if (action.tier.governs !== "file_with_caution" || !venueSeen(eyes)) return [];
  return [{ line: "advice", says: kindIn(state.given.profiles().view, action.kind)?.advisory ?? null }];
}
// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
function stake(eyes: Eyes, { stake: says }: ActionHeld): readonly C.FaceLine[] {
  return says === null || eyes.tells(says.act) ? [] : [{ line: "stake", says }];
}
// canon:1qqb0q — A request for comment states that the reply may be quoted unless it says otherwise
const mayBeQuoted = (eyes: Eyes, action: ActionHeld, purpose: C.TextPurpose): boolean =>
  toTheOffice(purpose) || kindNow(eyes.state.given.actions, action.kind)?.own === "request_for_comment";

/** The pieces that a version's exhibits are of: those that a statement it places was worked out from, and those that its
 *  action rests on and its sentences cite. */
export const piecesListed = (eyes: Eyes, of: VersionOf) => [
  ...piecesPlaced(eyes.state, of.version),
  ...piecesUnder(
    eyes,
    citesUnder(eyes, of).map(({ on }) => on),
  ),
];
/** Everything printed with a version, in its order, and its exhibits with the standard they stand beside. */
// canon:0zcpjb — Press terms are noted on each press action
// canon:bwetvc — Every filing and counsel packet shows each exhibit's grade beside the venue's standard, and says where a grade could be contested
export function printedWith(eyes: Eyes, of: VersionOf) {
  const { action } = eyes;
  if (action === null) throw new TypeError("filings: a text is printed for an action");
  const { press } = action;
  const cites: readonly CiteHeld[] = citesUnder(eyes, of).map(({ on }) => on);
  const { exhibits, standard } = exhibitsSeen(eyes, standardOf(eyes), piecesListed(eyes, of));
  const contestable = exhibits.filter((one) => one.atVenue === "contestable").map(({ piece }) => piece);
  const lines: readonly C.FaceLine[] = [
    ...stake(eyes, action),
    ...advice(eyes, action),
    ...disclosedBy(eyes, action.action, findingsUnder(eyes, cites)).map(
      (what) => ({ line: "discloses", what }) as const,
    ),
    ...(mayBeQuoted(eyes, action, of.text.purpose) ? [{ line: "may_be_quoted" } as const] : []),
    ...(press === null
      ? []
      : [{ line: "press_terms", embargoUntil: press.embargoUntil, releaseAt: press.releaseAt } as const]),
    ...answerBy(eyes, of),
    ...(contestable.length === 0 ? [] : [{ line: "contestable", exhibits: contestable } as const]),
  ];
  return { lines, exhibits, standard };
}
