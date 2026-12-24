// What members are told: a date that passed, a reminder they asked for, a basis that moved, a legal threat nobody has
// said anything of, what became of a hold, and dates that were with somebody who left.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import {
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemProducerSpec,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { type Action, actionRead } from "./action.ts";
import { movedUnder } from "./basis.ts";
import { clockRead, clockShown, clocksOf, dueDay, dueOf, dutiesOf, isOpen, standsOf } from "./clocks.ts";
import * as D from "./declare.ts";
import { type Hold, holdsHeld, seesHold } from "./holds.ts";
import { PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { orderAfter, positionAt } from "./positions.ts";
import { cameOf, cameShown, filingRead, holdSaid, type Pressed, pressedNow } from "./pressure.ts";
import { Eyes, Sight } from "./sight.ts";
import { type ActionState, isSession } from "./state.ts";
import { ACTION, CLOCK, REMINDER, REMOVED } from "./tables.ts";
import { textOrNull } from "./values.ts";
import { dayIn, dayNow, edgesOf, endsOf } from "./when.ts";

// canon:4vgeqc — A missed date is shown as a question with its derivation until a member determines noncompliance
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
const PASSED_ITEM: ItemKind<C.DatePassedCode> = must(
  declareItemKind<C.DatePassedCode>({
    owner: PACKAGE_NAME,
    name: "action_date_passed",
    id: "action-1",
    aboutBody: true,
    machineWork: false,
    says: ["no_reply_by", "ours_not_done", "date_passed"],
    class: "noticed",
    setAside: false,
  }),
  "the kind of item for a date that passed",
);
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
const REMINDER_ITEM: ItemKind<C.ActionReminderCode> = must(
  declareItemKind<C.ActionReminderCode>({
    owner: PACKAGE_NAME,
    name: "action_reminder",
    id: "action-2",
    aboutBody: false,
    machineWork: false,
    says: ["reminder"],
    class: "to_do",
    resolves: [D.remindMe],
  }),
  "the kind of item for a reminder",
);
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
const MOVED_ITEM: ItemKind<C.BasisMovedCode> = must(
  declareItemKind<C.BasisMovedCode>({
    owner: PACKAGE_NAME,
    name: "action_basis_moved",
    id: "action-3",
    aboutBody: false,
    machineWork: false,
    says: ["basis_undetermined", "basis_superseded", "breach_not_found"],
    class: "status",
  }),
  "the kind of item for a basis that moved",
);
// canon:7vkb7r — Litigation hold
const UNSAID_ITEM: ItemKind<C.HoldUnsaidCode> = must(
  declareItemKind<C.HoldUnsaidCode>({
    owner: PACKAGE_NAME,
    name: "hold_unsaid",
    id: "action-4",
    aboutBody: false,
    machineWork: false,
    says: ["hold_unsaid"],
    class: "to_do",
    resolves: [D.placeHold, D.sayNoHoldNeeded],
  }),
  "the kind of item for a legal threat with no hold said of",
);
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
const TOLD_ITEM: ItemKind<C.HoldToldCode> = must(
  declareItemKind<C.HoldToldCode>({
    owner: PACKAGE_NAME,
    name: "hold_told",
    id: "action-5",
    aboutBody: false,
    machineWork: false,
    says: ["hold_released", "removed_under_hold"],
    class: "status",
  }),
  "the kind of item for what became of a hold",
);
// canon:fvhdxe — When a member leaves a team or a project, the owners are told once which dated items routed to-dos to them
const LEFT_ITEM: ItemKind<C.MemberLeftCode> = must(
  declareItemKind<C.MemberLeftCode>({
    owner: PACKAGE_NAME,
    name: "action_member_left",
    id: "action-6",
    aboutBody: false,
    machineWork: false,
    says: ["dates_of_one_who_left"],
    class: "status",
  }),
  "the kind of item for the dates of one who left",
);
export const ACTION_ITEMS = Object.freeze([
  PASSED_ITEM,
  REMINDER_ITEM,
  MOVED_ITEM,
  UNSAID_ITEM,
  TOLD_ITEM,
  LEFT_ITEM,
] as const);

const doing = (op: AnyOp, kind: string, id: string): ItemAct<AnyOp> => ({ op, on: { kind, id } });
const toMember = (member: Actor) => ({ to: "member", member }) as const;
type Addressees = Item["addressed"];
const toEach = (members: readonly Actor[]): Addressees | null => {
  const [first, ...others] = members.map(toMember);
  return first === undefined ? null : [first, ...others];
};

/** What every item about an action says of it: itself, by its name, and the project it is filed under. */
function about(eyes: Eyes, action: Action) {
  const title = new Sight(eyes, action.project).text(action.said.name).words;
  const { project } = action;
  return {
    subject: { kind: "action", id: action.id, title },
    case: project === null ? null : ({ kind: "project", id: project } as const),
    title,
  } as const;
}

/** Whether a member can still be told of an action: they are on the team, and in its project. */
const canBeTold = ({ given }: ActionState, { project }: Action, member: Actor): boolean =>
  given.activeMember(member) && (project === null || given.joined(project, member));
/** The project an item is filed under for this caller, `null` where they do not work in it: one who found it, or was
 *  invited to it, may have marked a filing of its case or placed a hold there. */
// canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
const filedUnder = ({ ctx }: Eyes, project: Id<string> | null): Item["case"] =>
  project !== null && (ctx.sight.projects === "all" || ctx.sight.projects.includes(project))
    ? { kind: "project", id: project }
    : null;
const ownersOf = ({ given }: ActionState, project: Id<string>): readonly Actor[] => given.owners(project)?.owners ?? [];

/** To whom what concerns an action's dates goes: its contact, else who started it, else its project's owners, or all
 *  who see one of no project; `null` where this caller is none of them. */
// canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
function toldOf({ state, ctx }: Eyes, action: Action): Addressees | null {
  const one = [action.contact, action.by].find(
    (member): member is Actor => member !== null && canBeTold(state, action, member),
  );
  if (one !== undefined) return one === ctx.caller ? toEach([one]) : null;
  if (action.project === null) return "all_who_see" as Addressees;
  const owners = ownersOf(state, action.project);
  return owners.includes(ctx.caller) ? [{ to: "owners", project: action.project }] : null;
}

type Made = Item<never> | null;
type List = {
  readonly rows: (state: ActionState, me: Actor, from: number) => readonly Row[];
  readonly item: (eyes: Eyes, row: Row) => Made | Promise<Made>;
};
const BATCH = 50;

// canon:xenz0n — One date gives one reminder
async function passedItem(eyes: Eyes, row: Row): Promise<Item<C.DatePassedCode> | null> {
  const { state } = eyes;
  const clock = clockRead(row);
  const action = eyes.action(clock.action);
  if (action === null) return null;
  const addressed = toldOf(eyes, action);
  const due = dueOf(eyes, clock.basis);
  if (addressed === null || due === null || standsOf(state, clock, due) !== "overdue") return null;
  if ((await dutiesOf(eyes, action, [clock])).has(clock.id)) return null;
  const last = endsOf(due)?.[1];
  if (last === undefined) return null;
  const day = dayIn(state, last);
  const { subject, case: under } = about(eyes, action);
  const shown = clockShown(new Sight(eyes, action.project), action, clock);
  const values = { words: shown.says.words, day, basis: clock.basis.basis };
  const code: C.DatePassedCode =
    clock.owedBy === "them" ? "no_reply_by" : clock.owedBy === "us" ? "ours_not_done" : "date_passed";
  return {
    kind: PASSED_ITEM,
    key: `passed:${clock.id}`,
    subject,
    instances: [],
    case: under,
    summary: { code, values },
    detail: { code, values },
    basis: { rests: [{ kind: "clock", id: clock.id }], derivation: { shown: true, how: { code, values } } },
    door: [doing(D.recordReceived, "action", action.id), doing(D.recordNoResponse, "action", action.id)],
    options: [doing(D.settleClock, "clock", clock.id), doing(D.askFromAction, "action", action.id)],
    raised: { at: edgesOf(state, day).to },
    deadline: { day },
    addressed,
  } as Item<C.DatePassedCode>;
}

// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
function reminderItem(eyes: Eyes, row: Row): Item<C.ActionReminderCode> | null {
  const { state, ctx } = eyes;
  const clock = clockRead(row);
  const action = eyes.action(clock.action);
  if (action === null) return null;
  const day = String(row.on_day);
  const { subject, case: under } = about(eyes, action);
  const says = new Sight(eyes, action.project).text([clock.act, "says"]).words;
  const values = { words: says, day, due: dueDay(state, dueOf(eyes, clock.basis)) };
  return {
    kind: REMINDER_ITEM,
    key: `reminder:${clock.id}:${day}`,
    subject,
    instances: [],
    case: under,
    summary: { code: "reminder", values },
    detail: { code: "reminder", values },
    basis: { rests: [{ kind: "clock", id: clock.id }], derivation: null },
    door: [doing(D.remindMe, "clock", clock.id)],
    options: [],
    raised: { at: edgesOf(state, day).from },
    deadline: { day },
    addressed: [toMember(ctx.caller)],
  } as Item<C.ActionReminderCode>;
}

function movedItem(eyes: Eyes, row: Row): Item<C.BasisMovedCode> | null {
  const action = actionRead(row);
  if (eyes.action(action.id) === null) return null;
  const addressed = toldOf(eyes, action);
  const moved = movedUnder(eyes, action);
  if (addressed === null || moved === null) return null;
  const { subject, case: under, title } = about(eyes, action);
  const { code, determination } = moved;
  const values = { words: title };
  return {
    kind: MOVED_ITEM,
    key: `moved:${action.id}:${determination}:${code}`,
    subject,
    instances: [],
    case: under,
    summary: { code, values },
    detail: { code, values },
    basis: { rests: [{ kind: "determination", id: determination }], derivation: null },
    door: [doing(D.changeAction, "action", action.id)],
    options: [doing(D.changeWithReason, "action", action.id), doing(D.moveAction, "action", action.id)],
    raised: { at: action.at },
    deadline: null,
    addressed,
  } as Item<C.BasisMovedCode>;
}

/** One for each legal threat on which nobody said anything of a hold, to whoever marked it and the project's owners. */
async function unsaidItem(eyes: Eyes, one: Pressed): Promise<Item<C.HoldUnsaidCode> | null> {
  const { state, ctx } = eyes;
  const came = cameOf(one.from);
  if (one.kind !== "legal" || holdSaid(state, came) !== "nobody_said") return null;
  const at = cameShown(eyes, one.from);
  if (at === null) return null;
  const marked = one.by ?? (await filingRead(state, ctx, came))?.pressure.by ?? null;
  if (marked === null) return null;
  const owners = one.project === null ? [] : ownersOf(state, one.project);
  if (marked !== ctx.caller && !owners.includes(ctx.caller)) return null;
  const kind = "filing" in at ? "filing" : "entry" in at ? "entry" : "pressure";
  const values = { came: kind };
  const member = state.given.activeMember(marked) ? [toMember(marked)] : [];
  const inCase = filedUnder(eyes, one.project);
  const project = inCase === null ? [] : [{ to: "owners", project: one.project } as const];
  const [first, ...others] = [...member, ...project];
  if (first === undefined) return null;
  return {
    kind: UNSAID_ITEM,
    key: `unsaid:${came}:${one.at}`,
    subject: { kind, id: came, title: null },
    instances: [],
    case: inCase,
    summary: { code: "hold_unsaid", values },
    detail: { code: "hold_unsaid", values },
    basis: { rests: [{ kind, id: came }], derivation: null },
    door: [doing(D.placeHold, kind, came), doing(D.sayNoHoldNeeded, kind, came)],
    options: [],
    raised: { at: one.at },
    deadline: null,
    addressed: [first, ...others],
  } as unknown as Item<C.HoldUnsaidCode>;
}

/** To whoever placed a hold and the administrators. One who may not see what was held is told that it happened, by whom
 *  and when, and nothing else. */
function toldItem(
  eyes: Eyes,
  code: C.HoldToldCode,
  key: string,
  {
    by,
    at,
    placers,
    hold,
  }: { readonly by: Actor; readonly at: Instant; readonly placers: readonly Actor[]; readonly hold: Hold | null },
): Item<C.HoldToldCode> | null {
  const { state, ctx } = eyes;
  const { administrators } = state.given.custody();
  const told = [...new Set(placers)].filter((member) => state.given.activeMember(member));
  if (![...told, ...administrators].includes(ctx.caller)) return null;
  const addressed = [...told.map(toMember), { to: "administrators" }];
  const seen = hold !== null && seesHold(eyes, hold);
  const values = { by, on: at.slice(0, 10), held: seen ? hold.kind : null };
  const about = seen ? hold.id : key;
  return {
    kind: TOLD_ITEM,
    key,
    subject: { kind: "hold", id: about, title: null },
    instances: [],
    case: seen ? filedUnder(eyes, hold.project) : null,
    summary: { code, values },
    detail: { code, values },
    basis: { rests: [{ kind: "hold", id: about }], derivation: null },
    door: [{ op: D.litigationHolds, on: null }],
    options: [],
    raised: { at },
    deadline: null,
    addressed,
  } as unknown as Item<C.HoldToldCode>;
}
/** Whoever placed a hold that covered what was removed, as the holds stood then: what belongs to no project counts as
 *  covered by any. */
const placersOf = (state: ActionState, project: string | null, at: string): readonly Actor[] =>
  holdsHeld(state)
    .filter((hold) => hold.at <= at && (hold.released === null || hold.released.at >= at))
    .filter((hold) => project === null || hold.project === project)
    .map(({ by }) => by);

/** The dates of a member who left the team, or the project, that came to them as the action's contact or its starter:
 *  one item for each member and project. */
function leftItem(eyes: Eyes, row: Row): Item<C.MemberLeftCode> | null {
  const { state, ctx } = eyes;
  const member = String(row.member) as Actor;
  const project = textOrNull<Id<string>>(row.project);
  const { administrators } = state.given.custody();
  const isTold = project === null ? administrators.includes(ctx.caller) : ownersOf(state, project).includes(ctx.caller);
  const isHere = state.given.activeMember(member) && (project === null || state.given.joined(project, member));
  if (!isTold || isHere) return null;
  const actions = state
    .rows(
      sql`SELECT * FROM ${ACTION} WHERE coalesce(contact, by_actor) = ${member} AND project IS ${project} AND state NOT IN ('resolved', 'abandoned') ORDER BY n`,
    )
    .map(actionRead);
  const dates = actions.flatMap((action) =>
    clocksOf(state, action.id).flatMap((clock) => {
      const due = dueOf(eyes, clock.basis);
      if (clock.settled !== null || !isOpen(standsOf(state, clock, due))) return [];
      const title = new Sight(eyes, action.project).text([clock.act, "says"]).words;
      return [{ clock, title, day: dueDay(state, due) }];
    }),
  );
  const [first] = dates;
  if (first === undefined) return null;
  const values = {
    member,
    dates: dates.length,
    days: dates
      .flatMap(({ day }) => day ?? [])
      .sort()
      .join(", "),
  };
  return {
    kind: LEFT_ITEM,
    key: `left:${member}:${project ?? "team"}`,
    subject: { kind: "member", id: member, title: null },
    instances: dates.map(({ clock, title }) => ({ kind: "clock", id: clock.id, title })),
    case: project === null ? null : { kind: "project", id: project },
    summary: { code: "dates_of_one_who_left", values },
    detail: { code: "dates_of_one_who_left", values },
    basis: { rests: dates.map(({ clock }) => ({ kind: "clock", id: clock.id })), derivation: null },
    door: [doing(D.changeAction, "action", first.clock.action)],
    options: [],
    raised: { at: null, why: "dates_of_one_who_left" },
    deadline: null,
    addressed: project === null ? [{ to: "administrators" }] : [{ to: "owners", project }],
  } as unknown as Item<C.MemberLeftCode>;
}

const LISTS: readonly List[] = [
  {
    // Only what was noted once as passed, and still is.
    rows: (state, _me, from) =>
      state.rows(
        sql`SELECT c.* FROM ${CLOCK} c JOIN ${ACTION} a ON a.action = c.action WHERE c.passed = 1 AND c.settled IS NULL AND a.state NOT IN ('resolved', 'abandoned') AND c.n > ${from} ORDER BY c.n LIMIT ${BATCH}`,
      ),
    item: passedItem as List["item"],
  },
  {
    rows: (state, me, from) =>
      state.rows(
        sql`SELECT c.*, r.on_day, r.n FROM ${REMINDER} r JOIN ${CLOCK} c ON c.clock = r.clock WHERE r.member = ${me} AND r.on_day <= ${dayNow(state)} AND r.n > ${from} ORDER BY r.n LIMIT ${BATCH}`,
      ),
    item: reminderItem as List["item"],
  },
  {
    rows: (state, _me, from) =>
      state.rows(
        sql`SELECT * FROM ${ACTION} WHERE state NOT IN ('resolved', 'abandoned') AND n > ${from} ORDER BY n LIMIT ${BATCH}`,
      ),
    item: movedItem as List["item"],
  },
  {
    // What is said to be pressure stands in two packages, so it is gone through by its place among all of it.
    rows: (state, _me, from) =>
      pressedNow(state)
        .filter(({ n }) => n > from)
        .sort((a, b) => a.n - b.n)
        .map(({ n }) => ({ n })),
    item: (async (eyes: Eyes, row: Row) => {
      const one = pressedNow(eyes.state).find(({ n }) => n === Number(row.n));
      return one === undefined ? null : unsaidItem(eyes, one);
    }) as List["item"],
  },
  {
    rows: (state, _me, from) =>
      holdsHeld(state)
        .filter(({ n, released }) => released !== null && n > from)
        .map(({ n }) => ({ n })),
    item: ((eyes: Eyes, row: Row) => {
      const hold = holdsHeld(eyes.state).find(({ n }) => n === Number(row.n));
      if (hold === undefined || hold.released === null) return null;
      const { by, at } = hold.released;
      return toldItem(eyes, "hold_released", `released:${hold.id}`, { by, at, placers: [hold.by], hold });
    }) as List["item"],
  },
  {
    rows: (state, _me, from) => state.rows(sql`SELECT * FROM ${REMOVED} WHERE n > ${from} ORDER BY n LIMIT ${BATCH}`),
    item: ((eyes: Eyes, row: Row) => {
      const [by, at] = [String(row.by_actor) as Actor, String(row.at) as Instant];
      const placers = placersOf(eyes.state, textOrNull(row.project), at);
      return toldItem(eyes, "removed_under_hold", `removed:${row.n}`, { by, at, placers, hold: null });
    }) as List["item"],
  },
  {
    rows: (state, _me, from) =>
      state.rows(
        sql`SELECT min(n) AS n, coalesce(contact, by_actor) AS member, project FROM ${ACTION} WHERE state NOT IN ('resolved', 'abandoned') GROUP BY coalesce(contact, by_actor), project HAVING min(n) > ${from} ORDER BY min(n) LIMIT ${BATCH}`,
      ),
    item: leftItem as List["item"],
  },
];

const listOf = (index: string, me: string) => ["items", index, me];
/** Where a page goes on from: the list, and the order in it; `null` for a text that is no position. */
function placeOf(
  state: ActionState,
  me: string,
  after: string | null,
): { readonly list: number; readonly from: number } | null {
  if (after === null) return { list: 0, from: 0 };
  const [index = "", position = ""] = after.split(".", 2);
  const from = orderAfter(state, listOf(index, me), position);
  return from.ok ? { list: Number(index), from: from.value?.[1] ?? 0 } : null;
}

export const producer = (state: ActionState): ItemProducerSpec => ({
  name: "action",
  raises: ACTION_ITEMS as unknown as ItemProducerSpec["raises"],
  read: async (ctx: CallContext, after, limit) => {
    const place = placeOf(state, ctx.caller, after);
    if (place === null) return refuse("position_malformed" as ForeignCode);
    // Every item here is somebody's own, or an act a member takes in their session.
    if (!isSession(ctx)) return accept({ items: [], next: null });
    const eyes = new Eyes(state, ctx);
    const items: Item[] = [];
    let { from } = place;
    for (const [index, list] of LISTS.entries()) {
      if (index < place.list) continue;
      for (let rows = list.rows(state, ctx.caller, from); rows.length > 0; rows = list.rows(state, ctx.caller, from))
        for (const row of rows) {
          from = Number(row.n);
          const item = await list.item(eyes, row);
          if (item === null) continue;
          items.push(item as Item);
          if (items.length === limit)
            return accept({
              items,
              next: `${index}.${positionAt(state, listOf(String(index), ctx.caller), [0, from])}`,
            });
        }
      from = 0;
    }
    return accept({ items, next: null });
  },
});
