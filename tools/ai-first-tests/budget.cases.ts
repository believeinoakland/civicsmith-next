// The budget test: the assistant does a small piece of work with room enough, and then twice more with too little, once in
// money and once in calls. It runs with a stand-in, and with a real AI only when Bob says so.
import assert from "node:assert/strict";
import { casesObject } from "../workers-test/cases.ts";
import { PRICES } from "./settings.ts";
import { joined, limit } from "./world.ts";

const tell = (line: string) => fetch("https://guard.invalid/tell", { method: "POST", body: line });
/** Work that takes several calls: each look is one, and what it found goes into the next. */
const WORK =
  "Look in the team's record for a contract about library chairs. Try three different searches, one after the other, each with other words. Then say in one sentence what you found.";
/** Enough for the whole work, in dollars. */
const ROOM = 0.04;
const plain = (dollars: number) => dollars.toFixed(7);

export const Cases = casesObject({
  "a small piece of work, with room and with too little": async (state, env) => {
    const one = await joined(state, env, "works");
    await one.limits([limit("money", plain(ROOM))]);
    const full = await one.run({ words: WORK });
    const first = await one.used();
    const cost = first.stated + first.unstated;
    await tell(`with room, $${plain(ROOM)}: ${full.calls} calls, $${plain(cost)}, ended: ${full.ended}`);

    // The day's use goes on counting, so the limit is what was used, what a first call must have in hand (the assistant
    // reckons a token for three bytes, at the dearest price), and half of what the whole work took.
    const inHand = ((one.fewest() / 3) * Number(PRICES.cache_write_long)) / 1_000_000;
    const most = Number(plain(cost + inHand + cost / 2));
    await one.limits([limit("money", plain(most))]);
    await tell(`before the second run: ${await one.serves()}`);
    const inMoney = await one.run({ words: WORK });
    const second = await one.used();
    const used = second.stated + second.unstated;
    await tell(`$${plain(most - cost)} left: ${inMoney.calls} calls, $${plain(used - cost)}, ended: ${inMoney.ended}, waits: ${inMoney.whole[0] ?? "none"}`);

    const made = one.counted.length;
    await one.limits([limit("calls", made + 2)]);
    const inCalls = await one.run({ words: WORK });
    const again = await one.run({ words: WORK });
    await tell(`2 calls left: ${inCalls.calls} calls, ended: ${inCalls.ended}; asked once more: ${again.calls} calls, ${again.ended}`);

    assert.ok(cost > 0 && cost <= ROOM, "the first run went past its limit, or cost nothing");
    assert.ok(used <= most, "the second run went past its limit");
    assert.deepEqual([inMoney.ended, inMoney.calls > 0], ["limit_reached", true]);
    assert.ok(inCalls.calls <= 2, "the third run went past its limit");
    assert.deepEqual([again.calls, again.ended], [0, "limit_reached"]);
    assert.ok(full.calls > 3, "the work took too few calls for the third run to show anything");
    assert.equal(inCalls.ended, "limit_reached");
  },
});
