// The small world, inside workerd: the real slice/assistant with its own desk, over the real slice/ai-use, slice/ai-accounts
// and slice/ai-catalog, and fleet/agent's real stretch and `askOnce`. What it is asked is invented, and the kernel beneath is
// that of the packages' own tests. The agent's calls to the gateway go out to Node, where the guard stands.
import assert from "node:assert/strict";
import { ADAPTERS, type Agent, type Desk } from "../../packages/fleet/agent/contract.ts";
import { Once } from "../../packages/fleet/agent/src/worker/once.ts";
import type { AiBinding } from "../../packages/fleet/agent/src/worker/send.ts";
import { world as agentWorld } from "../../packages/fleet/agent/test/workers/world.ts";
import { keyholderLimits } from "../../packages/fleet/keyholder/contract.ts";
import {
  type AccountLimit,
  AI_ACCOUNTS_PACKAGE,
  AI_PROGRAM_LOAN_PURPOSE,
  AI_PROGRAM_SIGN_IN_PURPOSE,
  type AiAccountId,
  confirmKeyEntered,
  connectAccount,
  setLimits,
  startAiAccounts,
  switchAccount,
} from "../../packages/slice/ai-accounts/contract.ts";
import {
  AI_CATALOG_PACKAGE,
  type AiId,
  type AiPlanId,
  type PriceLine,
  startAiCatalog,
} from "../../packages/slice/ai-catalog/contract.ts";
import {
  type AccountsForWork,
  AI_USE_ITEMS,
  AI_USE_PACKAGE,
  accountsForWork,
  type CallMade,
  myAi,
  startAiUse,
  type UseAsked,
} from "../../packages/slice/ai-use/contract.ts";
import { MEMBERS_PACKAGE, startMembers } from "../../packages/kernel/members/contract.ts";
import { bindSecretsPackage, CREDENTIALS_PACKAGE, runOf } from "../../packages/kernel/credentials/contract.ts";
import { INSTANCE_PACKAGE, profiles } from "../../packages/kernel/instance/contract.ts";
import { bindOpsPackage, type CallContext, createOps, provideOp } from "../../packages/kernel/ops/contract.ts";
import { Kernel } from "../../packages/kernel/ops/src/kernel.ts";
import { run, sql, transact } from "../../packages/kernel/store/contract.ts";
import { MARKS } from "../../packages/slice/ai-use/test/workers/gate.ts";
import { adapter, ai, dollars, from, listOf, plan, reached, stated } from "../../packages/slice/ai-use/test/workers/lists.ts";
import { listKey } from "../../packages/slice/ai-use/test/workers/signing.ts";
import { type AssistantAsked, assistantDesk, assistantGate, quoteRun, startRun, stopRun, testConnection } from "../../packages/slice/assistant/contract.ts";
import { driver } from "../../packages/slice/assistant/test/workers/driver.ts";
import type { CasesEnv } from "../workers-test/cases.ts";
import { actor, MINUTE, value, type World } from "../world/src/world.ts";
import { credentialsOf } from "../world/src/kernel-credentials.ts";
import { CALL_MS, MODEL, PRICES } from "./settings.ts";

const OPENAI = { provider: from<never>("openai"), host: from<never>("openai") };
const API = from<AiPlanId>("openai-api");
const list = listOf({
  providers: [{ provider: OPENAI.provider, name: { en: "OpenAI" }, page: "https://openai.com/" }],
  plans: [plan({ plan: API, provider: OPENAI.provider, ways: ["key", "key_at_gateway"], keyDoor: "openai" as never })],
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
      adapter: adapter("openai-responses", 1, { stream: false }),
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

/** The platform's AI binding, whose gateway is Node's side. `name` says which provider stands there. */
const bindingOf = (name: string, step: () => string, isOut: (query: object) => void): AiBinding => ({
  run: async () => new Response(null, { status: 500 }),
  gateway: () => ({
    run: ({ provider, endpoint, headers, query }, { extraHeaders, signal }) => {
      const going = fetch(`https://guard.invalid/${name}`, {
        method: "POST",
        body: JSON.stringify({ step: step(), provider, endpoint, headers: { ...headers, ...extraHeaders }, query }),
        signal,
      });
      isOut(query as object);
      return going;
    },
    getLog: async () => {
      throw new Error("not asked in these tests");
    },
  }),
});

/** The accounts, their catalog and their use, in a world beside the assistant. `keys` holds the places a key was put. */
function accountsIn(w: World, signed: { readonly line: string; readonly text: string; readonly signature: string }, keys: Set<string>) {
  const never = async () => assert.fail("nothing here is asked outside");
  const reach = {
    keys: {
      form: async (place: string) => ({
        ok: true,
        value: {
          form: { action: "https://keys.example.org/give", ticket: place, ticketField: "ticket", givenField: "given" },
          lapses: new Date(w.clock.now() + 10 * MINUTE).toISOString(),
        },
      }),
      held: async (place: string) => keys.has(place),
      remove: async () => ({ ok: true, value: true }),
    },
    ...{ programs: null, keyholder: null, federated: [], references: never, fetchList: async () => null },
    ...{ gateway: { tellGateway: never, forgetAtGateway: never }, tester: { version: async () => null }, send: null },
  } as never;
  const common = { clock: w.clock, randomness: w.randomness };
  const held = (one: Parameters<typeof w.holds>[0]) => {
    const { store, ops, scheduler } = w.holds(one);
    return { store: store as never, ops, scheduler };
  };
  const { joined, hidden, owners } = w.authority;
  // The accounts read of a member that they are there from the table of members itself. Its ops the world stands in for.
  const members = w.holds(MEMBERS_PACKAGE);
  value(startMembers(members.store as never, value(bindOpsPackage(createOps(w.clock), MEMBERS_PACKAGE)), w.clock, w.randomness));
  const [table] = MEMBERS_PACKAGE.tables.filter(({ name }) => String(name).endsWith("members"));
  value(
    transact(members.store, { actor: actor("ann"), producedBy: { component: MEMBERS_PACKAGE.name, version: "0" } } as never, (tx) =>
      run(tx, sql`INSERT INTO ${table as never} (member, active, cover, administrator, founder, capabilities, through, joined_at) VALUES ('ann', 1, '', 1, 1, '[]', 'claim', '')`),
    ),
  );
  const none = async () => ({ ok: true, value: { profiles: [] } });
  value(provideOp(w.holds(INSTANCE_PACKAGE).ops, profiles, none as never, null, null));
  // A run acts for its member, as the credential it was opened with says.
  const ofRun = async ({ run }: CallContext) => ({ ok: true, value: { id: run?.id, principal: actor("ann"), closed: null } });
  value(provideOp(w.holds(CREDENTIALS_PACKAGE).ops, runOf, ofRun as never, null, null));
  const purposes = [AI_PROGRAM_SIGN_IN_PURPOSE, AI_PROGRAM_LOAN_PURPOSE];
  const secrets = value(bindSecretsPackage(credentialsOf(w).sealed, AI_ACCOUNTS_PACKAGE.name, purposes));
  const catalog = value(
    startAiCatalog({
      ...{ ...held(AI_CATALOG_PACKAGE), ...common, reach, marks: MARKS, listKeys: [signed.line], shippedList: signed },
      confirmPassword: never as never,
      adapters: ADAPTERS.map(({ name, version }) => ({ name, version })),
    } as Parameters<typeof startAiCatalog>[0]),
  );
  const accounts = value(
    startAiAccounts({
      ...{ ...held(AI_ACCOUNTS_PACKAGE), ...common, catalog, reach, joined, hidden, projects: owners },
      ...{ secrets, joinedSince: (() => null) as never },
      custody: (() => ({ administrators: [actor("ann")] })) as never,
    }),
  );
  const use = value(
    startAiUse({
      ...{ ...held(AI_USE_PACKAGE), ...common, catalog, accounts, send: null, joined, hidden, projects: owners },
      // Nobody opens the queue here, for which alone a question's words are read.
      ...{ items: w.holds(AI_USE_PACKAGE).items(AI_USE_ITEMS), questionWords: never },
    }),
  );
  return accountsForWork(use);
}

const QUESTION = "The library has seven chairs. How many chairs has it?";

export async function joined(state: DurableObjectState, env: CasesEnv, name: string, callMs = CALL_MS) {
  const key = await listKey();
  const signed = { line: key.line, ...(await key.sign(list)) };
  const keys = new Set<string>();
  const counted: CallMade[] = [];
  const bearers = new Map<string, unknown>();
  /** What the desk threw: nothing, or the case fails. */
  const faults: string[] = [];
  const now = { step: "", out: (() => undefined) as (query: object) => void };
  let seam: AccountsForWork | null = null;
  let deskNow: Desk | null = null;
  /** Its desk is made once the assistant stands. Time that the agent let pass has passed for the rest too. */
  const desk = new Proxy({} as Desk, {
    get: (_, act: keyof Desk) => async (...given: readonly unknown[]) => {
      if (deskNow === null) assert.fail("the desk isn't there yet");
      const later = stretch.clock.ms - d.w.clock.now();
      if (later > 0) d.w.clock.advance(later);
      const [held, ...more] = given as [{ readonly bearer?: string }];
      const as = held.bearer === undefined ? held : { ...held, bearer: bearers.get(held.bearer) };
      try {
        return await (deskNow[act] as (...given: readonly unknown[]) => unknown)(as, ...more);
      } catch (failure) {
        faults.push(`${act}: ${failure instanceof Error ? failure.stack : failure}`);
        throw failure;
      }
    },
  });
  /** The fewest bytes that a call for the work itself sent. */
  let fewest = Number.POSITIVE_INFINITY;
  const binding = bindingOf(name, () => now.step, (query) => {
    if ("text" in query) fewest = Math.min(fewest, JSON.stringify(query).length);
    now.out(query);
  });
  const stretch = agentWorld(state, {
    desk,
    ai: binding,
    send: { limit: (ms) => AbortSignal.timeout(Math.min(ms, callMs)) },
  });
  let onceOf: { readonly call: string; readonly once: Once } | null = null;
  const agent: Agent = {
    version: async () => ({ ok: true, build: null, adapters: [], bound: { federated: [], references: [] } }) as never,
    takeUp: async (held) => {
      stretch.clock.ms = Math.max(stretch.clock.ms, d.w.clock.now());
      now.step = held.run;
      // In this world a bearer is whom it stands for, and goes over the wire by a name.
      const bearer = `bearer-of-${held.segment}`;
      bearers.set(bearer, held.bearer);
      await stretch.takeUp({ ...held, bearer });
      return { ok: true };
    },
    drop: async () => {
      await stretch.drop();
      return { ok: true };
    },
    askOnce: async (ask) => {
      if (onceOf?.call !== ask.call) {
        // Each question has an object of its own in the worker.
        for (const kept of await stretch.keys()) if (kept.startsWith("once:")) await state.storage.delete(kept);
        onceOf = {
          call: ask.call,
          once: new Once({
            ...{ storage: stretch.storage, sender: stretch.sending, adapters: ADAPTERS, now: () => stretch.clock.ms },
            draw: () => crypto.randomUUID(),
            pause: async () => undefined,
            schedule: (also) => stretch.stretch.schedule(also),
          }),
        };
      }
      now.step = ask.call;
      return onceOf.once.ask(ask);
    },
  };
  const d = driver(state, env, {
    agent,
    accounts: (w) => {
      const real = accountsIn(w, signed, keys);
      seam = {
        ...real,
        count: (made) => {
          counted.push(made);
          return real.count(made);
        },
      };
      return seam;
    },
  });
  const { w } = d;
  stretch.clock.ms = w.clock.now();
  deskNow = assistantDesk(w.assistant);
  // The kernel of the tests lets everything of a run's by. The assistant's own gate takes that one's place.
  Kernel.of(w.ops).gate = assistantGate(w.assistant);

  /** Another account of the member's own, on, with the key said to be stored. */
  async function account(called: string): Promise<AiAccountId> {
    const { account: begun } = await w.done("ann", connectAccount, {
      ...{ owner: { kind: "own" }, plan: API, name: called, given: { way: "key" }, told: [OPENAI] },
      limitsTold: keyholderLimits,
    });
    const { account, keyDue } = begun;
    keys.add(keyDue ?? assert.fail("no key is waited for"));
    await w.done("ann", confirmKeyEntered, { account });
    await w.done("ann", switchAccount, { account, on: true });
    return account;
  }
  const first = await account("The first");
  const pageOf = async (of = first) => {
    const { accounts } = await w.done("ann", myAi, { project: null });
    return accounts.find((one) => one.account === of) ?? assert.fail("the account is gone");
  };

  /** A run of the member's, from its asking to its end, or to a wait that doesn't end by itself. `stops` has its member stop
   *  it once its first call for the work is out. */
  async function run({ bounds = null as AssistantAsked["bounds"], stops = false, words = QUESTION } = {}) {
    const asked: AssistantAsked = {
      ...{ over: { kind: "record", item: null }, bounds, remakes: null, agreed: [] },
      asked: { is: "ask", words, before: [] },
    };
    // What the agent did after the run before, asking the gateway for a cost it never gets here, took time for all.
    const later = stretch.clock.ms - w.clock.now();
    if (later > 0) w.clock.advance(later);
    const { shown } = await w.done("ann", quoteRun, asked);
    const isOut = new Promise<void>((resolve) => {
      now.out = (query) => ("text" in query ? resolve() : undefined);
    });
    const before = counted.length;
    const begun = await w.ask("ann", startRun, { ...asked, shown });
    if (!begun.ok) return { ended: begun.code, waits: [] as readonly string[], whole: [] as readonly string[], calls: 0, run: null, spent: null };
    const { run } = begun.value;
    const going = stretch.run();
    if (stops) {
      await isOut;
      await w.done("ann", stopRun, { run });
    }
    await going;
    await stretch.settled();
    const waits: string[] = [];
    /** Each wait whole, for who looks into one. */
    const whole: string[] = [];
    // One that waits for room asks again each minute, and one whose provider is down every five.
    while (d.kept(run).work?.state === "waiting" && waits.length < 5) {
      const wait = d.kept(run).work?.wait;
      waits.push(wait?.for ?? "");
      whole.push(JSON.stringify(wait));
      await w.pass(5 * MINUTE);
      await stretch.run();
    }
    await stretch.run(5);
    assert.deepEqual(faults, []);
    const { end, work } = d.kept(run);
    const why = end?.end;
    const ended =
      why === undefined
        ? `waits: ${JSON.stringify(work?.wait)}`
        : why.why === "refused"
          ? why.code
          : why.why === "bound"
            ? `bound: ${why.bound}`
            : why.why;
    return { ended, waits, whole, calls: counted.length - before, run, spent: d.spent(run) };
  }

  return {
    w,
    first,
    counted,
    fewest: () => fewest,
    run,
    account,
    /** The test of a connection: one short question, by the assistant's own act. */
    tested: () => w.done("ann", testConnection, { account: first }),
    /** What an account's first limit says was used of it: what was stated, and what counts for what wasn't. */
    async used(of = first) {
      const { used: stated, unstated } = (await pageOf(of)).limits[0] ?? assert.fail("no limit stands");
      const plain = (one: typeof stated) => (one.in === "money" ? Number(one.most.amount) : one.most);
      return { stated: plain(stated), unstated: unstated === null ? 0 : plain(unstated.counted) };
    },
    limits: (limits: readonly AccountLimit[], account = first) =>
      w.done("ann", setLimits, { account, limits: [...limits] }),
    /** Whether a step more would be served now, or the code of why none is. */
    async serves(ask: Partial<UseAsked> = {}): Promise<string> {
      const choice = await (seam ?? assert.fail("no accounts")).choose(await w.as("ann"), {
        ...{ for: actor("ann"), act: crypto.randomUUID(), part: "ask", use: "ask", project: null, present: true },
        ...{ agreed: [], instead: null, room: { tokens: 40_000, calls: 20 }, reads: 0, ...ask },
      } as UseAsked);
      if (choice.ok) seam.end(choice.value.hold);
      return choice.ok ? "serves" : choice.code;
    },
  };
}
