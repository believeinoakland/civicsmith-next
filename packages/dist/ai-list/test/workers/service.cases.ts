import assert from "node:assert/strict";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { AiId, Day, ListedStanding, SendToService } from "@civicsmith/slice-ai-accounts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  AI_LIST_ROUTES,
  askChallenge,
  listActs,
  listSource,
  type ResultGiven,
  SEALED_MAX,
  sendToService,
} from "../../contract.ts";
import {
  ai,
  type Bench,
  bench,
  DAY,
  did,
  each,
  ends,
  facts,
  from,
  KEYS,
  listing,
  NORTH,
  own,
  plan,
  refused,
  SOUTH,
  southAi,
  VERSION,
  value,
} from "./support.ts";

const NOWHERE = "0".repeat(64) as Sha256Hex;

const standing = async (made: Bench, id: AiId = NORTH): Promise<ListedStanding | undefined> =>
  (await made.list()).ais.find((held) => held.ai === id)?.standing;

/** Sends sealed results made for a new challenge, and records what was found in them. */
async function fromTeam(made: Bench, sealed: string, given: Partial<ResultGiven> = {}): Promise<Sha256Hex> {
  const asked = await askChallenge(made.reach);
  assert.ok(asked !== null);
  const receipt = await made.send(sealed);
  const source = { kind: "team", receipt, challenge: asked.challenge } as const;
  value(await made.keeper.recordResult({ ...own(sealed), source, answeredAs: [], ...given }));
  return receipt;
}

/** A use of an AI, for a job's or a part's typical cost. */
const use = (low: string, high: string, currency = "USD") => ({
  calls: { low: 1, high: 4 },
  tokens: { low: 100, high: 900 },
  money: { low: { amount: low, currency }, high: { amount: high, currency } },
  over: 10,
});

export const Cases = casesObject({
  // canon:89h4n5 — Civicsmith keeps the list of AIs, and adding an AI to it or bringing one back is Bob's decision
  "an AI is published once Bob admits its exact version, and by no other credential": async (state) => {
    const made = await bench(state);
    const waits = { number: null, waits: "no_ai_admitted" } as const;
    assert.deepEqual(value(await made.keeper.setFacts(facts())), waits);
    assert.equal(await listSource(made.reach)(), null);
    assert.deepEqual(
      value(await made.keeper.state()).candidates.map((held) => held.ai),
      [NORTH, SOUTH],
    );
    refused(await made.keeper.admitAi({ ai: NORTH, model: VERSION }), "not_authorised");
    refused(await listActs(made.reach, "guessed").admitAi({ ai: NORTH, model: VERSION }), "not_authorised");
    refused(await listActs(made.reach, "guessed").state(), "not_authorised");
    refused(await made.bob.admitAi({ ai: from("nobody"), model: VERSION }), "entry_unknown");
    refused(await made.bob.admitAi({ ai: NORTH, model: "north-large-2026-11-01" }), "version_differs");
    const published = value(await made.bob.admitAi({ ai: NORTH, model: VERSION }));
    assert.equal(published.waits, null);
    const list = await made.list();
    assert.equal(list.number, published.number);
    assert.deepEqual(
      list.ais.map((held) => [held.ai, held.standing.standing]),
      [[NORTH, "listed"]],
    );
    assert.deepEqual(
      list.plans.map((held) => held.standing.standing),
      ["listed"],
    );
  },

  "with no list key nothing is published, and what was decided stands": async (state) => {
    const made = await bench(state, { hasKey: false });
    value(await made.keeper.setFacts(facts()));
    const published = value(await made.bob.admitAi({ ai: NORTH, model: VERSION }));
    assert.deepEqual(published, { number: null, waits: "list_key_absent" });
    const held = value(await made.keeper.state());
    assert.equal(held.listKey, null);
    assert.deepEqual(
      held.standings.map((one) => [one.of, one.id, one.standing]),
      [
        ["plan", KEYS, "listed"],
        ["ai", NORTH, "listed"],
      ],
    );
  },

  "the state names the key's public line, and says a release does not hold it yet": async (state) => {
    const made = await listing(state);
    const held = value(await made.keeper.state());
    assert.deepEqual(held.listKey, { line: made.line, isShipped: false });
    assert.equal(held.issued, (await made.list()).issued);
  },

  "facts are held to the list's own form, and nobody states a standing or a result": async (state) => {
    const made = await bench(state);
    refused(await made.keeper.setFacts(facts({ plans: [] })), "arguments_malformed", `ais.${NORTH}.plans`);
    const moving = ai({ model: "north-large-latest" });
    refused(await made.keeper.setFacts(facts({ ais: [moving] })), "arguments_malformed", "ais[0].model");
    const strange = plan({ kind: "barter" as never });
    refused(await made.keeper.setFacts(facts({ plans: [strange] })), "arguments_malformed", "plans[0].kind");
    const passed = { ...ai(), parts: {} };
    refused(await made.keeper.setFacts(facts({ ais: [passed] })), "arguments_malformed", "ais[0].parts");
    const long = ai({ adapter: { name: "north", atLeast: 1, settings: "x".repeat(1_000_000) } });
    refused(await made.keeper.setFacts(facts({ ais: [long] })), "list_too_long");
    assert.deepEqual(value(await made.keeper.state()).candidates, []);
  },

  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  "an admitted AI is neither left out nor made another version, and a candidate may be": async (state) => {
    const made = await listing(state);
    const other = ai({ model: "north-large-2026-11-01" });
    refused(await made.keeper.setFacts(facts({ ais: [other] })), "admitted_ai_changed", NORTH);
    refused(await made.keeper.setFacts(facts({ ais: [southAi()] })), "admitted_ai_changed", NORTH);
    value(await made.keeper.setFacts(facts({ ais: [ai({ name: "North Large 1" })] })));
    assert.equal((await made.list()).ais[0]?.name, "North Large 1");
  },

  "a list's number only grows, and nothing new to say makes no new list": async (state) => {
    const made = await listing(state);
    const first = (await made.list()).number;
    made.world.now += DAY;
    await made.service.upkeep();
    assert.equal((await made.list()).number, first);
    made.world.now -= 2 * DAY;
    value(await made.keeper.setFacts(facts({ ais: [ai({ name: "North Large 1" })] })));
    assert.ok((await made.list()).number > first);
  },

  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  "a mark narrows, is published at once and told to Bob, and only he brings the AI back": async (state) => {
    const made = await listing(state);
    const entry = { of: "ai", id: NORTH } as const;
    value(await made.keeper.mark({ entry, standing: "lapsed", because: "errors_reported" }));
    const at = (await standing(made))?.from;
    assert.deepEqual(await standing(made), { standing: "lapsed", from: at, because: "errors_reported" });
    assert.deepEqual(made.told, [{ of: "ai", id: NORTH, standing: "lapsed", because: "errors_reported", at }]);
    refused(await made.keeper.mark({ entry, standing: "watch", because: "answers_changed" }), "not_narrower");
    const unknown = { of: "ai", id: SOUTH } as const;
    refused(await made.keeper.mark({ entry: unknown, standing: "watch", because: "answers_changed" }), "entry_unknown");
    refused(
      await made.keeper.mark({ entry, standing: "retired", because: "other" as never }),
      "arguments_malformed",
      "because",
    );
    value(await made.bob.admitAi({ ai: NORTH, model: VERSION }));
    assert.equal((await standing(made))?.standing, "listed");
    assert.equal(made.told.length, 1);
  },

  "a plan is marked and brought back in the same way": async (state) => {
    const made = await listing(state);
    const entry = { of: "plan", id: KEYS } as const;
    value(await made.keeper.mark({ entry, standing: "retired", because: "provider_retires_it" }));
    assert.equal((await made.list()).plans[0]?.standing.standing, "retired");
    refused(await made.keeper.restorePlan({ plan: KEYS }), "not_authorised");
    refused(await made.bob.restorePlan({ plan: from("nothing") }), "entry_unknown");
    value(await made.bob.restorePlan({ plan: KEYS }));
    assert.equal((await made.list()).plans[0]?.standing.standing, "listed");
  },

  "Bob is told of a mark later where he could not be told at once, and once": async (state) => {
    const made = await listing(state);
    made.world.hears = false;
    const entry = { of: "ai", id: NORTH } as const;
    value(await made.keeper.mark({ entry, standing: "watch", because: "answers_changed" }));
    made.world.hears = false;
    assert.equal(value(await made.keeper.state()).untold, 1);
    made.world.hears = true;
    await made.service.upkeep();
    await made.service.upkeep();
    assert.equal(made.told.length, 1);
    assert.equal(value(await made.keeper.state()).untold, 0);
  },

  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  "an announced end marks an AI watch, and retired when the day comes, with nobody's act": async (state) => {
    const made = await listing(state);
    value(await made.keeper.setFacts(facts({ ais: [ai({ endsOn: ends("2026-12-24") })] })));
    assert.equal((await standing(made))?.standing, "watch");
    value(await made.bob.admitAi({ ai: NORTH, model: VERSION }));
    assert.equal((await standing(made))?.standing, "listed");
    made.world.now += 2 * DAY;
    await made.service.upkeep();
    const held = await standing(made);
    assert.deepEqual([held?.standing, held?.because], ["retired", "provider_retires_it"]);
    assert.deepEqual(
      made.told.map((mark) => mark.standing),
      ["watch", "retired"],
    );
  },

  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  "a test answered under a name the list does not give the AI marks it watch": async (state) => {
    const made = await listing(state);
    value(await made.keeper.recordResult(own("run-1", { answeredAs: ["north-large-1001"] })));
    assert.equal((await standing(made))?.standing, "listed");
    value(await made.keeper.recordResult(own("run-2", { answeredAs: ["north-small"] })));
    assert.equal((await standing(made))?.because, "another_model_answered");
  },

  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  "a part that fails a new test marks the AI watch, and lapsed where no part passes any more": async (state) => {
    const made = await listing(state);
    value(await made.keeper.recordResult(own("run-1")));
    const failing = each<ResultGiven["parts"]["ask"]>(null, { ask: did(10, 100) });
    value(await made.keeper.recordResult(own("run-2", { day: from("2026-12-21"), parts: failing })));
    const held = await standing(made);
    assert.deepEqual([held?.standing, held?.because], ["watch", "failed_retest"]);
    value(await made.bob.admitAi({ ai: NORTH, model: VERSION }));
    assert.equal((await standing(made))?.standing, "listed", "the same evidence marks an AI once");
    const rest = each<ResultGiven["parts"]["ask"]>(null, { draft: did(10, 100) });
    value(await made.keeper.recordResult(own("run-3", { day: from("2026-12-22"), parts: rest })));
    assert.equal((await standing(made))?.standing, "lapsed");
  },

  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  "teams' figures wholly apart from Civicsmith's own mark an AI watch, and near ones do not": async (state) => {
    const made = await listing(state);
    value(await made.keeper.recordResult(own("run-1")));
    const teams = (passed: number) => ({ parts: each<ResultGiven["parts"]["ask"]>(null, { ask: did(passed, 100) }) });
    await fromTeam(made, "sealed-1", teams(90));
    assert.equal((await standing(made))?.standing, "listed");
    await fromTeam(made, "sealed-2", teams(40));
    assert.equal((await standing(made))?.because, "team_results_differ");
  },

  // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
  "an AI's parts are as Civicsmith's own newest test of each found them, never as teams' did": async (state) => {
    const made = await listing(state);
    await fromTeam(made, "sealed-1", { parts: each<ResultGiven["parts"]["ask"]>(null, { check: did(99, 100) }) });
    const parts = { ask: did(95, 100, ["short_context"]), draft: did(10, 100), explore: did(100, 100) };
    const typical = { ...each(null), ask: use("0.01", "0.05") };
    value(
      await made.keeper.recordResult(own("run-1", { parts: each<ResultGiven["parts"]["ask"]>(null, parts), typical })),
    );
    const newer = each<ResultGiven["parts"]["ask"]>(null, { draft: did(90, 100) });
    value(await made.keeper.recordResult(own("run-2", { day: from("2026-12-21"), version: "gate-2", parts: newer })));
    const [held] = (await made.list()).ais;
    assert.deepEqual(held?.parts.ask, {
      verdict: "passes_with_limits",
      limits: ["short_context"],
      tested: { version: "gate-1", day: "2026-12-20" },
    });
    assert.deepEqual(held?.parts.draft, {
      verdict: "passes",
      limits: [],
      tested: { version: "gate-2", day: "2026-12-21" },
    });
    assert.equal(held?.parts.explore.verdict, "not_tested", "a part with no mark set is not passed");
    assert.deepEqual(held?.parts.check, { verdict: "not_tested", limits: [], tested: null });
    assert.deepEqual(held?.typical.ask, use("0.01", "0.05"));
  },

  // canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
  // canon:npzxaq — Results other teams sent
  "results of one AI combine into its figures, listed or not, each with who tested it and its grade": async (state) => {
    const made = await listing(state);
    const parts = (passed: number, tried: number) =>
      each<ResultGiven["parts"]["ask"]>(null, { ask: did(passed, tried) });
    const job = (seconds: number, high: string, currency?: string) => [
      { job: "read-a-budget", seconds: { low: seconds, high: seconds + 5 }, typical: use("0.09", high, currency) },
    ];
    value(await made.keeper.recordResult(own("run-1", { parts: parts(9, 10), jobs: job(3, "0.10") })));
    await fromTeam(made, "sealed-1", { parts: parts(8, 10), team: "Oak Watch", jobs: job(9, "0.095") });
    const elsewhere = { ai: from<AiId>("garage-model"), name: "Garage Model", parts: parts(0, 5) };
    await fromTeam(made, "sealed-2", { ...elsewhere, jobs: job(1, "2", "EUR") });
    await fromTeam(made, "sealed-3", { ...elsewhere, day: from("2026-12-19"), jobs: job(2, "1") });
    const results = await made.results();
    const north = results.find((result) => result.ai === NORTH);
    const [group] = north?.figures.ask ?? [];
    assert.deepEqual([group?.group, group?.passed, group?.tried], ["restraint", 17, 20]);
    // The Wilson interval of 17 in 20 at 95%.
    assert.deepEqual([group?.low.toFixed(3), group?.high.toFixed(3)], ["0.640", "0.948"]);
    assert.equal(north?.parts.ask.verdict, "passes");
    assert.deepEqual(north?.jobs[0]?.seconds, { low: 3, high: 14 });
    assert.deepEqual(north?.jobs[0]?.typical, { ...use("0.09", "0.10"), over: 20 });
    assert.deepEqual(
      new Set(north?.tests),
      new Set([
        { by: "Civicsmith", day: "2026-12-20", grade: "confirmed" },
        { by: "Oak Watch", day: "2026-12-20", grade: "reported" },
      ]),
    );
    const garage = results.find((result) => result.name === "Garage Model");
    assert.equal(garage?.ai, null, "an AI that is not listed has no id to choose it by");
    assert.deepEqual(garage?.figures.ask[0], {
      group: "restraint",
      passed: 0,
      tried: 10,
      low: 0,
      high: garage?.figures.ask[0]?.high,
    });
    assert.equal(garage?.jobs[0]?.typical.money, null, "amounts of two currencies are not joined");
    assert.deepEqual(
      garage?.tests.map((test) => test.by),
      [null, null],
    );
    assert.equal((await made.list()).results.length, 2, "a copy reads the results and passes over their figures");
  },

  "results of two versions of the gate are neither added together nor compared": async (state) => {
    const made = await listing(state);
    const parts = (passed: number) => each<ResultGiven["parts"]["ask"]>(null, { ask: did(passed, 100) });
    value(await made.keeper.recordResult(own("run-1", { parts: parts(95), version: "gate-2" })));
    await fromTeam(made, "sealed-1", { parts: parts(20), day: from("2026-12-19") });
    const [held] = await made.results();
    assert.deepEqual([held?.figures.ask[0]?.passed, held?.tests.length], [95, 2]);
    assert.equal((await standing(made))?.standing, "listed");
  },

  // canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
  "a result counts for six months from its day, and its sealed results are then removed": async (state) => {
    const made = await listing(state);
    made.world.now = Date.UTC(2026, 7, 31, 12);
    const receipt = await fromTeam(made, "sealed-1", { day: from("2026-08-31") });
    made.world.now = Date.UTC(2027, 1, 27, 12);
    await made.service.upkeep();
    assert.equal((await made.results()).length, 1);
    assert.equal(value(await made.keeper.takeSealed({ receipt })), "sealed-1");
    made.world.now += DAY;
    await made.service.upkeep();
    assert.deepEqual(await made.results(), []);
    refused(await made.keeper.takeSealed({ receipt }), "receipt_unknown");
    assert.deepEqual([...made.files.keys()], ["list.json"]);
  },

  // canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
  "sealed results are kept as sent, once, and wait until they are recorded": async (state) => {
    const made = await listing(state);
    const receipt = await made.send("age-encryption.org/v1\nAbC+/=");
    made.world.now += 1000;
    assert.equal(await made.send("age-encryption.org/v1\nAbC+/="), receipt);
    const second = await made.send("sealed-2");
    assert.deepEqual(value(await made.keeper.waitingResults()), [
      { receipt, received: "2026-12-22T09:00:00.000Z", length: 28 },
      { receipt: second, received: "2026-12-22T09:00:01.000Z", length: 8 },
    ]);
    assert.equal(value(await made.keeper.takeSealed({ receipt })), "age-encryption.org/v1\nAbC+/=");
    refused(await made.keeper.takeSealed({ receipt: NOWHERE }), "receipt_unknown");
    refused(await listActs(made.reach, "guessed").takeSealed({ receipt }), "not_authorised");
  },

  "what is not sealed results is not received, and no more than may wait is": async (state) => {
    const made = await listing(state);
    const send = sendToService(made.reach);
    for (const sealed of ["", "naïve", "x".repeat(SEALED_MAX + 1)])
      assert.equal(await send({ what: "test_results", sealed }), false);
    for (let i = 0; i < 1000; i++) await made.send(`sealed-${i}`);
    assert.equal(await send({ what: "test_results", sealed: "one-more" }), false);
    assert.equal(value(await made.keeper.waitingResults()).length, 100);
    const [first] = value(await made.keeper.waitingResults());
    value(await made.keeper.discardSealed({ receipt: first?.receipt ?? NOWHERE }));
    assert.equal(await send({ what: "test_results", sealed: "one-more" }), true);
  },

  "a result is recorded only for a challenge this service gave, in its time, and once": async (state) => {
    const made = await listing(state);
    const asked = await askChallenge(made.reach);
    assert.ok(asked !== null);
    const { challenge } = asked;
    const receipt = await made.send("sealed-1");
    const recorded = (given: { receipt?: Sha256Hex; challenge?: string }) =>
      made.keeper.recordResult({ ...own(""), source: { kind: "team", receipt, challenge, ...given } });
    refused(await recorded({ receipt: NOWHERE }), "receipt_unknown");
    refused(await recorded({ challenge: "made-up" }), "challenge_unknown");
    refused(
      await recorded({ challenge: challenge.replace(/.$/, (last) => (last === "0" ? "1" : "0")) }),
      "challenge_unknown",
    );
    value(await recorded({}));
    value(await recorded({}));
    refused(await recorded({ receipt: await made.send("sealed-2") }), "challenge_used");
    assert.equal((await made.results())[0]?.tests.length, 1);

    made.world.now = Date.parse(asked.expires) + 1;
    refused(await recorded({ receipt: await made.send("sealed-3") }), "challenge_late");
    const after = await askChallenge(made.reach);
    made.world.now -= DAY;
    const early = await made.send("sealed-4");
    refused(await recorded({ receipt: early, challenge: after?.challenge ?? "" }), "challenge_late");
  },

  "a result is held to its form": async (state) => {
    const made = await listing(state);
    const wrong: readonly (readonly [string, Partial<ResultGiven>])[] = [
      ["day", { day: from<Day>("2026-12-23") }],
      ["day", { day: from<Day>("2026-02-30") }],
      ["team", { team: "Oak Watch" }],
      ["parts.ask.groups", { parts: each<ResultGiven["parts"]["ask"]>(null, { ask: did(11, 10) }) }],
      ["jobs", { jobs: [{ job: "one", seconds: { low: 2, high: 1 }, typical: use("1", "2") }] }],
      ["typical.ask", { typical: { ...each(null), ask: { over: 1 } as never } }],
      ["source.run", { source: { kind: "civicsmith" } as never }],
      ["transcript", { transcript: "what the AI said" } as never],
    ];
    for (const [at, given] of wrong)
      refused(await made.keeper.recordResult(own("run-1", given)), "arguments_malformed", at);
    assert.deepEqual(await made.results(), []);
  },

  "a source recorded again takes the place of what was recorded of it": async (state) => {
    const made = await listing(state);
    value(await made.keeper.recordResult(own("run-1")));
    const parts = each<ResultGiven["parts"]["ask"]>(null, { ask: did(85, 100) });
    value(await made.keeper.recordResult(own("run-1", { parts })));
    const [held] = await made.results();
    assert.deepEqual([held?.tests.length, held?.figures.ask[0]?.passed, held?.figures.draft.length], [1, 85, 0]);
  },

  "discarded sealed results are gone with their result, and are not kept when sent again": async (state) => {
    const made = await listing(state);
    const receipt = await fromTeam(made, "sealed-1");
    made.world.holds = false;
    refused(await made.keeper.discardSealed({ receipt }), "files_unavailable");
    refused(await made.keeper.takeSealed({ receipt }), "files_unavailable");
    made.world.holds = true;
    value(await made.keeper.discardSealed({ receipt }));
    assert.deepEqual(await made.results(), []);
    refused(await made.keeper.discardSealed({ receipt }), "receipt_unknown");
    await made.send("sealed-1");
    assert.deepEqual([...made.files.keys()], ["list.json"]);
    assert.deepEqual(value(await made.keeper.waitingResults()), []);
  },

  "a team's name is taken off its result at its asking": async (state) => {
    const made = await listing(state);
    const receipt = await fromTeam(made, "sealed-1", { team: "Oak Watch" });
    assert.equal((await made.results())[0]?.tests[0]?.by, "Oak Watch");
    refused(await made.keeper.withdrawName({ receipt: NOWHERE }), "receipt_unknown");
    value(await made.keeper.withdrawName({ receipt }));
    assert.equal((await made.results())[0]?.tests[0]?.by, null);
  },

  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  "counts add up by AI and day, and move no standing": async (state) => {
    const made = await listing(state);
    const send = sendToService(made.reach);
    type Counts = Extract<Parameters<SendToService>[0], { what: "counts" }>["counts"][number];
    const count = (given: Partial<Counts> = {}): Counts => ({
      ai: NORTH,
      day: from("2026-12-21"),
      calls: 10,
      errors: 2,
      refusals: 1,
      otherModel: 10,
      ...given,
    });
    const passedOver = [
      count({ ai: from("unheard-of") }),
      count({ day: from("2026-12-22") }),
      count({ day: from("2026-10-01") }),
    ];
    assert.equal(await send({ what: "counts", counts: [count(), ...passedOver] }), true);
    assert.equal(await send({ what: "counts", counts: [count({ calls: 5, otherModel: 0 })] }), true);
    assert.equal(await send({ what: "counts", counts: [count(), count({ errors: 11 })] }), false);
    assert.equal(await send({ what: "counts", counts: [{ ...count(), team: "Oak Watch" } as Counts] }), false);
    const days = { from: from<Day>("2026-10-01"), to: from<Day>("2026-12-31") };
    const sum = { ai: NORTH, day: "2026-12-21", calls: 15, errors: 4, refusals: 2, otherModel: 10 };
    assert.deepEqual(value(await made.keeper.sharedCounts(days)), [sum]);
    await made.service.upkeep();
    assert.equal((await standing(made))?.standing, "listed");
  },

  "a list the file store did not take is served by the next upkeep, and so is one that was lost": async (state) => {
    const made = await listing(state);
    const first = (await made.list()).number;
    made.world.holds = false;
    const entry = { of: "ai", id: NORTH } as const;
    const marked = value(await made.keeper.mark({ entry, standing: "watch", because: "answers_changed" }));
    assert.deepEqual(marked, { number: first, waits: "files_unavailable" });
    made.world.holds = true;
    await made.service.upkeep();
    assert.equal((await standing(made))?.standing, "watch");
    made.files.clear();
    await made.service.upkeep();
    assert.equal((await standing(made))?.standing, "watch");
  },

  "two changes at once leave the newer list served, whichever file is written last": async (state) => {
    const made = await listing(state);
    const entry = { of: "ai", id: NORTH } as const;
    // The first change's file is held up until the second change is served.
    made.world.onPut = async () => {
      value(await made.keeper.mark({ entry, standing: "retired", because: "provider_retires_it" }));
    };
    value(await made.keeper.mark({ entry, standing: "watch", because: "answers_changed" }));
    assert.equal((await standing(made))?.standing, "retired");
    assert.equal(value(await made.keeper.state()).number, (await made.list()).number);
  },

  "results too many for one list leave out the longest untested, never a listed AI": async (state) => {
    const made = await listing(state);
    const groups = Array.from({ length: 1500 }, (_, i) => ({ group: `group-${i}`, passed: 1, tried: 1 }));
    const big = each<ResultGiven["parts"]["ask"]>({ groups, limits: [] });
    for (const [index, day] of ["2026-12-01", "2026-12-02"].entries())
      value(
        await made.keeper.recordResult(
          own(`run-${index}`, { ai: from(`other-${index}`), name: `Other ${index}`, day: from(day), parts: big }),
        ),
      );
    assert.deepEqual(
      (await made.results()).map((result) => result.name),
      ["Other 1"],
    );
    assert.equal((await made.list()).ais.length, 1);
    assert.equal(value(await made.keeper.state()).resultsLeftOut, 1);
  },

  "an unknown path or act, or an argument that is no JSON, is refused, and an unanswering service is said to be":
    async (state) => {
      const made = await listing(state);
      const { address, fetch } = made.reach;
      const codeOf = async (path: string, init: RequestInit = {}) => {
        const response = await fetch(`${address}${path}`, { method: "POST", ...init });
        return [response.status, ((await response.json()) as { code: string }).code];
      };
      const headers = { authorization: "Bearer bob-credential-drawn-at-random" };
      assert.deepEqual(await codeOf("/ai/else"), [404, "route_unknown"]);
      assert.deepEqual(await codeOf(`${AI_LIST_ROUTES.acts}toString`, { headers }), [404, "route_unknown"]);
      assert.deepEqual(await codeOf(`${AI_LIST_ROUTES.acts}mark`, { headers, body: "{" }), [
        400,
        "arguments_malformed",
      ]);
      const silent = { address, fetch: async () => Promise.reject(new Error("no route to host")) };
      refused(await listActs(silent, "any").state(), "service_unreachable");
      assert.equal(await askChallenge(silent), null);
      assert.equal(await listSource(silent)(), null);
      assert.equal(await sendToService(silent)({ what: "counts", counts: [] }), false);
    },
});
