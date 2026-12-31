// The team's own way to its key store: how it stands, who sets it up and takes it away, and what connecting by a key says
// without it.
import assert from "node:assert/strict";
import type { GatewayProvider, Keyholder, LastingKeyState } from "@civicsmith/fleet-keyholder";
import type { OwnerGiven } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  aiChanges,
  beginKeyStore,
  type ConnectionGiven,
  confirmKeyEntered,
  connectAccount,
  gatewayKeys,
  ownersAi,
  reconnectAccount,
  removeAccount,
  removeKeyStore,
  teamsKeyStore,
} from "../../contract.ts";
import { KEYS, NORTH } from "./lists.ts";
import { fakeKeyholder } from "./routes.ts";
import { HOUR, LIMITS, refusedWith, type World, world } from "./support.ts";

const TEAM: OwnerGiven = { kind: "team" };
const NAME = "Civicsmith AI keys, harbor-ai";
const SINCE = "2026-12-22T18:00:00.000Z";
const HELD: LastingKeyState = { state: "held", name: NAME, since: SINCE, endsAt: null, gateways: "every" };
const GIVE = { action: "https://keyholder.example/give", ticket: "t", ticketField: "ticket", givenField: "given" };
const LAPSES = "2026-12-22T18:15:00.000Z";
const PAGES = { every: "https://dash.cloudflare.com/?every", one: "https://dash.cloudflare.com/?one" };

/** A copy whose key store goes by a keyholder, which says of the team's key what a case has it say. */
async function team(state: DurableObjectState, first: LastingKeyState = { state: "none" }) {
  const at = {
    key: first,
    /** What the keyholder answers in place of every answer about the key. */
    silent: false,
    /** Whether Cloudflare answers. */
    answers: true,
    /** The places that hold a key. */
    places: new Set<string>(),
    begun: 0,
  };
  const down = { ok: false, code: "keyholder-unreachable", status: null } as const;
  const absent = { ok: false, code: "lasting-key-absent" } as const;
  const none = { ok: false, code: "store-not-installed" } as const;
  const lacks = () => (at.key.state === "no-gateway" ? none : at.key.state === "held" ? null : absent);
  const keyholder: Keyholder = {
    ...fakeKeyholder({ now: () => Date.UTC(2026, 11, 22, 18, 0) }).client,
    beginKey: async () => lacks() ?? { ok: true, lapsesAt: LAPSES, give: GIVE },
    keyHeld: async (place) =>
      lacks() ?? (at.answers ? { ok: true, held: at.places.has(place) } : { ok: false, code: "store-unavailable" }),
    dropKey: async (place) => {
      const no = lacks();
      if (no !== null) return no;
      at.places.delete(place);
      return { ok: true };
    },
    lastingKey: async () => (at.silent ? down : { ok: true, ...at.key }),
    beginLastingKey: async () => {
      if (at.silent) return down;
      if (at.key.state === "no-gateway") return none;
      at.begun += 1;
      return { ok: true, lapsesAt: LAPSES, give: GIVE, pages: PAGES, gateway: "harbor-ai", name: NAME };
    },
    dropLastingKey: async () => {
      if (at.silent) return down;
      at.key = { state: "none" };
      return { ok: true };
    },
  };
  const w = await world(state, {
    reach: { keyholder, keys: gatewayKeys(keyholder, () => "north" as GatewayProvider) },
  });
  return { ...w, w, at };
}

const connecting = (given: ConnectionGiven) => ({
  ...{ owner: TEAM, plan: KEYS, name: "Ours", given },
  ...{ told: [NORTH], limitsTold: LIMITS },
});
const changes = async (w: World) =>
  (await w.look(w.fay, aiChanges, { of: TEAM, after: null, limit: 10 })).changes.map(({ by, what, account, set }) => [
    by,
    what,
    account,
    set,
  ]);
const hasNoPlace = (w: World): boolean => w.everything().includes('["key_place",[]]');

export const Cases = casesObject({
  // canon:a77h97 — AI providers
  "every member is told how the team's key store stands and who decides, and an administrator alone sets it up": async (
    state,
  ) => {
    const { w, at } = await team(state);
    const ann = await w.member("ann");
    assert.deepEqual(await w.look(ann, teamsKeyStore, {}), { standing: { state: "none" }, decide: ["fay"] });
    refusedWith(await w.act(ann, beginKeyStore, {}), "not_an_administrator");
    refusedWith(await w.act(ann, removeKeyStore, {}), "not_an_administrator");
    refusedWith(await w.act(w.fay, beginKeyStore, { key: "cfat_made-up" } as never), "arguments_malformed");
    assert.equal(at.begun, 0);

    assert.deepEqual(await w.done(w.fay, beginKeyStore, {}), {
      ...{ pages: PAGES, gateway: "harbor-ai", name: NAME },
      give: { form: GIVE, lapses: LAPSES },
    });
    at.key = HELD;
    const held = { state: "held", name: NAME, since: SINCE, endsAt: null, gateways: "every" };
    assert.deepEqual((await w.look(ann, teamsKeyStore, {})).standing, held);
    at.key = { ...HELD, endsAt: "2027-03-01T00:00:00.000Z", gateways: "one" };
    assert.deepEqual((await w.look(ann, teamsKeyStore, {})).standing, {
      ...held,
      ...{ endsAt: "2027-03-01T00:00:00.000Z", gateways: "one" },
    });
    assert.deepEqual(await w.done(w.fay, removeKeyStore, {}), { state: "none" });
    assert.deepEqual(await changes(w), [
      ["fay", "key_store_removed", null, {}],
      ["fay", "key_store_begun", null, {}],
    ]);
    assert.deepEqual((await w.look(ann, ownersAi, { of: TEAM })).decide, ["fay"]);
  },

  "a key that ended says why, and a keyholder without a gateway, not there or silent is told as what it is": async (
    state,
  ) => {
    const { w, at } = await team(state, { state: "ended", name: NAME, why: "refused" });
    const standing = async () => (await w.look(w.fay, teamsKeyStore, {})).standing;
    assert.deepEqual(await standing(), { state: "ended", name: NAME, why: "refused" });
    at.key = { state: "no-gateway" };
    assert.deepEqual(await standing(), { state: "no_gateway" });
    refusedWith(await w.act(w.fay, beginKeyStore, {}), "key_store_not_installed");
    at.silent = true;
    assert.deepEqual(await standing(), { state: "not_told" });
    refusedWith(await w.act(w.fay, beginKeyStore, {}), "key_store_unavailable");
    refusedWith(await w.act(w.fay, removeKeyStore, {}), "key_store_unavailable");
    assert.deepEqual(await changes(w), []);
  },

  "a copy with no keyholder is told as that, and nothing is begun": async (state) => {
    const w = await world(state, { reach: { keyholder: null, keys: null } });
    assert.deepEqual((await w.look(w.fay, teamsKeyStore, {})).standing, { state: "not_installed" });
    refusedWith(await w.act(w.fay, beginKeyStore, {}), "key_store_not_installed");
  },

  // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
  "until the team's key store is set up no key is waited for, by the form or at the gateway, and nothing is left of it":
    async (state) => {
      const { w, at } = await team(state);
      for (const key of [
        { state: "none" },
        { state: "no-gateway" },
        { state: "ended", name: NAME, why: "lapsed" },
      ] as const) {
        at.key = key;
        for (const way of ["key", "key_at_gateway"] as const)
          refusedWith(await w.act(w.fay, connectAccount, connecting({ way })), "key_store_not_set_up");
        assert.ok(hasNoPlace(w));
      }
      at.key = HELD;
      const { account } = await w.done(w.fay, connectAccount, connecting({ way: "key_at_gateway" }));
      assert.equal(account.connection, "awaited");
      at.places.add(account.keyDue as string);
      at.key = { state: "none" };
      const its = { account: account.account };
      refusedWith(await w.act(w.fay, confirmKeyEntered, its), "key_store_not_set_up");
      const again = { ...its, given: { way: "key" }, limitsTold: LIMITS } as const;
      refusedWith(await w.act(w.fay, reconnectAccount, again), "key_store_not_set_up");
      at.key = HELD;
      assert.equal((await w.done(w.fay, confirmKeyEntered, its)).connection, "held");
    },

  "that nobody could look for a key is never told as that there is none": async (state) => {
    const { w, at } = await team(state, HELD);
    const { account } = await w.done(w.fay, connectAccount, connecting({ way: "key" }));
    const its = { account: account.account };
    refusedWith(await w.act(w.fay, confirmKeyEntered, its), "key_not_found");
    at.answers = false;
    refusedWith(await w.act(w.fay, confirmKeyEntered, its), "key_store_unavailable");
    at.answers = true;
    at.places.add(account.keyDue as string);
    assert.equal((await w.done(w.fay, confirmKeyEntered, its)).connection, "held");
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a key of an account removed while the team had no key store goes once there is one again": async (state) => {
    const { w, at } = await team(state, HELD);
    const { account } = await w.done(w.fay, connectAccount, connecting({ way: "key" }));
    at.places.add(account.keyDue as string);
    await w.done(w.fay, confirmKeyEntered, { account: account.account });
    at.key = { state: "none" };
    assert.equal((await w.done(w.fay, removeAccount, { account: account.account })).gone, false);
    await w.fire(HOUR);
    assert.equal(at.places.size, 1);
    at.key = HELD;
    await w.fire(HOUR);
    assert.equal(at.places.size, 0);
    assert.ok(hasNoPlace(w));
  },
});
