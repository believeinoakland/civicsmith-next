// A hypothesis about an event which was joined to another since.
import assert from "node:assert/strict";
import { holdEvent, holdEventFound, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { opened } from "@civicsmith/world/slice-inquiry";
import { readHypothesis } from "../../contract.ts";
import { held, world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a hypothesis about a hidden event is told to nobody else once that is joined to an open one, and one held since is":
    async (state, env) => {
      const w = world(state, env);
      const question = await opened(w, "Who was paid for the lease?");
      const { document } = await bring(w, "The ledger was handed over on January 4, 2026.\n", { limitedTo: [DUES] });
      const passage = { document, extent: paragraph(0) };
      const on = { value: "2026-01-04", precision: "day", zone: "America/Los_Angeles" } as const;
      const meeting = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null } as const;
      const hidden = await w.done("ann", holdEventFound, {
        ...{ ...meeting, passage, directness: "direct" },
        date: { passage, kind: "meeting", value: on, method: "read" },
      } as never);
      const testimony = { basis: "I was there.", date: on };
      const open = await w.done("ann", holdEvent, { ...meeting, attestation: { testimony } } as never);
      const before = await held(w, question, { about: [{ record: hidden.id }] });
      const page = { after: null, limit: 9 };
      const isHidden = async () =>
        assert.equal(await w.refused("bo", readHypothesis, { hypothesis: before, ...page }), "hypothesis_unknown");
      await isHidden();
      w.clock.advance(60_000);
      await w.done("ann", mergeEvents, { keep: open.id, absorb: hidden.id, reason: "One meeting." });
      w.clock.advance(60_000);
      await isHidden();
      const after = await held(w, question, { about: [{ record: open.id }] });
      for (const [who, hypothesis] of [
        ["ann", before],
        ["bo", after],
      ] as const)
        assert.equal((await w.done(who, readHypothesis, { hypothesis, ...page })).hypothesis.state, "held");
    },
});
