// What the ops of datasets tell a model: each op's purpose and the shape its parser takes, by the op's name, in English
// no member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { orNull, record, text, whole } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });

/** What each op tells a model, by the op's name. */
export const MODEL_USES: Readonly<Record<string, ModelUse>> = {
  read_table: {
    purpose:
      "Read a table declared from a captured file, with its columns and a page of its rows. `standingRemoved` names a document from which what it said of how settled the data is was removed, and the day, and `editionsRemoved` one from which an edition of the same dataset was, so that no later one may be named: say so.",
    args: record("The table.", { table: text("The table's key."), after, limit: limit(500) }),
  },
  tables_held: {
    purpose:
      "List the tables declared from captured files, and the frozen tables of uses, the last declared first. Where `membersOnly` is given, some were left out, being of a text that only members may read.",
    args: record("Which page.", { after, limit: limit(100) }),
  },
  tables_removed: {
    purpose:
      "Read whether any table read of a document went because a passage of it was removed: `removed` names the document and the day, and is empty where nothing did.",
    args: record("The document.", { document: text("The document's id.") }),
  },
  table_valid_on: {
    purpose:
      "Find which edition of a dataset was valid on a date. `removed` names a document from which an edition of it was removed, and the day: say so, since the answer may be an older one.",
    args: record("The dataset and the date.", {
      vintage: text("The key its editions share."),
      at: text("A day, as YYYY-MM-DD. The date asked about."),
    }),
  },
  read_money_ingest: {
    purpose: "Read what became of each row when money facts were written from a table.",
    args: record("The ingest.", { ingest: text("The ingest's id."), after, limit: limit(500) }),
  },
  read_draw: {
    purpose:
      "Read a recorded draw: its seed, the question its items are judged by, and a page of what was drawn, each with its row and members' visits to it. Where `membersOnly` is given, the rows are left out, since only members may read them.",
    args: record("The draw.", { draw: text("The draw's key."), after, limit: limit(500) }),
  },
  draws_from: {
    purpose: "List the draws recorded from a frozen set or a table.",
    args: record("What was drawn from.", { set: text("The set's or the table's key."), after, limit: limit(500) }),
  },
  draws_held: {
    purpose: "List the draws recorded, whatever each was drawn from, the last made first.",
    args: record("Which page.", { after, limit: limit(100) }),
  },
  spot_check: {
    purpose: "Read the estimate a spot check gives from the items members visited.",
    args: record("The draw.", {
      draw: text("The draw's key."),
      confidence: orNull(text("The confidence, a decimal such as 0.95; null for 0.95.")),
    }),
  },
  frozen_stands: {
    purpose:
      "Ask whether a frozen table of what offices did would read the same if it were frozen again now. It writes nothing; freezing anew is a member's.",
    args: record("The table.", { table: text("The frozen table's key.") }),
  },
};
