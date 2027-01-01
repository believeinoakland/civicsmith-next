// A date whose cited paper tells only later whether it gives the day, and then can't be read any more: it goes by what the
// daily look found last, and by nothing that a read was told.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { passagesOf, passings, promised, read, told } from "./passages.ts";
import { opened, stated, world } from "./world.ts";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
  "what a later look finds of a day holds once it can't be told, and what a read is told isn't kept": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
    const lacks = (await bring(w, "A scan of a letter.")).document;
    const has = (await bring(w, "A scan of a promise.")).document;
    // As the dates are stated, the one paper can't be read, and the other is found not to give the day.
    gives.set(has, false);
    const missing = await stated(w, action, promised(lacks, "2026-12-24"));
    const found = await stated(w, action, promised(has, "2026-12-24"));
    const both = [missing, found];
    const unread = () => gives.set(lacks, null).set(has, null);
    const readAnew = () => gives.set(lacks, false).set(has, true);
    unread();
    await w.pass(DAY / 24);

    readAnew();
    assert.deepEqual(await read(w, action, both), [
      ["pending", true, "2026-12-24"],
      ["pending", false, "2026-12-24"],
    ]);
    unread();
    assert.deepEqual(await read(w, action, both), [
      ["pending", false, "2026-12-24"],
      ["pending", true, "2026-12-24"],
    ]);

    readAnew();
    await w.pass(DAY);
    unread();
    assert.deepEqual(await read(w, action, both), [
      ["pending", true, "2026-12-24"],
      ["pending", false, "2026-12-24"],
    ]);
    await w.pass(4 * DAY);
    assert.deepEqual(await read(w, action, both), [
      ["undetermined", true, "2026-12-24"],
      ["overdue", false, "2026-12-24"],
    ]);
    assert.deepEqual(await passings(w, action), [found.clock]);
    assert.deepEqual([...(await told(w)).keys()], [found.clock]);
  },
});
