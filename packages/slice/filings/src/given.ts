// What the record gives for a text, as the rest of this package asks for it. Everything here is asked through one
// `Eyes`, which says for itself whether anything was left out of an answer. Blanks are filled in `blanks.ts`, points and
// notices told in `points.ts`, exhibits in `exhibits.ts`, disclosures and the stamp in `disclosures.ts`, and what moved
// in `basis.ts`.
import type { Id } from "@civicsmith/kernel-grammar";
import type { ActionId } from "@civicsmith/slice-action";
import type { ClockId } from "@civicsmith/slice-action-dates";
import type { EntityId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import type { CiteHeld, VersionHeld } from "./held.ts";
import type { Eyes } from "./sight.ts";
import type { State } from "./state.ts";
import type { BlankKept } from "./write.ts";

/** A blank as the record fills it by itself: only from what every reader of the text may see (`openToReaders`), with the
 *  acts of the action whose words the value holds; or why it has no value. */
export type BlankGiven = BlankKept | Extract<C.BlankFilled, { readonly value: null }>;
/** What findings of other teams claim, by `importedKey` of `rests.ts`: the one thing that a blank waits for
 *  (`claimsRead` of `blanks.ts`). */
export type ClaimsRead = ReadonlyMap<string, string>;
/** Answers every blank there is, for the action of the eyes, `not_recorded` where they are on none. At once, so that
 *  whoever writes asks it again in the transaction, with the claims read before it. */
export type BlanksGiven = (eyes: Eyes, claims: ClaimsRead) => readonly BlankGiven[];

/** Answers all that is shown before a text is prepared, but the templates and what would refuse it: whatever of it is
 *  withheld from the call its eyes say. */
export type GivenFor = (eyes: Eyes) => Promise<{
  readonly blanks: readonly BlankGiven[];
  readonly points: readonly C.AccountPoint[];
  readonly exhibits: readonly C.Exhibit[];
  readonly standard: C.VenueStandard | null;
  readonly responsible: EntityId | null;
}>;
/** What is shown once as a text of the eyes' action is prepared: `namesBallot` is what the member said of the text, and
 *  `profiles` those its template was written for, `null` for any place or no template; `version`, that of the text, `null`
 *  before there is one. At once. */
export type NoticesFor = (
  eyes: Eyes,
  of: {
    readonly namesBallot: boolean;
    readonly profiles: readonly string[] | null;
    readonly version: VersionHeld | null;
  },
) => readonly C.TextNotice[];

/** The one judge of `TextPrepareRefused`, for `beforePreparing`, for preparing and revising, and within the judge of an
 *  approval: every code there is now, by what is so. At once. */
export type MayPrepare = (eyes: Eyes, purpose: C.TextPurpose) => readonly C.TextPrepareRefused[];

/** What a version or an approval rests on. A date by which an answer is asked is one of the action's, all of which are
 *  part of it. */
export type RestsUpon = {
  readonly action: ActionId;
  readonly cites: readonly { readonly on: CiteHeld; readonly thing: Id<string> }[];
  readonly answerBy: ClockId | null;
};
/** How all that a text rests on stands now, by readers that ask no caller: a digest for each thing by a name of its own,
 *  as canonical JSON. A version and an approval each keep it (`basis`), and nothing else tells what moved. At once. */
export type BasisNow = (state: State, of: RestsUpon) => string;
/** The same of what the call may see alone, for how a text read to it (`TextSeen`). */
export type BasisSeen = (eyes: Eyes, of: RestsUpon) => string;
/** Whether what the call may see of a text's basis stands otherwise than it did when `basis` was kept; what moved and
 *  may not be seen sets `withheld` alone. At once. */
export type BasisMoved = (eyes: Eyes, of: RestsUpon, basis: string) => boolean;
