// What people does over its own tables once a team's copy is put back: it notes each document of a person fact's that the
// copy brought expunged, and of which nothing tells who could see it. The record of a copy knows of no purge, so such a
// document may have been limited to a project; and of its fact, once that goes, nobody is told. A contact is in no copy.
import type { Id } from "@civicsmith/kernel-grammar";
import { bundleHeld, wholeExpunging, wholeRestriction } from "@civicsmith/kernel-record";
import { type OwnerRebuild, parseActor, sql, transact } from "@civicsmith/kernel-store";
import type { People } from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./declare.ts";
import { accept, must } from "./outcome.ts";
import { text } from "./shapes.ts";
import { PeopleState, runIn } from "./state.ts";
import { BROUGHT, PERSON_FACT } from "./tables.ts";

/** The package itself, which its rebuild is done by. */
const ITSELF = must(parseActor(PACKAGE_NAME), "the package's name as an actor");

/** How many documents one call looks at. */
const BATCH = 500;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export function peopleRebuild(people: People): OwnerRebuild {
  const state = PeopleState.of(people);
  const isUntold = (document: Id<string>): boolean =>
    !bundleHeld(state.record, document) &&
    wholeExpunging(state.record, document) !== null &&
    wholeRestriction(state.record, document) === null;
  return Object.freeze({
    owner: PACKAGE_NAME,
    tables: Object.freeze([]),
    inPart: Object.freeze([BROUGHT.name as string]),
    rebuild: (after: string | null): string | null => {
      const documents = state
        .rows(
          sql`SELECT DISTINCT document FROM ${PERSON_FACT} WHERE document > ${after ?? ""} ORDER BY document LIMIT ${BATCH}`,
        )
        .map((row) => text(row.document) as Id<string>);
      const untold = documents.filter(isUntold);
      if (untold.length > 0)
        must(
          transact(state.store, { producedBy: PRODUCED_BY, actor: ITSELF }, (tx) => {
            for (const document of untold)
              runIn(tx, sql`INSERT INTO ${BROUGHT} (document) VALUES (${document}) ON CONFLICT DO NOTHING`);
            return accept(true as const);
          }),
          "what a copy put back leaves untold",
        );
      return documents.length < BATCH ? null : (documents.at(-1) ?? null);
    },
  });
}
