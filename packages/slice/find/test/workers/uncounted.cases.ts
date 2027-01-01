// A search asked without the tally finds the same, and never says that all there is was searched.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { countMatches, type SearchAsk } from "../../contract.ts";
import { asked, everyPage, searched, sorted } from "./asks.ts";
import { world } from "./support.ts";

const UNCOUNTED: Partial<SearchAsk> = { tally: false };

export const Cases = casesObject({
  // canon:5bp3ng — Absence at one level is not evidence of absence at the next
  // canon:emxbh9 — Every passage answer carries its level, the documents in scope and a tally of their captures by state
  "without a tally the hits are the same, page after page, and no answer says that the text was searched whole": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const first = await w.read("The pier sank.\n", { name: "first.txt" });
    const second = await w.read("The pier was sold.\n", { name: "second.txt" });

    const [counted, uncounted] = [await searched(w, "pier"), await searched(w, "pier", UNCOUNTED)];
    assert.deepEqual([counted.tally?.inScope, uncounted.tally], [2, null]);
    assert.deepEqual([uncounted.lanes, uncounted.documents], [counted.lanes, counted.documents]);
    assert.deepEqual(sorted(...(await everyPage(w, "pier", "passages", UNCOUNTED, 1)).ids), sorted(first, second));

    const wholeOf = async (more: Partial<SearchAsk>) => {
      const answer = await searched(w, "nowhere", more);
      const count = await w.done("ann", countMatches, { ask: asked("nowhere", more) });
      return [answer, count].map(({ levels, tally }) => {
        const content = levels.find(({ level }) => level === "content");
        return [content?.found, content?.whole, tally?.allSearched];
      });
    };
    assert.deepEqual(await wholeOf({}), [
      ["none", true, true],
      ["none", true, true],
    ]);
    assert.deepEqual(await wholeOf(UNCOUNTED), [
      ["none", false, undefined],
      ["none", false, undefined],
    ]);
  },
});
