// Which offices an act after a given one made be read as another, though they were parted again since.
import assert from "node:assert/strict";
import type { EntityId } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  confirmOffices,
  correctOffice,
  lastOfficeAct,
  officesReadAlike,
  officesReadAlikeSince,
} from "../../contract.ts";
import { entity, world, wrote } from "./support.ts";

async function offices(s: DurableObjectState) {
  const w = await world(s);
  return {
    named: async (label: string) => (await entity(w, "office", label)) as EntityId,
    confirm: (...some: EntityId[]) => wrote(w, confirmOffices, { offices: some }, w.ctx.admin),
    correct: (office: EntityId, to: EntityId) => wrote(w, correctOffice, { office, to }, w.ctx.admin),
    now: () => lastOfficeAct(w.organisations),
    alike: (office: EntityId) => officesReadAlike(w.organisations, office),
    since: (office: EntityId, act: number) => officesReadAlikeSince(w.organisations, office, act),
  };
}

export const Cases = casesObject({
  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "an office corrected to another and parted again between two looks is told, with those that led to it": async (s) => {
    const { named, confirm, correct, now, alike, since } = await offices(s);
    const [clerk, desk, window] = [await named("Town Clerk"), await named("Clerk's Desk"), await named("Window 2")];
    await correct(window, desk);
    const looked = now();
    await correct(desk, clerk);
    await confirm(desk);
    assert.deepEqual(alike(clerk), [clerk], "nothing is left of it now");
    assert.deepEqual([...since(clerk, looked)].sort(), [desk, window].sort());
    assert.deepEqual([since(desk, looked), since(window, looked)], [[clerk], [clerk]]);
    assert.deepEqual(since(clerk, now()), [], "and none by an act after the last");
  },

  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  "one read as the same already is told only once parted and joined again": async (s) => {
    const { named, confirm, correct, now, since } = await offices(s);
    const [clerk, desk, window, city] = [
      await named("Town Clerk"),
      await named("Clerk's Desk"),
      await named("Window 2"),
      await named("City Clerk"),
    ];
    await correct(window, desk);
    await correct(desk, clerk);
    const looked = now();
    await correct(window, clerk);
    assert.deepEqual(since(clerk, looked), [], "led to it by another way");
    await correct(clerk, city);
    assert.deepEqual([since(clerk, looked), since(desk, looked)], [[city], [city]], "moved on together");
    const moved = now();
    await confirm(window);
    assert.deepEqual([since(clerk, moved), since(window, moved)], [[], []], "parting tells none");
    await correct(window, city);
    assert.deepEqual(since(clerk, moved), [window]);
  },
});
