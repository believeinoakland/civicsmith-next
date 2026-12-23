// A member's own watch marks, which nobody else reads, and the team's flags for a second look.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  clearSecondLook,
  flagSecondLook,
  type MarkedItem,
  marksReader,
  markWatched,
  registerMarkable,
  secondLooks,
  watchMarks,
} from "../../contract.ts";
import { entity, following, id, paged, SITE, TIPS, world } from "./support.ts";

export const Cases = casesObject({
  // canon:yjtmcf — Watch mark
  // canon:25nyjs — A watch mark is read back only to the member who set it
  "a mark is the member's own: read back to them alone, on whatever they may see": async (state, env) => {
    const w = await world(state, env);
    const document = await w.fetched("ann", `${SITE}/minutes.txt`, "The council met.");
    const body = await entity(w, "body", "The Council");
    const { follow } = await following(
      w,
      "ann",
      { of: "register", address: `${SITE}/r`, about: null },
      { project: TIPS },
    );
    w.here.things.set("THING-1", { title: "A question", changes: [] });
    const items: readonly MarkedItem[] = [
      { kind: "document", id: document },
      { kind: "entity", id: body },
      { kind: "follow", id: follow },
      { kind: "thing", id: "THING-1" },
    ];
    for (const item of items) {
      const done = await w.done("ann", markWatched, { item, on: true });
      assert.deepEqual(done, { item, on: true, stood: false });
    }
    assert.equal((await w.done("ann", markWatched, { item: items[0] as MarkedItem, on: true })).stood, true);
    const marked = async (who: "ann" | "bo" | "ada") =>
      (await w.done(who, watchMarks, paged)).items.map(({ item }) => item);
    assert.deepEqual(await marked("ann"), [...items].reverse());
    assert.deepEqual([await marked("bo"), await marked("ada")], [[], []]);
    const first = await w.done("ann", watchMarks, { after: null, limit: 1 });
    const rest = await w.done("ann", watchMarks, { after: first.next, limit: 9 });
    assert.deepEqual([first.items.length, rest.items.length, rest.next], [1, 3, null]);
    for (const [who, item] of [
      ["cy", items[2]],
      ["ann", { kind: "document", id: "INFO-none" }],
      ["ann", { kind: "entity", id: "ENT-none" }],
      ["ann", { kind: "thing", id: "THING-9" }],
      ["ann", { kind: "nothing", id: "X" }],
    ] as const)
      assert.equal(await w.refused(who, markWatched, { item: item as MarkedItem, on: true }), "item_unknown");
    assert.equal(await w.refused("ann", watchMarks, { after: "x", limit: 1 }), "position_malformed");
    assert.equal(await w.refused("run", watchMarks, paged), "class_refused");
    assert.equal(await w.refused("away", markWatched, { item: items[0] as MarkedItem, on: true }), "session_required");
    await w.done("ann", markWatched, { item: items[1] as MarkedItem, on: false });
    assert.equal((await marked("ann")).length, 3);

    const reader = marksReader(w.following);
    const [ann, bo] = [await w.as("ann"), await w.as("bo")];
    assert.deepEqual(reader.marked(ann, "watched", null, 9)?.ids, ["THING-1", follow, document]);
    assert.deepEqual(reader.marked(bo, "watched", null, 9)?.ids, []);
    assert.equal(reader.marked(ann, "watched", "x", 9), null);
    assert.deepEqual(reader.marksOf(ann, [id(document), id(body)]), [
      { watched: true, flagged: null },
      { watched: false, flagged: null },
    ]);
    assert.equal(reader.marksOf(bo, [id(document)])?.[0]?.watched, false);
    assert.equal(
      reader.marksOf(
        ann,
        Array.from({ length: 201 }, () => id(document)),
      ),
      null,
    );
    const taken = (kind: string) => {
      const done = registerMarkable(w.following, kind, {} as never);
      return done.ok ? "taken" : done.code;
    };
    assert.deepEqual(["thing", "document", "other"].map(taken), [
      "markable_kind_taken",
      "markable_kind_taken",
      "taken",
    ]);
    assert.equal(await w.refused("away", watchMarks, paged), "not_a_session");
  },

  // canon:crnvxr — Find
  "an item has one open flag, read by whoever sees the item and cleared by any of them who contributes": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const item = { kind: "document", id: await w.fetched("ann", `${SITE}/minutes.txt`, "The council met.") };
    const flagged = await w.done("ann", flagSecondLook, { item, note: "The totals look wrong." });
    assert.deepEqual([flagged.stood, flagged.flag.by, flagged.flag.note], [false, "ann", "The totals look wrong."]);
    const again = await w.done("cy", flagSecondLook, { item, note: "I think so too." });
    assert.deepEqual([again.stood, again.flag.note], [true, "The totals look wrong."]);
    for (const note of ["", "  ", "two\nlines", "n".repeat(501)])
      assert.equal(await w.refused("ann", flagSecondLook, { item, note }), "note_malformed");
    const ann = await w.as("ann");
    const reader = marksReader(w.following);
    assert.deepEqual(reader.marked(ann, "flagged", null, 9)?.ids, [item.id]);
    assert.equal(reader.marksOf(ann, [id(item.id)])?.[0]?.flagged?.by, "ann");
    const listed = async (who: "ann" | "cy" | "run", open: boolean) =>
      (await w.done(who, secondLooks, { item: null, open, ...paged })).items;
    assert.equal((await listed("run", true)).length, 1);
    w.here.idle.add("bo");
    assert.equal(await w.refused("bo", clearSecondLook, { item }), "capability_missing");
    assert.equal(await w.refused("bo", flagSecondLook, { item, note: "One." }), "capability_missing");
    const cleared = await w.done("cy", clearSecondLook, { item });
    assert.equal(cleared.cleared?.by, "cy");
    assert.equal(await w.refused("ann", clearSecondLook, { item }), "not_flagged");
    assert.deepEqual([(await listed("ann", true)).length, (await listed("ann", false)).length], [0, 1]);
    const none = { kind: "document", id: "INFO-none" };
    assert.equal(await w.refused("ann", clearSecondLook, { item: none }), "item_unknown");
    assert.equal(await w.refused("ann", flagSecondLook, { item: none, note: "One." }), "item_unknown");
    assert.equal(await w.refused("ann", secondLooks, { item: none, open: true, ...paged }), "item_unknown");
    assert.equal(await w.refused("ann", secondLooks, { item, open: true, after: "x", limit: 1 }), "position_malformed");
    await w.done("ann", flagSecondLook, { item, note: "Once more." });
    await w.limit("ann", item.id, [TIPS]);
    assert.deepEqual(await listed("cy", false), []);
    assert.equal((await listed("ann", false)).length, 2);
  },
});
