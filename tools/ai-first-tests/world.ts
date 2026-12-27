// The small world, inside workerd: the real slice/ai-use over the real slice/ai-accounts and catalog, and fleet/agent's
// real stretch, joined by a desk of a few lines that asks as slice/assistant's does. The words are invented. The agent's
// calls to the gateway go out to Node, where the guard stands.
import assert from "node:assert/strict";
import type { CallTold, Desk, Halt } from "../../packages/fleet/agent/contract.ts";
import { world as agentWorld, HELD, order } from "../../packages/fleet/agent/test/workers/world.ts";
import type { AiBinding } from "../../packages/fleet/agent/src/worker/send.ts";
import { type AccountLimit, setLimits } from "../../packages/slice/ai-accounts/contract.ts";
import type { AiId, AiPlanId, PriceLine } from "../../packages/slice/ai-catalog/contract.ts";
import { type CallHeld, type CallMade, type Chosen, myAi, type ProviderTrouble } from "../../packages/slice/ai-use/contract.ts";
import { adapter, ai, dollars, from, listOf, plan, reached, stated } from "../../packages/slice/ai-use/test/workers/lists.ts";
import { at, world as accountsWorld } from "../../packages/slice/ai-use/test/workers/support.ts";
import { CALL_MS, MODEL, MOST_WRITTEN, PRICES } from "./settings.ts";

const OPENAI = { provider: from<never>("openai"), host: from<never>("openai") };
const API = from<AiPlanId>("openai-api");
const list = listOf({
  providers: [{ provider: OPENAI.provider, name: { en: "OpenAI" }, page: "https://openai.com/" }],
  plans: [plan({ plan: API, provider: OPENAI.provider, ways: ["key", "key_at_gateway"] })],
  ais: [
    ai({
      ai: from<AiId>("the-ai"),
      ...OPENAI,
      model: MODEL,
      plans: [
        reached(
          API,
          stated(
            Object.entries(PRICES).map(
              ([metered, price]): PriceLine => ({
                metered: metered as PriceLine["metered"],
                units: 1_000_000,
                price: dollars(price),
                aboveInput: null,
              }),
            ),
          ),
        ),
      ],
      // The name by which the small world's catalog lets an AI be asked. The agent asks by its Responses form.
      adapter: adapter("north"),
    }),
  ],
});

export type Unit = "tokens" | "calls" | "money";
export const limit = (unit: Unit, most: number | string, more: Partial<AccountLimit> = {}) =>
  ({
    ...{ covers: "all", counts: "everyone", per: "day", does: "stop" },
    amount: unit === "money" ? { in: unit, most: dollars(String(most)) } : { in: unit, most },
    ...more,
  }) as AccountLimit;

const HALT: Halt = { halt: true };
const READY = "The library has seven chairs. How many chairs has it?";

/** The platform's AI binding, whose gateway is Node's side. `name` says which provider stands there. */
const bindingOf = (name: string, step: () => string): AiBinding => ({
  run: async () => new Response(null, { status: 500 }),
  gateway: () => ({
    run: ({ provider, endpoint, headers, query }, { extraHeaders, signal }) =>
      fetch(`https://guard.invalid/${name}`, {
        method: "POST",
        body: JSON.stringify({ step: step(), provider, endpoint, headers: { ...headers, ...extraHeaders }, query }),
        signal,
      }),
    getLog: async () => {
      throw new Error("not asked in these tests");
    },
  }),
});

export async function joined(state: DurableObjectState, name: string, callMs = CALL_MS) {
  const w = await accountsWorld(state, { list });
  await w.member("ann");
  const { account } = await w.account(w.fay, { kind: "own" }, { plan: API, told: [OPENAI] });
  const counted: CallMade[] = [];
  const faults: string[] = [];
  let runs = 0;

  /** Has the account's one run do one step, to its end or its halt: a question with a tool to use, in the room given.
   *  `stops` drops it once its first call for the work is out. */
  async function run({ tokens = 40_000, calls = 20, stops = false } = {}) {
    runs += 1;
    const step = `STEP-${runs}`;
    const made: CallHeld[] = [];
    const letWrite: number[] = [];
    let chosen: Chosen | null = null;
    let ended = "" as string;
    let answer: unknown = null;
    const choose = async () => w.choose(w.fay, w.asked("fay", { act: `act-of-${step}`, room: { tokens, calls } }));
    const tells = (call: CallTold) => {
      const { hold } = chosen as unknown as Chosen;
      const metered = call.metered;
      const kept = made.findIndex((one) => one.call === call.call);
      const before = made[kept] ?? { call: call.call, reads: 0, writes: 0, searches: 0 };
      const now = { ...before, reads: metered.input ?? before.reads, writes: metered.output ?? before.writes };
      made.splice(kept < 0 ? made.length : kept, 1, now);
      const { connecting, cost, answeredBy, ended: how, charged, opening } = call;
      const told = {
        ...{ hold, call: call.call, connecting, at: at(w.now()), metered, cost, answeredBy },
        ...{ ended: how, charged, opening },
      } as CallMade;
      counted.push(told);
      const count = w.seam.count(told);
      if (!count.ok) faults.push(`counted no call: ${count.code} ${JSON.stringify(told)}`);
      const { trouble } = call;
      if (trouble !== null && trouble.what !== "too_long" && trouble.what !== "form_refused")
        w.seam.trouble(hold, call.connecting, trouble as ProviderTrouble);
    };
    const desk: Desk = {
      next: async (_held, did) => {
        if (did !== null) {
          if (chosen !== null) w.seam.end(chosen.hold);
          ended ||= did.answer === null ? "gave none" : "answered";
          answer = did.answer;
          return HALT;
        }
        const choice = await choose();
        if (!choice.ok) {
          ended = choice.code;
          return HALT;
        }
        chosen = choice.value;
        const { model, endUser, door } = chosen;
        const asked = { ...order().ai, model, endUser, door: door ?? order().ai.door };
        return order({ step, asked: READY, soFar: [], told: "Answer the question in the form asked for.", ai: asked });
      },
      leave: async (_held, { id, sends }) => {
        const { hold, room } = chosen as unknown as Chosen;
        const allowed = await w.seam.credential(await w.admit(w.fay), hold, true);
        if (!allowed.ok) {
          ended = allowed.code;
          return HALT;
        }
        const { presents, connecting, opening } = allowed.value;
        const reads = Math.ceil(sends / 3);
        const others = made.filter(({ call }) => call !== id);
        const wants = { reads, writes: MOST_WRITTEN, searches: 0, opens: opening !== null };
        const fits = w.seam.fits(hold, room, others, wants);
        if (!fits.ok) {
          ended = fits.code;
          w.seam.end(hold);
          return HALT;
        }
        const { writes } = fits.value;
        made.push({ call: id, reads, writes, searches: 0 });
        letWrite.push(writes);
        return { presents: presents as never, connecting, opening, mostWritten: writes, mostSearches: 0 };
      },
      told: async (_held, _step, call) => {
        tells(call);
        return { go: true };
      },
      toldLater: async (call) => {
        tells(call);
        return { known: true };
      },
      use: async () => ({ said: "The library has seven chairs." }),
    };
    let ready = () => undefined as void;
    const isOut = new Promise<void>((resolve) => {
      ready = () => resolve();
    });
    const binding = bindingOf(name, () => step);
    const { run: goes } = binding.gateway("");
    const watched: AiBinding = {
      ...binding,
      gateway: () => ({
        ...binding.gateway(""),
        run: (data, options) => {
          const going = goes(data, options);
          if ("text" in (data.query as object)) ready();
          return going;
        },
      }),
    };
    const agent = agentWorld(state, {
      desk,
      ai: watched,
      send: { limit: (ms) => AbortSignal.timeout(Math.min(ms, callMs)) },
    });
    agent.clock.ms = w.now();
    await agent.takeUp({ ...HELD, run: `RUN-${runs}`, segment: `SEG-${runs}` });
    const going = agent.run();
    if (stops) {
      await isOut;
      await agent.drop();
      ended = "stopped";
    }
    await going;
    if (faults.length > 0) assert.fail(faults[0]);
    await agent.settled();
    if (stops) await agent.run();
    return { ended, answer, letWrite, made, calls: made.length };
  }

  /** What the account's first limit says was used of it: what was stated, and what counts for what wasn't. */
  async function used() {
    const { accounts } = await w.look(w.fay, myAi, { project: null });
    const { used: stated, unstated } = accounts[0]?.limits[0] ?? assert.fail("no limit stands");
    const plain = (one: typeof stated) => (one.in === "money" ? Number(one.most.amount) : one.most);
    return { stated: plain(stated), unstated: unstated === null ? 0 : plain(unstated.counted) };
  }
  return {
    w,
    account,
    counted,
    run,
    used,
    limits: (...limits: readonly AccountLimit[]) => w.done(w.fay, setLimits, { account, limits: [...limits] }),
    /** Whether a step more would be served now, or the code of why none is. */
    async serves(ask: object = {}) {
      const choice = await w.choose(w.fay, w.asked("fay", ask));
      if (choice.ok) w.seam.end(choice.value.hold);
      return choice.ok ? "serves" : choice.code;
    },
  };
}
