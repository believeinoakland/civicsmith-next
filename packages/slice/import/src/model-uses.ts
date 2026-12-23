// What this package's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English
// no member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { IMPORT_PAGE_MAX } from "./limits.ts";

const { orNull, record, text, whole, word } = shapes;

const imported = text("The imported case's id.");
const edition = whole("The edition's number.", { least: 1 });
const at = record("Which edition.", { imported, edition });
const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = whole("How many to answer at most.", { least: 1, most: IMPORT_PAGE_MAX });
const finding = text("The finding, by the other team's id of its question, as `importedFindings` gives it in `ref`.");
const paged = (purpose: string, more = {}): ModelUse => ({
  purpose,
  args: record("Which.", { ...more, after, limit }),
});
const THEIRS =
  "It is another team's work, brought in and checked here: say whose it is, and that recreating a finding shows it consistent, never true.";

const USES: Readonly<Record<string, ModelUse>> = {
  bringings: paged("Lists the bringings in of other teams' cases, newest first, with where each stands."),
  imported_cases: paged(`Lists the cases of other teams that this team brought in. ${THEIRS}`),
  imported_case: {
    purpose: `Reads one imported case: whose it is, its newest edition, and other copies that do not agree with it. ${THEIRS}`,
    args: record("Which.", { imported }),
  },
  imported_editions: paged("Lists the editions held of an imported case, newest first.", { imported }),
  imported_edition: {
    purpose: `Reads one edition of an imported case: how its check came out, whether it is shown to be the named team's, and the source's own bar and lens. ${THEIRS}`,
    args: record("Which.", { imported, edition: orNull(edition) }),
  },
  imported_check: paged("Reads one list of what the check found of an edition as a whole.", {
    at,
    list: word("Which list.", ["signatures", "differs", "missing", "otherCopies", "restsOn"]),
  }),
  imported_findings: paged(
    `Lists an edition's findings, each with its strength as published, what came of recreating it and whether this team accepted it. ${THEIRS}`,
    { at },
  ),
  imported_gaps: paged("Lists what an edition's findings lack or leave unshown, which accepting one must state.", {
    at,
    finding: orNull(finding),
  }),
  imported_calculations: paged(
    "Lists an edition's calculations as the source states them, and what making each again gave.",
    {
      at,
    },
  ),
  imported_materials: paged("Lists the documents an edition rests on, and where this team holds each.", { at }),
  weigh_imported: {
    purpose:
      "Weighs an edition's findings again under a lens, beside this team's or a project's own bar. It re-weighs the analysis there is and cannot write another.",
    args: record("Which, and how.", {
      at,
      lens: word("As published, with bias removed, or this side's own.", ["as_published", "removed", "own"]),
      under: orNull(text("The project whose bar and lens are used, by its id, or null for the team's.")),
    }),
  },
  import_history: paged("Lists what was done to an imported case and found of it, newest first.", { imported }),
  docket_watch: {
    purpose: "Reads whether the publisher's docket of an imported case is watched, and how its last reading went.",
    args: record("Which.", { imported }),
  },
  docket_seen: paged(
    "Lists the entries read here of a publisher's docket, oldest first. What one says is that team's statement and never evidence. Where the last reading failed, say that the docket could not be read, never that nothing changed.",
    { imported },
  ),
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
