// What the ops the assistant may call tell a model of themselves and of their arguments, in English no member reads.
import { type ArgumentShape, type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";
import { ACQUISITION_PAGE_MAX, NAMES_MAX, PARTS_MAX, TABLE_CELLS_MAX } from "./values.ts";

const { text, word, whole, list, record, json, either, orNull } = shapes;

const document = text("The id of a held document.");
const paged = {
  after: orNull(text("The position an earlier page answered as `next`; null for the first page.")),
  limit: whole("How many items to answer at most.", { least: 1, most: ACQUISITION_PAGE_MAX }),
};
const place = (what: string): ArgumentShape => json(`${what}, exactly as an earlier read answered it.`);

const use = (purpose: string, args: string, fields: Readonly<Record<string, ArgumentShape>>): ModelUse => ({
  purpose,
  args: record(args, fields),
});
const paging = (purpose: string, more: Readonly<Record<string, ArgumentShape>> = {}): ModelUse =>
  use(purpose, "Which document, and which page of the answer.", { document, ...more, ...paged });

export const TEXT_OF_USE = use(
  "Tells where a document's text stands (held, waiting, being read, read whole or in part, not read), what the document is, and how it was read.",
  "Which document.",
  { document },
);
export const UNREAD_OF_USE = paging(
  "Lists everything of a document that was not read, with why, and what else its reader says of its text. A part whose textLost is false costs no words; a document with anything else listed was read in part.",
);
export const PICTURES_OF_USE = paging(
  "Lists the pictures that stand beside a document's text, and whether an engine has read the words in each.",
);
export const PICTURE_TRIES_OF_USE = paging("Lists every request that was made to read one picture, newest first.", {
  picture: place("The picture's place"),
});
export const PAGES_OF_USE = paging(
  "Lists a document's pages: who read each, how legible it was, and why one is unread.",
);
export const READINGS_OF_USE = paging(
  "Lists the readings a document has had, newest first, failed attempts among them.",
);
export const READ_TEXT_USE = use(
  "Reads a document's text in order, a few pages at a time. Units marked machineRead were read from a picture and may be wrong; units that say envelope are not the document's own text.",
  "Which document, and where to begin.",
  {
    document,
    from: orNull(
      either("Where to begin; null for the start.", [
        record("After an earlier page.", { after: text("The position an earlier page answered as `next`.") }),
        record("At a place in the document.", { place: place("The place") }),
      ]),
    ),
    limit: whole("How many units to answer at most.", { least: 1, most: ACQUISITION_PAGE_MAX }),
  },
);
export const LINES_OF_USE = paging(
  "Lists the lines an engine read on a page or in a picture, each with its confidence.",
  {
    of: either("What the lines are of.", [
      record("A page.", { page: whole("The page, counted from zero.", { least: 0 }) }),
      record("A picture beside the text.", { picture: place("The picture's place") }),
    ]),
  },
);
export const BESIDE_TEXT_USE = paging("Lists what a file holds beside its text, one kind at a time.", {
  what: word("Which kind of thing.", ["table", "image", "name", "link", "envelope", "active"]),
});
export const CONTENT_OF_USE = paging(
  "Lists what the reader of the document's kind found in it: its facts, and what it names. It is a machine's reading and no finding.",
);
export const DOCUMENTS_NAMING_USE = use(
  "Finds the documents that name something, by a key exactly or by all the words of a name. A document not listed may still name it.",
  "What is named, and which page of the answer.",
  {
    names: either("A key or a name.", [
      record("By key.", { key: text("The key as its source gives it.") }),
      record("By name.", { label: text("The words of the name.") }),
    ]),
    ...paged,
  },
);
export const INTERPRETED_PARTS_USE = paging("Lists the parts of a document that are interpreted, and how each stands.");
export const CELLS_IN_USE = use(
  "Reads the typed cells of an interpreted range or table, row by row.",
  "Which part, and where to begin.",
  {
    document,
    part: place("The part's place"),
    fromRow: orNull(whole("The row to begin at, as an earlier answer gave it; null for the first.", { least: 1 })),
  },
);
export const STATED_READINGS_USE = paging("Lists the readings members stated of a document, newest first.");
export const COMPARE_CAPTURES_USE = use(
  "Compares two captures of one address, the earlier first, and tells what changed and whether it matters.",
  "The two documents.",
  { before: text("The id of the earlier document."), after: text("The id of the later document.") },
);

const purpose = record("What it is for; one of the two at least.", {
  question: orNull(text("The id of a question.")),
  project: orNull(text("The id of a project.")),
});
const quote = text("The document's own words there, letter for letter.");
const least = { least: 1 } as const;
export const PROPOSE_READING_USE: ModelUse = {
  purpose:
    "Proposes a reading of a document for a member to decide on: what it names, a table's structure, a cleaned text, or parts to interpret. Nothing proposed counts until a member accepts it.",
  args: proposedShape(
    record("The proposal.", {
      document,
      machine: orNull(
        record("The program that read it. The assistant always names it.", {
          function: text("What the program does."),
          version: text("Its version."),
        }),
      ),
      proposes: either("What is proposed.", [
        record("What the document names.", {
          of: word("Its form.", ["names"]),
          names: list(
            "What is named.",
            record("One thing named.", {
              kind: text("What kind of thing it is."),
              key: orNull(text("Its identifier, only where the quote holds it.")),
              label: orNull(text("Its name.")),
              place: place("The place it is named at"),
              quote,
              facts: json("Named facts about it, as an object."),
            }),
            { least: 1, most: NAMES_MAX },
          ),
        }),
        record("How a rectangle of a page stands as a table.", {
          of: word("Its form.", ["table"]),
          place: place("The table's place"),
          rows: whole("How many rows it has.", least),
          columns: whole("How many columns it has.", least),
          cells: list(
            "Its cells.",
            record("One cell.", {
              row: whole("Its row, from 1.", least),
              column: whole("Its column, from 1.", least),
              rows: whole("How many rows it spans.", least),
              columns: whole("How many columns it spans.", least),
              text: text("Its text, being the page's own words."),
            }),
            { least: 1, most: TABLE_CELLS_MAX },
          ),
        }),
        record("The text of a place, cleaned.", {
          of: word("Its form.", ["cleaned"]),
          place: place("The place"),
          text: text("The cleaned text."),
        }),
        record("Parts worth interpreting.", {
          of: word("Its form.", ["parts"]),
          for: purpose,
          parts: list("The parts.", record("One part.", { part: place("The part's place"), quote }), {
            least: 1,
            most: PARTS_MAX,
          }),
        }),
      ]),
    }),
  ),
};

export const OPEN_READING_PROPOSALS_USE: ModelUse = {
  purpose: "Lists the readings proposed and not yet decided, newest first.",
  args: record("Which proposals, and which page of them.", {
    ...openProposalsShape.properties,
    document: orNull(text("The id of a document; null for any.")),
  }),
};
