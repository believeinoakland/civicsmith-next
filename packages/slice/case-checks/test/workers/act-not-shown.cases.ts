// What a case says of an act that it sets beside a rule, where only a paper limited to another project gives the act another
// day, or says that it was called off: that a record not shown disagrees, once for the act, whatever the rule is; and
// nothing where such a paper only says less.
import assert from "node:assert/strict";
import { openToTeam } from "@civicsmith/intake-withholding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { judgedAct, lookedAt, saysOtherwise } from "./judged-act.ts";
import { bound, conflicts, day, disclosed, LAST, office, stated } from "./rules-by.ts";
import { CODE, kept, normIn, wants } from "./support.ts";
import { world } from "./world.ts";

const CITED = "P.E.B.L. § 41";
/** An act of 10 June 2020, beside a rule in force on that day and long before and after it. */
async function acted(w: World) {
  const board = await office(w);
  const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
  const period = { start: bound("2010-01-01", code), end: bound(LAST, code) };
  const norm = await normIn(w, code, { kind: "policy", citation: CITED, period });
  return judgedAct(w, { norm, citedAs: CITED, office: board }, "2020-06-10");
}

export const Cases = casesObject({
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "another day of the act by a paper limited to another project is one conflict with a record not shown, which every owner is told alike, and none once that paper is open":
    async (state, env) => {
      const w = world(state, env);
      const { question, determination, event, what, compose, acknowledge } = await acted(w);
      const before = await compose();
      assert.deepEqual([wants(before), disclosed(before)], [[], []]);
      assert.deepEqual(lookedAt(w, kept(before)), [[], false]);

      const letter = await saysOtherwise(w, event, day("2018-06-10"));
      assert.deepEqual(lookedAt(w, kept(before)), [["conflict_moved"], false]);
      const told = [stated(question, { to: "determination", item: 0 }, what)];
      const shown: string[] = [];
      for (const [who, unseen] of [
        ["ann", false],
        ["bo", true],
      ] as const) {
        const made = await compose(who);
        assert.deepEqual(disclosed(made), told, who);
        assert.deepEqual(
          conflicts(made).map((one) => [one.stated, one.unseen, one.end]),
          [["record_not_shown", unseen, { rule: null, at: { determination } }]],
        );
        shown.push(...conflicts(made).map((one) => String(one.shown)));
        for (const hidden of [letter, "2018-06-10", DUES])
          assert.ok(!JSON.stringify([made.evidence.facts, made.pins]).includes(hidden), `${who}: ${hidden}`);
      }
      assert.equal(shown[0], shown[1], "what is acknowledged is the same whatever an owner sees");

      await acknowledge();
      const made = await compose();
      assert.deepEqual([wants(made), disclosed(made)], [[], told]);
      assert.deepEqual(lookedAt(w, kept(made)), [[], false]);
      await w.done("ann", openToTeam, { documents: [letter], reason: "They let me." });
      await w.settle();
      const [causes] = lookedAt(w, kept(made));
      assert.ok((causes as readonly string[]).includes("conflict_moved"));
      assert.deepEqual(disclosed(await compose()), []);
    },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "that the act was called off, by such a paper, is the same conflict; and one that only gives its month tells nobody anything":
    async (state, env) => {
      const w = world(state, env);
      const { question, event, what, compose } = await acted(w);
      const before = await compose();
      await saysOtherwise(w, event, { value: "2020-06", precision: "edtf", zone: "America/Halifax" });
      assert.deepEqual(lookedAt(w, kept(before)), [[], false]);
      assert.deepEqual(disclosed(await compose()), []);
      await saysOtherwise(w, event, day("2020-06-10"), "canceled");
      assert.deepEqual(lookedAt(w, kept(before)), [["conflict_moved"], false]);
      assert.deepEqual(disclosed(await compose()), [stated(question, { to: "determination", item: 0 }, what)]);
    },
});
