// What stays of a claim or a person fact removed for good: beside its tombstone, whom it is told of and by what it was
// seen; and the read that tells it.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import {
  allocateId,
  append,
  type ExpungeGround,
  type Row,
  sql,
  type TableDeclaration,
  type Transaction,
  tombstonesFor,
} from "@civicsmith/kernel-store";
import type { Page } from "@civicsmith/substrate-entities";
import type { RemovedForGood } from "@civicsmith/substrate-organisations";
import { parseRemovedOfPerson, ROW_ID } from "./declare.ts";
import { accept, must, refuse } from "./outcome.ts";
import { json, pageLimit, text } from "./shapes.ts";
import { personOf, sawAll } from "./sight.ts";
import type { PeopleState } from "./state.ts";
import { CONTACT, CONTACT_REMOVED, IDENTITY_CLAIM, PERSON_FACT, PERSON_REMOVED } from "./tables.ts";

/** What is kept of something removed: its id, whom it is told of, and all that it was seen by. */
export type Kept = {
  readonly item: string;
  readonly what: Exclude<RemovedForGood["what"], "line">;
  readonly person: string;
  readonly documents: readonly string[];
  readonly events: readonly string[];
};

/** Keeps what is told of something removed, in the transaction that removes it. */
export function keepRemoved(state: PeopleState, tx: Transaction, table: TableDeclaration, kept: Kept): void {
  const id = must(allocateId(tx, ROW_ID, state.year(), null), "the id of what is kept");
  const seenBy = {
    documents: JSON.stringify([...new Set(kept.documents)]),
    events: JSON.stringify([...new Set(kept.events)]),
  };
  must(append(tx, table, { ...kept, id, ...seenBy }), "what is kept of something removed");
}

/** The order or the kind of demand that a ground names. */
const namedBy = (ground: ExpungeGround): string | null =>
  ground.ground === "court_order" ? ground.order : ground.ground === "lawful_demand" ? ground.demandKind : null;

/** What a tombstone says of the thing whose row is kept, or `null` where none stands. */
function told(state: PeopleState, table: TableDeclaration, row: Row): RemovedForGood | null {
  const { item, what } = row;
  const [stone] = must(tombstonesFor(state.store, table, { id: text(item) }, 0, 1), "a tombstone").tombstones;
  if (stone === undefined) return null;
  const { ground, by, at } = stone;
  return { what: text(what) as Kept["what"], ground: ground.ground, named: namedBy(ground), by, at };
}

/** A page of the person facts of a person's that were expunged, and of the identity claims whose first record they
 *  were, the latest first, each to a call that sees all it was seen by. A position is the kept row's own opaque id, and
 *  one of a row the call isn't told is refused as one never made. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function removedOfPersonRun(
  state: PeopleState,
  ctx: CallContext,
  given: unknown,
): Promise<
  Outcome<Page<RemovedForGood>, "arguments_malformed" | "entity_refused" | "position_malformed", OffendingItems>
> {
  const args = parseRemovedOfPerson(given);
  if (!args.ok) return args;
  const limit = pageLimit(args.value.limit);
  if (limit === null) return refuse("arguments_malformed");
  const person = personOf(state, ctx, args.value.person);
  if (person === null) return refuse("entity_refused");
  const kept = [PERSON_REMOVED, CONTACT_REMOVED].flatMap((table) =>
    state
      .rows(sql`SELECT * FROM ${table} WHERE person = ${person.id}`)
      .filter((row) => sawAll(state, ctx, { documents: json(row.documents), events: json(row.events) }))
      .flatMap((row) => {
        const from = table === CONTACT_REMOVED ? CONTACT : row.what === "identity_claim" ? IDENTITY_CLAIM : PERSON_FACT;
        const removed = told(state, from, row);
        return removed === null ? [] : [{ id: text(row.id), removed }];
      }),
  );
  const place = (one: (typeof kept)[number]) => `${one.removed.at} ${one.id}`;
  kept.sort((a, b) => (place(a) < place(b) ? 1 : -1));
  const { after } = args.value;
  const from = after === null ? 0 : kept.findIndex((one) => one.id === after) + 1;
  if (after !== null && from === 0) return refuse("position_malformed");
  const page = kept.slice(from, from + limit);
  return accept({
    items: page.map((one) => one.removed),
    next: from + limit < kept.length ? (page.at(-1)?.id ?? null) : null,
  });
}
