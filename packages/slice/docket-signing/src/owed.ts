// What a case would have had to disclose, as far as an entry prepared asks it: whether what a disclosure is to answer is
// owed. `docketOwes` and `undisclosedOf` answer by the same function.
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CandidateId } from "@civicsmith/slice-contradiction";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import type * as C from "../contract.ts";
import { later } from "./later.ts";
import type { State } from "./state.ts";

/** What a disclosure is said to answer: a conflict of a finding, or a late disclosure. */
export type Answers = NonNullable<Extract<C.ListingAsked, { readonly place: "disclosure" }>["answers"]>;
/** What an entry answers of what is owed: each conflict, by its candidate, all of that finding whose other side the
 *  signer can't see now where none was named; or the late disclosure, by its key. `otherLimited`: the signer sees the
 *  other side and not every member may, or sees none of it, so that nothing of it belongs in the entry. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
export type Answered = {
  readonly edition: number;
  readonly otherLimited: boolean;
} & (
  | { readonly finding: string; readonly candidates: readonly [CandidateId, ...CandidateId[]] }
  | { readonly late: string }
);

/** Takes the call of whoever is to sign, an edition and what an entry on it is said to answer, and returns what it
 *  answers of what is owed now, or `null` where nothing of that is owed, an edition not published among it. */
export const answersOwed: (
  state: State,
  ctx: CallContext,
  edition: EditionRef,
  answers: Answers,
) => Promise<Answered | null> = later("what an entry is to answer");
