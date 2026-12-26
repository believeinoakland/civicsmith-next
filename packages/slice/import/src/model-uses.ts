// What this package's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English
// no member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { IMPORT_PAGE_MAX } from "@civicsmith/slice-import-keeping";

const { orNull, record, text, whole } = shapes;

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
  imported_findings: paged(
    `Lists an edition's findings, each with its strength as published, what came of recreating it and whether this team accepted it. ${THEIRS}`,
    { at },
  ),
  editions_of_document: paged(
    `Lists the imported editions a document came with, whose each is said to be, and who accepted it. ${THEIRS}`,
    { document: text("The document's id.") },
  ),
  import_history: paged("Lists what was done to an imported case and found of it, newest first.", { imported }),
  docket_watch: {
    purpose: "Reads whether the publisher's docket of an imported case is watched, and how its last reading went.",
    args: record("Which.", { imported }),
  },
  docket_seen: paged(
    "Lists the entries read here of a publisher's docket, oldest first. What one says is that team's statement and never evidence. Where the last reading failed, say that the docket could not be read, never that nothing changed.",
    { imported },
  ),
};

/** What the op of that name tells a model. */
export const modelUse = (name: string): ModelUse | undefined => USES[name];
