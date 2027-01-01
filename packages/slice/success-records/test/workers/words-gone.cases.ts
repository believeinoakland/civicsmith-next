// Which words that a case gives were removed for good, and by which act, as the case's checks are told.
import assert from "node:assert/strict";
import { expungeFromDeterminations, readDetermination, stateCause } from "@civicsmith/slice-determinations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { carryOutcome, expungeFromSuccessRecords } from "../../contract.ts";
import { caseOf } from "./given.ts";
import { breach, carrying, day, event, harm, putRight, rested, says } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a case is told of each of its words that went, with the act by which they did": async (state, env) => {
    const w = world(state, env);
    const its = await breach(w);
    const { slot, of } = caseOf(w, its.found);
    const words: Parameters<typeof slot.movedAfter>[1]["words"][number][] = [];
    let last: string | null = null;
    const gone = () => {
      const now = slot.movedAfter(TIPS, { ...of, words }, last) ?? assert.fail("it can't be told");
      last = now.next;
      return "gone" in now && Array.isArray(now.gone) ? now.gone.map(({ at: _, ...one }) => one) : assert.fail();
    };
    const ground = { ground: "unlawful_to_hold" } as const;
    const reason = "It named a witness.";
    const act = { ground, by: "ann" };

    /** A determination that says why its act fell short, and the act that says it. */
    const withCause = async (on: `${number}-${number}-${number}`) => {
      const cause = { says: says("The clerk was away.") };
      const determination = await its.determined("noncompliant", await event(w, day(on)), its.findings, { cause });
      const { says: said } = (await w.done("ann", readDetermination, { determination })).determination.cause ?? {};
      words.push({ determination });
      return { determination, what: [{ act: said?.act ?? "" }] };
    };
    const held = await withCause("2024-06-10");
    const free = await withCause("2024-06-11");
    assert.deepEqual(gone(), []);
    w.here.hold = held.determination;
    await w.done("ann", expungeFromDeterminations, { what: held.what, ground, reason });
    assert.deepEqual(gone(), [{ of: held.determination, act, isWhole: false }]);
    // One that no hold stood over left no locked words, and its act isn't told.
    w.here.hold = false;
    await w.done("ann", expungeFromDeterminations, { what: free.what, ground, reason });
    assert.deepEqual(gone(), [{ of: free.determination, act: null, isWhole: false }]);

    const part = await harm(w, its);
    await putRight(w, its, part);
    await rested();
    const { carried } = (await w.done("ann", carryOutcome, carrying({ addressed: part }, its))).carried;
    words.push({ carried });
    assert.deepEqual(gone(), []);
    await w.done("ann", expungeFromSuccessRecords, { acts: [carried], ground, reason });
    assert.deepEqual(gone(), [{ of: carried, act, isWhole: false }]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:8ghvb1 — Undetermined is a first-class answer
  "that an earlier cause went is nothing to a case that states a later one, and that this went is told with its act":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const { slot, of } = caseOf(w, its.found);
      const cause = { says: says("The clerk was away.") };
      const determination = await its.determined("noncompliant", await event(w, day("2024-06-10")), its.findings, {
        cause,
      });
      const { says: said } = (await w.done("ann", readDetermination, { determination })).determination.cause ?? {};
      const later = { says: says("Nobody told the clerk."), shownBy: [{ piece: its.minutes }] };
      await w.done("ann", stateCause, { determination, cause: later, reason: says("We asked again.") });
      const words = [{ determination }];
      const before = slot.movedAfter(TIPS, { ...of, words }, null) ?? assert.fail("it can't be told");
      w.here.hold = determination;
      await w.done("ann", expungeFromDeterminations, {
        what: [{ act: said?.act ?? "" }],
        ground: { ground: "unlawful_to_hold" },
        reason: "It named a witness.",
      });
      const now = slot.movedAfter(TIPS, { ...of, words }, before.next) ?? assert.fail("it can't be told");
      assert.deepEqual([now.expunged, "gone" in now && now.gone, now.rules], [false, [], undefined]);
      const stated = (await w.done("ann", readDetermination, { determination })).determination.cause?.says;
      const reason = "It named a witness too.";
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeFromDeterminations, { what: [{ act: stated?.act ?? "" }], ground, reason });
      const after = slot.movedAfter(TIPS, { ...of, words }, now.next) ?? assert.fail("it can't be told");
      const gone = (("gone" in after ? after.gone : undefined) ?? []) as readonly {
        readonly of: string;
        readonly act: unknown;
      }[];
      assert.deepEqual(
        [after.expunged, gone.map((one) => [one.of, one.act])],
        [true, [[determination, { ground, by: "ann" }]]],
      );
    },
});
