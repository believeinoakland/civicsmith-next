// Who asks, agrees, stops and downloads, who is told of it, and what anybody else can notice.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, DUES, MINE, member, TIPS, value, type Who, type World } from "@civicsmith/world";
import {
  agreeToLockedCopies,
  askForLockedCopies,
  HELD_COPIES_PACKAGE,
  openTakings,
  stopLockedCopies,
  takingsOf,
} from "../../contract.ts";
import { lockOf, partFor, placed, read, release, world } from "./world.ts";

const reason = "Our lawyer needs them.";
const ask = async (w: World, hold: string, who: Who = "ann") =>
  (await w.done(who, askForLockedCopies, { hold, reason })).taking;
const agree = async (w: World, taking: string, who: Who = "eve") =>
  (await w.done(who, agreeToLockedCopies, { taking, lock: await lockOf(w) })).taking;
const codes = async (w: World, who: Who) =>
  (await w.items(who, HELD_COPIES_PACKAGE)).map(({ summary }) => summary.code).sort();
const standsOf = async (w: World, hold: string, who: Who = "ann") =>
  (await w.done(who, takingsOf, { hold })).takings.map(({ stands }) => stands);
const answered = async (asking: ReturnType<typeof partFor>) => {
  const answer = await asking;
  return answer.ok ? "given" : answer.code;
};

export const Cases = casesObject({
  // canon:yeq2a5 — `slice/held-copies`: a litigation hold's locked copies, taken out for a lawyer
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "one member asks and another agrees, a day passes, every administrator is told of each step and nobody else learns of the hold":
    async (state, env) => {
      const w = world(state, env);
      // Fay administers too, and has for long: so somebody is told besides the two whose acts they are.
      w.here.members.set("fay", member({ administers: true }));
      const hold = await placed(w, MINE);
      assert.deepEqual((await w.done("eve", openTakings, {})).takings, []);
      assert.equal(await w.refused("ann", askForLockedCopies, { hold, reason: " " }), "text_malformed");
      const { taking, ...asked } = await ask(w, hold);
      assert.deepEqual([asked.hold, asked.stands, asked.asked.reason], [hold, "asked", reason]);
      assert.equal(await w.refused("ann", askForLockedCopies, { hold, reason }), "taking_under_way");

      // Eve administers and can't see the hold: she learns who asks and why, and not of which hold it is.
      const [seen] = (await w.done("eve", openTakings, {})).takings;
      assert.deepEqual(
        [seen?.taking, seen?.hold, seen?.asked.by, seen?.may],
        [taking, null, "ann", { agree: true, stop: true, download: false }],
      );
      assert.equal(await w.refused("eve", takingsOf, { hold }), "hold_not_found");
      const items = await w.items("eve", HELD_COPIES_PACKAGE);
      assert.ok(items.every((one) => one.case === null && !JSON.stringify(one).includes(hold)));
      // To bo, who has no part in it and can't see the hold, neither is there.
      const unseen = async (who: Who) => [
        await w.refused(who, takingsOf, { hold }),
        await w.refused(who, askForLockedCopies, { hold, reason }),
        await w.refused(who, stopLockedCopies, { taking }),
        await w.refused(who, stopLockedCopies, { taking: "LTAKE-2026-0000000000000000" }),
        await w.refused(who, agreeToLockedCopies, { taking, lock: "no lock" }),
        await answered(partFor(w, who, taking)),
        (await w.done(who, openTakings, {})).takings.length,
        await codes(w, who),
      ];
      assert.deepEqual(await unseen("bo"), [
        ...["hold_not_found", "hold_not_found", "taking_unknown", "taking_unknown", "not_an_administrator"],
        ...["taking_unknown", 0, []],
      ]);

      const lock = await lockOf(w);
      assert.equal(await w.refused("ann", agreeToLockedCopies, { taking, lock }), "your_own_asking");
      assert.equal(await w.refused("eve", agreeToLockedCopies, { taking, lock: "no lock" }), "part_lock_malformed");
      assert.equal(
        await w.refused("eve", agreeToLockedCopies, { taking, lock }, { password: null }),
        "password_required",
      );
      assert.deepEqual([(await agree(w, taking)).stands, await codes(w, "bo")], ["agreed", []]);
      assert.equal(await w.refused("eve", agreeToLockedCopies, { taking, lock }), "already_agreed");

      w.clock.advance(DAY - 1);
      assert.equal(await answered(partFor(w, "ann", taking)), "taking_not_open");
      w.clock.advance(1);
      assert.deepEqual(
        [await answered(partFor(w, "eve", taking)), await answered(partFor(w, "ann", taking, 2))],
        ["not_yours_to_download", "file_part_unknown"],
      );
      const [first, second] = [value(await partFor(w, "ann", taking)), value(await partFor(w, "ann", taking))];
      assert.equal(first.about.dispute, "The lease of the pier.");
      // Nothing was locked, and the file is made all the same.
      const { copies, left } = await read(first.entries);
      assert.deepEqual([copies, left[0]?.counts], [[], { stayedOut: 0, giverUnknown: 0, unread: false }]);

      const told = ["copies_agreed", "copies_asked", "copies_downloaded", "copies_downloaded"];
      assert.deepEqual([await codes(w, "ann"), await codes(w, "eve"), await codes(w, "bo")], [told, told, []]);
      assert.equal((await w.done("eve", stopLockedCopies, { taking })).taking.stands, "stopped");
      await assert.rejects(read(second.entries), /was stopped/);
      assert.equal(await answered(partFor(w, "ann", taking)), "taking_over");
      assert.equal(await w.refused("ann", stopLockedCopies, { taking }), "taking_over");
      assert.deepEqual(await codes(w, "ann"), [...told, "copies_stopped"]);
      assert.deepEqual(await unseen("bo"), [
        ...["hold_not_found", "hold_not_found", "taking_unknown", "taking_unknown", "not_an_administrator"],
        ...["taking_unknown", 0, []],
      ]);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "whoever placed the hold asks, else who was told of the dispute, else who sees it, and never the one who alone could agree":
    async (state, env) => {
      const w = world(state, env);
      const on = (name: string, over: Parameters<typeof member>[0]) => w.here.members.set(name, member(over));
      const may = (who: Who, hold: string) => w.refused(who, askForLockedCopies, { hold, reason });
      // Cy was told of it too, and can't see what it is on.
      const hold = await placed(w, TIPS, "bo", ["ann", "cy"]);
      assert.deepEqual([await may("ann", hold), await may("dee", hold)], ["not_yours_to_ask", "hold_not_found"]);
      const { taking } = await ask(w, hold, "bo");
      // Whoever sees the hold reads it, and stops it only with a part in it.
      w.here.projects.get(TIPS)?.joined.add("dee");
      assert.deepEqual(await standsOf(w, hold, "dee"), ["asked"]);
      assert.equal(await w.refused("dee", stopLockedCopies, { taking }), "not_yours_to_stop");
      // Bo has a part in it though they see the hold no more, and what they asked for is suspended.
      w.here.projects.get(TIPS)?.joined.delete("bo");
      assert.equal(await w.refused("bo", takingsOf, { hold }), "hold_not_found");
      assert.deepEqual([await codes(w, "bo"), await standsOf(w, hold)], [["copies_asked"], ["suspended"]]);

      assert.equal(await may("dee", hold), "not_yours_to_ask");
      on("eve", {});
      // Ann was told, and is the only one left who could agree.
      assert.equal(await may("ann", hold), "takes_two");
      assert.equal((await ask(w, hold, "dee")).stands, "asked");
      assert.deepEqual(await standsOf(w, hold), ["asked", "over"]);
    },

  // canon:yeq2a5 — `slice/held-copies`: a litigation hold's locked copies, taken out for a lawyer
  "a taking is over once its time ran out, its hold was released, or one of the two is gone": async (state, env) => {
    const w = world(state, env);
    const on = (name: string, over: Parameters<typeof member>[0]) => w.here.members.set(name, member(over));
    const hold = await placed(w, DUES);
    const first = await ask(w, hold);
    w.clock.advance(14 * DAY);
    assert.equal(await w.refused("eve", agreeToLockedCopies, { taking: first.taking, lock: "no lock" }), "taking_over");
    assert.deepEqual(await codes(w, "eve"), ["copies_asked"]);

    const second = await ask(w, hold);
    await agree(w, second.taking);
    w.clock.advance(DAY);
    assert.deepEqual(await standsOf(w, hold), ["open", "over"]);
    // Whoever agreed is no administrator any more; then they are again, and it goes on where it was.
    on("eve", {});
    assert.equal(await answered(partFor(w, "ann", second.taking)), "taking_over");
    on("eve", { administers: true });
    assert.equal(await answered(partFor(w, "ann", second.taking)), "given");
    w.clock.advance(7 * DAY);
    assert.equal(await answered(partFor(w, "ann", second.taking)), "taking_over");

    // While one of the two is gone it can be stopped, so that it isn't open at once when they are back.
    const third = await ask(w, hold);
    await agree(w, third.taking);
    on("eve", {});
    w.clock.advance(DAY);
    const [waiting] = (await w.done("ann", openTakings, {})).takings;
    assert.deepEqual([waiting?.stands, waiting?.may], ["suspended", { agree: false, stop: true, download: false }]);
    await w.done("ann", stopLockedCopies, { taking: third.taking });
    on("eve", { administers: true });
    assert.equal(await answered(partFor(w, "ann", third.taking)), "taking_over");

    const fourth = await ask(w, hold);
    await agree(w, fourth.taking);
    w.clock.advance(DAY);
    // Another is asked for while it is suspended: it is over, and what was begun of it breaks off, whoever is back.
    const begun = value(await partFor(w, "ann", fourth.taking));
    on("eve", {});
    on("dee", { administers: true });
    await ask(w, hold);
    on("eve", { administers: true });
    await assert.rejects(read(begun.entries), /is over/);
    await release(w, hold);
    assert.deepEqual(await standsOf(w, hold), ["over", "over", "stopped", "over", "over"]);
    assert.equal(await w.refused("ann", askForLockedCopies, { hold, reason }), "hold_released");
    w.clock.advance(DAY);
    assert.equal(await answered(partFor(w, "ann", fourth.taking)), "taking_over");
  },
});
