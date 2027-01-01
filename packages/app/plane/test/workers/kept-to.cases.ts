// Under what a to-do on a limited document stands in the queue.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { member } from "./support.ts";

type Item = {
  readonly subject: { readonly id: string };
  readonly homes: {
    readonly cases: readonly { readonly id: string; readonly title: string; readonly depth: number }[];
    readonly unknown: readonly string[];
  };
};

export const Cases = casesObject({
  // canon:3e8sf3 — Items are grouped by case, one standing entry per member and case
  "a to-do on a document kept to a project stands under that project, though nothing there cites it": async (
    state,
    env,
  ) => {
    const { store, does, bring } = await member(state, env);
    const { document } = await bring("quote.txt", "The fee quoted is 40 dollars.");
    const { project } = await does<{ project: string }>("create_project", { name: "Pier 7", sight: null });
    const homes = async () => {
      const asked = { order: "usual", class: "to_do", after: null, limit: 10 };
      const { items } = await does<{ items: readonly Item[] }>("read_feed", asked);
      return items.find(({ subject }) => subject.id === document)?.homes ?? null;
    };
    let under = await homes();
    for (let fired = 0; fired < 100 && under === null; fired += 1) {
      await store.alarm();
      await new Promise((resolve) => setTimeout(resolve, 100));
      under = await homes();
    }
    assert.deepEqual([under?.cases, under?.unknown], [[], []]);
    await does("limit_to_projects", {
      documents: [document],
      projects: [project],
      reason: "It was given in confidence.",
    });
    const { cases = [], unknown } = (await homes()) ?? {};
    assert.deepEqual(
      [cases.map(({ id, title, depth }) => [id, title, depth]), unknown],
      [[[project, "Pier 7", 1]], []],
    );
  },
});
