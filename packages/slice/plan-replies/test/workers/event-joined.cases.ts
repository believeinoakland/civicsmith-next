// A proposed option with a date that is counted from an event which was joined to another since.
import assert from "node:assert/strict";
import { type OptionProposal, openPlan } from "@civicsmith/slice-plans";
import { askForDate, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { optionProposals, proposeOption } from "../../contract.ts";
import { world, ZONE } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a proposal with a date counted from a hidden event stays withheld once that is joined to an open one": async (
    state,
    env,
  ) => {
    const { w } = world(state, env);
    const { question } = await oneOfEach(w);
    const title = { words: "Have the leases published", drafted: null };
    const matters = [{ about: { question, infraction: true }, arose: null }];
    const { plan } = await w.done("ann", openPlan, { project: TIPS, title, matters });
    const [matter] = plan.about;
    assert.ok(matter);
    const { document } = await bring(w, "The board meets on the 29th.", { limitedTo: [DUES] });
    const passage = { document, extent: paragraph(0) };
    const on = { value: "2026-12-29", precision: "day", zone: ZONE } as const;
    const { id: datedFact } = await w.done("ann", askForDate, { passage, kind: "meeting", value: on, method: "typed" });
    const meeting = async (attestation: unknown) =>
      (
        await w.done("ann", holdEvent, {
          ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null, attestation },
        } as never)
      ).id;
    const hidden = await meeting({ datedFact, passage });
    const open = await meeting({ testimony: { basis: "The clerk said so.", date: on } });
    const basis = { basis: "dependency", precedes: hidden, lead: 1 } as const;
    const proposal = {
      plan: plan.plan,
      states: {
        ...{ summary: "Ask who signed", detail: null, category: "legal", serves: [matter.matter], to: null },
        ...{ dates: [{ says: "We write", basis }], tier: "file_freely", lobbies: null, takesUp: null },
      },
      ...{ why: "Nothing was published in May.", from: [question] },
    } satisfies OptionProposal;
    await w.done("ann", proposeOption, { request: null, proposal });
    const told = async (who: Who) => {
      const { proposals, withheld } = await w.done(who, optionProposals, { plan: plan.plan, run: null });
      return [proposals.length, withheld];
    };
    const now = async () => [await told("ann"), await told("bo")];
    const expected = [
      [1, false],
      [0, true],
    ];
    assert.deepEqual(await now(), expected);
    w.clock.advance(60_000);
    await w.done("ann", mergeEvents, { keep: open, absorb: hidden, reason: "One meeting." });
    assert.deepEqual(await now(), expected);
  },
});
