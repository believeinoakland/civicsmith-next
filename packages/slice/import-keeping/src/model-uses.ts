// What this package's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English
// no member reads.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { CHECK_LISTS, IMPORT_PAGE_MAX } from "./limits.ts";

const { orNull, record, text, whole, word } = shapes;

const at = record("Which edition.", {
  imported: text("The imported case's id."),
  edition: whole("The edition's number.", { least: 1 }),
});
const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = whole("How many to answer at most.", { least: 1, most: IMPORT_PAGE_MAX });
const paged = (purpose: string, more = {}): ModelUse => ({
  purpose,
  args: record("Which.", { at, ...more, after, limit }),
});

export const USES = {
  imported_check: paged("Reads one list of what the check found of an edition as a whole.", {
    list: word("Which list.", CHECK_LISTS),
  }),
  imported_gaps: paged("Lists what an edition's findings lack or leave unshown, which accepting one must state.", {
    finding: orNull(
      text("The finding, by the other team's id of its question, as `importedFindings` gives it in `ref`."),
    ),
  }),
  imported_calculations: paged(
    "Lists an edition's calculations as the source states them, and what making each again gave.",
  ),
  imported_materials: paged("Lists the documents an edition rests on, and where this team holds each."),
} satisfies Readonly<Record<string, ModelUse>>;
