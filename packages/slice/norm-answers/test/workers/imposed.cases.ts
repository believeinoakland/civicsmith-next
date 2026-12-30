// Whether a rule that a law imposes binds an office, where a paper that doesn't count in the project alone says from when
// that law was in force.
import assert from "node:assert/strict";
import { recordImposition, recordOutside } from "@civicsmith/substrate-norm-binding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { stoodFor } from "../../contract.ts";
import { begun, declared, eventOn } from "./support.ts";
import { answersOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a law that only a paper of another project says was in force imposes nothing here, nor is the office told to be free of it":
    async (state, env) => {
      const w = world(state, env);
      const { of: act } = await begun(w);
      const { document: text } = await bring(w, "A port posts its tolls at the gate.");
      const norm = await declared(w, text, "2019-05-01", undefined, "Harbour rules");
      const imposes = async (citation: string, start?: object) => {
        const { document } = await bring(w, `${citation}: every port keeps the harbour rules.`);
        const law = await declared(w, document, "2010-01-01", undefined, citation, undefined, {
          ...{ kind: "statute", ...(start === undefined ? {} : { start }) },
        });
        const [by, cites] = [
          { norm: law, path: null },
          { document, extent: paragraph(0) },
        ];
        await w.done("ann", recordImposition, {
          takes: { whole: true },
          norm,
          body: act.office,
          by,
          cites,
          reason: "The Act says so.",
        });
      };
      const binds = () => stoodFor(answersOf(w), { ...act, norm }, null, null)?.binds;
      const none = { reads: "not_known", why: "not_recorded" };
      const { document: theirs } = await bring(w, "The Act began on 1 January 2026.", { limitedTo: [DUES] });
      await imposes("Test Stat. § 7.1", { stated: true, event: await eventOn(w, theirs, "2026-01-01") });
      assert.deepEqual(binds(), none);
      const { document } = await bring(w, "The harbour rules are not for the city.");
      const cites = { document, extent: paragraph(0) };
      const outside = { body: act.office, of: { norm }, cites, from: null, to: null, reason: "It says so." };
      await w.done("ann", recordOutside, outside);
      assert.deepEqual(binds(), none, "what a law imposes binds one that is outside too");
      await imposes("Test Stat. § 7.2");
      assert.deepEqual(binds(), { reads: "yes" });
    },
});
