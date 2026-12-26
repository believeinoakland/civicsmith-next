// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import * as authority from "@civicsmith/kernel-authority";
import * as instance from "@civicsmith/kernel-instance";
import * as accounts from "@civicsmith/slice-ai-accounts";
import * as aiCatalog from "@civicsmith/slice-ai-catalog";
import * as use from "@civicsmith/slice-ai-use";
import * as questionReading from "@civicsmith/slice-question-reading";
import * as webSearch from "@civicsmith/slice-web-search";
import { actsIn, keysIn, misnamed, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import { providers } from "../src/providers.ts";
import { AT, account, catalog, limit, plan, teamsAi } from "./given.ts";

const MEMBER = {
  member: "ana",
  active: true,
  administrator: false,
  founder: false,
  capabilities: ["contribute"],
  expertise: [],
  cover: null,
};
const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const WAITING: Reading<never> = { is: "waiting" };

type Given = {
  readonly readings?: Readonly<Record<string, Reading<never>>>;
  readonly memory?: object;
  readonly administrator?: boolean;
  readonly subject?: string | null;
  readonly within?: string | null;
};
/** A screen as it stands with what is given, by the words it says and the acts it offers. */
function drawn<R, M>(screen: Screen<R, M>, given: Given = {}) {
  const { readings = {}, memory, administrator = false, subject = null, within = null } = given;
  const view = screen.draw({
    address: { subject, within, secret: null },
    beside: null,
    me: { ...MEMBER, administrator },
    // What a test doesn't give is still being asked for.
    readings: new Proxy(readings, { get: (all, name: string) => all[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    remember: () => {},
    offers: () => true,
    go: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    now: () => Date.parse(AT),
  } as unknown as ScreenView<R, M>);
  const [keys, acts] = [keysIn(view) as readonly string[], actsIn(view)];
  return { acts, says: (key: string) => keys.includes(key) };
}

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const ops = { ...authority, ...instance, ...accounts, ...aiCatalog, ...use, ...questionReading, ...webSearch };
  assert.deepEqual(misnamed(OPS, ops as unknown as Parameters<typeof misnamed>[1]), []);
});

// ---- AI providers ----

const waits = (given: readonly object[] = []) => yes({ given, each: [] });
const team = (administrator: boolean, ai: object, more: object = {}) =>
  drawn(providers, { administrator, readings: { ai: yes(ai), catalog: yes(catalog()), waits: waits(), ...more } });
const lineOf = ({ account: id, owner, name, plan: of, ais, on }: ReturnType<typeof account>) => ({
  account: id,
  owner,
  name,
  plan: of,
  ais,
  on,
});

// canon:a77h97 — AI providers
test("an administrator orders, switches, sets and removes the team's accounts; a member reads them with no act", () => {
  const all = [account(), account({ account: "AIACCT-2", on: false })];
  const sets = team(true, teamsAi(all));
  for (const { name } of [
    OPS.orderAccounts,
    OPS.switchAccount,
    OPS.removeAccount,
    OPS.setAccountUses,
    OPS.setExploring,
  ])
    assert.ok(sets.acts.includes(name), name);
  assert.ok(sets.says("screen.ai.connect") && sets.says("screen.ai.test-unlisted"));
  // What work nobody is there for may rest on stands beside the switches of it.
  assert.ok(sets.says("screen.ai.unattended-unclear"));

  const reads = team(false, teamsAi(all.map(lineOf), { removed: null, federated: null }));
  assert.deepEqual(reads.acts, []);
  assert.ok(reads.says("screen.ai-providers.on") && reads.says("screen.ai.goes-to"));
  assert.ok(!reads.says("screen.ai.connect") && !reads.says("screen.ai.test-unlisted"));
  assert.ok(reads.says("screen.ai.results"));
});

// canon:a77h97 — AI providers
test("how an account stands is said with what to do about it", () => {
  const cases = [
    [{ on: false }, "screen.ai-providers.none-on", null],
    [{ connection: "awaited" }, "screen.ai.enter-key", null],
    [{ connection: "refused" }, "screen.ai.connection-refused", null],
    [{ health: { state: "no_credit", since: AT } }, "screen.ai.no-credit-do", null],
    [{ stopped: { since: AT, charged: null } }, "screen.ai.stopped", OPS.clearStop.name],
    [{ plan: "south-free", ais: ["south-1"] }, "screen.ai.trains", OPS.acceptWarning.name],
  ] as const;
  const usual = team(true, teamsAi([account()]));
  for (const [over, key, act] of cases) {
    const { says, acts } = team(true, teamsAi([account(over)]));
    assert.ok(says(key), key);
    if (act !== null) assert.ok(acts.includes(act) && !usual.acts.includes(act), act);
  }
});

// canon:a77h97 — AI providers
test("what waits has its own act or way, and what is of an account that isn't the team's leads elsewhere", () => {
  const waiting = (one: object) => {
    const { acts, says } = team(true, teamsAi([account()]), { waits: waits([one]) });
    return { says, acts: acts.slice(0, acts.indexOf(OPS.switchAccount.name)) };
  };
  const of = { account: "AIACCT-1" };
  const cases = [
    [
      { about: "exploring", ...of, question: "QUESTION-1", day: "2026-10-04", estimate: { known: false } },
      "answerExploring",
    ],
    [{ about: "alert", item: "one", ...of, limit: limit({ does: "alert" }), member: null }, "markAttentionSeen"],
    [{ about: "retests_off", since: AT }, "switchRetests"],
    [
      { about: "stopped", account: "AIACCT-9", whose: "another_owner", stop: { since: AT, charged: null } },
      "clearStop",
    ],
  ] as const;
  for (const [one, op] of cases) assert.ok(waiting(one).acts.includes(OPS[op].name), op);
  assert.ok(waiting({ about: "gateway_name", ai: "own-1" }).says("screen.ai.give-name"));
  assert.ok(
    waiting({ about: "no_credit", account: "AIACCT-9", since: AT }).says("screen.ai-providers.waits-elsewhere"),
  );
});

// canon:0aedg9 — You can disconnect at any time, here: your subscription, or your API key
test("a removed account says what became of its key, here and at its provider", () => {
  const { says } = drawn(providers, {
    administrator: true,
    memory: { removed: { name: "Spare", answer: { account: "AIACCT-3", gone: false, atProvider: "may_stay" } } },
    readings: { ai: yes(teamsAi([account()])), catalog: yes(catalog()), waits: waits() },
  });
  assert.ok(says("screen.ai.removed-soon") && !says("screen.ai.removed-gone"));
});

// canon:k2bt7h — A copy that cannot fetch the list keeps the last one, and says after two weeks that it is old
test("that the list is old, or that none is held, is said", () => {
  const listed = (list: object | null) =>
    team(true, teamsAi([account()]), { catalog: yes(catalog({ list, plans: list === null ? [] : [plan()] })) });
  const held = { number: 7, issued: AT, fetched: AT, old: true, newerUnread: false, unread: [] };
  assert.ok(listed(held).says("screen.ai.list-old") && !listed(held).says("screen.ai.list-none"));
  assert.ok(listed(null).says("screen.ai.list-none"));
});
