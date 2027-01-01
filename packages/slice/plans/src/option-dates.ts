// A date an option hangs on: when it is due now, whether it is one on the clock of the option's action, how it is read,
// and the reminders members ask for of it. A day is worked out at each reading and kept nowhere.
import { due, parseEdtf, setBy } from "@civicsmith/found-civil-time";
import { compareInstants, type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { bundleHeld } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type ClockHeld, courseOf, isDateUnfound, takeReminder } from "@civicsmith/slice-action-dates";
import { thingsSeen } from "@civicsmith/slice-project-stances";
import { type DueAsk, type DueDate, dueDate } from "@civicsmith/substrate-calendar";
import type { AsJson } from "@civicsmith/substrate-entities";
import { eventKnownAs } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { ArgsOf } from "./declare.ts";
import { type DateHeld, type Named, type OptionHeld, type PlanRows, rowsOf, type StatesHeld } from "./rows.ts";
import { type Door, doorOf, type Eyes, inSession, Withheld, wholeDoor } from "./sight.ts";
import { judgeAhead, runIn, type State } from "./state.ts";
import { ACT, DAY_READ, OPTION, OPTION_VERSION, REMINDER } from "./tables.ts";
import { accept, dispositionTold, isObject, naming, refuse, telling } from "./values.ts";
import { writtenAt } from "./words.ts";

// ---- what a basis names ----

/** The text at a path of a basis, `null` where there is none. It takes a basis from a proposal as well, which nobody has
 *  judged for the call. */
function idAt(basis: unknown, ...path: readonly string[]): string | null {
  const at = path.reduce<unknown>((value, key) => (isObject(value) ? value[key] : undefined), basis);
  return typeof at === "string" ? at : null;
}
/** The event a basis counts from or comes before. */
export const eventOf = (basis: unknown): string | null => idAt(basis, "precedes") ?? idAt(basis, "anchor", "event");
/** Whether a date goes by a day that the passage cited for it, the date's own or an event's, was found not to give, or whose
 *  own passage is gone. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const isByUnfound = ({ eyes: { state, ctx } }: Pick<Door, "eyes">, { basis, dayMissing }: DateHeld): boolean =>
  isDateUnfound(state.given.dates, ctx, basis, dayMissing === true);
/** The document whose passage states the day, `null` for a basis that cites none. */
export const citedBy = (basis: unknown): string | null => idAt(basis, "cites", "document");
/** Everything a basis names that a call may not see. */
export function namedBy(basis: unknown): readonly Named[] {
  const named = (kind: Named["kind"], id: string | null): readonly Named[] => (id === null ? [] : [{ kind, id }]);
  return [
    ...named("event", eventOf(basis)),
    ...named("document", citedBy(basis)),
    ...named("entity", idAt(basis, "office")),
    ...named("reply", idAt(basis, "said")),
  ];
}

// ---- when it is due ----

/** The words of a dependency's basis, `null` where the call isn't given them or it has none. */
const whyOf = (rows: PlanRows, eyes: Eyes, { why }: DateHeld): string | null =>
  why === null ? null : writtenAt(rows, eyes, why).words;

/** Whether a document is kept from the call, which isn't so of one that is gone and that the call could see. */
const isHidden = (rows: PlanRows, eyes: Eyes, id: string): boolean =>
  !eyes.sees({ kind: "document", id }, rows) &&
  (eyes.tellsOfSource(id) || thingsSeen(eyes.state.given.stances, eyes.ctx, [id as Id<string>])[0] !== "gone");

/** When a date was last given the basis that it has: a version written since that left the basis as it was tells
 *  nothing of who knew the event it names, as whoever wrote it may not see that basis. */
export function statedAt(rows: PlanRows, { date, basis, stated }: DateHeld): Instant {
  if (stated !== undefined) return rows.act(stated).at;
  const isSo = (one: DateHeld) => one.date === date && JSON.stringify(one.basis) === JSON.stringify(basis);
  for (const [act, { dates }] of rows.stated) if (dates.some(isSo)) return rows.act(act).at;
  throw new TypeError("plans: a date is held that no act stated");
}
/** Whether the call sees something that a date's basis names: an event, by the id it had as that was stated. */
const isNamedSeen = (rows: PlanRows, eyes: Eyes, date: DateHeld, named: Named): boolean =>
  named.kind === "event" ? eyes.sawThen(named, rows, statedAt(rows, date)) : eyes.sees(named, rows);

/** The date a basis gives now, by what the call may see; `null` where the event it goes by is withheld, or the
 *  passage it cites is and was found not to give the day, or is gone, which would else tell what that says or
 *  that it went. Whoever could see a passage that is gone keeps the day. One that can't be counted any more, its rule or its
 *  office having gone, is undetermined. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:qd7rb1 — Computed dates are derived, never stored, and no deadline is invented
function counted(rows: PlanRows, eyes: Eyes, date: DateHeld): DueDate | null {
  const { basis } = date;
  // A day the other side stated is its own, which no law sets, as `slice/action-dates` tells one.
  if (basis.basis === "other_side") return due({ basis: "commitment", date: basis.date, citation: null });
  const ask: DueAsk = basis.basis === "dependency" ? { ...basis, why: whyOf(rows, eyes, date) ?? "" } : basis;
  const event = eventOf(basis);
  if (event !== null && !isNamedSeen(rows, eyes, date, { kind: "event", id: event })) return null;
  const document = citedBy(basis);
  if (document !== null && isHidden(rows, eyes, document) && isByUnfound({ eyes }, date)) return null;
  const answer = dueDate(eyes.state.given.calendar, eyes.ctx, ask);
  if (answer.ok) return answer.value;
  const gone = answer.code === "event_unknown" || answer.code === "when_stale";
  const why = gone
    ? ({ code: "event_unresolved", fills: event === null ? {} : { event } } as const)
    : ({ code: "computation_absent", fills: "rule" in basis ? { computation: basis.rule } : {} } as const);
  return { undetermined: true, code: "fact_absent", why, ...setBy(ask) };
}

const CERTAIN: ReadonlySet<string> = new Set(["day", "minute", "second"]);
/** The one day a date falls on, or `null` where it is uncertain or can't be told. */
export function certainDay(date: AsJson<DueDate> | DueDate | null): string | null {
  if (date === null || !("due" in date) || "candidates" in date.due) return null;
  const { value, precision } = date.due;
  return CERTAIN.has(precision) ? value.slice(0, 10) : null;
}

/** The first and the last day a due date may be, each `null` where it is open; `null` where no day can be told. A time
 *  held in universal time falls on the team's day, and one held in a place's zone on that place's. */
// canon:jfns9s — Something is overdue on the local day, never on the day in universal time
export function daysOfDue(
  today: (at: Instant) => string | null,
  date: AsJson<DueDate> | DueDate | null,
): { readonly first: string | null; readonly last: string | null } | null {
  if (date === null || !("due" in date)) return null;
  const each = ("candidates" in date.due ? date.due.candidates : [date.due]).map(({ value, precision, zone }) => {
    if (CERTAIN.has(precision)) {
      const isUniversal = zone === "UTC" && precision !== "day";
      const day = isUniversal ? today(instantAt(Date.parse(`${value}Z`), "second")) : value.slice(0, 10);
      return { first: day, last: day };
    }
    const band = parseEdtf(value);
    return "refused" in band ? { first: null, last: null } : { first: band.earliest, last: band.latest };
  });
  const firsts = each.map(({ first }) => first);
  const lasts = each.map(({ last }) => last);
  return {
    first: firsts.includes(null) ? null : (firsts.toSorted()[0] ?? null),
    last: lasts.includes(null) ? null : (lasts.toSorted().at(-1) ?? null),
  };
}

/** How an entry of a clock with a day stands while it is neither settled nor taken back: "undetermined" where that day
 *  wasn't found in the words cited for it. */
const NOT_SETTLED: ReadonlySet<string> = new Set<ClockHeld["stands"]>([
  ...(["pending", "possibly_overdue", "overdue", "undetermined"] as const),
]);
/** Whether an entry is owed no more since its law ended; one met, waived or taken back is not, though its law ended too. */
const isEnded = ({ stands }: ClockHeld): boolean => stands === "source_ended";
/** The entry of the option's action that is the same date: due the same certain day and not settled, the first stated
 *  where several are, else one of that day that is owed no more since its law ended; `null` where there is none that the
 *  call sees. */
// canon:xenz0n — One date gives one reminder
function onClock({ rows, eyes }: Door, option: OptionHeld, date: DueDate | null): ClockHeld | null {
  const action = rows.actionOf(option);
  const day = certainDay(date);
  if (action === null || day === null || eyes.action(action) === null) return null;
  const course = eyes.once(`course ${action}`, () => courseOf(eyes.state.given.dates, eyes.ctx, action));
  if (!course.ok) return null;
  const same = course.value.dates
    .filter((entry) => certainDay(entry.due) === day)
    .toSorted((one, other) => compareInstants(one.at, other.at));
  return same.find(({ stands }) => NOT_SETTLED.has(stands)) ?? same.find(isEnded) ?? null;
}

/** A date as it is now for a door: when it is due, `null` where that turns on something withheld, and the entry of its
 *  action's clock that is the same date, or `null`; or else in `over` one by which it is owed no more, its law having
 *  ended. */
export type DateNow = {
  readonly due: DueDate | null;
  readonly clock: ClockHeld | null;
  readonly over: ClockHeld | null;
};
export function dateNow(door: Door, option: OptionHeld, date: DateHeld): DateNow {
  const now = counted(door.rows, door.eyes, date);
  const entry = onClock(door, option, now);
  const isOver = entry !== null && isEnded(entry);
  return { due: now, clock: isOver ? null : entry, over: isOver ? entry : null };
}

// ---- how it is read ----

/** The date without the passage it was taken from, for a call that may not see that. */
const uncited = (date: DueDate): DueDate =>
  "trace" in date && "citation" in date.trace
    ? ({ ...date, trace: { ...date.trace, citation: null } } as DueDate)
    : date;

/** A basis with the event that it names by the id that the call knows it by, since another would tell that one was joined
 *  to it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function asKnown({ state, ctx }: Eyes, basis: DateHeld["basis"]): DateHeld["basis"] {
  const event = eventOf(basis);
  if (event === null) return basis;
  const known = eventKnownAs(state.given.time, ctx, event as Id<string>);
  return ("precedes" in basis ? { ...basis, precedes: known } : { ...basis, anchor: { event: known } }) as typeof basis;
}

/** The basis of a date as a call may see it, `null` where it names something withheld or its words are gone. */
export function basisShown({ rows, eyes }: Door, date: DateHeld, withheld: Withheld) {
  const { basis, why: at } = date;
  const whole = namedBy(basis).every((named) => isNamedSeen(rows, eyes, date, named));
  const why = at === null ? null : writtenAt(rows, eyes, at);
  // A reason expunged is gone for everybody, and withheld from nobody.
  if (!whole || why?.gone === "source") withheld.note();
  const its =
    basis.basis !== "dependency" ? basis : why === null || why.words === null ? null : { ...basis, why: why.words };
  return { whole, basis: (whole && its !== null ? asKnown(eyes, its) : null) as C.OptionDate["basis"] };
}

/** A date as a call reads it. Its reminder is the caller's own, there or here, and none is told to a call that a
 *  published case alone let in. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
export function dateShown(door: Door, option: OptionHeld, date: DateHeld, withheld: Withheld): C.OptionDate {
  const { rows, eyes } = door;
  const { due: now, clock, over } = dateNow(door, option, date);
  const { whole, basis } = basisShown(door, date, withheld);
  const reminder = clock?.reminder ?? reminderOf(rows, option.option, date.date, eyes.ctx.caller);
  return {
    date: date.date,
    says: writtenAt(rows, eyes, date.says),
    basis,
    due: (now === null || whole ? now : uncited(now)) as C.OptionDate["due"],
    ...(now !== null && "due" in now && isByUnfound(door, date) && { isDueUnfound: true }),
    sourceEnded: over === null || !eyes.tellsOfSource(over.clock) ? (over?.ended ?? null) : withheld.of(null),
    onClock: clock === null || !eyes.tellsOfSource(clock.clock) ? (clock?.clock ?? null) : withheld.of(null),
    reminder: door.reads === "sees" && over === null ? reminder : null,
  };
}

/** Keeps of each date of a plan's options whether the passage it cites was found not to give its day, as the whole record
 *  has it, where something else is kept, so that it holds once that can't be told. Of a paper that the record holds no more
 *  nobody can look, and nothing is kept. A read keeps nothing, whoever's it is. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function noteDays(tx: Transaction, state: State, plan: string): void {
  const door = wholeDoor(state, plan);
  for (const { option, version, states } of door?.rows.options ?? [])
    for (const date of states.dates) {
      const document = citedBy(date.basis);
      if (door === null || document === null || !bundleHeld(state.given.record, document as Id<string>)) continue;
      const missing = isByUnfound(door, date);
      if (missing === (date.dayMissing === true)) continue;
      runIn(
        tx,
        sql`INSERT INTO ${DAY_READ} (option, version, date, plan, missing) VALUES (${option}, ${version}, ${date.date}, ${plan}, ${missing ? 1 : 0}) ON CONFLICT (option, version, date) DO UPDATE SET missing = excluded.missing`,
      );
    }
}

/** The days that the option which an action was started from keeps as not given by the passages cited for them. A closed
 *  plan's too, though no round goes to it, as what was found last. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function daysMissing(state: State, action: string): readonly DateHeld["basis"][] {
  const started = state.rows(
    sql`SELECT o.plan, o.option FROM ${OPTION} o JOIN ${ACT} a ON a.act = o.started WHERE a.on_id = ${action}`,
  );
  return started.flatMap(({ plan, option }) =>
    (rowsOf(state, String(plan))?.option(String(option))?.states.dates ?? [])
      .filter(({ dayMissing }) => dayMissing === true)
      .map(({ basis }) => basis),
  );
}

// ---- reminders ----

/** Since when a member has been in a plan's project, `null` for one who isn't, and for a plan of none. */
const joinedSince = ({ state, project }: PlanRows, member: Actor): Instant | null =>
  project === null ? null : state.given.joinedSince(project, member);
/** Whether a reminder still stands for its member, in a call of theirs: one asked for by who was in the project ended as
 *  they left it, though they are back since. */
export const reminderStands = (rows: PlanRows, row: Row): boolean =>
  row.joined_since === null || row.joined_since === joinedSince(rows, row.member as Actor);
/** The day a member asked here to be reminded of a date, or `null`. */
function reminderOf(rows: PlanRows, option: string, date: string, member: Actor): string | null {
  const [row] = rows.state.rows(
    sql`SELECT member, on_day, joined_since FROM ${REMINDER} WHERE option = ${option} AND date = ${date} AND member = ${member}`,
  );
  return row === undefined || !reminderStands(rows, row) ? null : String(row.on_day);
}
/** Takes off a member's reminder of a date, answered or not. */
export const dropReminder = (tx: Transaction, option: string, date: string, member: Actor): void =>
  void runIn(tx, sql`DELETE FROM ${REMINDER} WHERE option = ${option} AND date = ${date} AND member = ${member}`);

/** Moves the reminders kept here of a plan's options to the clock of the action each started, where the date stands there
 *  too: each is taken there and dropped here in one commit. One that isn't taken stays, but for one that ended as its
 *  member left the project, who is back. */
// canon:xenz0n — One date gives one reminder
export function moveReminders(tx: Transaction, state: State, plan: string): void {
  const door = wholeDoor(state, plan);
  if (door === null) return;
  for (const row of state.rows(
    sql`SELECT option, date, member, on_day, joined_since FROM ${REMINDER} WHERE plan = ${plan}`,
  )) {
    const member = row.member as Actor;
    // Of one who isn't there nobody can tell yet whether they left the project, or the team alone.
    if (joinedSince(door.rows, member) !== null && !reminderStands(door.rows, row)) {
      dropReminder(tx, String(row.option), String(row.date), member);
      continue;
    }
    const option = door.rows.option(String(row.option));
    const date = option?.states.dates.find((one) => one.date === row.date);
    if (option === null || date === undefined) continue;
    const { due: now, clock } = dateNow(door, option, date);
    const day = certainDay(now);
    if (clock === null || day === null) continue;
    const asked = { action: clock.action, due: day, member, on: String(row.on_day) };
    if (takeReminder(state.given.dates, tx, asked) !== null) dropReminder(tx, option.option, date.date, member);
  }
}

/** A date of an option by its key, as the option is written now; or, where it has it no longer, by its last words. */
export function dateOf(
  rows: PlanRows,
  option: OptionHeld,
  key: string,
): { readonly date: DateHeld; readonly has: boolean } | null {
  const its = option.states.dates.find(({ date }) => date === key);
  if (its !== undefined) return { date: its, has: true };
  for (const row of rows.state.rows(
    sql`SELECT states FROM ${OPTION_VERSION} WHERE option = ${option.option} ORDER BY version DESC`,
  )) {
    const last = (JSON.parse(String(row.states)) as StatesHeld).dates.find(({ date }) => date === key);
    if (last !== undefined) return { date: last, has: false };
  }
  return null;
}
type RemindRefused = C.ReminderRefused | C.DateOnClock | "day_malformed";
/** Keeps the day a member asks to be reminded of a date, in place of any they had, or refuses. It is judged and written
 *  at once, in the caller's transaction, so that no reminder is kept beside one that has moved to the clock. `as` is
 *  what the team does with the option once the act is done. */
// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
export function remindOf(
  tx: Transaction,
  door: Door,
  asked: { readonly option: OptionHeld; readonly date: string; readonly on: string; readonly as: C.Disposition },
): Outcome<true, RemindRefused, OffendingItems> {
  const { rows, eyes } = door;
  const { option, date, on, as } = asked;
  const refused = (facts: Readonly<Record<string, string>>) =>
    refuse("reminder_refused", { ...naming(option.option), ...telling({ date, ...facts }) });
  if (rows.is === "closed") return refused({ state: rows.is });
  if (as !== "chosen") return refused({ state: dispositionTold(as) });
  const held = dateOf(rows, option, date);
  if (held?.has !== true) return refused({});
  const { clock, over } = dateNow(door, option, held.date);
  if (over !== null) return refused({ state: "source_ended" });
  if (clock !== null) return refuse("date_on_clock", { ...naming(clock.action), ...telling({ clock: clock.clock }) });
  const ahead = judgeAhead(eyes.state, on, "on");
  if (!ahead.ok) return ahead;
  runIn(
    tx,
    sql`INSERT INTO ${REMINDER} (option, date, member, plan, on_day, joined_since) VALUES (${option.option}, ${date}, ${eyes.ctx.caller}, ${rows.plan}, ${on}, ${joinedSince(rows, eyes.ctx.caller)}) ON CONFLICT (option, date, member) DO UPDATE SET on_day = excluded.on_day, joined_since = excluded.joined_since`,
  );
  return accept(true);
}

/** Where a member asks for a reminder, or for none: their own act on their own request, which asks no capability and
 *  tells the plan nothing. */
// canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
export async function remindRun(
  state: State,
  ctx: CallContext,
  { plan, option: id, date, on }: ArgsOf<typeof C.remindMeOfOption>,
): Promise<
  Outcome<
    { readonly date: C.OptionDate },
    "not_a_session" | C.PlanUnknown | C.OptionUnknown | RemindRefused,
    OffendingItems
  >
> {
  if (!inSession(ctx)) return refuse("not_a_session");
  const read = () => {
    const door = doorOf(state, ctx, plan);
    return door?.reads === "sees" ? door : null;
  };
  const done = state.transact(ctx, (tx): Awaited<ReturnType<typeof remindRun>> => {
    const door = read();
    if (door === null) return refuse("plan_unknown", naming(plan));
    const option = door.rows.option(id);
    if (option === null) return refuse("option_unknown", naming(id));
    const held = dateOf(door.rows, option, date);
    if (held === null) return refuse("reminder_refused", { ...naming(id), ...telling({ date }) });
    if (on === null) dropReminder(tx, id, date, ctx.caller);
    else {
      const kept = remindOf(tx, door, { option, date, on, as: door.rows.dispositionOf(option) });
      if (!kept.ok) return kept;
    }
    return accept({ date: dateShown(read() ?? door, option, held.date, new Withheld()) });
  });
  // One of an option started is looked at each day, since its date may come to stand on the action's clock.
  if (done.ok && on !== null) await arm(state.given.scheduler);
  return done;
}
