// Writing: what is added of a date, by an act of a member's. Each joins an open transaction and waits for nothing.
import { canonicalJson, type Id, type Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, type OffendingItems } from "@civicsmith/kernel-ops";
import { allocateId, append, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  ACTION_TEXT_MAX,
  type ActionId,
  type ActRefused,
  kindNow,
  type Reason,
  type Wording,
} from "@civicsmith/slice-action";
import { kindHeld, normOf } from "@civicsmith/substrate-norms";
import { keptAt } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { basisKnown, byKey, citesOutside, judgeBasis, namedIn, ofLawItself } from "./basis.ts";
import { CLOCK_ID } from "./declare.ts";
import { Eyes } from "./eyes.ts";
import { clocksOf, SLOTS } from "./held.ts";
import { datesProposed } from "./proposed.ts";
import { givenIn } from "./stands.ts";
import { actRefused, keep, runIn, type State } from "./state.ts";
import { CLOCK, DEED, FEED, WORDS } from "./tables.ts";
import { accept, asJson, type Field, inField, must, refuse } from "./values.ts";

// ---- one act ----

/** An act's id: its package, its place among the acts on the action's dates, so that acts of one instant are told in the
 *  order done, and what makes it the only one. Whoever sees one sees the action, and all its acts with it but those told
 *  to one project alone, or by what a run had read, and that a date passed (`isPassingTold`), which are not counted, so
 *  that no gap tells of them. */
function newAct(state: State, before: number): string {
  const bytes = new Uint8Array(16);
  state.given.randomness.fill(bytes);
  const drawn = [...bytes].map((one) => one.toString(16).padStart(2, "0")).join("");
  return `action-dates.${String(before + 1).padStart(8, "0")}.${drawn}`;
}
/** One act on a date as it is written: its line in the history and its place in the feed. It answers the act's id. */
export function did(
  state: State,
  tx: Transaction,
  by: CallContext | null,
  at: {
    readonly action: string;
    readonly clock: string | null;
    readonly project?: string | null;
    readonly proposal?: string | null;
    readonly asideBy?: string | null;
  },
  deed: {
    readonly did: C.DateChanged["did"];
    readonly as?: "met" | "waived" | "open";
    readonly day?: string | null;
    readonly wrote?: string | null;
    readonly papers?: readonly string[] | null;
    /** The event that a date is counted from, which its member is to be told of by it from then on (`keptAt`). */
    readonly event?: Id<string> | null;
  },
): string {
  const [{ before = 0 } = {}] = runIn(
    tx,
    sql`SELECT count(*) AS before FROM ${DEED} WHERE action = ${at.action} AND project IS NULL AND proposal IS NULL AND did <> 'date_passed'`,
  );
  const act = newAct(state, Number(before));
  const now = state.instant();
  const of = deed.event ?? null;
  const kept = of === null || by === null ? now : keptAt(state.given.time, by, [of], now);
  must(
    append(tx, DEED, {
      ...{ act, action: at.action, clock: at.clock, did: deed.did, as_what: deed.as ?? null, day: deed.day ?? null },
      ...{ by_actor: by?.caller ?? null, at: kept, wrote: deed.wrote ?? null },
      ...{ project: at.project ?? null, proposal: at.proposal ?? null, aside_by: at.asideBy ?? null },
      day_by: deed.papers == null ? null : canonicalJson([...new Set(deed.papers)].sort()),
    }),
    "a line of the history",
  );
  const position = Number(state.kept("position") ?? 0) + 1;
  keep(tx, "position", position);
  runIn(tx, sql`INSERT INTO ${FEED} (position, act, action) VALUES (${position}, ${act}, ${at.action})`);
  return act;
}
export const put = (tx: Transaction, action: string, act: string, slot: string, { words, drafted }: Wording): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${WORDS} (act, slot, action, words, drafted) VALUES (${act}, ${slot}, ${action}, ${words}, ${drafted === null ? null : JSON.stringify(drafted)})`,
  );

/** Why words can't be kept, or `null`: they are blank, or longer than the bound. */
export function wordsRefused(field: Field, { words }: Wording, bound: number) {
  const size = [...words].length;
  if (words.trim() === "") return refuse("text_malformed", inField(field));
  return size > bound ? refuse("text_malformed", inField(field, { size, bound })) : null;
}

// ---- stating a date ----

/** Whether a norm that a law of the list names is a law or an order: of a kind that may impose. */
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
function isLaw(eyes: Eyes, norm: Parameters<typeof normOf>[2] | null): boolean {
  if (norm === null) return false;
  const { norms } = eyes.state.given;
  const held = normOf(norms, eyes.ctx, norm);
  return held.ok && kindHeld(norms, held.value.kind)?.imposes === true;
}

type Judged = {
  readonly basis: C.ClockBasis;
  readonly project: Id<string> | null;
  readonly step: string | null;
};
type Stating = {
  readonly action: string;
  readonly entry: string | null;
  readonly states: C.ClockAsked;
};
/** Judges all that a dated entry states of an action the call sees, as it reads now, and writes nothing: for a statement,
 *  and for one that is only proposed. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
export function judgeStating(
  eyes: Eyes,
  { action: id, entry, states }: Stating,
): Outcome<Judged, Exclude<C.ClockRefused, "proposal_unknown"> | "action_unknown" | "text_malformed", OffendingItems> {
  const action = eyes.action(id);
  if (action === null) return refuse("action_unknown");
  /** An entry of this action that stands. */
  const stands = (one: string): boolean => {
    const held = eyes.entry(one);
    return held !== null && held.action === id && held.stands;
  };
  if (entry !== null && !stands(entry)) return refuse("entry_unknown", inField("entry"));
  const says = wordsRefused("says", states.says, ACTION_TEXT_MAX.note);
  if (says !== null) return says;
  const judged = judgeBasis(eyes, states.basis);
  if (!judged.ok) return judged;
  const basis = judged.value;
  const { said } = namedIn(basis);
  if (said !== null && !stands(said)) return refuse("entry_unknown", inField("said"));
  // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
  const law = action.laws.find((one) => one.law === states.law) ?? null;
  const ofRequest = kindNow(eyes.state.given.actions, action.kind)?.own === "records_request";
  if (law === null && (states.law !== null || ofLawItself(basis) || (byKey(basis) && ofRequest)))
    return refuse("law_missing", inField("law"));
  if (ofLawItself(basis) && !isLaw(eyes, law?.norm ?? null)) return refuse("day_not_of_law", inField("law"));
  return accept({ basis, project: action.project, step: action.step });
}
/** Whether the passage that a basis cites was found not to give its day. Where that can't be told now, it goes by what was
 *  found of the same passage and day on the same action, since a date is corrected by stating it again; and, where the
 *  action has no such date, by what was found before there was one (`registerDaysMissing`). Else an old finding would
 *  stand against a date whose day was found there since. */
// canon:8ghvb1 — Undetermined is a first-class answer
function isDayMissing(state: State, action: string, basis: C.ClockBasis): boolean {
  const given = givenIn(state, basis);
  if (given !== null || !("cites" in basis)) return given === false;
  const keyOf = (one: C.ClockBasis): string | null =>
    "cites" in one ? canonicalJson(asJson([one.cites, one.basis === "rule" ? one.anchor.at : one.date])) : null;
  const its = keyOf(basis);
  const same = clocksOf(state, action).filter((one) => keyOf(one.basis) === its);
  if (same.length > 0) return same.some((one) => one.dayMissing);
  return state.missing?.(action as ActionId).some((one) => keyOf(one) === its) ?? false;
}
/** Puts a date on an action's clock within an open transaction, as `stateClock` promises: it judges all of it there, the
 *  action's laws as they read in that transaction among it, and writes all or nothing. `from` says who proposed it, where
 *  a proposal held apart is taken up; else it is a rule's date, or a member's own statement. */
export function stateIn(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { from, ...asked }: Stating & { readonly from?: "machine" | "member" },
): Outcome<C.ClockId, ActRefused | C.ClockRefused, OffendingItems> {
  const { action: id, entry, states } = asked;
  const refused = actRefused(state, ctx, id);
  if (refused !== null) return refuse(refused);
  const eyes = new Eyes(state, ctx);
  const judged = judgeStating(eyes, asked);
  if (!judged.ok) return judged;
  const { project, step } = judged.value;
  const basis = basisKnown(eyes, judged.value.basis);
  const outside = citesOutside(eyes, basis);
  if (outside !== null) return outside;
  const names = namedIn(basis);
  if (states.proposed !== null && !datesProposed(eyes, id)?.some((one) => one.proposed === states.proposed))
    return refuse("proposal_unknown", inField("proposed"));

  const clock = must(allocateId(tx, CLOCK_ID, new Date(state.given.clock.now()).getUTCFullYear(), null), "a date's id");
  const act = did(state, tx, ctx, { action: id, clock }, { did: "date_stated", wrote: SLOTS.says, event: names.event });
  put(tx, id, act, SLOTS.says, states.says);
  const { why = null, ...kept } = basis as C.ClockBasis & { readonly why?: string };
  if (why !== null) put(tx, id, act, SLOTS.because, { words: why, drafted: null });
  must(
    append(tx, CLOCK, {
      ...{ clock, action: id, project, act, entry, basis: JSON.stringify(kept) },
      ...{ said: names.said, document: names.document, event: names.event, owed_by: states.owedBy, law: states.law },
      ...{ proposed: from ?? (states.proposed === null ? null : "rule"), takes_up: states.proposed, step },
      day_missing: isDayMissing(state, id, basis) ? 1 : null,
    }),
    "a date's row",
  );
  return accept(clock);
}

/** Records how a date ended, or that it is open again, with why where the member said. */
export function settleIn(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  at: { readonly action: ActionId; readonly clock: C.ClockId },
  as: "met" | "waived" | "open",
  day: string | null,
  why: Reason | null,
): void {
  const act = did(state, tx, ctx, at, { did: "date_settled", as, day, wrote: why === null ? null : SLOTS.why });
  if (why !== null) put(tx, at.action, act, SLOTS.why, why);
}
