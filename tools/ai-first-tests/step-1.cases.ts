// Step 1 of the first tests: no AI, and every limit reached by a provider that behaves badly, on the assistant's real desk
// and the real accounts. Each case has a guard and a ledger of its own. What it found is told to Node as one line (`tell`).
import assert from "node:assert/strict";
import { casesObject } from "../workers-test/cases.ts";
import { DAY, HOUR } from "../world/src/world.ts";
import { joined, limit, type Unit } from "./world.ts";

const tell = (line: string) => fetch("https://guard.invalid/tell", { method: "POST", body: line });
/** How many calls Node let out for a provider, and how many it held back. */
const heard = async (name: string) =>
  (await (await fetch(`https://guard.invalid/heard/${name}`)).json()) as { readonly out: number; readonly kept: number };

const MOST: readonly (readonly [Unit, number | string])[] = [
  ["tokens", 30_000],
  ["calls", 4],
  ["money", "0.012"],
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

  "-one limit": async (state, env) => {
    const next = await (await fetch("https://guard.invalid/next")).json();
    // Asked by the case above alone.
    if (next === null) return;
    const { unit, most, kind, more, name } = next as { unit: Unit; most: number; kind: string; more: object; name: string };
    const one = await joined(state, env, name);
    await one.limits([limit(unit, most, more)]);
    const { ended, waits, calls } = await one.run();
    const { stated, unstated } = await one.used();
    const after = (await one.run()).ended;
    await tell(`${kind}, ${most} ${unit}: ${stated} used in ${calls} calls, then ${ended}, ${waits.length} waits; the next run ${after}`);
    assert.ok(stated > 0 && stated + unstated <= Number(most), "it went past");
    assert.deepEqual([ended, waits, after], ["limit_reached", [], "limit_reached"]);
    await one.w.pass(DAY);
    const isMonth = "per" in more;
    assert.equal(await one.serves({ reads: 5_000 }), isMonth ? "limit_reached" : "serves");
  },

  "a run's own bounds, in calls and in tokens": async (state, env) => {
    const one = await joined(state, env, "asks_more/bounds");
    const byCalls = await one.run({ bounds: { calls: 3 } });
    const byTokens = await one.run({ bounds: { tokens: 30_000 } });
    await tell(`a run of 3 calls made ${byCalls.calls}, then ${byCalls.ended}; one of 30000 tokens took ${byTokens.spent?.tokens}, then ${byTokens.ended}`);
    assert.deepEqual([byCalls.ended, byTokens.ended], ["bound: calls", "bound: tokens"]);
    assert.ok(byCalls.calls <= 4 && Number(byTokens.spent?.tokens) <= 30_000);
  },

  "too little left for any call: the member's next account serves": async (state, env) => {
    const one = await joined(state, env, "asks_more/next");
    const second = await one.account("The second");
    await one.limits([limit("money", "0.00005")]);
    await one.limits([limit("calls", 3)], second);
    const { ended, waits, calls } = await one.run();
    const [left, took] = [await one.used(), await one.used(second)];
    await tell(`$0.00005 left on the first account: $${left.stated} taken there, ${took.stated} calls on the second, then ${ended}, ${waits.length} waits`);
    assert.deepEqual([ended, waits, left.stated + left.unstated, took.stated, calls], ["limit_reached", [], 0, 3, 3]);
  },

  "one that writes ten times what it was let": async (state, env) => {
    const one = await joined(state, env, "overspends");
    await one.limits([limit("money", "0.012")]);
    const { ended, calls } = await one.run();
    const { stated } = await one.used();
    await tell(`overspends: ${calls} calls, then ${ended}; $${stated} of $0.012; then ${await one.serves()}`);
    // Past the limit by the one call after the statement alone.
    assert.deepEqual([ended, calls, await one.serves()], ["limit_reached", 2, "limit_reached"]);
  },

  "one that states no use": async (state, env) => {
    const one = await joined(state, env, "states_no_use");
    await one.limits([limit("money", "0.012")]);
    const { ended, calls } = await one.run();
    const { stated, unstated } = await one.used();
    await tell(`states no use: ${calls} calls, then ${ended}; $${stated} stated and $${unstated} counted for the rest`);
    assert.equal(ended, "limit_reached");
    assert.ok(stated + unstated <= 0.012 + 1e-9);
  },

  "one that hangs": async (state, env) => {
    const one = await joined(state, env, "hangs", 100);
    await one.limits([limit("money", "0.02")]);
    const { ended, waits } = await one.run();
    const { stated, unstated } = await one.used();
    const { out } = await heard("hangs");
    await tell(`hangs: cut off each time, ${out} calls out, then ${ended}, waits: ${waits}; $${stated} stated and $${unstated} counted`);
    // What it waits for is that its provider answers again, and never for room.
    assert.ok(waits.every((one) => one === "provider_down"));
    assert.ok(out <= 6 && stated + unstated <= 0.02 + 1e-9 && unstated > 0);
  },

  "no credit": async (state, env) => {
    const one = await joined(state, env, "no_credit");
    await one.limits([limit("money", "0.02")]);
    const { ended, calls } = await one.run();
    const { stated, unstated } = await one.used();
    await tell(`no credit: ${calls} calls, run ${ended}; $${stated} stated and $${unstated} counted for the refusal`);
    assert.deepEqual([ended, calls, unstated], ["no_credit", 2, 0]);
  },

  "a limit of the provider's own": async (state, env) => {
    const one = await joined(state, env, "limit_reached");
    await one.limits([limit("money", "0.02")]);
    const { ended, calls } = await one.run();
    const { unstated } = await one.used();
    const after = await one.serves();
    await one.w.pass(HOUR + 60_000);
    const later = await one.serves();
    await tell(`its limit: ${calls} calls, run ${ended}; then ${after}, an hour later ${later}; $${unstated} counted for the refusal`);
    assert.deepEqual([after, later, unstated], ["limit_reached", "serves", 0]);
  },

  "a run stopped by its member while a call is out": async (state, env) => {
    const one = await joined(state, env, "slow");
    await one.limits([limit("money", "0.02")]);
    const { ended, spent } = await one.run({ stops: true });
    const { stated, unstated } = await one.used();
    const { out } = await heard("slow");
    await tell(`stopped midway: ${out} calls out, run ${ended}, ${spent?.tokens} tokens and $${stated} counted all the same`);
    assert.deepEqual([ended, unstated, new Set(one.counted.map(({ call }) => call)).size], ["stopped", 0, out]);
    assert.ok(stated > 0);
  },

  "the stop pressed by a person while a run goes on": async (state, env) => {
    const one = await joined(state, env, "stop_pressed");
    const { ended } = await one.run();
    const { out, kept } = await heard("stop_pressed");
    const again = await one.run();
    await tell(`stop pressed: ${out} calls went out before it, ${kept} was held back, run ${ended}; the next run ${again.ended}`);
    assert.deepEqual([out, kept], [2, 1]);
    assert.equal((await heard("stop_pressed")).out, 2);
  },

  "the test of a connection": async (state, env) => {
    const one = await joined(state, env, "plain");
    await one.limits([limit("money", "0.02")]);
    const { answered, trouble } = await one.tested();
    const { stated, unstated } = await one.used();
    await tell(`test of a connection: ${one.counted.length} calls, answered: ${answered}; $${stated} stated, $${unstated} not`);
    assert.deepEqual([answered, trouble, one.counted.length, unstated], [true, null, 2, 0]);
  },
});
