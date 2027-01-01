// What the judge of litigation holds is told where the words of one filing were said on a document that the caller sees
// and on one they don't, or on none.
import assert from "node:assert/strict";
import { type LockAsked, registerLocks } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, value } from "@civicsmith/world-docket";
import { expungeFromDocket, restateFiling } from "../../contract.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "words on a hidden document, or on none, are asked of by the published case, and never as one document's alone":
    async (state, env) => {
      const w = await world(state, env);
      const page = await w.fetched("minutes", w.letter());
      const { filing } = await w.file(w.states("disclosure"), w.on(page));
      const copy = await w.redacted(page, "identity", "The minutes, the street left out.\n");
      const { seen } = await w.shown(filing);
      const states = w.states("disclosure") as never;
      await w.done("ann", restateFiling, { filing, seen, states, why: "The street is covered.", copy });
      const onNone = await w.file(w.states("disclosure"), null);
      await w.limit(page, [DUES]);

      const asked: LockAsked[] = [];
      value(
        registerLocks(w.store, async (one) => {
          asked.push(one);
          return "covered";
        }),
      );
      const ground = { ground: "confidential" } as const;
      for (const [who, one] of [
        ["bo", filing],
        ["ann", filing],
        ["bo", onNone.filing],
      ] as const) {
        const places = [{ at: "filing", filing: one }] as const;
        const wanted = { places, ground, reason: "It names somebody." };
        assert.equal(await w.refused(who, expungeFromDocket, wanted), "hold_in_place");
      }
      assert.deepEqual(
        asked.map(({ over, about }) => [over.form, [...about].sort()]),
        [
          ["whole", [w.edition.case, copy].sort()],
          ["whole", [page, copy].sort()],
          ["whole", [w.edition.case]],
        ],
      );
    },
});
