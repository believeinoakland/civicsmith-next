// Who may let out a name that a draft keeps inside.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { world } from "./support.ts";

export const Cases = casesObject({
  // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
  "a member who is no owner may tell of a person by title, and only an owner gives the name after that": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start();
    const told = { is: "by_title", title: "the clerk" } as const;
    const ana = { key: null, name: "Ana Ruiz", basis: "act", told, beside: null, cites: [] } as const;
    await w.write(draft, { people: [ana] });
    const key = String((await w.shown(draft)).parts.people.words?.[0]?.key);
    const named = { ...ana, key, told: { is: "by_name" } } as const;
    for (const people of [[named], [], null, [{ ...ana, key, name: "Anna Ruiz" }]])
      assert.equal(await w.refusedWrite(draft, { people }), "not_an_owner", JSON.stringify(people));
    await w.write(draft, { people: [{ ...ana, key, told: { is: "by_title", title: "the head clerk" } }] });
    await w.write(draft, { people: [named] }, "ann");
    assert.deepEqual((await w.shown(draft)).parts.people.words?.[0]?.told, { is: "by_name" });
  },
});
