import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, MINE, SECOND, TIPS } from "@civicsmith/world";
import { declareBar, projectBar } from "../../contract.ts";
import { world } from "./world.ts";

const page = { after: null, limit: 10 };
const B = { capture: "B", connection: "C" } as const;

export const Cases = casesObject({
  // canon:7zybq2 — An owner of the project declares, changes or withdraws its bar, with a reason
  // canon:5mhwtg — A project that declares no bar has none, stated as absent and never as zero
  "a project has no bar until an owner declares one, and each it had stays readable": async (state, env) => {
    const w = world(state, env);
    const none = await w.done("bo", projectBar, { project: TIPS, ...page });
    assert.equal(none.bar, null);
    assert.equal(none.last, null);
    assert.deepEqual(none.teamDefault, { capture: "B", connection: null });
    const first = await w.done("ann", declareBar, { project: TIPS, bar: B, reason: " It goes to court. ", was: null });
    assert.deepEqual(first.bar?.bar, B);
    assert.equal(first.bar?.why.words, "It goes to court.");
    await w.pass(SECOND);
    const gone = await w.done("ann", declareBar, { project: TIPS, bar: null, reason: "It won't.", was: first.act });
    const read = await w.done(aiIn(TIPS), projectBar, { project: TIPS, ...page });
    assert.equal(read.bar, null);
    assert.equal(read.last, gone.act);
    assert.deepEqual(
      read.history.items.map(({ bar, why }) => [bar, why.act]),
      [
        [null, gone.act],
        [B, first.act],
      ],
    );
    const newest = await w.done("ann", projectBar, { project: TIPS, after: null, limit: 1 });
    const older = await w.done("ann", projectBar, { project: TIPS, after: newest.history.next, limit: 1 });
    assert.deepEqual(
      [newest, older].map(({ history }) => history.items[0]?.why.act),
      [gone.act, first.act],
    );
    assert.equal(older.history.next, null);
    assert.equal(await w.refused("ann", projectBar, { project: TIPS, after: "x", limit: 1 }), "position_malformed");
  },
  // canon:343836 — A write over a stale base is never silently applied
  "a declaration is refused over a bar the owner did not read, over the same bar, and with no reason": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const first = await w.done("ann", declareBar, { project: MINE, bar: B, reason: "It goes to court.", was: null });
    const anew = { project: MINE, bar: { capture: "A", connection: null }, reason: "More care." } as const;
    const moved = await w.ask("ann", declareBar, { ...anew, was: null });
    assert.ok(!moved.ok);
    assert.equal(moved.code, "moved");
    assert.deepEqual(moved.facts, [{ name: "act", value: first.act }]);
    const again = { project: MINE, bar: B, reason: "The same.", was: first.act };
    assert.equal(await w.refused("ann", declareBar, again), "bar_unchanged");
    assert.equal(await w.refused("ann", declareBar, { ...anew, reason: " ", was: first.act }), "text_malformed");
    const long = await w.ask("ann", declareBar, { ...anew, reason: "a".repeat(2001), was: first.act });
    assert.ok(!long.ok);
    assert.deepEqual(long.facts, [
      { name: "field", code: "reason" },
      { name: "size", value: 2001 },
      { name: "bound", value: 2000 },
    ]);
    assert.equal(
      await w.refused("ann", declareBar, {
        ...anew,
        bar: { capture: null, connection: null } as never,
        was: first.act,
      }),
      "arguments_malformed",
    );
    const read = await w.done("ann", projectBar, { project: MINE, ...page });
    assert.equal(read.last, first.act);
    assert.equal(read.history.items.length, 1);
  },
});
