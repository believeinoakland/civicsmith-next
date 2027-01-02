// What members are told: that a document still holds bytes that were removed elsewhere. An item is derived at each
// reading, under the caller's own sight.
import { documentsSeen, type HolderTold, holdersOf } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type Addressed, declareItemKind, type Item, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import { type CallContext, joinedOf } from "@civicsmith/kernel-ops";
import { removedElsewhere } from "@civicsmith/kernel-provenance";
import { type ExpungeGround, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { expungeDocument, PACKAGE_NAME } from "./declare.ts";
import { holdersYet, keptAfter } from "./remains.ts";
import { isSeen, type State } from "./state.ts";
import { HELD, HELD_CONFIDED, REMAINS, REMOVED } from "./tables.ts";
import { accept, isSaid, must } from "./values.ts";

const HELD_STILL = must(
  declareItemKind<C.BytesHeldCode>({
    owner: PACKAGE_NAME,
    name: "removed_bytes_held",
    // Never given to another kind: what members did with items is kept under it.
    id: "withholding-1",
    aboutBody: false,
    machineWork: false,
    says: ["removed_elsewhere", "unlawful_to_hold", "confidential", "court_order", "lawful_demand"],
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for bytes removed elsewhere",
);
export const WITHHOLDING_ITEMS: typeof C.WITHHOLDING_ITEMS = Object.freeze([HELD_STILL] as const);

type Document = Id<string>;
type Told = { readonly ground: ExpungeGround["ground"]; readonly on: string };

/** The removals that a holder may be told of in a call: of a home of the bytes, as provenance says; and of a document
 *  that holds them otherwise, by what was kept of each. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
function toldOf(state: State, ctx: CallContext, document: Document): readonly Told[] {
  const otherwise = state
    .rows(
      sql`SELECT r.ground, r.at, k.removal AS kept, k.limited_to FROM (SELECT removal, document FROM ${HELD} UNION SELECT removal, document FROM ${HELD_CONFIDED}) h JOIN ${REMOVED} r ON r.n = h.removal LEFT JOIN ${REMAINS} k ON k.removal = h.removal WHERE h.document = ${document}`,
    )
    .map((row) => ({
      ground: (JSON.parse(String(row.ground)) as ExpungeGround).ground,
      on: String(row.at).slice(0, 10),
      isKept: row.kept !== null,
      limitedTo: row.limited_to === null ? null : (JSON.parse(String(row.limited_to)) as readonly Document[]),
    }))
    .filter((one) => one.ground !== "confidential" || (one.isKept && sawRemoved(ctx, one.limitedTo)));
  return [...removedElsewhere(state.given.provenance, ctx, document), ...otherwise].map(({ ground, on }) => ({
    ground,
    on,
  }));
}
/** Whether a call could see a document that was removed, by the projects it was limited to: one that the caller only
 *  reads opens nothing. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function sawRemoved({ sight }: CallContext, limitedTo: readonly Document[] | null): boolean {
  const joined = joinedOf(sight);
  if (limitedTo === null || joined === "all") return true;
  return (sight.keptAway ?? []).length === 0 && limitedTo.some((one) => joined.includes(one));
}

function addressed(tell: HolderTold, limitedTo: readonly Document[] | null): Addressed {
  if (tell === "administrators") return [{ to: "administrators" }];
  if ("member" in tell) return [{ to: "member", member: tell.member }];
  const [first, ...rest] = tell.ownersOf
    .filter((project) => limitedTo?.includes(project))
    .map((project) => ({ to: "owners", project }) as const);
  return first === undefined ? "nobody_yet" : [first, ...rest];
}

/** The items of one document, by their keys: the document's id, the ground and the day, by which each stands under the
 *  same key in a team's copy put back. */
function itemsOf(state: State, ctx: CallContext, document: Document): readonly Item[] {
  if (!isSeen(state, ctx, document)) return [];
  const [seen] = documentsSeen(state.given.captureHold, ctx, [document]);
  if (!seen) return [];
  const { name, limitedTo, capture } = seen;
  if (capture === null) return [];
  const holder = holdersOf(state.given.capturing, capture).find((one) => one.document === document);
  if (holder === undefined) throw new TypeError("withholding: a document doesn't hold its own bytes");
  const [only, ...more] = limitedTo ?? [];
  const keyed = new Map(toldOf(state, ctx, document).map((one) => [`${document} ${one.ground} ${one.on}`, one]));
  return [...keyed]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(
      ([key, { ground, on }]): Item<C.BytesHeldCode> => ({
        kind: HELD_STILL,
        key,
        subject: { kind: "document", id: document, title: name !== null && isSaid(name) ? name : null },
        instances: [],
        case: only !== undefined && more.length === 0 ? { kind: "project", id: only } : null,
        summary: { code: "removed_elsewhere", values: { on } },
        detail: { code: ground, values: { on } },
        basis: { rests: [{ kind: "document", id: document }], derivation: null },
        door: null,
        options: [{ op: expungeDocument, on: { kind: "document", id: document } }],
        // The day alone is told, so no hour is given that would say more.
        raised: { at: `${on}T00:00:00.000Z` as Instant },
        deadline: null,
        addressed: addressed(holder.tell, limitedTo),
      }),
    );
}

/** Items come in the order of their keys, and a position is the key last answered, which says nothing of what the call
 *  was not shown. */
export const producer = (state: State): ItemProducerSpec => ({
  name: "withholding",
  raises: WITHHOLDING_ITEMS,
  async read(ctx, after, limit) {
    const from = after ?? "";
    const items: Item[] = [];
    for (const document of holders(state)) {
      // A document's keys begin with its id, so one wholly before the position is passed over unread.
      if (document < from.slice(0, document.length)) continue;
      items.push(...itemsOf(state, ctx, document).filter((one) => one.key > from));
      if (items.length > limit) break;
    }
    const page = items.slice(0, limit);
    return accept({ items: page, next: items.length > limit ? (page.at(-1)?.key ?? null) : null });
  },
});
/** Every document that holds the bytes of a removed one yet, in the order of their ids. */
function holders(state: State): readonly Document[] {
  const found = new Set<Document>();
  for (let after = 0; ; ) {
    const kept = keptAfter(state, after, 200);
    for (const removal of kept) for (const document of holdersYet(state, removal)) found.add(document);
    const last = kept.at(-1);
    if (last === undefined) return [...found].sort();
    after = last;
  }
}
