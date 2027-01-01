// What judgments' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });
const day = (description: string) => text(`A day, as YYYY-MM-DD. ${description}.`);

const judgment = text("The judgment's id.");

/** What each op tells a model, by the op's name. */
export const modelUses: Readonly<Record<string, ModelUse>> = {
  read_proceeding: {
    purpose:
      "Read a legal proceeding: its forum, number, kind, description and parties. `removed` names a document from which something read there was removed, and the day: say so.",
    args: record("The proceeding, and when.", {
      proceeding: text("The proceeding's entity id."),
      at: orNull(day("The day its parties are read on; null for every party ever held")),
    }),
  },
  proceedings_held: {
    purpose:
      "List the legal proceedings held, in the order they were registered. `removed` names a document from which something read there was removed, and the day: say so.",
    args: record("Which proceedings.", {
      forum: orNull(text("The forum's entity id; null for every forum.")),
      kind: orNull(
        text(
          "The kind of proceeding, as registered; `kind_not_listed` for those of a kind that the team's places don't list; null for every kind.",
        ),
      ),
      after,
      limit: limit(200),
    }),
  },
  still_standing: {
    purpose:
      "Find whether a judgment, or a portion of it, still stood on a date, from the later decisions held. `removed` names a document from which something read of the judgment was removed, and the day: say so, and that the answer is what is left.",
    args: record("The judgment and the date.", {
      decision: judgment,
      path: orNull(text("The portion's path; null for the whole judgment.")),
      date: day("The date asked about"),
    }),
  },
  check_citations: {
    purpose:
      "Judge each court citation a text makes: whether it is well formed and what it names. `removed` names a document from which something of a judgment it names was removed, and the day: say so.",
    args: record("The text.", { text: text("The text whose citations are judged, at most 100,000 characters.") }),
  },
  read_judgment: {
    purpose:
      "Read a court's or agency's judgment held in the record, with its proceeding. There `removed` names a document from which something read there was removed, and the day: say so.",
    args: record("The judgment.", { norm: judgment }),
  },
  judgments_in: {
    purpose: "List the judgments held, by kind, proceeding or issuer.",
    args: record("Which judgments.", {
      kind: orNull(word("Whose judgments; null for both.", ["court", "agency"])),
      proceeding: orNull(text("The proceeding's entity id; null for every one.")),
      issuer: orNull(text("The issuer's entity id; null for every one.")),
      after,
      limit: limit(200),
    }),
  },
};
