// Keys by which a package above that keeps what `standsOn` answered asks here who was told something that no id tells. A
// key has ids, a cause and an instant alone, no name and no day, since it stays wherever it was kept.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { MoneyFactId } from "@civicsmith/substrate-money";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import type { EvidenceAsk, ObligationId } from "../contract.ts";
import { fieldsOf, seenHeld } from "./held.ts";
import { ofEvent } from "./named.ts";
import { dueOf, evidenceFor, type Measured, matchSeen, ruleOf } from "./occurrences.ts";
import { canonical, isObject } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";

/** A payment as it was matched: whoever could read each of its figures then. */
type PaymentKey = { readonly payment: readonly string[]; readonly at: string };
/** A calculation held against the occurrence that an event set off, and what makes it stale: whoever it is stale to by that. */
type StaleKey = {
  readonly obligation: string;
  readonly event: string;
  readonly source: string;
  readonly calculation: string;
  readonly by: string;
};

export const paymentKey = (payment: readonly string[], at: string): string =>
  canonical({ payment: [...payment].sort(), at } satisfies PaymentKey);

export const staleKey = (
  obligation: string,
  event: string,
  { source, calculation }: Pick<Measured, "source" | "calculation">,
  by: string,
): string => canonical({ obligation, event, source, calculation, by } satisfies StaleKey);

const isPayment = (key: object): key is PaymentKey =>
  "payment" in key && Array.isArray(key.payment) && "at" in key && typeof key.at === "string";
const isStale = (key: object): key is StaleKey =>
  (["obligation", "event", "source", "calculation", "by"] as const).every(
    (name) => typeof (key as Partial<StaleKey>)[name] === "string",
  );

function parsed(key: string): object | null {
  try {
    const value: unknown = JSON.parse(key);
    return isObject(value) ? value : null;
  } catch {
    return null;
  }
}

/** Whether the calculation is stale to the call by that, or was; or is by something that it is told of without what it is,
 *  as the scheduler is of what concerns everybody. A duty rewritten since, so that the event sets it off no more, says
 *  nothing of it. Among the calculations held against the duty there may be one over a table that rests on this very key:
 *  whether the call sees that one is asked by the key again, and is then answered no, since it says nothing of this one,
 *  which was there before the table. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
function isStaleTo(state: ObligationsState, ctx: CallContext, key: StaleKey): boolean {
  const asked = canonical([key.source, key.calculation, key.by, ctx.sight]);
  if (state.askedStale.has(asked)) return false;
  state.askedStale.add(asked);
  try {
    return isStaleBy(state, ctx, key);
  } finally {
    state.askedStale.delete(asked);
  }
}

function isStaleBy(state: ObligationsState, ctx: CallContext, key: StaleKey): boolean {
  const held = seenHeld(state, ctx, key.obligation);
  const { trigger, resting } = held === null ? { trigger: null, resting: null } : ofEvent(state, ctx, held, key.event);
  if (held === null || trigger === null) return false;
  const fields = fieldsOf(held);
  const obligation = key.obligation as ObligationId;
  const { due } = dueOf(state, ctx, fields, trigger, resting);
  const { evidence } = evidenceFor(state, ctx, {
    ...{ obligation, version: Number(held.row.version), trigger, rule: ruleOf(fields) },
    occurrence: occurrenceKeyOf(obligation, trigger.kind, trigger.ref),
    due: due as unknown as EvidenceAsk["due"],
  });
  return evidence.some(
    ({ source, calculation, stalings = [] }) =>
      source === key.source &&
      calculation === key.calculation &&
      stalings.some(({ by, stands }) => by === key.by || (by === null && stands)),
  );
}

/** Whether the call is one of those that a key is for; of no key of this package, never. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function keySeenRead(state: ObligationsState, ctx: CallContext, key: string): boolean {
  const read = parsed(key);
  if (read === null) return false;
  if (isPayment(read))
    return matchSeen(state, ctx, {
      event: null,
      payment: read.payment as readonly MoneyFactId[],
      at: read.at as Instant,
    });
  return isStale(read) && isStaleTo(state, ctx, read);
}
