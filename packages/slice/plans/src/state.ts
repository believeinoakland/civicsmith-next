// The state, which the handle is: what the composition root gave. It holds nothing read from storage, so nothing
// outlives a request. Then the tables of what goes through states, each standing once as data here or in the file named,
// and which one place answers each fact.
//
// | What goes through states | Its table |
// |---|---|
// | a plan | `PLAN_MOVES`, below |
// | a matter: suspected, determined, suspected again, taken off | `MATTER_MOVES`, below; the contract's rule "one matter" |
// | an option: what the team does with it, any to any; and started, once, from chosen | `OPTION_MOVES`, below |
// | a scenario: laid out, again, set aside, restored | `SCENARIO_MOVES`, below |
// | a phase, and its checkpoint | the contract's rule "how a phase starts", a row of it each in `STARTS` of `phases.ts` |
// | a day of the plan's own | the contract's rule "the plan's own days", by `daysOf` of `days.ts`; which are due while it is paused, `DUE_WHILE_PAUSED` there |
// | an item of preparation: wanted, done, dropped, each to any | `PREPARATION_STANDS`, below |
// | a mark: stands, settled, gone with its reply | `marksStanding` of `sight.ts`; what settles it, `SETTLED_BY` below |
// | a reply gone through; the daily round | the head of `consumer.ts` |
// | a reminder: set, answered, moved to the action's clock, ended | the row of `reminder`, by `remindOf`, `moveReminders`, `dropReminder` and `reminderStands` of `option-dates.ts` |
// | words: written, expunged | `words.ts`; an AI's beside an option, the head of `forgetting.ts` |
//
// | Fact | The one place that answers it |
// |---|---|
// | may this call read this plan, and act on it | `doorOf` of `sight.ts` |
// | may this call see what a plan names | `Eyes` of `sight.ts` |
// | which matter it is; is it one to plan for | `matterKey` of `values.ts`, held by `MATTER_KEY`; `liveOf` of `matters.ts` |
// | how well it is borne out, and may it be an infraction | `groundOf` of `matters.ts` |
// | what was done about it, and when | `doneFor`, `standsOf` and `firstReached` of `done.ts` |
// | has a phase started, since when, and is its checkpoint's day come | `phasesOf` of `phases.ts`, by the layouts, the judgments and the decisions held; no start is kept |
// | what a plan points out of itself | `checksOf` of `checks.ts` |
// | which day of the plan's own is due, and who is told | `daysOf` and `isDue` of `days.ts`; `toldOf` of `told.ts` |
// | by which projects a thing is seen | `seenBy` of `told.ts` |
// | where a plan stands, now and as it closed | `gathered` of `stands.ts` once, `standsTold` there for each reader |
// | what an act put in the place of what stood | `putsOf` of `put.ts`, by the versions, layouts and acts held |
// | is anything of a plan withheld | `Withheld` as its page is put together; `isWithheld` of `history.ts`, for its history and notes too |
// | when an option's date is due, and is it one on the action's clock | `dateNow` of `option-dates.ts` |
// | what an option may state | `judgeStates` of `options.ts`, for a member's act, for `judgeOption` and for `adoptInto` |
// | how an option stands, compared with how it stood | `comparedOf` of `compared.ts` |
// | which plans a reply reaches | `plansReached` of `reached.ts` |
// | what would refuse starting an option | `judgeStart` of `starting.ts` |
// | whose words, and are they gone | `Words` of `words.ts` |
// | which marks stand, for this reader | `marksStanding` of `sight.ts` |
// | what changed after a reply, and what that turned on | `markPlan` of `marks.ts` |
// | what the consumer is to do, and when | the table at the head of `consumer.ts` |
// | were the promises that a matter rests on kept, and since when | `askPromises` of `promises.ts`, noted in `promises_met` |
// | what a member was shown | `seenOf` of `seen.ts` |
// | a plan's state | `PlanRows.state` of `rows.ts`, by the act `plan.moved` names; the record is told of each move in the same commit (`move` of `surface.ts`), and nothing here asks it |
// | who did a thing, and when | the row of `act` |
// | the team's day | `State.today` |
import { bounds, isCalendarDate, localDay } from "@civicsmith/found-civil-time";
import { type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  append,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT } from "./tables.ts";
import { accept, must, refuse, telling } from "./values.ts";

// ---- what goes through states ----

/** What an act did: what the history tells, and the two that are notes on a plan and no part of it. */
export type Did = C.PlanAct["did"] | "commented" | "reported";

/** A plan's moves. Each is a member's own act with a reason, but for the opening; nothing leads out of `closed`. */
// canon:wv4anf — An action plan's states
export const PLAN_MOVES = {
  opened: { from: null, to: "open" },
  paused: { from: ["open"], to: "paused" },
  resumed: { from: ["paused"], to: "open" },
  closed: { from: ["open", "paused"], to: "closed" },
} as const satisfies Partial<Record<Did, { readonly from: readonly C.PlanState[] | null; readonly to: C.PlanState }>>;
export type PlanMove = keyof typeof PLAN_MOVES;

/** A matter's moves. From `determined`, `matter_determined` leads on only where the determination was superseded. */
export const MATTER_MOVES = {
  matter_added: { from: null, to: ["suspected", "determined"] },
  matter_determined: { from: ["suspected", "determined"], to: ["determined"] },
  matter_suspected: { from: ["determined"], to: ["suspected"] },
  matter_removed: { from: ["suspected", "determined"], to: ["taken_off"] },
} as const satisfies Partial<Record<Did, object>>;

/** What the team does with an option, any to any other, the same again too; which of them needs a reason. */
// canon:wksh9p — An option left unticked is undecided, and declining one is an act with a reason
export const OPTION_MOVES = {
  open: { needsReason: false },
  chosen: { needsReason: false },
  declined: { needsReason: true },
  done: { needsReason: false },
  blocked: { needsReason: true },
} as const satisfies Record<C.Disposition, { readonly needsReason: boolean }>;
/** What an option must be for it to be started, which it is once and for good. */
export const STARTED_FROM: C.Disposition = "chosen";

/** A scenario's moves; laid out again, it stays set aside or in use as it was. */
export const SCENARIO_MOVES = {
  scenario_laid_out: { from: null, to: "in_use" },
  scenario_aside: { from: "in_use", to: "aside" },
  scenario_restored: { from: "aside", to: "in_use" },
} as const satisfies Partial<Record<Did, object>>;

/** How an item of preparation stands, each leading to each. */
export const PREPARATION_STANDS: readonly C.Preparation["stands"][] = ["wanted", "done", "dropped"];

/** What settles a mark, where whoever acts was shown it, and nobody else. */
export const SETTLED_BY = {
  date_changed: ["option_decided"],
  premise_changed: ["option_decided"],
  phase_opened: ["reviewed", "scenario_laid_out", "scenario_aside"],
  next_routes: ["reviewed"],
} as const satisfies Record<C.PlanMark["marks"], readonly Did[]>;

/** Which acts chose, declined or changed course, and so stand in the log of decisions. */
// canon:e49y3a — Managing the work as it goes: one timeline, a decision log, reviews, preparation items and "where it stands"
export const DECISIONS: ReadonlySet<Did> = new Set<Did>([
  "matter_suspected",
  "matter_removed",
  "paused",
  "resumed",
  "option_decided",
  "scenario_aside",
  "scenario_restored",
  "closed",
]);

// ---- the handle ----

/** Who a write is attributed to that no call makes. */
const ITSELF: Actor = must(parseActor("plans"), "the package's own name as an actor");

export class State {
  readonly given: C.PlansStart;
  constructor(given: C.PlansStart) {
    this.given = given;
  }
  static of(handle: C.Plans | State): State {
    if (!(handle instanceof State)) throw new TypeError("plans: the handle was not made by startPlans");
    return handle;
  }
  get handle(): C.Plans {
    return this as unknown as C.Plans;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** The present to the second, as those beneath take an instant to answer as of. */
  asOf(): Instant {
    return instantAt(this.given.clock.now(), "second");
  }
  year(): number {
    return new Date(this.given.clock.now()).getUTCFullYear();
  }
  /** The local day of an instant in the team's zone, today's for none given; `null` where no zone is held. */
  // canon:jfns9s — Something is overdue on the local day, never on the day in universal time
  today(at: Instant = this.instant()): string | null {
    const zone = this.given.zone();
    if (zone === null) return null;
    // `localDay` reads an instant written to the second alone.
    const day = localDay(`${at.slice(0, 19)}Z`, zone);
    return typeof day === "string" ? day : null;
  }
  /** When a day began in the team's zone. The caller has a day of `today`'s calendar, so a zone is held. */
  startOf(value: string): Instant {
    const covered = bounds({ value, precision: "day", zone: this.given.zone() ?? "UTC" });
    if (!("earliest" in covered) || covered.earliest === null) throw new TypeError(`plans: no day began as ${value}`);
    return covered.earliest as Instant;
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The secret under which readings and positions are sealed and what is compared is digested, drawn where none is held:
   *  at the first use, and in a copy put back. While a transaction is open it is first asked with that one, since drawing
   *  it is a write. */
  secret(open?: Transaction): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    const made = sha256(bytes);
    if (open !== undefined) keep(open, "secret", made);
    else this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
}

/** Judges a day that has to be ahead, such as one to look again on, or none; where the team has stated no zone no day can
 *  be told from today. `field` is what a refusal names it by. */
export function judgeAhead(state: State, day: string | null, field: string) {
  const today = state.today();
  const ahead = day === null || (isCalendarDate(day) && (today === null || day > today));
  return ahead ? accept(true as const) : refuse("day_malformed", telling({ field }));
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
/** Adds a row to a table that is only added to, which a statement can't. */
export const appendTo = (tx: Transaction, table: TableDeclaration, row: Row): void =>
  void must(append(tx, table, row), `a row of ${table.name}`);
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
export const orNothing = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);

// ---- positions of a page ----

/** An opaque position: the order of the last thing answered, sealed under the list it is of, so that it tells no count
 *  of what was passed over. */
// canon:m3nb22 — A count is a disclosure
const crossed = (secret: string, mark: string, n: number): number =>
  Number(BigInt(n) ^ BigInt(`0x${sha256(`${secret}\n${mark}`).slice(0, 12)}`));
export function positionAt(state: State, list: string, n: number): string {
  const secret = state.secret();
  const mark = sha256(`${secret}\n${list}\n${n}`).slice(0, 16);
  return `${mark}${crossed(secret, mark, n).toString(16).padStart(12, "0")}`;
}
export function orderAfter(
  state: State,
  list: string,
  position: string | null,
  start: number,
): Outcome<number, "position_malformed"> {
  if (position === null) return accept(start);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const n = crossed(state.secret(), position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}
