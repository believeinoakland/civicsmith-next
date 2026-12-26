// A text's sentences, as the rest of this package asks for them: which there are, why each is pointed out, and how each
// stands to the record. A sentence is named by its words with the blanks filled (`sentenceKey`), so two equal ones are
// one. `src/phrasings.ts` holds the lists by which one is pointed out.

import type { Outcome } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import type { CiteHeld, VersionHeld } from "./held.ts";
import type { Eyes } from "./sight.ts";
import type { State } from "./state.ts";
import type { MarkKept } from "./write.ts";

/** The one splitter: the sentences of words whose blanks are filled, each trimmed and once, in their order. Pure. */
export type SentencesOf = (words: string) => readonly string[];

/** Why each sentence of a version is pointed out now, by its key: by the lists of its language, the profile's among
 *  them, by the names the record holds of those who acted, and by the proposals on its text. At once, so that an
 *  approval is judged by it in its own transaction. */
export type PointedIn = (
  eyes: Eyes,
  of: { readonly text: C.TextId | null; readonly sentences: readonly string[]; readonly language: string },
) => ReadonlyMap<string, readonly C.PointedOut[]>;

/** The one check of sentences against what they cite, and the one caller of `checkSentences` of `slice/case-judging`: for
 *  each what it finds, or `null` where it cites something withheld from the call. Own words and a text's go through it
 *  alike. It waits, so whoever writes on it asks `citesStand` in the transaction. */
export type Checked = (
  eyes: Eyes,
  of: {
    readonly sentences: readonly {
      readonly words: string;
      readonly as: C.StatedAs;
      readonly cites: readonly CiteHeld[];
    }[];
    readonly language: string;
  },
) => Promise<readonly (readonly C.FaultShown[] | null)[]>;

/** Why marks are refused, whoever's words they are of. */
export type MarksRefused =
  | "sentence_unknown"
  | "text_malformed"
  | Exclude<
      C.TextStatedRefused,
      "template_unknown" | "template_retired" | "template_not_offered" | "blank_unknown" | "language_malformed"
    >;
/** Judges the marks a member gives with words, and answers them as they are kept, each finding pinned, with the reasons
 *  that stand as each is resolved. A cite given back as withheld is kept as `before` has it, for the sentence of that
 *  version it names. */
export type MarksJudged = (
  eyes: Eyes,
  asked: readonly C.SentenceMark[],
  of: {
    readonly text: C.TextId | null;
    /** The words with their blanks filled, and as they were stated, in which a mark may name a sentence too. */
    readonly words: string;
    readonly stated: string;
    readonly language: string;
    readonly before: VersionHeld | null;
  },
) => Promise<Outcome<readonly MarkKept[], MarksRefused, OffendingItems>>;
/** Whether what the marks cite stands still as it was judged, asked at once in the transaction that writes them. */
export type CitesStand = (state: State, cites: readonly CiteHeld[]) => boolean;

/** The sentences of a version as its page reads them; none where its words are expunged. */
export type SentencesShown = (eyes: Eyes, of: VersionHeld) => Promise<readonly C.SentenceShown[]>;
