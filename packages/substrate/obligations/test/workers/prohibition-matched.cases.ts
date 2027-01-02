// What Explore says of an event that a member matched to a prohibition, beside one matched to a duty of the same day.
import assert from "node:assert/strict";
import { neighbours, rederive } from "@civicsmith/kernel-dimension";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { matchOccurrence, OBLIGATIONS_PACKAGE, obligationKinds } from "../../contract.ts";
import { at, day, declared, entity, event, fields, norm, value, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  "an event matched to a prohibition isn't called what met it, from either end, nor derived again as that": async (
    s,
  ) => {
    const w = await world(s);
    at(w, "2026-03-20T12:00:00Z");
    const clerk = await entity(w);
    const meeting = (await event(w, "meeting", "2026-02-02", [clerk])).id;
    const filing = (await event(w, "filing", "2026-02-16", [clerk])).id;
    const n = await norm(w);
    const matched = async (modality: string) => {
      const trigger = { kind: "event", eventKind: "meeting", entity: clerk };
      const due = { basis: "window", date: day("2026-02-20") };
      const held = await declared(w, fields(clerk, n, { modality, trigger, due }));
      const occurrence = occurrenceKeyOf(held, "event", meeting);
      const match = { obligation: held, occurrence, event: filing, exception: null, payment: null };
      await wrote(w, matchOccurrence, { ...match, reason: "It was filed." });
      return held;
    };
    const [duty, barred] = [await matched("duty"), await matched("prohibition")];
    const { metBy } = obligationKinds(w.obligations);
    const from = (node: string) => {
      const ask = { node: node as Id<string>, kinds: [metBy], at: "2026-03-21T00:00:00Z" as Instant };
      return value(neighbours(w.reader, w.ctx.ann, OBLIGATIONS_PACKAGE.name, { ...ask, after: null, limit: 10 })).items;
    };
    const [met = assert.fail("the duty was met")] = from(duty);
    assert.deepEqual([from(barred), from(filing)], [[], [met]]);
    assert.ok(met.derivation !== undefined);
    const again = { kind: metBy, to: met.to, derivation: met.derivation };
    const derived = (of: string) =>
      value(rederive(w.reader, w.ctx.ann, OBLIGATIONS_PACKAGE.name, { ...again, from: of as Id<string> }));
    assert.deepEqual([derived(duty), derived(barred)], [met, null]);
  },
});
