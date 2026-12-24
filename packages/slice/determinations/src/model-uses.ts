// What determinations' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English
// no member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";

const { either, flag, list, orNull, record, text, whole, word } = shapes;

const determination = text("The determination's id.");
const project = text("The project's id.");
const event = text("The id of the event the act is.");
const office = text("The id of the office whose act it is.");
const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = whole("How many to answer at most.", { least: 1, most: 200 });
const piece = (about: string) =>
  record(about, { document: text("The document's id."), address: text("The piece's address.") });
const note = orNull(
  record("A note on the row, or null.", {
    words: text("The note, at most 500 characters."),
    drafted: orNull(
      record("The draft it began as, or null.", {
        draft: text("The draft's id."),
        edited: flag("Whether it was edited since."),
      }),
    ),
  }),
);
const row = record("One thing the norm requires, beside what was done.", {
  requires: piece("The piece of the norm's text that states what is required."),
  did: orNull(
    either("What was done, or null where the record doesn't show it.", [
      record("A piece of a document that shows it.", { piece: piece("The piece.") }),
      record("A calculation over many acts, which states what it is out of.", {
        calculation: text("The calculation's id."),
      }),
    ]),
  ),
  reading: word("How the two sit. It is no outcome.", ["aligns", "diverges", "open"]),
  note,
});
const comparison = record("An act set beside norms. It has no place for an outcome, which a member alone gives.", {
  project,
  event,
  office,
  norms: list(
    "Each norm once, with its rows.",
    record("One norm.", {
      norm: text("The norm's id."),
      portion: orNull(text("The path of one portion of it, or null for the whole.")),
      rows: list("What it requires beside what was done.", row, { most: 200 }),
    }),
    { least: 1, most: 50 },
  ),
  unanswered: list("What stays unanswered.", text("A question, at most 500 characters."), { most: 20 }),
});

const USES: Readonly<Record<string, ModelUse>> = {
  read_determination: {
    purpose:
      "Reads one determination: the act judged, what it rests on, each norm with the member's outcome, how it stands now, and its cures.",
    args: record("Which determination.", { determination }),
  },
  determinations: {
    purpose:
      "Lists the determinations members made, newest first, by project, event, office, norm, finding or outcome.",
    args: record("Which determinations; null for any.", {
      project: orNull(project),
      event: orNull(event),
      office: orNull(office),
      norm: orNull(text("The norm's id.")),
      finding: orNull(text("The id of a finding they rest on.")),
      outcome: orNull(word("The outcome a member found by some norm.", ["compliant", "noncompliant", "unclear"])),
      superseded: flag("Whether those another has taken the place of are listed too."),
      after,
      limit,
    }),
  },
  propose_comparison: {
    purpose:
      "Sends a comparison of an act with norms, row by row, for a member to judge from. It never says whether a norm was kept.",
    args: proposedShape(comparison),
  },
  open_comparisons: {
    purpose: "Lists the comparisons no member has drawn on or set aside yet, oldest first.",
    args: openProposalsShape,
  },
  comparison_from: {
    purpose:
      "Reads the two sides of a conflict a question was opened from, the one a member named as the standard as what is required and the other as what was done.",
    args: record("Which question, and which side states the standard.", {
      question: text("The question's id."),
      standard: word("The side the member named.", ["a", "b"]),
    }),
  },
  consequences_of: {
    purpose:
      "Reads what a determination's breaches did: each part with its amount and whether it was put right, and totals by state and measure.",
    args: record("Which determination.", { determination }),
  },
  success_records: {
    purpose: "Lists the records of what changed for the better, newest first, of a project or about one matter.",
    args: record("Which records; null for any.", {
      project: orNull(project),
      about: orNull(text("The id of the determination, event or question they are about.")),
      after,
      limit,
    }),
  },
  read_success: {
    purpose: "Reads one record of what changed for the better.",
    args: record("Which record.", { success: text("The success record's id.") }),
  },
  outcomes_carried: {
    purpose: "Lists the outcomes that wait for a published case's next edition.",
    args: record("Which case.", { case: text("The case's id.") }),
  },
};

/** What the op of that name tells a model. */
export const modelUse = (name: string): ModelUse | undefined => USES[name];
