// The standing person facts in the order of their ids, for the rendering of an export: read only from the table whose
// rows travel, so no contact is among them, whoever calls.
import { type Outcome, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { EntityId, Page } from "@civicsmith/substrate-entities";
import type { People, PersonFact } from "../contract.ts";
import { PERSON_FACT_ID } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { factsOfPerson, factView } from "./people.ts";
import { text } from "./shapes.ts";
import { PeopleState } from "./state.ts";
import { PERSON_FACT } from "./tables.ts";

/** The most records one page holds. */
const LISTED_MAX = 1000;
/** How many rows are read from storage at a time. */
const BATCH = 200;

/** A page of the standing person facts after an id that the call may see, but those that their passage was found not to
 *  state, in the order of the ids; the next page's place is the last fact answered, so it tells of none passed over. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
export function personFactsListed(
  people: People,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Outcome<Page<PersonFact>, "arguments_malformed" | "position_malformed"> {
  const state = PeopleState.of(people).serve();
  if (!Number.isInteger(limit) || limit < 1 || limit > LISTED_MAX) return refuse("arguments_malformed");
  if (after !== null && !parseId(PERSON_FACT_ID, after).ok) return refuse("position_malformed");
  const seen: PersonFact[] = [];
  let cursor = after ?? "";
  const stands = state.standing();
  for (;;) {
    const rows = state.rows(
      sql`SELECT * FROM ${PERSON_FACT} WHERE id > ${cursor} AND withdrawn_at IS NULL ORDER BY id LIMIT ${BATCH}`,
    );
    for (const row of rows) {
      const one = factView(state, ctx, row, stands);
      if (one !== null && one.inText !== false) seen.push(one);
      if (seen.length > limit) break;
    }
    const last = rows.at(-1);
    if (seen.length > limit || last === undefined || rows.length < BATCH) break;
    cursor = text(last.id);
  }
  const items = seen.slice(0, limit);
  return accept({ items, next: seen.length > limit ? (items.at(-1)?.id ?? null) : null });
}

/** The standing localities of each person, as the call sees them, but those that their passage was found not to state. */
// canon:n9s455 — Person facts are dated names, birth, death, locality down to the neighborhood, and a contact other than a phone number
export function localitiesFor(
  people: People,
  ctx: CallContext,
  of: readonly EntityId[],
): readonly (readonly PersonFact[])[] {
  const state = PeopleState.of(people).serve();
  return of.map((person) =>
    factsOfPerson(state, ctx, person).filter(
      ({ kind, withdrawn, inText }) => kind === "locality" && withdrawn === null && inText !== false,
    ),
  );
}
