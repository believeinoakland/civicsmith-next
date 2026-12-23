import assert from "node:assert/strict";
import { AI_PARTS, FULL_SET, GATE_VERSION } from "@civicsmith/found-ai-gate";
import {
  bindPackage,
  declareTable,
  openStore,
  parseActor,
  parsePackageName,
  parseStoreName,
  run as runIn,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { OwnTest } from "../../contract.ts";
import { RUN, TABLES } from "../../src/tables.ts";
import { askedBy, type Bench, bench, FORM, fact, foundOf, MODEL, NORTH, results, runAsked, value } from "./support.ts";

const NAMES = [MODEL, "north-large-1001"];
const NOTHING = { calls: 0, tokens: 0, callsWithoutTokens: 0, money: [], callsWithoutMoney: 0 };
const begun = async ({ acts }: Bench): Promise<string> => value(await acts.startRun(runAsked())).run;
const how = async ({ acts }: Bench, run: string): Promise<OwnTest["how"]> =>
  value(await acts.readRun({ run })).test.how;

export const Cases = casesObject({
  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  // canon:mwzw51 — An AI token is a secret: a secrets manager holds and uses it, and Civicsmith's software never has access to it
  "a listed AI is tested as the list states it, and its key's form goes to whoever started the test": async (state) => {
    const made = await bench(state);
    const { run, key } = value(await made.acts.startRun(runAsked()));
    assert.deepEqual(key, FORM);
    const [asked] = made.test.asked;
    assert.ok(asked !== undefined && asked.ai.prices.known);
    assert.deepEqual(
      { ...asked, ai: { ...asked.ai, prices: asked.ai.prices.value.length } },
      {
        test: run,
        ai: {
          ...{ name: "North Large", address: "https://api.north.example/v1", model: MODEL, host: "north-cloud" },
          ...{ adapter: "openai-responses", prices: 3 },
        },
        withKey: true,
        parts: AI_PARTS,
        ceiling: { amount: "50", currency: "USD" },
        own: { secret: null, each: FULL_SET, answersAs: NAMES, settings: { reasoning: { effort: "low" } } },
      },
    );
    const [told] = value(await made.acts.runs());
    assert.deepEqual([told?.run, told?.model, told?.asked], [run, MODEL, runAsked()]);
    assert.equal(value(await made.acts.startRun(runAsked({ withKey: false }))).key, null);
  },

  "a test that could not begin is not kept, one that may have is, and each refusal is told": async (state) => {
    const made = await bench(state);
    const refused = async (code: string, change: object = {}, listed: object = {}) => {
      made.list.facts = { ...made.list.facts, ais: [fact(listed)] };
      const answer = await made.acts.startRun(runAsked(change));
      assert.equal(answer.ok ? null : answer.code, code);
    };
    await refused("ai_unknown", { ai: "nobody" });
    await refused("plan_unknown", { plan: "other" });
    await refused("adapter_not_asked", { adapter: "openai-chat" });
    await refused("adapter_unknown", { adapter: "north" }, askedBy({ name: "north" }));
    await refused("adapter_too_old", {}, askedBy({ atLeast: 2 }));
    for (const address of [
      "not an address",
      "https://api.north.example/v1?key=sk-1",
      "https://any:sk-1@api.north.example/v1",
      "https://api.north.example/v1#sk-1",
    ])
      await refused("address_refused", { address });
    assert.equal(made.test.asked.length, 0);
    for (const code of [
      "tester_unavailable",
      "key_route_unavailable",
      "adapter_unknown",
      "address_refused",
      "prices_unstated",
      "test_malformed",
    ] as const) {
      made.test.starts = { ok: false, code };
      await refused(code, { plan: "unpriced" });
    }
    assert.deepEqual(made.test.asked[0]?.ai.prices, { known: false });
    assert.deepEqual(value(await made.acts.runs()), []);
    made.test.starts = { ok: false, code: "start_unknown" };
    const unknown = await made.acts.startRun(runAsked());
    const [kept] = value(await made.acts.runs());
    assert.deepEqual(unknown, { ok: false, code: "start_unknown", run: kept?.run });
    made.list.isUp = false;
    assert.deepEqual(await made.acts.startRun(runAsked()), {
      ...{ ok: false, code: "list_unavailable", service: "service_unreachable" },
    });
  },

  // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
  // canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
  "what a test found is scored again and recorded once, and its set given out only then": async (state) => {
    const made = await bench(state);
    const run = await begun(made);
    made.test.says = { state: "running", partsDone: ["ask"], spent: NOTHING, disclosure: null };
    assert.deepEqual(await how(made, run), made.test.says);
    made.test.says = { state: "unreachable" };
    assert.equal((await how(made, run)).state, "running");

    const holds = results({ names: NAMES });
    made.test.says = foundOf(holds);
    await made.scorer.upkeep();
    await made.scorer.upkeep();
    assert.equal(made.list.recorded.length, 1);
    const [recorded] = made.list.recorded;
    assert.deepEqual(recorded?.source, { kind: "civicsmith", run });
    assert.deepEqual(
      [
        recorded?.ai,
        recorded?.name,
        recorded?.provider,
        recorded?.host,
        recorded?.model,
        recorded?.team,
        recorded?.adapter,
      ],
      [NORTH, "North Large", "north", "north-cloud", MODEL, null, "openai-responses"],
    );
    assert.deepEqual([recorded?.measure, recorded?.answeredAs], [holds.measure, [MODEL]]);
    // A reply sends 1,000 tokens at $2 for a million and writes 100 at $10.
    const { calls } = holds.measure.parts.case_account?.took ?? {};
    const usd = (replies: number) => ({ amount: String((replies * 3) / 1000), currency: "USD" });
    const money = recorded?.typical.case_account?.money;
    assert.deepEqual(money, { low: usd(calls?.low ?? 0), high: usd(calls?.high ?? 0) });

    const read = value(await made.acts.readRun({ run }));
    assert.deepEqual(read.holds, holds);
    assert.ok(read.test.how.state === "recorded");
    const { set, disclosure } = read.test.how.found;
    assert.deepEqual(set, { name: holds.set, gate: GATE_VERSION, each: FULL_SET, secret: holds.secret });
    assert.deepEqual(disclosure, holds.disclosure);
    made.test.says = null;
    assert.deepEqual(value(await made.acts.readRun({ run })), { test: read.test, holds: null });
  },

  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "a request past a plan's threshold is priced whole at the higher price, and one that states no use has no price":
    async (state) => {
      const made = await bench(state);
      const costs = async (change: object) => {
        const run = await begun(made);
        made.test.says = foundOf(results({ names: NAMES, used: change }));
        await how(made, run);
        return made.list.recorded.at(-1)?.typical.case_account;
      };
      const long = await costs({ input: 10_000 });
      assert.equal(long?.money?.low.amount, String((long?.calls.low ?? 0) * 0.041));
      const unsaid = await costs({ input: null });
      assert.equal(unsaid, null);
    },

  "what was found and not recorded is told with its reason, and tried again while the tester keeps it": async (
    state,
  ) => {
    const made = await bench(state);
    const run = await begun(made);
    made.test.says = foundOf(results({ names: NAMES }));
    made.list.refuses.set("recordResult", "version_differs");
    const first = await how(made, run);
    assert.ok(first.state === "unrecorded");
    assert.deepEqual([first.because, first.service], ["not_taken", "version_differs"]);
    const second = await begun(made);
    made.list.refuses.clear();
    const untrue = results({ names: NAMES });
    for (const [because, holds] of [
      ["results_untrue", { ...untrue, runs: untrue.runs.slice(1) }],
      ["other_version", { ...untrue, gate: "1" }],
      ["other_format", { ...untrue, format: "civicsmith-ai-test/2" as never }],
      ["results_malformed", { ...untrue, runs: null as never }],
    ] as const) {
      made.test.says = foundOf(holds);
      const held = await how(made, second);
      assert.equal(held.state === "unrecorded" && held.because, because);
    }
    assert.deepEqual(made.list.recorded, []);
    made.test.says = foundOf(untrue);
    await made.scorer.upkeep();
    assert.equal(made.list.recorded.length, 2);

    const third = await begun(made);
    made.list.refuses.set("recordResult", "list_too_long");
    await how(made, third);
    made.test.says = null;
    assert.equal((await how(made, third)).state, "unrecorded");
  },

  "results too long to be handed on are recorded by the tester's own figures": async (state) => {
    const made = await bench(state);
    const run = await begun(made);
    const holds = results({ names: NAMES });
    made.test.says = foundOf(holds, true);
    const found = await how(made, run);
    assert.equal(found.state === "recorded" && found.found.set, null);
    assert.deepEqual([made.list.recorded[0]?.measure, made.list.recorded[0]?.answeredAs], [holds.measure, []]);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a test looked at while it is being started, or that may yet begin, is not written off": async (state) => {
    const made = await bench(state);
    made.test.whileStarting = async () => {
      await made.scorer.upkeep();
      const [told] = value(await made.acts.runs());
      assert.ok(told !== undefined);
      assert.equal(value(await made.acts.stopRun({ run: told.run })).how.state, "running");
    };
    const run = await begun(made);
    made.test.says = foundOf(results({ names: NAMES }));
    assert.equal((await how(made, run)).state, "recorded");
    assert.equal(made.list.recorded.length, 1);

    made.test.whileStarting = async () => {};
    made.test.starts = { ok: false, code: "start_unknown" };
    made.test.says = null;
    await made.acts.startRun(runAsked());
    const unsure = value(await made.acts.runs()).find((one) => one.run !== run)?.run ?? "";
    assert.equal((await how(made, unsure)).state, "running");
    made.pass(1);
    assert.deepEqual(await how(made, unsure), { state: "lost" });
  },

  "an older word of a test that comes late takes nothing from what it found": async (state) => {
    const made = await bench(state);
    const run = await begun(made);
    made.test.says = { state: "running", partsDone: [], spent: NOTHING, disclosure: null };
    made.test.beforeSaying = async () => {
      made.test.beforeSaying = async () => {};
      made.test.says = foundOf(results({ names: NAMES }));
      assert.equal((await how(made, run)).state, "recorded");
    };
    assert.equal((await how(made, run)).state, "recorded");
    assert.equal(value(await made.acts.runs())[0]?.how.state, "recorded");
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a test started before its adapter was kept is recorded of the one its results name, and of none where they name none":
    async (state) => {
      const clock = { now: () => Date.UTC(2026, 11, 22, 8) };
      const randomness = { fill: (bytes: Uint8Array) => void crypto.getRandomValues(bytes) };
      const store = value(openStore(state.storage, value(parseStoreName("ai-scorer")), clock, randomness));
      const tables = TABLES.map((table) => value(declareTable({ ...table, migrations: table.migrations.slice(0, 1) })));
      const name = value(parsePackageName("@civicsmith/dist-ai-scorer"));
      const before = value(bindPackage(store, { name, scope: "head", tables, idKinds: [], dependsOn: [] }));
      const earlier = tables[(TABLES as readonly object[]).indexOf(RUN)];
      assert.ok(earlier !== undefined);
      const { adapter: _, ...asked } = runAsked();
      const ai = { name: "North Large", provider: "north", host: "north-cloud", answersAs: NAMES };
      const running = { state: "running", partsDone: [], spent: null, disclosure: null };
      const by = { producedBy: { component: name, version: "0" }, actor: value(parseActor("keeper")) };
      value(
        transact(before, by, (tx) => {
          for (const run of ["own-1", "own-2"])
            value(
              runIn(
                tx,
                sql`INSERT INTO ${earlier} (run, started_ms, ai, host, model, given, how, is_begun, is_over, recorded) VALUES (${run}, ${clock.now()}, ${NORTH}, ${"api.north.example"}, ${MODEL}, ${JSON.stringify({ asked, ai, prices: null })}, ${JSON.stringify(running)}, 1, 0, 0)`,
              ),
            );
          return { ok: true, value: true } as const;
        }),
      );
      const made = await bench(state);
      assert.deepEqual(
        value(await made.acts.runs()).map((one) => one.asked),
        [runAsked({ adapter: "" }), runAsked({ adapter: "" })],
      );
      const holds = results({ names: NAMES });
      made.test.says = foundOf(holds);
      assert.equal((await how(made, "own-1")).state, "recorded");
      assert.deepEqual(
        made.list.recorded.map(({ adapter }) => adapter),
        [holds.ai.adapter.name],
      );
      made.test.says = foundOf(holds, true);
      const unnamed = await how(made, "own-2");
      assert.ok(unnamed.state === "unrecorded");
      assert.deepEqual([unnamed.because, unnamed.service], ["not_taken", "arguments_malformed"]);
    },

  "a test that failed, was stopped or is lost records nothing, and says so": async (state) => {
    const made = await bench(state);
    const failed = await begun(made);
    made.test.says = { state: "failed", because: "key_refused", spent: NOTHING, disclosure: null };
    assert.deepEqual(await how(made, failed), made.test.says);

    const stopped = await begun(made);
    made.test.stops = false;
    assert.deepEqual(await made.acts.stopRun({ run: stopped }), { ok: false, code: "tester_unreachable" });
    made.test.stops = true;
    made.test.says = { state: "failed", because: "stopped", spent: NOTHING, disclosure: null };
    assert.deepEqual(value(await made.acts.stopRun({ run: stopped })).how, made.test.says);
    assert.deepEqual(made.test.stopped, [stopped, stopped]);
    // One that is over is not asked to stop.
    value(await made.acts.stopRun({ run: failed }));
    assert.equal(made.test.stopped.length, 2);

    const lost = await begun(made);
    made.test.says = null;
    assert.deepEqual(await how(made, lost), { state: "lost" });
    for (const act of [made.acts.readRun, made.acts.stopRun])
      assert.deepEqual(await act({ run: "nobody's" }), { ok: false, code: "run_unknown" });
    assert.deepEqual(made.list.recorded, []);
  },
});
