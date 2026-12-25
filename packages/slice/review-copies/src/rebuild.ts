// What is done over these tables once a team's copy is put back: each link that was live ends, since the digest of its
// secret never left.
import type { OwnerRebuild } from "@civicsmith/kernel-store";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { REBUILT_A_CALL } from "./limits.ts";
import { endGrant } from "./links.ts";
import { PACKAGE_NAME } from "./names.ts";
import { draftOf } from "./reach.ts";
import { CopiesState } from "./state.ts";
import { GRANT, SECRET } from "./tables.ts";

// canon:9p0qcr — A recipient gets in by the grant's own secret, read-only, stored only as a hash
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function reviewCopiesRebuild(copies: C.ReviewCopies): OwnerRebuild {
  const state = CopiesState.of(copies);
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([]),
    // A link made since has its digest here and stays, however often this is asked, and one ended is not found again.
    rebuild: (): string | null => {
      for (const project of state.given.projects()) {
        const shelf = state.shelf(project);
        const rows = shelf.rows(
          sql`SELECT g.* FROM ${GRANT} AS g LEFT JOIN ${SECRET} AS s ON s.project = g.project AND s.grant_id = g.grant_id WHERE g.project = ${project} AND g.ended IS NULL AND s.digest IS NULL ORDER BY g.n LIMIT ${REBUILT_A_CALL}`,
        );
        if (rows.length === 0) continue;
        shelf.write(null, (tx) => {
          for (const row of rows)
            endGrant(tx, shelf, row, draftOf(shelf, row.draft).stands, { how: "copy_put_back", at: state.instant() });
        });
        return `${project} ${rows.at(-1)?.n}`;
      }
      return null;
    },
  });
}
