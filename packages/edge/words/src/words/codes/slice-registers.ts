// The words of `slice/registers`' codes: the files of a register side by side, the rows held of them, and what its
// refusals tell. What a register, its columns and a file's date and standing are is worded under `register-list`.

import type * as Registers from "@civicsmith/slice-registers";
import {
  type AnswerOf,
  type At,
  type Codes,
  type Elsewhere,
  type UnmetWhy,
  type Unworded,
  vocabulary,
} from "../../bind.ts";

/** What a refusal tells as a fact of its own: which part of a filter, or of what was said of a file, it is about; and on
 *  what ground a row was removed. The contract has no type of the first two. */
type Told =
  | "amount"
  | "covers"
  | "date"
  | "days"
  | "entry_kinds"
  | "identifiers"
  | "names"
  | "organizations"
  | "period"
  | "place"
  | "places"
  | "standing"
  | "words"
  | "unlawful_to_hold"
  | "confidential"
  | "court_order"
  | "lawful_demand";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | Registers.FileOrder
  | Extract<Registers.WhyLesser, string>
  | At<Registers.SourceFile, "of">
  | At<Registers.RowStanding, "standing">
  | At<Registers.RowAmendment, "of">
  | At<Registers.Searched, "others">
  | At<Registers.RowExtract, "is">
  | At<Registers.RowExtract, "amendment.of">
  | At<Registers.RowExtract, "says.says">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  store: ["unlawful_to_hold", "confidential", "court_order", "lawful_demand"],
} as const satisfies Elsewhere<Met>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = { register_extract: "shape" } as const satisfies Unworded<Met>;

export const registers = vocabulary<Met, typeof UNMET, typeof ELSEWHERE>()(
  {
    amount: "Amount",
    covers: "The period it covers",
    date: "The file's own date",
    days: "Days",
    entry_kinds: "Kinds of entry",
    identifiers: "Numbers",
    names: "Names",
    organizations: "Organizations",
    period: "The period it covers",
    place: "The place in the document",
    places: "Places",
    standing: "What its source says of how final it is",
    words: "The source's words for how final it is",
    last: "The latest",
    earlier: "An earlier one",
    out_of_order: "Its date can't be set against the others, so it stands beside them.",
    // canon:9pvqmf — A document less final than one already held is brought in with a reason, and never refused
    none_given:
      "Your team holds a better file that covers the same, and no reason was given yet for bringing this one in.",
    none_needed: "No reason is needed for bringing it in.",
    file: "The whole file",
    file_in_archive: "One file inside an archive",
    answer: "Its site's answer to a question",
    stands: "It was there when the register was last read.",
    gone: "It is gone from the register.",
    not_found: "It was looked for and not found. It can't be told whether it is gone or now says something else.",
    not_read: "It is not looked for any more.",
    held: "It amends another entry held here.",
    not_held: "It amends an entry that isn't held here.",
    not_told: "Rows may also have come in for work you can't see.",
    read_so: "This file has the row the same.",
    otherwise: "This file has the row otherwise.",
  },
  ELSEWHERE,
);

/** What a row did from the first of two files to the second, and which of the two is the earlier: the first beside the
 *  second, or in an extract another file beside the one cited. */
// canon:xrz93h — The difference between two states of a register can be seen and cited as evidence
export const registersBetween = vocabulary<
  Codes<
    | At<Registers.RowBetween, "did">
    | At<AnswerOf<typeof Registers.rowsBetween>, "stands">
    | At<Registers.RowExtract, "says.stands">
  >
>()({
  added: "Not in the first file, and in the second",
  changed: "Reads otherwise in the second file",
  gone: "In the first file, and gone from the second",
  not_found: "In the first file, and not found in the second. It can't be told whether it is gone.",
  earlier: "The earlier of the two",
  later: "The later of the two",
  undetermined: "Undetermined",
});

export const registersUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
