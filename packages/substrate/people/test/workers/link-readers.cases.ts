// Who can be named to read a source's link to a person, and what is told of one who has left since.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { expungeOfPerson, linkSourceToPerson, peopleLocked, readSourceLink, sourceLinksOf } from "../../contract.ts";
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
    const cannotRead = async () => (await looked(w, sourceLinksOf, ASK)).map((one) => [one.sight, one.cannotRead]);
    assert.deepEqual(await cannotRead(), [[["ann", "bo"], []]]);
    w.left.add("bo");
    assert.deepEqual(await cannotRead(), [[["ann", "bo"], ["bo"]]]);
    refusedWith(await act(w, linkSourceToPerson, link(["ann", "bo"])), "member_not_active");
  },

  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  // canon:a6c3f3 — A member chooses a handle, unique across the copy
  "whoever joins under a handle that an earlier link names learns nothing of it, and its readers are told": async (
    s,
  ) => {
    const w = await world(s);
    const pat = await entity(w, "person", "Pat Lee");
    w.sources.set("SRC-1", ["ann", "bo"]);
    const item = { source: "SRC-1", person: pat };
    const made = await wrote(w, linkSourceToPerson, { ...item, evidence: "Their own account.", sight: ["ann", "bo"] });
    const [held] = await looked(w, sourceLinksOf, ASK);
    assert.ok(held !== undefined);
    const ofBo = () => peopleLocked(w.people).seen(w.ctx.bo).length;
    assert.ok(ofBo() > 0);

    w.joined.set("bo", new Date(Date.parse(made.at) + 1).toISOString() as Instant);
    assert.deepEqual(await looked(w, sourceLinksOf, ASK, w.ctx.bo), []);
    refusedWith(await act(w, readSourceLink, { link: held.link }, w.ctx.bo), "source_link_unknown");
    const ground = { ground: "court_order", order: "No. 5" };
    refusedWith(await act(w, expungeOfPerson, { item, ground }, w.ctx.bo), "source_unknown");
    assert.equal(ofBo(), 0);
    assert.deepEqual(
      (await looked(w, sourceLinksOf, ASK)).map((one) => one.cannotRead),
      [["bo"]],
    );
  },
});
