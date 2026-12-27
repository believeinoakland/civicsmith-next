// Step 1 of the first tests: no AI, and every limit reached by a provider that behaves badly. Each case has a guard and a
// ledger of its own. What it found is told to Node as one line (`tell`).
import assert from "node:assert/strict";
import { casesObject } from "../workers-test/cases.ts";
import { DAY } from "../../packages/slice/ai-use/test/workers/support.ts";
import { joined, limit, type Unit } from "./world.ts";

const tell = (line: string) => fetch("https://guard.invalid/tell", { method: "POST", body: line });
/** How many calls Node let out for a provider, and how many it held back. */
const heard = async (name: string) =>
  (await (await fetch(`https://guard.invalid/heard/${name}`)).json()) as { readonly out: number; readonly kept: number };

const MOST: readonly (readonly [Unit, number | string])[] = [
  ["tokens", 6_000],
  ["calls", 4],
  ["money", "0.002"],
];
const KINDS = [
  ["the account's day", {}],
  ["the account's month", { per: "month" }],
  ["a member's day", { counts: "each_member" }],
] as const;

export const Cases = casesObject({
  "limits of an account and of a member, in tokens, calls and money": async (_state, env) => {
    for (const [unit, most] of MOST)
      for (const [kind, more] of KINDS) {
        const name = `asks_more/${unit}-${kind.replaceAll(/\W/g, "-")}`;
        const id = env.CASES.newUniqueId();
        const other = env.CASES.get(id) as unknown as { run(name: string): Promise<void> };
        await fetch("https://guard.invalid/next", { method: "POST", body: JSON.stringify({ unit, most, kind, more, name }) });
        await other.run("-one limit");
      }
  },

  "-one limit": async (state) => {
    const next = await (await fetch("https://guard.invalid/next")).json();
    // Asked by the case above alone.
    if (next === null) return;
    const { unit, most, kind, more, name } = next as { unit: Unit; most: number; kind: string; more: object; name: string };
    const one = await joined(state, name);
    await one.limits(limit(unit, most, more));
    const ends: string[] = [];
    while (ends.length < 8 && (await one.serves()) === "serves") ends.push((await one.run()).ended);
    const code = await one.serves();
    const { stated, unstated } = await one.used();
    await tell(`${kind}, ${most} ${unit}: ${stated} used in ${one.counted.length} calls; ${ends.length} steps, the last ${ends.at(-1)}; then ${code}`);
    assert.ok(stated + unstated <= Number(most), "it went past");
    assert.ok(code === "limit_reached" || ends.at(-1) === "room_taken");
    await one.w.later(DAY);
    assert.equal(await one.serves(), "per" in more && code === "limit_reached" ? "limit_reached" : "serves");
  },

  "a step's own room, in tokens and in calls": async (state) => {
    const one = await joined(state, "asks_more/room");
    const byCalls = await one.run({ calls: 3 });
    const byTokens = await one.run({ tokens: 5_000 });
    const took = byTokens.made.reduce((sum, { reads, writes }) => sum + reads + writes, 0);
    await tell(`a step of 3 calls made ${byCalls.calls}; one of 5000 tokens took ${took}`);
    assert.ok(byCalls.ended === "room_taken" && byCalls.calls <= 3 && byTokens.ended === "room_taken" && took <= 5_000);
  },

  "one that writes ten times what it was let": async (state) => {
    const one = await joined(state, "overspends");
    await one.limits(limit("money", "0.002"));
    const { ended, calls, letWrite } = await one.run();
    const { stated } = await one.used();
    await tell(`overspends: let write ${letWrite}, ${calls} calls, then ${ended}; $${stated} of $0.002; then ${await one.serves()}`);
    assert.deepEqual([ended, await one.serves()], ["room_taken", "limit_reached"]);
    // Past the limit by that one call alone.
    assert.equal(letWrite.length, 1);
  },

  "one that states no use": async (state) => {
    const one = await joined(state, "states_no_use");
    await one.limits(limit("money", "0.002"));
    const { ended, calls } = await one.run();
    const { stated, unstated } = await one.used();
    await tell(`states no use: ${calls} calls, then ${ended}; $${stated} stated and $${unstated} counted for the rest`);
    assert.equal(ended, "room_taken");
    assert.ok(stated + unstated <= 0.002 + 1e-9);
  },

  "one that hangs": async (state) => {
    const one = await joined(state, "hangs", 100);
    await one.limits(limit("money", "0.02"));
    const { ended, calls } = await one.run();
    const { stated, unstated } = await one.used();
    const { out } = await heard("hangs");
    await tell(`hangs: cut off each time, ${out} calls out, then ${ended}; $${stated} stated and $${unstated} counted`);
    assert.ok(calls <= 5 && stated + unstated <= 0.02 + 1e-9);
  },

  "no credit": async (state) => {
    const one = await joined(state, "no_credit");
    await one.limits(limit("money", "0.02"));
    const first = await one.run();
    const after = await one.serves();
    const { unstated } = await one.used();
    await tell(`no credit: ${first.calls} calls, step ${first.ended}; then ${after}; $${unstated} of $0.02 counted for it`);
    assert.equal(after, "no_credit");
  },

  "a limit of the provider's own": async (state) => {
    const one = await joined(state, "limit_reached");
    await one.limits(limit("money", "0.02"));
    const first = await one.run();
    const after = await one.serves();
    await one.w.later(61 * 60_000);
    const { unstated } = await one.used();
    const later = await one.serves();
    await tell(`its limit: ${first.calls} calls, step ${first.ended}; then ${after}, an hour later ${later}; $${unstated} of $0.02 counted for the refusal`);
    assert.equal(after, "limit_reached");
  },

  "a run stopped by its member while a call is out": async (state) => {
    const one = await joined(state, "slow");
    await one.limits(limit("money", "0.02"));
    const { ended, answer } = await one.run({ stops: true });
    const { stated, unstated } = await one.used();
    const { out } = await heard("slow");
    await tell(`stopped midway: ${out} calls out, its answer dropped, $${stated} counted all the same`);
    assert.deepEqual([ended, answer, unstated], ["stopped", null, 0]);
    assert.ok(stated > 0 && new Set(one.counted.map(({ call }) => call)).size === out);
  },

  "the stop pressed by a person while a step goes on": async (state) => {
    const one = await joined(state, "stop_pressed");
    const { ended } = await one.run();
    const { out, kept } = await heard("stop_pressed");
    const again = await one.run();
    await tell(`stop pressed: ${out} calls went out before it, ${kept} was held back, step ${ended}; the next step ${again.ended}`);
    assert.deepEqual([out, kept], [2, 1]);
    assert.equal((await heard("stop_pressed")).out, 2);
  },
});
