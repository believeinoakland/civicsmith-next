// What the record's flag on a question tells of an event whose day a paper limited to another project moved: whoever may
// see the paper is told, and nobody else. Ann works in every project, Cy in the second alone, and Bo not in it.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { LegTarget } from "@civicsmith/slice-basis";
import { matchOccurrence, OBLIGATIONS_PACKAGE, obligationKinds } from "@civicsmith/substrate-obligations";
import { askForDate, attest, chooseGoverning, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { flagOf } from "../../contract.ts";
import { at, type CallerName, DUES, value } from "./callers.ts";
import { begin } from "./duty.ts";
import { para } from "./support.ts";

const day = (on: string) => ({ value: on, precision: "day", zone: "America/Los_Angeles" });

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  // canon:cqpe2q — A cascade flags every direct dependent
  "a day that a hidden paper moved is told under the flag to whoever may see that paper, and one that an open paper moved to all":
    async (state, env) => {
      const t = await begin(state, env);
      const { id: event } = await t.done("ann", holdEvent, {
        ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null },
        attestation: { testimony: { basis: "The clerk said so.", date: day("2026-12-20") } },
      } as never);
      const { obligation, occurrence } = t.target as Extract<LegTarget, { readonly kind: "occurrence" }>;
      const met = { obligation, occurrence, event, exception: null, payment: null };
      await t.done("ann", matchOccurrence, { ...met, reason: "It is that posting." });
      await t.pass(1000);
      const { metBy } = obligationKinds(t.w.obligations);
      const ask = { node: obligation, kinds: [metBy], at: at(t.w.clock.now()), after: null, limit: 10 } as const;
      const derived = neighbours(t.w.dimensions, await t.w.as("ann"), OBLIGATIONS_PACKAGE.name, ask as never);
      const [one = assert.fail("nothing is derived of it")] = value(derived).items;
      const { from, to, id: name, derivation } = one;
      const { id: question } = await t.asked("Was the lease posted?");
      const by = { kind: "derived_connection", id: name, relationship: metBy, from, to, ...derivation };
      await t.cited(question, t.cites(by as never));

      const told = async (who: CallerName) =>
        (value(flagOf(t.w.reading, await t.w.as(who), question))?.events ?? []).map(({ cause, seen, through }) => [
          cause,
          seen,
          through.length,
        ]);
      assert.deepEqual(await told("ann"), []);
      const says = async (on: string, limitedTo: Id<string> | null) => {
        await t.pass(1000);
        const paper = await t.paper(`It was on ${on}.\n`, `https://port.example.org/${on}`);
        if (limitedTo !== null) await t.limit(paper, [limitedTo]);
        const passage = { document: paper, extent: para(0) };
        const read = { passage, kind: "meeting", value: day(on), method: "typed" };
        const { id: datedFact } = await t.done("ann", askForDate, read as never);
        const { attestations } = await t.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
        const attestation = String(attestations.at(-1)?.id);
        await t.done("ann", chooseGoverning, { event, attestation, reason: "It was written later." });
        await t.settle();
      };

      await says("2026-12-27", DUES);
      for (const who of ["ann", "cy"] as const)
        assert.ok(
          (await told(who)).some(([cause, seen, legs]) => cause === "date_moved" && seen === true && legs === 1),
          who,
        );
      const hidden = await told("bo");
      assert.ok(hidden.length > 0 && hidden.every(([, seen, legs]) => seen === false && legs === 0));

      await says("2026-12-29", null);
      const open = await told("bo");
      assert.deepEqual(open.slice(0, hidden.length), hidden, "what the hidden paper moved stays untold");
      assert.ok(open.slice(hidden.length).some(([, seen, legs]) => seen === true && legs === 1));
    },
});
