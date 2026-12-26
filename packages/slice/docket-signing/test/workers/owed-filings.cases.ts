import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { published } from "@civicsmith/world-docket/cases";
import { docketOwes } from "../../contract.ts";
import { codesTold, letterFiled, placed, told } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  "a response is owed until it is listed, and again once its entry is taken back": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const { filing } = await letterFiled(w, of);
    const owes = async () => {
      const { items } = await w.done("bo", docketOwes, { case: of, after: null, limit: 50 });
      return items.map((one) => one.owes === "filing" && [one.filing, one.kind, one.bars, one.withdrawn]);
    };
    assert.deepEqual(await owes(), [[filing, "response", [], null]]);
    const [item] = await told(w, "bo");
    assert.ok(item !== undefined && typeof item.door !== "string");
    assert.equal(item.summary.code, "response_owed");
    assert.deepEqual(
      item.door?.map((one) => [one.op.name, one.on?.id]),
      [["place_entry", filing]],
    );
    await placed(w, { place: "filing", filing });
    assert.deepEqual(await owes(), []);
    assert.deepEqual(await codesTold(w, "bo"), []);
    await placed(w, { place: "take_back", case: of, entry: 1, reason: "The wrong letter was listed." });
    assert.deepEqual(await owes(), [[filing, "response", [], null]]);
  },
});
