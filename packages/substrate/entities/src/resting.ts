// What of the registry rests on documents that are about to be limited to some projects. An entity, its identifiers and
// the declared relations are everybody's; only what was read of a document is seen with it.
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { Entities } from "../contract.ts";
import { EntitiesState, text } from "./state.ts";
import { IDENTIFIER, RELATION } from "./tables.ts";

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const entitiesResting =
  (entities: Entities) =>
  (documents: readonly Id<string>[]): readonly Id<string>[] => {
    const named = JSON.stringify(documents);
    return EntitiesState.of(entities)
      .rows(
        sql`SELECT id FROM ${RELATION} WHERE withdrawn_at IS NULL AND json_extract(cites, '$.document') IN (SELECT value FROM json_each(${named})) UNION SELECT entity FROM ${IDENTIFIER} WHERE withdrawn_at IS NULL AND json_extract(basis, '$.document') IN (SELECT value FROM json_each(${named})) ORDER BY 1`,
      )
      .map((row) => text(row.id) as Id<string>);
  };
