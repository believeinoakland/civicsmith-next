// What these screens say and offer, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import * as review from "@civicsmith/intake-review";
import * as authority from "@civicsmith/kernel-authority";
import * as instance from "@civicsmith/kernel-instance";
import * as accounts from "@civicsmith/slice-ai-accounts";
import * as aiCatalog from "@civicsmith/slice-ai-catalog";
import * as use from "@civicsmith/slice-ai-use";
import * as slice from "@civicsmith/slice-assistant";
import * as determinations from "@civicsmith/slice-determinations";
import * as holds from "@civicsmith/slice-litigation-holds";
import * as publicRead from "@civicsmith/slice-public-read";
import * as questionReading from "@civicsmith/slice-question-reading";
import * as stepsOf from "@civicsmith/slice-steps";
import * as webSearch from "@civicsmith/slice-web-search";
import * as entities from "@civicsmith/substrate-entities";
import * as binding from "@civicsmith/substrate-norm-binding";
import * as time from "@civicsmith/substrate-time";
import { actsIn, keysIn, misnamed, type Reading, type Screen, type ScreenView } from "@civicsmith/ui-shell";
import { back } from "../src/back.ts";
import { connect } from "../src/connect.ts";
import { interviewed, saidBefore, turnsOf } from "../src/conversation.ts";
import { limitsFor, NOT_BEGUN } from "../src/giving.ts";
import { OPS } from "../src/ops.ts";
import { isReached, panel } from "../src/panel.ts";
import { fieldsOf } from "../src/parts.ts";
import { forProject } from "../src/project.ts";
import { providers } from "../src/providers.ts";
import { results } from "../src/results.ts";
import { rankingWith } from "../src/serving.ts";
import { testing } from "../src/testing.ts";
import { yours } from "../src/yours.ts";
import {
  AT,
  account,
  ai,
  answered,
  asked,
  byPart,
  catalog,
  entry,
  limit,
  plan,
  quoted,
  run,
  servedAi,
  teamsAi,
} from "./given.ts";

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
  readonly secret?: string | null;
};
/** A screen as it stands with what is given, by the words it says and the acts it offers. */
function drawn<R, M>(screen: Screen<R, M>, given: Given = {}) {
  const { readings = {}, memory, administrator = false, subject = null, within = null, secret = null } = given;
  const view = screen.draw({
    address: { subject, within, secret },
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
  return { acts, view: JSON.stringify(view), says: (key: string) => keys.includes(key) };
}

// canon:rzqj80 — Every use of another package names an item of its contract
test("each op is asked for by its own name", () => {
  const ops = {
    ...authority,
    ...instance,
    ...accounts,
    ...aiCatalog,
    ...use,
    ...questionReading,
    ...webSearch,
    ...review,
    ...publicRead,
    ...holds,
    ...stepsOf,
    ...determinations,
    ...entities,
    ...binding,
    ...time,
    ...slice,
  };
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
  assert.ok(sets.says("screen.ai.connect") && sets.says("screen.test-ai.title"));
  // What work nobody is there for may rest on stands beside the switches of it.
  assert.ok(sets.says("screen.ai.unattended-unclear"));

  const reads = team(false, teamsAi(all.map(lineOf), { removed: null, federated: null }));
  assert.deepEqual(reads.acts, []);
  assert.ok(reads.says("screen.ai-providers.on") && reads.says("screen.ai.goes-to"));
  assert.ok(!reads.says("screen.ai.connect") && !reads.says("screen.test-ai.title"));
  assert.ok(reads.says("screen.ai-results.title"));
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
  // Only while nothing keeps an account that is on from its work are all of them said to answer.
  assert.ok(usual.says("screen.ai-providers.all-answer"));
  for (const over of [
    { connection: "awaited" },
    { connection: "refused" },
    { stopped: { since: AT, charged: null } },
    { plan: "south-free", ais: ["south-1"], warningAccepted: { version: "1", by: "ana", at: AT } },
  ]) {
    const { says } = team(true, teamsAi([account(over)]));
    assert.ok(says("screen.ai-providers.troubled") && !says("screen.ai-providers.all-answer"), JSON.stringify(over));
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
  // An AI that no account of the team's has is the reader's own matter, or a project's.
  const ending = (ai: string) => ({
    about: "ai_ending",
    item: "one",
    ai,
    standing: { standing: "lapsed", from: AT, because: null },
    on: null,
  });
  assert.ok(!waiting(ending("north-1")).says("screen.ai-providers.waits-elsewhere"));
  assert.ok(waiting(ending("south-1")).says("screen.ai-providers.waits-elsewhere"));
});

// canon:a77h97 — AI providers
test("two forms saved at the same moment both begin anew", () => {
  let memory = {};
  const remember = (some: object): void => {
    memory = { ...memory, ...some };
  };
  // Both acts were pressed on one drawing, so each is answered with the memory of then.
  const pressed = fieldsOf({ memory, remember });
  pressed.saved("one");
  pressed.saved("other");
  const now = fieldsOf({ memory, remember });
  for (const form of ["one", "other"]) assert.notEqual(now.mark(form), pressed.mark(form), form);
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

// ---- what binds it ----

const BINDS = [
  OPS.setLimits,
  OPS.requireCheck,
  OPS.writeCheck,
  OPS.answerCheck,
  OPS.removeCheck,
  OPS.allowAis,
  OPS.keepFromAi,
  OPS.setTeamSearch,
  OPS.beginSearchKey,
  OPS.switchRetests,
  OPS.shareCounts,
];
const teamCheck = {
  check: "own-check",
  words: "Nobody we are in dispute with owns it.",
  by: "bo",
  at: AT,
  answers: [],
};
const engine = (over: object) => ({
  engine: "one",
  name: "One",
  reached: "hosting_account",
  standing: "ready",
  terms: { trainsOnSearches: true, licenseForGood: false, keepsDays: null, asksNothingPersonal: false, said: [] },
  ...over,
});
const settings = {
  engines: [engine({}), engine({ engine: "two", name: "Two", reached: "service_key", standing: "key_needed" })],
  team: null,
  own: null,
  serves: "one",
};
const line = {
  day: "2026-10-04",
  account: "AIACCT-1",
  member: "bo",
  use: "ask",
  ai: "north-1",
  totals: { calls: 2, tokens: 0, callsWithoutTokens: 2, money: [], callsWithoutMoney: 2 },
};
const change = { by: "bo", at: AT, what: "limits_set", account: "AIACCT-1", set: null };
const more = (ai: object) => ({
  catalog: yes(catalog({ teamChecks: [teamCheck] })),
  search: yes(settings),
  zone: yes({ zone: "UTC" }),
  used: yes({ given: ai, each: [yes([line])] }),
  changes: yes({ changes: [change], next: null }),
});

// canon:a77h97 — AI providers
test("an administrator sets what binds the team's AI and sees its use and changes; a member reads the rest with no act", () => {
  const ai = teamsAi([account()]);
  const sets = team(true, ai, more(ai));
  for (const { name } of BINDS) assert.ok(sets.acts.includes(name), name);
  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  assert.ok(sets.says("screen.ai.no-money") && sets.says("ai-accounts.ai-change.what.limits_set"));

  // canon:jghyy1 — Use and cost are tracked per account, per member and per type of use, and the payer sees what it pays for
  const cost = { month: "2026-10", money: [{ amount: "0.4", currency: "USD" }], tokens: null, whole: true };
  const paid = team(true, ai, { ...more(ai), used: yes({ given: ai, each: [yes([]), yes(cost)] }) });
  assert.ok(paid.says("screen.ai.looks-one-sum") && paid.says("screen.ai.looks-untested"));
  assert.ok(!paid.says("screen.ai.looks-nothing") && !paid.says("screen.ai.looks-part"));

  const theirs = teamsAi([lineOf(account())], { removed: null, federated: null });
  const reads = team(false, theirs, { ...more(theirs), used: WAITING, changes: WAITING });
  assert.deepEqual(reads.acts, []);
  for (const key of ["screen.ai.check-not-required", "screen.ai.allowed-all", "screen.web-search.trains"])
    assert.ok(reads.says(key), key);
  assert.ok(!reads.says("screen.ai.limits-part") && !reads.says("screen.ai.changes-part"));
});

// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
test("that the team's material is kept away from AI is told to every member, and only while it is", () => {
  const keptAway = { on: true, by: "bo", at: AT, reason: "We are waiting for advice." };
  for (const administrator of [true, false]) {
    assert.ok(team(administrator, teamsAi([], { keptAway })).says("screen.ai.kept-team-ask"));
    assert.ok(!team(administrator, teamsAi([])).says("screen.ai.kept-team-ask"));
  }
});

// ---- AI for this project ----

const project = (decide: readonly string[], over: object = {}, readings: object = {}) => {
  const own = account({ account: "AIACCT-5", owner: { kind: "project", project: "PROJ-1" } });
  const owns = decide.includes(MEMBER.member);
  const ai = teamsAi([owns ? own : { ...lineOf(own), limits: [limit()] }], {
    decide,
    order: { owner: { kind: "project", project: "PROJ-1" }, accounts: ["AIACCT-5"] },
    canAdd: [lineOf(account())],
    removed: owns ? [] : null,
    ...over,
  });
  return drawn(forProject, {
    subject: "PROJ-1",
    readings: {
      ...more(ai),
      ai: yes(ai),
      standing: yes({ project: "PROJ-1", name: "Pothole repairs" }),
      team: yes(teamsAi([lineOf(account())])),
      ...readings,
    },
  });
};

// canon:s8y8kv — AI for this project
test("an owner sets a project's AI; another who joined it reads the same, with who decides, and may add a team's account", () => {
  const sets = project(["ana"]);
  for (const { name } of [
    OPS.allowAis,
    OPS.setLimits,
    OPS.requireCheck,
    OPS.keepFromAi,
    OPS.switchAccount,
    OPS.addTeamAccount,
  ])
    assert.ok(sets.acts.includes(name), name);
  // canon:r3nr7d — A team can write privacy checks of its own, and its administrators say which AIs meet them
  assert.ok(!sets.acts.includes(OPS.writeCheck.name) && !sets.acts.includes(OPS.answerCheck.name));

  const reads = project(["mai"]);
  assert.deepEqual(reads.acts, [OPS.addTeamAccount.name]);
  assert.ok(reads.says("screen.project-ai.decide") && reads.says("screen.ai.limit-stops"));
  // canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
  const none = project(["mai"], { canAdd: [] });
  assert.ok(none.says("screen.project-ai.add-none") && !none.acts.includes(OPS.addTeamAccount.name));
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  const lent = lineOf(account({ account: "AIACCT-9", owner: { kind: "member", member: "mai" } }));
  const back = project(["ana"], { canAdd: [lent] });
  assert.ok(back.says("screen.project-ai.add-lent") && !back.acts.includes(OPS.addTeamAccount.name));
});

// canon:x28xse — The team alone decides which privacy checks are required; Civicsmith only suggests them
test("a check the team requires can be made stricter for a project, and never left off there", () => {
  const required = (by: string) =>
    project(["ana"], { checks: [{ check: "no_training", required: true, by: [by], acceptsExceptions: true }] });
  assert.ok(required("team").says("screen.ai.check-tighten") && required("team").says("screen.ai.check-locked"));
  assert.ok(!required("team").says("screen.ai.check-leave-off"));
  assert.ok(required("project").says("screen.ai.check-leave-off"));
});

// ---- Connect an AI ----

const connecting = (over: object = {}, more: Given = {}) =>
  drawn(connect, {
    administrator: true,
    subject: "north-api",
    within: "team",
    ...more,
    readings: {
      catalog: yes(catalog({ plans: [plan(over), ...catalog().plans.slice(1)] })),
      owned: yes({ accounts: [], order: [], federated: [{ name: "north-org", provider: "north" }], decide: ["ana"] }),
      ...more.readings,
    },
  });
const ownedBy = (accounts: readonly ReturnType<typeof account>[]) =>
  yes({ accounts, order: accounts.map((one) => one.account), federated: [], decide: ["ana"] });

// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
test("words of a provider that leave a doubt of its plan are shown with the plan and before it is connected, and none otherwise", () => {
  const words = [{ text: "For personal use only.", page: "https://north.example/terms", read: "2026-12-20" }];
  const doubted = yes(catalog({ doubtful: [{ plan: "north-api", words }] }));
  for (const [with_, without] of [
    [connecting({}, { readings: { catalog: doubted } }), connecting()],
    [team(true, teamsAi([account()]), { catalog: doubted }), team(true, teamsAi([account()]))],
  ] as const) {
    assert.ok(with_.says("screen.ai-accounts.doubtful-words"));
    assert.ok(!without.says("screen.ai-accounts.doubtful-words"));
  }
});

// canon:6j100t — A team connects an AI by a pasted key, the provider's own sign-in, or the built-in Cloudflare AI, always guided
test("each way of connecting has its own act, after what is told of it, and none is chosen beforehand", () => {
  const cases = {
    key: "connectAccount",
    key_at_gateway: "connectAccount",
    federated: "connectAccount",
    reference: "connectAccount",
    built_in: "connectAccount",
    program: "beginSignIn",
    program_key: "beginSignIn",
    keyholder: "beginSignIn",
    keyholder_token: "beginSignIn",
  } as const satisfies Record<aiCatalog.ConnectWay, string>;
  for (const [name, op] of Object.entries(cases)) {
    const way = name as aiCatalog.ConnectWay;
    const { acts, says } = connecting({ ways: [way] });
    assert.deepEqual(acts, [OPS[op].name], way);
    // canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
    assert.deepEqual(limitsFor(way), aiCatalog.wayLimits(way), way);
    assert.equal(says("keyholder.replaceable-by-hosting-account"), limitsFor(way).length > 0, way);
  }
  const ways = { ways: ["key", "reference"] };
  assert.deepEqual(connecting(ways).acts, []);
  assert.deepEqual(connecting(ways, { memory: { way: "reference" } }).acts, [OPS.connectAccount.name]);
  assert.ok(connecting().says("screen.ai.terms") && connecting().says("screen.ai.goes-to"));
});

// canon:723ygz — To connect your own subscription, open the provider's sign-in page, sign in and approve
test("a sign-in is finished on the page only where nothing is to be given or sent back", () => {
  const form = { action: "https://keys.example/give", ticket: "one", ticketField: "ticket", givenField: "token" };
  const cases = [
    ["code_pasted", form, null, false],
    ["address_pasted", form, null, false],
    ["token_entered", form, null, false],
    ["returned", null, null, false],
    ["code_shown", null, "WXYZ", true],
    ["page_only", null, null, true],
  ] as const;
  for (const [ends, give, codeToType, isFinished] of cases) {
    const page = ends === "token_entered" ? null : "https://north.example/sign-in";
    const signIn = { signIn: "one", ends, page, codeToType, give, lapses: AT };
    const { acts } = connecting({}, { memory: { ...NOT_BEGUN, signIn } });
    assert.deepEqual(acts, isFinished ? [OPS.finishSignIn.name] : [], ends);
  }
});

// canon:7gsw18 — Connect an AI
test("an account goes from its key to its warning to being switched on, a step at a time", () => {
  const stands = (over: object) => {
    const one = account({ on: false, ...over });
    return connecting(
      {},
      { subject: one.account, readings: { owned: ownedBy([one, account({ account: "AIACCT-2" })]) } },
    );
  };
  const free = { plan: "south-free", ais: ["south-1"] };
  // One connected again is told in the open step who receives what is sent, as well as in the first, which is closed.
  const { says: again } = stands({ keyDue: "place-2" });
  assert.ok(again("screen.connect-ai.key-due") && again("screen.ai.goes-to"));
  assert.ok(stands({ connection: "awaited", keyDue: "place-2" }).acts.includes(OPS.confirmKeyEntered.name));
  assert.ok(!stands({ connection: "awaited", keyDue: "place-2" }).acts.includes(OPS.switchAccount.name));
  // canon:jvp2r2 — A free tier that lets the provider read and train on a team's content is allowed only after a plain warning is accepted
  assert.ok(stands(free).acts.includes(OPS.acceptWarning.name) && !stands(free).acts.includes(OPS.switchAccount.name));
  const { acts } = stands({ ...free, warningAccepted: { version: "2", by: "ana", at: AT } });
  // It may be switched on though nobody tested it.
  for (const { name } of [OPS.testConnection, OPS.switchAccount, OPS.orderAccounts])
    assert.ok(acts.includes(name), name);
  assert.ok(!acts.includes(OPS.acceptWarning.name));
});

// canon:7gsw18 — Connect an AI
test("a test of the connection says that the AI answered, or what went wrong", () => {
  const tested = (came: object) => {
    const one = account({ on: false });
    const readings = { owned: ownedBy([one]) };
    return connecting({}, { subject: one.account, readings, memory: { ...NOT_BEGUN, tested: came } }).says;
  };
  const worked = tested({ answered: true, answeredBy: "north-1-large", trouble: null });
  assert.ok(worked("screen.connect-ai.test-worked") && worked("screen.connect-ai.test-answered-by"));
  assert.ok(!worked("screen.connect-ai.test-failed"));
  const failed = tested({ answered: false, answeredBy: null, trouble: { what: "no_credit" } });
  assert.ok(failed("screen.connect-ai.test-failed") && failed(codeWord("ai-accounts", "no_credit")));
  assert.ok(!failed("screen.connect-ai.test-worked"));
});

// canon:6h78md — Any one owner of a project sets the project’s AI settings, and every owner sees each change
test("whoever may not set an owner's accounts is told who does, and connects none", () => {
  const theirs = connecting({}, { administrator: false });
  assert.deepEqual(theirs.acts, []);
  assert.ok(theirs.says("screen.connect-ai.decide"));
  const mine = { owned: yes({ accounts: [], order: [], federated: null, decide: null }) };
  const own = connecting({ ways: ["program"] }, { administrator: false, within: "mine", readings: mine });
  assert.deepEqual(own.acts, [OPS.beginSignIn.name]);
  assert.ok(own.says("screen.connect-ai.own-only"));
});

// ---- the way back ----

const waitsFor = account({ connection: "awaited", keyDue: "place-2" });
const cameBack = (secret: string | null, more: Given = {}) =>
  drawn(back, {
    secret,
    ...more,
    readings: { own: yes([]), team: yes([waitsFor]), projects: yes([]), ...more.readings },
  });

// canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
test("what came back is finished by whoever began it: a key by the account that waits for it, a sign-in by its receipt", () => {
  assert.deepEqual(cameBack("place=place-2&given=true").acts, [OPS.confirmKeyEntered.name]);
  const another = cameBack("place=place-9&given=true");
  assert.deepEqual(another.acts, []);
  assert.ok(another.says("screen.ai-connected.none-waits"));
  // While a project's accounts can't be read, nothing says that none waits.
  assert.ok(
    !cameBack("place=place-9&given=true", { readings: { projects: yes([WAITING]) } }).says(
      "screen.ai-connected.none-waits",
    ),
  );
  assert.deepEqual(cameBack("connection=c-1&receipt=r-1").acts, [OPS.finishSignIn.name]);
  assert.deepEqual(cameBack("connection=c-1&receipt=r-1", { administrator: true }).acts, [
    OPS.finishSignIn.name,
    OPS.finishSearchKey.name,
  ]);
  assert.deepEqual(cameBack("signIn=s-1&given=true").acts, [OPS.finishSignIn.name]);
  const ofOne = { administrator: true, readings: { tests: yes([ofTest({ test: "t-1" })]) } };
  assert.ok(cameBack("test=t-1&given=true", ofOne).says("screen.ai-connected.test-goes-on"));
  const stopping = { ...ofOne, readings: { tests: yes([ofTest({ test: "t-1", state: "stopping" })]) } };
  assert.ok(!cameBack("test=t-1&given=true", stopping).says("screen.ai-connected.test-goes-on"));
  // Anybody may have written the address.
  assert.ok(!cameBack("test=t-9&given=true", ofOne).says("screen.ai-connected.test-goes-on"));
  assert.ok(cameBack(null).says("screen.ai-connected.nothing-came"));
});

// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
test("what came to nothing says why, with the way to begin again, and finishes nothing", () => {
  const cases = [
    [
      "place=place-2&refused=store-refused",
      "keyholder.key-returned.refused.store-refused",
      "screen.connect-ai.begin-again",
    ],
    ["connection=c-1&refused=declined", "keyholder.declined", "screen.your-ai.title"],
    ["refused=ticket-unknown", "keyholder.ticket-unknown", "screen.your-ai.title"],
    ["refused=anything-at-all", "screen.ai-connected.nothing-done", "screen.your-ai.title"],
  ] as const;
  for (const [secret, why, way] of cases) {
    const { acts, says } = cameBack(secret);
    assert.deepEqual(acts, [], secret);
    assert.ok(says("screen.ai-connected.nothing-done") && says(why) && says(way), secret);
  }
});

// ---- Your AI ----

const ME = { kind: "member", member: "ana" };
const mineIs = account({ account: "AIACCT-7", name: "My key", owner: ME });
const { explore: _, ...none } = byPart<object>({ served: false, code: "no_account" });
const NOBODY = {
  serving: none,
  prefers: null,
  paying: [],
  ranking: null,
  budgets: [],
  order: { owner: ME, accounts: [] },
  accounts: [],
  removed: [],
  canAdd: [],
  checks: [],
  suggestions: false,
  told: [],
  keptAway: { on: false, by: null, at: null, reason: null },
};
const served = { served: true, account: lineOf(account()), ai: "north-1" };
const SERVED = {
  ...NOBODY,
  serving: { ...none, ask: served, draft: served, check: { served: false, code: "limit_reached" } },
  paying: [lineOf(mineIs), lineOf(account())],
  order: { owner: ME, accounts: ["AIACCT-7"] },
  accounts: [mineIs],
};
const joined = { project: "PROJ-1", name: "Pothole repairs", position: "joined", active: true };
const myAi = (over: object, more: Given = {}) =>
  drawn(yours, {
    ...more,
    readings: {
      mine: yes({ ...SERVED, ...over }),
      catalog: yes(catalog()),
      projects: yes({ given: [], each: [] }),
      team: yes(teamsAi([lineOf(account())], { removed: null, federated: null })),
      waits: waits(),
      search: yes(settings),
      zone: yes({ zone: "UTC" }),
      used: yes({ given: null, each: [yes([])] }),
      usedByMe: yes([line]),
      ...more.readings,
    },
  });

// canon:62q7rj — Your AI
test("a member sees what serves them, by part, or why nothing does, and sets what is theirs", () => {
  const { acts, says } = myAi({});
  for (const { name } of [
    OPS.rankAccounts,
    OPS.preferAi,
    OPS.switchAccount,
    OPS.setLimits,
    OPS.requireCheck,
    OPS.switchSuggestions,
    OPS.chooseSearch,
    OPS.agreeToRecipient,
  ])
    assert.ok(acts.includes(name), name);
  assert.ok(says("screen.your-ai.served-by") && says("ai-use.limit_reached"));
  assert.ok(says("screen.ai.no-money"));
  // The team's account on an administrator's own list is taken off it there, and switched or removed on the team's page.
  const listed = myAi(
    { accounts: [], order: { owner: ME, accounts: ["AIACCT-1"] } },
    { administrator: true, readings: { team: yes(teamsAi([account()])) } },
  );
  assert.ok(listed.says("screen.ai.take-off"));
  assert.ok(!listed.acts.includes(OPS.switchAccount.name) && !listed.acts.includes(OPS.removeAccount.name));
  // One told of the provider already is asked nothing more of it.
  const told = myAi({ told: [{ provider: "north", host: "north" }] });
  assert.ok(!told.acts.includes(OPS.agreeToRecipient.name));
});

// canon:78xxc3 — Where no account reaches a member, the assistant is absent, and settings say "not connected"
test("where no account reaches a member one line says so, and nothing of the assistant is offered", () => {
  const { acts, says } = myAi(NOBODY, { readings: { usedByMe: yes([]) } });
  assert.deepEqual(acts, []);
  assert.ok(says("screen.your-ai.not-connected") && !says("screen.your-ai.serves") && !says("screen.your-ai.use"));
  const inProject = yes({ given: [joined], each: [yes(teamsAi([account()]))] });
  const there = myAi(NOBODY, { readings: { projects: inProject } });
  assert.ok(there.says("screen.your-ai.projects-alone") && !there.says("screen.your-ai.not-connected"));
  // While a project's AI can't be read, it isn't known that none serves them.
  const unread = yes({ given: [joined], each: [WAITING] });
  assert.ok(!myAi(NOBODY, { readings: { projects: unread } }).says("screen.your-ai.not-connected"));
});

// canon:mpg6yx — A member can rank the AI accounts available to them
test("a member moves their own accounts alone, and a ranking keeps what it says of other work", () => {
  const others = [account(), account({ account: "AIACCT-2" })].map(lineOf);
  assert.ok(!myAi({ paying: others }).acts.includes(OPS.rankAccounts.name));

  const mine = lineOf(mineIs);
  const [team] = others;
  assert.ok(team !== undefined);
  const there = (id: string): boolean => id !== "AIACCT-gone";
  const before = ["AIACCT-gone", "AIACCT-5", "AIACCT-7", "AIACCT-1"];
  // AIACCT-5 is another project's: it stays first, and never comes after the team's.
  assert.deepEqual(rankingWith([team, mine], before, there), ["AIACCT-5", "AIACCT-1", "AIACCT-7"]);
  assert.deepEqual(rankingWith([team, mine], ["AIACCT-7", "AIACCT-5"], there), ["AIACCT-5", "AIACCT-1", "AIACCT-7"]);
  assert.deepEqual(rankingWith([mine, team], ["AIACCT-7", "AIACCT-5"], there), ["AIACCT-7", "AIACCT-5", "AIACCT-1"]);
});

// canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
test("an account paid by use can be lent to a project its owner has joined, after they are told who pays; a subscription can't", () => {
  const projects = yes({ given: [joined], each: [yes(teamsAi([]))] });
  const lends = (kind: string) =>
    myAi({}, { readings: { projects, catalog: yes(catalog({ plans: [plan({ kind })] })) } });
  assert.ok(lends("pay_per_use").acts.includes(OPS.lendAccount.name));
  assert.ok(lends("pay_per_use").says("screen.your-ai.lend-says"));
  assert.ok(!lends("subscription").acts.includes(OPS.lendAccount.name));
});

// canon:62q7rj — Your AI
test("what waits of a member's own account is met here, and an administrator is led elsewhere for the team's", () => {
  const waiting = (account: string) =>
    myAi({}, { administrator: true, readings: { waits: waits([{ about: "no_credit", account, since: AT }]) } });
  assert.ok(waiting("AIACCT-7").says("ai-use.ai-attention.about.no_credit"));
  assert.ok(!waiting("AIACCT-1").says("ai-use.ai-attention.about.no_credit"));
  assert.ok(
    waiting("AIACCT-1").says("screen.your-ai.waits-team") && !waiting("AIACCT-7").says("screen.your-ai.waits-team"),
  );
});

// ---- Test an AI that isn't listed ----

const OWN = {
  ai: "own-1",
  plan: "own-plan",
  name: "The library's AI",
  address: "https://ai.example.org/v1",
  takesKey: true,
  atGateway: { state: "told", gateway: "custom-one" },
  model: "one-7",
  adapter: "plain",
  host: "The library",
  recipient: { provider: "own-host", host: "own-host" },
  developer: "Labs",
  checks: ai().plans[0]?.checks,
  prices: {
    known: true,
    value: ["input", "output"].map((metered) => ({
      metered,
      units: 1000000,
      price: { amount: "1", currency: "USD" },
      aboveInput: null,
    })),
    by: "team",
    page: null,
    read: "2026-10-01",
    quote: null,
  },
  result: null,
};
const verdict = (over: object) => ({
  limits: [],
  below: [],
  because: null,
  figures: {},
  matters: {},
  tested: null,
  ...over,
});
const FOUND = byPart<object>(verdict({ verdict: "passes" }), {
  check: verdict({ verdict: "passes_with_limits", limits: ["long_text"] }),
  transcribe: verdict({ verdict: "not_suitable", below: ["picture_reading"] }),
});
const ofTest = (over: object = {}) => ({
  test: "AITEST-1",
  ai: "own-1",
  by: "ana",
  at: AT,
  ceiling: { amount: "3", currency: "USD" },
  named: null,
  state: "running",
  partsDone: ["ask"],
  spent: { calls: 9, tokens: 0, callsWithoutTokens: 9, money: [], callsWithoutMoney: 9 },
  because: null,
  disclosure: null,
  parts: null,
  unsealed: null,
  sent: null,
  ...over,
});
const tested = (own: object, tests: readonly object[] = [], more: Given & { readonly holds?: unknown } = {}) =>
  drawn(testing, {
    administrator: true,
    subject: "own-1",
    ...more,
    readings: {
      catalog: yes(catalog({ entries: [...catalog().entries, { ai: { ...OWN, ...own }, notOffered: byPart([]) }] })),
      tests: yes({ given: tests, each: more.holds === undefined ? [] : [yes({ holds: more.holds })] }),
      ...more.readings,
    },
  });

// canon:jg6v82 — Test an AI that isn't listed
test("only an administrator adds an AI or tests one", () => {
  assert.deepEqual(tested({}, [], { subject: null }).acts, [OPS.saveOwnAi.name]);
  // The forms it can be asked in are those this copy has, whatever the list holds; where it has none, none is added.
  const formless = { subject: null, readings: { catalog: yes(catalog({ ownForms: [] })) } };
  assert.ok(tested({}, [], formless).says("screen.test-ai.form-none"));
  assert.deepEqual(tested({}, [], { subject: null, readings: { catalog: yes(catalog({ list: null })) } }).acts, [
    OPS.saveOwnAi.name,
  ]);
  const theirs = tested({}, [], { administrator: false });
  assert.deepEqual(theirs.acts, []);
  assert.ok(theirs.says("screen.test-ai.administrators") && theirs.says("screen.ai-results.title"));
});

// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
test("the step in Cloudflare is told, and its name asked, only where Civicsmith can't tell the gateway, for each cause", () => {
  const byHand = (atGateway: object) => {
    const { says, acts } = tested({ atGateway });
    return says("screen.test-ai.gateway-base") && acts.filter((name) => name === OPS.saveOwnAi.name).length === 2;
  };
  const causes = {
    declined: true,
    not_installed: true,
    refused: true,
    changed_there: true,
    put_back: true,
  } as const satisfies Record<Extract<aiCatalog.AtGateway, { readonly because: unknown }>["because"], true>;
  for (const because of Object.keys(causes)) {
    const state = { state: "to_be_typed", because };
    assert.ok(byHand(state), because);
    assert.ok(tested({ atGateway: state }).says(`ai-catalog.at-gateway.because.${because}`), because);
  }
  for (const state of [
    { state: "told", gateway: "custom-one" },
    { state: "to_be_told", since: AT },
    { state: "not_needed" },
  ])
    assert.ok(!byHand(state), state.state);
  assert.ok(tested({}).says("screen.test-ai.address-fixed") && !tested({}).says("screen.test-ai.address"));
});

// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
test("a test is run only after its parts were chosen and its cost told, and never without prices to hold it to", () => {
  const start = OPS.startTest.name;
  assert.ok(!tested({}).acts.includes(start));
  const estimate = yes({
    known: true,
    from: "gate",
    calls: { low: 1, high: 2 },
    tokens: null,
    money: [],
    callsWithoutMoney: { low: 0, high: 0 },
  });
  const chosen = { memory: { parts: ["ask"] }, readings: { estimate } };
  const told = tested({}, [], chosen);
  assert.ok(told.acts.includes(start) && told.says("ai-catalog.gate") && told.says("screen.test-ai.ceiling-help"));
  assert.ok(told.says("keyholder.replaceable-by-hosting-account"));
  const unpriced = tested({ prices: { known: false } }, [], chosen);
  assert.ok(!unpriced.acts.includes(start) && unpriced.says("screen.test-ai.prices-first"));
});

// canon:jg6v82 — Test an AI that isn't listed
test("a test says how far it is, what came of it, and what its results hold before they are sent or not", () => {
  const [stop, start, send] = [OPS.stopTest.name, OPS.startTest.name, OPS.sendTestResults.name];
  const keep = OPS.keepTestResults.name;
  const chosen = { memory: { parts: ["ask"] } };
  const has = ({ acts }: { readonly acts: readonly string[] }) =>
    [stop, start, send, keep].filter((name) => acts.includes(name));

  const running = tested({}, [ofTest()], chosen);
  assert.deepEqual(has(running), [stop]);
  assert.ok(running.says("screen.test-ai.part-done") && running.says("screen.ai.no-money"));
  // One whose AI was removed is stopped on the page of them all, which says so.
  const gone = tested({}, [ofTest({ ai: "own-9" })], { subject: null });
  assert.ok(has(gone).includes(stop) && gone.says("screen.test-ai.of-gone"));
  const stopping = tested({}, [ofTest({ state: "stopping" })], chosen);
  assert.deepEqual(has(stopping), []);
  assert.ok(stopping.says("screen.test-ai.stopping-says"));
  const failed = tested({}, [ofTest({ state: "failed", because: "key_refused" })], chosen);
  assert.deepEqual(has(failed), [start]);
  assert.ok(failed.says("screen.test-ai.nothing-found") && failed.says("ai-tester.key_refused"));

  const found = ofTest({ state: "found", parts: FOUND });
  const unread = tested({}, [found]);
  assert.ok(unread.says("ai-gate.not_suitable") && unread.says("screen.test-ai.reported"));
  // Until what they hold is shown, nothing sends them.
  assert.deepEqual(has(unread), []);
  assert.deepEqual(has(tested({}, [found], { holds: { format: "one" } })), [send, keep]);
  for (const [over, key] of [
    [{ sent: true }, "screen.test-ai.sent"],
    [{ sent: false }, "screen.test-ai.kept"],
    [{ unsealed: "no_challenge" }, "ai-tester.no_challenge"],
  ] as const) {
    const settled = tested({}, [{ ...found, ...over }]);
    assert.ok(settled.says(key) && !settled.acts.includes(send) && !settled.acts.includes(keep), key);
  }
});

// canon:x25wvn — When a team adds an AI that isn't listed and gives a key for it, Civicsmith itself tells the team's gateway of its address
test("a removed AI says what became of it at the gateway", () => {
  const removed = { ai: "own-1", name: "The library's AI", atGateway: "left" };
  assert.ok(tested({}, [], { memory: { removed } }).says("ai-catalog.remove-own-ai.at-gateway.left"));
});

// ---- Results other teams sent ----

// canon:npzxaq — Results other teams sent
test("every member reads what teams found of each AI, and a team's name only as it is given", () => {
  const shared = (one: object) =>
    drawn(results, {
      readings: {
        results: yes([
          {
            ai: null,
            name: "One 7",
            adapter: "plain",
            parts: FOUND,
            jobs: [{ job: "One answer", seconds: { low: 3, high: 5 }, typical: { money: null } }],
            tests: [{ day: "2026-10-01", grade: "reported", ...one }],
          },
        ]),
      },
    });
  const unchecked = shared({ by: null, nameUnchecked: true });
  assert.deepEqual(unchecked.acts, []);
  for (const key of [
    "screen.ai.passes",
    "screen.ai.passes-with-limits",
    "screen.ai-results.seconds-between",
    "screen.ai.no-money",
    "screen.ai-results.grade",
    "screen.ai-results.name-unchecked",
  ])
    assert.ok(unchecked.says(key), key);
  assert.ok(shared({ by: null, nameUnchecked: false }).says("screen.ai-results.a-team"));
  assert.ok(!shared({ by: "Eastside", nameUnchecked: false }).says("screen.ai-results.a-team"));
});

// ---- the assistant's panel ----

const QUESTION = "INQ-1";
const servedNow = servedAi();
/** The panel beside a question, with what is given. */
const beside = (memory: object, readings: object = {}) =>
  drawn(panel, {
    subject: QUESTION,
    memory,
    readings: { ai: yes({ given: servedNow, each: [] }), catalog: yes(catalog()), able: yes(quoted()), ...readings },
  });
const followed = (state: object, progress: object = {}) => ({
  held: {
    kept: [],
    followed: {
      "RUN-1": {
        shown: run(QUESTION, state),
        asked: asked(QUESTION).asked,
        progress: yes({
          state,
          looks: 3,
          pages: 2,
          proposals: 0,
          understood: null,
          result: null,
          news: null,
          mark: null,
          searches: [],
          ...progress,
        }),
        notKept: "shared",
      },
    },
  },
});
const ENDED = { state: "ended", at: AT, end: { why: "finished" } };

// canon:78xxc3 — Where no account reaches a member, the assistant is absent, and settings say "not connected"
test("the assistant is there for whoever an account pays for, a project's own included, and for nobody else", () => {
  const projects = (each: readonly Reading<never>[]) => ({ given: { paying: [] }, each: [yes({ each })] });
  assert.equal(isReached({ given: servedNow, each: [] }), true);
  assert.equal(isReached(projects([yes(false), yes(true)])), true);
  assert.equal(isReached(projects([yes(false), { is: "unreached" }])), false);
});

// canon:s185ka — Without the assistant's worker, the assistant says the capability is unavailable
test("without the assistant's worker the panel says so and takes no question", () => {
  const { says } = beside({}, { able: yes(quoted({ cannot: { code: "assistant_unavailable", detail: null } })) });
  assert.ok(!says("screen.assistant.ask") && !says("screen.assistant.more"));
  assert.ok(beside({}).says("screen.assistant.ask"));
});

// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
// canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
test("what is asked is begun only beside what it would take, and not where somebody is still to be told of", () => {
  const about = (over: object) =>
    beside({ quote: { asked: asked(QUESTION), cut: 0, run: null, came: yes(quoted(over)) } });
  const shown = about({});
  assert.deepEqual(shown.acts, [OPS.startRun.name]);
  for (const key of ["screen.assistant.estimate", "screen.ai.goes-to", "screen.assistant.may-do"])
    assert.ok(shown.says(key), key);
  const untold = about({
    recipientToTell: { provider: "north", host: "north" },
    cannot: { code: "recipient_not_told", detail: null },
  });
  assert.deepEqual(untold.acts, [OPS.agreeToRecipient.name]);
});

// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
test("what came of beginning one thing, or of answering one wait, stands beside no later one", () => {
  const begins = (nth: number, run: string | null) =>
    beside({ quote: { nth, asked: asked(QUESTION), cut: 0, run, came: yes(quoted()) } }).view;
  assert.notEqual(begins(1, null), begins(2, null));
  assert.notEqual(begins(1, "RUN-1"), begins(2, "RUN-1"));
  const wait = { for: "payer", next: { account: "AIACCT-2", payer: { kind: "team" }, adds: { known: false } } };
  assert.ok(beside(followed({ state: "waiting", since: AT, wait })).view.includes(`RUN-1-${AT}-agree`));
});

// canon:gzmswj — A member sees the assistant's progress as it happens, and its answer only after the system's check
test("while the work goes on its step, what it understood and how much it looked at show, and it can be stopped", () => {
  const { acts, says } = beside(
    followed({ state: "working", step: "look", pass: 1 }, { understood: "What closed means." }),
  );
  assert.deepEqual(acts, [OPS.stopRun.name]);
  for (const key of [codeWord("agent", "look"), "screen.assistant.understood", "screen.assistant.so-far"])
    assert.ok(says(key), key);
  assert.ok(!says("screen.assistant.checked"));
});

// canon:jyarfw — The assistant panel
test("an answer shows what each sentence rests on and at whose request it was made, and judging it is offered", () => {
  const { acts, says } = beside(followed(ENDED, { result: answered(), mark: "m1" }));
  for (const key of ["screen.assistant.rests-on", "screen.assistant.checked", "screen.assistant.at-request"])
    assert.ok(says(key), key);
  assert.ok(!says("screen.assistant.left-out") && !says("screen.assistant.advisory"));
  assert.deepEqual(acts, [OPS.judgeAnswer.name, OPS.judgeAnswer.name]);
});

// canon:ehs7m7 — A member who has left a project still gets the answer of a run they started there, without anything that rests on the project's documents
test("what was left out is said with why, and an answer with nothing left is undetermined", () => {
  const result = answered({ sentences: [], withheld: ["left_project"] });
  const { says } = beside(followed(ENDED, { result, mark: "m1" }));
  for (const key of [
    "screen.assistant.left-out",
    codeWord("answer-check", "left_project"),
    "screen.assistant.all-left-out",
  ])
    assert.ok(says(key), key);
  // That nothing settles it is said only where nothing was left out.
  assert.ok(!says("screen.assistant.not-established"));
  const came = (what: object) => beside(followed(ENDED, { result: what, mark: "m1" }));
  assert.ok(came(answered({ sentences: [] })).says("screen.assistant.not-established"));
  const proposed = { is: "proposed", heldBack: 3, withheld: [], suggests: [] };
  assert.ok(came(proposed).says("screen.assistant.held-back"));
});

/** An answer the device keeps, of work that stands so. */
const keptOf = (state: object, over: object = {}) => ({
  form: 1,
  mark: "m1",
  shown: run(QUESTION, state),
  asked: asked(QUESTION).asked,
  came: { understood: null, result: answered(), searches: [], news: null },
  at: Date.parse(AT),
  ...over,
});

// canon:jyarfw — The assistant panel
test("a kept answer of a standing question's reading is no work that goes on, and the newest stands first", () => {
  const reading = { state: "between_readings", since: AT };
  const kept = [keptOf(reading), keptOf(reading, { mark: "m2", at: Date.parse(AT) + 1 })];
  const elsewhere = drawn(panel, { subject: "INQ-9", memory: { held: { kept, followed: {} } } });
  assert.deepEqual([elsewhere.acts, elsewhere.says("screen.assistant.elsewhere")], [[], false]);
  const held = { kept, followed: {} } as unknown as Parameters<typeof turnsOf>[0];
  assert.deepEqual(
    turnsOf(held, []).map(({ mark }) => mark),
    ["m2", "m1"],
  );
});

// canon:7z23py — Transcripts are internal notes, never in the record
test("an answer is said to be gone only once both the program and this device were read without it", () => {
  const { held } = followed(ENDED);
  const ended = held.followed["RUN-1"];
  const says = (kept: readonly object[] | null, progress: object) =>
    beside({ held: { kept, followed: { "RUN-1": { ...ended, notKept: null, progress } } } }).says;
  const gone = "screen.assistant.answer-gone";
  assert.ok(says([], ended.progress)(gone));
  for (const [kept, progress, key] of [
    [null, ended.progress, "screen.assistant.answer-device-unread"],
    [[], WAITING, "screen.assistant.answer-unread"],
  ] as const) {
    const shown = says(kept, progress);
    assert.ok(shown(key) && !shown(gone), key);
  }
  assert.ok(!says([], { is: "unreached" })(gone));
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("that work gave no answer is said only where its record shows so, and what isn't known is said of no other", () => {
  const keys = ["screen.assistant.answer-none", "screen.assistant.answer-gone", "screen.assistant.answer-untold"];
  const told = (state: object, progress: object) => keys.filter(beside(followed(state, progress)).says);
  // A standing question that was closed is stopped too, and answered many times.
  const stopped = { ...ENDED, end: { why: "stopped" } };
  assert.deepEqual(told(stopped, { mark: "m1" }), [keys[0]]);
  assert.deepEqual(told(ENDED, { mark: "m1" }), [keys[0]]);
  assert.deepEqual(told(ENDED, {}), [keys[1]]);
  assert.deepEqual(told(stopped, {}), [keys[2]]);
});

// canon:7z23py — Transcripts are internal notes, never in the record
test("work of which this device was last read before it ended isn't said to be gone from it", () => {
  const over = run(QUESTION, ENDED);
  const runs = yes({ given: { items: [{ ...over, own: { ...over.own, asked: null } }], next: null }, each: [] });
  const at = (readAt: number) => beside({ held: { kept: [], readAt, followed: {} } }, { runs }).says;
  assert.ok(at(Date.parse(AT) - 1)("screen.assistant.answer-device-unread"));
  assert.ok(at(Date.parse(AT))("screen.assistant.answer-gone"));
});

// canon:1kymdt — The intake interview asks the same questions with or without the assistant
test("the interview gives back all that was asked and answered, a question whose words were withheld too", () => {
  const over = { kind: "project", item: "PROJ-1" } as const;
  const turn = (nth: number, before: readonly object[], next: object | null) => ({
    ...keptOf(ENDED, { mark: `m${nth}` }),
    shown: { ...run(QUESTION, ENDED), run: `RUN-${nth}`, over, opened: `2026-10-0${nth}T00:00:00.000Z` },
    asked: { is: "interview", before },
    came: { result: { is: "interview", next, answers: [], withheld: [], suggests: [] }, searches: [] },
  });
  const said = (words: string) => ({ by: "member", words, run: "RUN-1" });
  const kept = [
    turn(1, [], { to: "what_happened", words: "What happened?" }),
    turn(2, [said("They closed it.")], { to: "what_happened", words: null }),
    turn(3, [said("They closed it."), said("In May.")], { to: "what_happened", words: "Who?" }),
  ];
  const held = { kept, readAt: 0, followed: {} } as unknown as Parameters<typeof turnsOf>[0];
  const turns = turnsOf(held, []);
  const { before } = saidBefore(turns, over);
  assert.deepEqual(
    before.map(({ by }) => by),
    ["assistant", "member", "assistant", "member", "assistant"],
  );
  assert.deepEqual([before[1]?.words, before[3]?.words], ["They closed it.", "In May."]);
  // What was answered to work that then failed is sent again as the interview goes on, and was said once.
  const failed = { result: null, searches: [] };
  const who = { by: "member", words: "The clerk.", run: "RUN-3" };
  const again = [
    ...kept,
    { ...turn(4, [who], null), came: failed },
    { ...turn(5, [{ ...who, run: "RUN-4" }], null), came: failed },
    turn(6, [{ ...who, run: "RUN-4" }], { to: "what_happened", words: "When?" }),
  ];
  const twice = turnsOf({ ...held, kept: again as unknown as typeof held.kept }, []);
  assert.deepEqual(
    saidBefore(twice, over)
      .before.slice(5)
      .map(({ words }) => words),
    ["The clerk.", "When?"],
  );
  // The same answer to another question was said twice.
  const same = [...kept, turn(4, [{ ...said("In May."), run: "RUN-3" }], null)];
  const { before: both } = saidBefore(turnsOf({ ...held, kept: same as unknown as typeof held.kept }, []), over);
  assert.equal(both.at(-1)?.words, "In May.");
  // And so it was where another device took the question, which leaves no mark here: that it brought none isn't known.
  const R3 = kept[2] as (typeof kept)[number];
  const untold = { state: ENDED, looks: 1, pages: 1, proposals: 0, understood: null, result: null, news: null };
  const progress = yes({ ...untold, mark: null, searches: [] });
  const partly = {
    kept: [...kept.slice(0, 2), turn(4, [{ ...said("In May."), run: "RUN-3" }], null)],
    readAt: Date.parse(AT),
    followed: { "RUN-3": { shown: R3.shown, asked: R3.asked, progress, notKept: null } },
  };
  assert.deepEqual(
    turnsOf(partly as unknown as typeof held, []).map(({ isAgain }) => isAgain),
    [false, false, false, false],
  );
  // One that was told to its end is not gone on with.
  const whole = [...kept, turn(4, [said("The clerk.")], null)];
  assert.deepEqual(
    [
      interviewed(turns).length,
      interviewed(turnsOf({ ...held, kept: whole as unknown as typeof held.kept }, [])).length,
    ],
    [3, 0],
  );
});

// canon:5em39g — The assistant is docked beside the screen it serves, and some of the work always stays visible
test("what was quoted over one thing is begun only beside that, and says what it is over", () => {
  const over = { kind: "project", item: "PROJ-1" };
  const quote = { asked: { ...asked(QUESTION), over, asked: { is: "objective" } }, cut: 0, run: null };
  const at = (subject: string) => drawn(panel, { subject, memory: { quote: { ...quote, came: yes(quoted()) } } });
  assert.deepEqual([at("PROJ-1").acts, at("PROJ-1").says("screen.assistant.over")], [[OPS.startRun.name], true]);
  assert.deepEqual(at("PROJ-2").acts, []);
});

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
test("before it begins, the engine that would search is told with what it keeps, and that what was said goes along", () => {
  const before = [{ by: "member", words: "One", run: "RUN-1" }];
  const what = { ...asked(QUESTION), asked: { is: "ask", words: "Two", before } };
  const terms = { trainsOnSearches: false, licenseForGood: false, keepsDays: 30, asksNothingPersonal: false, said: [] };
  const engines = yes({ engines: [{ engine: "seek", name: "Seek", terms }], serves: "seek" });
  const quote = { asked: what, cut: 0, run: null, came: yes(quoted({ uses: ["read", "web"] })) };
  const { says } = beside({ quote }, { engines });
  for (const key of [
    "screen.assistant.searches-by",
    "screen.web-search.keeps-days",
    "screen.assistant.before-goes",
    "screen.assistant.before-without",
  ])
    assert.ok(says(key), key);
});

// canon:7z23py — Transcripts are internal notes, never in the record
test("what is given back of a conversation stays within its room, and what is left out is counted as the program counts", () => {
  const one = (id: string, opened: string) => {
    const kept = keptOf(ENDED, { mark: id });
    return { ...kept, shown: { ...kept.shown, run: id, opened } };
  };
  const kept = [one("RUN-1", "2026-10-01T00:00:00.000Z"), one("RUN-2", AT)];
  const turns = turnsOf({ kept, followed: {} } as unknown as Parameters<typeof turnsOf>[0], []);
  const over = { kind: "question", item: QUESTION } as const;
  const all = saidBefore(turns, over);
  assert.deepEqual([all.before.length, all.cut], [4, 0]);
  const some = saidBefore(turns, over, 100);
  assert.deepEqual([some.before.map((each) => each.run), some.cut], [["RUN-2", "RUN-2"], 2]);
});

// canon:0c1qrv — The record names which account paid; when no account resolves, the capability says it is unavailable
test("that no account serves here is said with why, and that teammates' work is more than is listed or can't be read", () => {
  const none = servedAi({ serving: byPart({ served: false, code: "no_account" }) });
  assert.ok(beside({}, { ai: yes({ given: none, each: [] }) }).says("screen.assistant.none-serves"));
  const more = yes({ given: { items: [], next: "2" }, each: [] });
  assert.ok(beside({}, { runs: more }).says("screen.assistant.others-more"));
  assert.ok(beside({}, { runs: { is: "unreached" } }).says("screen.assistant.others"));
  assert.ok(beside({}, { ai: { is: "unreached" } }).says("screen.assistant.serves-unread"));
});

// ---- when the AI can't go on ----

const TEAM = { kind: "team" };
const PROJECT = { kind: "project", project: "PROJ-1" };
const NORTH = { provider: "north", host: "north" };
const adds = { known: false };
const DECIDE = {
  setters: yes({ each: [yes({ of: "team", decide: ["rosa"] }), yes({ of: "PROJ-1", decide: ["mai"] })] }),
};
const MINE = { kind: "member", member: "ana" };
/** The account that stopped a piece of work, as its member is told of it. */
const by = (code: string, over: object = {}) => ({ code, account: "AIACCT-1", payer: TEAM, limit: null, ...over });
const stoppedBy = (cannot: object) =>
  beside({ quote: { asked: asked(QUESTION), cut: 0, run: null, came: yes(quoted({ cannot })) } }, DECIDE);

// canon:7h7gk4 — When the AI can't go on
test("what can't begin says whose account it is, what stopped it and who could change that, and begins nothing", () => {
  const all = [
    [
      "limit_reached",
      { account: "AIACCT-1", payer: TEAM, limit: { covers: "all", counts: "everyone", per: "month" }, until: AT },
      ["screen.assistant.which-limit", "screen.ai.begins-again", "screen.assistant.set-by-admins"],
      [],
    ],
    // canon:avjdqm — When an account's limit or a member's budget on it is used up, the member's work goes on with the next account available to them
    [
      "use_switched_off",
      { account: "AIACCT-1", payer: PROJECT },
      ["screen.assistant.which-account", "screen.assistant.set-by-owners", "screen.assistant.other-account"],
      [],
    ],
    [
      "no_ai_offered",
      {
        notOffered: [
          { ai: "north-1", why: [{ why: "model_gone", plan: "north-api" }] },
          { ai: "south-1", why: [{ why: "part_not_passed", part: "ask", verdict: "not_suitable" }] },
        ],
      },
      [
        codeWord("ai-catalog.not-offered.why", "model_gone"),
        codeWord("ai-catalog.not-offered.why", "part_not_passed"),
        "screen.assistant.choose-ai",
      ],
      [OPS.preferAi.name],
    ],
    // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
    [
      "payer_not_agreed",
      { account: "AIACCT-1", payer: TEAM, next: { account: "AIACCT-2", payer: PROJECT, adds } },
      ["screen.assistant.next-pays", "screen.assistant.would-add", "screen.assistant.go-next"],
      [],
    ],
  ] as const;
  for (const [code, detail, words, acts] of all) {
    const shown = stoppedBy({ code, detail });
    for (const key of [...words, "screen.assistant.without"]) assert.ok(shown.says(key), `${code} ${key}`);
    assert.deepEqual(shown.acts, acts, code);
  }
});

// canon:bw5c8w — A team whose AI isn't capable of a job is told which job and which AIs are, and nothing pushes it off its provider
test("work that no AI in use has passed for is told with the AIs that can do it, and one that isn't allowed apart", () => {
  const [EXTRACT, NOT_ALLOWED] = [
    codeWord("ai-gate", "extract"),
    codeWord("ai-catalog.not-offered.why", "not_allowed"),
  ];
  const failed = { verdict: "not_suitable", limits: [], below: ["tool_use"], because: null };
  const [form] = ai().forms;
  const mine = ai({ forms: [{ ...form, parts: { ...form?.parts, extract: failed, explore: form?.parts.ask } }] });
  const other = (id: string, name: string) =>
    ai({
      ai: id,
      name,
      provider: "south",
      host: "south",
      plans: ai().plans.map((one) => ({ ...one, plan: "south-free" })),
    });
  const listed = (extract: readonly object[]) =>
    catalog({
      entries: [
        entry(mine, { extract: [{ why: "part_not_passed", part: "extract" }] }),
        entry(other("south-1", "South 1"), { extract }),
        entry(other("south-2", "South 2"), { extract: [{ why: "not_allowed", by: "team" }] }),
      ],
    });
  const pages = (list: Reading<never>, administrator = true) => [
    team(administrator, teamsAi([account()]), { catalog: list }),
    myAi(
      { serving: { ...SERVED.serving, extract: { served: false, code: "no_ai_offered" } } },
      { readings: { catalog: list } },
    ),
  ];
  for (const { says, view } of pages(yes(listed([])))) {
    for (const key of ["screen.ai.able-these", "screen.ai.able-kept", "screen.ai.able-rest", EXTRACT, NOT_ALLOWED])
      assert.ok(says(key), key);
    assert.ok(!says("screen.ai.able-none") && view.includes("connect-ai/south-free/"));
  }
  // Whoever may connect none for the team is led to no connecting.
  const [read] = pages(yes(listed([])), false);
  assert.ok(read?.says("screen.ai.able-these") && !read.view.includes("connect-ai/south-free/"));
  // A check that only the reader requires says nothing of what the team could use.
  const own = [{ why: "check_not_met", check: "no_training" }];
  const [teams, yoursIs] = pages(yes(listed(own)));
  assert.ok(teams?.says("screen.ai.able-unsure") && !yoursIs?.says("screen.ai.able-unsure"));
  // One that a check required here leaves out too is out for everybody.
  const required = { check: "no_human_reading", required: true, by: ["team"], acceptsExceptions: false };
  const forAll = team(true, teamsAi([account()], { checks: [required] }), {
    catalog: yes(listed([...own, { why: "check_not_met", check: "no_human_reading" }])),
  });
  assert.ok(forAll.says("screen.ai.able-kept") && !forAll.says("screen.ai.able-unsure"));
  // Nor is it said that the AIs in use go on with the rest where nothing serves.
  const refused = { served: false, code: "limit_reached" };
  const idle = { ...SERVED.serving, ask: refused, draft: refused, extract: { served: false, code: "no_ai_offered" } };
  const stopped = myAi({ serving: idle }, { readings: { catalog: yes(listed([])) } });
  assert.ok(stopped.says("screen.ai.able-these") && !stopped.says("screen.ai.able-rest"));
  // A project's page tells the same of the accounts on its list, and nothing while its material is kept from every AI.
  const inProject = (over: object) => project(["ana"], over, { catalog: yes(listed([])) });
  const itsOwn = inProject({});
  for (const key of ["screen.project-ai.lacks", "screen.ai.able-these", "screen.ai.able-kept", "screen.ai.able-rest"])
    assert.ok(itsOwn.says(key), key);
  const keptAway = { on: true, by: "bo", at: AT, reason: "We are waiting for advice." };
  assert.ok(!inProject({ keptAway }).says("screen.project-ai.lacks"));
  // The panel tells it of the work that was to begin.
  const came = yes(quoted({ part: "extract", cannot: { code: "no_ai_offered", detail: null } }));
  const panelIs = beside(
    { quote: { asked: asked(QUESTION), cut: 0, run: null, came } },
    { catalog: yes(listed([])), ai: yes({ given: { ...servedNow, paying: [lineOf(account())] }, each: [] }) },
  );
  for (const key of ["screen.ai.able-these", "screen.ai.able-kept", "screen.ai.able-rest"])
    assert.ok(panelIs.says(key), key);
  // While the list can't be read that is said, and never that there is none.
  for (const { says } of pages({ is: "unreached" } as Reading<never>)) assert.ok(!says("screen.ai.able-none"));
  assert.ok(pages({ is: "unreached" } as Reading<never>)[1]?.says("screen.ai.list-unread"));
});

// canon:7h7gk4 — When the AI can't go on
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
test("work that waits says for what, one moment at a time, with each way on and with stopping it", () => {
  const { account: id, owner, name, plan: of, ais, on } = account();
  const teams = { account: id, owner, name, plan: of, ais, on };
  const other = { ai: "north-1", adds, payerAgreed: false, account: { ...teams, owner: MINE } };
  const { answerRunWait, stopRun } = OPS;
  const all: readonly (readonly [wait: object, words: readonly string[], answers: number])[] = [
    [{ for: "estimate" }, ["screen.assistant.see-estimate"], 0],
    [
      { for: "payer", next: { account: "AIACCT-2", payer: PROJECT, adds } },
      ["screen.assistant.next-pays", "screen.assistant.stop-here"],
      1,
    ],
    // canon:fystn8 — A member is told before first use that their questions and the material read go to the provider and its host
    [{ for: "recipient", recipient: NORTH }, ["screen.ai.goes-to", "screen.assistant.dont-send"], 1],
    // Switching at once, and once the member has waited.
    [
      { for: "provider_down", others: [{ ...other, recipientToTell: null }], movesAt: AT },
      ["screen.assistant.down-says", "screen.assistant.moves-at", "screen.assistant.switch-now"],
      2,
    ],
    // Nothing moves later by itself to somebody the member was not told of.
    [
      { for: "provider_down", others: [{ ...other, recipientToTell: NORTH }], movesAt: null },
      ["screen.ai.goes-to", "screen.assistant.switch-told", "screen.assistant.without"],
      1,
    ],
    [
      {
        for: "member",
        ruledOut: [{ account: "AIACCT-1", words: [{ text: null, page: "https://n.example", read: AT }] }],
      },
      ["screen.assistant.stay-here", "screen.ai.page-silent"],
      0,
    ],
    [
      { for: "until", until: AT, by: by("free_amount_used") },
      ["screen.assistant.goes-on-at", "screen.assistant.set-by-admins"],
      0,
    ],
    [{ for: "until", until: null, by: by("room_taken") }, ["screen.assistant.until-room"], 0],
    [{ for: "until", until: null, by: null }, ["screen.assistant.until-anew"], 0],
    [{ for: "captures", until: AT }, ["screen.assistant.captures-until"], 0],
    // canon:129dhy — A personal site or a platform behind a login is used only by a member's own act, signed in legitimately, as a journalist uses it
    [
      { for: "login", address: "https://people.example/1", directed: null },
      ["screen.assistant.login-at", "screen.assistant.login-add"],
      0,
    ],
    [{ for: "login", address: null, directed: null }, ["screen.assistant.login-address-gone"], 0],
    [{ for: "paused" }, ["screen.assistant.by-itself"], 0],
  ];
  const readings = DECIDE;
  for (const [wait, words, answers] of all) {
    const { acts, says } = beside(followed({ state: "waiting", since: AT, wait }), readings);
    const which = (wait as { readonly for: string }).for;
    for (const key of [codeWord("assistant.run-wait.for", which as "payer"), ...words])
      assert.ok(says(key), `${which} ${key}`);
    assert.deepEqual(acts, [...Array(answers).fill(answerRunWait.name), stopRun.name], which);
  }
  // canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
  // By itself it moves to another's account only where they may pay already, such as another of whoever pays now.
  const later = (payerAgreed: boolean) => {
    const theirs = { ...other, payerAgreed, recipientToTell: null, account: { ...teams, account: "AIACCT-2" } };
    const wait = { for: "provider_down", others: [theirs], movesAt: null };
    const { acts, says } = beside(followed({ state: "waiting", since: AT, wait }), readings);
    return [acts.filter((name) => name === answerRunWait.name).length, says("screen.assistant.wait-first")];
  };
  assert.deepEqual(
    [later(true), later(false)],
    [
      [2, true],
      [1, false],
    ],
  );
});

// canon:7h7gk4 — When the AI can't go on
// canon:m8v6tg — A refusal never names a project the caller cannot see
test("the one account that stopped the work is named with who can change it, and nobody for a provider's own limit", () => {
  const limit = { covers: "all", counts: "everyone", per: "month" };
  const [ours, theirs, hidden] = [
    "screen.assistant.set-by-admins",
    "screen.assistant.limit-providers",
    "screen.assistant.set-by-its-owner",
  ];
  const waits = (one: object) => beside(followed({ state: "waiting", since: AT, wait: one }), DECIDE).says;
  const ended = (one: object) =>
    beside(followed({ ...ENDED, end: { why: "refused", code: "limit_reached", by: one } }), DECIDE).says;
  const quote = (detail: object) => stoppedBy({ code: "limit_reached", detail }).says;
  for (const [says, key] of [
    [waits({ for: "until", until: AT, by: by("limit_reached", { limit }) }), ours],
    [waits({ for: "until", until: AT, by: by("limit_reached") }), theirs],
    [waits({ for: "until", until: AT, by: by("limit_reached", { limit, payer: null }) }), hidden],
    [ended(by("limit_reached", { limit })), ours],
    [ended(by("limit_reached")), theirs],
    [ended(by("limit_reached", { limit, payer: null })), hidden],
    [quote({ account: "AIACCT-1", payer: TEAM, limit, until: AT }), ours],
    [quote({ account: "AIACCT-1", payer: TEAM, until: AT }), theirs],
  ] as const)
    assert.deepEqual([ours, theirs, hidden].filter(says), [key]);
  // Where no account serves at all none is named, so whoever sets each that may pay is.
  const none = servedAi({ serving: byPart({ served: false, code: "limit_reached" }) });
  const { says } = beside({}, { ...DECIDE, ai: yes({ given: none, each: [] }) });
  for (const key of ["screen.assistant.set-by-each", ours, "screen.assistant.limit-may-providers"])
    assert.ok(says(key), key);
});

// canon:7h7gk4 — When the AI can't go on
test("why the work would not begin is said once, and not again of its steps", () => {
  const notServed = (code: string) => {
    const takes = { estimate: { known: false }, notEstimated: [], notServed: [{ step: 0, code }] };
    const cannot = { code: "recipient_not_told", detail: null };
    const quote = { asked: asked(QUESTION), cut: 0, run: null, came: yes(quoted({ cannot, takes })) };
    return beside({ quote }, DECIDE).says("screen.assistant.not-served");
  };
  assert.deepEqual([notServed("recipient_not_told"), notServed("no_credit")], [false, true]);
});

// canon:vm0wjs — When work moves along an ordered list, the member is asked only when the payer changes
test("a move to another account is shown while the work goes on, with why, and the work can be stopped", () => {
  const state = { state: "working", step: "look", pass: 1 };
  const memory = followed(state);
  const { shown } = memory.held.followed["RUN-1"];
  const moves = [{ at: AT, from: "AIACCT-1", to: "AIACCT-2", why: "limit" }];
  memory.held.followed["RUN-1"].shown = { ...shown, own: { ...shown.own, moves } } as unknown as typeof shown;
  const { acts, says } = beside(memory);
  assert.ok(says("screen.assistant.moved") && says(codeWord("ai-use.moved-from.why", "limit")));
  assert.deepEqual(acts, [OPS.stopRun.name]);
});

// canon:7h7gk4 — When the AI can't go on
test("work that ended since no account could serve it says why, and who could change that", () => {
  const { says } = beside(
    followed({ ...ENDED, end: { why: "refused", code: "no_credit", by: by("no_credit") } }),
    DECIDE,
  );
  for (const key of [
    codeWord("assistant.run-end.why", "refused"),
    "screen.assistant.set-by-admins",
    "screen.assistant.other-account",
  ])
    assert.ok(says(key), key);
});

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
// canon:4bcd76 — The assistant, whichever provider runs it, meets a refusal by offering the next route, never by getting around it
test("a search that brought nothing can be made in the member's own browser, and one that came through is not", () => {
  const search = { at: AT, by: { by: "engine", engine: "seek" }, words: "closed", came: "refused", others: [] };
  const says = (ownBrowser: string | null) =>
    beside(
      followed(ENDED, { result: answered(), mark: "m1", searches: [{ ...search, askAgain: null, ownBrowser }] }),
    ).says("screen.assistant.own-browser");
  assert.deepEqual([says("https://search.example/?q=closed"), says(null)], [true, false]);
});

// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
test("a duty can be asked about, and an answer kept from saying whether a rule was followed says who states that", () => {
  const { says } = drawn(panel, { subject: "DUT-1", readings: { ai: yes({ given: servedNow, each: [] }) } });
  assert.deepEqual([says("screen.assistant.about-duty"), says("screen.assistant.suggest")], [true, false]);
  const result = answered({ withheld: ["verdict_given"] });
  assert.ok(beside(followed(ENDED, { result, mark: "m1" })).says("screen.assistant.verdict-says"));
});

// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
// canon:jyarfw — The assistant panel
test("under an answer stands what Civicsmith states of an act, whole, and nothing where nothing is", () => {
  const removed: readonly object[] = [];
  const norm = { norm: "STD-1", portion: null, inForce: null, binds: null, withheld: false, says: null };
  const parts = [
    yes({ is: "event", event: { kind: "meeting", when: null, putOff: false, removed, participantsRemoved: removed } }),
    yes({ is: "office", office: { label: "Parks" } }),
    yes({ is: "rule", rule: { norm: { citation: "Code 1.2" } } }),
  ];
  const result = answered({ determinations: ["DETR-1"] });
  const shown = (one: unknown) =>
    beside(followed(ENDED, { result, mark: "m1" }), { stated: yes({ each: [one] }) }).says;
  const outcomes = ["followed", "not_followed", "asked_nothing", "no_measure", "undetermined"] as const;
  const whole = "The whole of what Civicsmith says.";
  /** What is drawn of a rule that reads so: which outcomes, whether the whole statement, and what else is asked. */
  const drawnOf = (read: object, over: object = {}) => {
    const act = { event: "EVT-1", office: "ENT-1", removed };
    const given = { project: "PROJ-1", act, norms: [{ ...norm, ...read }], standing: { is: "live" }, withheld: false };
    const memory = followed(ENDED, { result, mark: "m1" });
    const { says, view } = beside(memory, {
      stated: yes({ each: [yes({ given: { ...given, ...over }, each: parts })] }),
    });
    assert.ok(says("screen.assistant.states"));
    const stated = outcomes.filter((one) =>
      says(one === "undetermined" ? "mark.gap.undetermined.name" : codeWord("rule-questions", one)),
    );
    return { says, stated, isWhole: view.includes(whole) };
  };
  const worked = { by: { list: "l" }, worked: {} };
  for (const reads of outcomes) {
    const { says, stated, isWhole } = drawnOf({ reads, shows: worked, says: whole });
    assert.deepEqual([stated, isWhole, says("screen.assistant.states-withheld")], [[reads], true, false]);
    // canon:k5yf9r — "Undetermined" never appears without its reason, a mandatory "because…" line
    assert.equal(says("screen.assistant.states-unsettled"), reads === "undetermined");
  }
  const without = drawnOf({ reads: null, shows: { none: "no_list" } });
  assert.deepEqual([without.stated, without.says(codeWord("norm-answers", "no_list"))], [[], true]);
  const kept = drawnOf({ reads: null, shows: { none: "withheld" }, withheld: true }, { withheld: true });
  assert.deepEqual([kept.stated, kept.says("mark.gap.withheld.name")], [[], true]);
  const more = { reads: "followed", shows: worked, withheld: true };
  assert.ok(drawnOf(more, { withheld: true }).says("screen.assistant.states-withheld"));
  // A rule that the reader may not see isn't named, and that something is kept back is.
  assert.ok(
    drawnOf({ reads: "followed", shows: worked }, { withheld: true }).says("screen.assistant.states-withheld-act"),
  );
  // While a finding under it has fallen, nothing that the documents show is stated by the determination.
  for (const [because, why] of [
    [["check_void"], codeWord("determinations", "check_void")],
    [[], "screen.assistant.states-fell"],
  ] as const) {
    const fell = drawnOf(
      { reads: "undetermined", shows: worked, says: whole },
      { standing: { is: "undetermined", because } },
    );
    assert.deepEqual([fell.stated, fell.isWhole, fell.says(why)], [["undetermined"], false, true]);
  }
  // One the reader may not see is not told of; one that can't be read is.
  const hidden = { is: "refused", refusal: { code: "determination_unknown" }, op: OPS.readDetermination };
  assert.ok(!shown(hidden)("screen.assistant.states"));
  assert.ok(shown({ is: "unreached" })("screen.assistant.states"));
});

// canon:m3nb22 — A count is a disclosure
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("of many acts that an answer bears on ten are shown whole, and that more stand is said of those its reader may see", () => {
  const ids = Array.from({ length: 14 }, (_, nth) => `DETR-${100 + nth}`);
  const memory = followed(ENDED, { result: answered({ determinations: ids }), mark: "m1" });
  type Held = { readonly request: { readonly op: string }; readonly live: boolean };
  type Each = Held & { readonly each: { readonly then: (given: object) => readonly Held[] } };
  const given = (id: string) => ({
    project: "PROJ-1",
    determination: id,
    act: { event: "EVT-1", office: "ENT-1", removed: [] },
    norms: [],
    standing: { is: "live" },
  });
  const hidden: Reading<never> = {
    is: "refused",
    refusal: { code: "determination_unknown" },
    op: null,
  };
  /** Asks as the shell does: of each that is read, in order, what it is asked for with. */
  const told = (isHidden: (nth: number) => boolean) => {
    const asks = panel.asks(
      { subject: QUESTION, within: null, secret: null } as never,
      { ...panel.memory, ...memory } as never,
      null,
      null,
      Date.now,
    );
    const all = (asks.stated as unknown as Each).each.then({}) as readonly Each[];
    const made = all.map((one, nth) => (isHidden(nth) ? [] : one.each.then(given(ids[nth] ?? ""))));
    // All of it is told as it reads now, so all is asked again.
    assert.ok([...all, ...made.flat()].every(({ live, request }) => live || request.op === OPS.projectStanding.name));
    const each = all.map((_, nth) => (isHidden(nth) ? hidden : yes({ given: given(ids[nth] ?? ""), each: [] })));
    const { says, view } = beside(memory, { stated: yes({ each }) });
    return [
      made.filter((asked) => asked.some(({ request }) => request.op === OPS.readEntity.name)).length,
      ids.filter((id) => view.includes(`stated-${id}`)).length,
      says("screen.assistant.states-more"),
    ];
  };
  assert.deepEqual(
    told(() => false),
    [10, 10, true],
  );
  // The first ten hidden: the others are shown, and nothing tells of these.
  assert.deepEqual(
    told((nth) => nth < 10),
    [4, 4, false],
  );
  assert.deepEqual(
    told((nth) => nth > 2),
    [3, 3, false],
  );
});

// canon:exh7c2 — Every world date-time is held with its precision and its zone
test("the day of an act is the one its rules count it by, else the one of the zone it is held in, and an instant that tells no place stands with its time", () => {
  const at = (when: object, ...dated: readonly (object | null)[]) => {
    const rule = { norm: "STD-1", portion: null, inForce: null, binds: null, withheld: false, says: null, reads: null };
    const norms = dated.map((one) => ({ ...rule, shows: { none: "no_list" }, dated: one }));
    const event = { kind: "meeting", when, putOff: false, removed: [], participantsRemoved: [] };
    const act = { event: "EVT-1", office: "ENT-1", removed: [] };
    const one = {
      given: { project: "PROJ-1", act, norms, standing: { is: "live" } },
      each: [yes({ is: "event", event })],
    };
    const memory = followed(ENDED, { result: answered({ determinations: ["DETR-1"] }), mark: "m1" });
    return beside(memory, { stated: yes({ each: [yes(one)] }) }).view;
  };
  const evening = { value: "2026-03-10T21:30:00", precision: "second", zone: "America/Los_Angeles" };
  assert.ok(at(evening).includes('"2026-03-10"'));
  const inUtc = { value: "2026-03-11T04:30:00", precision: "second", zone: "UTC" };
  const instant = at(inUtc, null, { zone: "America/Los_Angeles", days: null });
  assert.ok(instant.includes('"2026-03-11T04:30:00Z"') && !instant.includes('"2026-03-11"'));

  const on = (zone: string, first: string, last = first) => ({ zone, days: { first, last } });
  /** How often a day is drawn, and whether the instant is. */
  const drawn = (view: string) => [
    view.split('"day":"2026-03-10"').length - 1,
    view.split('"day":"2026-03-11"').length - 1,
    view.includes('"2026-03-11T04:30:00Z"'),
  ];
  const oakland = on("America/Los_Angeles", "2026-03-10");
  assert.deepEqual(drawn(at(inUtc, oakland, null, oakland)), [1, 0, false], "once, beside the act");
  assert.deepEqual(drawn(at(inUtc, on("America/Los_Angeles", "2026-03-10", "2026-03-11"))), [1, 1, false]);
  assert.deepEqual(
    drawn(at(inUtc, oakland, on("America/New_York", "2026-03-11"), oakland)),
    [2, 1, false],
    "each rule",
  );
  const march = at({ value: "2026-03", precision: "month", zone: "UTC" }, on("UTC", "2026-03-01", "2026-03-31"));
  assert.ok(march.includes('"day":"2026-03"') && !march.includes('"2026-03-31"'), "a month as it is given");
});
