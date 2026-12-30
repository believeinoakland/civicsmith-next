// What ties' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";

const { json, orNull, record, text, whole } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });
const passage = (description: string) =>
  record(description, {
    document: text("The document's id."),
    extent: json("Where in it, exactly as a read answered the extent."),
  });

const theme = text("The theme's id.");

/** What each op tells a model, by the op's name. */
export const modelUses: Readonly<Record<string, ModelUse>> = {
  connections_of: {
    purpose:
      "List the connections of an entity or a document, strongest first. Where membersOnly is given, one through an entity that is named at an end only in a text that only members may read is left out, whether or not there is any, and nothing says whether some were removed since.",
    args: record("Whose connections.", { of: text("The entity's or document's id."), after, limit: limit(5000) }),
  },
  asserted_connections: {
    purpose:
      "Read the connections of a document that were stated rather than derived: by members, by a source, and by one file containing another.",
    args: record("The document.", { document: text("The document's id."), limit: limit(2000) }),
  },
  overlaps: {
    purpose:
      "Find where two people overlap, such as a shared employer or board, at a moment. `removed` names a document from which something an overlap may rest on was removed, and the day: say so.",
    args: record("The two people and the moment.", {
      a: text("One person's entity id."),
      b: text("The other's."),
      at: text("The moment, as YYYY-MM-DDTHH:MM:SSZ."),
    }),
  },
  connection_rules: { purpose: "Read the rules by which connections are derived.", args: record("Nothing.", {}) },
  read_theme: {
    purpose:
      "Read a theme: its name and test, what members placed in it, and, apart, what is only proposed and what a member took out or rejected, with the reason. `removed` names a document from which something placed there, or taken out, was removed, and the day: say so.",
    args: record("The theme.", { theme, limit: limit(2000) }),
  },
  open_theme_proposals: {
    purpose:
      "List the placements in themes that were proposed and that no member has decided yet. None of them belongs to its theme.",
    args: openProposalsShape,
  },
  themes: {
    purpose: "Search for themes whose name or test holds some words, newest first.",
    args: record("What to search for.", {
      words: orNull(text("The words; null for every theme.")),
      after,
      limit: limit(2000),
    }),
  },
  propose_for_theme: {
    purpose: "Propose that a passage belongs to a theme. It is held as a hunch until a member places it.",
    args: proposedShape(
      record("The placement.", {
        theme,
        target: passage("The passage that would be placed."),
        note: text("Why it belongs there, in words before any web address."),
      }),
    ),
  },
};
