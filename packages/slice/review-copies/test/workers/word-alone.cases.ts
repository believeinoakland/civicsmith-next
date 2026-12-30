// One word of a name that is kept inside, in the words that a reader outside is shown.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "./both.ts";
import { LEAVES, TIPS, world } from "./support.ts";

export const Cases = casesObject({
  // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
  "a surname by itself is covered to a reader outside, and the same word in small letters is not": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start({ title: "What Banks signed" });
    const told = { is: "by_title", title: "the clerk" } as const;
    const people = [{ key: null, name: "Tom Banks", told, basis: "act", beside: null, cites: [] }];
    await w.write(draft, { people, area: "Work on the river banks" });
    const saved = await w.done("ann", C.exportReviewCopy, { project: TIPS, draft, credit: null, told: LEAVES });
    const { title, area } = saved.file.copy.words;
    assert.deepEqual([title, area], [`What ${C.COVER_MARK} signed`, "Work on the river banks"]);
  },
});
