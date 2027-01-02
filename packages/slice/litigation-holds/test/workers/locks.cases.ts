// What becomes of a thing that is to go while a hold stands, and what a member says who was told of its dispute.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { isLocked, type LockAsked, registerLocks } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, DUES, MINE, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  askedToKeep,
  destroyLockedCopy,
  expungeFromHolds,
  LITIGATION_HOLDS_PACKAGE,
  lockJudge,
  recordPressure,
  sayItBears,
  tellOfHold,
} from "../../contract.ts";
import { action, aloneOf, holdsOf, placed, release, words, world } from "./world.ts";

const CONFIDENTIAL = { ground: "confidential" } as const;
const MINUTES = 60_000;
/** What is judged of one thing, or of the whole store, by what else the asking says. */
const judging =
  (w: World) =>
  (bundle: Id<string> | null, more: Partial<LockAsked> = {}) =>
    lockJudge(holdsOf(w))({
      over: bundle === null ? { form: "whole" } : { form: "bundle", bundle },
      ...{ about: [], own: null, ...CONFIDENTIAL, ...more },
    });
const saysOf = (w: World, who: Who, of: readonly string[], holds: readonly (readonly [string, boolean])[]) =>
  w.done(who, sayItBears, { of, holds: holds.map(([hold, bears]) => ({ hold, bears })) });
const codes = async (w: World, who: Who) =>
  (await w.items(who, LITIGATION_HOLDS_PACKAGE)).map(({ summary }) => [summary.code, summary.values.about]);

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a thing is refused only where all who see it may see the hold, goes for good where its owner alone ever saw it, and is else locked":
    async (state, env) => {
      const w = world(state, env);
      const judge = judging(w);
      const office = await entity(w, "office", "Harbour Master");
      const [ours, free, hidden] = [
        await action(w, office),
        await action(w, office, null),
        await action(w, office, MINE),
      ];
      const paper = async (name: string, project: Id<string> | null) => {
        const { document } = await bring(w, `The ${name} says that the lease was signed.\n`);
        if (project !== null) await limit(w, document, [project]);
        return document;
      };
      const [loose, limited, mine] = [
        await paper("loose", null),
        await paper("limited", TIPS),
        await paper("mine", MINE),
      ];
      // It is asked in the project, and the whole team may see it.
      const asked = await opened(w, "Was it signed?", { project: TIPS });
      const all = [TIPS, DUES, ours, free, loose, limited, asked, null] as const;
      const each = () => Promise.all(all.map((one) => judge(one)));
      assert.ok((await each()).every((one) => one === "no_hold"));

      const onTips = await placed(w, { project: TIPS });
      const [covered, locked] = ["covered", "locked"] as const;
      assert.deepEqual(await each(), [covered, locked, covered, locked, locked, covered, locked, locked]);
      assert.equal(await judge(null, { about: [ours] }), covered);

      // A matter that was its creator's alone ever since; and one of which that can't be told.
      assert.deepEqual([await judge(MINE), await judge(hidden)], [locked, locked]);
      aloneOf(w).set(MINE, "bo" as never);
      assert.deepEqual([await judge(MINE), await judge(hidden)], ["free", "free"]);
      // Whoever placed a hold is asked of their own things too.
      aloneOf(w).set(MINE, "ann" as never);
      assert.equal(await judge(hidden), "unknown");
      // It was limited to the matter only after others could see it.
      assert.equal(await judge(mine), locked);
      await release(w, onTips);

      await placed(w, { action: free });
      assert.deepEqual(await each(), [locked, locked, locked, covered, locked, locked, locked, locked]);
      await placed(w, { action: hidden });
      assert.equal(await judge(hidden), covered);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "what only its owner sees waits for their answer on every dispute they were told of, and any yes locks it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const judge = judging(w);
    const of = (thing: string, member: Who = "cy") => judge(null, { own: { member: member as never, thing } });
    const first = await placed(w, { project: TIPS }, null, "ann", ["cy"]);
    assert.equal(
      await w.refused("ann", tellOfHold, { hold: first, dispute: null, tell: ["nobody"] }),
      "member_not_active",
    );
    const second = await placed(w, { project: DUES });
    assert.deepEqual([await of("note", "dee"), await of("note")], ["free", "unknown"]);
    await w.done("ann", tellOfHold, { hold: second, dispute: words("The harbour dues."), tell: ["cy"] });
    const { holds } = await w.done("cy", askedToKeep, {});
    assert.deepEqual(
      holds.map(({ hold, dispute, by }) => [hold, dispute, by]),
      [
        [first, "The lease of the pier.", "ann"],
        [second, "The harbour dues.", "ann"],
      ],
    );
    assert.deepEqual(await w.done("dee", askedToKeep, {}), { holds: [] });

    const no = [
      [first, false],
      [second, false],
    ] as const;
    // Whoever was told of nothing gets the same answer, and nothing is kept of it.
    assert.deepEqual(await saysOf(w, "dee", ["note"], no), { said: true });
    assert.equal(w.keeps(LITIGATION_HOLDS_PACKAGE, '"dee"').length, 0);
    await saysOf(w, "cy", ["half"], [[first, false]]);
    assert.equal(await of("half"), "unknown");
    await saysOf(
      w,
      "cy",
      ["both"],
      [
        [first, true],
        [second, false],
      ],
    );
    await saysOf(w, "cy", ["both", "note"], no);
    assert.deepEqual([await of("both"), await of("note"), await of("other")], ["locked", "free", "unknown"]);
    // What is theirs by its place may go by another name in the act that is sent again at once, and is then kept; so is
    // what goes on a schedule. Of the next thing they are asked.
    aloneOf(w).set(MINE, "cy" as never);
    assert.equal(await judge(MINE), "locked");
    w.clock.advance(2 * MINUTES);
    assert.deepEqual([await of("note"), await judge(MINE)], ["free", "unknown"]);
    // What they said of the project is of the act sent again at once, and not of the next thing in it.
    await saysOf(w, "cy", [MINE], no);
    assert.equal(await judge(MINE), "free");
    w.clock.advance(2 * MINUTES);
    assert.deepEqual([await of("note"), await judge(MINE)], ["free", "unknown"]);
    w.clock.advance(9 * MINUTES);
    assert.deepEqual(
      [await of("note"), await judge(MINE), await judge(MINE, { ground: null })],
      ["unknown", "unknown", "locked"],
    );

    await saysOf(w, "cy", ["note"], no);
    const third = await placed(w, { project: TIPS }, null, "ann", ["cy"]);
    assert.equal(await of("note"), "unknown", "one they were told of since");
    await release(w, third);
    assert.equal(await of("note"), "free");
    await release(w, second);
    assert.deepEqual((await codes(w, "cy")).toSorted(), [
      ["asked_to_keep", "The lease of the pier"],
      ["dispute_over", "The harbour dues"],
      ["dispute_over", "The lease of the pier"],
    ]);
    assert.deepEqual(await codes(w, "dee"), []);
    // Whoever placed a hold needs no telling of its dispute.
    assert.ok((await codes(w, "ann")).every(([code]) => code === "hold_released"));
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a locked copy is destroyed by the id of its thing, with one answer for copy or none, and goes a day after the last hold":
    async (state, env) => {
      const w = world(state, env);
      value(registerLocks(w.store, lockJudge(holdsOf(w))));
      const { store } = w.holds(LITIGATION_HOLDS_PACKAGE);
      const hold = await placed(w, { project: TIPS });
      const locked = async (): Promise<string> => {
        const { pressure } = await w.done("ann", recordPressure, {
          ...{ project: null, on: "2026-05-30", held: { account: words("Rosa Quill rang us.") } },
          pressure: { kind: "other", note: words("Rosa Quill will write.") },
        });
        const what = [{ pressure }];
        await w.done("ann", expungeFromHolds, { what, ground: CONFIDENTIAL, reason: "It names a private person." });
        assert.deepEqual([w.keeps(LITIGATION_HOLDS_PACKAGE, "Rosa Quill"), isLocked(store, null)], [[], true]);
        return pressure;
      };
      const destroying = (of: string) =>
        ({ of, ground: { ground: "unlawful_to_hold" }, reason: "It may not be held." }) as const;
      const first = await locked();
      assert.equal(await w.refused("ann", destroyLockedCopy, destroying(TIPS)), "too_wide");
      assert.equal(isLocked(store, null), true);
      for (let times = 0; times < 2; times += 1) {
        assert.deepEqual(await w.done("ann", destroyLockedCopy, destroying(first)), { done: true });
        assert.equal(isLocked(store, null), false);
      }

      await locked();
      await release(w, hold);
      await w.pass(DAY - MINUTES);
      assert.equal(isLocked(store, null), true);
      await w.pass(MINUTES);
      assert.equal(isLocked(store, null), false);
    },
});
