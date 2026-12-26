// What this package's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English
// no member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { IMPORT_PAGE_MAX } from "@civicsmith/slice-import-keeping";

const { orNull, record, text, whole, word } = shapes;

const edition = whole("The edition's number.", { least: 1 });
const at = record("Which edition.", { imported: text("The imported case's id."), edition });
const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = whole("How many to answer at most.", { least: 1, most: IMPORT_PAGE_MAX });
const paged = (purpose: string, more = {}): ModelUse => ({
  purpose,
  args: record("Which.", { ...more, after, limit }),
});

const USES: Readonly<Record<string, ModelUse>> = {
  weigh_imported: {
    purpose:
      "Weighs an edition's findings again under a lens, beside this team's or a project's own bar. It re-weighs the analysis there is and cannot write another.",
    args: record("Which, and how.", {
      at,
      lens: word("As published, with bias removed, or this side's own.", ["as_published", "removed", "own"]),
      under: orNull(text("The project whose bar and lens are used, by its id, or null for the team's.")),
    }),
  },
  read_rerun: paged(
    "Reads a project's own redoing of an imported edition beside the source's: where the two part, and whether they still part under the project's lens.",
    { rerun: text("The rerun's id.") },
  ),
  reruns: paged("Lists the projects' own redoings of imported editions that you may see.", {
    project: orNull(text("The project's id, or null for every one.")),
    of: orNull(at),
  }),
};

/** What the op of that name tells a model. */
export const modelUse = (name: string): ModelUse | undefined => USES[name];
