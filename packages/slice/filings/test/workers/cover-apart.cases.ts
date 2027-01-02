// The stamp of a letter whose author is credited by their cover: what is kept of it, and what is read where the team's
// roster has no cover of theirs, as in a copy of the record put back without the covers.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { entity } from "@civicsmith/world/substrate-entities";
import { approveText, FILINGS_PACKAGE } from "../../contract.ts";
import { prepare, readAs, staying } from "./saying.ts";
import { opened, world } from "./world.ts";

export const Cases = casesObject({
  // canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
  // canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
  "a stamp by a cover is read with it, and no row keeps the cover": async (state, env) => {
    const w = world(state, env);
    const ann = w.here.members.get("ann") ?? assert.fail();
    ann.cover = "Heron";
    const action = await opened(w, await entity(w, "office", "Harbour Master"));
    const { text } = await prepare(w, action, "Please send every lease since 2019.");
    const author = async () => (await readAs(w, text)).approvals.map(({ stamp }) => stamp.author);
    const { seen } = await readAs(w, text);
    const credit = { level: "cover", name: "Heron" } as const;
    const { approval } = await w.done("ann", approveText, {
      text,
      seen,
      credit,
      stays: await staying(w, text),
      details: [],
      listsNobody: [],
    });
    assert.deepEqual([approval.stamp.author, await author()], [credit, [credit]]);
    assert.deepEqual(w.keeps(FILINGS_PACKAGE, "Heron"), []);
    // To a teammate, who reads whose approval it is, it is said that she went by her cover and not by which.
    const [theirs] = (await readAs(w, text, "bo")).approvals;
    assert.deepEqual([theirs?.by, theirs?.stamp.author], ["ann", { level: "cover", name: null }]);
    ann.cover = null;
    assert.deepEqual(await author(), [{ level: "cover", name: null }]);
  },
});
