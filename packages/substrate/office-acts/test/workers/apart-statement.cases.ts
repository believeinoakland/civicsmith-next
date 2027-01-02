// What was said of an act whose event was withdrawn for somebody, and was joined since to one that they read.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { attest, mergeEvents, recordDatedFacts, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { readOfficeActs, stateOfAct } from "../../contract.ts";
import { attested, captured, later, link, looked, page, used, world, wrote } from "./support.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what was said of an act that was withdrawn for somebody is told of no other that its event was joined to, and what is said since is":
    async (s) => {
      const w = await world(s);
      const { ann, bo } = w.ctx;
      const { power, event: open } = await used(w);
      const mistaken = (await attested(w, captured(w))).id as string;
      await link(w, power, mistaken);
      // Ann reads it by a limited paper besides.
      const limited = captured(w, true);
      const [fact] = await wrote(w, recordDatedFacts, {
        document: limited,
        requestedBy: captured(w, false, "tester", [limited]),
        facts: [
          { passage: page(limited), kind: "effective", value: "2026-02-10", method: "a member's reading", grade: "B" },
        ],
      });
      await wrote(w, attest, { event: mistaken, attestation: { datedFact: fact?.id, passage: null } });
      const cites = page(captured(w));
      const say = async (event: string, words: string) =>
        (
          await wrote(w, stateOfAct, {
            act: { power, event },
            says: { part: "reason" },
            said: "reported",
            words,
            cites,
          })
        ).id;
      const said = async (event: string, ctx: CallContext) => {
        const [one] = (await looked(w, readOfficeActs, { acts: [{ power, event }] }, ctx)).acts;
        assert.ok(one && !("unread" in one), "the act is there");
        return one.reason.is === "stated" ? one.reason.statements.map(({ id }) => id) : [];
      };
      const before = await say(mistaken, "The hall is closed.");
      assert.deepEqual(await said(mistaken, bo), [before]);
      later(w, 1);
      await wrote(w, withdrawEvent, { event: mistaken, reason: "It was another's." }, bo);
      later(w, 1);
      await wrote(w, mergeEvents, { keep: open, absorb: mistaken, reason: "One act." });
      later(w, 1);
      const since = await say(open, "The roof leaks.");
      assert.deepEqual([await said(open, ann), await said(open, bo)], [[before, since], [since]]);
    },
});
