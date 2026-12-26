// What members are told: that nobody has said of a legal threat whether a hold is needed; that a hold was released; and
// that something was removed while one stood. Each is worked out at every reading, under the caller's own sight.
import type { Instant } from "@civicsmith/kernel-grammar";
import {
  type Addressed,
  type Addressee,
  declareItemKind,
  type Item,
  type ItemProducerSpec,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { litigationHolds, PACKAGE_NAME, placeHold, sayNoHoldNeeded } from "./declare.ts";
import { type HeldHold, holdsHeld, idOf } from "./held.ts";
import { isKnown, isUnsaid, pressureStanding } from "./pressure.ts";
import { removalsTold } from "./removed.ts";
import { onAllowed } from "./sight.ts";
import { type Order, orderAt, pageOf, type State, tieOf } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

const base = { owner: PACKAGE_NAME, aboutBody: false, machineWork: false } as const;
const UNSAID = must(
  declareItemKind<C.HoldUnsaidCode>({
    ...base,
    name: "hold_unsaid",
    // Never given to another kind: what members did with items is kept under it.
    id: "litigation-holds-1",
    says: ["hold_unsaid"],
    class: "to_do",
    resolves: [placeHold, sayNoHoldNeeded],
  }),
  "the kind of item for a legal threat",
);
const TOLD = must(
  declareItemKind<C.HoldToldCode>({
    ...base,
    name: "hold_told",
    id: "litigation-holds-2",
    says: ["hold_released", "removed_under_hold", "removed_by_unsaid"],
    class: "status",
  }),
  "the kind of item about a hold",
);
export const LITIGATION_HOLDS_ITEMS: typeof C.LITIGATION_HOLDS_ITEMS = Object.freeze([UNSAID, TOLD] as const);

type Raised = { readonly order: Order; readonly item: Item };
const raisedAt = (state: State, at: Instant, key: string): Order => ({ n: Date.parse(at), tie: tieOf(state, key) });
const LEFT = { instances: [], options: [], deadline: null } as const;

/** Whom a threat is put to: whoever marked it, while they are active, and the project's owners; or honestly nobody. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
function addressedOf(state: State, by: Actor, project: string | null): Addressed {
  const { given } = state;
  const to: Addressee[] = given.activeMember(by) ? [{ to: "member", member: by }] : [];
  if (project !== null && (given.owners(project as never)?.active.length ?? 0) > 0)
    to.push({ to: "owners", project: project as never });
  const [first, ...rest] = to;
  return first === undefined ? "nobody_yet" : [first, ...rest];
}
const threats = (state: State, ctx: CallContext): readonly Raised[] =>
  pressureStanding(state, ctx, "act")
    .filter((one) => isUnsaid(state, ctx, one))
    .map(({ origin, project, mark: { by, at }, order }) => {
      const kind = "entry" in origin ? "entry" : "filing" in origin ? "filing" : "pressure";
      const thing = { kind, id: idOf(origin) };
      const said = { code: "hold_unsaid", values: { by } } as const;
      const item: Item<C.HoldUnsaidCode> = {
        ...LEFT,
        kind: UNSAID,
        key: thing.id,
        subject: { ...thing, title: null },
        case: project !== null && isKnown(state, ctx, project) ? { kind: "project", id: project } : null,
        summary: said,
        detail: said,
        basis: { rests: [thing], derivation: null },
        door: null,
        raised: { at },
        addressed: addressedOf(state, by, project),
      };
      return { order, item };
    });

/** What a Status is told by: whose hold it was, each once, and the administrators. */
const toPlacers = (holds: readonly HeldHold[]): Addressed => {
  const placers = [...new Set(holds.map(({ placed }) => placed.by))].sort();
  return [{ to: "administrators" }, ...placers.map((member) => ({ to: "member", member }) as const)];
};
const isTold = (ctx: CallContext, holds: readonly HeldHold[]): boolean =>
  ctx.class === "interface" && (ctx.sight.administers || holds.some(({ placed }) => placed.by === ctx.caller));
const refOf = ({ hold }: HeldHold) => ({ kind: "litigation_hold", id: hold });
const caseOf = ({ project }: HeldHold) => (project === null ? null : ({ kind: "project", id: project } as const));

function released(state: State, ctx: CallContext, holds: readonly HeldHold[]): readonly Raised[] {
  return holds.flatMap((hold) => {
    if (hold.released === null || !isTold(ctx, [hold]) || !onAllowed(state, ctx, hold.on, "look")) return [];
    const { by, at } = hold.released;
    const said = { code: "hold_released", values: { by } } as const;
    const key = `released/${hold.hold}`;
    const item: Item<C.HoldToldCode> = {
      ...LEFT,
      kind: TOLD,
      key,
      subject: { ...refOf(hold), title: null },
      case: caseOf(hold),
      summary: said,
      detail: said,
      basis: { rests: [refOf(hold)], derivation: null },
      door: [{ op: placeHold, on: null }],
      options: [{ op: litigationHolds, on: null }],
      raised: { at },
      addressed: toPlacers([hold]),
    };
    return { order: raisedAt(state, at, key), item };
  });
}

/** What was removed is told of by the holds alone that the caller may see: to any other it says that it happened, by
 *  whom and when. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:yw3b6b — A hidden project answers as an id that names nothing
function removals(state: State, ctx: CallContext, all: readonly HeldHold[]): readonly Raised[] {
  return removalsTold(state).flatMap(({ id, by, at, holds }) => {
    const reached = all.filter(({ hold }) => holds.includes(hold));
    if (!isTold(ctx, reached)) return [];
    const seen = reached.filter(({ on }) => onAllowed(state, ctx, on, "look"));
    const key = `removed/${tieOf(state, id)}`;
    const [first] = seen;
    const thing = first === undefined ? { kind: "removal", id: key } : refOf(first);
    const said =
      by === null
        ? ({ code: "removed_by_unsaid", values: {} } as const)
        : ({ code: "removed_under_hold", values: { by } } as const);
    const item: Item<C.HoldToldCode> = {
      ...LEFT,
      kind: TOLD,
      key,
      subject: { ...thing, title: null },
      instances: (seen.length > 1 ? seen : []).map((hold) => ({ ...refOf(hold), title: null })),
      case: null,
      summary: said,
      detail: said,
      basis: { rests: [thing], derivation: null },
      door: [{ op: litigationHolds, on: null }],
      raised: { at },
      // A member who may not see a hold that another placed isn't told of them.
      addressed: ctx.sight.administers ? [{ to: "administrators" }] : [{ to: "member", member: ctx.caller }],
    };
    return { order: raisedAt(state, at, key), item };
  });
}

const LIST = "items";
export const producer = (state: State): ItemProducerSpec => ({
  name: "litigation_holds",
  raises: LITIGATION_HOLDS_ITEMS,
  async read(ctx, after, limit) {
    const from = orderAt(state, LIST, after);
    if (!from.ok) return refuse(from.code as string as ForeignCode);
    const holds = holdsHeld(state);
    const all = [...threats(state, ctx), ...released(state, ctx, holds), ...removals(state, ctx, holds)];
    const { page, next } = pageOf(state, LIST, all, { from: from.value, limit, newest: false });
    return accept({ items: page.map(({ item }) => item), next });
  },
});
