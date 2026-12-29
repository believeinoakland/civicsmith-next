// Whether what a date is owed by has ended before its day, worked out at each read. `substrate/obligations` is the one
// judge of whether a norm has ended (`normEnded`), and here is the one answer to which norm a date rests on.
import {
  type ObligationFields,
  type ObligationId,
  type Occurrence,
  obligationOf,
  startedBy,
} from "@civicsmith/substrate-obligations";
import type * as C from "../contract.ts";
import { type Days, theDay, toSecond } from "./days.ts";
import type { Eyes } from "./eyes.ts";
import type { HeldClock } from "./held.ts";
import { daysDue } from "./stands.ts";
import { must } from "./values.ts";

/** What is asked of a date, stated or only proposed. */
export type Resting = Pick<HeldClock, "action" | "entry" | "basis" | "law">;
type Ended = C.DateSourceEnded;
/** The norm or order that a duty rests on, and the portion where it names one. */
type Rests = Extract<ObligationFields["source"], { readonly norm: unknown }>;

/** The name under which the root registers `requestsSent` of `slice/action-keeping`: what the team sent, by which a duty
 *  to answer it starts. */
export const SENT = "requests_sent";

/** The adopted duties of which a date is an occurrence: those that stand, that the call may see, that what the team sent
 *  set running, and that fall due on the same day. What can't be read is no such duty. */
// canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
export function dutiesOn(
  eyes: Eyes,
  date: Resting,
  due: Days,
): readonly { readonly obligation: ObligationId; readonly rests: Rests | null; readonly occurrence: Occurrence }[] {
  const { state, ctx } = eyes;
  const sending = sendingOf(eyes, date);
  if (sending === null) return [];
  const { obligations } = state.given;
  const { started } = must(
    startedBy(obligations, ctx, SENT, sending, toSecond(state.instant())),
    "what a sending started",
  );
  return started.flatMap(({ obligation, occurrence }) => {
    const its = daysDue(occurrence.due as Parameters<typeof daysDue>[0]);
    if (its === null || its.first !== due.first || its.last !== due.last) return [];
    // One withdrawn is still what the sending started, and tells nobody of anything.
    const duty = obligationOf(obligations, ctx, obligation, state.today());
    if (!duty.ok || duty.value.withdrawn !== null) return [];
    const { source } = duty.value.fields;
    return [{ obligation, rests: "norm" in source ? source : null, occurrence }];
  });
}
/** The sending a rule's date is counted from: the one that carries it, else the one received or sent on its first day. */
function sendingOf(eyes: Eyes, { action, entry, basis }: Resting) {
  if (basis.basis !== "rule") return null;
  const sent = eyes.entries(action).filter((one) => one.is === "sent" && one.stands);
  if (entry !== null) return sent.find((one) => one.entry === entry)?.entry ?? null;
  const from = "at" in basis.anchor ? theDay(basis.anchor.at) : null;
  return (from === null ? undefined : sent.find((one) => theDay((one.receipt ?? one).at) === from))?.entry ?? null;
}

/** That the law a date rests on ended before the first day the date may fall on, and has by today, or `null` where it had
 *  not or that can't be told, so that a doubt takes no date away (the contract's rule: a date whose law ended). */
// canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
// canon:xpbt1b — What would fall due after its source ended is no longer owed
export function endedOf(eyes: Eyes, date: Resting, days: Days | null): Ended | null {
  const isSet = date.basis.basis === "rule";
  if (days === null || (date.law === null && !isSet)) return null;
  const { laws = [] } = eyes.action(date.action) ?? {};
  if (date.law !== null) {
    const norm = laws.find(({ law }) => law === date.law)?.norm ?? null;
    if (norm !== null) return eyes.ended(norm, days.first);
  } else {
    // One that names none may rest on any of them, so it goes only once all have ended, with the last to.
    const each = laws.map(({ norm }) => (norm === null ? null : eyes.ended(norm, days.first)));
    const over = each.filter((one) => one !== null).sort((a, b) => (a.lastDay < b.lastDay ? -1 : 1));
    if (laws.length > 0 && over.length === laws.length) return over.at(-1) ?? null;
    if (laws.some(({ norm }, at) => norm !== null && each[at] === null)) return null;
  }
  // The norm isn't held on the action's list: an adopted duty that is the same date may name it.
  if (!isSet || eyes.dutiesEnded().length === 0) return null;
  const duties = dutiesOn(eyes, date, days);
  const over = duties.flatMap(({ rests, occurrence: { derivation } }) =>
    rests === null || derivation.sourceEnded === undefined ? [] : [{ rests, by: derivation.sourceEnded }],
  );
  const [one] = over;
  if (one === undefined || over.length < duties.length) return null;
  const { norm, path: portion } = one.rests;
  if (portion === null) return { norm, ...one.by };
  // A portion that ended only as the whole law did is told as the law.
  const whole = eyes.ended(norm, days.first);
  return whole !== null && whole.lastDay <= one.by.lastDay ? whole : { norm, portion, ...one.by };
}
