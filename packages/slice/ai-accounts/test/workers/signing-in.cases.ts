// Signing in to a subscription: in its provider's own program and with the keyholder. What the member is shown, what is
// kept here of it, that no token ever is, and what ends it.
import assert from "node:assert/strict";
import type { ConnectionName, ProgramReturned, Receipt } from "@civicsmith/fleet-keyholder";
import { agreeOwner, leaveAsOwner, type Remark } from "@civicsmith/kernel-authority";
import { signOut } from "@civicsmith/kernel-credentials";
import { type OwnerGiven } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type AiAccount,
  type AiAccountId,
  aiAttention,
  beginSignIn,
  finishSignIn,
  myAi,
  ownersAi,
  reconnectAccount,
  removeAccount,
  type SignInShown,
  type SignInWay,
  setAccountUses,
  switchAccount,
} from "../../contract.ts";
import { byProgram, from, HELD, KEYED, KEYS, NORTH, PASS, programEnding, SEAT, withPlan } from "./lists.ts";
import { actor, at, DAY, HOUR, LIMITS, MINUTE, PLANTED, refusedWith, value, type World, world } from "./support.ts";

const TEAM: OwnerGiven = { kind: "team" };
const OWN: OwnerGiven = { kind: "own" };
type Which =
  { readonly owner: OwnerGiven; readonly plan: typeof SEAT; readonly name: string } | { readonly account: AiAccountId };
type Signed = { readonly account: AiAccount; readonly before: string };

const asked = (which: Which, way: SignInWay, change: object = {}) =>
  ({ for: which, way, told: [NORTH], limitsTold: LIMITS, ...change }) as never;
const seat = (owner: OwnerGiven = OWN): Which => ({ owner, plan: SEAT, name: "My seat" });
const pass = (owner: OwnerGiven = OWN): Which => ({ owner, plan: PASS, name: "My pass" });

/** The plan of keys, whose provider's own program takes one too. */
const KEY_IN_PROGRAM = withPlan(KEYS, { ways: ["key", "program_key"], signIn: { by: "program", program: KEYED } });
const keyed = (): Which => ({ owner: OWN, plan: KEYS, name: "My key" }) as never;

const begun = (w: World, session: string, which: Which = seat(), way: SignInWay = "program"): Promise<SignInShown> =>
  w.done(session, beginSignIn, asked(which, way));
/** The name of the only connection the keyholder was asked for, or the latest. */
const connection = (w: World): string => [...w.holder.connections.keys()].at(-1) ?? "";
/** Signs in with the keyholder and connects by it. */
async function passed(w: World, session: string, which: Which = pass(), way: SignInWay = "keyholder"): Promise<Signed> {
  await begun(w, session, which, way);
  return w.done(session, finishSignIn, w.receiptFor(connection(w)));
}
async function seated(w: World, session: string, which: Which = seat()): Promise<Signed> {
  const { signIn } = await begun(w, session, which);
  w.programs.gave();
  return w.done(session, finishSignIn, { signIn });
}
const turnOn = (w: World, session: string, { account }: AiAccount) =>
  w.done(session, switchAccount, { account, on: true });
/** What a member's step presents, in a call by whoever is given. */
async function presents(w: World, session: string, who: string, by: unknown = session) {
  const { hold } = value(await w.choose(session, w.asked(who)));
  return value(await w.seam.credential(await w.admit(by), hold, true)).presents;
}

export const Cases = casesObject({
  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  // canon:dzdc69 — Copy the code the provider's page shows you, paste it, and connect with it
  // canon:1yvbjm — The member's account is kept as a secret and used only for their own questions
  "a member signs in in the provider's own program, and what is kept here opens their sign-in there, for their work alone":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const shown = await begun(w, ann);
      assert.deepEqual(
        [shown.ends, shown.page, shown.codeToType, shown.give?.action],
        ["code_pasted", "https://north.example.com/sign-in", null, "https://keyholder.example.org/give"],
      );
      const { signIn } = shown;
      // The browser comes back from the form with the program's own name for the sign-in, and no code.
      const [inProgram = ""] = w.programs.signIns.keys();
      const returned = { inProgram: inProgram as ProgramReturned["signIn"] };
      for (const brought of [{ signIn }, returned]) {
        refusedWith(await w.act(w.fay, finishSignIn, brought), "sign_in_absent");
        refusedWith(await w.act(ann, finishSignIn, brought), "sign_in_waiting");
      }
      refusedWith(await w.act(ann, finishSignIn, { signIn, code: "the-code" } as never), "arguments_malformed");
      w.programs.gave(inProgram);
      const { account, before } = await w.done(ann, finishSignIn, returned);
      assert.deepEqual(
        [account.way, account.connection, account.place, account.on, before],
        ["program", "held", null, false, "nothing"],
      );
      assert.deepEqual(
        w.sealed().map(({ member, purpose }) => [member, purpose]),
        [["ann", "ai_program_sign_in"]],
      );
      assert.ok(!w.everything().includes(PLANTED));
      for (const brought of [{ signIn }, returned])
        refusedWith(await w.act(ann, finishSignIn, brought), "sign_in_absent");

      await turnOn(w, ann, account);
      const [[id, held] = ["", undefined]] = [...w.programs.signIns];
      const given = await presents(w, ann, "ann");
      assert.ok(given.by === "program");
      assert.equal(given.program, programEnding("code-pasted").program);
      assert.deepEqual(given.signIn.reveal(), { signIn: id, member: held?.member, holder: held?.holder });
      assert.ok(!JSON.stringify(given).includes(PLANTED));
      const { hold } = value(await w.choose(ann, w.asked("ann")));
      refusedWith(await w.seam.credential(await w.admit(w.fay), hold, true), "hold_absent");
      refusedWith(await w.seam.credential(await w.admit(await w.assistant(w.fay)), hold, true), "hold_absent");
      assert.equal((await presents(w, ann, "ann", await w.assistant(ann))).by, "program");
    },

  // canon:mcrxm7 — Subscriptions, API keys and the built-in Cloudflare AI are all supported from the first build of the multi-AI assistant
  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "a key a provider's program runs by goes by a form to the keyholder, and serves by that program until its owner withdraws it":
    async (state) => {
      const w = await world(state, { list: KEY_IN_PROGRAM });
      const ann = await w.member("ann");
      for (const limitsTold of [[], LIMITS.slice(0, 1), LIMITS.slice(1)])
        refusedWith(await w.act(ann, beginSignIn, asked(keyed(), "program_key", { limitsTold })), "limits_not_told");
      for (const [code, as] of [
        ["way-not-offered", "route_not_installed"],
        ["program-not-installed", "route_not_installed"],
        ["container-unavailable", "provider_unavailable"],
      ] as const) {
        w.programs.does.opensKey = { ok: false, code };
        refusedWith(await w.act(ann, beginSignIn, asked(keyed(), "program_key")), as, code);
      }
      w.programs.does.opensKey = null;
      const shown = await begun(w, ann, keyed(), "program_key");
      assert.deepEqual([shown.ends, shown.page, shown.codeToType], ["token_entered", null, null]);
      assert.equal(shown.give?.action, "https://keyholder.example.org/give");
      const { signIn } = shown;
      refusedWith(await w.act(ann, finishSignIn, { signIn }), "sign_in_waiting");
      const [inProgram = ""] = w.programs.signIns.keys();
      w.programs.gave(inProgram);
      const { account } = await w.done(ann, finishSignIn, { inProgram: inProgram as ProgramReturned["signIn"] });
      assert.deepEqual([account.way, account.connection, account.place], ["program_key", "held", null]);
      assert.deepEqual(
        w.sealed().map(({ member, purpose }) => [member, purpose]),
        [["ann", "ai_program_sign_in"]],
      );
      await turnOn(w, ann, account);
      const given = await presents(w, ann, "ann");
      assert.ok(given.by === "program");
      assert.deepEqual([given.program, given.signIn.reveal().signIn], [KEYED, inProgram]);
      assert.ok(!w.everything().includes(PLANTED));
      // The program's own sign-out withdraws no key.
      const gone = await w.done(ann, removeAccount, { account: account.account });
      assert.deepEqual([gone.gone, gone.atProvider], [true, "may_stay"]);
      assert.deepEqual([w.sealed(), w.programs.signIns.size], [[], 0]);
    },

  // canon:723ygz — To connect your own subscription, open the provider's sign-in page, sign in and approve
  "a program's sign-in ends as its page does: by a code typed there, or by the page alone, with none to bring": async (
    state,
  ) => {
    const w = await world(state, { list: withPlan(SEAT, { signIn: byProgram("code-shown") }) });
    w.programs.does.codeToType = "WXYZ-1234";
    const typed = await begun(w, w.fay);
    assert.deepEqual([typed.ends, typed.codeToType], ["code_shown", "WXYZ-1234"]);
    const { signIn } = typed;
    assert.equal(typed.give, null);
    w.programs.does.finishes = { ok: false, code: "sign-in-waiting" };
    refusedWith(await w.act(w.fay, finishSignIn, { signIn }), "sign_in_waiting");
    w.programs.does.finishes = null;
    assert.equal((await w.done(w.fay, finishSignIn, { signIn })).account.connection, "held");
  },

  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "with the keyholder the browser brings back a receipt, taken only from whoever began, and a call names the connection":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const shown = await begun(w, ann, pass(), "keyholder");
      assert.deepEqual([shown.ends, shown.page, shown.give], ["returned", "https://north.example.com/authorize", null]);
      const receipt = w.receiptFor(connection(w));
      // Led into finishing Ann's sign-in, the founder has nothing of hers connected to theirs.
      refusedWith(await w.act(w.fay, finishSignIn, receipt), "sign_in_absent");
      refusedWith(await w.act(ann, finishSignIn, { ...receipt, receipt: "another" as Receipt }), "sign_in_absent");
      refusedWith(await w.act(ann, finishSignIn, { signIn: shown.signIn }), "sign_in_absent");
      const { account } = await w.done(ann, finishSignIn, receipt);
      assert.deepEqual([account.way, account.connection], ["keyholder", "held"]);
      assert.deepEqual(w.sealed(), []);
      refusedWith(await w.act(ann, finishSignIn, receipt), "sign_in_absent");
      await turnOn(w, ann, account);
      assert.deepEqual(await presents(w, ann, "ann"), {
        by: "keyholder",
        provider: HELD,
        connection: receipt.connection,
      });
      assert.equal(JSON.stringify(account).includes(receipt.connection), false);
      // canon:g9d4dd — A member's own subscription serves only that member
      const { hold } = value(await w.choose(ann, w.asked("ann")));
      for (const other of [w.fay, await w.assistant(w.fay)])
        refusedWith(await w.seam.credential(await w.admit(other), hold, true), "hold_absent");
      assert.equal((await presents(w, ann, "ann", await w.assistant(ann))).by, "keyholder");
      assert.equal((await presents(w, ann, "ann", w.scheduler)).by, "keyholder");
    },

  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "a token entered, and an address that shows nothing, each go by a form straight to the keyholder": async (state) => {
    const w = await world(state);
    const entered = await begun(w, w.fay, pass(), "keyholder_token");
    assert.deepEqual([entered.ends, entered.page], ["token_entered", null]);
    assert.equal(entered.give?.action, "https://keyholder.example.org/give");
    const { account } = await w.done(w.fay, finishSignIn, w.receiptFor(connection(w)));
    assert.equal(account.way, "keyholder_token");
    w.holder.does.ends = "address-pasted";
    const pasted = await begun(w, w.fay, pass(), "keyholder");
    assert.deepEqual([pasted.ends, pasted.page], ["address_pasted", "https://north.example.com/authorize"]);
    assert.equal(pasted.give?.givenField, "given");
  },

  "a sign-in not finished says why, may be finished while it lasts, and lapses with nothing left of it": async (
    state,
  ) => {
    const w = await world(state);
    const { signIn } = await begun(w, w.fay);
    const finish = () => w.act(w.fay, finishSignIn, { signIn });
    for (const [code, as] of [
      ["sign-in-waiting", "sign_in_waiting"],
      ["busy", "provider_unavailable"],
      ["container-unavailable", "provider_unavailable"],
      ["version-differs", "route_not_installed"],
      ["worker-absent", "route_not_installed"],
    ] as const) {
      w.programs.does.finishes = { ok: false, code };
      refusedWith(await finish(), as, code);
    }
    w.programs.does.finishes = null;
    w.pass(10 * MINUTE);
    refusedWith(await finish(), "sign_in_lapsed");
    await w.fire(MINUTE);
    refusedWith(await finish(), "sign_in_absent");
    await w.fire(HOUR);
    assert.deepEqual([w.sealed(), w.programs.signIns.size], [[], 0]);

    // One the provider refused, or that ended in the program, is over at once.
    for (const [code, as] of [
      ["sign-in-refused", "sign_in_refused_by_provider"],
      ["sign-in-lapsed", "sign_in_lapsed"],
      ["sign-in-unknown", "sign_in_absent"],
    ] as const) {
      const next = await begun(w, await w.signedIn("fay"));
      const again = async () => w.act(await w.signedIn("fay"), finishSignIn, { signIn: next.signIn });
      w.programs.does.finishes = { ok: false, code };
      refusedWith(await again(), as, code);
      w.programs.does.finishes = null;
      refusedWith(await again(), "sign_in_absent", code);
    }
  },

  "the keyholder's receipt may come a while after its page was to be left, and then no more": async (state) => {
    const w = await world(state);
    await begun(w, w.fay, pass(), "keyholder");
    const receipt = w.receiptFor(connection(w));
    w.holder.does.confirms = { ok: false, code: "keyholder-unreachable", status: null };
    w.pass(20 * MINUTE);
    refusedWith(await w.act(w.fay, finishSignIn, receipt), "provider_unavailable");
    w.holder.does.confirms = { ok: false, code: "keyholder-absent" };
    refusedWith(await w.act(w.fay, finishSignIn, receipt), "route_not_installed");
    w.holder.does.confirms = null;
    w.pass(10 * MINUTE);
    refusedWith(await w.act(w.fay, finishSignIn, receipt), "sign_in_lapsed");
    await w.fire(HOUR);
    await w.fire(HOUR);
    assert.equal(w.holder.connections.size, 0);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a finishing cut short after the sign-in ended outside goes on when it is asked again": async (state) => {
    const w = await world(state);
    const { signIn } = await begun(w, w.fay);
    const [ref] = [...w.programs.signIns.values()];
    assert.ok(ref !== undefined);
    ref.isIn = true;
    assert.equal((await w.done(w.fay, finishSignIn, { signIn })).account.connection, "held");

    await begun(w, w.fay, pass(), "keyholder");
    const receipt = w.receiptFor(connection(w));
    assert.equal((await w.holder.client.confirm(receipt)).ok, true);
    assert.equal((await w.done(w.fay, finishSignIn, receipt)).account.connection, "held");
    // What an account held before a sign-in began is not taken for what that sign-in brought.
    const [, held] = (await w.look(w.fay, myAi, { project: null })).accounts;
    w.pass(MINUTE);
    await begun(w, w.fay, { account: held?.account as AiAccountId }, "keyholder");
    refusedWith(await w.act(w.fay, finishSignIn, receipt), "sign_in_absent");
  },

  // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
  "by either way of signing in nothing is begun until a person was told both of the keyholder's limits": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    for (const [which, way] of [
      [seat(), "program"],
      [pass(), "keyholder"],
      [pass(), "keyholder_token"],
    ] as const)
      for (const limitsTold of [[], LIMITS.slice(0, 1), LIMITS.slice(1)])
        refusedWith(await w.act(ann, beginSignIn, asked(which, way, { limitsTold })), "limits_not_told");
    assert.deepEqual([w.programs.signIns.size, w.holder.connections.size], [0, 0]);
  },

  "beginning a sign-in refuses what connecting does, a way the plan has not, and what this copy has not": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const begin = (change: object, which: object = {}, way: SignInWay = "program") =>
      w.act(ann, beginSignIn, asked({ ...seat(), ...which }, way, change));
    refusedWith(await begin({}, { owner: TEAM }), "not_an_administrator");
    refusedWith(await begin({}, { name: "" }), "name_malformed");
    refusedWith(await begin({}, { plan: "none" }), "plan_unknown");
    refusedWith(await begin({}, { plan: KEYS }), "way_not_offered");
    refusedWith(await begin({}, {}, "keyholder"), "way_not_offered");
    refusedWith(await begin({ way: "key" }), "arguments_malformed");
    refusedWith(await begin({ limitsTold: [] }), "limits_not_told");
    refusedWith(await begin({ told: [{ provider: "nobody", host: "nobody" }] }), "arguments_malformed");
    const { account } = await w.account(w.fay, OWN);
    refusedWith(await w.act(ann, beginSignIn, asked({ account }, "program")), "account_absent");
    for (const [code, as] of [
      ["program-not-installed", "route_not_installed"],
      ["keyholder-missing", "route_not_installed"],
      ["no-sign-in-page", "provider_unavailable"],
      ["container-unavailable", "provider_unavailable"],
    ] as const) {
      w.programs.does.opens = { ok: false, code };
      refusedWith(await begin({}), as, code);
    }
    for (const [code, as] of [
      ["not-registered", "route_not_installed"],
      ["keyholder-absent", "route_not_installed"],
      ["answer-unreadable", "route_not_installed"],
    ] as const) {
      w.holder.does.begins = { ok: false, code };
      refusedWith(await begin({}, { plan: PASS }, "keyholder"), as, code);
    }
    for (const unlike of [
      { code: "not-installed", setting: "SEALING_KEY" },
      { code: "request-unknown", field: null, build: null },
    ] as const) {
      w.holder.does.begins = { ok: false, ...unlike };
      refusedWith(await begin({}, { plan: PASS }, "keyholder"), "route_not_installed", unlike.code);
    }
    w.holder.does.begins = { ok: false, code: "keyholder-unreachable", status: 503 };
    refusedWith(await begin({}, { plan: PASS }, "keyholder"), "provider_unavailable");
  },

  "a copy with neither program nor keyholder says so, and a key still connects": async (state) => {
    const w = await world(state, { reach: { programs: null, keyholder: null } });
    refusedWith(await w.act(w.fay, beginSignIn, asked(seat(), "program")), "route_not_installed");
    refusedWith(await w.act(w.fay, beginSignIn, asked(pass(), "keyholder")), "route_not_installed");
    await w.account(w.fay, OWN);
  },

  "with no key to seal under, a sign-in in a program is ended as it is begun, and one with the keyholder goes on":
    async (state) => {
      const w = await world(state, { sealKey: undefined });
      refusedWith(await w.act(w.fay, beginSignIn, asked(seat(), "program")), "seal_key_missing");
      assert.equal(w.programs.signIns.size, 0);
      assert.equal((await passed(w, w.fay)).account.connection, "held");
    },

  "with the seal key gone from the copy, or what is sealed altered, a step says so and its owner is not asked to connect again":
    async (state) => {
      const w = await world(state);
      await turnOn(w, w.fay, (await seated(w, w.fay)).account);
      const { hold } = value(await w.choose(w.fay, w.asked("fay")));
      const { signIn } = await begun(w, w.fay);
      const again = await world(state, { sealKey: undefined, session: w.fay });
      refusedWith(await again.seam.credential(await again.admit(w.fay), hold, true), "seal_key_missing");
      refusedWith(await again.act(w.fay, finishSignIn, { signIn }), "seal_key_missing");
      w.spoil("sealed");
      refusedWith(await w.seam.credential(await w.admit(w.fay), hold, true), "secret_unreadable");
      refusedWith(await w.act(w.fay, finishSignIn, { signIn }), "secret_unreadable");
      assert.deepEqual(await w.look(w.fay, aiAttention, {}), []);
    },

  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  "a sign-in begun before its plan was retired makes no new account on it, and still connects one again": async (
    state,
  ) => {
    const w = await world(state);
    const { account } = (await seated(w, w.fay)).account;
    const anew = await begun(w, w.fay);
    const again = await begun(w, w.fay, { account });
    const retired = { standing: "retired", from: from<never>("2026-12-22T00:00:00Z"), because: "other" } as const;
    w.published.list = await w.key.sign({ ...withPlan(SEAT, { standing: retired }), number: 2 });
    await w.fire();
    refusedWith(await w.act(w.fay, finishSignIn, { signIn: anew.signIn }), "plan_not_offered");
    refusedWith(await w.act(w.fay, beginSignIn, asked(seat(), "program")), "plan_not_offered");
    w.programs.gave();
    const back = await w.done(w.fay, finishSignIn, { signIn: again.signIn });
    assert.equal(back.account.account, account);
  },

  "connecting again in a program ends the sign-in there was, and says whether the provider may still have it": async (
    state,
  ) => {
    const w = await world(state);
    const { account } = (await seated(w, w.fay)).account;
    const [first] = w.programs.signIns.keys();
    const again = await seated(w, w.fay, { account });
    assert.deepEqual([again.account.account, again.before], [account, "withdrawn"]);
    assert.deepEqual([w.sealed().length, w.programs.signIns.size, w.programs.signIns.has(first ?? "")], [1, 1, false]);
    w.programs.does.saysOut = false;
    assert.equal((await seated(w, w.fay, { account })).before, "may_stay");
  },

  "connecting again with the keyholder keeps the connection, whose token serves until the new one comes": async (
    state,
  ) => {
    const w = await world(state);
    const { account } = await passed(w, w.fay);
    const name = connection(w);
    await turnOn(w, w.fay, account);
    await begun(w, w.fay, { account: account.account }, "keyholder");
    assert.equal((await presents(w, w.fay, "fay")).by, "keyholder");
    // One begun later takes the place of the first.
    await begun(w, w.fay, { account: account.account }, "keyholder_token");
    const again: Signed = await w.done(w.fay, finishSignIn, w.receiptFor(name));
    assert.deepEqual([again.account.way, again.before], ["keyholder_token", "lapses"]);
    assert.deepEqual([...w.holder.connections.keys()], [name]);
    w.holder.does.replaced = "not-confirmed";
    assert.equal((await passed(w, w.fay, { account: account.account })).before, "may_stay");
  },

  // canon:0aedg9 — You can disconnect at any time, here: your subscription, or your API key
  // canon:9wkf8f — The member can disconnect at any time
  "disconnecting ends the sign-in where it is kept, says what the provider made of it, and is done later where nobody answered":
    async (state) => {
      const w = await world(state);
      const remove = ({ account }: AiAccount) => w.done(w.fay, removeAccount, { account });
      const [one, two] = [(await seated(w, w.fay)).account, (await passed(w, w.fay)).account];
      const { account: _, ...gone } = await remove(one);
      assert.deepEqual([gone, w.programs.signIns.size, w.sealed()], [{ gone: true, atProvider: "withdrawn" }, 0, []]);
      w.holder.does.withdrawn = "not-offered";
      const { account: __, ...undone } = await remove(two);
      assert.deepEqual([undone, w.holder.connections.size], [{ gone: true, atProvider: "may_stay" }, 0]);

      const [three, four] = [(await seated(w, w.fay)).account, (await passed(w, w.fay)).account];
      w.programs.does.signsOut = { ok: false, code: "worker-unreachable", status: null };
      w.holder.does.undoes = { ok: false, code: "keyholder-unreachable", status: null };
      assert.deepEqual([(await remove(three)).gone, (await remove(four)).gone], [false, false]);
      await w.fire(HOUR);
      assert.deepEqual([w.programs.signIns.size, w.holder.connections.size], [1, 1]);
      w.programs.does.signsOut = null;
      w.holder.does.undoes = null;
      await w.fire(HOUR);
      assert.deepEqual([w.programs.signIns.size, w.holder.connections.size, w.sealed()], [0, 0, []]);
      assert.ok(!(await w.fire(HOUR)).includes("ai-accounts-upkeep"));
    },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  // canon:szpcqh — A member is never deleted
  "a member who left has their connection undone, and their sign-in in a program ended though nothing opens it any more":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      await turnOn(w, ann, (await passed(w, ann)).account);
      await turnOn(w, ann, (await seated(w, ann)).account);
      await w.leave("ann");
      // What opens it was destroyed as she was deactivated; it is asked for by its name until the program answers.
      assert.deepEqual(w.sealed(), []);
      w.programs.does.signsOut = { ok: false, code: "worker-unreachable", status: null };
      await w.fire(DAY);
      await w.fire(HOUR);
      assert.deepEqual([w.holder.connections.size, w.programs.signIns.size], [0, 1]);
      w.programs.does.signsOut = null;
      await w.fire(HOUR);
      assert.equal(w.programs.signIns.size, 0);
      assert.ok(!w.everything().includes("sign-in-1"));
    },

  // canon:jhjpfs — A member's own subscription may serve that member's unattended work, off until that member switches it on
  "a member's own subscription serves their standing question with no session of theirs, once they switched it on":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const { account } = (await seated(w, ann)).account;
      await w.done(ann, switchAccount, { account, on: true });
      const standing = () => w.choose(w.scheduler, w.asked("ann", { use: "standing" }));
      refusedWith(await standing(), "use_switched_off");
      const uses = { ...(await w.look(ann, myAi, { project: null })).accounts[0]?.uses, standing: true };
      await w.done(ann, setAccountUses, { account, uses } as never);
      const { hold } = value(await standing());
      assert.equal(value(await w.seam.credential(await w.admit(w.scheduler), hold, true)).presents.by, "program");
    },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "a sign-in its provider no longer honors is invalid: it serves nothing until its owner signs in again": async (
    state,
  ) => {
    const w = await world(state);
    const { account } = await passed(w, w.fay);
    await turnOn(w, w.fay, account);
    const { hold } = value(await w.choose(w.fay, w.asked("fay")));
    value(w.trouble(hold, { what: "credential_refused" }));
    refusedWith(await w.choose(w.fay, w.asked("fay")), "not_connected");
    assert.equal((await w.look(w.fay, aiAttention, {}))[0]?.about, "reconnect");
    await passed(w, w.fay, { account: account.account });
    value(await w.choose(w.fay, w.asked("fay")));
  },

  "a team's subscription is signed in to for the team, and any member's work it pays for opens it": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    await turnOn(w, w.fay, (await seated(w, w.fay, seat(TEAM))).account);
    assert.deepEqual(
      w.sealed().map(({ member }) => member),
      [null],
    );
    await w.account(ann, OWN, { on: false });
    assert.equal((await presents(w, ann, "ann")).by, "program");
    const strange = "connection-of-nobody" as ConnectionName;
    refusedWith(
      await w.act(w.fay, finishSignIn, { connection: strange, receipt: "receipt-1" as Receipt }),
      "sign_in_absent",
    );
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "of two finishing one sign-in at once, one connects the account and the other is told that it waits": async (
    state,
  ) => {
    const w = await world(state);
    await begun(w, w.fay, pass(), "keyholder");
    const receipt = w.receiptFor(connection(w));
    w.holder.does.meanwhile = async () => {
      w.holder.does.meanwhile = async () => {};
      refusedWith(await w.act(w.fay, finishSignIn, receipt), "sign_in_waiting");
    };
    value(await w.act(w.fay, finishSignIn, receipt));
    assert.equal((await w.look(w.fay, myAi, { project: null })).accounts.length, 1);
  },

  "an account removed while its sign-in is being finished stays removed, and what the sign-in brought is undone":
    async (state) => {
      const w = await world(state);
      const { account } = (await passed(w, w.fay)).account;
      await begun(w, w.fay, { account }, "keyholder");
      const receipt = w.receiptFor(connection(w));
      w.holder.does.meanwhile = async () => {
        // The keyholder does not answer, so that what is confirmed after stands.
        w.holder.does.undoes = { ok: false, code: "keyholder-unreachable", status: null };
        await w.done(w.fay, removeAccount, { account });
      };
      refusedWith(await w.act(w.fay, finishSignIn, receipt), "account_absent");
      w.holder.does.undoes = null;
      assert.deepEqual((await w.look(w.fay, myAi, { project: null })).accounts, []);
      await w.fire(HOUR);
      await w.fire(HOUR);
      assert.equal(w.holder.connections.size, 0);
    },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a sign-in that lapsed and was cleared away while it was being finished connects nothing": async (state) => {
    const w = await world(state);
    await begun(w, w.fay, pass(), "keyholder");
    const receipt = w.receiptFor(connection(w));
    w.holder.does.meanwhile = async () => {
      w.pass(30 * MINUTE);
      await w.fire();
    };
    refusedWith(await w.act(w.fay, finishSignIn, receipt), "sign_in_absent");
    assert.deepEqual((await w.look(w.fay, myAi, { project: null })).accounts, []);
  },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "a new token in use for an account is recorded though its sign-in went, or its caller owns no more, before the answer came":
    async (state) => {
      const w = await world(state);
      const [ann, bob] = [await w.member("ann"), await w.member("bob")];
      const project = await w.project(ann, "The Harbor");
      await w.join(project, ann, "bob", bob);
      const owner = { kind: "project", project } as const;
      const { account } = (await passed(w, ann, pass(owner))).account;
      const of = async () => (await w.look(ann, ownersAi, { of: owner })).accounts[0] as AiAccount;
      const ends = at(w.now() + DAY);
      w.holder.does.endsAt = ends;

      await begun(w, ann, { account }, "keyholder");
      const receipt = w.receiptFor(connection(w));
      w.pass(MINUTE);
      const second = async () => {
        w.holder.does.afterwards = async () => {};
        await begun(w, ann, { account }, "keyholder_token");
      };
      w.holder.does.afterwards = second;
      const done: Signed = await w.done(ann, finishSignIn, receipt);
      assert.deepEqual([done.account.endsAt, done.account.connected, done.before], [ends, at(w.now()), "lapses"]);
      // The one begun meanwhile is finished as any other.
      w.holder.does.endsAt = null;
      const again: Signed = await w.done(ann, finishSignIn, w.receiptFor(connection(w)));
      assert.deepEqual([again.account.way, again.account.endsAt], ["keyholder_token", null]);

      w.holder.does.endsAt = ends;
      await w.done(ann, agreeOwner, { project, member: actor("bob"), reason: "They pay half" as Remark });
      await begun(w, bob, { account }, "keyholder");
      const bobs = w.receiptFor(connection(w));
      w.holder.does.afterwards = async () => {
        w.holder.does.afterwards = async () => {};
        await w.done(bob, leaveAsOwner, { project });
      };
      refusedWith(await w.act(bob, finishSignIn, bobs), "account_absent");
      assert.deepEqual([(await of()).way, (await of()).endsAt], ["keyholder", ends]);
    },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "a new token in use whose finishing was cut short and never asked again is found within a day": async (state) => {
    const w = await world(state);
    const { account } = (await passed(w, w.fay)).account;
    await begun(w, w.fay, { account }, "keyholder_token");
    const ends = at(w.now() + 9 * DAY);
    w.holder.does.endsAt = ends;
    w.pass(5 * MINUTE);
    assert.equal((await w.holder.client.confirm(w.receiptFor(connection(w)))).ok, true);
    await w.fire(HOUR);
    await w.fire(DAY);
    await w.later(0);
    const [held] = (await w.look(w.fay, myAi, { project: null })).accounts;
    assert.deepEqual([held?.way, held?.endsAt, held?.connectedBy], ["keyholder_token", ends, "fay"]);
  },

  "an account connected otherwise while its sign-in is being finished stays so": async (state) => {
    const w = await world(state, { list: withPlan(PASS, { ways: ["keyholder", "keyholder_token", "reference"] }) });
    const { account } = (await passed(w, w.fay)).account;
    await begun(w, w.fay, { account }, "keyholder");
    const receipt = w.receiptFor(connection(w));
    w.holder.does.afterwards = async () => {
      const given = { way: "reference", reference: { store: "vault", name: "key" } } as const;
      await w.done(w.fay, reconnectAccount, { account, given, limitsTold: LIMITS } as never);
    };
    refusedWith(await w.act(w.fay, finishSignIn, receipt), "sign_in_absent");
    const [held] = (await w.look(w.fay, myAi, { project: null })).accounts;
    assert.deepEqual([held?.way, held?.connection, w.holder.connections.size], ["reference", "held", 0]);
  },

  // canon:szpcqh — A member is never deleted
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a member deactivated while their sign-in is being finished has nothing connected, and nothing of it stays": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    await begun(w, ann, pass(), "keyholder");
    const receipt = w.receiptFor(connection(w));
    w.holder.does.afterwards = async () => {
      w.pass(MINUTE);
      await w.leave("ann");
    };
    refusedWith(await w.act(ann, finishSignIn, receipt), "not_a_session");
    await w.fire(HOUR);
    await w.fire(HOUR);
    assert.equal(w.holder.connections.size, 0);
  },

  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  "a plan retired while a sign-in is being finished takes no new account by it": async (state) => {
    const w = await world(state);
    await begun(w, w.fay, pass(), "keyholder");
    const receipt = w.receiptFor(connection(w));
    const retired = { standing: "retired", from: from<never>("2026-12-22T00:00:00Z"), because: "other" } as const;
    w.published.list = await w.key.sign({ ...withPlan(PASS, { standing: retired }), number: 2 });
    w.holder.does.afterwards = async () => {
      await w.fire();
    };
    refusedWith(await w.act(w.fay, finishSignIn, receipt), "plan_not_offered");
    assert.deepEqual((await w.look(w.fay, myAi, { project: null })).accounts, []);
  },

  // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
  "a sign-in that ended with the keyholder while nobody worked is found within a day, for a member's account and the team's":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      await turnOn(w, ann, (await passed(w, ann)).account);
      await turnOn(w, w.fay, (await passed(w, w.fay, pass(TEAM))).account);
      const about = async (who: string) => (await w.look(who, aiAttention, {})).map((one) => one.about);
      // One that does not answer says nothing of any account.
      w.holder.does.stands = { ok: false, code: "keyholder-unreachable", status: null };
      w.pass(DAY);
      await w.fire();
      let session = await w.signedIn("ann");
      await w.later(0);
      assert.deepEqual([await about(session), await about(w.fay)], [[], []]);
      w.holder.does.stands = { ok: true, state: "ended", provider: HELD, why: "sign-in-ended" };
      w.pass(DAY);
      await w.fire();
      session = await w.signedIn("ann");
      await w.later(0);
      assert.deepEqual([await about(session), await about(w.fay)], [["reconnect"], ["reconnect"]]);
      refusedWith(await w.choose(session, w.asked("ann")), "not_connected");
    },

  "a team's account alone with the keyholder is asked after too": async (state) => {
    const w = await world(state);
    await passed(w, w.fay, pass(TEAM));
    w.holder.does.stands = { ok: true, state: "absent" };
    await w.fire(DAY);
    await w.later(0);
    assert.deepEqual(
      (await w.look(w.fay, aiAttention, {})).map((one) => one.about),
      ["reconnect"],
    );
  },

  "a token entered that ends on a day says when, and serves nothing from then until another is entered": async (
    state,
  ) => {
    const w = await world(state);
    const ends = at(w.now() + HOUR);
    w.holder.does.endsAt = ends;
    const { account } = await passed(w, w.fay, pass(), "keyholder_token");
    assert.deepEqual([account.endsAt, account.connection], [ends, "held"]);
    await turnOn(w, w.fay, account);
    w.pass(HOUR);
    refusedWith(await w.choose(w.fay, w.asked("fay")), "not_connected");
    assert.deepEqual(await w.look(w.fay, aiAttention, {}), [
      { about: "reconnect", account: account.account, since: ends },
    ]);
    w.holder.does.endsAt = null;
    const again = await passed(w, w.fay, { account: account.account }, "keyholder_token");
    assert.deepEqual([again.account.endsAt, again.account.connection], [null, "held"]);
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a sign-in in a program is ended by the upkeep where the session that removed its account ended meanwhile": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const { account } = (await seated(w, ann)).account;
    // A key still due has the store asked first, and the session ends while it is.
    const given = { way: "key" } as const;
    await w.done(ann, reconnectAccount, { account, given, limitsTold: LIMITS });
    w.gateway.meanwhile = async () => {
      await w.done(ann, signOut, {});
    };
    assert.equal((await w.done(ann, removeAccount, { account })).gone, false);
    w.gateway.meanwhile = async () => {};
    assert.deepEqual([w.programs.signIns.size, w.sealed().length], [1, 1]);
    await w.fire(HOUR);
    assert.deepEqual([w.programs.signIns.size, w.sealed()], [0, []]);
  },
});
