// Which drafts have a copy whose evidence states a document, for the package that limits one to some projects.
import type { RestingReader } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { keptOf } from "./drawing.ts";
import { CopiesState } from "./state.ts";
import { DRAWN } from "./tables.ts";
import { idOf } from "./values.ts";

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const copiesResting = (copies: C.ReviewCopies): RestingReader => {
  const state = CopiesState.of(copies);
  return (documents, within) => {
    const asked = new Set<string>(documents);
    // A copy is seen by its project's members and those they let in, so one of a project named is inside.
    const outside = state.given.projects().filter((project) => !within.includes(project));
    return outside.flatMap((project): Id<string>[] => {
      const shelf = state.shelf(project);
      return shelf
        .rows(sql`SELECT draft FROM ${DRAWN} WHERE project = ${project} AND state = 'drawn' ORDER BY draft`)
        .map(({ draft }) => idOf(draft))
        .filter((draft) =>
          keptOf(shelf, draft)?.evidence.facts.materials?.some(({ document }) => asked.has(String(document))),
        );
    });
  };
};
