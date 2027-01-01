// What members are told: that nobody has said of a legal threat whether a hold is needed; that a hold was released; that
// something was removed while one stood; what a dispute is about that they have to keep things for; and what a hold
// from before, or one put back with a copy, still wants. Each is worked out at every reading, under the caller's own sight.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import {
  type Addressed,
  type Addressee,
  declareItemKind,
  type Item,
  type ItemProducerSpec,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import { actionOf } from "@civicsmith/slice-action";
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
import { type HeldHold, holdsHeld, idOf, type Origin } from "./held.ts";
import { isUnsaid, pressureStanding } from "./pressure.ts";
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

/** Whether an item may name a project to a call: a filing for a published case is everybody's to see, its project not. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const mayName = ({ sight }: CallContext, project: string): boolean =>
  sight.projects === "all" || (sight.projects as readonly string[]).includes(project);
/** Whom a threat is put to: whoever marked it, while they are active, and the project's owners; or honestly nobody. Of
 *  those outside the project only whoever marked it gets an item, which names themself alone; for any other there is
 *  none, `null`: it is no work of theirs, and it would stand on after a hold that they may not see. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
function addressedOf(state: State, ctx: CallContext, by: Actor, project: Id<string> | null): Addressed | null {
  const { given } = state;
  const marker: Addressee = { to: "member", member: by };
  if (project !== null && !mayName(ctx, project)) return ctx.caller === by ? [marker] : null;
  const to: Addressee[] = given.activeMember(by) ? [marker] : [];
  if (project !== null && (given.owners(project)?.active.length ?? 0) > 0) to.push({ to: "owners", project });
  const [first, ...rest] = to;
  return first === undefined ? "nobody_yet" : [first, ...rest];
}
const threats = (state: State, ctx: CallContext): readonly Raised[] =>
  pressureStanding(state, ctx, "act")
    .filter((one) => isUnsaid(state, ctx, one))
    .flatMap(({ origin, project, mark: { by, at }, order }): readonly Raised[] => {
      const addressed = addressedOf(state, ctx, by, project);
      if (addressed === null) return [];
      const kind = "entry" in origin ? "entry" : "filing" in origin ? "filing" : "pressure";
      const thing = { kind, id: idOf(origin) };
      const said = { code: "hold_unsaid", values: { by } } as const;
      const item: Item<C.HoldUnsaidCode> = {
        ...LEFT,
        kind: UNSAID,
        key: thing.id,
        subject: { ...thing, title: placeCalled(state, ctx, origin, project) },
        case: caseOf(ctx, project),
        summary: said,
        detail: said,
        basis: { rests: [thing], derivation: null },
        door: null,
        raised: { at },
        addressed,
      };
      return [{ order, item }];
    });

/** What a Status is told by: whose hold it was, each once, and the administrators. */
const toPlacers = (holds: readonly HeldHold[]): Addressed => {
  const placers = [...new Set(holds.map(({ placed }) => placed.by))].sort();
  return [{ to: "administrators" }, ...placers.map((member) => ({ to: "member", member }) as const)];
};
const isTold = (ctx: CallContext, holds: readonly HeldHold[]): boolean =>
  ctx.class === "interface" && (ctx.sight.administers || holds.some(({ placed }) => placed.by === ctx.caller));
const refOf = ({ hold }: HeldHold) => ({ kind: "litigation_hold", id: hold });
/** The project an item is under, `null` where it may not name it: a published case of one unseen can be held too. */
const caseOf = (ctx: CallContext, project: Id<string> | null) =>
  project !== null && mayName(ctx, project) ? ({ kind: "project", id: project } as const) : null;

const actionCalled = (state: State, ctx: CallContext, action: string): string | null => {
  const read = actionOf(state.given.actions, ctx, action);
  return (read.ok ? read.value.name.words : null)?.trim() || null;
};
/** What a hold on it is called by, or a threat that came there, as the call may read it: an action's name or a published
 *  case's title; `null` for anything else. */
function placeCalled(state: State, ctx: CallContext, on: C.HoldOn | Origin, project: Id<string> | null): string | null {
  if ("action" in on) return actionCalled(state, ctx, on.action);
  return "case" in on && project !== null ? (state.given.cases(ctx, project, on.case)?.title ?? null) : null;
}
/** What an item says of a hold it is about: by what it is called, and what kind of thing it is on. Of one that the call may
 *  not see it says neither, and nothing of its project. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
function aboutHold(state: State, ctx: CallContext, hold: HeldHold) {
  const { on, project } = hold;
  const isSeen = onAllowed(state, ctx, on, "look");
  const is = "case" in on ? "case" : "entry" in on ? "entry" : "action" in on ? "action" : "project";
  return {
    subject: { ...refOf(hold), title: isSeen ? placeCalled(state, ctx, on, project) : null },
    case: isSeen ? caseOf(ctx, project) : null,
    values: isSeen ? { on: is } : {},
  } as const;
}

function released(state: State, ctx: CallContext, holds: readonly HeldHold[]): readonly Raised[] {
  return holds.flatMap((hold) => {
    if (hold.released === null || !isTold(ctx, [hold]) || !onAllowed(state, ctx, hold.on, "look")) return [];
    const { by, at } = hold.released;
    const { values, ...about } = aboutHold(state, ctx, hold);
    const said = { code: "hold_released", values: { by, ...values } } as const;
    const key = `released/${hold.hold}`;
    const item: Item<C.HoldToldCode> = {
      ...LEFT,
      kind: TOLD,
      key,
      ...about,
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
    const { values, ...about } =
      first === undefined
        ? { subject: { ...thing, title: null }, case: null, values: {} }
        : aboutHold(state, ctx, first);
    const said =
      by === null
        ? ({ code: "removed_by_unsaid", values } as const)
        : ({ code: isLocked ? "locked_under_hold" : "removed_under_hold", values: { by, ...values } } as const);
    const item: Item<C.HoldToldCode> = {
      ...LEFT,
      kind: TOLD,
      key,
      ...about,
      instances: (seen.length > 1 ? seen : []).map((hold) => aboutHold(state, ctx, hold).subject),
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

/** An item about one hold; `more` says all of it that whoever may not see the hold isn't told. */
const ofHold = <K extends string>(
  state: State,
  ctx: CallContext,
  { kind, key, hold, code, at }: { kind: Item<K>["kind"]; key: string; hold: HeldHold; code: K; at: Instant },
  more: Partial<Item<K>>,
): Raised => {
  const { values, ...about } = aboutHold(state, ctx, hold);
  const said = { code, values } as const;
  const item: Item<K> = {
    ...LEFT,
    kind,
    key,
    ...about,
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
 *  placed it. */
function wanting(state: State, ctx: CallContext, holds: readonly HeldHold[]): readonly Raised[] {
  return standing(state, ctx, holds).flatMap((hold) => {
    const { by, at } = hold.placed;
    if (by !== ctx.caller || (sentenceOf(state, hold.hold)?.words ?? null) !== null) return [];
    return ofHold(state, ctx, { kind: DISPUTE, key: `dispute/${hold.hold}`, hold, code: "dispute_unsaid", at }, {});
  });
}
/** In a copy put back, where what was locked for a hold stayed, to whoever placed it and to the administrators who see
 *  it. */
function leftWithCopy(state: State, ctx: CallContext, holds: readonly HeldHold[]): readonly Raised[] {
  const putBack = putBackAt(state) as Instant | null;
  if (putBack === null) return [];
  return standing(state, ctx, holds)
    .filter(({ placed }) => placed.at <= putBack)
    .map((hold) =>
      ofHold(
        state,
        ctx,
        { kind: TOLD, key: `copy/${hold.hold}`, hold, code: "left_with_copy", at: putBack },
        { door: [{ op: litigationHolds, on: null }], addressed: toPlacers([hold]) },
      ),
    );
}
/** The holds not released of which a call is told, and that it may see. */
const standing = (state: State, ctx: CallContext, holds: readonly HeldHold[]): readonly HeldHold[] =>
  holds.filter((hold) => hold.released === null && isTold(ctx, [hold]) && onAllowed(state, ctx, hold.on, "look"));
/** What a member was named to be told of disputes, and that one is over: the sentence, and nothing of what the hold is on.
 *  Whoever placed a hold needs no telling of it. */
function disputes(state: State, ctx: CallContext, isOver: boolean): readonly Raised[] {
  if (ctx.class !== "interface") return [];
  return toldOf(state, ctx.caller, false).flatMap(({ held, dispute, since, isNamed }): Raised[] => {
    if (dispute === null || !isNamed || (held.released !== null) !== isOver) return [];
    const { placed, released: ended } = held;
    const more = (code: "asked_to_keep" | "dispute_over") => {
      const said = {
        code, // The words put a full stop after the sentence themselves.
        values: { about: dispute.trim().replace(/\.$/, ""), by: placed.by, since: since.slice(0, 10) },
      } as const;
      const addressed = [{ to: "member", member: ctx.caller }] as const;
      const subject = { ...refOf(held), title: null };
      return { subject, case: null, summary: said, detail: said, addressed } as const;
    };
    return ended === null
      ? [
          ofHold(
            state,
            ctx,
            { kind: KEEP, key: `keep/${held.hold}`, hold: held, code: "asked_to_keep", at: since },
            more("asked_to_keep"),
          ),
        ]
      : [
          ofHold(
            state,
            ctx,
            { kind: OVER, key: `over/${held.hold}`, hold: held, code: "dispute_over", at: ended.at },
            // Beside it stands what they are still asked to keep.
            // canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
            { ...more("dispute_over"), options: [{ op: askedToKeep, on: null }] },
          ),
        ];
  });
}

type Raises = (state: State, ctx: CallContext) => readonly Raised[];
/** What raises the items of each kind. */
const RAISES: readonly (readonly [(typeof LITIGATION_HOLDS_ITEMS)[number], string, Raises])[] = [
  [UNSAID, "hold_unsaid", threats],
  [
    TOLD,
    "hold_told",
    (state, ctx) => {
      const holds = holdsHeld(state);
      return [...released(state, ctx, holds), ...removals(state, ctx, holds), ...leftWithCopy(state, ctx, holds)];
    },
  ],
  [DISPUTE, "dispute_unsaid", (state, ctx) => wanting(state, ctx, holdsHeld(state))],
  [KEEP, "asked_to_keep", (state, ctx) => disputes(state, ctx, false)],
  [OVER, "dispute_over", (state, ctx) => disputes(state, ctx, true)],
];
/** Each kind is raised by a producer of its own, since what keeps one item from being shown keeps back all that its
 *  producer gave: whoever is asked to keep something is told of it whatever else is wrong. */
// canon:s9eqwz — Every item carries a class and a catalogued kind of that class, or its producer's items are withheld and the producer named
export const producers = (state: State): readonly ItemProducerSpec[] =>
  RAISES.map(([kind, name, raise]) => {
    const list = `items/${name}`;
    return {
      name: `litigation_holds_${name}`,
      raises: [kind],
      async read(ctx, after, limit) {
        const from = orderAt(state, list, after);
        if (!from.ok) return refuse(from.code as string as ForeignCode);
        const { page, next } = pageOf(state, list, raise(state, ctx), { from: from.value, limit, newest: false });
        return accept({ items: page.map(({ item }) => item), next });
      },
    };
  });
