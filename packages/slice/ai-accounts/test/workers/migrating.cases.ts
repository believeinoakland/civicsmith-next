// The tables as the release before kept them, brought to what this one keeps: a token once sealed here is let go, and
// what stood on none stands as it did.
import assert from "node:assert/strict";
import { declareSecretPurpose, keepSecret } from "@civicsmith/kernel-credentials";
import { bindPackage, declareTable, openStore, parseStoreName, run, sql, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { AI_ACCOUNTS_PACKAGE, type AiUse, openingStatement } from "../../contract.ts";
import { KEYS, PASS, SEAT } from "./lists.ts";
import { actor, at, DAY, HOUR, PLANTED, value, world } from "./support.ts";

const CONNECTED = "2026-12-01T09:00:00.000Z";
const EARLIER = {
  ...AI_ACCOUNTS_PACKAGE,
  tables: AI_ACCOUNTS_PACKAGE.tables.map((table) =>
    value(declareTable({ ...table, migrations: table.migrations.slice(0, 1) })),
  ),
};
const table = (name: string) => {
  const found = EARLIER.tables.find((one) => String(one.name) === name);
  assert.ok(found !== undefined);
  return found;
};

export const Cases = casesObject({
  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "accounts, lists and open sign-ins of the release before are read by this one, a sign-in's token having its account connected again":
    async (state) => {
      const clock = { now: () => Date.UTC(2026, 11, 1, 9) };
      const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
      const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), clock, randomness));
      const before = value(bindPackage(store, EARLIER));
      const producedBy = { component: AI_ACCOUNTS_PACKAGE.name, version: "0.1.0" };
      const accounts = [
        ["AIACCT-key", KEYS, "key", "key-1", null, null],
        ["AIACCT-due", KEYS, "key_at_gateway", null, "key-2", null],
        ["AIACCT-token", SEAT, "sign_in", null, null, "SEALED-1"],
        ["AIACCT-gave-key", PASS, "sign_in", "key-3", null, null],
      ] as const;
      value(
        transact(before, { producedBy, actor: actor("fay") }, (tx) => {
          for (const [account, plan, way, place, due, secret] of accounts) {
            value(
              run(
                tx,
                sql`INSERT INTO ${table("account")} (account, owner, name, plan, way, place, key_due, secret, secret_ends, connection, generation, connected_by, connected_at, is_on, uses, exploring, limits)
                  VALUES (${account}, ${"member:fay"}, ${account}, ${plan}, ${way}, ${place}, ${due}, ${secret}, ${secret === null ? null : CONNECTED}, ${due === null ? "held" : "awaited"}, 1, ${"fay"}, ${CONNECTED}, 0, ${"{}"}, ${"no"}, ${"[]"})`,
              ),
            );
            value(
              run(
                tx,
                sql`INSERT INTO ${table("listed")} (owner, account, place, added_at) VALUES (${"member:fay"}, ${account}, 1, ${CONNECTED})`,
              ),
            );
          }
          value(
            run(
              tx,
              sql`INSERT INTO ${table("opening")} (account, generation, hold, call, whom, statement, sent_at, reply, objected) VALUES (${"AIACCT-key"}, 1, ${"hold-1"}, ${"call-1"}, ${"one_member"}, ${"What was told before."}, ${CONNECTED}, ${"I object."}, 1)`,
            ),
          );
          value(run(tx, sql`INSERT INTO ${table("order_rule")} (owner, carries_on) VALUES (${"member:fay"}, 1)`));
          value(
            run(
              tx,
              sql`INSERT INTO ${table("sign_in")} (sign_in, member, made_for, plan, told, lapses, secret) VALUES (${"signin-1"}, ${"fay"}, ${"{}"}, ${SEAT}, ${"[]"}, ${"2027-01-01T00:00:00Z"}, ${"SEALED-2"})`,
            ),
          );
          return { ok: true, value: true } as const;
        }),
      );

      const w = await world(state);
      const { accounts: held, order } = await w.mine(w.fay);
      assert.deepEqual(held.map((one) => [one.account, one.way, one.connection, one.place, one.keyDue]).sort(), [
        ["AIACCT-due", "key_at_gateway", "awaited", null, "key-2"],
        ["AIACCT-gave-key", "key", "held", "key-3", null],
        ["AIACCT-key", "key", "held", "key-1", null],
        ["AIACCT-token", "keyholder", "refused", null, null],
      ]);
      assert.equal(order.accounts.length, 4);
      // A use there was none of when an account was set is one nobody switched on.
      assert.deepEqual([...new Set(held.map(({ uses }) => uses.reply))], [false]);
      // Looking through limited documents is on where nothing was said of it, and off on a member's own subscription.
      const looking = held.flatMap(({ plan, uses }) => (uses.limited_look ? [plan] : []));
      assert.deepEqual(looking, [KEYS, KEYS]);

      // canon:pc2n6f — The first call made with an AI token states how the token was entered and how it will be used
      const account = held.find((one) => one.account === "AIACCT-key")?.account;
      assert.ok(account !== undefined);
      const opening = async (use: AiUse) =>
        value(await w.presents(w.fay, account, "fay", null, use)).opening?.statement ?? null;
      assert.deepEqual([await opening("ask"), await opening("limited_look")], [null, openingStatement("one_member")]);
      const told = { toldOfLooks: true, for: "one_member", reply: "I object to that.", objected: true } as const;
      const call = { account, connecting: 1, hold: "hold-2", call: "call-2", at: at(w.now()) };
      w.note((tx) => w.held.noteOpening(tx, { ...told, ...call }));
      assert.equal(await opening("limited_look"), null);
      const objections = (await w.held.waitingOf(await w.admit(w.fay))).waits.flatMap((one) =>
        one.about === "objection" ? [[one.toldOfLooks, one.opening.reply]] : [],
      );
      assert.deepEqual(objections, [
        [false, "I object."],
        [true, "I object to that."],
      ]);
      assert.ok(!w.everything().includes("signin-1") && !w.everything().includes("SEALED"));
    },

  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "a provider's token sealed by the release before is destroyed by the first upkeep": async (state) => {
    const purpose = value(declareSecretPurpose(AI_ACCOUNTS_PACKAGE.name, "ai_sign_in", ["interface", "scheduler"]));
    const first = await world(state, { purposes: [purpose] });
    const kept = { purpose, member: null, subject: SEAT, secret: `${PLANTED}-token` };
    value(await keepSecret(first.secrets, await first.admit(first.fay), kept));
    const w = await world(state, { session: first.fay });
    assert.equal(w.sealed().length, 1);
    await w.account(w.fay, { kind: "own" });
    await w.fire(HOUR);
    await w.fire(DAY);
    assert.deepEqual(w.sealed(), []);
  },
});
