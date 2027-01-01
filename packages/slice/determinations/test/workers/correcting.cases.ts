// That the office by which a standard was issued is corrected to another is marked beside a determination that reads
// otherwise by it.
import assert from "node:assert/strict";
import { recordOutside } from "@civicsmith/substrate-norm-binding";
import { confirmOffices, correctOffice, recordLine } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { determinationsMark } from "../../contract.ts";
import { day, determined, entity, event, finding, looked, norm, seenBy } from "./support.ts";
import { determinationsOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:fgqh1e — A norm that changed since a member last looked is marked beside it, though the determination still holds
  // canon:3va9ag — An office outside a body's policies, laws or adopted standards is recorded once, with the passage that shows it
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "that a standard's issuer came to be read as a body is marked for an office outside all of that body, and not for a part of it":
    async (state, env) => {
      const w = world(state, env);
      const office = await entity(w, "office", "Port Ellery Board");
      const [harbour, pier] = [
        await entity(w, "office", "Harbour Office"),
        await entity(w, "office", "The Pier Office"),
      ];
      const its = await norm(w, "Harbour Code 9", undefined, pier, null, "standard");
      const found = await finding(w);
      const asked = { from: "published", ...(await found.publish()), finding: found.question } as const;
      const act = await event(w, day("2024-06-03"));
      const id = await determined(w, { event: act, office, findings: [asked], norms: [its] });
      const answer = async () => (await seenBy(w, id)).norms[0]?.binds?.answer;
      /** Whether it is marked, for ann and for bo; and then ann looks. */
      const marked = async () => {
        await w.pass(SECOND);
        const all = [await seenBy(w, id), await seenBy(w, id, "bo")].map(({ norms }) => norms[0]?.changed);
        assert.equal((await looked(w, id)).ok, true);
        await w.pass(SECOND);
        return all;
      };
      const corrects = () => w.done("ann", correctOffice, { office: pier, to: harbour });
      const takesBack = () => w.done("ann", confirmOffices, { offices: [pier] });

      // A standard holds for no part of whoever issued it: that the office is part of that body changes nothing.
      const offices = await bring(w, "Offices of the harbour: the board.");
      await w.done("ann", recordLine, {
        ...{ kind: "part_of", from: office, to: harbour, role: null, capacity: null, title: null },
        valid: { valid: { from: "2010-01-01", to: "2030-12-31", precision: "day", zone: "America/Halifax" } },
        basis: { passage: { document: offices.document, extent: paragraph(0) } },
      } as never);
      assert.deepEqual([await answer(), await marked()], ["undetermined", [false, false]]);
      await corrects();
      assert.deepEqual([await answer(), await marked()], ["undetermined", [false, false]]);
      await takesBack();
      assert.deepEqual(await marked(), [false, false]);

      // That the office is outside all of it does; and bo, who can't see the letter that says so, is told of nothing.
      const letter = await bring(w, "The board is outside the harbour's rules.", { limitedTo: [DUES] });
      await w.done("ann", recordOutside, {
        ...{ of: { allOf: harbour, kinds: null }, body: office, from: null, to: null, reason: "It says so." },
        cites: { document: letter.document, extent: paragraph(0) },
      } as never);
      assert.deepEqual([await answer(), await marked()], ["undetermined", [false, false]]);
      await corrects();
      assert.deepEqual((await seenBy(w, id)).stirred, ["norm_reads_otherwise"]);
      assert.deepEqual([await answer(), await marked()], ["benchmark", [true, false]]);
      await takesBack();
      assert.deepEqual([await answer(), await marked()], ["undetermined", [true, false]]);

      // canon:4v8k5m — A held check is void as soon as anything it covered changes
      const mark = () => determinationsMark(determinationsOf(w), [id as never]);
      const before = mark();
      await corrects();
      await takesBack();
      assert.equal(await answer(), "undetermined");
      assert.notDeepEqual(mark(), before, "it was a benchmark for a while");
      assert.deepEqual(await marked(), [true, false]);
    },
});
