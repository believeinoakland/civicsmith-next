// What operations holds in a copy put back: every row as it was, and what was under way as the copy was taken let go of.
import assert from "node:assert/strict";
import { captureRebuild } from "@civicsmith/intake-capture";
import * as kernelStore from "@civicsmith/kernel-store";
import { actHistory, standingActsRebuild } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  newsAfter,
  OPERATIONS_PACKAGE,
  operationsRebuild,
  ratifySweep,
  type SweepRun,
  sweepRuns,
} from "../../contract.ts";
import { draft, looks, plant, watchOf } from "./acts.ts";
import { DAY, HOUR, linksPage, SITE, TIPS, type World, world } from "./support.ts";

const MINUTES = `${SITE}/minutes.txt`;
const BUDGET = `${SITE}/budget.txt`;
const AWAY = `${SITE}/away.txt`;
const at = (name: string) => `${SITE}/council/${name}`;
const TEXT = "The council met on 4 May.\n\nThe fee is 40 dollars.\n";
const own = (table: string) => `corpus/slice-operations/${table}`;
const serve = (w: World, away: boolean): void => {
  for (const address of [MINUTES, BUDGET, at("a.txt")]) w.pages.set(address, { type: "text/plain", body: TEXT });
  const list = linksPage([at("a.txt"), "The first"], [at("b.txt"), "The second"]);
  w.pages.set(at("list"), { type: "text/html", body: list });
  for (const address of [AWAY, at("b.txt"), at("more")])
    w.pages.set(address, away ? "browser absent" : { type: "text/plain", body: `What was away at ${address}.\n` });
};

export const Cases = casesObject({
  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "in a copy put back every act stands as it stood, and what waited for a capture is let go of and gone on with":
    async (state, env) => {
      const old = await world(state, env);
      serve(old, true);
      const document = await old.fetched("ann", MINUTES, TEXT);
      const { watch } = await watchOf(old, "ann", document, TIPS);
      const { request } = await plant(old, "ann", { addresses: [BUDGET] });
      const { request: waits } = await plant(old, "ann", { addresses: [AWAY] });
      const { sweep, version } = await draft(old, "ann", { pages: [at("list"), at("more")] });
      await old.done("ann", ratifySweep, { sweep, version });
      await old.pass(HOUR);
      const run = async (w: World): Promise<SweepRun | undefined> =>
        (await w.done("ann", sweepRuns, { sweep, after: null, limit: 5 })).items[0];
      const open = await run(old);
      assert.deepEqual([open?.ended, open?.pages.map(({ read }) => read)], [null, ["read", "waiting"]]);
      assert.equal((await looks(old, "ann", waits))[0]?.found.found, "waiting");
      const told = async (w: World) => [
        await looks(w, "ann", watch),
        await looks(w, "ann", request),
        (await w.done("ann", actHistory, { act: watch, after: null, limit: 9 })).items,
      ];
      const [before, news] = [await told(old), newsAfter(old.operating, null, 50)];
      assert.ok(news.next !== null);

      const copy = takeCopy(kernelStore, state, old.store, OPERATIONS_PACKAGE.name);
      await state.storage.deleteAll();
      const w = await world(state, env);
      w.clock.advance(2 * HOUR);
      serve(w, false);
      putBack(kernelStore, w.store, OPERATIONS_PACKAGE.name, copy);
      const differ = () => differing(state, copy).filter((table) => table.startsWith(own("")));
      // Neither a capture under way nor how far a feed was read leaves with a copy.
      assert.deepEqual(differ(), [own("open"), own("reached")]);
      rebuilt(captureRebuild(w.capturing));
      rebuilt(standingActsRebuild(w.acts));
      rebuilt(operationsRebuild(w.operating));
      assert.deepEqual(differ().sort(), ["look", "open", "reached", "run", "run_link", "run_page"].map(own));
      const once = JSON.stringify(differing(state, copy));
      rebuilt(operationsRebuild(w.operating));
      assert.equal(JSON.stringify(differing(state, copy)), once, "done again, it comes to the same");
      assert.deepEqual(await told(w), before);
      assert.deepEqual((await looks(w, "ann", waits))[0]?.found, { found: "not_sent", why: "act_not_in_force" });
      assert.deepEqual(
        (await run(w))?.pages.map(({ read }) => read),
        ["read", "not_reached"],
      );

      // What a member's browser presents doesn't leave with a copy, and is read again at an act of theirs.
      await plant(w, "ann", { addresses: [`${SITE}/none.txt`] });
      await w.wake();
      await w.pass(HOUR);
      assert.equal((await looks(w, "ann", waits))[0]?.found.found, "first");
      const next = newsAfter(w.operating, news.next, 50).news;
      assert.deepEqual(
        next.map(({ act }) => act),
        [waits],
      );
      assert.equal((await run(w))?.ended?.cut, null);
      await w.pass(DAY + HOUR);
      const later = await run(w);
      assert.deepEqual([later?.run, later?.ended?.cut], [2, null]);
      assert.ok(
        later?.fetched.some((one) => one.address === at("b.txt") && one.filed),
        JSON.stringify(later),
      );
    },
});
