// What stays of a claim or a person fact removed for good: beside its tombstone, whom it is told of and by what it was
// seen; and the read that tells it.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { purgedBundle } from "@civicsmith/kernel-record";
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
import { personOf, type SeenBy, sawAll } from "./sight.ts";
import { type PeopleState, runIn } from "./state.ts";
import {
  BROUGHT,
  CONTACT,
  CONTACT_REMOVED,
  CONTACT_REMOVED_DOCUMENT,
  IDENTITY_CLAIM,
  PERSON_FACT,
  PERSON_REMOVED,
  PERSON_REMOVED_DOCUMENT,
} from "./tables.ts";

/** What is kept of something removed: its id, whom it is told of, and all that it was seen by. */
export type Kept = {
  readonly item: string;
  readonly what: Exclude<RemovedForGood["what"], "line">;
  readonly person: string;
  readonly documents: readonly string[];
  readonly events: readonly string[];
};

/** Where what is kept of something removed stands, with the documents it was seen by. */
export type KeptIn = { readonly rows: TableDeclaration; readonly documents: TableDeclaration };
/** Of an identity claim or a person fact but a contact, and of a contact. */
export const KEPT: KeptIn = { rows: PERSON_REMOVED, documents: PERSON_REMOVED_DOCUMENT };
export const KEPT_OF_CONTACT: KeptIn = { rows: CONTACT_REMOVED, documents: CONTACT_REMOVED_DOCUMENT };

/** Keeps what is told of something removed, in the transaction that removes it. */
export function keepRemoved(state: PeopleState, tx: Transaction, where: KeptIn, kept: Kept): void {
  const id = must(allocateId(tx, ROW_ID, state.year(), null), "the id of what is kept");
  const documents = [...new Set(kept.documents)];
  const events = JSON.stringify([...new Set(kept.events)]);
  must(
    append(tx, where.rows, { ...kept, id, documents: documents.length, events }),
    "what is kept of something removed",
  );
  // Of one purged already none is kept, as where the purge comes after, nor of one that a copy put back brought so that
  // nothing tells who could see it (`src/rebuild.ts`).
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  // canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
  const isUntold = (document: string): boolean =>
    purgedBundle(state.record, document as Id<string>) ||
    runIn(tx, sql`SELECT 1 AS untold FROM ${BROUGHT} WHERE document = ${document}`).length > 0;
  for (const document of documents.filter((one) => !isUntold(one)))
    must(append(tx, where.documents, { kept: id, document }), "a document something removed was seen by");
}

/** What something removed was seen by, by the row kept of it. */
function seenBy(state: PeopleState, { documents }: KeptIn, row: Row): SeenBy {
  const left = state
    .rows(sql`SELECT document FROM ${documents} WHERE kept = ${text(row.id)}`)
    .map((one) => text(one.document));
  return { purged: left.length < Number(row.documents), documents: left, events: json(row.events) };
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
  const kept = [KEPT, KEPT_OF_CONTACT].flatMap((where) =>
    state
      .rows(sql`SELECT * FROM ${where.rows} WHERE person = ${person.id}`)
      .filter((row) => sawAll(state, ctx, seenBy(state, where, row)))
      .flatMap((row) => {
        const from = where === KEPT_OF_CONTACT ? CONTACT : row.what === "identity_claim" ? IDENTITY_CLAIM : PERSON_FACT;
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
