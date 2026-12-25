// What is put before members of an act itself, whatever it fetches, each worked out at each read: that it paused, that it
// was stopped with a document, that a look is owed.
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import {
  type Addressed,
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemKindSpec,
  type ItemPage,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type { ActPausedCode, ActStoppedCode, RecheckCode } from "../contract.ts";
import { actHistory, stopAct, TARGET, takeOverAct } from "./declare.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { isOverdue, looksItself, whyNot } from "./schedule.ts";
import { actsHeld, type Held, ownSession, seesAct } from "./sight.ts";
import type { ActsState } from "./state.ts";
import { at, pageOf } from "./values.ts";

const kind = <C extends string>(spec: Omit<ItemKindSpec<C>, "owner" | "machineWork">): ItemKind<C> =>
  must(
    declareItemKind<C>({ ...spec, owner: PACKAGE_NAME, machineWork: false } as ItemKindSpec<C>),
    `the kind of item ${spec.name}`,
  );

// canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
const PAUSED = kind<ActPausedCode>({
  name: "act_paused",
  id: "standing-acts-1",
  aboutBody: false,
  class: "to_do",
  resolves: [takeOverAct, stopAct],
  says: ["watch", "request", "sweep", "member_gone"],
} as never);
const STOPPED = kind<ActStoppedCode>({
  name: "act_stopped_with_document",
  id: "standing-acts-2",
  aboutBody: false,
  class: "noticed",
  setAside: false,
  says: ["watch", "request", "document_removed"],
} as never);
// canon:13278s — A Status item is recorded, shown in place, or actionable, and only an actionable one reaches the queue
const RECHECK = kind<RecheckCode>({
  name: "look_owed",
  id: "standing-acts-3",
  aboutBody: false,
  class: "status",
  says: ["watch", "request", "sweep", "overdue", "unwatchable", "meetings_unread", "browser_unread"],
} as never);

export const STANDING_ACTS_ITEMS = Object.freeze([PAUSED, STOPPED, RECHECK] as const);

// ---- the parts of an item ----

const actRef = ({ act }: Held): ItemRef => ({ kind: TARGET, id: act.act });
const option = (op: AnyOp, on: ItemRef): ItemAct<AnyOp> => ({ op, on });
const words = <C extends string>(code: C, values: Readonly<Record<string, string>> = {}) => ({ code, values });

/** An item about an act. */
const about = <C extends string>(
  held: Held,
  of: ItemKind<C>,
  said: {
    readonly key: string;
    readonly detail: Item<C>["detail"];
    readonly since: Instant;
    readonly options: Item["options"];
    readonly addressed: Addressed;
  },
): Item =>
  ({
    kind: of,
    key: said.key,
    subject: { ...actRef(held), title: held.act.called },
    instances: [],
    case: held.act.project === null ? null : { kind: "project", id: held.act.project },
    summary: words(held.act.kind),
    detail: said.detail,
    basis: { rests: [actRef(held)], derivation: null },
    door: null,
    options: said.options,
    raised: { at: said.since },
    deadline: null,
    addressed: said.addressed,
  }) as unknown as Item;

type Maker = (state: ActsState, ctx: CallContext) => Iterable<Item>;

/** Every act the call may see, in the order made. */
const actsSeen = (state: ActsState, ctx: CallContext): readonly Held[] =>
  actsHeld(state).filter((held) => seesAct(state, ctx, held));

/** Whether an act that would look by itself does not, since nobody stands behind it. */
// canon:068rfb — A watched address may be given an end date, after which it is never due
const isPaused = (state: ActsState, held: Held): boolean => looksItself(state, held) && held.act.behind.active !== true;

function* paused(state: ActsState, ctx: CallContext): Generator<Item> {
  for (const held of actsSeen(state, ctx)) {
    if (!isPaused(state, held)) continue;
    const { act, behind, project } = held.act;
    yield about(held, PAUSED, {
      key: `${act}:${behind.since}`,
      detail: words("member_gone", { member: behind.member }),
      since: behind.since,
      options: [],
      addressed: project === null ? "nobody_yet" : [{ to: "owners", project }],
    });
  }
}

const DOCUMENT_REMOVED = "document_removed";
function* stoppedWith(state: ActsState, ctx: CallContext): Generator<Item> {
  for (const held of actsSeen(state, ctx)) {
    const { act, behind, stopped } = held.act;
    if (behind.member !== ctx.caller || stopped === null || String(stopped.code) !== DOCUMENT_REMOVED) continue;
    yield about(held, STOPPED, {
      key: `${act}:${stopped.at}`,
      detail: words(DOCUMENT_REMOVED),
      since: stopped.at,
      options: [option(actHistory, actRef(held))],
      addressed: [{ to: "member", member: ctx.caller }],
    });
  }
}

/** Why an act's look is owed: it does not run for a reason a member can end, or its turn has waited too long. */
function owed(state: ActsState, held: Held): RecheckCode | null {
  const why = whyNot(state, held);
  if (why.some((one) => ["stopped", "not_in_force", "ended", "done"].includes(one))) return null;
  for (const one of ["browser_unread", "unwatchable", "meetings_unread"] as const) if (why.includes(one)) return one;
  return isOverdue(state, held.row) ? "overdue" : null;
}

function* recheck(state: ActsState, ctx: CallContext): Generator<Item> {
  if (pauseNow(state) !== null) return;
  for (const held of actsSeen(state, ctx)) {
    if (isPaused(state, held)) continue;
    const why = owed(state, held);
    if (why === null) continue;
    const { row, spec } = held;
    const on = actRef(held);
    const usual = spec.offers.map((op) => option(op, on));
    const since = why === "overdue" ? row.due : why === "browser_unread" ? row.blocked : null;
    yield about(held, RECHECK, {
      key: `${on.id}:${why}:${String(row.due ?? row.set_ms)}`,
      detail: words(why),
      since: at(Number(since ?? row.turned_ms ?? row.set_ms)),
      options: why === "browser_unread" ? [option(takeOverAct, on), ...usual] : usual,
      addressed: "all_who_see",
    });
  }
}

// ---- the producers ----

const POSITION = "position_malformed" as string as ForeignCode;

/** A producer that works its items out anew at each read, the position being the last item's own key. */
const producer = (state: ActsState, name: string, of: ItemKind<string>, make: Maker): ItemProducerSpec => ({
  name,
  raises: [of],
  read: async (ctx, after, limit): Promise<Outcome<ItemPage, ForeignCode>> => {
    if (!ownSession(ctx)) return accept({ items: [], next: null });
    const items = [...make(state, ctx)];
    const start = after === null ? 0 : items.findIndex(({ key }) => key === after) + 1;
    if (after !== null && start === 0) return refuse(POSITION);
    return accept(
      pageOf(
        items.slice(start),
        limit,
        (item) => item,
        ({ key }) => key,
      ),
    );
  },
});

// canon:qq843j — The items this construct generates
export const producersOf = (state: ActsState): readonly ItemProducerSpec[] => [
  producer(state, "standing_acts_paused", PAUSED, paused),
  producer(state, "standing_acts_stopped", STOPPED, stoppedWith),
  producer(state, "standing_acts_look_owed", RECHECK, recheck),
];
