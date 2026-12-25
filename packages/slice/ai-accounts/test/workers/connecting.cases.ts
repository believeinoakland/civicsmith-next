// Connecting an account in each way but a sign-in, connecting it again, and removing it: what goes where, and what an act
// cut short leaves.
import assert from "node:assert/strict";
import { type ConnectWay, type OwnerGiven, wayLimits } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AiAccountId,
  aiAttention,
  aiChanges,
  aiUse,
  type ConnectionGiven,
  confirmKeyEntered,
  connectAccount,
  type FederatedAccount,
  myAi,
  ownersAi,
  reconnectAccount,
  removeAccount,
  switchAccount,
} from "../../contract.ts";
import { ALLOWS, BUILT_IN, CLOUD, FREE, from, KEYS, NORTH, PASS, SOUTHERN, withPlan } from "./lists.ts";
import { at, DAY, HOUR, LIMITS, MINUTE, PASSWORD, PLANTED, refusedWith, value, type World, world } from "./support.ts";

const TEAM: OwnerGiven = { kind: "team" };
const OWN: OwnerGiven = { kind: "own" };
const args = (change: object = {}) => ({
  owner: OWN,
  plan: KEYS,
  name: "Mine",
  password: PASSWORD,
  given: { way: "key" } as ConnectionGiven,
  told: [NORTH],
  limitsTold: LIMITS,
  ...change,
});

/** What an account presents for a call, as a connection's test is given it. */
async function presents(w: World, account: AiAccountId, session = w.fay) {
  const { hold } = value(await w.seam.chooseToTest(await w.admit(session), account));
  return value(await w.seam.credential(await w.admit(session), hold, true)).presents;
}

export const Cases = casesObject({
  // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "a key is entered in a form that goes to the store and not here, and the account is new: off, paying for all but standing questions, exploring nothing, open to nobody":
    async (state) => {
      const w = await world(state);
      const { account: due, give } = await w.done(w.fay, connectAccount, args({ owner: TEAM }));
      assert.deepEqual([due.connection, due.place, give?.form.ticket], ["awaited", null, due.keyDue]);
      assert.equal(give?.form.action, "https://keys.example.org/give");
      const { account } = due;
      refusedWith(await w.act(w.fay, switchAccount, { account, on: true }), "not_connected");
      refusedWith(await w.act(w.fay, confirmKeyEntered, { account }), "key_not_found");
      // The browser gives the store the key, and comes back.
      w.keys.set(due.keyDue as string, PLANTED);
      const made = await w.done(w.fay, confirmKeyEntered, { account });
      assert.deepEqual(
        { ...made, account: null, place: null, ais: null },
        {
          account: null,
          owner: { kind: "team" },
          name: "Mine",
          plan: KEYS,
          ais: null,
          on: false,
          way: "key",
          reference: null,
          federated: null,
          free: null,
          endsAt: null,
          place: null,
          keyDue: null,
          connection: "held",
          connectedBy: "fay",
          connected: at(w.now()),
          uses: {
            ask: true,
            draft: true,
            transcribe: true,
            check: true,
            interview: true,
            case_account: true,
            explain_rule: true,
            investigate: true,
            extract: true,
            standing: false,
            suggestion: true,
            reply: false,
          },
          exploring: "no",
          unattended: { answer: "allowed", condition: null, words: ALLOWS },
          openedTo: { projects: false, members: false },
          lentTo: [],
          limits: [],
          warningAccepted: null,
          stopped: null,
          health: { state: "answering" },
          tested: null,
          opening: null,
        },
      );
      assert.deepEqual(await presents(w, account), { by: "gateway", place: due.keyDue });
      const again = await w.done(w.fay, connectAccount, args({ owner: TEAM }));
      assert.notEqual(again.account.keyDue, made.place);
    },

  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  "whoever connects is told first what a way that passes a program of Civicsmith's is limited by, and nothing of the rest":
    async (state) => {
      const ways = (told: boolean): readonly ConnectWay[] =>
        (
          [
            "key",
            "key_at_gateway",
            "federated",
            "program",
            "program_key",
            "keyholder",
            "keyholder_token",
            "reference",
            "built_in",
          ] as const
        ).filter((way) => wayLimits(way).length > 0 === told);
      assert.deepEqual(ways(true), ["key", "program", "program_key", "keyholder", "keyholder_token"]);
      assert.deepEqual(wayLimits("program"), ["written-by-civicsmith", "replaceable-by-hosting-account"]);
      const w = await world(state);
      for (const limitsTold of [[], LIMITS.slice(1)])
        refusedWith(await w.act(w.fay, connectAccount, args({ limitsTold })), "limits_not_told");
      value(await w.act(w.fay, connectAccount, args({ given: { way: "key_at_gateway" }, limitsTold: [] })));
      const [held] = (await w.look(w.fay, myAi, { project: null })).accounts;
      const again = { account: held?.account as AiAccountId, password: PASSWORD, given: { way: "key" } } as const;
      refusedWith(await w.act(w.fay, reconnectAccount, { ...again, limitsTold: [] }), "limits_not_told");
    },

  "each thing wrong with a connecting is refused by its own code, and leaves no account": async (state) => {
    const w = await world(state, {
      list: withPlan(FREE, { standing: { standing: "lapsed", from: from("2026-12-01T00:00:00Z"), because: null } }),
    });
    const ann = await w.member("ann");
    const project = await w.project(w.fay, "The Harbor");
    const refusals: [string, object, string?][] = [
      ["not_an_administrator", { owner: TEAM }],
      ["not_a_participant", { owner: { kind: "project", project } }],
      ["project_absent", { owner: { kind: "project", project: "PROJ-2026-nothing" } }],
      ["name_malformed", { name: "  " }],
      ["name_malformed", { name: "n".repeat(81) }],
      ["plan_unknown", { plan: "nobody's" }],
      ["plan_not_offered", { plan: FREE }],
      ["way_not_offered", { given: { way: "built_in" } }],
      ["way_not_offered", { plan: PASS }],
      ["limits_not_told", { limitsTold: [] }],
      ["password_wrong", { password: "not the password" }],
      ["reference_unreachable", { given: { way: "reference", reference: { store: "attic", name: "key" } } }],
      ["arguments_malformed", { told: [{ provider: "nobody", host: "nobody" }] }],
      ["federation_absent", { given: { way: "federated", name: "nobody's" } }],
      // A key is nothing this act takes.
      ["arguments_malformed", { given: { way: "key", key: PLANTED } }],
      ["arguments_malformed", { extra: 1 }],
    ];
    for (const [code, change] of refusals)
      refusedWith(await w.act(ann, connectAccount, args(change) as never), code, `${code} ${JSON.stringify(change)}`);
    w.gateway.answers = false;
    refusedWith(await w.act(ann, connectAccount, args()), "key_store_unavailable");
    assert.deepEqual((await w.look(ann, myAi, { project: null })).accounts, []);
  },

  "wrong passwords pause connecting, as they pause signing in": async (state) => {
    const w = await world(state);
    const codes = new Set<string>();
    for (let tries = 0; tries < 30 && !codes.has("sign_in_paused"); tries += 1) {
      const answer = await w.act(w.fay, connectAccount, args({ password: "wrong" }));
      codes.add(answer.ok ? "accepted" : answer.code);
    }
    assert.deepEqual([...codes], ["password_wrong", "sign_in_paused"]);
  },

  "with no key store a key cannot be connected, here or in its dashboard, and a reference still can": async (state) => {
    const w = await world(state, { reach: { keys: null } });
    refusedWith(await w.act(w.fay, connectAccount, args()), "key_store_unavailable");
    refusedWith(
      await w.act(w.fay, connectAccount, args({ given: { way: "key_at_gateway" } })),
      "key_store_unavailable",
    );
    const reference = { store: "vault", name: "team-key" };
    const made = await w.account(w.fay, OWN, { given: { way: "reference", reference } });
    assert.deepEqual(made.reference, reference);
    // It is handed on unopened, for the store's own mechanism to add.
    assert.deepEqual(await presents(w, made.account), { by: "reference", reference });
  },

  "a copy with no form for a key still takes one entered in the gateway's dashboard": async (state) => {
    const held = new Set<string>();
    const w = await world(state, {
      reach: {
        keys: {
          form: null,
          held: async (place) => held.has(place),
          remove: async () => ({ ok: true, value: true }),
        },
      },
    });
    refusedWith(await w.act(w.fay, connectAccount, args()), "key_store_unavailable");
    const { account, give } = await w.done(w.fay, connectAccount, args({ given: { way: "key_at_gateway" } }));
    assert.equal(give, null);
    held.add(account.keyDue as string);
    assert.equal((await w.done(w.fay, confirmKeyEntered, { account: account.account })).connection, "held");
  },

  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "an organization's account set up for federated credentials connects its owner's with nothing entered, once, and only while the deployment names it":
    async (state) => {
      const team: FederatedAccount = { name: "NORTH_ORG", provider: NORTH.provider, owner: { kind: "team" } };
      const federated = [team, { ...team, name: "SOUTH_ORG", provider: SOUTHERN.provider }];
      const w = await world(state, { reach: { federated } });
      const ann = await w.member("ann");
      const given = (name: string) => ({ given: { way: "federated", name }, limitsTold: [] });
      // It is the team's, and of its own provider.
      refusedWith(await w.act(w.fay, connectAccount, args(given("NORTH_ORG"))), "federation_absent");
      refusedWith(
        await w.act(w.fay, connectAccount, args({ owner: TEAM, ...given("SOUTH_ORG") })),
        "federation_absent",
      );
      const { account, give } = await w.done(w.fay, connectAccount, args({ owner: TEAM, ...given("NORTH_ORG") }));
      assert.deepEqual([account.connection, account.federated, give], ["held", "NORTH_ORG", null]);
      assert.deepEqual(await presents(w, account.account), { by: "federated", name: "NORTH_ORG" });
      refusedWith(await w.act(w.fay, connectAccount, args({ owner: TEAM, ...given("NORTH_ORG") })), "federation_taken");
      const seen = async (who: string) => (await w.look(who, ownersAi, { of: TEAM })).federated;
      assert.deepEqual(
        await seen(w.fay),
        federated.map(({ name, provider }) => ({ name, provider })),
      );
      assert.equal(await seen(ann), null);
      const { account: id } = account;
      const again = { account: id, password: PASSWORD, given: { way: "federated", name: "NORTH_ORG" } } as const;
      assert.equal((await w.done(w.fay, reconnectAccount, { ...again, limitsTold: [] })).account.connection, "held");

      // The deployment names it no more.
      const later = await world(state, { session: w.fay });
      const connectionOf = async (one: World) => {
        const [now] = (await one.look(w.fay, ownersAi, { of: TEAM })).accounts;
        return now !== undefined && "connection" in now && now.connection;
      };
      assert.equal(await connectionOf(later), "refused");
      refusedWith(await later.seam.chooseToTest(await later.admit(w.fay), id), "not_connected");
      // It worked until that start, and is told as broken since then.
      const since = w.now() + HOUR;
      const last = await world(state, { session: w.fay, now: since, reach: { federated } });
      assert.equal(await connectionOf(last), "held");
      const unnamed = await world(state, { session: w.fay, now: since });
      await world(state, { session: w.fay, now: since + HOUR });
      assert.deepEqual(await unnamed.look(w.fay, aiAttention, {}), [
        { about: "reconnect", account: id, since: at(since) },
      ]);
      const gone = await later.done(w.fay, removeAccount, { account: id });
      assert.deepEqual([gone.gone, gone.atProvider], [true, "nothing"]);
    },

  "a key to be entered at the gateway is waited for, and connects once its own place holds one": async (state) => {
    const w = await world(state);
    const { account: made, give } = await w.done(w.fay, connectAccount, args({ given: { way: "key_at_gateway" } }));
    assert.equal(give, null);
    assert.deepEqual([made.connection, made.place], ["awaited", null]);
    assert.ok(made.keyDue !== null);
    const { account } = made;
    refusedWith(await w.act(w.fay, switchAccount, { account, on: true }), "not_connected");
    refusedWith(await w.act(w.fay, confirmKeyEntered, { account }), "key_not_found");
    w.keys.set(made.keyDue, PLANTED);
    w.gateway.answers = false;
    refusedWith(await w.act(w.fay, confirmKeyEntered, { account }), "key_not_found");
    w.gateway.answers = true;
    const now = await w.done(w.fay, confirmKeyEntered, { account });
    assert.deepEqual([now.connection, now.place, now.keyDue], ["held", made.keyDue, null]);
    refusedWith(await w.act(w.fay, confirmKeyEntered, { account }), "key_not_found");
    const cloud = await w.account(w.fay, TEAM, { plan: BUILT_IN, given: { way: "built_in" }, told: [CLOUD] });
    refusedWith(await w.act(w.fay, confirmKeyEntered, { account: cloud.account }), "way_not_offered");
  },

  // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
  "connecting again at the gateway keeps the old key serving until the new one is there, and only then empties its place":
    async (state) => {
      const w = await world(state);
      const made = await w.account(w.fay, OWN);
      const { account } = made;
      const { account: waiting } = await w.done(w.fay, reconnectAccount, {
        account,
        password: PASSWORD,
        given: { way: "key_at_gateway" },
        limitsTold: [],
      });
      assert.deepEqual([waiting.connection, waiting.place], ["held", made.place]);
      assert.ok(waiting.keyDue !== null && waiting.keyDue !== made.place);
      refusedWith(await w.act(w.fay, confirmKeyEntered, { account }), "key_not_found");
      assert.ok(w.keys.has(w.place(made)));
      value(await w.choose(w.fay, w.asked("fay")));
      w.keys.set(waiting.keyDue, "the new one");
      const now = await w.done(w.fay, confirmKeyEntered, { account });
      assert.equal(now.place, waiting.keyDue);
      assert.deepEqual([...w.keys.keys()], [waiting.keyDue]);
      assert.deepEqual([now.on, now.name], [true, made.name]);
    },

  "connecting again by a key replaces it, whatever the account's plan has come to, with the password asked again":
    async (state) => {
      const w = await world(state);
      const made = await w.account(w.fay, OWN);
      const { account } = made;
      const lapsed = { standing: "lapsed", from: from<never>("2026-12-22T00:00:00Z"), because: "other" } as const;
      w.published.list = await w.key.sign({ ...withPlan(KEYS, { standing: lapsed }), number: 2 });
      await w.fire();
      refusedWith(await w.act(w.fay, connectAccount, args()), "plan_not_offered");
      const again = { account, password: PASSWORD, given: { way: "key" }, limitsTold: LIMITS } as const;
      refusedWith(await w.act(w.fay, reconnectAccount, { ...again, password: "wrong" }), "password_wrong");
      const lapsedForm = await w.done(w.fay, reconnectAccount, again);
      // A form that lapsed is had anew, at a place of its own.
      const { account: due, give } = await w.done(w.fay, reconnectAccount, again);
      assert.notEqual(due.keyDue, lapsedForm.account.keyDue);
      assert.equal(give?.form.ticket, due.keyDue);
      w.keys.set(due.keyDue as string, "another");
      const now = await w.done(w.fay, confirmKeyEntered, { account });
      assert.deepEqual([...w.keys], [[now.place, "another"]]);
      const ann = await w.member("ann");
      refusedWith(await w.act(ann, reconnectAccount, again), "account_absent");
    },

  // canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
  "the built-in AI needs nothing, and its account presents nothing": async (state) => {
    const w = await world(state);
    await w.account(w.fay, TEAM, { plan: BUILT_IN, given: { way: "built_in" }, told: [CLOUD, SOUTHERN] });
    const { hold } = value(await w.choose(w.fay, w.asked("fay")));
    assert.deepEqual(value(await w.seam.credential(await w.admit(w.fay), hold, true)).presents, { by: "built_in" });
  },

  // canon:0aedg9 — You can disconnect at any time, here: your subscription, or your API key
  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  "an account removed pays for nothing more, by an open hold either, and its use is still its owners' to see": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const { account } = await w.account(ann, OWN);
    await w.used(ann, "ann");
    const { hold } = value(await w.choose(ann, w.asked("ann")));
    refusedWith(await w.act(w.fay, removeAccount, { account }), "account_absent");
    assert.deepEqual(await w.done(ann, removeAccount, { account }), {
      account,
      gone: true,
      // Taken out of the store, the key is still good with its provider.
      atProvider: "may_stay",
    });
    assert.equal(w.keys.size, 0);
    refusedWith(await w.seam.credential(await w.admit(ann), hold, true), "account_absent");
    refusedWith(await w.choose(ann, w.asked("ann")), "no_account");
    refusedWith(await w.act(ann, switchAccount, { account, on: true }), "account_absent");
    const mine = await w.look(ann, myAi, { project: null });
    assert.deepEqual([mine.accounts, mine.order.accounts], [[], []]);
    assert.deepEqual(mine.removed, [{ account, name: "An account", plan: KEYS, removed: at(w.now()) }]);
    const [day] = [from<never>("2026-12-22")];
    const lines = await w.look(ann, aiUse, { of: { kind: "account", account }, from: day, to: day });
    assert.equal(lines[0]?.totals.calls, 1);
    refusedWith(await w.act(w.fay, aiUse, { of: { kind: "account", account }, from: day, to: day }), "account_absent");
    // A key the owner's own store keeps is as good with its provider as one taken out of the gateway's.
    const reference = { way: "reference", reference: { store: "vault", name: "the key" } } as const;
    const theirs = await w.account(ann, OWN, { given: reference });
    assert.equal((await w.done(ann, removeAccount, { account: theirs.account })).atProvider, "may_stay");
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a key the store would not give up is said to stay, and is removed as soon as the store answers": async (state) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, TEAM);
    w.gateway.answers = false;
    assert.equal((await w.done(w.fay, removeAccount, { account })).gone, false);
    await w.fire(HOUR);
    assert.equal(w.keys.size, 1);
    w.gateway.answers = true;
    await w.fire(HOUR);
    assert.equal(w.keys.size, 0);
    assert.ok(!(await w.fire(HOUR)).includes("ai-accounts-upkeep"));
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a connecting cut short after its key was entered leaves no key that nothing knows of": async (state) => {
    const cut = new Set<string>();
    const kept = new Set<string>();
    const w = await world(state, {
      reach: {
        fetchList: null,
        keys: {
          form: async (place) => {
            kept.add(place);
            if (cut.has("refuse")) return { ok: false, code: "key_store_unavailable" };
            throw new Error("the instance stopped");
          },
          held: async (place) => kept.has(place),
          remove: async (place) => {
            kept.delete(place);
            return { ok: true, value: true };
          },
        },
      },
    });
    // Nothing but the key left behind sets the alarm in a copy that fetches no list.
    assert.equal(w.alarm(), null);
    cut.add("refuse");
    refusedWith(await w.act(w.fay, connectAccount, args()), "key_store_unavailable");
    const due = w.alarm();
    assert.ok(due !== null);
    await w.fire(due - w.now());
    assert.equal(kept.size, 0);
    assert.equal(w.alarm(), null);
    cut.delete("refuse");
    await assert.rejects(w.act(w.fay, connectAccount, args()));
    assert.equal(kept.size, 1);
    assert.ok(w.alarm() !== null);
    await w.fire(DAY);
    assert.equal(kept.size, 0);
  },

  // canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
  "a project's account is any owner's to set, its joined members see it with its limits, and every change says who":
    async (state) => {
      const w = await world(state);
      const [ann, bob, cam] = [await w.member("ann"), await w.member("bob"), await w.member("cam")];
      const project = await w.project(ann, "The Harbor");
      await w.join(project, ann, "bob", bob);
      const owner = { kind: "project", project } as const;
      const { account } = await w.account(ann, owner);
      refusedWith(await w.act(bob, switchAccount, { account, on: false }), "not_an_owner");
      refusedWith(await w.act(cam, switchAccount, { account, on: false }), "account_absent");
      refusedWith(await w.act(w.fay, switchAccount, { account, on: false }), "account_absent");
      const seen = await w.look(bob, ownersAi, { of: owner });
      assert.deepEqual(seen.decide, ["ann"]);
      assert.deepEqual(Object.keys(seen.accounts[0] ?? {}).sort(), [
        "account",
        "ais",
        "limits",
        "name",
        "on",
        "owner",
        "plan",
      ]);
      assert.equal(seen.removed, null);
      assert.ok("connection" in ((await w.look(ann, ownersAi, { of: owner })).accounts[0] ?? {}));
      refusedWith(await w.act(bob, aiChanges, { of: owner, after: null, limit: 10 }), "not_an_owner");
      const { changes, next } = await w.look(ann, aiChanges, { of: owner, after: null, limit: 1 });
      assert.deepEqual([changes.map(({ by, what }) => [by, what]), next !== null], [[["ann", "switched"]], true]);
      const rest = await w.look(ann, aiChanges, { of: owner, after: next, limit: 500 });
      assert.deepEqual([rest.changes.map(({ what }) => what), rest.next], [["key_entered", "connected"], null]);
      refusedWith(await w.act(w.fay, aiChanges, { of: TEAM, after: next, limit: 1 }), "arguments_malformed");
    },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a key sent by a form whose place was given up is taken out of the store once the form lapsed": async (state) => {
    const w = await world(state);
    const connect = async () => {
      const { account } = await w.done(w.fay, connectAccount, args());
      return { account: account.account, place: account.keyDue as string };
    };
    const [one, two] = [await connect(), await connect()];
    await w.done(w.fay, removeAccount, { account: one.account });
    const again = { account: two.account, password: PASSWORD, given: { way: "key" }, limitsTold: LIMITS } as const;
    const { account: due } = await w.done(w.fay, reconnectAccount, again);
    // Each of the first forms is still open in some browser, and is sent.
    w.pass(9 * MINUTE);
    for (const place of [one.place, two.place, due.keyDue as string]) w.keys.set(place, PLANTED);
    w.pass(11 * MINUTE);
    await w.fire();
    assert.deepEqual([...w.keys.keys()], [due.keyDue]);
    await w.done(w.fay, removeAccount, { account: two.account });
    await w.fire(HOUR);
    assert.ok(!(await w.fire(HOUR)).includes("ai-accounts-upkeep"));
  },

  // canon:0aedg9 — You can disconnect at any time, here: your subscription, or your API key
  "removing an account whose key was entered and not confirmed says the key may still be good, and one with none entered that nothing is":
    async (state) => {
      const w = await world(state);
      for (const [entered, answers, atProvider] of [
        [false, true, "nothing"],
        [true, true, "may_stay"],
        // The store cannot say whether it has one.
        [false, false, "may_stay"],
      ] as const) {
        const { account } = await w.done(w.fay, connectAccount, args());
        if (entered) w.keys.set(account.keyDue as string, PLANTED);
        w.gateway.answers = answers;
        const gone = await w.done(w.fay, removeAccount, { account: account.account });
        assert.deepEqual([gone.gone, gone.atProvider], [answers, atProvider]);
      }
    },

  "connecting again refuses what connecting does, by the same codes, and leaves the account as it was": async (
    state,
  ) => {
    const team = { name: "NORTH_ORG", provider: NORTH.provider, owner: { kind: "team" } } as const;
    const w = await world(state, { reach: { federated: [team] } });
    const { account } = await w.account(w.fay, TEAM);
    const reconnect = (given: ConnectionGiven) =>
      w.act(w.fay, reconnectAccount, { account, password: PASSWORD, given, limitsTold: LIMITS });
    await w.done(w.fay, connectAccount, args({ owner: TEAM, given: { way: "federated", name: "NORTH_ORG" } }));
    refusedWith(await reconnect({ way: "built_in" }), "way_not_offered");
    refusedWith(
      await reconnect({ way: "reference", reference: { store: "attic", name: "key" } }),
      "reference_unreachable",
    );
    refusedWith(await reconnect({ way: "federated", name: "nobody's" }), "federation_absent");
    refusedWith(await reconnect({ way: "federated", name: "NORTH_ORG" }), "federation_taken");
    w.gateway.answers = false;
    refusedWith(await reconnect({ way: "key" }), "key_store_unavailable");
    assert.equal((await presents(w, account)).by, "gateway");
  },

  "a key waited for in a copy whose store was taken away since is refused as the store's to mend": async (state) => {
    const w = await world(state);
    const { account } = await w.done(w.fay, connectAccount, args());
    const later = await world(state, { session: w.fay, reach: { keys: null } });
    refusedWith(await later.act(w.fay, confirmKeyEntered, { account: account.account }), "key_store_unavailable");
  },
});
