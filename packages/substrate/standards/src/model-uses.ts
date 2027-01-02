// What standards' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { orNull, record, text, whole } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });
const day = (description: string) => text(`A day, as YYYY-MM-DD. ${description}.`);

/** What each op tells a model, by the op's name. */
export const modelUses: Readonly<Record<string, ModelUse>> = {
  read_standard: {
    purpose:
      "Read one edition of a standard, with its detail. Where `targetInText` is false, the figure of its target wasn't found in the passage cited for it: say that it is its declarer's word. Where it is null, say that it couldn't be told whether the passage has that figure.",
    args: record("The standard.", { standard: text("The id of the standard's edition.") }),
  },
  standards_by_designation: {
    purpose: "List the standards held, each edition on its own.",
    args: record("Which standards.", {
      designation: orNull(text("The designation as its issuer writes it; null for every one.")),
      edition: orNull(text("The edition as its issuer writes it; null for every one.")),
      after,
      limit: limit(200),
    }),
  },
  edition_in_force: {
    purpose:
      "Find which edition of a standard was in force for a body on a date, from the body's adoptions. `removed` names a document from which something was removed that said whether an edition binds the body, and the day: say so.",
    args: record("The standard, by its designation or by one of its editions and never both, the body and the date.", {
      designation: orNull(text("The standard's designation; null where an edition is given.")),
      standard: orNull(text("The id of one of its editions; null where the designation is given.")),
      body: text("The body's entity id."),
      date: day("The date asked about"),
    }),
  },
};
