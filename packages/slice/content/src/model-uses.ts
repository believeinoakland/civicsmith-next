// What the ops the assistant may call tell a model of themselves and of their arguments, in English no member reads.
import { type ArgumentShape, type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { CONTENT_PAGE_MAX } from "./values.ts";

const { json, orNull, record, text, whole } = shapes;

const document = text("The id of a held document, or of a member's observation.");
const paged = {
  after: orNull(text("The position the page before answered as `next`; null for the first page.")),
  limit: whole("How many to answer at most.", { least: 1, most: CONTENT_PAGE_MAX }),
};
const use = (purpose: string, args: string, fields: Readonly<Record<string, ArgumentShape>>): ModelUse => ({
  purpose,
  args: record(args, fields),
});

export const READ_CONTENT_USE = use(
  "Reads one marked passage: what part of which document it is, its words as they stood when it was marked, how its text was made, and what a citation of it may claim. Stretches marked machineRead were read from a picture, or drafted by a machine, and may be wrong; wordsWider says that the words are of more than the place, so that some may stand outside it; readInPart says that more stands at the place than was read, or may, so that what the words leave out is not known; those that say envelope are not the document's own text. Where membersOnly is given, only members may read the words.",
  "Which passage.",
  { document, address: text("The passage's address, as an earlier read answered it.") },
);
export const CONTENT_OF_DOCUMENT_USE = use(
  "Lists the passages already marked in a document, in its order, whoever marked them.",
  "Which document, and which page of the list.",
  { document, ...paged },
);
export const PROPOSE_CITABLE_USE = use(
  "Marks a place in a document as a passage worth citing. It is a proposal: nothing rests on it until a member cites it. The passage's exact words are required wherever the place has text. A text that only members may read is theirs alone to mark.",
  "Which document, the place in it, and its words.",
  {
    document: text("The id of a held document."),
    place: json("The place, exactly as an earlier read answered it; null for the whole document."),
    quote: orNull(text("The words found at the place, letter for letter; null only where the place has no text.")),
  },
);
export const TYPINGS_OF_USE = use(
  "Lists what members typed of parts of a document that a machine could not read, or read wrongly, newest first.",
  "Which document, and which page of the list.",
  { document: text("The id of a held document."), ...paged },
);
export const READ_OBSERVATION_USE = use(
  "Reads a member's own account of what they saw or heard. It is testimony: it rests on that member's word alone.",
  "Which account.",
  { observation: text("The observation's id.") },
);
