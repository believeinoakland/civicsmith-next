// What the record gives for a text, as whoever prepares one asks for it. Everything here is asked through one `Eyes`,
// which says for itself whether anything was left out of an answer. Blanks are filled in `blanks.ts`, points and notices
// told in `points.ts`, exhibits in `exhibits.ts`, and disclosures and the stamp in `disclosures.ts`.
import type { Id } from "@civicsmith/kernel-grammar";
import type { ActionActId } from "@civicsmith/slice-action";
import type { PieceNamed } from "@civicsmith/slice-content";
import type { EntityId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import type { Eyes } from "./sight.ts";
import type { Of } from "./statement.ts";

/** Words of documents that a value holds, with the documents whose words they are. */
export type PassageWords = { readonly of: readonly Id<string>[]; readonly words: string };
/** Whose the words of a passage of a document are, or why that can't be told or given: whoever keeps the letters that were
 *  sent knows which document is one, and whose words stand in it. */
export type WhoseWords = (document: Id<string>, words: string) => readonly PassageWords[] | "undetermined" | "expunged";
/** The value of a blank, with what it was read from, the acts of the action whose words it holds, and the documents by
 *  which what it was read from is known (`through`), which no page names. */
export type BlankValue = {
  readonly name: C.BlankName;
  readonly value: string;
  readonly from: Extract<C.BlankFilled, { readonly value: string }>["from"];
  readonly acts: readonly ActionActId[];
  readonly through: readonly Id<string>[];
  /** The passages of documents it holds, in their order; left out, a value that names documents is one passage of them
   *  all. */
  readonly passages?: readonly PassageWords[];
  /** The statements that `statement` holds, in the order of its passages. */
  readonly states?: readonly (Of & {
    readonly documents: readonly Id<string>[];
    readonly pieces: readonly PieceNamed[];
  })[];
};
/** A blank as the record fills it by itself: only from what every reader of the text may see (`openToReaders`); or why it
 *  has no value. */
export type BlankGiven = BlankValue | Extract<C.BlankFilled, { readonly value: null }>;
/** What findings of other teams claim, by `importedKey` of `rests.ts`: the one thing that a blank waits for
 *  (`claimsRead` of `blanks.ts`). */
export type ClaimsRead = ReadonlyMap<string, string>;
/** Answers every blank there is, for the action of the eyes, `not_recorded` where they are on none. At once, so that
 *  whoever writes asks it again in the transaction, with the claims read before it. */
export type BlanksGiven = (eyes: Eyes, claims: ClaimsRead, whose: WhoseWords) => readonly BlankGiven[];

/** Answers all that is shown before a text is prepared, but the templates and what would refuse it: whatever of it is
 *  withheld from the call its eyes say. */
export type GivenFor = (
  eyes: Eyes,
  whose: WhoseWords,
) => Promise<{
  readonly blanks: readonly BlankGiven[];
  readonly points: readonly C.AccountPoint[];
  readonly exhibits: readonly C.Exhibit[];
  readonly standard: C.VenueStandard | null;
  readonly responsible: EntityId | null;
}>;
/** What is shown once as a text of the eyes' action is prepared: `namesBallot` is what the member said of the text, and
 *  `profiles` those its template was written for, `null` for any place or no template; `documents`, those that the statements
 *  placed in it were worked out from, none before there is a text. At once. */
export type NoticesFor = (
  eyes: Eyes,
  of: {
    readonly namesBallot: boolean;
    readonly profiles: readonly string[] | null;
    readonly documents: readonly Id<string>[];
  },
) => readonly C.TextNotice[];

/** The one judge of `TextPrepareRefused`, for `beforePreparing`, for preparing and revising, and within the judge of an
 *  approval: every code there is now, by what is so. At once. */
export type MayPrepare = (eyes: Eyes, purpose: C.TextPurpose) => readonly C.TextPrepareRefused[];
