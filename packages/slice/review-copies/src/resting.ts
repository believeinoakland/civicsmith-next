// Which drafts rest on a document, for the package that limits one to some projects.
import type { RestingReader } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { keptOf } from "./drawing.ts";
import { citesProposed } from "./held-proposals.ts";
import { keptWords } from "./keeping.ts";
import { citedIn, PARTS, partsOf } from "./parts.ts";
import { DraftsState, type Shelf } from "./state.ts";
import { DRAFT } from "./tables.ts";
import { idOf } from "./values.ts";

/** Whether a draft names one of the documents: a sentence or the basis for naming a person cites it, as the draft stands
 *  or in a version of it still kept, whether or not a hold covers that any more; a proposal held for it cites it,
 *  decided on or not; or the evidence drawn into its copy states it. */
function restsOn(shelf: Shelf, draft: string, documents: ReadonlySet<string>): boolean {
  const parts = partsOf(shelf, draft);
  const cites = PARTS.flatMap((part) => citedIn(part, parts[part].words)).concat(
    keptWords(shelf, draft).flatMap(({ part, words }) => citedIn(part, words)),
    citesProposed(shelf, draft),
  );
  if (cites.some((cite) => cite.to === "material" && documents.has(cite.document))) return true;
  const materials = keptOf(shelf, draft)?.evidence.facts.materials ?? [];
  return materials.some(({ document }) => documents.has(String(document)));
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const draftsResting = (drafts: C.CaseDrafts): RestingReader => {
  const state = DraftsState.of(drafts);
  return (documents, within) => {
    const asked = new Set<string>(documents);
    // A draft is seen by its project's members alone, so one of a project named is inside.
    const outside = state.given.projects().filter((project) => !within.includes(project));
    return outside.flatMap((project): Id<string>[] => {
      const shelf = state.shelf(project);
      return shelf
        .rows(sql`SELECT draft FROM ${DRAFT} WHERE project = ${project} ORDER BY draft`)
        .map(({ draft }) => idOf(draft))
        .filter((draft) => restsOn(shelf, draft, asked));
    });
  };
};
