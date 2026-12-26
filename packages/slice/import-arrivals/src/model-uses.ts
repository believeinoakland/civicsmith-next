// What this package's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English
// no member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { IMPORT_PAGE_MAX } from "@civicsmith/slice-import-keeping";

const { orNull, record, text, whole } = shapes;

const imported = text("The imported case's id.");
const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = whole("How many to answer at most.", { least: 1, most: IMPORT_PAGE_MAX });
const paged = (purpose: string, more = {}): ModelUse => ({
  purpose,
  args: record("Which.", { ...more, after, limit }),
});
const USES: Readonly<Record<string, ModelUse>> = {
  bringings: paged("Lists the bringings in of other teams' cases, newest first, with where each stands."),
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
