// What members are told: that a date passed, that a reminder they asked for has come, that somebody who left was to be told
// of dates, and that a law an action goes under has ended. Each item is worked out at each reading, under the caller's own sight.
import {
  type Addressed,
  type AnyOp,
  declareItemKind,
  type Item,
  type ItemAct,
  type ItemKind,
  type ItemProducerSpec,
  type ItemRef,
} from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import {
  type ActionHeld,
  type ActionId,
  askFromAction,
  changeAction,
  changeWithReason,
  moveAction,
  recordNoResponse,
  toldOfAction,
} from "@civicsmith/slice-action";
import { normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { byKey } from "./basis.ts";
import { goesOn, inOrder } from "./dates.ts";
import { type Days, overAt } from "./days.ts";
import { PACKAGE_NAME, recordReceived, remindMe, settleClock, stateClock } from "./declare.ts";
import { Eyes } from "./eyes.ts";
import { clockById, clocksOpen, type HeldClock, SLOTS } from "./held.ts";
import { everyAction } from "./page.ts";
import { raisedBy } from "./passed.ts";
import { reminderOf } from "./reminders.ts";
import { repliedTo } from "./replied.ts";
import { readingOf, seenOf } from "./shown.ts";
import { daysDue, dueOf } from "./stands.ts";
import { isSession, placeAfter, positionAt, type State } from "./state.ts";
import { REMINDER } from "./tables.ts";
import { teller } from "./teller.ts";
import { accept, must, refuse } from "./values.ts";
import { howWorkedOut } from "./worked-out.ts";

const base = { owner: PACKAGE_NAME, machineWork: false } as const;
// The ids are never given to another kind: what members did with items is kept under them.
const PASSED: ItemKind<C.DatePassedCode | C.DateWorkedOutCode> = must(
  declareItemKind<C.DatePassedCode | C.DateWorkedOutCode>({
    ...{ ...base, name: "action_date_passed", id: "action-date-1", aboutBody: true },
    says: [
      ...(["no_reply_by", "reply_recorded", "reply_recorded_undated", "ours_not_done", "date_passed"] as const),
      ...(["counted_by_law", "counted_by_law_confirmed", "counted_by_law_unconfirmed"] as const),
      ...(["before_event", "before_event_confirmed", "before_event_unconfirmed"] as const),
      ...(["stated_by_law", "stated_by_report", "stated_by_contract", "own_commitment"] as const),
      ...(["own_window", "stated_by_them"] as const),
    ],
    class: "noticed",
    setAside: false,
  }),
  "the kind of item for a date that passed",
);
const REMINDED: ItemKind<C.ActionReminderCode> = must(
  declareItemKind<C.ActionReminderCode>({
    ...{ ...base, name: "action_date_reminder", id: "action-date-2", aboutBody: false },
    says: ["reminder"],
    class: "to_do",
    resolves: [remindMe],
  }),
  "the kind of item for a reminder",
);
const LEFT: ItemKind<C.MemberLeftCode> = must(
  declareItemKind<C.MemberLeftCode>({
    ...{ ...base, name: "action_dates_left", id: "action-date-3", aboutBody: false },
    says: ["dates_of_one_who_left"],
    class: "status",
  }),
  "the kind of item for the dates of one who left",
);
const ENDED: ItemKind<C.SourceEndedCode> = must(
  declareItemKind<C.SourceEndedCode>({
    ...{ ...base, name: "action_source_ended", id: "action-date-4", aboutBody: false },
    says: [
      "source_ended",
      "source_ended_by",
      "source_ended_no_date",
      "source_ended_by_no_date",
      "portion_ended",
      "portion_ended_by",
    ],
    class: "status",
  }),
  "the kind of item for a law that ended",
);
export const ACTION_DATES_ITEMS: typeof C.ACTION_DATES_ITEMS = Object.freeze([PASSED, REMINDED, LEFT, ENDED] as const);

const to = (op: AnyOp, on: ItemRef): ItemAct<AnyOp> => ({ op, on });
const clockRef = (clock: C.ClockId): ItemRef => ({ kind: "action_date", id: clock });
/** A date by what it says is due, which an item names beside its action: its sentence holds nobody's words. */
const named = (eyes: Eyes, date: HeldClock) => ({
  ...clockRef(date.clock),
  title: eyes.written(date, { act: date.act, slot: SLOTS.says }).written.words,
});
const inCase = (project: ActionHeld["project"]) =>
  project === null ? null : ({ kind: "project", id: project } as const);
const allOf = (told: readonly Actor[]): Addressed | null => {
  const [first, ...others] = told.map((member) => ({ to: "member", member }) as const);
  return first === undefined ? null : [first, ...others];
};

/** Whoever is told of an action, else its project's owners. */
function addressedOn(state: State, { action, project }: ActionHeld): Addressed {
  const told = toldOfAction(state.given.actions, action);
  if (told === "all_who_see") return told;
  return allOf(told) ?? (project === null ? "all_who_see" : [{ to: "owners", project }]);
}

/** One producer's page: its candidates by an order of their own, each worked out as an item or left out. */
async function paged<T extends { readonly by: string }>(
  state: State,
  list: string,
  { after, limit }: { readonly after: string | null; readonly limit: number },
  candidates: readonly T[],
  itemOf: (one: T) => Promise<Item | null>,
) {
  const from = placeAfter(state, list, after);
  if (!from.ok) return refuse(from.code as string as ForeignCode);
  const items: Item[] = [];
  const rest = candidates
    .filter(({ by }) => from.value === null || by > from.value)
    .sort((a, b) => (a.by < b.by ? -1 : 1));
  for (const one of rest) {
    const item = await itemOf(one);
    if (item === null) continue;
    items.push(item);
    if (items.length === limit) return accept({ items, next: positionAt(state, list, one.by) });
  }
  return accept({ items, next: null });
}

/** What a date that passed is told as, by whose it is. */
// canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
const PASSED_AS: Readonly<Record<C.OwedBy, C.DatePassedCode>> = {
  them: "no_reply_by",
  us: "ours_not_done",
  undetermined: "date_passed",
};
/** What the item of a date that passed says: of one owed to the team, that no reply is recorded only where none is. */
function passedAs(owedBy: C.OwedBy, day: string, replied: C.ClockShown["replied"]) {
  if (owedBy !== "them" || replied === null) return { code: PASSED_AS[owedBy], values: { day } } as const;
  return replied.on === null
    ? ({ code: "reply_recorded_undated", values: { day } } as const)
    : ({ code: "reply_recorded", values: { day, came: replied.on } } as const);
}
const isOver = (state: State, days: Days | null): days is Days => days !== null && overAt(days) <= state.instant();
/** One for each open date that the call reads as passed, where no adopted duty tells it to them (`teller`). It waits for no
 *  line of the consumer's, which goes by the day that the whole record reads, so that its coming tells nobody of that. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:xenz0n — One date gives one reminder
const passedDates = (state: State): ItemProducerSpec => ({
  name: "action_dates",
  raises: [PASSED],
  async read(ctx, after, limit) {
    const eyes = new Eyes(state, ctx);
    const open = clocksOpen(state).map((date) => ({ by: String(date.clock), date }));
    return paged(state, "passed", { after, limit }, open, async ({ date }) => {
      // A day that the date states itself is read of nothing, so of one still to come nothing else is asked.
      const isStated = date.event === null && !byKey(date.basis);
      if (isStated && !isOver(state, daysDue(dueOf(state, ctx, date.basis)))) return null;
      const action = eyes.sight(date.action) !== "sees" ? null : eyes.action(date.action);
      if (action === null || !goesOn(eyes, date.action)) return null;
      // How it stands is dear to ask, so the days go first.
      const seen = seenOf(eyes, date);
      const days = daysDue(seen.due);
      if (!isOver(state, days)) return null;
      const { due, stands } = readingOf(eyes, date, true, seen);
      if (stands !== "overdue" || teller(eyes, date) !== null) return null;
      // One moved later has passed again, and is another; one moved earlier has been told already.
      const raised = raisedBy(eyes, date, days);
      const on: ItemRef = { kind: "action", id: date.action };
      const replied = repliedTo(eyes, date, stands);
      const says = passedAs(date.owedBy, days.last, replied);
      return {
        kind: PASSED,
        key: `${date.clock} ${raised.day}`,
        subject: { ...on, title: action.name.words },
        instances: [named(eyes, date)],
        case: inCase(action.project),
        summary: says,
        detail: says,
        basis: {
          rests: [
            clockRef(date.clock),
            ...(date.document === null || eyes.hides(date, date.document)
              ? []
              : [{ kind: "document", id: date.document }]),
          ],
          derivation: { shown: true, how: howWorkedOut(date.basis, due) },
        },
        door: null,
        // Of one with a reply recorded, it is asked whether that brought what was due, and no silence is offered.
        options:
          replied === null
            ? [
                ...[to(recordReceived, on), to(settleClock, clockRef(date.clock))],
                ...[to(recordNoResponse, on), to(askFromAction, on)],
              ]
            : [to(settleClock, clockRef(date.clock)), to(recordReceived, on), to(askFromAction, on)],
        raised: { at: raised.at },
        deadline: null,
        addressed: addressedOn(state, action),
      };
    });
  },
});

/** One for each reminder that has come, to its member alone. */
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
const reminders = (state: State): ItemProducerSpec => ({
  name: "action_date_reminders",
  raises: [REMINDED],
  async read(ctx, after, limit) {
    if (!isSession(ctx)) return accept({ items: [], next: null });
    const eyes = new Eyes(state, ctx);
    const mine = state
      .rows(sql`SELECT clock FROM ${REMINDER} WHERE member = ${ctx.caller} AND on_day <= ${state.today()}`)
      .map((row) => ({ by: String(row.clock) }));
    return paged(state, "reminders", { after, limit }, mine, async ({ by }) => {
      const date = clockById(state, by);
      const action = date === null ? null : eyes.action(date.action);
      if (date === null || action === null) return null;
      const { stands } = readingOf(eyes, date);
      const { stands: asked, on } = reminderOf(state, by, ctx.caller, date.settled !== null || stands === "taken_back");
      if (asked !== "come" || on === null) return null;
      const says = { code: "reminder", values: {} } as const;
      return {
        kind: REMINDED,
        // Asked for again on a later day, it is another.
        key: `${date.clock} ${on}`,
        subject: { kind: "action", id: date.action, title: action.name.words },
        instances: [named(eyes, date)],
        case: inCase(action.project),
        summary: says,
        detail: says,
        basis: { rests: [clockRef(date.clock)], derivation: null },
        door: [to(remindMe, clockRef(date.clock))],
        options: [to(settleClock, clockRef(date.clock))],
        raised: { at: null, why: "reminder" },
        deadline: null,
        addressed: [{ to: "member", member: ctx.caller }],
      };
    });
  },
});

type Gone = {
  readonly by: string;
  readonly member: Actor;
  readonly project: ActionHeld["project"];
  readonly actions: ActionId[];
};
/** Whoever was the contact of an action under way, else its starter, and takes part no more: in its project, or, of an
 *  action of none, in the team; with those actions. */
function gone(state: State, eyes: Eyes, ctx: CallContext): readonly Gone[] {
  const found = new Map<string, Gone>();
  const { activeMember, joined } = state.given;
  for (const { action } of everyAction(state, ctx, null)) {
    const held = eyes.sight(action) === "sees" && goesOn(eyes, action) ? eyes.action(action) : null;
    if (held === null) continue;
    const { project } = held;
    const member = held.contact ?? held.by;
    if (activeMember(member) && (project === null || joined(project, member))) continue;
    const by = `${project ?? "team"} ${member}`;
    const one = found.get(by) ?? { by, member, project, actions: [] };
    one.actions.push(action);
    found.set(by, one);
  }
  return [...found.values()];
}
// canon:fvhdxe — When a member leaves a team or a project, the owners are told once which dated items routed to-dos to them
const leftBehind = (state: State): ItemProducerSpec => ({
  name: "action_dates_left",
  raises: [LEFT],
  async read(ctx, after, limit) {
    const eyes = new Eyes(state, ctx);
    return paged(state, "left", { after, limit }, gone(state, eyes, ctx), async ({ by, member, project, actions }) => {
      const dates = inOrder(eyes, actions).filter(({ reading }) =>
        ["pending", "possibly_overdue"].includes(reading.stands),
      );
      const [first] = dates;
      if (first === undefined) return null;
      const says = { code: "dates_of_one_who_left", values: { member, dates: dates.length } } as const;
      const instances = dates.map(({ date }) => named(eyes, date));
      const on: ItemRef = { kind: "action", id: first.date.action };
      return {
        kind: LEFT,
        key: by,
        subject: { kind: "member", id: member, title: member },
        instances,
        case: inCase(project),
        summary: says,
        detail: says,
        basis: { rests: instances.map(({ kind, id }) => ({ kind, id })), derivation: null },
        door: null,
        // Another contact is told of what comes due from then on.
        options: [to(changeAction, on)],
        raised: { at: null, why: "dates_of_one_who_left" },
        deadline: null,
        addressed: project === null ? [{ to: "administrators" }] : [{ to: "owners", project }],
      };
    });
  },
});

type Over = {
  readonly by: string;
  readonly held: ActionHeld;
  readonly ended: C.DateSourceEnded;
  readonly dates: readonly HeldClock[];
};
/** The norms of the laws an action goes under that have ended, and the portions that alone did, each with its dates
 *  that went by that. Its dates are read only where a law, or a duty that may be one of them, has ended: none is gone else. */
function endedUnder(eyes: Eyes, held: ActionHeld): readonly Over[] {
  const { state } = eyes;
  const found = new Map<string, { readonly ended: C.DateSourceEnded; readonly dates: HeldClock[] }>();
  const keyOf = ({ norm, portion }: C.DateSourceEnded) => (portion === undefined ? norm : `${norm} ${portion}`);
  for (const { norm } of held.laws) {
    const ended = norm === null ? null : eyes.ended(norm, state.today());
    if (ended !== null) found.set(keyOf(ended), { ended, dates: [] });
  }
  if (found.size === 0 && eyes.dutiesEnded().length === 0) return [];
  for (const { date, reading } of inOrder(eyes, [held.action])) {
    const { stands, ended } = reading;
    if (stands !== "source_ended" || ended === null) continue;
    const one = found.get(keyOf(ended)) ?? { ended, dates: [] };
    one.dates.push(date);
    found.set(keyOf(ended), one);
  }
  return [...found.values()].map((one) => ({ ...one, by: `${held.action} ${keyOf(one.ended)}`, held }));
}
/** One for each action that goes on and each law of it that ended (the contract's rule: what is told of a law that
 *  ended). Nothing keeps that it was told: its key does, by which a member's acknowledging is kept. */
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
const lawsEnded = (state: State): ItemProducerSpec => ({
  name: "action_sources_ended",
  raises: [ENDED],
  async read(ctx, after, limit) {
    const eyes = new Eyes(state, ctx);
    const over = everyAction(state, ctx, null).flatMap(({ action }) => {
      const held = eyes.sight(action) === "sees" && goesOn(eyes, action) ? eyes.action(action) : null;
      return held === null ? [] : endedUnder(eyes, held);
    });
    return paged(state, "ended", { after, limit }, over, async ({ held, ended, dates }) => {
      const { norm, portion, lastDay, exact } = ended;
      const law = normOf(state.given.norms, ctx, norm);
      if (!law.ok) return null;
      const on: ItemRef = { kind: "action", id: held.action };
      const by = exact ? "" : "_by";
      // A portion is known to have ended only by a date that went by it.
      const code =
        portion === undefined
          ? (`source_ended${by}${dates.length === 0 ? "_no_date" : ""}` as const)
          : (`portion_ended${by}` as const);
      const values = {
        ...{ source: law.value.citation, ...(portion === undefined ? {} : { portion }), day: lastDay },
        ...(dates.length === 0 ? {} : { dates: dates.length }),
      };
      const says = { code, values } as const;
      return {
        kind: ENDED,
        // Found to have ended on another day, it is another item, since what was told wasn't so.
        key: `${held.action} ${norm} ${lastDay}${portion === undefined ? "" : ` ${portion}`}`,
        subject: { ...on, title: held.name.words },
        instances: dates.map((date) => named(eyes, date)),
        case: inCase(held.project),
        summary: says,
        detail: says,
        basis: { rests: [{ kind: "norm", id: norm }], derivation: null },
        door: null,
        // Going on, changing or stopping is the member's act.
        options: [to(changeWithReason, on), to(stateClock, on), to(moveAction, on)],
        raised: { at: null, why: code },
        deadline: null,
        addressed: addressedOn(state, held),
      };
    });
  },
});

export const producers = (state: State): readonly ItemProducerSpec[] => [
  passedDates(state),
  reminders(state),
  leftBehind(state),
  lawsEnded(state),
];
