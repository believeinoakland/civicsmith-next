// What capture's ops for the assistant tell a model of themselves and of their arguments, in English no member reads.
import { type ArgumentShape, type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { CAPTURE_PAGE_MAX } from "./values.ts";

const { text, word, whole, list, record, json, either, orNull } = shapes;

const document = text("The id of a held document.");
const paged = {
  after: orNull(text("The position an earlier page answered as `next`; null for the first page.")),
  limit: whole("How many items to answer at most.", { least: 1, most: CAPTURE_PAGE_MAX }),
};

const removal: ArgumentShape = record("One thing that may need removing.", {
  place: either("Where it is.", [
    record("A passage, by its extent as a reading of the document gives it.", {
      at: word("The kind of place.", ["extent"]),
      extent: json("The extent, unchanged."),
    }),
    record("Some of the characters of a passage.", {
      at: word("The kind of place.", ["extent"]),
      extent: json("The extent, unchanged."),
      chars: list(
        "From which character to before which, counted from 0.",
        whole("A place in the passage.", { least: 0 }),
        {
          least: 2,
          most: 2,
        },
      ),
    }),
    record("A rectangle of a page or a picture, from the top left.", {
      at: word("The kind of place.", ["area"]),
      page: whole("The page, counted from 0.", { least: 0 }),
      box: list("Left, top, right and bottom, in points of a page or pixels of a picture.", whole("A coordinate."), {
        least: 4,
        most: 4,
      }),
    }),
    record("A whole page.", {
      at: word("The kind of place.", ["page"]),
      page: whole("The page, counted from 0.", { least: 0 }),
    }),
    record("One of the file's own properties.", {
      at: word("The kind of place.", ["metadata"]),
      field: text("The property's name."),
    }),
  ]),
  class: word("What kind of thing it is.", [
    "identity",
    "home_address",
    "contact",
    "health",
    "child",
    "financial_account",
    "security",
    "privileged",
    "confidential_source",
    "other",
  ]),
  reason: text("Why it may need removing. It never repeats what is to be removed."),
});

// canon:rf0e22 — The assistant may request a capture of a public address it found while working the question, or of one that differs from it only by a date or a short number
export const REQUEST_CAPTURE_USE: ModelUse = {
  purpose:
    "Ask the system to capture a public address found while working. The address must stand word for word in a search result or a page the system fetched during this run, or in a held document you read in it that is not confidential; or differ from one that does only by a date or a short number, for a few such tries in a run. The system fetches it; nothing is captured here.",
  args: record("What to capture.", {
    address: text(
      "The address, exactly as it was found, but for a date or a short number changed to look for another in the same series.",
    ),
    page: word(
      "How a web page is captured: the document the source sends, or the page as a visitor's browser shows it.",
      ["as_served", "as_seen"],
    ),
    signIn: orNull(
      record("The sign-in the member told this run to use, or null for none.", {
        place: record("Where the member is signed in.", {
          site: text("The source's site, by its host's name."),
          whose: word("Whose account it is: the member's own, or the team's.", ["own", "team"]),
        }),
        opening: text("What this run was given when that sign-in was opened for it, unchanged."),
      }),
    ),
  }),
};

export const CAPTURE_REQUESTS_USE: ModelUse = {
  purpose: "Read how the capture requests of this run stand, newest first.",
  args: record("Which requests to read.", {
    which: word("Those still open, those that brought nothing in, or all.", ["open", "refused", "all"]),
    ...paged,
  }),
};

export const HELD_DOCUMENT_USE: ModelUse = {
  purpose:
    "Read what the record holds of one captured document: where it came from, how good its copy is, how it stands, and whether it may be read yet. It gives none of its content.",
  args: record("Which document.", { document }),
};

export const REPEATS_OF_USE: ModelUse = {
  purpose: "List the documents that repeat a held document, differing only in what a site rebuilds on every response.",
  args: record("Which document.", { document, ...paged }),
};

export const HELD_AT_USE: ModelUse = {
  purpose:
    "List the versions the record holds of one address, or the documents that hold one file by its digest, the last served first. It asks the source nothing.",
  args: record("Which address or file.", {
    at: either("What to look up.", [
      record("An address.", { address: text("The address.") }),
      record("A file.", { capture: text("The file's SHA-256 digest, in hexadecimal.") }),
    ]),
    ...paged,
  }),
};

export const OBSERVATIONS_OF_USE: ModelUse = {
  purpose: "List when a held document's bytes were met again, and by what route, newest first.",
  args: record("Which document.", { document, ...paged }),
};

export const PARTS_OF_USE: ModelUse = {
  purpose: "List the images, stylesheets and other files a captured web page was served with, and which are not held.",
  args: record("Which page.", { document, ...paged }),
};

export const ARCHIVE_ENTRIES_USE: ModelUse = {
  purpose: "List the files inside a captured archive, and where each stands.",
  args: record("Which archive.", {
    document,
    state: orNull(
      word("Only the entries that stand so; null for all.", [
        "filed",
        "already_held",
        "not_filed",
        "no_file",
        "waiting",
      ]),
    ),
    ...paged,
  }),
};

export const LINKS_OF_USE: ModelUse = {
  purpose: "List the links a captured web page carries, and which documents are held for them.",
  args: record("Which page.", { document, ...paged }),
};

export const LINK_VERDICTS_USE: ModelUse = {
  purpose: "Read whether the document held for one link of a page is the version the page pointed at.",
  args: record("Which link.", { document, index: whole("The link's place in the page's list.", { least: 0 }) }),
};

export const HELD_CAPTURES_USE: ModelUse = {
  purpose:
    "List captured documents that no member has vouched for yet, or that were set aside, the longest held first.",
  args: record("Which captures.", {
    of: orNull(
      either("Whose captures; null for everyone's.", [
        record("A member's.", { member: text("The member's handle.") }),
        record("Those captured for a project.", { project: text("The project's id.") }),
        record("Those captured for a question.", { question: text("The question's id.") }),
      ]),
    ),
    which: word("Those still held, or those set aside.", ["held", "set_aside"]),
    ...paged,
  }),
};

// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export const SUGGEST_HELD_USE: ModelUse = {
  purpose:
    "Suggest that a captured document nobody has vouched for yet bears on a question. A member sees it as machine work where they work the question; nothing is linked and nobody is told.",
  args: record("The suggestion.", {
    document,
    question: text("The question's id."),
    reason: text("Why the document bears on the question."),
    connects: list("The ids or names of what connects the two.", text("One thing that connects them.")),
  }),
};

// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export const FLAG_FOR_REDACTION_USE: ModelUse = {
  purpose:
    "Flag places in a held document that may need redacting, for a member to look at. Nothing is removed. A reason never repeats what is to be removed.",
  args: record("What to flag.", { document, removals: list("The places.", removal, { least: 1 }) }),
};
