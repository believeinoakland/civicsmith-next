// Connecting an account in each way there is, connecting it again, and removing it: what goes where, what an act cut
// short leaves, and that no secret stays in this package's tables or is ever answered.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  aiChanges,
  aiUse,
  beginSignIn,
  type ConnectionGiven,
  confirmKeyEntered,
  connectAccount,
  finishSignIn,
  myAi,
  type OwnerGiven,
  ownersAi,
  reconnectAccount,
  removeAccount,
  setAccountUses,
  switchAccount,
} from "../../contract.ts";
import { BUILT_IN, CLOUD, FREE, from, KEYS, NORTH, SEAT, SOUTHERN, withPlan } from "./lists.ts";
import { at, DAY, HOUR, MINUTE, PASSWORD, PLANTED, refusedWith, value, type World, world } from "./support.ts";

const TEAM: OwnerGiven = { kind: "team" };
const OWN: OwnerGiven = { kind: "own" };
const args = (change: object = {}) => ({
  owner: OWN,
  plan: KEYS,
  name: "Mine",
  password: PASSWORD,
  given: { way: "key", key: PLANTED } as ConnectionGiven,
  told: [NORTH],
  ...change,
});

/** Begins a sign-in on the plan sold by seat. */
const begun = (w: World, session: string, owner: OwnerGiven = OWN) =>
  w.done(session, beginSignIn, { for: { owner, plan: SEAT, name: "My seat" }, password: PASSWORD, told: [NORTH] });

export const Cases = casesObject({
  // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
  "a key goes to the gateway's store at a place of its own, and the account is new: off, paying for all but standing questions, exploring nothing, open to nobody":
    async (state) => {
      const w = await world(state);
      const made = await w.done(
        w.fay,
        connectAccount,
        args({ owner: TEAM, given: { way: "key", key: ` ${PLANTED}\n` } }),
      );
      assert.equal(w.keys.get(w.place(made)), PLANTED);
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
          },
          exploring: "no",
          openedTo: { projects: false, members: false },
          limits: [],
          warningAccepted: null,
          stopped: null,
          health: { state: "answering" },
          tested: null,
        },
      );
      assert.ok(!w.everything().includes(PLANTED));
      const again = await w.done(w.fay, connectAccount, args({ owner: TEAM }));
      assert.notEqual(again.place, made.place);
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
      ["key_malformed", { given: { way: "key", key: " " } }],
      ["key_malformed", { given: { way: "key", key: "two words" } }],
      ["password_wrong", { password: "not the password" }],
      ["reference_unreachable", { given: { way: "reference", reference: { store: "attic", name: "key" } } }],
      ["arguments_malformed", { told: [{ provider: "nobody", host: "nobody" }] }],
      ["arguments_malformed", { given: { way: "key" } }],
      ["arguments_malformed", { extra: 1 }],
    ];
    for (const [code, change] of refusals)
      refusedWith(await w.act(ann, connectAccount, args(change) as never), code, `${code} ${JSON.stringify(change)}`);
    w.gateway.takes = false;
    refusedWith(await w.act(ann, connectAccount, args()), "key_refused");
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
    const w = await world(state, { reach: { keys: null, signIns: null } });
    refusedWith(await w.act(w.fay, connectAccount, args()), "key_store_unavailable");
    refusedWith(
      await w.act(w.fay, connectAccount, args({ given: { way: "key_at_gateway" } })),
      "key_store_unavailable",
    );
    refusedWith(
      await w.act(w.fay, beginSignIn, { for: { owner: OWN, plan: SEAT, name: "s" }, password: PASSWORD, told: [] }),
      "provider_unavailable",
    );
    const reference = { store: "vault", name: "team-key" };
    const made = await w.account(w.fay, OWN, { given: { way: "reference", reference } });
    assert.deepEqual(made.reference, reference);
    const chosen = value(await w.choose(w.fay, w.asked("fay")));
    const presents = value(await w.seam.credential(await w.admit(w.fay), chosen.hold));
    assert.equal(presents.by === "secret" && presents.secret.reveal(), `${PLANTED}-team-key`);
    assert.ok(!w.everything().includes(PLANTED));
  },

  "a key to be entered at the gateway is waited for, and connects once its own place holds one": async (state) => {
    const w = await world(state);
    const made = await w.done(w.fay, connectAccount, args({ given: { way: "key_at_gateway" } }));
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
    const seat = await w.account(w.fay, OWN, { plan: SEAT });
    refusedWith(await w.act(w.fay, confirmKeyEntered, { account: seat.account }), "way_not_offered");
  },

  // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
  "connecting again at the gateway keeps the old key serving until the new one is there, and only then empties its place":
    async (state) => {
      const w = await world(state);
      const made = await w.account(w.fay, OWN);
      const { account } = made;
      const waiting = await w.done(w.fay, reconnectAccount, {
        account,
        password: PASSWORD,
        given: { way: "key_at_gateway" },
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
      const given = { way: "key", key: "another" } as const;
      refusedWith(await w.act(w.fay, reconnectAccount, { account, password: "wrong", given }), "password_wrong");
      const now = await w.done(w.fay, reconnectAccount, { account, password: PASSWORD, given });
      assert.deepEqual([...w.keys], [[now.place, "another"]]);
      const ann = await w.member("ann");
      refusedWith(await w.act(ann, reconnectAccount, { account, password: PASSWORD, given }), "account_absent");
    },

  // canon:dzdc69 — Copy the code the provider's page shows you, paste it, and connect with it
  // canon:1yvbjm — Civicsmith keeps the member's account sealed and uses it only for their own questions
  "a member signs in on the provider's page, pastes its code, and the token is kept sealed as their own": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const shown = await begun(w, ann);
    assert.deepEqual(
      [shown.page, shown.ends, shown.codeToType],
      ["https://north.example.com/sign-in", "code_pasted", null],
    );
    refusedWith(await w.act(w.fay, finishSignIn, { signIn: shown.signIn, code: "c" }), "sign_in_absent");
    refusedWith(await w.act(ann, finishSignIn, { signIn: shown.signIn, code: null }), "arguments_malformed");
    const made = await w.done(ann, finishSignIn, { signIn: shown.signIn, code: " the-code " });
    assert.deepEqual(w.provider.heard, [`finish ${PLANTED}-keep the-code`]);
    assert.deepEqual([made.way, made.connection, made.place, made.on], ["sign_in", "held", null, false]);
    assert.deepEqual(
      w.sealed().map(({ member, purpose }) => [member, purpose]),
      [["ann", "ai_sign_in"]],
    );
    assert.ok(!w.everything().includes(PLANTED) && !w.everything().includes("the-code"));
    refusedWith(await w.act(ann, finishSignIn, { signIn: shown.signIn, code: "the-code" }), "sign_in_absent");

    await w.done(ann, switchAccount, { account: made.account, on: true });
    const chosen = value(await w.choose(ann, w.asked("ann")));
    const presents = value(await w.seam.credential(await w.admit(ann), chosen.hold));
    assert.equal(presents.by === "secret" && presents.secret.reveal(), `${PLANTED}-token-1`);
    refusedWith(await w.seam.credential(await w.admit(w.fay), chosen.hold), "hold_absent");
    const bearer = await w.assistant(ann);
    assert.equal(value(await w.seam.credential(await w.admit(bearer), chosen.hold)).by, "secret");
  },

  "a sign-in that ends in a key puts the key in the gateway's store and seals nothing": async (state) => {
    const w = await world(state);
    w.provider.gives = { gives: "key", key: PLANTED };
    const { signIn } = await begun(w, w.fay, TEAM);
    const made = await w.done(w.fay, finishSignIn, { signIn, code: "c" });
    assert.equal(w.keys.get(w.place(made)), PLANTED);
    assert.deepEqual([made.way, w.sealed()], ["sign_in", []]);
  },

  "a sign-in not finished says why, may be finished while it lasts, and lapses": async (state) => {
    const w = await world(state);
    w.provider.opens = false;
    refusedWith(
      await w.act(w.fay, beginSignIn, { for: { owner: OWN, plan: SEAT, name: "s" }, password: PASSWORD, told: [] }),
      "provider_unavailable",
    );
    w.provider.opens = true;
    const { signIn } = await begun(w, w.fay);
    for (const code of ["sign_in_waiting", "sign_in_refused_by_provider", "provider_unavailable"] as const) {
      w.provider.gives = code;
      refusedWith(await w.act(w.fay, finishSignIn, { signIn, code: "c" }), code);
    }
    w.provider.gives = { gives: "token", token: "", ends: null };
    refusedWith(await w.act(w.fay, finishSignIn, { signIn, code: "c" }), "secret_malformed");
    w.pass(10 * MINUTE);
    w.provider.gives = { gives: "token", token: "t", ends: null };
    refusedWith(await w.act(w.fay, finishSignIn, { signIn, code: "c" }), "sign_in_lapsed");
    assert.ok((await w.fire(MINUTE)).includes("ai-accounts-upkeep"));
    refusedWith(await w.act(w.fay, finishSignIn, { signIn, code: "c" }), "sign_in_absent");
    await w.fire(HOUR);
    assert.deepEqual(w.sealed(), []);
  },

  // canon:723ygz — To connect your own subscription, open the provider's sign-in page, sign in and approve
  "a sign-in ends as its plan says: by a code typed on the provider's page, with none to bring, or by the code of a return":
    async (state) => {
      const w = await world(state, { list: withPlan(SEAT, { signInEnds: "code_shown" }) });
      w.provider.codeToType = "WXYZ-1234";
      const typed = await begun(w, w.fay);
      assert.deepEqual([typed.ends, typed.codeToType], ["code_shown", "WXYZ-1234"]);
      refusedWith(await w.act(w.fay, finishSignIn, { signIn: typed.signIn, code: "c" }), "arguments_malformed");
      assert.equal((await w.done(w.fay, finishSignIn, { signIn: typed.signIn, code: null })).connection, "held");
      assert.deepEqual(w.provider.heard, [`finish ${PLANTED}-keep null`]);
      w.published.list = await w.key.sign({ ...withPlan(SEAT, { signInEnds: "returned" }), number: 2 });
      await w.fire();
      const back = await begun(w, w.fay);
      assert.equal(back.ends, "returned");
      refusedWith(await w.act(w.fay, finishSignIn, { signIn: back.signIn, code: null }), "arguments_malformed");
      assert.equal((await w.done(w.fay, finishSignIn, { signIn: back.signIn, code: "c" })).connection, "held");
    },

  // canon:jhjpfs — A member's own subscription may serve that member's unattended work, off until that member switches it on
  "a member's sealed sign-in opens for their standing question with no session of theirs, once they switched it on":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const { account } = await w.done(ann, finishSignIn, { signIn: (await begun(w, ann)).signIn, code: "c" });
      await w.done(ann, switchAccount, { account, on: true });
      const standing = () => w.choose(w.scheduler, w.asked("ann", { use: "standing" }));
      refusedWith(await standing(), "use_switched_off");
      const uses = { ...(await w.look(ann, myAi, { project: null })).accounts[0]?.uses, standing: true };
      await w.done(ann, setAccountUses, { account, uses } as never);
      const { hold } = value(await standing());
      const presents = value(await w.seam.credential(await w.admit(w.scheduler), hold));
      assert.equal(presents.by === "secret" && presents.secret.reveal(), `${PLANTED}-token-1`);
    },

  "a sign-in whose key the gateway's store will not take is refused, and may be finished once it does": async (
    state,
  ) => {
    const w = await world(state);
    w.provider.gives = { gives: "key", key: PLANTED };
    const { signIn } = await begun(w, w.fay);
    const finish = () => w.act(w.fay, finishSignIn, { signIn, code: "c" });
    w.gateway.takes = false;
    refusedWith(await finish(), "key_refused");
    w.gateway.answers = false;
    refusedWith(await finish(), "key_store_unavailable");
    w.gateway.answers = true;
    w.gateway.takes = true;
    assert.equal((value(await finish()).written as { readonly connection: string }).connection, "held");
  },

  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  "a sign-in begun before its plan was retired makes no new account on it, and still connects one again": async (
    state,
  ) => {
    const w = await world(state);
    const { account } = await w.done(w.fay, finishSignIn, { signIn: (await begun(w, w.fay)).signIn, code: "c" });
    const anew = await begun(w, w.fay);
    const again = await w.done(w.fay, beginSignIn, { for: { account }, password: PASSWORD, told: [] });
    const retired = { standing: "retired", from: from<never>("2026-12-22T00:00:00Z"), because: "other" } as const;
    w.published.list = await w.key.sign({ ...withPlan(SEAT, { standing: retired }), number: 2 });
    await w.fire();
    refusedWith(await w.act(w.fay, finishSignIn, { signIn: anew.signIn, code: "c" }), "plan_not_offered");
    assert.equal((await w.done(w.fay, finishSignIn, { signIn: again.signIn, code: "c" })).account, account);
  },

  "beginning a sign-in refuses what connecting does, and a plan that has none": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const begin = (change: object, who = ann, password = PASSWORD) =>
      w.act(who, beginSignIn, { for: { owner: OWN, plan: SEAT, name: "s", ...change }, password, told: [] } as never);
    refusedWith(await begin({ owner: TEAM }), "not_an_administrator");
    refusedWith(await begin({ name: "" }), "name_malformed");
    refusedWith(await begin({ plan: "none" }), "plan_unknown");
    refusedWith(await begin({ plan: KEYS }), "way_not_offered");
    refusedWith(await begin({}, ann, "wrong"), "password_wrong");
    const { account } = await w.account(w.fay, OWN, { plan: SEAT });
    refusedWith(await w.act(ann, beginSignIn, { for: { account }, password: PASSWORD, told: [] }), "account_absent");
  },

  "with no key to seal under, a sign-in is refused before it is begun, and a key still connects": async (state) => {
    const w = await world(state, { sealKey: undefined });
    refusedWith(
      await w.act(w.fay, beginSignIn, { for: { owner: OWN, plan: SEAT, name: "s" }, password: PASSWORD, told: [] }),
      "seal_key_missing",
    );
    await w.account(w.fay, OWN);
  },

  "signing in to connect an account again replaces its token and does away with the old": async (state) => {
    const w = await world(state);
    const first = await w.done(w.fay, finishSignIn, { signIn: (await begun(w, w.fay)).signIn, code: "c" });
    const { signIn } = await w.done(w.fay, beginSignIn, {
      for: { account: first.account },
      password: PASSWORD,
      told: [],
    });
    w.provider.gives = { gives: "token", token: "second", ends: null };
    const again = await w.done(w.fay, finishSignIn, { signIn, code: "c" });
    assert.equal(again.account, first.account);
    assert.equal(w.sealed().length, 1);
    await w.done(w.fay, switchAccount, { account: again.account, on: true });
    const { hold } = value(await w.choose(w.fay, w.asked("fay")));
    const presents = value(await w.seam.credential(await w.admit(w.fay), hold));
    assert.equal(presents.by === "secret" && presents.secret.reveal(), "second");
  },

  // canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
  "the built-in AI needs nothing, and its account presents nothing": async (state) => {
    const w = await world(state);
    await w.account(w.fay, TEAM, { plan: BUILT_IN, given: { way: "built_in" }, told: [CLOUD, SOUTHERN] });
    const { hold } = value(await w.choose(w.fay, w.asked("fay")));
    assert.deepEqual(value(await w.seam.credential(await w.admit(w.fay), hold)), { by: "built_in" });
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
    assert.deepEqual(await w.done(ann, removeAccount, { account }), { account, keyGone: true });
    assert.equal(w.keys.size, 0);
    refusedWith(await w.seam.credential(await w.admit(ann), hold), "account_absent");
    refusedWith(await w.choose(ann, w.asked("ann")), "no_account");
    refusedWith(await w.act(ann, switchAccount, { account, on: true }), "account_absent");
    const mine = await w.look(ann, myAi, { project: null });
    assert.deepEqual([mine.accounts, mine.order.accounts], [[], []]);
    assert.deepEqual(mine.removed, [{ account, name: "An account", plan: KEYS, removed: at(w.now()) }]);
    const [day] = [from<never>("2026-12-22")];
    const lines = await w.look(ann, aiUse, { of: { kind: "account", account }, from: day, to: day });
    assert.equal(lines[0]?.totals.calls, 1);
    refusedWith(await w.act(w.fay, aiUse, { of: { kind: "account", account }, from: day, to: day }), "account_absent");
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a key the store would not give up is said to stay, and is removed as soon as the store answers": async (state) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, TEAM);
    w.gateway.answers = false;
    assert.equal((await w.done(w.fay, removeAccount, { account })).keyGone, false);
    await w.fire(HOUR);
    assert.equal(w.keys.size, 1);
    w.gateway.answers = true;
    await w.fire(HOUR);
    assert.equal(w.keys.size, 0);
    assert.ok(!(await w.fire(HOUR)).includes("ai-accounts-upkeep"));
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a connecting cut short after its key was handed over leaves no key that nothing knows of": async (state) => {
    const cut = new Set<string>();
    const kept = new Map<string, string>();
    const w = await world(state, {
      reach: {
        fetchList: null,
        keys: {
          put: async (place, key) => {
            kept.set(place, key);
            if (cut.has("refuse")) return { ok: false, code: "key_store_unavailable" };
            if (cut.has("put")) throw new Error("the instance stopped");
            return { ok: true, value: true };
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
    cut.add("put");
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
      assert.deepEqual([rest.changes.map(({ what }) => what), rest.next], [["connected"], null]);
      refusedWith(await w.act(w.fay, aiChanges, { of: TEAM, after: next, limit: 1 }), "arguments_malformed");
    },
});
