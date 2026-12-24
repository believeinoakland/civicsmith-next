// The dates an action runs under: each kept as its basis, and worked out at every read by the calendar's own count.
import type { When } from "@civicsmith/found-civil-time";
import { canonicalJson, type Instant, type Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { stepOf } from "@civicsmith/slice-steps";
import type { AsJson, CitedPassage, Page } from "@civicsmith/substrate-entities";
import {
  type Obligation,
  type ObligationId,
  type OccurrenceKey,
  obligationsOf,
  occurrencesOf,
} from "@civicsmith/substrate-obligations";
import { type DueAsk, type DueDate, dueDate } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { ActionActId, ClockBasis, ClockId, ClockShown, EntryId, LawKey } from "../contract.ts";
import { type ActRefused, act, actedOn, actOn, type Barred } from "./acting.ts";
import { type Action, actionHeld, isEnded } from "./action.ts";
import { CLOCK_ID, clockId, entryId } from "./ids.ts";
import { lawShown } from "./laws.ts";
import { ACTION_PAGE_MAX, ACTION_TEXT_MAX, DAY_MS, HOUR_MS } from "./limits.ts";
import { type Answer, accept, type Judged, must, refuse } from "./outcome.ts";
import { type Placed, pageOf } from "./positions.ts";
import { RECORDS_REQUEST, rulesFor } from "./profile.ts";
import { Eyes, Sight } from "./sight.ts";
import { type ActionState, isSession, runIn } from "./state.ts";
import { ACTION, CLOCK, ENTRY, LAW, RECEIPT, REMINDER } from "./tables.ts";
import { bit, isObject, isText, json, limitOf, plain, textOrNull } from "./values.ts";
import {
  dayIn,
  dayNow,
  edgesOf,
  endsOf,
  figureOf,
  isDayAhead,
  isDayPast,
  passedNow,
  UNDATED,
  whenGiven,
} from "./when.ts";
import { judged, judgedOrNone, keepText, own, type Text } from "./words.ts";
import { keepAct, newAct } from "./write.ts";

export type Clock = {
  readonly n: number;
  readonly id: ClockId;
  readonly action: string;
  readonly entry: EntryId | null;
  readonly act: ActionActId;
  /** As it is counted: the member's own words of why, for a dependency, are not in it. */
  readonly basis: ClockBasis;
  readonly owedBy: C.OwedBy;
  readonly law: LawKey | null;
  readonly settled: "met" | "waived" | null;
  readonly metOn: string | null;
  readonly whyAct: ActionActId | null;
  readonly proposed: ClockShown["proposed"];
  readonly by: Actor;
  readonly at: Instant;
  readonly passed: boolean;
};
export const clockRead = (row: Row): Clock => ({
  n: Number(row.n),
  id: String(row.clock) as ClockId,
  action: String(row.action),
  entry: textOrNull<EntryId>(row.entry),
  act: String(row.act) as ActionActId,
  basis: json<ClockBasis>(row.basis),
  owedBy: String(row.owed_by) as C.OwedBy,
  law: textOrNull<LawKey>(row.law),
  settled: textOrNull<"met" | "waived">(row.settled),
  metOn: textOrNull(row.met_on),
  whyAct: textOrNull<ActionActId>(row.why_act),
  proposed: textOrNull<NonNullable<ClockShown["proposed"]>>(row.proposed),
  by: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
  passed: bit(row.passed),
});
export const clocksOf = (state: ActionState, action: string): readonly Clock[] =>
  state.rows(sql`SELECT * FROM ${CLOCK} WHERE action = ${action} ORDER BY n`).map(clockRead);

// ---- how one stands ----

/** The words of a basis that a member wrote stand apart, so that an expunging reaches them. */
const BASIS_WHY = "basis_why";

/** When a date is due, `null` where what it is counted from can't be read by this call. */
// canon:qd7rb1 — Computed dates are derived, never stored, and no deadline is invented
export function dueOf({ state, ctx }: Eyes, basis: ClockBasis): DueDate | null {
  const ask: DueAsk = basis.basis === "other_side" ? { basis: "window", date: basis.date } : basis;
  const read = dueDate(state.given.time, ctx, ask);
  return read.ok ? read.value : null;
}

/** Whether what a dated entry stands on was taken back: the entry that carries it, or the one that states it. */
function isTakenBack(state: ActionState, { entry, basis }: Clock): boolean {
  const said = basis.basis === "other_side" ? basis.said : null;
  return (
    state.row(
      sql`SELECT 1 AS held FROM ${ENTRY} WHERE entry IN (${entry}, ${said}) AND taken_at IS NOT NULL LIMIT 1`,
    ) !== null
  );
}

// canon:4vgeqc — A missed date is shown as a question with its derivation until a member determines noncompliance
// canon:fjz8my — A date that was met is shown with the same care as one that was missed
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export function standsOf(state: ActionState, clock: Clock, due: DueDate | null): C.ClockStands {
  if (isTakenBack(state, clock)) return "taken_back";
  if (clock.settled === "waived") return "waived";
  if (clock.settled === "met") {
    const last = due === null ? null : endsOf(due)?.[1];
    return last != null && clock.metOn !== null && clock.metOn > dayIn(state, last) ? "met_late" : "met";
  }
  if (due === null) return "undetermined";
  if ("nothingOwed" in due) return "nothing_owed";
  return passedNow(state, due);
}
export const isOpen = (stands: C.ClockStands): boolean =>
  stands === "pending" || stands === "possibly_overdue" || stands === "overdue" || stands === "undetermined";

/** What orders a dated entry among others: the first instant it may be due. */
export function dueFigure(due: DueDate | AsJson<DueDate> | null): number {
  const first = due === null ? null : endsOf(due)?.[0];
  return first == null ? UNDATED : figureOf(first);
}
/** The one local day a date is due on, `null` where there is no one day. */
export function dueDay(state: ActionState, due: DueDate | null): string | null {
  const ends = due === null ? null : endsOf(due);
  if (ends === null) return null;
  const [first, last] = [dayIn(state, ends[0]), dayIn(state, ends[1])];
  return first === last ? first : null;
}

/** The occurrences of adopted obligations told in the place of dated entries, by the entries' ids. */
export type Duties = ReadonlyMap<string, NonNullable<ClockShown["toldBy"]>>;
export const NO_DUTIES: Duties = new Map();

/** Reads, for a request's dated entries, the duties of the office it went to that the same sending set running and that
 *  fall due the same day, as this caller may see them. */
// canon:xenz0n — One date gives one reminder
// canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
export async function dutiesOf(eyes: Eyes, action: Action, clocks: readonly Clock[]): Promise<Duties> {
  const { state, ctx } = eyes;
  const asked = clocks.filter((clock) => clock.entry !== null && clock.owedBy !== "us" && clock.settled === null);
  if (action.entity === null || action.said.to.is !== "office" || asked.length === 0) return NO_DUTIES;
  const found = new Map<string, NonNullable<ClockShown["toldBy"]>>();
  const { ops } = state.given;
  let after: string | null = null;
  do {
    const read: Outcome<Page<Obligation>, string> = await call(ops, ctx, obligationsOf, {
      entity: action.entity,
      as: "obligor",
      modalities: null,
      at: dayNow(state),
      withdrawn: false,
      after,
      limit: 500,
    });
    if (!read.ok) return found;
    for (const { id, fields } of read.value.items) {
      if (fields.trigger.kind !== "source") continue;
      const held = await call(ops, ctx, occurrencesOf, { obligation: id, asOf: nowOf(state), from: null, to: null });
      if (!held.ok) continue;
      for (const { key, trigger, due } of held.value.occurrences)
        for (const clock of asked) {
          const at = dueFigure(dueOf(eyes, clock.basis));
          if (trigger.ref !== clock.entry || at === UNDATED || at !== dueFigure(due)) continue;
          found.set(clock.id, { obligation: id as ObligationId, occurrence: key as OccurrenceKey });
        }
    }
    after = read.value.next;
  } while (after !== null);
  return found;
}
const nowOf = (state: ActionState): string => state.instant().replace(/\.\d+Z$/, "Z");

/** The day the caller asked to be reminded, theirs alone. */
// canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
const reminderOf = ({ state, ctx }: Eyes, clock: string): string | null =>
  isSession(ctx)
    ? textOrNull(
        state.row(sql`SELECT on_day FROM ${REMINDER} WHERE clock = ${clock} AND member = ${ctx.caller}`)?.on_day,
      )
    : null;

/** A basis as the call may read it: a document or an event it may not see is not named. */
function basisShown(sight: Sight, clock: Clock): AsJson<ClockBasis> {
  const { basis } = clock;
  const { eyes } = sight;
  const named = <T extends string>(id: T): T => sight.seen(id, id, eyes.thing(id)) ?? ("" as T);
  if (basis.basis === "commitment") {
    const { document, ...rest } = basis.cites;
    return plain({ ...basis, cites: { ...rest, document: named(document) } });
  }
  if (basis.basis === "dependency")
    return plain({ ...basis, precedes: named(basis.precedes), why: sight.text([clock.act, BASIS_WHY]).words ?? "" });
  if (basis.basis === "rule" && "event" in basis.anchor)
    return plain({ ...basis, anchor: { event: named(basis.anchor.event) } });
  return plain(basis);
}

export function clockShown(sight: Sight, action: Action, clock: Clock, duties: Duties = NO_DUTIES): ClockShown {
  const { eyes } = sight;
  const { state, ctx } = eyes;
  const due = dueOf(eyes, clock.basis);
  const day = dueDay(state, due);
  const step = action.step === null ? null : stepOf(state.given.steps, ctx, action.step);
  return {
    clock: clock.id,
    action: action.id,
    entry: clock.entry,
    says: sight.text([clock.act, "says"]),
    basis: basisShown(sight, clock),
    due: due === null ? null : plain<never>(due),
    // canon:qmmacp — The team's own checkpoint is never a finding about government, and a dependency date is never a legal deadline
    lawSets: clock.basis.basis === "rule",
    owedBy: clock.owedBy,
    law: clock.law === null ? null : lawShown(sight, clock.law),
    stands: standsOf(state, clock, due),
    metOn: clock.metOn,
    why: clock.whyAct === null ? null : sight.text([clock.whyAct, "why"]),
    step: step?.ok === true && day !== null && step.value.day?.day === day ? step.value.step : null,
    toldBy: duties.get(clock.id) ?? null,
    proposed: clock.proposed,
    statedBy: clock.by,
    at: clock.at,
    reminder: reminderOf(eyes, clock.id),
  };
}

/** The dated entry of an action that comes next, or passed longest ago. */
export function nextOf(eyes: Eyes, action: Action): Clock | null {
  let next: { readonly clock: Clock; readonly at: number } | null = null;
  for (const clock of clocksOf(eyes.state, action.id)) {
    if (clock.settled !== null) continue;
    const due = dueOf(eyes, clock.basis);
    const at = dueFigure(due);
    if (at === UNDATED || !isOpen(standsOf(eyes.state, clock, due))) continue;
    if (next === null || at < next.at) next = { clock, at };
  }
  return next?.clock ?? null;
}

// ---- stating one ----

type Prepared = {
  readonly says: Text;
  readonly basis: ClockBasis;
  readonly why: Text | null;
  readonly owedBy: C.OwedBy;
  readonly law: LawKey | null;
  readonly proposed: Clock["proposed"];
};

/** A basis from outside, with the member's own words of it apart; or `null` for one of no shape a date is due by. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
function basisGiven(eyes: Eyes, value: unknown): { readonly basis: ClockBasis; readonly why: string | null } | null {
  if (!isObject(value)) return null;
  const { basis, ...rest } = value;
  const has = (...keys: readonly string[]): boolean =>
    Object.keys(rest).length === keys.length && keys.every((key) => Object.hasOwn(rest, key));
  const date = whenGiven(rest.date);
  switch (basis) {
    case "rule": {
      const { rule, anchor, office } = rest;
      if (!has("rule", "anchor", "office") || !isText(rule) || !isObject(anchor)) return null;
      const at = whenGiven(anchor.at);
      const from = isText(anchor.event) ? { event: anchor.event } : at === null ? null : { at };
      const venue = isObject(office) && isText(office.venue) ? { venue: office.venue } : null;
      if (from === null || Object.keys(anchor).length !== 1) return null;
      if (office !== null && !isText(office) && venue === null) return null;
      return { basis: { basis, rule, anchor: from, office: venue ?? office } as ClockBasis, why: null };
    }
    case "commitment": {
      const { cites } = rest;
      if (!has("date", "cites") || date === null || !isObject(cites) || !isText(cites.document)) return null;
      if (!eyes.thing(cites.document)) return null;
      return { basis: { basis, date, cites: cites as unknown as CitedPassage }, why: null };
    }
    case "window":
      return has("date") && date !== null ? { basis: { basis, date }, why: null } : null;
    case "dependency": {
      const { precedes, lead, why } = rest;
      const isLead = (typeof lead === "number" && Number.isSafeInteger(lead) && lead >= 0) || isObject(lead);
      if (!has("precedes", "lead", "why") || !isText(precedes) || !isLead || !isText(why)) return null;
      return { basis: { basis, precedes, lead, why: "" } as unknown as ClockBasis, why };
    }
    case "other_side": {
      const said = entryId(rest.said);
      return has("date", "said") && date !== null && said !== null ? { basis: { basis, date, said }, why: null } : null;
    }
    default:
      return null;
  }
}

/** Judges a dated entry for an action, against what stands on it and what the calendar can count. */
// canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
export function clockJudged(
  eyes: Eyes,
  action: Action,
  entry: string | null,
  asked: C.ClockAsked,
  machine = false,
): Judged<Prepared, C.ClockRefused | C.TextMalformed> {
  const { state, ctx } = eyes;
  const says = judged(asked.says, ACTION_TEXT_MAX.note);
  if (!says.ok) return says;
  const read = basisGiven(eyes, asked.basis);
  if (read === null) return refuse("basis_malformed");
  const { basis } = read;
  const why = read.why === null ? null : judged(own(read.why), ACTION_TEXT_MAX.note);
  if (why !== null && !why.ok) return why;
  const stands = (id: string): boolean =>
    state.row(
      sql`SELECT 1 AS held FROM ${ENTRY} WHERE entry = ${id} AND action = ${action.id} AND taken_at IS NULL`,
    ) !== null;
  if (entry !== null && !stands(entry)) return refuse("entry_unknown");
  if (basis.basis === "other_side" && !stands(basis.said)) return refuse("entry_unknown");
  if (basis.basis !== "other_side") {
    const due = dueDate(state.given.time, ctx, basis.basis === "dependency" ? { ...basis, why: "-" } : basis);
    if (!due.ok) return refuse(due.code === "when_stale" ? "event_unknown" : due.code);
  }
  const law = asked.law;
  const isListed = law !== null && lawsHeld(state, action.id).includes(law);
  if (law === null ? basis.basis === "rule" && action.kind === RECORDS_REQUEST : !isListed)
    return refuse("law_missing");
  if (asked.proposed !== null && !proposedFor(eyes, action, null).some((one) => one.proposed === asked.proposed))
    return refuse("proposal_unknown");
  return accept({
    says: says.value,
    basis,
    why: why?.value ?? null,
    owedBy: asked.owedBy,
    law: law as LawKey | null,
    proposed: machine ? "machine" : asked.proposed === null ? null : "rule",
  });
}
const lawsHeld = (state: ActionState, action: string): readonly string[] =>
  state.rows(sql`SELECT law FROM ${LAW} WHERE action = ${action}`).map((row) => String(row.law));

/** Puts a dated entry judged on an action's clock. */
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
// canon:wg6f63 — A records request's next-stage due date lives on its correspondence entry
export function keepClock(
  { state, ctx }: Eyes,
  tx: Transaction,
  action: Action,
  entry: string | null,
  { says, basis, why, owedBy, law, proposed }: Prepared,
): { readonly id: ClockId; readonly act: ActionActId } {
  const at = state.instant();
  const id: ClockId = must(allocateId(tx, CLOCK_ID, Number(at.slice(0, 4)), null), "a dated entry's id");
  const kept = newAct(state);
  keepText(tx, action.id, kept, "says", says);
  if (why !== null) keepText(tx, action.id, kept, BASIS_WHY, why);
  runIn(
    tx,
    sql`INSERT INTO ${CLOCK} (clock, action, entry, act, basis, owed_by, law, proposed, by_actor, at, passed, look_at) VALUES (${id}, ${action.id}, ${entry}, ${kept}, ${canonicalJson(plain(basis))}, ${owedBy}, ${law}, ${proposed}, ${ctx.caller}, ${at}, 0, ${state.now()})`,
  );
  keepAct(state, tx, action, { did: "date_stated", act: kept, by: ctx.caller, at, part: "says", on: id });
  return { id, act: kept };
}

export const clockNow = (state: ActionState, id: string): Clock => {
  const row = state.row(sql`SELECT * FROM ${CLOCK} WHERE clock = ${id}`);
  if (row === null) throw new TypeError("action: a dated entry just written is not held");
  return clockRead(row);
};
/** One dated entry whole, with the duty told in its place. */
export async function clockWhole(eyes: Eyes, action: Action, id: string): Promise<ClockShown> {
  const clock = clockNow(eyes.state, id);
  return clockShown(new Sight(eyes, action.project), action, clock, await dutiesOf(eyes, action, [clock]));
}

export async function stateClockRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly action: string; readonly entry: string | null; readonly states: C.ClockAsked },
): Answer<{ readonly clock: ClockShown }, ActRefused | C.ClockRefused> {
  const done = await actOn(state, ctx, args.action, (tx, action, eyes) => {
    const read = clockJudged(eyes, action, args.entry, args.states);
    return read.ok ? accept({ action, id: keepClock(eyes, tx, action, args.entry, read.value).id }) : read;
  });
  if (!done.ok) return done;
  const { action, id } = done.value;
  return accept({ clock: await clockWhole(new Eyes(state, ctx), action, id) });
}

/** The dated entry a call may see, with its action. */
export function clockSeen(eyes: Eyes, id: unknown): { readonly clock: Clock; readonly action: Action } | null {
  const read = clockId(id);
  const row = read === null ? null : eyes.state.row(sql`SELECT * FROM ${CLOCK} WHERE clock = ${read}`);
  const action = row === null ? null : eyes.action(String(row.action));
  return row === null || action === null ? null : { clock: clockRead(row), action };
}

// canon:fjz8my — A date that was met is shown with the same care as one that was missed
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export async function settleClockRun(
  state: ActionState,
  ctx: CallContext,
  args: {
    readonly clock: string;
    readonly as: { readonly met: string } | { readonly waived: true } | { readonly open: true };
    readonly why: C.Wording | null;
  },
): Answer<{ readonly clock: ClockShown }, ActRefused | C.ClockUnknown | C.ClockSettled | C.DayMalformed> {
  type Codes = Barred | C.TextMalformed | C.ClockUnknown | C.ClockSettled | C.DayMalformed;
  const done = await act(state, ctx, (tx, eyes): Judged<{ action: Action; id: string }, Codes> => {
    const barred = actedOn(eyes, null);
    if (!barred.ok && barred.code !== "action_unknown") return barred;
    const seen = clockSeen(eyes, args.clock);
    if (seen === null) return refuse("clock_unknown");
    const acted = actedOn(eyes, seen.action.id);
    if (!acted.ok) return acted;
    const { clock, action } = seen;
    const reopens = "open" in args.as;
    if (reopens === (clock.settled === null)) return refuse("clock_settled");
    if ("met" in args.as && !isDayPast(state, args.as.met)) return refuse("day_malformed");
    const why = judgedOrNone(args.why, ACTION_TEXT_MAX.long);
    if (!why.ok) return why;
    if (why.value === null && !("met" in args.as)) return refuse("text_malformed");
    const kept = newAct(state);
    if (why.value !== null) keepText(tx, action.id, kept, "why", why.value);
    const settled = reopens ? null : "met" in args.as ? "met" : "waived";
    const metOn = "met" in args.as ? args.as.met : null;
    const whyAct = why.value === null ? null : kept;
    runIn(
      tx,
      sql`UPDATE ${CLOCK} SET settled = ${settled}, met_on = ${metOn}, why_act = ${whyAct}, look_at = ${reopens && !clock.passed ? state.now() : null} WHERE clock = ${clock.id}`,
    );
    keepAct(state, tx, action, {
      did: "date_settled",
      act: kept,
      by: ctx.caller,
      part: why.value === null ? null : "why",
      on: clock.id,
      was: { settled: clock.settled, metOn: clock.metOn, why: clock.whyAct },
    });
    return accept({ action, id: clock.id });
  });
  if (!done.ok) return done;
  return accept({ clock: await clockWhole(new Eyes(state, ctx), done.value.action, done.value.id) });
}

// ---- what a rule proposes ----

/** The dates the profiles' rules give for a kind, counted from where the member says, or from what the correspondence
 *  holds: the receipt of the last thing sent. */
// canon:x7ct7b — A clock entry computed from a profile is a proposal kept apart, and a member states every entry
// canon:pmgp2e — A deadline is proposed from a rule and adopted by a member, in one act, and none is invented
// canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
export function rulesCounted(
  eyes: Eyes,
  { kind, entity }: Pick<Action, "kind" | "entity">,
  from: { readonly at: When } | { readonly event: string } | null,
  entry: string | null,
): readonly C.ClockProposed[] {
  return rulesFor(eyes.state, kind).map(({ rule, label, starts, owedBy, atVenue }) => {
    const anchor = from ?? { at: { value: "../..", precision: "edtf", zone: "UTC" } };
    const basis = { basis: "rule", rule, anchor, office: atVenue ? { venue: kind } : entity } as DueAsk;
    // What is counted from nothing recorded says which start it wants.
    // canon:8ghvb1 — Undetermined is a first-class answer
    const wanting = {
      undetermined: true,
      code: "anchor_undetermined",
      why: { code: "anchor_open_end", fills: { starts: starts ?? "" } },
      basisKind: "rule",
      lawSet: true,
    };
    const due = from === null ? wanting : dueOf(eyes, basis);
    return {
      proposed: `rule:${rule}:${entry ?? ""}`,
      states: { says: label, basis: plain(basis), owedBy },
      due: plain<never>(due ?? wanting),
    };
  });
}
export function proposedFor(
  eyes: Eyes,
  action: Action,
  counted: { readonly at: When } | { readonly event: string } | null,
): readonly C.ClockProposed[] {
  const { state } = eyes;
  const sent = state.row(
    sql`SELECT entry FROM ${ENTRY} WHERE action = ${action.id} AND is_what = 'sent' AND taken_at IS NULL ORDER BY at_ms DESC, n DESC LIMIT 1`,
  );
  const entry = textOrNull(sent?.entry);
  const receipt =
    entry === null ? null : state.row(sql`SELECT at FROM ${RECEIPT} WHERE entry = ${entry} ORDER BY n DESC LIMIT 1`);
  const received = receipt === null ? null : { at: json<When>(receipt.at) };
  const stated = clocksOf(state, action.id).filter((one) => one.basis.basis === "rule");
  const starts = new Map(rulesFor(state, action.kind).map((one) => [one.rule, one.starts]));
  return rulesFor(state, action.kind)
    .map(({ rule }) => rule)
    .flatMap((rule) => {
      const known = ["received", "served", "filed"].includes(starts.get(rule) ?? "") ? received : null;
      const from = counted ?? known;
      const isStated = stated.some(
        ({ basis, entry: on }) =>
          basis.basis === "rule" && basis.rule === rule && (from === null || on === null || on === entry),
      );
      return isStated
        ? []
        : rulesCounted(eyes, action, from, entry).filter(({ states }) => Reflect.get(states.basis, "rule") === rule);
    });
}
export async function clocksProposedRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly action: string },
): Answer<{ readonly dates: readonly C.ClockProposed[] }, C.ActionUnknown> {
  const eyes = new Eyes(state, ctx);
  const action = eyes.action(args.action);
  return action === null ? refuse("action_unknown") : accept({ dates: proposedFor(eyes, action, null) });
}

// ---- lists ----

type Listed = { readonly clock: Clock; readonly action: Action };
/** Every dated entry of the actions the call may see, those of an action that has ended only where it is named. */
export function clocksSeen(
  eyes: Eyes,
  { project, action }: { readonly project: string | null; readonly action: string | null },
): readonly Listed[] {
  const { state } = eyes;
  const rows = state.rows(
    sql`SELECT c.*, a.project FROM ${CLOCK} c JOIN ${ACTION} a ON a.action = c.action WHERE (${project} IS NULL OR a.project = ${project}) AND ((${action} IS NULL AND a.state NOT IN ('resolved', 'abandoned')) OR a.action = ${action}) ORDER BY c.n`,
  );
  const actions = new Map<string, Action | null>();
  return rows.flatMap((row) => {
    const id = String(row.action);
    if (!actions.has(id)) actions.set(id, eyes.action(id));
    const held = actions.get(id);
    return held == null ? [] : [{ clock: clockRead(row), action: held }];
  });
}

// canon:4vgeqc — A missed date is shown as a question with its derivation until a member determines noncompliance
export async function clocksRun(
  state: ActionState,
  ctx: CallContext,
  args: {
    readonly project: string | null;
    readonly action: string | null;
    readonly owedBy: C.OwedBy | null;
    readonly stands: C.ClockStands | null;
    readonly after: string | null;
    readonly limit: number;
  },
): Answer<C.ActionPage<ClockShown>, C.ActionUnknown | "project_absent" | C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  if (args.project !== null && !eyes.project(args.project)) return refuse("project_absent");
  if (args.action !== null && eyes.action(args.action) === null) return refuse("action_unknown");
  const rows = clocksSeen(eyes, args).flatMap((listed): Placed<Listed>[] => {
    const { clock } = listed;
    if (args.owedBy !== null && clock.owedBy !== args.owedBy) return [];
    const due = dueOf(eyes, clock.basis);
    if (args.stands !== null && standsOf(state, clock, due) !== args.stands) return [];
    return [{ row: listed, order: [dueFigure(due), clock.n] }];
  });
  const { after, limit, ...list } = args;
  const asked = { after, most: limitOf(limit, ACTION_PAGE_MAX), newestFirst: false };
  return pageOf(state, ["clocks", plain(list)], asked, rows, async ({ clock, action }) =>
    clockShown(new Sight(eyes, action.project), action, clock, await dutiesOf(eyes, action, [clock])),
  );
}

// ---- reminders ----

// canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
// canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
export async function remindRun(
  state: ActionState,
  ctx: CallContext,
  args: { readonly clock: string; readonly on: string | null },
): Answer<{ readonly clock: ClockShown }, "not_a_session" | C.ClockUnknown | C.ClockSettled | C.DayMalformed> {
  if (!isSession(ctx)) return refuse("not_a_session");
  const eyes = new Eyes(state, ctx);
  const seen = clockSeen(eyes, args.clock);
  if (seen === null) return refuse("clock_unknown");
  const { clock, action } = seen;
  if (args.on !== null) {
    if (clock.settled !== null) return refuse("clock_settled");
    if (!isDayAhead(state, args.on)) return refuse("day_malformed");
  }
  state.write(ctx, (tx) => setReminder(tx, clock, ctx.caller, args.on));
  return accept({ clock: await clockWhole(eyes, action, clock.id) });
}
const setReminder = (tx: Transaction, clock: Clock, member: Actor, on: string | null): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${REMINDER} (clock, action, member, on_day) VALUES (${clock.id}, ${clock.action}, ${member}, ${on}) ON CONFLICT (clock, member) DO UPDATE SET on_day = excluded.on_day`,
  );

/** Keeps a reminder that a member had elsewhere on the action's entry due that day. */
// canon:xenz0n — One date gives one reminder
export function takeReminderIn(
  state: ActionState,
  tx: Transaction,
  ctx: CallContext,
  { action: id, due, member, on }: Parameters<typeof C.takeReminder>[3],
): ClockId | null {
  const action = actionHeld(state, id);
  if (action === null || !state.given.activeMember(member)) return null;
  if (action.project !== null && !state.given.joined(action.project, member)) return null;
  const eyes = new Eyes(state, ctx);
  const clock = clocksOf(state, id).find((one) => {
    if (one.settled !== null) return false;
    const at = dueOf(eyes, one.basis);
    return dueDay(state, at) === due && isOpen(standsOf(state, one, at));
  });
  if (clock === undefined) return null;
  const has = state.row(sql`SELECT 1 AS held FROM ${REMINDER} WHERE clock = ${clock.id} AND member = ${member}`);
  if (has === null) setReminder(tx, clock, member, on);
  return clock.id;
}

/** Whether an open action holds a day for a step in its own clock. */
// canon:xenz0n — One date gives one reminder
export const holdsDay = (eyes: Eyes, step: string, day: string): boolean =>
  eyes.state.rows(sql`SELECT action FROM ${ACTION} WHERE step = ${step}`).some(({ action: id }) => {
    const action = eyes.action(String(id));
    if (action === null || isEnded(action.state)) return false;
    return clocksOf(eyes.state, action.id).some((clock) => {
      if (clock.settled !== null) return false;
      const due = dueOf(eyes, clock.basis);
      return dueDay(eyes.state, due) === day && isOpen(standsOf(eyes.state, clock, due));
    });
  });

/** The instant to look at a pending date again: once the last day it may be has passed; or within a day, where what it
 *  is counted from may move or can't be told. */
export function lookAgain(state: ActionState, basis: ClockBasis, due: DueDate | null): number {
  const last = due === null ? null : endsOf(due)?.[1];
  const soon = state.now() + DAY_MS;
  if (last == null) return soon;
  const at = Math.max(Date.parse(edgesOf(state, dayIn(state, last)).to), state.now() + HOUR_MS);
  const moves = basis.basis === "dependency" || (basis.basis === "rule" && "event" in basis.anchor);
  return moves ? Math.min(at, soon) : at;
}
