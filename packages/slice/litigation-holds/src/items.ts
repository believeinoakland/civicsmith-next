// What members are told: that nobody has said of a legal threat whether a hold is needed; that a hold was released; that
// something was removed while one stood; what a dispute is about that they have to keep things for; and what a hold
// from before, or one put back with a copy, still wants. Each is worked out at every reading, under the caller's own sight.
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
import {
  askedToKeep,
  litigationHolds,
  PACKAGE_NAME,
  placeHold,
  releaseLitigationHold,
  sayNoHoldNeeded,
  tellOfHold,
} from "./declare.ts";
import { type HeldHold, holdsHeld, idOf } from "./held.ts";
import { isKnown, isUnsaid, pressureStanding } from "./pressure.ts";
import { putBackAt } from "./readings.ts";
import { removalsTold } from "./removed.ts";
import { onAllowed } from "./sight.ts";
import { type Order, orderAt, pageOf, type State, tieOf } from "./state.ts";
import { sentenceOf, toldOf } from "./told.ts";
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
    says: ["hold_released", "removed_under_hold", "removed_by_unsaid", "locked_under_hold", "left_with_copy"],
    class: "status",
  }),
  "the kind of item about a hold",
);
const DISPUTE = must(
  declareItemKind<C.DisputeUnsaidCode>({
    ...base,
    name: "dispute_unsaid",
    id: "litigation-holds-3",
    says: ["dispute_unsaid"],
    class: "to_do",
    resolves: [tellOfHold, releaseLitigationHold],
  }),
  "the kind of item for a hold that no sentence tells of",
);
const KEEP = must(
  declareItemKind<C.AskedToKeepCode>({
    ...base,
    name: "asked_to_keep",
    id: "litigation-holds-4",
    says: ["asked_to_keep"],
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for what a member is asked to keep",
);
const OVER = must(
  declareItemKind<C.DisputeOverCode>({
    ...base,
    name: "dispute_over",
    id: "litigation-holds-5",
    says: ["dispute_over"],
    class: "status",
  }),
  "the kind of item for a dispute that is over",
);
export const LITIGATION_HOLDS_ITEMS: typeof C.LITIGATION_HOLDS_ITEMS = Object.freeze([
  UNSAID,
  TOLD,
  DISPUTE,
  KEEP,
  OVER,
] as const);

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
  return removalsTold(state).flatMap(({ id, by, at, holds, isLocked }) => {
    const reached = all.filter(({ hold }) => holds.includes(hold));
    if (!isTold(ctx, reached)) return [];
    // Administrators aren't told that locked copies exist.
    const isPlacers = reached.some(({ placed }) => placed.by === ctx.caller);
    if (isLocked && !isPlacers) return [];
    const seen = reached.filter(({ on }) => onAllowed(state, ctx, on, "look"));
    const key = `removed/${tieOf(state, id)}`;
    const [first] = seen;
    const thing = first === undefined ? { kind: "removal", id: key } : refOf(first);
    const said =
      by === null
        ? ({ code: "removed_by_unsaid", values: {} } as const)
        : ({ code: isLocked ? "locked_under_hold" : "removed_under_hold", values: { by } } as const);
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
      addressed:
        ctx.sight.administers && !isLocked ? [{ to: "administrators" }] : [{ to: "member", member: ctx.caller }],
    };
    return { order: raisedAt(state, at, key), item };
  });
}

/** An item about one hold that stands. */
const ofHold = <K extends string>(
  state: State,
  { kind, key, hold, code, at }: { kind: Item<K>["kind"]; key: string; hold: HeldHold; code: K; at: Instant },
  more: Partial<Item<K>>,
): Raised => {
  const said = { code, values: {} } as const;
  const item: Item<K> = {
    ...LEFT,
    kind,
    key,
    subject: { ...refOf(hold), title: null },
    case: caseOf(hold),
    summary: said,
    detail: said,
    basis: { rests: [refOf(hold)], derivation: null },
    door: null,
    raised: { at },
    addressed: [{ to: "member", member: hold.placed.by }],
    ...more,
  };
  return { order: raisedAt(state, at, key), item: item as Item };
};
/** What is still to be said of a hold with no sentence, from before one was asked for or since it was removed, to whoever
 *  placed it; and, in a copy put
 *  back, where what was locked for one stayed, to them and to the administrators who see it. */
function wanting(state: State, ctx: CallContext, holds: readonly HeldHold[]): readonly Raised[] {
  const putBack = putBackAt(state) as Instant | null;
  return holds.flatMap((hold) => {
    if (hold.released !== null || !isTold(ctx, [hold]) || !onAllowed(state, ctx, hold.on, "look")) return [];
    const { by, at } = hold.placed;
    const all: Raised[] = [];
    if (by === ctx.caller && (sentenceOf(state, hold.hold)?.words ?? null) === null)
      all.push(ofHold(state, { kind: DISPUTE, key: `dispute/${hold.hold}`, hold, code: "dispute_unsaid", at }, {}));
    if (putBack !== null && at <= putBack)
      all.push(
        ofHold(
          state,
          { kind: TOLD, key: `copy/${hold.hold}`, hold, code: "left_with_copy", at: putBack },
          { door: [{ op: litigationHolds, on: null }], addressed: toPlacers([hold]) },
        ),
      );
    return all;
  });
}
/** What a member was named to be told of disputes, and that one is over: the sentence, and nothing of what the hold is on.
 *  Whoever placed a hold needs no telling of it. */
function disputes(state: State, ctx: CallContext): readonly Raised[] {
  if (ctx.class !== "interface") return [];
  return toldOf(state, ctx.caller, false).flatMap(({ held, dispute, since, isNamed }): Raised[] => {
    if (dispute === null || !isNamed) return [];
    const { placed, released: ended } = held;
    const more = (code: "asked_to_keep" | "dispute_over") => {
      const said = {
        code, // The words put a full stop after the sentence themselves.
        values: { about: dispute.trim().replace(/\.$/, ""), by: placed.by, since: since.slice(0, 10) },
      } as const;
      const addressed = [{ to: "member", member: ctx.caller }] as const;
      return { case: null, summary: said, detail: said, addressed } as const;
    };
    return ended === null
      ? [
          ofHold(
            state,
            { kind: KEEP, key: `keep/${held.hold}`, hold: held, code: "asked_to_keep", at: since },
            more("asked_to_keep"),
          ),
        ]
      : [
          ofHold(
            state,
            { kind: OVER, key: `over/${held.hold}`, hold: held, code: "dispute_over", at: ended.at },
            // Beside it stands what they are still asked to keep.
            // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
            { ...more("dispute_over"), options: [{ op: askedToKeep, on: null }] },
          ),
        ];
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
    const all = [
      ...threats(state, ctx),
      ...released(state, ctx, holds),
      ...removals(state, ctx, holds),
      ...wanting(state, ctx, holds),
      ...disputes(state, ctx),
    ];
    const { page, next } = pageOf(state, LIST, all, { from: from.value, limit, newest: false });
    return accept({ items: page.map(({ item }) => item), next });
  },
});
