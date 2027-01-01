// What the cases of a figure and its event do again and again.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type EventId, holdEvent, recordDatedFacts } from "@civicsmith/substrate-time";
import { moneyLane, readFact, tieToEvent } from "../../contract.ts";
import { inquiry, looked, onPage, value, type World, wrote } from "./support.ts";

export const tie = (w: World, of: string, to: string, ctx: CallContext = w.ctx.ann) =>
  wrote(w, tieToEvent, { fact: of, event: to, tied: true }, ctx);
export const part = (w: World, of: string, from: string) =>
  wrote(w, tieToEvent, { fact: of, event: from, tied: false });

/** What is read of a figure that concerns the contract: what it concerns, what was said of each event and by whom, whether
 *  its day was withdrawn, and the day that the money lane gives it. */
export async function read(w: World, of: string, contract: string, ctx: CallContext = w.ctx.ann) {
  const { fact: held, ties } = await looked(w, readFact, { fact: of }, ctx);
  const lane = value(moneyLane(w.money)(ctx, { over: [contract as Id<string>], from: null, to: null }));
  return {
    concerns: held.concerns,
    ties: ties.map((one) => [one.event, one.tied, one.by]),
    dayWithdrawn: held.dayWithdrawn ?? false,
    days: lane.map((one) => one.when?.value ?? null),
  };
}

/** A payment held from a day that a document states, so that it is seen with that document. */
export async function paidBy(w: World, doc: string, day: string): Promise<EventId> {
  const [dated] = await wrote(w, recordDatedFacts, {
    document: doc,
    requestedBy: inquiry(w, true, [doc]),
    facts: [{ passage: onPage(doc), kind: "meeting", value: day, method: "a member's reading", grade: "B" }],
  });
  const attestation = { datedFact: dated?.id, passage: null };
  const held = { kind: "payment", status: "scheduled", where: null, concerns: [], within: null };
  return (await wrote(w, holdEvent, { ...held, attestation })).id;
}
