// The words of `intake/interpretation`'s codes.

import type * as Interpretation from "@civicsmith/intake-interpretation";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** What is told without a type of its own in the contract: the field a refusal is about; what is said of a thing beside
 *  its reader's own facts, and of a change; the kind of work it asks for; and the code by which `substrate/time` refuses
 *  a part's dates, which `InterpretStands` carries without naming that package. */
type Told =
  | "kind"
  | "key"
  | "label"
  | "quote"
  | "facts"
  | "place"
  | "rows"
  | "columns"
  | "for"
  | "leftOut"
  | "phone"
  | "street_address"
  | "notShown"
  | "machineRead"
  | "part"
  | "measures"
  | "period"
  | "standing"
  | "what"
  | "of"
  | "textMissing"
  | "wordsDiffer"
  | "picturesDiffer"
  | "reading"
  | "document_not_requested";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | Interpretation.KindLookDetail
  | Interpretation.ContentUnread
  | Interpretation.InterpretKind
  | At<Interpretation.InterpretStands, "stands">
  | At<Interpretation.InterpretStands, "why">
  | At<Interpretation.InterpretedFor, "how">
  | At<Interpretation.ReadingContent, "of">
  | At<Interpretation.PartsToInterpret, "of">
  | Interpretation.NameGrade
  | At<Interpretation.StatedReading, "holds.of">
  | Extract<Interpretation.StandingTold, string>
  | Interpretation.DataState["state"]
  | At<Interpretation.Stands<{ readonly text: true }>, "on">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  text: ["no_text", "text_undetermined"],
} as const satisfies Elsewhere<Met>;

export const interpretation = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    kind: "What kind of thing it is",
    key: "Identifier",
    label: "Name",
    quote: "Words quoted",
    facts: "What is said of it",
    place: "Place in the document",
    rows: "Rows",
    columns: "Columns",
    for: "Question or project",
    leftOut: "Left out of this list",
    phone: "Telephone numbers",
    street_address: "Street addresses",
    notShown: "Too long to give here",
    part: "Part of the document",
    measures: "What it measures",
    period: "Period",
    standing: "How settled it is",
    what: "What is counted",
    of: "Whom or where it is of",
    data: "Figures it holds",
    several: "Several that differ",
    not_stated: "The document doesn't say",
    not_read: "Nobody has said yet",
    later: "A later or more final state",
    earlier: "An earlier or less final state",
    undetermined: "Which is the later can't be told",
    machineRead: "Read by a machine from a picture",
    textMissing: "Some text of one of the two was not read.",
    wordsDiffer: "Words outside this list's entries differ.",
    picturesDiffer: "The words read in the pictures of the two differ.",
    reading: "Read a document more closely",
    document_not_requested: "because nothing that cites this document asks for its dates any more",
    content_read: "What it says was read.",
    name_looked_up: "A name was looked up.",
    no_reader: "because no program here lists what is in a document of this kind",
    reader_failed: "because the program that reads it failed",
    words_lacking: "because it isn't known what this body calls the parts of its records",
    cells: "Cells of tables",
    names: "Names",
    dates: "Dates",
    agenda_files: "Files of an agenda",
    waiting: "Waiting",
    done: "Done",
    not_done: "Not done",
    "links-unread": "because some links could not be read, or tied to one item",
    text_given_in_part: "because part of this was not read closely",
    place_gone: "because the document no longer has this part since it was read again",
    "reader-ended": "because the program ended each time it tried",
    asked: "A member asked for it.",
    cited: "A member cited it.",
    table: "Table",
    cleaned: "Cleaned text",
    parts: "Parts worth a closer look",
    B: "B",
    C: "C",
    text: "The document's own words",
    member: "The word of the member who stated it",
  },
  ELSEWHERE,
);

export const interpretationReadingTakenTaken = vocabulary<
  Codes<At<Interpretation.ReadingTaken, "taken">>,
  Record<never, never>,
  { interpretation: readonly ["parts"] }
>()(
  {
    stated: "Statements about the document",
  },
  { interpretation: ["parts"] },
);
