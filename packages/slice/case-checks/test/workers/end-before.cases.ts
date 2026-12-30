// What a case says where only a paper limited to another project shows that the law behind a cited duty had ended before
// the day that set it running, so that by that paper there was no such duty: the same as where it ended later.
import assert from "node:assert/strict";
import { openToTeam } from "@civicsmith/intake-withholding";
import { askForDate, attest, chooseGoverning, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import * as C from "../../contract.ts";
import { findingKey } from "../../src/chain.ts";
import { begun, type OnDuty } from "./ended-duty.ts";
import { kept, wants } from "./support.ts";
import { checksOf, world } from "./world.ts";

const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });
const LAST = "2026-06-30";

export const Cases = casesObject({
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "an end before the day that set the duty running, that only a limited paper shows, is a conflict with a record not shown, and once open the duty is cited again":
    async (state, env) => {
      const w = world(state, env);
      const { id: event } = await w.done("ann", holdEvent, {
        ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null },
        attestation: { testimony: { basis: "The clerk said so.", date: day("2030-12-31") } },
      } as never);
      const { question, draft, compose } = await begun(w, null, false, event);
      const { document: paper } = await bring(w, "The code ended on June 30.");
      await limit(w, paper, [DUES]);
      const passage = { document: paper, extent: paragraph(0) };
      const read = { passage, kind: "meeting", value: day(LAST), method: "typed" };
      const { id: datedFact } = await w.done("ann", askForDate, read as never);
      const { attestations } = await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
      const attestation = String(attestations.at(-1)?.id);
      await w.done("ann", chooseGoverning, { event, attestation, reason: "It was written later." });
      await w.settle();

      const shown: string[] = [];
      let conflict = "";
      for (const [who, last] of [
        ["ann", { day: LAST, exact: true, of: paper }],
        ["bo", null],
      ] as const) {
        const made = await compose({}, who);
        const want = made.wants.find((one) => one.want === "conflict_acknowledged");
        if (want?.want !== "conflict_acknowledged") assert.fail(`${who}: ${wants(made).join(", ")}`);
        assert.deepEqual([want.stated, want.unseen, want.end], ["record_not_shown", last === null, { leg: 0, last }]);
        assert.ok(!wants(made).includes("cited_again") && !wants(made).includes("in_your_sight"), who);
        shown.push(String(want.shown));
        const { facts } = made.evidence;
        const sides = [{ at: { to: "leg", finding: findingKey(question), leg: 0 }, says: "Inspect every pier" }];
        assert.deepEqual(
          facts.contradictions?.map((one) => [one.standing, one.sides]),
          [["not_shown", sides]],
        );
        const { due, ended } = (facts.chain?.[0]?.legs[0] as unknown as OnDuty).occurrence;
        assert.deepEqual([due?.value, ended], ["2026-12-01", undefined]);
        for (const told of [paper, LAST, DUES])
          assert.ok(!JSON.stringify([facts, made.pins]).includes(told), `${who}: ${told}`);
        conflict = want.conflict;
      }
      assert.equal(shown[0], shown[1], "what is acknowledged is the same whatever an owner sees");
      // Only now: once one owner has acknowledged it, no other is asked to.
      const of = { conflict, finding: question };
      await w.done("ann", C.acknowledgeForCase, { project: TIPS, draft, shown: String(shown[0]), of });

      await w.settle();
      const made = await compose();
      assert.deepEqual(wants(made), []);
      const its = kept(made);
      assert.deepEqual(C.whatMoved(checksOf(w), its, null).causes, []);
      await w.done("ann", openToTeam, { documents: [paper], reason: "They let me." });
      await w.settle();
      assert.ok(C.whatMoved(checksOf(w), its, null).causes.includes("conflict_moved"));
      assert.ok(wants(await compose()).includes("cited_again"));
    },
});
