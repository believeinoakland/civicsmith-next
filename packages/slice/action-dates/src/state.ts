// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request. Here too is who may act on an action, and a page's position.
//
// One place answers each fact; whoever needs one asks there.
//
// | Fact | Answered by |
// |---|---|
// | Who sees an action, and how | `sightOf` of `slice/action`, asked by `Eyes` (`eyes.ts`) once for each action |
// | Whether a member may act on one | `actRefused`, below |
// | What a call sees of what a date names and says, and whether anything is withheld | `Eyes` |
// | How a date is kept: open, met or waived | the last settling in `deed`, read by `held.ts` |
// | When a date is due | `dueOf` (`stands.ts`), at each read, by `substrate/calendar` |
// | What a call is told of when a date is due | `dueSeen` (`stands.ts`) |
// | Whether the day of a date is missing from the words cited for it, by the text now, else by what was kept: `day_read`, else `day_missing` of `clock` | `isUnfound` (`stands.ts`), asked by `Eyes` once for each date |
// | How a date stands | the table of `stands.ts` |
// | Which adopted duty tells of a date | `teller` (`teller.ts`) |
// | How a reminder stands | the table of `reminders.ts` |
// | Whether a basis is one, and what it names | `basis.ts` |
// | Which dates a place's rules give | `ruleDates` (`proposed.ts`) |
// | Whether what somebody proposes could be done, and names nothing kept from the call | `judged` (`proposals.ts`) |
// | When a date is to be told as passed, and whether it was | `passing` (`consumer.ts`), by the last `date_passed` in `deed` |
// | Who is told of that line, in the history and by a mark on the action, and by which day its item is known | `isPassingTold`, `raisedBy` (`passed.ts`) |
// | What a case's record of actions holds of this family | `ofFamily` (`outward.ts`) |
// | What that record takes from the profile, and how often it has changed | `profile.ts` |
// | How a date was worked out, for whoever is told of it | `worked-out.ts` |
//
// What goes through states here, each as data in one place: a date and a reminder, by the tables of the contract's head;
// and a proposal, `held`, `aside` or `taken`, by its row in `proposal`:
//
// | A proposal is | Moved on by |
// |---|---|
// | `held` | `acceptForAction`: `taken`; `setActionProposalAside`: `aside` |
// | `aside` | `acceptForAction`: `taken`; that it had been set aside, by whom, when and why, stays |
// | `taken` | nothing |
//
// One held that names a thing since gone, or kept from the call, reads as unknown to that call, and stays as it is.
import { type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import { type ActionId, type ActRefused, type PositionMalformed, placeOf, sightOf } from "@civicsmith/slice-action";
import { gate } from "@civicsmith/slice-project-stances";
import type * as C from "../contract.ts";
import { dayIn, teamZone } from "./days.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
export const ITSELF = must(parseActor("action-dates"), "the package's own name as an actor");

export class State {
  readonly given: C.ActionDatesStart;
  follower: C.ReplyFollower | null = null;
  /** What tells whether a passage gives a day. */
  days: C.DayGiven | null = null;
  /** What tells of which days it was found, before an action had a date, that the passage cited doesn't give them. */
  missing: C.DaysMissing | null = null;
  /** The sources of outward acts of other packages, by name. */
  readonly sources = new Map<string, C.OutwardActSource>();
  /** Whether a case has asked for its acts, after which no source is added. */
  asked = false;
  /** The projects of which it is being answered now whether their record of actions moved. */
  readonly answering = new Set<string>();
  constructor(given: C.ActionDatesStart) {
    this.given = given;
  }
  static of(handle: C.ActionDates | State): State {
    if (!(handle instanceof State)) throw new TypeError("action-dates: the handle was not made by startActionDates");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** The team's own day. */
  today(): string {
    return dayIn(this.instant(), zoneOf(this));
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
  /** The secret positions are sealed under, drawn where none is held: at the first page, and in a copy put back. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    const made = sha256(bytes);
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
}

/** The zone the team's own day is read in. */
export const zoneOf = (state: State): string => teamZone(state.given.jurisdiction());

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );

// ---- who may act ----

/** Whether the call is a member's own session. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** Why a call may not act on an action, by the rule of `slice/action` (who may act), or `null`. It is asked in the
 *  transaction that writes. */
export function actRefused(
  state: State,
  ctx: CallContext,
  action: string,
): Exclude<ActRefused, "arguments_malformed" | "text_malformed"> | null {
  if (!isSession(ctx)) return "not_a_session";
  if (!state.given.contribute(ctx)) return "capability_missing";
  const sight = sightOf(state.given.actions, ctx, action);
  const place = sight === null ? null : placeOf(state.given.actions, action as ActionId);
  if (place === null || place.action !== action) return "action_unknown";
  if (place.project === null) return null;
  const at = gate(state.given.stances, ctx, place.project);
  if (!at.ok) return at.code;
  return at.value.acts.may ? null : at.value.acts.why;
}

// ---- positions of a page ----

/** An opaque position: what the last thing answered is ordered by, all of which its reader was shown, with a mark that
 *  only this package can set. */
const markOf = (state: State, list: string, by: string): string =>
  sha256(`${state.secret()}\n${list}\n${by}`).slice(0, 24);
export const positionAt = (state: State, list: string, by: string): string => `${markOf(state, list, by)}.${by}`;
/** What a position of this list was given for, or `null` for the start. */
export function placeAfter(
  state: State,
  list: string,
  position: string | null,
): Outcome<string | null, PositionMalformed> {
  if (position === null) return accept(null);
  const by = position.slice(25);
  return positionAt(state, list, by) === position ? accept(by) : refuse("position_malformed");
}
