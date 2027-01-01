// Writing an option, one again or one taken up from a proposal, and deciding what the team does with some. What an option
// states is judged in one place, at once, for a member's act and for the package above alike.
import { canonicalJson, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { allocateId, joinTransaction, sql, type Transaction } from "@civicsmith/kernel-store";
import { type AddresseeAsked, judgeAddressee, type Wording } from "@civicsmith/slice-action";
import { type ClockBasis, isDateUnfound, judgeClockBasis } from "@civicsmith/slice-action-dates";
import type * as C from "../contract.ts";
import { actOn, actWithin, type DoorRefused, type Working } from "./acting.ts";
import { noteOption, type Supports, supportsOf } from "./compared.ts";
import { type ArgsOf, OPTION_ID } from "./declare.ts";
import { offeredNow } from "./matters.ts";
import { citedBy, remindOf } from "./option-dates.ts";
import { marksOn, optionShown, seesTo, serving } from "./option-shown.ts";
import type { DateHeld, OptionHeld, OriginHeld, StatesHeld, ToHeld, WordsAt } from "./rows.ts";
import { type Door, doorOf, wholeEyes } from "./sight.ts";
import { appendTo, OPTION_MOVES, runIn, State } from "./state.ts";
import { MARK, OPTION, OPTION_VERSION } from "./tables.ts";
import { accept, must, naming, PLAN_MAX, refuse, type Text, telling, textOf } from "./values.ts";
import type { Writing } from "./words.ts";

// ---- what an option states, judged ----

/** An addressee whose texts are judged; `held` for one that stays as it was, since the call may not see it. */
type ToJudged = { readonly held: ToHeld } | { readonly to: AddresseeAsked };
type DateJudged = {
  /** The date it is, as it was, `null` for a new one. */
  readonly was: DateHeld | null;
  readonly says: Text;
  /** `null` where it stays as it was. */
  readonly basis: { readonly basis: ClockBasis; readonly why: Text | null } | null;
};
/** What an option is to state, judged: nothing here is refused any more. */
type StatesJudged = Pick<StatesHeld, "category" | "serves" | "tier" | "lobbies" | "takesUp"> & {
  readonly summary: Text;
  readonly detail: Text | null;
  readonly to: ToJudged | null;
  readonly dates: readonly DateJudged[];
};
type Judged<T> = Outcome<T, C.OptionRefused, OffendingItems>;

/** The matters it is to serve. One that the call may not see stays, and is told of by nothing. */
function judgeServes(door: Door, asked: readonly string[], before: StatesHeld | null): Judged<readonly string[]> {
  const stay = before === null ? [] : serving(door, before.serves).unseen.map(({ matter }) => matter);
  if (new Set(asked).size < asked.length) return refuse("matters_malformed", telling({ field: "serves" }));
  const { seen } = serving(door, asked);
  const unknown = asked.filter((id) => !seen.some(({ matter }) => matter === id));
  if (unknown.length > 0) return refuse("matter_unknown", naming(...unknown));
  if (asked.length + stay.length === 0) return refuse("matters_malformed", telling({ field: "serves", size: 0 }));
  return accept([...asked, ...stay]);
}
function judgeTo(door: Door, asked: AddresseeAsked | null, before: StatesHeld | null): Judged<ToJudged | null> {
  const { state, ctx } = door.eyes;
  if (asked === null) {
    const was = before?.to ?? null;
    return accept(was === null || seesTo(door, was) ? null : { held: was });
  }
  const judged = judgeAddressee(state.given.actions, ctx, asked);
  return judged.ok ? accept({ to: asked }) : judged;
}

type DateAsked = C.OptionAsked["dates"][number];
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
function judgeBasis(door: Door, basis: unknown): Judged<NonNullable<DateJudged["basis"]>> {
  const { state, ctx } = door.eyes;
  const judged = judgeClockBasis(state.given.dates, ctx, basis);
  if (!judged.ok) return judged;
  if (judged.value.basis !== "dependency") return accept({ basis: judged.value, why: null });
  const why = textOf({ words: judged.value.why, drafted: null }, PLAN_MAX.note, "why");
  return why.ok ? accept({ basis: { ...judged.value, why: "" }, why: why.value }) : why;
}
function judgeDate(door: Door, { date: key, says, basis }: DateAsked, before: StatesHeld | null): Judged<DateJudged> {
  const was = key === null ? null : (before?.dates.find(({ date }) => date === key) ?? null);
  if (key !== null && was === null) return refuse("option_date_unknown", telling({ date: key }));
  const words = textOf(says, PLAN_MAX.note, "says");
  if (!words.ok) return words;
  if (basis === null)
    return was === null
      ? refuse("basis_malformed", telling({ field: "basis" }))
      : accept({ was, says: words.value, basis: null });
  const judged = judgeBasis(door, basis);
  return judged.ok ? accept({ was, says: words.value, basis: judged.value }) : judged;
}
function judgeDates(door: Door, asked: readonly DateAsked[], before: StatesHeld | null): Judged<readonly DateJudged[]> {
  if (asked.length > PLAN_MAX.dates)
    return refuse("too_many", telling({ field: "dates", size: asked.length, bound: PLAN_MAX.dates }));
  const keys = asked.flatMap(({ date }) => (date === null ? [] : [date]));
  const twice = keys.find((key, n) => keys.indexOf(key) !== n);
  if (twice !== undefined) return refuse("too_many", telling({ field: "dates", date: twice }));
  const dates: DateJudged[] = [];
  for (const one of asked) {
    const judged = judgeDate(door, one, before);
    if (!judged.ok) return judged;
    dates.push(judged.value);
  }
  return accept(dates);
}

// canon:xhkyqk — What political accountability means, and lobbying only for legislation restoring an existing requirement
function judgeLobbies(
  { rows, eyes }: Door,
  asked: C.OptionAsked["lobbies"],
  before: StatesHeld | null,
): Judged<StatesHeld["lobbies"]> {
  if (asked === null) return accept(null);
  const sees = (id: string) => eyes.sees({ kind: "norm", id }, rows);
  if (asked.restores !== null)
    return sees(asked.restores) ? accept({ restores: asked.restores }) : refuse("norm_unknown", naming(asked.restores));
  const was = before?.lobbies ?? null;
  return was !== null && !sees(was.restores) ? accept(was) : refuse("requirement_missing");
}
/** Whether one of its matters has the offer it takes up, as the call sees them. One given back as it was read isn't judged
 *  by that, since what made it stand may be withheld: it stays while the option serves all it served, or where the
 *  whole record has it for one that it serves now. */
function hasOffer(door: Door, serves: readonly string[], offer: C.StandingOffer["offer"], before: StatesHeld | null) {
  const has = (by: Door): boolean => serving(by, serves).seen.some((matter) => offeredNow(by, matter).includes(offer));
  if (has(door)) return true;
  if (before?.takesUp !== offer) return false;
  const { seen, unseen } = serving(door, before.serves);
  const still = [...seen, ...unseen].every(({ matter }) => serves.includes(matter));
  return still || has({ ...door, eyes: wholeEyes(door.eyes) });
}

/** Judges what an option is to state, over what it stated before or `null` for a new one, as the call may see it. It
 *  waits for nothing. */
function judgeStates(door: Door, asked: C.OptionAsked, before: StatesHeld | null): Judged<StatesJudged> {
  const summary = textOf(asked.summary, PLAN_MAX.title, "summary");
  if (!summary.ok) return summary;
  const detail = asked.detail === null ? null : textOf(asked.detail, PLAN_MAX.long, "detail");
  if (detail !== null && !detail.ok) return detail;
  const { category, tier, takesUp } = asked;
  const serves = judgeServes(door, asked.serves, before);
  if (!serves.ok) return serves;
  const to = judgeTo(door, asked.to, before);
  if (!to.ok) return to;
  const dates = judgeDates(door, asked.dates, before);
  if (!dates.ok) return dates;
  if (tier !== null && category !== "legal") return refuse("tier_not_for_this", telling({ field: "tier" }));
  const lobbies = judgeLobbies(door, asked.lobbies, before);
  if (!lobbies.ok) return lobbies;
  if (takesUp !== null && !hasOffer(door, serves.value, takesUp, before))
    return refuse("offer_unknown", telling({ field: "takesUp" }));
  return accept({
    ...{ summary: summary.value, detail: detail?.value ?? null, category, tier, takesUp },
    ...{ serves: serves.value, to: to.value, dates: dates.value, lobbies: lobbies.value },
  });
}

/** Whether an option may be written so in a plan. A plan that the call may not see has no matter that it knows. */
export const judgeOption: typeof C.judgeOption = (plans, ctx, plan, states) => {
  const door = doorOf(State.of(plans), ctx, plan);
  if (door === null) return refuse("matter_unknown", naming(...states.serves));
  const judged = judgeStates(door, states, null);
  return judged.ok ? accept(true) : judged;
};

// ---- written ----

/** The first and the second text of an addressee, where it has them. */
const textsOfTo = (to: ToHeld | null): readonly [WordsAt | null, WordsAt | null] => {
  if (to === null || to.is === "office") return [null, null];
  if (to.is === "press") return [to.role, to.name];
  return [to.is === "audience" ? to.described : to.is === "undetermined" ? to.why : to.role, null];
};
const plain = (words: string): Wording => ({ words, drafted: null });

const isAlike = (one: ClockBasis, other: ClockBasis): boolean =>
  canonicalJson(one as unknown as JsonValue) === canonicalJson(other as unknown as JsonValue);

/** Writes the texts of what an option states under an act, each that reads as before staying the act's that wrote it, and
 *  answers what is to be held. */
function held(act: Writing, judged: StatesJudged, before: StatesHeld | null, { rows, eyes }: Door): StatesHeld {
  const put = (slot: string, text: Text, was: WordsAt | null) => act.replace(slot, text, was, rows);
  const said = (slot: string, { words, drafted }: Wording, was: WordsAt | null) =>
    put(slot, { words: words.trim(), drafted }, was);
  const toHeld = (to: AddresseeAsked): ToHeld => {
    const [first, second] = textsOfTo(before?.to ?? null);
    switch (to.is) {
      case "office":
        return { is: to.is, office: to.office };
      case "press": {
        const role = said("to", plain(to.role), first);
        return {
          ...{ is: to.is, role, outlet: to.outlet },
          name: to.name === null ? null : said("to_name", plain(to.name), second),
        };
      }
      case "audience":
        return { is: to.is, described: said("to", to.described, first) };
      case "undetermined":
        return { is: to.is, why: said("to", to.why, first) };
      default:
        return { is: to.is, role: said("to", plain(to.role), first), of: to.of };
    }
  };
  const { summary, detail, category, serves, to, dates, tier, lobbies, takesUp } = judged;
  return {
    summary: put("summary", summary, before?.summary ?? null),
    detail: detail === null ? null : put("detail", detail, before?.detail ?? null),
    ...{ category, serves, tier, lobbies, takesUp },
    to: to === null ? null : "held" in to ? to.held : toHeld(to.to),
    dates: dates.map(({ was, says, basis }, n): DateHeld => {
      // A date keeps its key for good, so that its reminders and its marks stay its own.
      const date = was?.date ?? sha256(`${act.act}\n${n}`).slice(0, 16);
      const its = { date, says: put(`date_${date}`, says, was?.says ?? null) };
      if (basis === null) {
        const { basis: same, why, dayMissing, stated } = was as DateHeld;
        return { ...its, basis: same, why, ...(dayMissing === true && { dayMissing }), ...(stated && { stated }) };
      }
      const why = basis.why === null ? null : put(`why_${date}`, basis.why, was?.why ?? null);
      // An event keeps its own; of a passage it is asked once as the date is written, for where it can't be told later.
      // The same basis sent again keeps what was found, where that can't be told now.
      const isSame = was !== null && isAlike(was.basis, basis.basis);
      const isMissing =
        citedBy(basis.basis) !== null &&
        isDateUnfound(eyes.state.given.dates, eyes.ctx, basis.basis, isSame && was.dayMissing === true);
      // Whoever gives the basis again knows what it names, so the date goes by this act from now on, and stays theirs.
      const again = was !== null && { stated: act.act };
      return { ...its, basis: basis.basis, why, ...(isMissing && { dayMissing: true }), ...again };
    }),
  };
}

/** Writes an option, new or again, by the caller's act, with how it stands for the consumer to compare. A new one is
 *  undecided. */
function putOption(
  working: Working,
  of: {
    readonly before: OptionHeld | null;
    readonly states: StatesJudged;
    readonly reason: Text | null;
    readonly from: C.AdoptedFrom | null;
    readonly supports: Supports;
  },
): C.OptionId {
  const { tx, state, rows, door } = working;
  const { before, from, supports } = of;
  const act = working.begin();
  const option =
    before?.option ?? (must(allocateId(tx, OPTION_ID, state.year(), null), "an option's id") as C.OptionId);
  const version = (before?.version ?? 0) + 1;
  const states = held(act, of.states, before?.states ?? null, door);
  if (from !== null) act.write(PROPOSED, { words: JSON.stringify(from.proposed), drafted: null });
  const reason = of.reason === null ? null : act.write("reason", of.reason);
  const why = reason ?? states.summary;
  act.done(from === null ? "option_written" : "option_adopted", { on: option, said: { version }, why });
  const row = { option, version, plan: rows.plan, act: act.act, states: JSON.stringify(states) };
  appendTo(tx, OPTION_VERSION, row);
  if (before === null)
    runIn(
      tx,
      sql`INSERT INTO ${OPTION} (option, plan, version, origin, act) VALUES (${option}, ${rows.plan}, ${version}, ${JSON.stringify(originOf(from))}, ${act.act})`,
    );
  else runIn(tx, sql`UPDATE ${OPTION} SET version = ${version} WHERE option = ${option}`);
  noteOption(tx, state, rows.plan, option, supports);
  return option;
}

/** The slot in which the act that took a proposal up keeps it whole, so that one expunging empties both. */
export const PROPOSED = "proposed";
function originOf(from: C.AdoptedFrom | null): OriginHeld {
  if (from === null) return { from: "member" };
  const { proposal, machine, run, instructions, uptake, at, left } = from;
  return { from: "proposal", proposal, machine, run, instructions, uptake, at, left };
}

/** Options as the caller reads them once an act of theirs has landed. */
export async function optionsAfter(
  state: State,
  ctx: CallContext,
  plan: string,
  ids: readonly string[],
): Promise<readonly C.OptionShown[]> {
  const door = doorOf(state, ctx, plan);
  if (door === null) throw new TypeError("plans: a member may not see the plan they acted on");
  const written = ids.map((id) => door.rows.option(id)).filter((option) => option !== null);
  return Promise.all(written.map((option) => optionShown(door, option)));
}
export const optionOf = ({ rows }: Pick<Door, "rows">, id: string) => {
  const option = rows.option(id);
  return option === null ? refuse("option_unknown", naming(id)) : accept(option);
};

type WriteRefused = C.OptionRefused | C.OptionUnknown | C.OptionStarted | C.ReasonMissing;
// canon:mqv3vn — What the team chose changes only by a member's act
export async function writeRun(
  state: State,
  ctx: CallContext,
  { plan, seen, option: id, states: asked, reason: given }: ArgsOf<typeof C.writeOption>,
): Promise<Outcome<{ readonly option: C.OptionShown }, WriteRefused | DoorRefused, OffendingItems>> {
  const done = await actOn<C.OptionId, WriteRefused, Supports>(state, ctx, {
    ...{ plan, seen },
    prepare: async () => accept(await supportsOf(state, plan)),
    write: (working, supports) => {
      const its = id === null ? accept(null) : optionOf(working, id);
      if (!its.ok) return its;
      const before = its.value;
      if (before !== null && before.started !== null) return refuse("option_started", naming(before.option));
      if (before !== null && given === null)
        return refuse("reason_missing", { ...naming(before.option), ...telling({ field: "reason" }) });
      const reason = given === null ? null : textOf(given, PLAN_MAX.note, "reason");
      if (reason !== null && !reason.ok) return reason;
      const states = judgeStates(working.door, asked, before?.states ?? null);
      if (!states.ok) return states;
      return accept(
        putOption(working, { before, states: states.value, reason: reason?.value ?? null, from: null, supports }),
      );
    },
  });
  if (!done.ok) return done;
  // The passage that a date cites is looked at again each day.
  if (asked.dates.some(({ basis }) => citedBy(basis) !== null)) await arm(state.given.scheduler);
  const [option] = await optionsAfter(state, ctx, plan, [done.value]);
  if (option === undefined) throw new TypeError("plans: an option just written is not held");
  return accept({ option });
}

/** It keeps the proposal's text beside the option, and of its matters' support nothing yet, since that must be waited
 *  for. */
// canon:peqeqq — A suggestion is kept apart and labeled as the machine's, and becomes an option only when a member adopts it
export const adoptInto: typeof C.adoptInto = (plans, open, ctx, plan, asked, from) => {
  const state = State.of(plans);
  const adopted = actWithin<C.OptionId, C.OptionRefused>(joinTransaction(open, state.given.store), state, ctx, {
    plan,
    write: (working) => {
      const states = judgeStates(working.door, asked, null);
      if (!states.ok) return states;
      const option = { before: null, states: states.value, reason: null, from, supports: new Map() };
      return accept(putOption(working, option));
    },
  });
  // It gives no reading back, so nothing it judges can have moved.
  if (!adopted.ok && adopted.code === "plan_moved") throw new TypeError("plans: an adoption was given no reading");
  return adopted as ReturnType<typeof C.adoptInto>;
};

// ---- decided ----

type DecideRefused =
  C.OptionUnknown | C.ReasonMissing | C.ReminderRefused | C.DateOnClock | "day_malformed" | "text_malformed";
/** Settles the marks on an option that the member was shown, by the act that decides it. */
const settle = (tx: Transaction, door: Door, option: string, act: string): void => {
  for (const mark of marksOn(door, option)) runIn(tx, sql`UPDATE ${MARK} SET settled = ${act} WHERE act = ${mark.act}`);
};
// canon:wksh9p — An option left unticked is undecided, and declining one is an act with a reason
export async function decideRun(
  state: State,
  ctx: CallContext,
  { plan, seen, options: ids, as, why: given, remind }: ArgsOf<typeof C.decideOptions>,
): Promise<Outcome<{ readonly options: readonly C.OptionShown[] }, DecideRefused | DoorRefused, OffendingItems>> {
  const each = [...new Set(ids)];
  const done = await actOn<true, DecideRefused>(state, ctx, {
    ...{ plan, seen },
    // A reminder of an option already started is looked at each day.
    ...(remind.length > 0 ? { arms: true as const } : {}),
    write: (working) => {
      const { tx, door } = working;
      const chosen: OptionHeld[] = [];
      for (const id of each) {
        const option = optionOf(working, id);
        if (!option.ok) return option;
        chosen.push(option.value);
      }
      if (given === null && OPTION_MOVES[as].needsReason)
        return refuse("reason_missing", { ...naming(...each), ...telling({ field: "why" }) });
      const reason = given === null ? null : textOf(given, PLAN_MAX.note, "why");
      if (reason !== null && !reason.ok) return reason;
      let why: WordsAt | null = null;
      for (const { option } of chosen) {
        const act = working.begin();
        // The first of them holds the reason, and the others name it.
        why ??= reason === null ? null : act.write("reason", reason.value);
        act.done("option_decided", { on: option, said: { as }, why });
        runIn(tx, sql`UPDATE ${OPTION} SET decided = ${act.act} WHERE option = ${option}`);
        settle(tx, door, option, act.act);
      }
      for (const { option: id, date, on } of remind) {
        const option = chosen.find((one) => one.option === id);
        if (option === undefined) return refuse("reminder_refused", { ...naming(id), ...telling({ date }) });
        const kept = remindOf(tx, door, { option, date, on, as });
        if (!kept.ok) return kept;
      }
      return accept(true);
    },
  });
  return done.ok ? accept({ options: await optionsAfter(state, ctx, plan, each) }) : done;
}
