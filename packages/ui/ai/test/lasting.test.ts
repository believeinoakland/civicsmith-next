// Where the team's own key to its Cloudflare account is asked for, made and set, drawn from given readings.
import assert from "node:assert/strict";
import test from "node:test";
import type { LastingGiveCode } from "@civicsmith/fleet-keyholder";
import type { KeyStoreStanding } from "@civicsmith/slice-ai-accounts";
import { actsIn, keysIn, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { back } from "../src/back.ts";
import { connect } from "../src/connect.ts";
import type { KeyStore, LastingBegun } from "../src/lasting.ts";
import { OPS } from "../src/ops.ts";
import { NOTHING_STATED } from "../src/own.ts";
import { providers } from "../src/providers.ts";
import { testing } from "../src/testing.ts";
import { AT, account, catalog, plan, teamsAi } from "./given.ts";

const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });
const WAITING: Reading<never> = { is: "waiting" };

type Given = {
  readonly readings?: Readonly<Record<string, Reading<never>>>;
  readonly memory?: object;
  readonly administrator?: boolean;
  readonly subject?: string | null;
  readonly within?: string | null;
  readonly secret?: string | null;
};
function drawn<R, M>(screen: Screen<R, M>, given: Given = {}) {
  const { readings = {}, memory, administrator = true, subject = null, within = null, secret = null } = given;
  const view = screen.draw({
    address: { subject, within, secret },
    beside: null,
    me: {
      ...{ member: "ana", active: true, administrator, founder: false },
      ...{ capabilities: ["contribute"], expertise: [], cover: null },
    },
    readings: new Proxy(readings, { get: (all, name: string) => all[name] ?? WAITING }),
    memory: { ...screen.memory, ...memory },
    remember: () => {},
    offers: () => true,
    go: () => {},
    liking: { theme: "device", pace: "promptly", sounds: false, language: "en" },
    now: () => Date.parse(AT),
  } as unknown as ScreenView<R, M>);
  const keys = keysIn(view) as readonly string[];
  return { acts: actsIn(view), view: JSON.stringify(view), keys, says: (key: string) => keys.includes(key) };
}

const NAME = "Civicsmith AI keys, harbor-ai";
const HELD: KeyStoreStanding = {
  ...{ state: "held", name: NAME, endsAt: null, gateways: "every" },
  since: AT as Extract<KeyStoreStanding, { readonly state: "held" }>["since"],
};
const ENDED: KeyStoreStanding = { state: "ended", name: NAME, why: "refused" };
/** The team has none that works; and an AI's key may be given, or that isn't known not to be so. */
const LACKING: readonly KeyStoreStanding[] = [{ state: "none" }, ENDED];
const GOES_ON: readonly KeyStoreStanding[] = [HELD, { state: "not_told" }];
const store = (standing: KeyStoreStanding): Reading<never> =>
  yes({ standing, decide: ["mai", "bo"] as unknown as KeyStore["decide"] } satisfies KeyStore);
const PAGE = "https://dash.cloudflare.com/?to=/:account/api-tokens&permissionGroupKeys=%5B%5D&name=one";
const BEGUN: LastingBegun = {
  pages: { every: PAGE, one: `${PAGE}-smaller` },
  gateway: "harbor-ai",
  name: NAME,
  give: {
    form: { action: "https://keys.example/give-lasting", ticket: "one", ticketField: "ticket", givenField: "given" },
    lapses: AT as LastingBegun["give"]["lapses"],
  },
};
const { beginKeyStore, removeKeyStore, connectAccount, beginSignIn, saveOwnAi } = OPS;

const connecting = (standing: KeyStoreStanding, ways: readonly string[], more: Given = {}) =>
  drawn(connect, {
    subject: "north-api",
    within: "team",
    ...more,
    readings: {
      catalog: yes(catalog({ plans: [plan({ ways }), ...catalog().plans.slice(1)] })),
      owned: yes({ accounts: [], order: [], federated: [], decide: ["ana"] }),
      keyStore: store(standing),
      ...more.readings,
    },
  });
const PROJECTS_OWN = {
  administrator: false,
  within: "PROJ-1",
  readings: {
    owned: yes({ accounts: [], order: [], federated: [], decide: ["ana"] }),
    standing: yes({ project: "PROJ-1", name: "Pothole repairs" }),
  },
};

// canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
test("the team's own key comes first where an AI's key is to be given, here or at Cloudflare, and nowhere else", () => {
  for (const way of ["key", "key_at_gateway"]) {
    for (const standing of LACKING) {
      const { acts, says } = connecting(standing, [way]);
      assert.deepEqual(acts, [beginKeyStore.name], `${way} ${standing.state}`);
      assert.ok(says("screen.ai.lasting-first"));
      assert.equal(says("keyholder.lasting-key-end.refused"), standing.state === "ended");
    }
    for (const standing of GOES_ON) {
      const { acts, says } = connecting(standing, [way]);
      assert.deepEqual(acts, [connectAccount.name], `${way} ${standing.state}`);
      assert.ok(!says("screen.ai.lasting-first"));
    }
  }
  const signing = connecting({ state: "none" }, ["keyholder"]);
  assert.deepEqual(signing.acts, [beginSignIn.name]);
  assert.ok(!signing.says("screen.ai.lasting-first"));
  // Of several ways none is chosen beforehand, and nothing is asked for until one is.
  assert.deepEqual(connecting({ state: "none" }, ["key", "reference"]).acts, []);
});

// canon:y830vm — An administrator's powers beyond membership, and nothing else
test("whoever is no administrator is told who can set it up, and offered no act", () => {
  const { acts, says, view } = connecting({ state: "none" }, ["key"], PROJECTS_OWN);
  assert.deepEqual(acts, []);
  assert.ok(says("screen.connect-ai.lasting-ask") && says("screen.connect-ai.lasting-else"));
  assert.ok(view.includes('"mai"') && view.includes('"bo"'));
  assert.ok(!says("screen.ai.lasting-first"));
});

test("a copy without what the key is for says that, to an administrator too", () => {
  for (const state of ["no_gateway", "not_installed"] as const)
    for (const more of [{}, PROJECTS_OWN]) {
      const { acts, says } = connecting({ state }, ["key"], more);
      assert.deepEqual(acts, []);
      assert.ok(says(`ai-accounts.key-store-standing.state.${state}`));
    }
});

// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
test("how far the key reaches is said before it is begun, and that a smaller one will do once it is", () => {
  const before = connecting({ state: "none" }, ["key"]);
  for (const key of [
    "screen.ai.lasting-can-store",
    "screen.ai.lasting-can-gateways",
    "screen.ai.lasting-risk",
    "screen.ai.lasting-who",
    "keyholder.replaceable-by-hosting-account",
  ])
    assert.ok(before.says(key), key);
  assert.ok(!before.says("screen.ai.lasting-rights") && !before.view.includes("dash.cloudflare.com"));

  const { acts, says, view } = connecting({ state: "none" }, ["key"], { memory: { lasting: BEGUN } });
  assert.deepEqual(acts, []);
  for (const key of [
    "screen.ai.lasting-can-gateways",
    "screen.ai.lasting-open",
    "screen.ai.lasting-name",
    "screen.ai.lasting-rights",
    "screen.ai.lasting-create",
    "screen.ai.lasting-copy",
    "screen.ai.lasting-smaller",
    "screen.ai.lasting-one-store",
    "screen.ai.lasting-one-policy",
    "screen.ai.lasting-one-right",
    "screen.ai.lasting-key",
    "screen.ai.key-goes",
    "screen.connect-ai.lasting-leaves",
  ])
    assert.ok(says(key), key);
  for (const shown of [BEGUN.pages.every, BEGUN.pages.one, "harbor-ai", NAME, BEGUN.give.form.action])
    assert.ok(view.includes(shown), shown);
});

// ---- the way back ----

const cameBack = (secret: string, standing: KeyStoreStanding) =>
  drawn(back, { secret, readings: { keyStore: store(standing) } });

// canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
test("the key is said to be kept only where the keyholder says so, whatever the address does", () => {
  const given = "lasting=true&given=true";
  const kept = cameBack(given, HELD);
  assert.deepEqual(kept.acts, []);
  assert.ok(kept.says("screen.ai-connected.lasting-done") && kept.says("screen.ai-connected.lasting-go-on"));
  assert.ok(!kept.says("ai-accounts.key-store-standing.gateways.one"));
  assert.ok(cameBack(given, { ...HELD, gateways: "one" }).says("ai-accounts.key-store-standing.gateways.one"));
  for (const standing of LACKING) {
    const { says } = cameBack(given, standing);
    assert.ok(!says("screen.ai-connected.lasting-done") && says("screen.ai-connected.lasting-not"));
  }
  const asked = drawn(back, { secret: given });
  assert.ok(!asked.says("screen.ai-connected.lasting-done") && !asked.says("screen.ai-connected.lasting-not"));
});

// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
test("a key that wasn't kept says why, that the one before serves, and where to begin again", () => {
  const codes = {
    "ticket-unknown": true,
    "ticket-lapsed": true,
    "token-malformed": true,
    "key-not-accepted": true,
    "no-right-to-store": true,
    "no-right-to-gateway": true,
    "store-unavailable": true,
    "store-refused": true,
  } as const satisfies Record<LastingGiveCode, true>;
  for (const code of Object.keys(codes)) {
    const { says, acts } = cameBack(`lasting=true&refused=${code}`, HELD);
    assert.deepEqual(acts, [], code);
    assert.ok(says("screen.ai-connected.nothing-done") && says(`keyholder.lasting-give-code.${code}`), code);
    assert.ok(says("screen.ai-connected.lasting-before") && says("screen.ai-providers.title"), code);
    assert.ok(!says("screen.ai-connected.lasting-done"), code);
  }
  const none = cameBack("lasting=true&refused=key-not-accepted", { state: "none" });
  assert.ok(!none.says("screen.ai-connected.lasting-before"));
  assert.ok(cameBack("lasting=true&refused=anything-at-all", HELD).says("screen.ai-connected.nothing-done"));
});

// ---- under AI providers ----

const team = (standing: KeyStoreStanding, more: Given = {}) =>
  drawn(providers, {
    ...more,
    readings: { ai: yes(teamsAi([account()])), catalog: yes(catalog()), keyStore: store(standing) },
  });

// canon:a77h97 — AI providers
test("an administrator sees how the key stands, replaces it and takes it away; a member sees none of it", () => {
  const sets = ({ acts }: { readonly acts: readonly string[] }) =>
    [beginKeyStore, removeKeyStore].map(({ name }) => name).filter((name) => acts.includes(name));
  const none = team({ state: "none" });
  assert.deepEqual(sets(none), [beginKeyStore.name]);
  assert.ok(none.says("screen.ai.lasting-part") && none.says("ai-accounts.key-store-standing.state.none"));

  const held = team(HELD);
  assert.deepEqual(sets(held), [beginKeyStore.name, removeKeyStore.name]);
  assert.ok(held.says("screen.ai.lasting-since") && !held.says("screen.ai.lasting-ends"));
  // What taking it away leaves, and that it is deleted at Cloudflare too, stand with the act.
  assert.ok(held.says("screen.ai.lasting-remove-says") && held.says("screen.ai.lasting-remove-there"));
  assert.ok(held.view.includes(NAME));
  assert.ok(team({ ...HELD, endsAt: HELD.since }).says("screen.ai.lasting-ends"));

  const ended = team(ENDED);
  assert.deepEqual(sets(ended), [beginKeyStore.name, removeKeyStore.name]);
  assert.ok(ended.says("keyholder.lasting-key-end.refused") && ended.says("screen.ai.lasting-ended-means"));

  for (const state of ["no_gateway", "not_installed", "not_told"] as const) {
    const lacking = team({ state });
    assert.deepEqual(sets(lacking), []);
    assert.ok(lacking.says(`ai-accounts.key-store-standing.state.${state}`));
  }
  const begun = team(HELD, { memory: { lasting: BEGUN } });
  assert.deepEqual(sets(begun), [removeKeyStore.name]);
  assert.ok(begun.says("screen.ai.lasting-key"));

  const member = team(HELD, { administrator: false });
  assert.deepEqual(sets(member), []);
  assert.ok(!member.says("screen.ai.lasting-part"));
});

// ---- an AI that isn't listed ----

const adding = (standing: KeyStoreStanding, stated: object) =>
  drawn(testing, {
    memory: { stated: { ...NOTHING_STATED, ...stated } },
    readings: { catalog: yes(catalog()), tests: yes({ given: [], each: [] }), keyStore: store(standing) },
  });

// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
test("an AI that takes a key asks for the team's own before it is saved, and may be saved without", () => {
  const asks = adding({ state: "none" }, { takesKey: "yes" });
  assert.deepEqual(asks.acts, [beginKeyStore.name]);
  assert.ok(asks.says("screen.test-ai.lasting-needed") && asks.says("screen.test-ai.lasting-go-on"));
  const without = adding({ state: "none" }, { takesKey: "yes", goesOn: true });
  assert.deepEqual(without.acts, [saveOwnAi.name]);
  assert.ok(without.says("screen.test-ai.lasting-without") && !without.says("screen.ai.lasting-first"));
  for (const [standing, stated] of [
    [{ state: "none" }, {}],
    [{ state: "none" }, { takesKey: "no" }],
    [HELD, { takesKey: "yes" }],
  ] as const) {
    const { acts, says } = adding(standing, stated);
    assert.deepEqual(acts, [saveOwnAi.name]);
    assert.ok(!says("screen.test-ai.lasting-needed") && !says("screen.test-ai.lasting-without"));
  }
});
