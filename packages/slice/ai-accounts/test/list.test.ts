// What the one reader of the list takes, refuses, passes over and leaves out.
import assert from "node:assert/strict";
import { test } from "node:test";
import { keyDoors, providers } from "@civicsmith/fleet-keyholder";
import { type ProgramFacts, programCatalog } from "@civicsmith/fleet-provider-programs";
import type { PartResult } from "@civicsmith/found-ai-gate";
import { type AskedBy, doubtfulWords, type ListedAi, readAiList } from "../contract.ts";
import {
  allowedBy,
  BUILT_IN,
  byProgram,
  dollars,
  EXCEPTED,
  FREE,
  HELD,
  KEYS,
  LARGE,
  listOf,
  MET,
  PASS,
  plan,
  SEAT,
  SMALL,
  stated,
  withAi,
  withPlan,
} from "./workers/lists.ts";

type Json = { [key: string]: unknown };
/** A list as text, once `change` has done what it will to it. */
function text(change: (list: Json) => void = () => undefined): string {
  const list = structuredClone(listOf()) as unknown as Json;
  change(list);
  return JSON.stringify(list);
}
const first = (list: Json, of: "plans" | "ais"): Json => (list[of] as Json[])[0] as Json;
const checks = (list: Json): Json => ((first(list, "ais").plans as Json[])[0] as Json).checks as Json;
const form = (list: Json): Json => (first(list, "ais").forms as Json[])[0] as Json;
const ask = (list: Json): Json => (form(list).parts as Json).ask as Json;
const faultAt = (given: string) => {
  const read = readAiList(given);
  return read.ok ? "read" : [read.code, read.at];
};

test("a whole list reads as it was written, with nothing unread", () => {
  const read = readAiList(text());
  assert.ok(read.ok);
  assert.deepEqual(read.value, { ...listOf(), unread: [] });
});

// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
test("a list that is missing something, or says what cannot be, is refused at the place it is", () => {
  const cases: [(list: Json) => void, string][] = [
    [(list) => delete list.issued, "issued"],
    [(list) => delete first(list, "plans").money, "plans[0].money"],
    [(list) => delete (checks(list) as Json).no_training, "ais[0].plans[0].checks.no_training"],
    [(list) => delete (checks(list).no_training as Json).read, "ais[0].plans[0].checks.no_training.read"],
    [(list) => ((checks(list).no_training as Json).page = null), "ais[0].plans[0].checks.no_training.page"],
    [(list) => ((checks(list).no_training as Json).quote = null), "ais[0].plans[0].checks.no_training.quote"],
    [
      (list) => ((checks(list).no_training as Json).value = { ...MET, exceptions: ["But for abuse."] }),
      "ais[0].plans[0].checks.no_training.value.exceptions",
    ],
    [
      (list) => ((checks(list).no_training as Json).value = { ...EXCEPTED, exceptions: [] }),
      "ais[0].plans[0].checks.no_training.value.exceptions",
    ],
    [(list) => (ask(list).tested = null), "ais[0].forms[0].parts.ask.tested"],
    [
      (list) => (ask(list).figures = { restraint: { met: 3, of: 2, low: 0, high: 1 } }),
      "ais[0].forms[0].parts.ask.figures.restraint",
    ],
    [
      (list) => (ask(list).figures = { restraint: { met: 1, of: 2, low: 0.5, high: 0.4 } }),
      "ais[0].forms[0].parts.ask.figures.restraint.high",
    ],
    [(list) => delete ask(list).matters, "ais[0].forms[0].parts.ask.matters"],
    [(list) => (first(list, "ais").model = "north-large-latest"), "ais[0].model"],
    [(list) => (((first(list, "ais").plans as Json[])[0] as Json).plan = "nobody's"), `ais.${LARGE}.plans`],
    [(list) => (first(list, "plans").provider = "nobody"), `plans.${KEYS}.provider`],
    [(list) => (first(list, "ais").host = "nobody"), `ais.${LARGE}.host`],
    [(list) => (((list.ais as Json[])[1] as Json).ai = LARGE), "ais"],
    [(list) => (list.number = 1.5), "number"],
    [(list) => (first(list, "plans").signIn = byProgram("code-pasted")), "plans[0].signIn"],
  ];
  for (const [change, at] of cases) assert.deepEqual(faultAt(text(change)), ["list_malformed", at], at);
});

// canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
test("whether a model's name is an exact version is what its provider says, and its own form only where that is not known", () => {
  const model = (name: string, moves: object) =>
    faultAt(text((list) => Object.assign(first(list, "ais"), { model: name, moves })));
  const refused = ["list_malformed", "ais[0].model"];
  assert.equal(model("north-6.2-sol", { known: false }), "read");
  assert.equal(model("north-6.2-stable", stated(false)), "read");
  assert.deepEqual(model("north-6.2-sol", stated(true)), refused);
  assert.deepEqual(model("north-6.2-stable", { known: false }), refused);
});

// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
test("a plan's doubtful words are its provider's own for that program, and none are made up for another", () => {
  const doubted = programCatalog.filter(({ words }) => words.length > 0);
  assert.ok(doubted.length > 0 && doubted.length < programCatalog.length);
  for (const { program, words } of programCatalog)
    assert.deepEqual(doubtfulWords({ by: "program", program }), words, program);
  assert.deepEqual([doubtfulWords(null), doubtfulWords({ by: "keyholder", provider: HELD })], [[], []]);
});

// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
test("a plan's sign-in is by a program or by the keyholder and never both, and one this release lacks is left out", () => {
  const signIn = (id: typeof SEAT, change: object) => readAiList(JSON.stringify(withPlan(id, change as never)));
  for (const [id, change] of [
    [SEAT, { ways: ["program", "keyholder"] }],
    [SEAT, { signIn: null }],
    [SEAT, { ways: ["key"] }],
    [SEAT, { ways: ["keyholder"] }],
    [PASS, { ways: ["program"] }],
  ] as const) {
    const read = signIn(id, change);
    assert.deepEqual([read.ok, !read.ok && read.code], [false, "list_malformed"], JSON.stringify(change));
  }
  for (const [id, change] of [
    [SEAT, { signIn: { by: "program", program: "a-later-one" } }],
    [PASS, { signIn: { by: "keyholder", provider: "a-later-one" } }],
    [PASS, { signIn: { by: "telepathy" } }],
  ] as const) {
    const read = signIn(id, change);
    assert.ok(read.ok);
    assert.deepEqual(
      read.value.unread.map((entry) => entry.id),
      [id],
    );
  }
  const read = signIn(PASS, { ways: ["keyholder_token"], signIn: { by: "keyholder", provider: HELD } });
  assert.ok(read.ok);
  assert.deepEqual(read.value.unread, []);
});

// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
// canon:mcrxm7 — Subscriptions, API keys and the built-in Cloudflare AI are all supported from the first build of the multi-AI assistant
test("a program's key is a way of its program's, and a plan with a way its program or provider lacks here is left out", () => {
  const program = (has: (one: ProgramFacts) => boolean) => ({
    by: "program",
    program: programCatalog.find(has)?.program,
  });
  const provider = providers.find((one) => one.ways.includes("sign-in") && !one.ways.includes("entered"));
  const takes = program((one) => one.takesKey && one.signInEnds !== null);
  assert.deepEqual(keyed({ ways: ["program_key"], signIn: null }), inPlan("signIn"));
  assert.deepEqual(keyed({ ways: ["program_key"], signIn: { by: "keyholder", provider: HELD } }), inPlan("signIn"));
  for (const [ways, signIn, at] of [
    [["key", "program", "program_key"], takes, null],
    [["key", "program_key"], program((one) => !one.takesKey), "plans[0].ways[1]"],
    [["program", "program_key"], program((one) => one.signInEnds === null), "plans[0].ways[0]"],
    [["keyholder", "keyholder_token"], { by: "keyholder", provider: provider?.id }, "plans[0].ways[1]"],
  ] as const) {
    const read = keyed({ ways, signIn });
    assert.ok(!Array.isArray(read) && "unread" in read, JSON.stringify(read));
    assert.deepEqual(
      read.unread.map(({ of, id, at: where }) => [of, id, where]),
      at === null ? [] : [["plan", KEYS, at]],
    );
  }
});

// canon:k9bwdy — Every supported plan states whether its provider's terms allow unattended work, judged objectively
test("a plan says once for each of its ways what its provider says of unattended work, in its words where it rests on some", () => {
  const ways = ["key", "reference"] as const;
  const page = "https://north.example.com/terms";
  const nothing = { text: null, page, read: "2026-12-01" };
  const [allowed] = allowedBy(ways) as [ReturnType<typeof allowedBy>[number]];
  const { words } = allowed;
  const unclear = (because: string, given: readonly object[] = []) => ({
    ...{ ways, answer: "not_clear", because, words: given },
  });
  const read = (...unattended: readonly object[]) => keyed({ ways, unattended });
  const at = (place: string) => inPlan(`unattended${place}`);
  for (const given of [
    [{ ...allowed, condition: { en: "Within the plan's limits." } }],
    [{ ways, answer: "ruled_out", words }],
    [unclear("two_meanings", words)],
    [unclear("silent", [nothing])],
    [unclear("not_read")],
    [unclear("not_judged", words)],
    [
      { ...allowed, ways: ["reference"] },
      { ...unclear("not_read"), ways: ["key"] },
    ],
  ])
    assert.deepEqual(read(...given), { ...withPlan(KEYS, { ways, unattended: given } as never), unread: [] });

  assert.deepEqual(keyed({ unattended: undefined }), at(""));
  assert.deepEqual(read(), at(""));
  assert.deepEqual(read({ ...allowed, ways: ["key"] }), at(""));
  assert.deepEqual(read(allowed, { ...allowed, ways: ["key"] }), at(""));
  assert.deepEqual(read({ ...allowed, ways: ["key", "reference", "federated"] }), at(""));
  assert.deepEqual(keyed({ ways: ["key", "key"], unattended: [{ ...allowed, ways: ["key"] }] }), inPlan("ways"));
  assert.deepEqual(read({ ...allowed, words: [] }), at("[0].words"));
  assert.deepEqual(read({ ways, answer: "ruled_out", words: [nothing] }), at("[0].words"));
  assert.deepEqual(read(unclear("two_meanings", [nothing])), at("[0].words"));
  assert.deepEqual(read({ ...allowed, words: [{ ...words[0], page: "north" }] }), at("[0].words[0].page"));
  assert.deepEqual(read({ ways, answer: "allowed", words }), at("[0].condition"));

  // canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
  for (const [given, where] of [
    [{ ...allowed, answer: "allowed_at_night" }, "answer"],
    [unclear("translated"), "because"],
  ] as const) {
    const later = read(given);
    assert.ok(!Array.isArray(later) && "unread" in later);
    assert.deepEqual(
      later.unread.map(({ id, at: place }) => [id, place]),
      [[KEYS, `plans[0].unattended[0].${where}`]],
    );
  }
});

function keyed(change: object) {
  const given = readAiList(JSON.stringify(withPlan(KEYS, change as never)));
  return given.ok ? given.value : [given.code, given.at];
}
const inPlan = (field: string) => ["list_malformed", `plans[0].${field}`];

// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
test("a plan's door is one where a key is taken, and one that this release lacks leaves the plan out", () => {
  const given = { keyDoor: keyDoors[0]?.id };
  assert.deepEqual(keyed(given), { ...withPlan(KEYS, given as never), unread: [] });
  assert.deepEqual(keyed({ ...given, ways: ["federated"] }), inPlan("keyDoor"));
  // A key its owner keeps is added by the store that has it, and passes no door.
  assert.deepEqual(keyed({ ...given, ways: ["reference"] }), inPlan("keyDoor"));
  const later = keyed({ keyDoor: "a-later-one" });
  assert.ok(!Array.isArray(later) && "unread" in later);
  assert.deepEqual(
    later.unread.map(({ id, at }) => [id, at]),
    [[KEYS, "plans[0].keyDoor"]],
  );
});

// canon:251ejq — One adapter per provider, with plans, prices and models held as data
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
test("an AI says once for each way of a plan how it is asked, with one result for each adapter it is asked through", () => {
  const onFirst = (change: (plan: Json, one: Json) => void) =>
    faultAt(
      text((list) => {
        const one = first(list, "ais");
        change((one.plans as Json[])[0] as Json, one);
      }),
    );
  const [asked] = (listOf().ais[0]?.plans[0]?.asked ?? []) as [AskedBy];
  const by = (ways: readonly string[], name = "north") => ({ ways, adapter: { ...asked.adapter, name } });
  const [one, ...rest] = asked.ways as [string, ...string[]];
  const unequal = ["list_malformed", `ais.${LARGE}.plans.${KEYS}.asked`];
  const notOnce = ["list_malformed", "ais[0].plans[0].asked"];
  for (const [ways, fault] of [
    [[by([one]), by(rest)], "read"],
    [[by(rest)], unequal],
    [[by([one, ...rest, "program"])], unequal],
    // A way nobody knows is news only of a plan left out for it.
    [[by([one, ...rest, "programm"])], unequal],
    [[by([one, ...rest]), by(["programm"])], unequal],
    [[by([one, ...rest]), by([one])], notOnce],
    [[], notOnce],
    [[by([])], ["list_malformed", "ais[0].plans[0].asked[0].ways"]],
    [
      [by([one]), by(rest, "south")],
      ["list_malformed", "ais[0].forms"],
    ],
  ] as const)
    assert.deepEqual(
      onFirst((plan) => (plan.asked = ways)),
      fault,
      JSON.stringify(ways.map((held) => held.ways)),
    );
  assert.deepEqual(
    onFirst((_, held) => (held.forms as Json[]).push((held.forms as Json[])[0] as Json)),
    ["list_malformed", "ais[0].forms"],
  );
  // Its plan is left out for the way this release does not know, and the AI is not.
  // canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
  const later = readAiList(
    text((list) => {
      (first(list, "plans").ways as string[]).push("by_letter");
      ((first(list, "ais").plans as Json[])[0] as Json).asked = [asked, by(["by_letter"], "north")];
    }),
  );
  assert.ok(later.ok);
  assert.deepEqual(
    later.value.unread.map((entry) => entry.id),
    [KEYS],
  );
  assert.deepEqual(later.value.ais[0]?.plans[0]?.asked, [asked]);
});

// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
test("an AI is asked alike by one adapter by every way of every plan, but for whether it searches by itself", () => {
  const [held] = listOf().ais as [ListedAi];
  const [{ adapter }] = held.plans[0]?.asked as [AskedBy];
  const read = (change: object, isOnOnePlan: boolean) => {
    const plans = held.plans.map((one, index) => {
      const [{ ways }] = one.asked as [AskedBy];
      const other = { ...adapter, ...change };
      if (!isOnOnePlan) return index === 1 ? { ...one, asked: [{ ways, adapter: other }] } : one;
      const [first, ...rest] = ways;
      return index === 0
        ? {
            ...one,
            asked: [
              { ways: [first], adapter },
              { ways: rest, adapter: other },
            ],
          }
        : one;
    });
    return faultAt(text((list) => Object.assign(first(list, "ais"), { plans })));
  };
  for (const isOnOnePlan of [true, false]) {
    const fault = ["list_malformed", `ais[0].plans[${isOnOnePlan ? 0 : 1}].asked`];
    assert.deepEqual(read({ atLeast: 7 }, isOnOnePlan), fault);
    assert.deepEqual(read({ settings: { ...adapter.settings, effort: "high" } }, isOnOnePlan), fault);
    assert.equal(read({ settings: { search: stated("results_given"), effort: "low" } }, isOnOnePlan), "read");
  }
});

// canon:e0k0v5 — The assistant searches the web with its AI's own search, or with Exa unless an administrator or the member chooses another
test("an adapter's settings say whether the AI searches by itself, or that it is not known", () => {
  const settings = (given: unknown) => {
    const read = readAiList(
      JSON.stringify(withAi(LARGE, { adapter: { name: "north", atLeast: 1, settings: given } as never })),
    );
    return read.ok ? (read.value.unread[0]?.at ?? read.value.ais[0]?.plans[0]?.asked[0]?.adapter.settings) : read.at;
  };
  for (const search of ["none", "results_given", "results_not_given"] as const) {
    const given = { effort: "low", search: stated(search) };
    assert.deepEqual(settings(given), given);
  }
  assert.deepEqual(settings({ search: { known: false } }), { search: { known: false } });
  const at = "ais[0].plans[0].asked[0].adapter.settings";
  assert.equal(settings(null), at);
  assert.equal(settings({ effort: "low" }), `${at}.search`);
  assert.equal(settings({ search: true }), `${at}.search`);
  assert.equal(settings({ search: stated("titles_given" as "none") }), `${at}.search.value`);
});

// canon:wrnn3d — A subscription connects through its provider's own program where there is one, and otherwise through the keyholder
test("a service the keyholder asks for searches of the web is no provider a plan can be signed in to by", () => {
  const search = providers.find(({ routes }) => routes.every(({ name }) => name === "web-search"));
  assert.ok(search !== undefined);
  const ways = ["keyholder_token"] as const;
  const read = keyed({ ways, signIn: { by: "keyholder", provider: search.id }, unattended: allowedBy(ways) });
  assert.ok(!Array.isArray(read) && "unread" in read);
  assert.deepEqual(
    read.unread.map(({ id, at }) => [id, at]),
    [[KEYS, "plans[0].signIn.provider"]],
  );
});

test("text that is no JSON, another format's list and something else entirely are told apart", () => {
  assert.deepEqual(faultAt("{"), ["list_malformed", undefined]);
  assert.deepEqual(faultAt("[1]"), ["list_malformed", "format"]);
  assert.deepEqual(faultAt(text((list) => (list.format = "civicsmith-ai-list/2"))), ["list_format_unknown", undefined]);
  assert.deepEqual(faultAt(text((list) => (list.format = "another/1"))), ["list_malformed", "format"]);
});

// canon:0d89fp — The built-in AI stops at the free daily amount until an administrator agrees to pay and sets a limit
test("the built-in AI's plan states what it does for nothing each day and how its money is known, and no other plan does", () => {
  const at = (id: typeof KEYS, change: object) => {
    const read = readAiList(JSON.stringify(withPlan(id, change as never)));
    return read.ok ? null : [read.code, read.at];
  };
  const { plans } = listOf();
  const place = (id: typeof KEYS) => `plans[${plans.findIndex((held) => held.plan === id)}]`;
  const no = (where: string) => ["list_malformed", where];
  assert.deepEqual(at(BUILT_IN, { freeEachDay: null }), no(`${place(BUILT_IN)}.freeEachDay`));
  assert.deepEqual(at(BUILT_IN, { freeEachDay: { known: false } }), no(`${place(BUILT_IN)}.freeEachDay`));
  assert.deepEqual(at(BUILT_IN, { money: "none" }), no(`${place(BUILT_IN)}.money`));
  assert.deepEqual(at(KEYS, { freeEachDay: stated(dollars("1")) }), no(`${place(KEYS)}.freeEachDay`));
  assert.equal(at(BUILT_IN, { freeEachDay: stated(dollars("0.11")) }), null);
});

test("prices in two currencies for one AI on one plan are refused, for no sum could be made of them", () => {
  const line = (currency: string) => ({
    metered: "input",
    units: 1,
    price: { amount: "1", currency },
    aboveInput: null,
  });
  const given = text((list) => {
    ((((first(list, "ais").plans as Json[])[0] as Json).prices as Json).value as unknown) = [line("USD"), line("EUR")];
  });
  assert.deepEqual(faultAt(given), ["list_malformed", "ais[0].plans[0].prices.value"]);
});

// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
test("what a later list adds is passed over, and a trigger not known reads as another", () => {
  const read = readAiList(
    text((list) => {
      list.motto = "new";
      const one = first(list, "ais");
      one.colour = "blue";
      checks(list).a_new_check = { known: false };
      (form(list).parts as Json).a_new_part = "anything";
      one.standing = { standing: "watch", from: "2026-12-01T00:00:00Z", because: "a_new_trigger" };
    }),
  );
  assert.ok(read.ok);
  assert.deepEqual(read.value.unread, []);
  assert.deepEqual(
    read.value.ais[0],
    withAi(LARGE, { standing: { standing: "watch", from: "2026-12-01T00:00:00Z" as never, because: "other" } }).ais[0],
  );
});

// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
test("of a part's result, what a later gate adds is passed over where the part does not serve; a limit nobody here could name leaves the AI out", () => {
  const with_ = (change: Json) => readAiList(text((list) => Object.assign(ask(list), change)));
  const charm = { met: 1, of: 2, low: 0, high: 1 };
  const of = (change: Json): Partial<PartResult> => {
    const read = with_(change);
    assert.ok(read.ok);
    assert.deepEqual(read.value.unread, []);
    return read.value.ais[0]?.forms[0]?.parts.ask ?? {};
  };
  assert.deepEqual(of({ figures: { charm } }).figures, {});
  assert.deepEqual(of({ verdict: "not_suitable", below: ["charm", "grounding"] }).below, ["grounding"]);
  const unrated = of({ verdict: "not_rated", because: "a_later_reason" });
  assert.deepEqual([unrated.verdict, unrated.because], ["not_rated", null]);
  assert.equal(of({ verdict: "not_rated", because: "no_mark" }).because, "no_mark");
  const read = with_({ verdict: "passes_with_limits", limits: ["charm"] });
  assert.ok(read.ok);
  assert.deepEqual(
    read.value.unread.map(({ id, at }) => [id, at]),
    [[LARGE, "ais[0].forms[0].parts.ask.limits[0]"]],
  );
});

// canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
test("a plan or an AI holding another word this release does not know is left out alone, and named", () => {
  const read = readAiList(
    text((list) => {
      (list.plans as Json[]).push({ ...plan({ plan: "telepathy" as never }), ways: ["telepathy"] });
      ((list.ais as Json[])[1] as Json).standing = { standing: "paused", from: "2026-12-01T00:00:00Z", because: null };
    }),
  );
  assert.ok(read.ok);
  assert.deepEqual(
    read.value.ais.map((held) => held.ai),
    listOf()
      .ais.map((held) => held.ai)
      .filter((id) => id !== SMALL),
  );
  assert.deepEqual(read.value.unread, [
    { of: "plan", id: "telepathy", name: "The plan telepathy", at: "plans[5].ways[0]" },
    { of: "ai", id: SMALL, name: `The AI ${SMALL}`, at: "ais[1].standing.standing" },
  ]);
});

test("an AI may name a plan this release could not read, as its other plans still serve it", () => {
  const list = withAi(LARGE, {}, withPlan(FREE, {}));
  const read = readAiList(
    JSON.stringify({
      ...list,
      plans: list.plans.map((held) => (held.plan === KEYS ? { ...held, kind: "barter" } : held)),
    }),
  );
  assert.ok(read.ok);
  assert.deepEqual(
    read.value.unread.map((entry) => entry.id),
    [KEYS],
  );
  assert.ok(read.value.ais.some((held) => held.ai === LARGE));
});

test("no text makes the reader throw", () => {
  const deep = `${"[".repeat(100_000)}${"]".repeat(100_000)}`;
  for (const given of ["", "null", "3", '"list"', "{}", deep, '{"format":"civicsmith-ai-list/1","providers":3}'])
    assert.equal(readAiList(given).ok, false);
  assert.equal(
    readAiList(text((list) => ((((first(list, "ais").plans as Json[])[0] as Json).asked as unknown) = 7))).ok,
    false,
  );
});
