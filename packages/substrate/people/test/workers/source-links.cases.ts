// Who is told that a source is linked to a person, whom it names, and who was told that.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { expungeOfPerson, linkSourceToPerson, peopleLocked, readSourceLink, sourceLinksOf } from "../../contract.ts";
import { act, entity, looked, refusedWith, world, wrote } from "./support.ts";

const ASK = { source: "SRC-1", person: null };

export const Cases = casesObject({
  // canon:3jyfzs — The link from a source to a person the record examines is protected, at its own narrowest visibility
  // canon:zy2aav — A stored detail names who may read it, and every read is logged
  "its readers alone are told that a link stands, and each time one is shown whom it names they all see it": async (
    s,
  ) => {
    const w = await world(s);
    const pat = await entity(w, "person", "Pat Lee");
    w.sources.set("SRC-1", ["ann", "bo"]);
    const linking = { source: "SRC-1", person: pat, evidence: "Their own account.", sight: ["ann", "bo"] };
    await wrote(w, linkSourceToPerson, linking);
    const [told] = await looked(w, sourceLinksOf, ASK, w.ctx.bo);
    if (told === undefined) assert.fail("Bo is told of none");
    assert.deepEqual([told.sight, told.by, told.reads], [["ann", "bo"], "ann", []]);
    assert.ok(!JSON.stringify(told).includes(pat) && !JSON.stringify(told).includes(linking.evidence));
    for (const ctx of [w.ctx.admin, w.ctx.assistant]) assert.deepEqual(await looked(w, sourceLinksOf, ASK, ctx), []);
    refusedWith(await act(w, readSourceLink, { link: told.link }, w.ctx.admin), "source_link_unknown");
    refusedWith(await act(w, readSourceLink, { link: "no such link" }), "source_link_unknown");
    refusedWith(await act(w, readSourceLink, { link: told.link }, w.ctx.sessionless), "not_a_member");

    w.clock.advance(1000);
    const read = await wrote(w, readSourceLink, { link: told.link }, w.ctx.bo);
    assert.deepEqual([read.person, read.evidence], [pat, linking.evidence]);
    const readers = async (ctx = w.ctx.ann) =>
      (await looked(w, sourceLinksOf, ASK, ctx)).map(({ reads }) => reads.map(({ by }) => by));
    assert.deepEqual([await readers(), await readers(w.ctx.bo)], [[["bo"]], [["bo"]]]);

    // Said again, the link that was read is replaced: it is read by its id no more, and its reading stays told.
    w.clock.advance(1000);
    await wrote(w, linkSourceToPerson, { ...linking, sight: ["ann"] });
    refusedWith(await act(w, readSourceLink, { link: told.link }), "source_link_unknown");
    assert.deepEqual([await readers(), await readers(w.ctx.bo)], [[["bo"]], []]);
  },

  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "a link's readings go into its readers' parts alone, come back once with the link, and go when it is expunged":
    async (s) => {
      const w = await world(s);
      const pat = await entity(w, "person", "Pat Lee");
      w.sources.set("SRC-1", ["ann"]);
      await wrote(w, linkSourceToPerson, { source: "SRC-1", person: pat, evidence: "Told.", sight: ["ann"] });
      const [told] = await looked(w, sourceLinksOf, ASK);
      await wrote(w, readSourceLink, { link: told?.link });
      const part = peopleLocked(w.people).seen(w.ctx.ann);
      assert.deepEqual(part.map(({ table }) => String(table)).sort(), ["source_link", "source_link_read"]);
      assert.deepEqual(peopleLocked(w.people).seen(w.ctx.bo), []);
      const before = await looked(w, sourceLinksOf, ASK);

      await s.storage.deleteAll();
      const other = await world(s);
      const there = peopleLocked(other.people);
      const opened = "2026-12-24T09:00:00.000Z" as Instant;
      for (const _ of [1, 2]) assert.equal(there.putBack(part, opened), 0);
      assert.deepEqual(await looked(other, sourceLinksOf, ASK), before);

      await wrote(other, expungeOfPerson, {
        item: { source: "SRC-1", person: pat },
        ground: { ground: "unlawful_to_hold" },
      });
      assert.deepEqual(await looked(other, sourceLinksOf, ASK), []);
      assert.ok(!there.seen(other.ctx.ann).some(({ table }) => String(table) === "source_link_read"));
      assert.equal(there.putBack(part, opened), 0);
      assert.ok(!there.seen(other.ctx.ann).some(({ table }) => String(table) === "source_link_read"));
    },
});
