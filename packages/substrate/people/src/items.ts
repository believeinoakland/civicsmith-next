// The item that tells a member that another withdrew their claim on whether two records are one person. It is read from
// the claims themselves each time, so it goes with a claim that goes.
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import {
  declareItemKind,
  type Item,
  type ItemHold,
  type ItemKindRaised,
  type ItemKindUnbound,
  type ItemProducerMalformed,
  type ItemProducerName,
  type ItemProducerSpec,
  type ItemProducerTaken,
  registerItemProducer,
} from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { claimIdentity, PACKAGE_NAME } from "./declare.ts";
import { claimSeen } from "./identity.ts";
import { accept, must } from "./outcome.ts";
import { text } from "./shapes.ts";
import { personOf } from "./sight.ts";
import { PeopleState, type Standing } from "./state.ts";
import { IDENTITY_CLAIM } from "./tables.ts";

const WITHDRAWN = must(
  declareItemKind<C.ClaimWithdrawnCode>({
    owner: PACKAGE_NAME,
    name: "identity_claim_withdrawn",
    // Never given to another kind: what members did with items is kept under it.
    id: "people-1",
    aboutBody: false,
    machineWork: false,
    says: ["claim_withdrawn", "withdrawn_because"],
    class: "status",
  }),
  "the kind of item for a claim withdrawn",
);
export const PEOPLE_ITEMS: typeof C.PEOPLE_ITEMS = Object.freeze([WITHDRAWN] as const);

/** The claims by the reader that another member withdrew, and that the reader has claimed nothing of the two records since:
 *  by that act the item is answered, and goes. */
const withdrawnOf = (member: string, after: string) =>
  sql`SELECT * FROM ${IDENTITY_CLAIM} AS its WHERE author = ${member} AND withdrawn_by <> author AND id > ${after} AND NOT EXISTS (SELECT 1 FROM ${IDENTITY_CLAIM} AS later WHERE later.author = its.author AND later.seq > its.seq AND later.made_at >= its.withdrawn_at AND ((later.a = its.a AND later.b = its.b) OR (later.a = its.b AND later.b = its.a))) ORDER BY id`;

/** The item of a claim's row, or `null` where the call may not see all that it names. */
function itemOf(state: PeopleState, ctx: CallContext, row: Row, stands: Standing): Item<C.ClaimWithdrawnCode> | null {
  if (!claimSeen(state, ctx, row, stands)) return null;
  const [a, b] = [personOf(state, ctx, text(row.a)), personOf(state, ctx, text(row.b))];
  if (a === null || b === null) return null;
  const values = { by: text(row.withdrawn_by), person: a.label, other: b.label };
  return {
    kind: WITHDRAWN,
    key: text(row.id),
    subject: { kind: "entity", id: a.id, title: a.label },
    instances: [],
    case: null,
    summary: { code: "claim_withdrawn", values },
    detail: { code: "withdrawn_because", values: { ...values, reason: text(row.withdrawn_reason) } },
    basis: { rests: [{ kind: "identity_claim", id: text(row.id) as Id<string> }], derivation: null },
    door: [{ op: claimIdentity, on: null }],
    options: [],
    raised: { at: text(row.withdrawn_at) as Instant },
    deadline: null,
    addressed: [{ to: "member", member: ctx.caller }],
  };
}

// canon:c8rw4e — The member corrects a wrong match going forward, with notice
const producer = (state: PeopleState): ItemProducerSpec => ({
  name: "identity_claims",
  raises: PEOPLE_ITEMS,
  async read(ctx, after, limit) {
    const items: Item<C.ClaimWithdrawnCode>[] = [];
    if (ctx.class !== "interface") return accept({ items, next: null });
    const stands = state.serve().standing();
    // A claim's id is opaque, so a position tells nothing of those passed over.
    for (const row of state.rows(withdrawnOf(ctx.caller, after ?? ""))) {
      const item = itemOf(state, ctx, row, stands);
      if (item === null) continue;
      if (items.length === limit) return accept({ items, next: items.at(-1)?.key ?? null });
      items.push(item);
    }
    return accept({ items, next: null });
  },
});

export const registerPeopleItems = (
  people: C.People,
  items: ItemHold,
): Outcome<
  ItemProducerName,
  ItemProducerMalformed | ItemProducerTaken | ItemKindUnbound | ItemKindRaised,
  { readonly heldBy?: typeof PACKAGE_NAME }
> => registerItemProducer(items, producer(PeopleState.of(people)));
