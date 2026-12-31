// A duty of an office that an event was said to have met, for the cases of what a case says of such a connection.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import {
  declareObligation,
  matchOccurrence,
  OBLIGATIONS_PACKAGE,
  obligationKinds,
  occurrencesOf,
} from "@civicsmith/substrate-obligations";
import { at, SECOND, value, type World } from "@civicsmith/world";
import { everyDimension } from "@civicsmith/world/kernel-dimension";
import { obligationsOf } from "@civicsmith/world/substrate-obligations";

const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });
/** A duty of an office to inspect its piers once, under a norm or what else is said; or a power to let that be. */
export const dutyOf = async (
  w: World,
  port: string,
  norm: string,
  given: object = { source: { kind: "norm", norm, path: null } },
): Promise<Id<"DUT">> =>
  (
    await w.done("ann", declareObligation, {
      clause: "each year",
      fields: {
        modality: "duty",
        obligor: port,
        obligee: null,
        actingFor: null,
        performance: { act: "Inspect every pier", moneyFacts: [], reaches: [] },
        commitsTo: null,
        trigger: { kind: "date", date: day("2026-11-01") },
        due: { basis: "window", date: day("2026-12-01") },
        exceptions: [],
        enforcer: null,
        observers: [],
        matter: null,
        reported: [],
        delegation: null,
        reviews: null,
        focus: null,
        ...given,
      },
    } as never)
  ).obligation as never;
/** Has a member say that an event met a duty's one occurrence. */
export const matched = async (w: World, obligation: string, event: string) =>
  await w.done("ann", matchOccurrence, {
    ...{ obligation, occurrence: await occurrenceOf(w, obligation), event, exception: null, payment: null },
    reason: "It is the one visit of the year.",
  });
/** The connection that the record derives now of a duty that was met, or a power that was used, as a leg names it. */
export async function derivedOf(w: World, obligation: string, is: "metBy" | "usedIn"): Promise<object> {
  await w.pass(SECOND);
  const relationship = obligationKinds(obligationsOf(w))[is];
  const ask = { node: obligation, kinds: [relationship], at: at(w.clock.now()), after: null, limit: 10 } as const;
  const owner = OBLIGATIONS_PACKAGE.name;
  const { items } = value(neighbours(everyDimension(w), await w.as("ann"), owner, ask as never));
  const [one = assert.fail("nothing is derived of it")] = items;
  return { kind: "derived_connection", id: one.id, relationship, from: one.from, to: one.to, ...one.derivation };
}
/** The one occurrence of a duty. */
export async function occurrenceOf(w: World, obligation: string): Promise<string> {
  const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
  const all = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
  const [first] = (all as unknown as { readonly occurrences: readonly { readonly key: string }[] }).occurrences;
  return first?.key ?? assert.fail("the duty has no occurrence");
}
