// What a case says of an outcome that goes by the list of a rule, where only a paper limited to another project shows that
// another law of the list was repealed before the act: that a record not shown disagrees, at the rule by which it judges.
import assert from "node:assert/strict";
import { createEntity } from "@civicsmith/substrate-entities";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import { casesObject } from "@civicsmith/workers-test/cases";
import { capture } from "@civicsmith/world/intake-capture";
import { judgedAct, lookedAt } from "./judged-act.ts";
import { bound, conflicts, disclosed, eventOn, first, reason, repeals, stated, theirs } from "./rules-by.ts";
import { kept, normIn, wants } from "./support.ts";
import { world } from "./world.ts";

/** The rule of the place of tests that has a list, and the other law that its list names, letter for letter. */
const CITED = "P.E.B.L. § 21";
const BYLAW =
  "No officer shall sign a contract for more than £50,000 unless the Selectboard has first approved it by a vote at a public sitting. This section does not apply to a contract that an emergency order of the Selectboard named before it was signed. The Town Clerk shall keep a copy of every contract so approved.";
const LAW = "A contract between a town and another public body needs no approval by the town's board.";

export const Cases = casesObject({
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "another law of the rule's list, repealed before the act by a paper limited to another project alone, is a conflict with a record not shown at the rule, though the rule itself stood":
    async (state, env) => {
      const w = world(state, env);
      const { entity: city } = await w.done("ann", createEntity, {
        ...{ kind: "office", label: "City of Port Ellery", aliases: [] },
      });
      const { document: code } = await capture(w, "https://port.example.gov/bylaw", BYLAW);
      const issuer = { name: "The Selectboard" };
      const over = (from: string, document: string) => ({
        period: { start: bound(from, document), end: bound("2027-12-31", document) },
      });
      const its = { kind: "policy", citation: CITED, issuer, ...over("2019-05-01", code) };
      const norm = await normIn(w, code, its, 1);
      const { document: adoption } = await capture(w, "https://port.example.gov/adopted", "The city adopts the bylaw.");
      const adopted = await eventOn(w, adoption, "2019-05-01");
      await w.done("ann", recordAdoption, {
        ...{ takes: { whole: true }, norm, body: city, act: { event: adopted }, from: { event: adopted } },
        ...{ cites: first(adoption), detail: null, reason },
      } as never);
      const { document: statute } = await capture(w, "https://port.example.gov/statute", LAW);
      const law = { kind: "statute", citation: "Test Stat. § 4.9", issuer, ...over("2010-01-01", statute) };
      const other = await normIn(w, statute, law, 1);

      const rule = { norm, citedAs: CITED, office: city };
      const { question, determination, compose } = await judgedAct(w, rule, "2026-03-03");
      const before = await compose();
      assert.deepEqual([wants(before), disclosed(before)], [[], []]);
      const order = await theirs(w, "Order 1", "2026-02-01");
      await repeals(w, order, other, "2026-02-01");
      await w.settle();
      assert.deepEqual(lookedAt(w, kept(before)), [["conflict_moved"], false]);
      const made = await compose();
      assert.deepEqual(disclosed(made), [stated(question, { to: "determination", item: 0 }, CITED)]);
      assert.deepEqual(
        conflicts(made).map(({ end }) => end),
        [{ rule: norm, at: { determination } }],
      );
      for (const hidden of [order.document, order.norm, other])
        assert.ok(!JSON.stringify([made.evidence.facts, made.pins]).includes(hidden), hidden);
    },
});
