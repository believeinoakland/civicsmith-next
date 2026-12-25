import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { askForCheck, checksOf, FEED_ITEMS, forwardTask, readTask, recordCheck, takeCheck } from "../../contract.ts";
import { type FeedWorld, world } from "./world.ts";

const label = "land surveying";
const ask = (document: string) => ({
  project: TIPS,
  of: { kind: "document", id: document },
  expertise: label,
  note: "Is the parcel right?",
});
/** Members with the expertise: ann, who asks, bo, who wrote it in capitals, and cy, whose own is confirmed. */
const holding = (w: FeedWorld) => {
  for (const [who, written, confirmed] of [
    ["ann", label, false],
    ["bo", "Land Surveying", false],
    ["cy", label, true],
  ] as const)
    w.said.expertise.set(who, [{ label: written, confirmed }]);
};
const codes = async (w: FeedWorld, who: string) =>
  (await w.feed(who)).filter(({ kind }) => kind.startsWith("check_")).map(({ summary }) => summary.code);

export const Cases = casesObject({
  // canon:v1cqjq — A project owner may ask for a check by naming an expertise
  // canon:9thqks — A task addressed by expertise closes for the others, saying who took it
  "a check asked by expertise reaches all who hold it, closes for them once one takes it, and is told as untaken":
    async (state, env) => {
      const w = world(state, env);
      holding(w);
      const { document } = await bring(w, "The parcel.\n");
      assert.equal(await w.refused("bo", askForCheck, ask(document)), "not_an_owner");
      const none = { ...ask(document), expertise: "accounting" };
      assert.equal(await w.refused("ann", askForCheck, none), "nobody_to_ask");
      const { task, reached } = await w.done("ann", askForCheck, ask(document));
      assert.equal(reached, 2);
      assert.deepEqual(
        [await codes(w, "ann"), await codes(w, "bo"), await codes(w, "cy"), await codes(w, "dee")],
        [["untaken"], ["asked"], ["asked"], []],
      );
      assert.equal(await w.refused("dee", takeCheck, { task }), "task_unknown", "dee was not asked");
      const says = { task, says: "concern", words: "The parcel is the next one." };
      assert.equal(await w.refused("bo", recordCheck, says), "check_untaken");
      await w.done("cy", takeCheck, { task });
      const late = await w.ask("bo", takeCheck, { task });
      assert.deepEqual(late.ok || [late.code, late.items], ["check_taken", ["cy"]]);
      assert.deepEqual([await codes(w, "ann"), await codes(w, "bo"), await codes(w, "cy")], [[], [], ["taken_by_you"]]);
      assert.equal(await w.refused("bo", recordCheck, says), "task_anothers");
      await w.done("cy", recordCheck, says);
      assert.equal(await w.refused("bo", recordCheck, says), "task_resolved");
      assert.deepEqual(await codes(w, "cy"), []);
      const { checks } = await w.done("dee", checksOf, { of: { kind: "document", id: document } });
      assert.deepEqual(
        checks.map(({ by, takenBy, said }) => [by, takenBy, said?.says, said?.expertise, said?.confirmed]),
        [["ann", "cy", "concern", label, true]],
      );
    },

  "a check reaches nobody who may not see its document, is asked again when its taker leaves, and goes to another":
    async (state, env) => {
      const w = world(state, env);
      holding(w);
      w.here.projects.get(TIPS)?.joined.add("dee");
      const { document } = await bring(w, "The parcel.\n");
      await limit(w, document, [TIPS]);
      const { task, reached } = await w.done("ann", askForCheck, ask(document));
      assert.equal(reached, 1, "cy holds the expertise and may not see it");
      await w.done("bo", takeCheck, { task });
      const bo = w.here.members.get("bo") ?? assert.fail("bo is a member");
      bo.active = false;
      const of = { kind: "document", id: document };
      assert.equal((await w.done("ann", checksOf, { of })).checks[0]?.takenBy, null, "before it is routed again too");
      await w.settle();
      assert.deepEqual(await codes(w, "ann"), ["untaken"]);
      bo.active = true;
      assert.deepEqual(await codes(w, "bo"), ["asked"]);
      await w.done("bo", takeCheck, { task });
      await w.done("bo", forwardTask, { task, to: "dee", note: "You walked it." });
      const [passed] = await w.ofKind("dee", FEED_ITEMS.checkAsked);
      assert.deepEqual(passed?.summary, {
        code: "passed_to_you",
        values: { by: "ann", expertise: label, note: "Is the parcel right?", from: "bo", said: "You walked it." },
      });
      await w.done("dee", recordCheck, { task, says: "holds", words: "I walked the line." });
      const { checks } = await w.done("ann", checksOf, { of });
      assert.deepEqual([checks[0]?.said?.expertise, checks[0]?.said?.confirmed], [null, false], "dee declared none");
      assert.deepEqual(
        (await w.done("ann", readTask, { task })).history.map(({ did, from, to, how }) => [did, from, to, how]),
        [
          ["made", null, null, null],
          ["taken", null, "bo", "member"],
          ["routed", "bo", null, null],
          ["taken", null, "bo", "member"],
          ["forwarded", "bo", "dee", "member"],
          ["resolved", "dee", null, null],
        ],
      );
      assert.equal(await w.refused("cy", checksOf, { of }), "item_unknown");
    },
});
