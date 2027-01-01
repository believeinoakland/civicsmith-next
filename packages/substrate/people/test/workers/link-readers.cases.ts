// Who can be named to read a source's link to a person, and what is told of one who has left since.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { linkSourceToPerson, sourceLinksOf } from "../../contract.ts";
import { act, entity, looked, refusedWith, world, wrote } from "./support.ts";

const ASK = { source: "SRC-1", person: null };

export const Cases = casesObject({
  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  "a link names only active members, each other handle is told back, and one who left since is told as that": async (
    s,
  ) => {
    const w = await world(s);
    const pat = await entity(w, "person", "Pat Lee");
    w.sources.set("SRC-1", ["ann", "bo"]);
    const link = (sight: readonly string[]) => ({
      source: "SRC-1",
      person: pat,
      evidence: "Their own account.",
      sight,
    });
    const slipped = await act(w, linkSourceToPerson, link(["ann", "bne", "nobodyhere"]));
    refusedWith(slipped, "member_not_active");
    assert.deepEqual((slipped as { readonly facts?: unknown }).facts, [
      { name: "name", value: "bne" },
      { name: "name", value: "nobodyhere" },
    ]);
    assert.deepEqual(await looked(w, sourceLinksOf, ASK), []);

    await wrote(w, linkSourceToPerson, link(["ann", "bo"]));
    const notActive = async () => (await looked(w, sourceLinksOf, ASK)).map((one) => [one.sight, one.notActive]);
    assert.deepEqual(await notActive(), [[["ann", "bo"], []]]);
    w.left.add("bo");
    assert.deepEqual(await notActive(), [[["ann", "bo"], ["bo"]]]);
    refusedWith(await act(w, linkSourceToPerson, link(["ann", "bo"])), "member_not_active");
  },
});
