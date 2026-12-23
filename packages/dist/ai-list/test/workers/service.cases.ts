import assert from "node:assert/strict";
import { AI_PARTS } from "@civicsmith/found-ai-gate";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  append,
  bindPackage,
  declareTable,
  openStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  type Row,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  transact,
} from "@civicsmith/kernel-store";
import type { AiId, Day, ListedForm, ListedStanding, SendToService } from "@civicsmith/slice-ai-accounts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { AI_LIST_ROUTES, askChallenge, listActs, listSource, SEALED_MAX, sendToService } from "../../contract.ts";
import { TABLES } from "../../src/tables.ts";
import {
  ai,
  allAtEighty,
  askedBy,
  type Bench,
  bench,
  type Changed,
  DAY,
  did,
  each,
  ends,
  facts,
  from,
  KEYS,
  listing,
  MARKS,
  measured,
  NORTH,
  NOT_READ,
  own,
  plan,
  refused,
  SOUTH,
  southAi,
  type Tried,
  VERSION,
  value,
} from "./support.ts";

const NOWHERE = "0".repeat(64) as Sha256Hex;

const standing = async (made: Bench, id: AiId = NORTH): Promise<ListedStanding | undefined> =>
  (await made.list()).ais.find((held) => held.ai === id)?.standing;

/** Sends sealed results made for a new challenge, and records what was found in them. */
async function fromTeam(made: Bench, sealed: string, given: Changed = {}): Promise<Sha256Hex> {
  const asked = await askChallenge(made.reach);
  assert.ok(asked !== null);
  const receipt = await made.send(sealed);
  const source = { kind: "team", receipt, challenge: asked.challenge } as const;
  value(await made.keeper.recordResult(own(sealed, { source, answeredAs: [], ...given })));
  return receipt;
}

type Tables = { readonly [T in "fact" | "move" | "result" | "sealed"]: TableDeclaration };
/** Writes rows into the tables as the first release made them, a statement each, or a row for a table only added to. */
function asBefore(state: DurableObjectState, rows: (tables: Tables) => readonly (Statement | Row)[]): void {
  const clock = { now: () => Date.UTC(2026, 11, 20) };
  const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
  const store = value(openStore(state.storage, value(parseStoreName("ai-list")), clock, randomness));
  const tables = TABLES.map((table) => value(declareTable({ ...table, migrations: table.migrations.slice(0, 1) })));
  const name = value(parsePackageName("@civicsmith/dist-ai-list"));
  const before = value(bindPackage(store, { name, scope: "head", tables, idKinds: [], dependsOn: [] }));
  const by = { producedBy: { component: name, version: "0" }, actor: value(parseActor("keeper")) };
  const byName = Object.fromEntries(tables.map((table) => [String(table.name), table])) as unknown as Tables;
  value(
    transact(before, by, (tx) => {
      for (const row of rows(byName))
        value<unknown, string>("move" in row ? append(tx, byName.move, row) : run(tx, row as Statement));
      return { ok: true, value: true } as const;
    }),
  );
}
const insert = (fact: TableDeclaration, of: string, id: string, place: number, stated: object): Statement =>
  sql`INSERT INTO ${fact} (of, id, place, fact) VALUES (${of}, ${id}, ${place}, ${JSON.stringify(stated)})`;

/** The parts a test tried. */
const only = (tried: Tried): Tried => tried;

/** Names of three bytes to the character: few characters, and long as they are kept and sent. */
const wideNames = (count: number) => Array.from({ length: count }, (_, i) => `${"\u6f22".repeat(150)}${i}`);

/** A use of an AI, for a job's or a part's typical cost. */
const use = (low: string, high: string, currency = "USD") => ({
  calls: { low: 1, high: 4 },
  tokens: { low: 100, high: 900 },
  money: { low: { amount: low, currency }, high: { amount: high, currency } },
  over: 10,
});

/** One standard job of each name, all alike. */
const jobs = (names: readonly string[]) =>
  names.map((job) => ({ job, seconds: { low: 1, high: 2 }, typical: use("0.01", "0.02") }));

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

  "what is stated is answered as it was set, candidates with it, to those who keep the list alone": async (state) => {
    const made = await bench(state);
    assert.deepEqual(value(await made.keeper.statedFacts()), { providers: [], plans: [], ais: [] });
    value(await made.keeper.setFacts(facts()));
    assert.deepEqual(value(await made.keeper.statedFacts()), facts());
    refused(await listActs(made.reach, "guessed").statedFacts(), "not_authorised");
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

  "the state says that a release holds the key": async (state) => {
    const made = await bench(state, { isShipped: true });
    assert.deepEqual(value(await made.keeper.state()).listKey, { line: made.line, isShipped: true });
  },

  "facts are held to the list's own form, and nobody states a standing or a result": async (state) => {
    const made = await bench(state);
    refused(await made.keeper.setFacts(facts({ plans: [] })), "arguments_malformed", `ais.${NORTH}.plans`);
    const moving = ai({ model: "north-large-latest" });
    refused(await made.keeper.setFacts(facts({ ais: [moving] })), "arguments_malformed", "ais[0].model");
    const strange = plan({ kind: "barter" as never });
    refused(await made.keeper.setFacts(facts({ plans: [strange] })), "arguments_malformed", "plans[0].kind");
    const passed = { ...ai(), forms: [] };
    refused(await made.keeper.setFacts(facts({ ais: [passed] })), "arguments_malformed", "ais[0].forms");
    const long = ai(askedBy({ settings: { search: { known: false }, long: "x".repeat(1_000_000) } }));
    refused(await made.keeper.setFacts(facts({ ais: [long] })), "list_too_long");
    const wide = ai(askedBy({ settings: { search: { known: false }, wide: "\u6f22".repeat(300_000) } }));
    refused(await made.keeper.setFacts(facts({ ais: [wide] })), "list_too_long");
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

  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  "a test of one version is never another's, even under one id": async (state) => {
    const made = await listing(state);
    const old = { ai: SOUTH, name: "South One", model: "south-one-1.4", answeredAs: ["south-one-1.4"] };
    value(await made.keeper.recordResult(own("run-1", old)));
    const next = ai({ ai: SOUTH, name: "South One", model: "south-one-2.0", answersAs: [] });
    value(await made.keeper.setFacts(facts({ ais: [ai(), next] })));
    refused(await made.keeper.recordResult(own("run-2", old)), "version_differs");
    value(await made.bob.admitAi({ ai: SOUTH, model: "south-one-2.0" }));
    const listed = (await made.list()).ais.find((held) => held.ai === SOUTH);
    assert.equal(listed?.forms[0]?.parts.ask.verdict, "not_tested");
    value(await made.keeper.recordResult(own("run-3", { ...old, model: next.model, answeredAs: [next.model] })));
    assert.deepEqual(
      (await made.results()).map((result) => [result.ai, result.parts.ask.figures.restraint?.of]),
      [
        [SOUTH, 100],
        [null, 100],
      ],
    );
  },

  // canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
  "a plan may be left out of the facts until a list named it, and not after": async (state) => {
    const made = await bench(state);
    const extra = plan({ plan: from("extra") });
    value(await made.keeper.setFacts(facts({ plans: [plan(), plan({ plan: from("typo") })] })));
    value(await made.keeper.setFacts(facts({ plans: [plan(), extra] })));
    value(await made.bob.admitAi({ ai: NORTH, model: VERSION }));
    refused(await made.keeper.setFacts(facts()), "published_plan_left_out", "extra");
    assert.equal((await made.list()).plans.length, 2);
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

  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  "Bob is told once of a mark while another act runs, and one message that fails holds up no other": async (state) => {
    const made = await listing(state);
    const entry = { of: "ai", id: NORTH } as const;
    made.world.onTell = () => made.service.upkeep();
    value(await made.keeper.mark({ entry, standing: "watch", because: "answers_changed" }));
    assert.equal(made.told.length, 1);
    made.world.hears = ({ of }) => of === "ai";
    const onPlan = { of: "plan", id: KEYS } as const;
    value(await made.keeper.mark({ entry: onPlan, standing: "watch", because: "provider_retires_it" }));
    value(await made.keeper.mark({ entry, standing: "lapsed", because: "errors_reported" }));
    assert.deepEqual(
      made.told.map((mark) => mark.standing),
      ["watch", "lapsed"],
    );
    assert.equal(value(await made.keeper.state()).untold, 1);
  },

  // canon:89h4n5 — Civicsmith keeps the list of AIs, and adding an AI to it or bringing one back is Bob's decision
  "what stood when Bob brought an AI back marks it no more, and what is new does": async (state) => {
    const made = await listing(state);
    const parts = (passed: number) =>
      only({
        ask: did(passed, 100),
        draft: did(passed, 100),
        check: did(passed, 100),
      });
    value(await made.keeper.recordResult(own("run-1", { parts: parts(95) })));
    await fromTeam(made, "sealed-1", { parts: parts(40) });
    assert.equal((await standing(made))?.because, "team_results_differ");
    value(await made.bob.admitAi({ ai: NORTH, model: VERSION }));
    assert.equal((await standing(made))?.standing, "listed");
    const failing = { day: from<Day>("2026-12-21"), parts: parts(10), answeredAs: ["north-small"] };
    value(await made.keeper.recordResult(own("run-2", failing)));
    assert.equal((await standing(made))?.standing, "lapsed");
    value(await made.bob.admitAi({ ai: NORTH, model: VERSION }));
    assert.equal((await standing(made))?.standing, "listed");

    // An end the keeper marked, and then stated, is the reason Bob brought it back over.
    const entry = { of: "ai", id: NORTH } as const;
    value(await made.keeper.mark({ entry, standing: "retired", because: "provider_retires_it" }));
    value(await made.keeper.setFacts(facts({ ais: [ai({ endsOn: ends("2027-03-01") })] })));
    value(await made.bob.admitAi({ ai: NORTH, model: VERSION }));
    assert.equal((await standing(made))?.standing, "listed");
    made.world.now = Date.UTC(2027, 2, 1);
    await made.service.upkeep();
    assert.equal((await standing(made))?.standing, "retired");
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
    // Asked through an adapter none of its plans uses, whatever answered says nothing of it.
    value(await made.keeper.recordResult(own("run-0", { adapter: "another", answeredAs: ["north-small"] })));
    assert.equal((await standing(made))?.standing, "listed");
    value(await made.keeper.recordResult(own("run-2", { answeredAs: ["north-small"] })));
    assert.equal((await standing(made))?.because, "another_model_answered");
  },

  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  "a part that fails a new test marks the AI watch, and lapsed where no part passes any more": async (state) => {
    const made = await listing(state);
    value(await made.keeper.recordResult(own("run-1")));
    const failing = only({ ask: did(10, 100) });
    value(await made.keeper.recordResult(own("run-2", { day: from("2026-12-21"), parts: failing })));
    const held = await standing(made);
    assert.deepEqual([held?.standing, held?.because], ["watch", "failed_retest"]);
    value(await made.bob.admitAi({ ai: NORTH, model: VERSION }));
    assert.equal((await standing(made))?.standing, "listed", "the same evidence marks an AI once");
    const rest = only({ draft: did(10, 100) });
    value(await made.keeper.recordResult(own("run-3", { day: from("2026-12-22"), parts: rest })));
    assert.equal((await standing(made))?.standing, "lapsed");
  },

  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  "a test recorded after a later one of other parts is judged all the same": async (state) => {
    const made = await listing(state);
    const one = (part: "ask" | "check", passed: number) => only({ [part]: did(passed, 100) });
    value(await made.keeper.recordResult(own("run-1", { day: from("2026-12-19"), parts: one("ask", 95) })));
    value(await made.keeper.recordResult(own("run-2", { day: from("2026-12-21"), parts: one("check", 95) })));
    value(await made.keeper.recordResult(own("run-3", { parts: one("ask", 10) })));
    assert.equal((await standing(made))?.because, "failed_retest");
    value(await made.bob.admitAi({ ai: NORTH, model: VERSION }));
    value(await made.keeper.recordResult(own("run-4", { parts: one("ask", 10), answeredAs: ["north-small"] })));
    assert.equal((await standing(made))?.because, "another_model_answered");
  },

  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  "teams' figures wholly apart from Civicsmith's own mark an AI watch, and near ones do not": async (state) => {
    const made = await listing(state);
    value(await made.keeper.recordResult(own("run-1")));
    const teams = (passed: number) => ({ parts: only({ ask: did(passed, 100) }) });
    await fromTeam(made, "sealed-1", teams(90));
    assert.equal((await standing(made))?.standing, "listed");
    await fromTeam(made, "sealed-2", teams(40));
    assert.equal((await standing(made))?.because, "team_results_differ");
  },

  // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
  "an AI's parts are as Civicsmith's own newest test of each found them, never as teams' did": async (state) => {
    const made = await listing(state);
    await fromTeam(made, "sealed-1", { parts: only({ check: did(99, 100) }) });
    const parts = { ask: did(95, 100, ["long_text"]), draft: did(10, 100), explore: did(100, 100) };
    const typical = { ...each(null), ask: use("0.01", "0.05") };
    value(await made.keeper.recordResult(own("run-1", { parts: only(parts), typical })));
    const newer = only({ draft: did(90, 100) });
    value(await made.keeper.recordResult(own("run-2", { day: from("2026-12-21"), version: "gate-2", parts: newer })));
    const [held] = (await made.list()).ais;
    const { ask, draft } = held?.forms[0]?.parts ?? {};
    const marks = "marks of the tests";
    assert.deepEqual(
      [ask?.verdict, ask?.limits, ask?.tested],
      ["passes_with_limits", ["long_text"], { version: "gate-1", marks, day: "2026-12-20" }],
    );
    assert.deepEqual([draft?.verdict, draft?.tested], ["passes", { version: "gate-2", marks, day: "2026-12-21" }]);
    const explore = held?.forms[0]?.parts.explore;
    assert.deepEqual([explore?.verdict, explore?.because], ["not_rated", "no_mark"]);
    assert.equal(held?.forms[0]?.parts.check.verdict, "not_tested");
    assert.deepEqual(held?.forms[0]?.typical.ask, use("0.01", "0.05"));
  },

  // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  "an AI asked in two forms has a result for each, neither joined with the other nor judged against it": async (
    state,
  ) => {
    const made = await bench(state);
    const inTwo = {
      plans: [plan({ ways: ["key", "reference"], unattended: [{ ...NOT_READ, ways: ["key", "reference"] }] })],
      ais: [ai(askedBy({}, { name: "south" }))],
    };
    value(await made.keeper.setFacts(facts(inTwo)));
    value(await made.bob.admitAi({ ai: NORTH, model: VERSION }));
    const asked = (adapter: string, passed: number) => ({ adapter, parts: only({ ask: did(passed, 100) }) });
    const found = async () =>
      (await made.list()).ais[0]?.forms.map(({ adapter, parts }) => [
        adapter,
        parts.ask.verdict,
        parts.ask.figures.restraint?.met,
      ]);
    value(await made.keeper.recordResult(own("run-1", asked("north", 95))));
    assert.deepEqual(await found(), [
      ["north", "passes", 95],
      ["south", "not_tested", undefined],
    ]);
    // Failing in the other form is no failed test of this one, nor do teams' figures there differ from it.
    value(await made.keeper.recordResult(own("run-2", { ...asked("south", 10), day: from("2026-12-21") })));
    await fromTeam(made, "sealed-1", asked("south", 12));
    assert.deepEqual(await found(), [
      ["north", "passes", 95],
      ["south", "not_suitable", 10],
    ]);
    assert.equal((await standing(made))?.standing, "listed");
    assert.deepEqual(
      (await made.results()).map(({ adapter, parts, tests }) => [
        adapter,
        parts.ask.figures.restraint?.of,
        tests.length,
      ]),
      [
        ["south", 200, 2],
        ["north", 100, 1],
      ],
    );
    await fromTeam(made, "sealed-2", asked("north", 20));
    assert.equal((await standing(made))?.because, "team_results_differ");
  },

  // canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
  // canon:npzxaq — Results other teams sent
  "results of one AI combine into its figures, listed or not, each with who tested it and its grade": async (state) => {
    const made = await listing(state);
    const parts = (passed: number, tried: number) => only({ ask: did(passed, tried) });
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
    const figure = north?.parts.ask.figures.restraint;
    assert.deepEqual([figure?.met, figure?.of], [17, 20]);
    // The Wilson interval of 17 in 20 at 95%.
    assert.deepEqual([figure?.low.toFixed(3), figure?.high.toFixed(3)], ["0.640", "0.948"]);
    assert.equal(north?.parts.ask.verdict, "passes");
    assert.deepEqual(north?.jobs[0]?.seconds, { low: 3, high: 14 });
    assert.deepEqual(north?.jobs[0]?.typical, { ...use("0.09", "0.10"), over: 20 });
    assert.deepEqual(
      new Set(north?.tests),
      new Set([
        { by: "Civicsmith", nameUnchecked: false, day: "2026-12-20", grade: "confirmed" },
        { by: null, nameUnchecked: true, day: "2026-12-20", grade: "reported" },
      ]),
    );
    const garage = results.find((result) => result.name === "Garage Model");
    assert.equal(garage?.ai, null, "an AI that is not listed has no id to choose it by");
    const none = garage?.parts.ask.figures.restraint;
    assert.deepEqual([none?.met, none?.of, none?.low, garage?.parts.ask.verdict], [0, 10, 0, "not_suitable"]);
    assert.equal(garage?.jobs[0]?.typical.money, null, "amounts of two currencies are not joined");
    assert.deepEqual(
      garage?.tests.map((test) => [test.by, test.nameUnchecked]),
      [
        [null, false],
        [null, false],
      ],
      "neither asked to be named",
    );
    assert.deepEqual((await made.list()).results, results, "a copy reads the results as they were made");
  },

  "results of two versions of the gate are neither added together nor compared": async (state) => {
    const made = await listing(state);
    const parts = (passed: number) => only({ ask: did(passed, 100) });
    value(await made.keeper.recordResult(own("run-1", { parts: parts(95), version: "gate-2" })));
    await fromTeam(made, "sealed-1", { parts: parts(20), day: from("2026-12-19") });
    const [held] = await made.results();
    assert.deepEqual([held?.parts.ask.figures.restraint?.met, held?.tests.length], [95, 2]);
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

  // canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
  "an AI's verdicts keep their figures after its test counts no more among results": async (state) => {
    const made = await listing(state);
    value(await made.keeper.recordResult(own("run-1")));
    made.world.now = Date.UTC(2027, 7, 1);
    await made.service.upkeep();
    assert.deepEqual(await made.results(), []);
    const { ais } = await made.list();
    const { ask, check } = (ais[0]?.forms[0] as ListedForm).parts;
    const { restraint: figure } = ask.figures;
    assert.deepEqual([ask.verdict, figure?.met, figure?.of], ["passes", 95, 100]);
    // The Wilson interval of 95 in 100 at 95%.
    assert.deepEqual([figure?.low.toFixed(3), figure?.high.toFixed(3)], ["0.888", "0.978"]);
    assert.deepEqual(check.figures, {});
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

  "sealed results the file store did not take are received when sent again, and what never arrived is cleared": async (
    state,
  ) => {
    const made = await listing(state);
    const send = sendToService(made.reach);
    made.world.holds = false;
    assert.equal(await send({ what: "test_results", sealed: "sealed-1" }), false);
    assert.equal(await send({ what: "test_results", sealed: "sealed-2" }), false);
    made.world.holds = true;
    assert.deepEqual(value(await made.keeper.waitingResults()), []);
    const receipt = await made.send("sealed-1");
    assert.equal(value(await made.keeper.takeSealed({ receipt })), "sealed-1");

    // Sealed results sent again while the sweep of their first arrival is still removing its file.
    made.world.now += DAY;
    made.world.onDelete = async () => {
      await made.send("sealed-2");
    };
    await made.service.upkeep();
    const kept = value(await made.keeper.waitingResults());
    assert.equal(kept.length, 2);
    for (const held of kept)
      assert.equal(value(await made.keeper.takeSealed({ receipt: held.receipt })).length, held.length);
    assert.equal(made.files.size, 3);
  },

  "what is not sealed results is not received, and no more than may wait is": async (state) => {
    const made = await listing(state);
    const send = sendToService(made.reach);
    for (const sealed of ["", "naïve", "x".repeat(SEALED_MAX + 1)])
      assert.equal(await send({ what: "test_results", sealed }), false);
    for (let i = 0; i < 1000; i++) await made.send(`sealed-${i}`);
    assert.equal(await send({ what: "test_results", sealed: "one-more" }), false);
    const waiting = value(await made.keeper.waitingResults());
    assert.equal(waiting.length, 100);
    const [first] = waiting;
    const seen = new Set(waiting.map((held) => held.receipt));
    for (let last = waiting.at(-1); last !== undefined; ) {
      const next = value(await made.keeper.waitingResults({ receipt: last.receipt }));
      for (const { receipt } of next) seen.add(receipt);
      last = next.at(-1);
    }
    assert.equal(seen.size, 1000);
    refused(await made.keeper.waitingResults({ receipt: NOWHERE }), "receipt_unknown");
    value(await made.keeper.discardSealed({ receipt: first?.receipt ?? NOWHERE }));
    assert.equal(await send({ what: "test_results", sealed: "one-more" }), true);
  },

  "giving a challenge leaves nothing stored": async (state) => {
    const made = await listing(state);
    const { sql } = state.storage;
    const rows = () =>
      sql
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf\\_%' ESCAPE '\\'")
        .toArray()
        .map(({ name }) => [name, sql.exec(`SELECT COUNT(*) AS n FROM "${name}"`).one().n]);
    // The first draws the secret that marks them all.
    await askChallenge(made.reach);
    const before = rows();
    assert.ok((await askChallenge(made.reach)) !== null);
    assert.deepEqual(rows(), before);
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

  "a challenge stays used after its result is discarded or recorded again under another": async (state) => {
    const made = await listing(state);
    const challenge = async () => (await askChallenge(made.reach))?.challenge ?? "";
    const [first, second] = [await challenge(), await challenge()];
    const recorded = (receipt: Sha256Hex, given: string) =>
      made.keeper.recordResult({ ...own(""), source: { kind: "team", receipt, challenge: given } });
    const receipt = await made.send("sealed-1");
    const other = await made.send("sealed-2");
    value(await recorded(receipt, first));
    value(await recorded(receipt, second));
    refused(await recorded(other, first), "challenge_used");
    value(await made.keeper.discardSealed({ receipt }));
    refused(await recorded(other, first), "challenge_used");
    refused(await recorded(other, second), "challenge_used");
  },

  "a result is held to its form": async (state) => {
    const made = await listing(state);
    const wrong: readonly (readonly [string, Changed])[] = [
      ["day", { day: from<Day>("2026-12-23") }],
      ["day", { day: from<Day>("2026-02-30") }],
      ["team", { team: "Oak Watch" }],
      ["measure.parts.ask.figures.answer_shape.met", { parts: only({ ask: did(11, 10) }) }],
      ["jobs", { jobs: [{ job: "one", seconds: { low: 2, high: 1 }, typical: use("1", "2") }] }],
      ["typical.ask", { typical: { ...each(null), ask: { over: 1 } as never } }],
      ["measure.parts.ask.figures.answer_shape.of", { parts: only({ ask: did(1, 2 ** 40) }) }],
      ["jobs", { jobs: [{ job: "one", seconds: { low: 1, high: 1 }, typical: { ...use("1", "2"), over: 2 ** 40 } }] }],
      ["measure", { measure: null as never }],
      ["measure.partial", { measure: measured("one", { ask: did(1, 1) }, { partial: true }) }],
      ["", { answeredAs: wideNames(3000) }],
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
    const parts = only({ ask: did(85, 100) });
    value(await made.keeper.recordResult(own("run-1", { parts })));
    const [held] = await made.results();
    assert.deepEqual(
      [held?.tests.length, held?.parts.ask.figures.restraint?.met, held?.parts.draft.verdict],
      [1, 85, "not_tested"],
    );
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

  // canon:npzxaq — Results other teams sent
  "a team's name is shown on its result only once Bob says that it was checked with that team, and who and when is kept":
    async (state) => {
      const made = await listing(state);
      const challenge = (await askChallenge(made.reach))?.challenge ?? "";
      const shown = async () => {
        const tests = (await made.results()).flatMap((result) => result.tests);
        return tests.map((test) => [test.by, test.nameUnchecked]);
      };
      const receipt = await fromTeam(made, "sealed-1", { team: "Oak Watch" });
      const unnamed = await fromTeam(made, "sealed-2", { day: from("2026-12-19") });
      assert.deepEqual(
        await shown(),
        [
          [null, true],
          [null, false],
        ],
        "the result is there at once, without the name",
      );
      assert.deepEqual((await made.list()).results, await made.results(), "a copy reads which it is");
      const claimed = { receipt, team: "Oak Watch", ai: NORTH, name: "North Large", day: "2026-12-20" };
      assert.deepEqual(value(await made.keeper.claimedNames()), [{ ...claimed, checked: null }]);
      const check = { receipt, team: "Oak Watch" };
      refused(await made.keeper.checkName(check), "not_authorised");
      refused(await made.bob.checkName({ ...check, receipt: NOWHERE }), "receipt_unknown");
      refused(await made.bob.checkName({ ...check, team: "Elm Watch" }), "name_differs");
      refused(await made.bob.checkName({ ...check, receipt: unnamed }), "name_differs");
      const at = new Date(made.world.now).toISOString();
      value(await made.bob.checkName(check));
      assert.deepEqual(await shown(), [
        ["Oak Watch", false],
        [null, false],
      ]);
      made.world.now += 60_000;
      value(await made.bob.checkName(check));
      const kept = [{ ...claimed, checked: { by: "bob", at } }];
      assert.deepEqual(value(await made.keeper.claimedNames()), kept, "the first check stands");
      // Recorded again under its own name it stays checked; under another it waits for a check of that one.
      const again = async (team: string) =>
        value(
          await made.keeper.recordResult({
            ...own(""),
            source: { kind: "team", receipt, challenge },
            team,
          }),
        );
      await again("Oak Watch");
      assert.deepEqual((await shown())[0], ["Oak Watch", false]);
      await again("Civicsmith");
      assert.deepEqual((await shown())[0], [null, true]);
      assert.equal(value(await made.keeper.claimedNames())[0]?.checked, null);
    },

  "a team's name is taken off its result at its asking": async (state) => {
    const made = await listing(state);
    const receipt = await fromTeam(made, "sealed-1", { team: "Oak Watch" });
    value(await made.bob.checkName({ receipt, team: "Oak Watch" }));
    assert.equal((await made.results())[0]?.tests[0]?.by, "Oak Watch");
    refused(await made.keeper.withdrawName({ receipt: NOWHERE }), "receipt_unknown");
    value(await made.keeper.withdrawName({ receipt }));
    assert.equal((await made.results())[0]?.tests[0]?.by, null);
    const asked = await askChallenge(made.reach);
    const source = { kind: "team", receipt, challenge: asked?.challenge ?? "" } as const;
    value(await made.keeper.recordResult({ ...own(""), source, team: "Oak Watch" }));
    assert.equal((await made.results())[0]?.tests[0]?.by, null, "recorded again, it stays off");
    refused(await made.bob.checkName({ receipt, team: "Oak Watch" }), "name_differs");
    assert.deepEqual(value(await made.keeper.claimedNames()), []);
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
    const altered = (made.files.get("list.json") ?? "").replace("North Large", "South Large");
    made.files.set("list.json", altered);
    assert.equal(value(await made.keeper.state()).waits, null);
    assert.equal((await made.list()).ais[0]?.name, "North Large");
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

  "a newer list that could not be served is served by the older change still under way": async (state) => {
    const made = await listing(state);
    const entry = { of: "ai", id: NORTH } as const;
    made.world.onPut = async () => {
      made.world.holds = false;
      const newer = value(await made.keeper.mark({ entry, standing: "retired", because: "provider_retires_it" }));
      assert.equal(newer.waits, "files_unavailable");
      made.world.holds = true;
    };
    value(await made.keeper.mark({ entry, standing: "watch", because: "answers_changed" }));
    assert.equal((await standing(made))?.standing, "retired");
  },

  // canon:qwxs1r — The latest catalog is reachable at all times, whatever the software release schedule
  "a list is measured as a copy measures it, and results it has no room for hold no mark back": async (state) => {
    const made = await listing(state);
    for (const index of [0, 1]) {
      const id = `other-${index}`;
      value(await made.keeper.recordResult(own(id, { ai: from(id), name: id, jobs: jobs(wideNames(1400)) })));
    }
    assert.ok(new TextEncoder().encode((await made.signed()).text).length <= 1_900_000);
    assert.equal((await made.results()).length, 1);
    // What teams found leaves less room for, and never holds back, a mark.
    const entry = { of: "ai", id: NORTH } as const;
    value(await made.keeper.mark({ entry, standing: "retired", because: "provider_retires_it" }));
    assert.equal((await standing(made))?.standing, "retired");
  },

  "what every part of an AI was found to do in one form takes the list some 10 kB": async (state) => {
    const made = await listing(state);
    const every = only(Object.fromEntries(AI_PARTS.map((part) => [part, did(97, 101)])));
    value(await made.keeper.recordResult(own("run-1", { parts: every })));
    const [listed] = (await made.list()).ais;
    assert.ok(JSON.stringify(listed?.forms[0]?.parts).length < 10_000);
  },

  "tests that together name more jobs than a copy reads are refused, and the list goes on": async (state) => {
    const made = await listing(state);
    const some = (from: number) => ({ jobs: jobs(Array.from({ length: 3000 }, (_, i) => `job-${from + i}`)) });
    await fromTeam(made, "sealed-1", some(0));
    const receipt = await made.send("sealed-2");
    const challenge = (await askChallenge(made.reach))?.challenge ?? "";
    const second = own("sealed-2", { source: { kind: "team", receipt, challenge } });
    refused(await made.keeper.recordResult({ ...second, ...some(3000) }), "list_too_long");
    assert.equal((await made.results())[0]?.tests.length, 1);
    value(await made.keeper.recordResult(second));
    assert.equal((await made.results())[0]?.tests.length, 2);
  },

  "results too many for one list leave out the longest untested, never a listed AI": async (state) => {
    const made = await listing(state);
    const record = async (id: string, name: string, day: string, count: number) =>
      value(
        await made.keeper.recordResult(
          own(`run-${id}`, { ai: from(id), name, day: from(day), jobs: jobs(wideNames(count)) }),
        ),
      );
    await record("other-0", "Other 0", "2026-12-01", 1400);
    await record("other-1", "Other 1", "2026-12-02", 1400);
    const named = async () => (await made.results()).map((result) => result.name);
    assert.deepEqual(await named(), ["Other 1"]);
    assert.equal((await made.list()).ais.length, 1);
    assert.equal(value(await made.keeper.state()).resultsLeftOut, 1);
    // Two tests of one AI, which together are longer than any list.
    await record("other-2", "Other 2", "2026-12-20", 1400);
    const more = wideNames(1400).map((name) => `${name}-again`);
    value(await made.keeper.recordResult(own("run-more", { ai: from("other-2"), name: "Other 2", jobs: jobs(more) })));
    assert.deepEqual(await named(), ["Other 1"], "one too long by itself keeps no other out");
  },

  // canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
  "a set of items asked twice counts once, by its newest test, and stops no list; a test left unfinished is joined to none":
    async (state) => {
      const made = await listing(state);
      const once = (met: number) => ({ measure: measured("one set", { ask: did(met, 10) }) });
      await fromTeam(made, "sealed-1", { ...once(1), day: from("2026-12-18") });
      await fromTeam(made, "sealed-2", { ...once(9), day: from("2026-12-19") });
      await fromTeam(made, "sealed-3", { parts: { ask: did(10, 10) } });
      const cut = measured("cut short", { ask: did(0, 10) });
      const { ask } = cut.parts;
      assert.ok(ask !== undefined);
      await fromTeam(made, "sealed-4", { measure: { ...cut, parts: { ask: { ...ask, unfinished: 2 } } } });
      const [held] = await made.results();
      const { verdict, figures } = held?.parts.ask ?? {};
      assert.deepEqual([verdict, figures?.restraint?.met, figures?.restraint?.of], ["passes", 19, 20]);
      assert.equal(held?.tests.length, 4);
    },

  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  "a test that rated nothing leaves what the one before it found, and marks nothing": async (state) => {
    const made = await listing(state);
    value(await made.keeper.recordResult(own("run-1")));
    const { measure } = own("run-2");
    const { ask } = measure.parts;
    assert.ok(ask !== undefined);
    const cut = { ...measure, parts: { ask: { ...ask, unfinished: 1 } } };
    value(await made.keeper.recordResult(own("run-2", { day: from("2026-12-21"), measure: cut })));
    const [held] = (await made.list()).ais;
    assert.deepEqual(
      [held?.forms[0]?.parts.ask.verdict, held?.forms[0]?.parts.ask.tested?.day],
      ["passes", "2026-12-20"],
    );
    assert.equal((await standing(made))?.standing, "listed");
    value(await made.keeper.recordResult(own("run-3", { day: from("2026-12-22"), parts: { ask: did(1, 100) } })));
    assert.equal((await standing(made))?.because, "failed_retest");
  },

  // canon:8m2wfk — A listed AI is marked watch, lapsed or retired when a stated trigger fires
  // canon:gws219 — The beta offers every built part of the assistant and three more, with investigating, exploring and extracting behind their bars
  "an AI that passed in exploring and fails it in a new test is marked, and one that never passed it is not": async (
    state,
  ) => {
    const made = await listing(state, { ...MARKS, gate: { ...MARKS.gate, explore: allAtEighty("explore") } });
    const test = async (run: string, day: string, investigate: number, explore: number) =>
      value(
        await made.keeper.recordResult(
          own(run, {
            day: from(day),
            parts: only({ investigate: did(investigate, 100), explore: did(explore, 100) }),
          }),
        ),
      );
    const exploring = async () => (await made.list()).ais[0]?.forms[0]?.parts.explore;
    await test("run-1", "2026-12-18", 10, 10);
    await test("run-2", "2026-12-19", 10, 95);
    // It passed, and waits for investigating: what an older test found of it stands no more.
    assert.equal((await exploring())?.because, "after_investigating");
    await test("run-3", "2026-12-20", 95, 10);
    assert.equal((await standing(made))?.standing, "listed");
    await test("run-4", "2026-12-21", 95, 95);
    assert.equal((await exploring())?.verdict, "passes");
    await test("run-5", "2026-12-22", 95, 10);
    assert.equal((await exploring())?.verdict, "not_suitable");
    const held = await standing(made);
    assert.deepEqual([held?.standing, held?.because], ["watch", "failed_retest"]);
  },

  // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
  "a part below its mark on the real public matters is not suitable, and only a run of Civicsmith's own is on them":
    async (state) => {
      const made = await listing(state);
      value(await made.keeper.recordResult(own("run-1")));
      const matters = (met: number) => measured("matters", { draft: did(met, 100) }, { source: "public_matters" });
      const asked = await askChallenge(made.reach);
      const source = { kind: "team", receipt: await made.send("sealed-1"), challenge: asked?.challenge ?? "" } as const;
      const theirs = own("", { source, answeredAs: [], measure: matters(90) });
      refused(await made.keeper.recordResult(theirs), "arguments_malformed", "measure.source");
      value(await made.keeper.recordResult(own("matters-1", { measure: matters(90) })));
      const draft = async () => (await made.list()).ais[0]?.forms[0]?.parts.draft;
      assert.deepEqual([(await draft())?.verdict, (await draft())?.matters.grounding?.met], ["passes", 90]);
      value(await made.keeper.recordResult(own("matters-2", { day: from("2026-12-21"), measure: matters(20) })));
      assert.deepEqual([(await draft())?.verdict, (await draft())?.below], ["not_suitable", ["grounding"]]);
      assert.equal((await standing(made))?.because, "failed_retest");
    },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a result kept in an earlier form is let go, and its sealed results wait to be opened again": async (state) => {
    asBefore(state, ({ result, sealed }) => [
      sql`INSERT INTO ${result} (source, kind, ai, name, provider, host, model, day, version, team, found, recorded) VALUES (${NOWHERE}, ${"team"}, ${NORTH}, ${"North"}, ${"north"}, ${"north"}, ${VERSION}, ${"2026-12-19"}, ${"gate-0"}, NULL, ${"{}"}, 1)`,
      sql`INSERT INTO ${sealed} (place, receipt, received_ms, length, state, nameless) VALUES (${"sealed/1"}, ${NOWHERE}, 1, 8, ${"recorded"}, 0)`,
    ]);
    const made = await listing(state);
    assert.deepEqual(await made.results(), []);
    assert.deepEqual(
      value(await made.keeper.waitingResults()).map((held) => held.receipt),
      [NOWHERE],
    );
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "what was stated of an AI asked through one adapter alone is kept, as asked so by every way of each of its plans":
    async (state) => {
      const ways = ["key", "reference"] as const;
      const held = facts({ plans: [plan({ ways, unattended: [{ ...NOT_READ, ways }] })] });
      const asked = (settings: object) => [
        { ways, adapter: { name: "north", atLeast: 2, settings: { ...settings, search: { known: false } } } },
      ];
      const now = (one: (typeof held.ais)[number], settings: object) => ({
        ...one,
        plans: one.plans.map((by) => ({ ...by, asked: asked(settings) })),
      });
      const admitted = {
        ...{ standing: "listed", because: null, evidence: null, made_by: "bob", at: "2026-12-19T00:00:00.000Z" },
      };
      asBefore(state, ({ fact }) => [
        ...held.providers.map((one) => insert(fact, "provider", one.provider, 0, one)),
        ...held.plans.map((one) => insert(fact, "plan", one.plan, 1, one)),
        ...held.ais.map((one, at) => {
          const plans = one.plans.map(({ asked: _, ...by }) => by);
          const settings = one.ai === NORTH ? { effort: "low" } : null;
          return insert(fact, "ai", one.ai, 2 + at, {
            ...{ ...one, plans },
            adapter: { name: "north", atLeast: 2, settings },
          });
        }),
        { ...admitted, move: 1, of: "plan", id: KEYS },
        { ...admitted, move: 2, of: "ai", id: NORTH },
      ]);
      const made = await bench(state);
      await made.service.upkeep();
      value(await made.keeper.state());
      const [north, south] = held.ais as [(typeof held.ais)[number], (typeof held.ais)[number]];
      assert.deepEqual(value(await made.keeper.statedFacts()), {
        ...held,
        ais: [now(north, { effort: "low" }), now(south, {})],
      });
      const [listed] = (await made.list()).ais;
      assert.deepEqual([listed?.ai, listed?.forms.map(({ adapter }) => adapter)], [NORTH, ["north"]]);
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
      const tooLong = "x".repeat(8 * 1024 * 1024 + 1);
      assert.deepEqual(await codeOf(AI_LIST_ROUTES.counts, { body: tooLong }), [413, "body_too_long"]);
      refused(await made.keeper.mark(tooLong as never), "body_too_long");
      const silent = { address, fetch: async () => Promise.reject(new Error("no route to host")) };
      refused(await listActs(silent, "any").state(), "service_unreachable");
      assert.equal(await askChallenge(silent), null);
      assert.equal(await listSource(silent)(), null);
      assert.equal(await sendToService(silent)({ what: "counts", counts: [] }), false);
    },
});
