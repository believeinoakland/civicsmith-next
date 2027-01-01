// That a connection under a finding is undone by a paper that only some may see: to whom it is a cause, and who is told
// that it was closed. Ann works in every project, Cy in the second alone, Bo in the first.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { neighbours } from "@civicsmith/kernel-dimension";
import {
  declareObligation,
  matchOccurrence,
  OBLIGATIONS_PACKAGE,
  obligationKinds,
  occurrencesOf,
} from "@civicsmith/substrate-obligations";
import { askForDate, attest, chooseGoverning, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, type CallerName, value } from "./callers.ts";
import { asked, concluded, looksAgain, rest, told } from "./support.ts";
import { DUES, type World, world } from "./world.ts";

const day = (on: string) => ({ value: on, precision: "day", zone: "America/Los_Angeles" });

/** A finding that rests on an event having met a duty, as the record connects the two; and the event. */
async function begin(w: World) {
  const port = await w.entity("office", "the harbor office");
  const { obligation } = await w.done("ann", declareObligation, {
    clause: "by the first of February",
    fields: {
      ...{ modality: "duty", obligor: port, obligee: null, actingFor: null, commitsTo: null },
      performance: { act: "Post the lease", moneyFacts: [], reaches: [] },
      source: { kind: "dependency", why: "The audit needs it." },
      trigger: { kind: "date", date: day("2026-11-01") },
      due: { basis: "window", date: day("2027-02-01") },
      ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [] },
      ...{ delegation: null, reviews: null, focus: null },
    },
  } as never);
  const asOf = `${new Date(w.clock.now()).toISOString().slice(0, 19)}Z`;
  const { occurrences } = await w.done("ann", occurrencesOf, { obligation, asOf, from: null, to: null });
  const occurrence = occurrences[0]?.key ?? assert.fail("the duty has no occurrence");
  const { id: event } = await w.done("ann", holdEvent, {
    ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null },
    attestation: { testimony: { basis: "The clerk said so.", date: day("2026-12-20") } },
  } as never);
  const met = { obligation, occurrence, event, exception: null, payment: null };
  await w.done("ann", matchOccurrence, { ...met, reason: "It is that posting." });
  await w.pass(1000);
  const { metBy } = obligationKinds(w.more.obligations);
  const ask = { node: obligation, kinds: [metBy], at: at(w.clock.now()), after: null, limit: 10 } as const;
  const { items } = value(neighbours(w.dimensions, await w.as("ann"), OBLIGATIONS_PACKAGE.name, ask as never));
  const [{ from, to, id, derivation } = assert.fail("nothing is derived of it")] = items;
  const question = await asked(w, "Was the lease posted?");
  const target = { kind: "derived_connection", id, relationship: metBy, from, to, ...derivation };
  await rest(w, question, { target } as never);
  await concluded(w, question, "The lease was posted");
  await w.settle();
  return { question, event };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
  "that a hidden paper undid a connection is a cause, and closed, to whoever may see it, and an open one is a cause anew":
    async (state, env) => {
      const w = await world(state, env);
      const { question, event } = await begin(w);
      const says = async (on: string, isHidden: boolean) => {
        await w.pass(DAY);
        const paper = await w.read(`It was on ${on}, as of ${w.today()}.\n`);
        if (isHidden) await w.limit(paper, [DUES]);
        const passage = await w.passage(paper);
        const read = { passage, kind: "meeting", value: day(on), method: "typed" };
        const { id: datedFact } = await w.done("ann", askForDate, read as never);
        const { attestations } = await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
        const attestation = String(attestations.at(-1)?.id);
        await w.done("ann", chooseGoverning, { event, attestation, reason: "It was written later." });
        await w.settle();
      };
      const undone = async (who: CallerName) => (await told(w, question, who)).codes.includes("underived");
      const closed = async (who: CallerName) =>
        (await told(w, question, who)).closed.some(({ cause }) => cause.why === "underived");

      // By the day as of which the connection was derived, neither day had come.
      await says("2026-12-27", true);
      assert.deepEqual([await undone("ann"), await undone("cy")], [true, true]);
      assert.deepEqual((await told(w, question, "bo")).codes, []);
      await looksAgain(w, question, "The notice came first.");
      assert.deepEqual([await undone("ann"), await undone("cy")], [false, false]);
      assert.deepEqual([await closed("ann"), await closed("cy"), await closed("bo")], [true, true, false]);

      await says("2026-12-29", false);
      assert.deepEqual([await undone("ann"), await undone("bo")], [true, true]);
      assert.equal(await closed("bo"), false, "nor is it told then that somebody looked at it before");
      await looksAgain(w, question, "It was not met.");
      assert.deepEqual([await undone("bo"), await closed("bo")], [false, true]);
    },
});
