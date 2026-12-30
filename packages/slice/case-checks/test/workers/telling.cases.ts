// How a case tells of the persons its draft lists: which names stay inside, and one title said of two.
import assert from "node:assert/strict";
import { createEntity } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { capture } from "@civicsmith/world/intake-capture";
import type { State } from "../../src/state.ts";
import { Telling } from "../../src/told-as.ts";
import { composed, drafted, finding, judged } from "./support.ts";
import { checksOf, world } from "./world.ts";

const MINUTES = "Item 7. The Board approved the lease.\n\nNo vote was taken.";
const told = { is: "by_title", title: "Director Tommy Davis" } as const;

export const Cases = casesObject({
  // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
  "a title that the record keeps as a name is a title, another spelling of the name never is, and one said of two is told":
    async (state, env) => {
      const w = world(state, env);
      const person = async (label: string, aliases: readonly string[]) =>
        (await w.done("ann", createEntity, { kind: "person", label, aliases })).entity;
      const tom = await person("Tom Davis", ["Tommy Davis", "Director"]);
      const telling = () => new Telling(checksOf(w) as unknown as State, [{ name: "Tom Davis", told }]);
      const one = telling();
      assert.equal(one.as(tom), told.title);
      assert.deepEqual([...one.names()].sort(), ["Tom Davis", "Tommy Davis"]);
      assert.deepEqual([one.called("Davis, Tommy"), one.called("The office of Tom Davis")], ["Tom Davis", null]);
      assert.deepEqual([one.as(tom), one.twice()], [told.title, []]);

      const other = await person("Thomas Davis", ["Tom Davis"]);
      const both = telling();
      assert.deepEqual([both.as(tom), both.as(other), both.twice()], [told.title, told.title, [told.title]]);
    },

  // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
  "a record's other name in the title holds the case back, and a surname alone is told to the owners": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
    await w.done("ann", createEntity, { kind: "person", label: "Tom Davis", aliases: ["Tommy Davis"] });
    const question = await finding(w, [document]);
    const draft = await drafted(w, [question], [document]);
    const cites = [{ to: "finding", question }];
    const said = async (title: string, by: string) => {
      const tom = {
        key: "a",
        name: "Tom Davis",
        basis: "act",
        beside: null,
        cites,
        told: { is: "by_title", title: by },
      };
      const { faults, notices } = await judged(w, await composed(w, draft, {}, "ann", { title, people: [tom] }));
      return [
        faults.flatMap((one) => (one.check === "person_without_basis" ? [one.name] : [])),
        notices.flatMap((one) => (one.notice === "name_in_small_letters" ? [one.name] : [])),
      ];
    };
    assert.deepEqual(await said("What the head signed", "the head"), [[], []]);
    assert.deepEqual(await said("What Davis signed", "the head"), [[], ["Davis"]]);
    assert.deepEqual(await said("What the head signed", told.title), [["Tommy Davis"], []]);
  },
});
