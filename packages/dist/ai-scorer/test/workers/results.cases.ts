import assert from "node:assert/strict";
import type { TestResults } from "@civicsmith/fleet-ai-tester";
import { FULL_SET } from "@civicsmith/found-ai-gate";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { scorerActs } from "../../contract.ts";
import {
  type Bench,
  bench,
  fact,
  foundOf,
  HOST,
  halves,
  MODEL,
  NORTH,
  results,
  runAsked,
  seal,
  value,
} from "./support.ts";

/** What came of each result taken up: the code of one discarded or waiting. */
const came = async ({ acts }: Bench) =>
  value(await acts.scoreWaiting()).judged.map((one) => ("because" in one ? `${one.came} ${one.because}` : one.came));

export const Cases = casesObject({
  // canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
  "with no key, or one that is not a key, results wait untouched, and the state says so": async (state) => {
    for (const key of ["results_key_absent", "results_key_malformed"] as const) {
      const made = await bench(state, { key });
      await made.send();
      const held = value(await made.acts.state());
      assert.deepEqual([held.key, held.publicHalf, held.waiting], [key, null, { ok: true, value: 1 }]);
      assert.deepEqual(await made.acts.scoreWaiting(), { ok: false, code: key });
      assert.deepEqual(await made.acts.scoreAgain({ receipt: sha256("any") }), { ok: false, code: key });
      await made.scorer.upkeep();
      assert.deepEqual([made.list.taken, made.list.held.size], [[], 1]);
      assert.equal((await made.acts.startRun(runAsked())).ok, true);
    }
  },

  // canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
  // canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
  "a team's sealed results are opened, scored anew and recorded, and two of one AI under one id": async (state) => {
    const made = await bench(state);
    const holds = results();
    const receipt = made.list.receive(await seal(JSON.stringify(holds), made.x));
    made.world.now += 1000;
    await made.send({ change: (held) => ({ ...held, team: null }) });
    made.world.now += 1000;
    await made.send({ model: "north-small-1" });
    const scored = value(await made.acts.scoreWaiting());
    assert.deepEqual([scored.judged.map((one) => one.came), scored.left], [["recorded", "recorded", "recorded"], 0]);
    const [first, second, third] = made.list.recorded;
    assert.ok(first !== undefined);
    assert.deepEqual(first.source, { kind: "team", receipt, challenge: "1.challenge" });
    assert.deepEqual(
      [first.name, first.provider, first.host, first.model, first.day, first.team, first.answeredAs],
      [MODEL, HOST, HOST, MODEL, "2026-12-22", "Oak Watch", [MODEL]],
    );
    assert.deepEqual(first.measure, holds.measure);
    const took = holds.measure.parts.case_account?.took;
    assert.ok(took?.calls && took.tokens);
    const typical = { calls: took.calls, tokens: took.tokens, money: null, over: took.over };
    assert.deepEqual([first.typical.case_account, first.typical.ask], [typical, null]);
    const seconds = { low: Math.floor(took.calls.low * 1.5), high: Math.ceil(took.calls.high * 1.5) };
    assert.deepEqual(first.jobs, [{ job: "case_account", seconds, typical }]);
    assert.deepEqual([second?.ai, second?.team], [first.ai, null]);
    assert.notEqual(third?.ai, first.ai);
    // Nothing that tells whose the AI is goes on but by the team's leave.
    assert.equal(JSON.stringify(second).includes("Oak Watch"), false);
    const { judged, held, publicHalf } = value(await made.acts.state());
    assert.deepEqual([judged.length, held, publicHalf], [3, [], made.x]);
    assert.deepEqual(value(await made.acts.scoreWaiting()), { judged: [], left: 0 });
  },

  // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
  "what can never count is discarded, each for its own reason": async (state) => {
    const made = await bench(state);
    const better = (held: TestResults) => {
      const text = JSON.stringify(held.measure).replace(/"met":0,"of":(\d+)/, '"met":$1,"of":$1');
      assert.notEqual(text, JSON.stringify(held.measure));
      return { ...held, measure: JSON.parse(text) };
    };
    const changes: readonly (readonly [string, (held: TestResults) => unknown])[] = [
      ["results_malformed", () => "not an object"],
      ["results_malformed", (held) => ({ ...held, ai: { ...held.ai, at: "Oak Watch's own" } })],
      ["results_malformed", (held) => ({ ...held, secret: null })],
      ["results_malformed", (held) => ({ ...held, runs: [{ item: "x" }] })],
      ["results_untrue", better],
      ["results_untrue", (held) => ({ ...held, runs: held.runs.slice(1) })],
      ["results_untrue", (held) => ({ ...held, runs: [...held.runs, ...held.runs.slice(0, 1)] })],
      ["results_untrue", (held) => ({ ...held, set: sha256("another set") })],
      ["results_untrue", (held) => ({ ...held, each: FULL_SET - 1 })],
      ["results_untrue", (held) => ({ ...held, ended: "2026-12-23T00:00:00.000Z" })],
      ["challenge_unknown", (held) => ({ ...held, challenge: null })],
    ];
    for (const [code, change] of changes) {
      const receipt = await made.send({ change });
      assert.deepEqual(await came(made), [`discarded ${code}`]);
      assert.equal(made.list.discarded.at(-1), receipt);
    }
    for (const code of ["challenge_unknown", "challenge_late", "challenge_used"]) {
      await made.send();
      made.list.refuses.set("recordResult", code);
      assert.deepEqual(await came(made), [`discarded ${code}`]);
      made.list.refuses.clear();
    }
    assert.deepEqual([made.list.recorded, made.list.held.size], [[], 0]);
  },

  // canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
  "what is not sealed, or was changed since, is discarded": async (state) => {
    const made = await bench(state);
    const sealed = await seal(JSON.stringify(results()), made.x);
    const [head = "", none = "", iv = "", text = "", tag = ""] = sealed.split(".");
    const other = text.startsWith("A") ? `B${text.slice(1)}` : `A${text.slice(1)}`;
    for (const [code, given] of [
      ["not_sealed", "age-encryption.org/v1\nAbC+/="],
      ["not_sealed", `${sealed}.more`],
      ["not_sealed", ["e30", none, iv, text, tag].join(".")],
      ["not_sealed", await seal("{}", made.x, { zip: "DEF" })],
      ["not_opened", [head, none, iv, other, tag].join(".")],
      ["results_malformed", await seal("{", made.x)],
    ] as const) {
      made.list.receive(given);
      assert.deepEqual(await came(made), [`discarded ${code}`]);
    }
  },

  // canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
  "what this release can't read waits, is not opened again by it, and is tried by the next": async (state) => {
    const made = await bench(state);
    const next = await halves();
    await made.send({ change: (held) => ({ ...held, gate: "1" }) });
    made.world.now += 1;
    await made.send({ change: (held) => ({ ...held, format: "civicsmith-ai-test/2" }) });
    made.world.now += 1;
    await made.send({}, next.x);
    assert.deepEqual(await came(made), ["waits other_version", "waits other_format", "waits other_key"]);
    assert.deepEqual(await came(made), []);
    assert.deepEqual([made.list.taken.length, made.list.held.size], [3, 3]);
    assert.equal(value(await made.acts.state()).held.length, 3);
    const later = made.open({ build: "build-2" });
    assert.equal(value(await later.acts.scoreWaiting()).judged.length, 3);
    made.pass(191);
    assert.deepEqual(await came(made), ["discarded too_old", "discarded too_old", "discarded too_old"]);
    assert.deepEqual([made.list.taken.length, made.list.held.size], [6, 0]);
  },

  "results that wait hold up none that came after them, and one discarded elsewhere is held no more": async (state) => {
    const made = await bench(state);
    const next = await halves();
    const sealed = await Promise.all(Array.from({ length: 120 }, () => seal("{}", next.x)));
    for (const one of sealed) {
      made.world.now += 1;
      made.list.receive(one);
    }
    made.world.now += 1;
    const receipt = await made.send();
    const first = value(await made.acts.scoreWaiting());
    assert.deepEqual([first.judged.length, first.left], [25, 96]);
    for (let go = 0; go < 4; go++) await made.acts.scoreWaiting();
    assert.equal(made.list.held.get(receipt)?.state, "recorded");
    assert.equal(value(await made.acts.state()).held.length, 100);
    for (const one of sealed) made.list.held.delete(sha256(one));
    assert.deepEqual(value(await made.acts.scoreWaiting()), { judged: [], left: 0 });
    assert.deepEqual(value(await made.acts.state()).held, []);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "results that bring the scorer down keep no other from being scored, and are left after three tries": async (
    state,
  ) => {
    const made = await bench(state);
    const bad = await made.send();
    const good: Sha256Hex[] = [];
    for (let n = 0; n < 2; n++) {
      made.world.now += 1;
      good.push(await made.send());
    }
    let falls = 0;
    const falling = made.open({
      list: {
        ...made.listActs,
        takeSealed: async (taken) => {
          if (taken.receipt !== bad) return made.listActs.takeSealed(taken);
          falls++;
          throw new Error("out of memory");
        },
      },
    });
    for (let go = 0; go < 5; go++) await falling.scorer.upkeep().catch(() => {});
    assert.equal(falls, 3);
    assert.deepEqual(
      good.map((receipt) => made.list.held.get(receipt)?.state),
      ["recorded", "recorded"],
    );
    const [held] = value(await made.acts.state()).held;
    assert.deepEqual([held?.receipt, held?.came === "waits" && held.because], [bad, "not_finished"]);
  },

  "what the service does not hand over or take waits, by its code, and is done once it does": async (state) => {
    const made = await bench(state);
    const receipt = await made.send();
    const waits = { receipt, at: "2026-12-22T09:00:00.000Z", came: "waits", because: "not_taken" };
    for (const [name, service] of [
      ["takeSealed", "files_unavailable"],
      ["recordResult", "list_too_long"],
    ] as const) {
      made.list.refuses.set(name, service);
      assert.deepEqual(value(await made.acts.scoreWaiting()), { judged: [{ ...waits, service }], left: 0 });
      made.list.refuses.clear();
    }
    made.list.refuses.set("waitingResults", "not_authorised");
    const refused = { ok: false, code: "list_unavailable", service: "not_authorised" };
    assert.deepEqual(await made.acts.scoreWaiting(), refused);
    made.list.refuses.clear();
    made.list.isUp = false;
    const unreachable = { ok: false, code: "list_unavailable", service: "service_unreachable" };
    assert.deepEqual(await made.acts.scoreWaiting(), unreachable);
    assert.deepEqual(await made.acts.scoreAgain({ receipt }), unreachable);
    assert.deepEqual(value(await made.acts.state()).waiting, { ok: false, service: "service_unreachable" });
    made.list.isUp = true;
    assert.deepEqual(await came(made), ["recorded"]);
  },

  // canon:c14wnp — Each listed AI names an exact version, and Civicsmith watches for it changing or drifting
  // canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
  "once Civicsmith has tested an AI, teams' tests of it are recorded as the listed AI's, earlier ones too": async (
    state,
  ) => {
    const made = await bench(state);
    const early = await made.send({ answers: "north-large-1001" });
    await made.scorer.upkeep();
    assert.notEqual(made.list.recorded[0]?.ai, NORTH);
    value(await made.acts.startRun(runAsked()));
    made.test.says = foundOf(results({ names: [MODEL, "north-large-1001"] }));
    await made.scorer.upkeep();
    const [, own, again] = made.list.recorded;
    assert.deepEqual(
      [own?.source.kind, again?.source],
      ["civicsmith", { kind: "team", receipt: early, challenge: "1.challenge" }],
    );
    assert.deepEqual(
      [again?.ai, again?.name, again?.provider, again?.host],
      [NORTH, "North Large", "north", "north-cloud"],
    );
    assert.equal(again?.measure.parts.case_account?.otherModel, 0);

    await made.send({ answers: "north-tiny" });
    await made.scorer.upkeep();
    const strange = made.list.recorded.at(-1);
    const part = strange?.measure.parts.case_account;
    assert.deepEqual([strange?.ai, part?.otherModel], [NORTH, part?.asked]);

    // Another version is another AI.
    made.list.facts = { ...made.list.facts, ais: [fact({ model: "north-large-2027-01-01" })] };
    await made.send();
    await made.scorer.upkeep();
    assert.notEqual(made.list.recorded.at(-1)?.ai, NORTH);
  },

  // canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
  "recorded results are scored again on asking, and stand where a release can't read them": async (state) => {
    const made = await bench(state);
    const receipt = await made.send();
    await made.scorer.upkeep();
    const again = value(await made.acts.scoreAgain({ receipt }));
    assert.deepEqual([again.came, made.list.recorded.length], ["recorded", 2]);
    const other = await halves();
    const replaced = made.open({ key: await made.keyOf(other.d) });
    const now = value(await replaced.acts.scoreAgain({ receipt }));
    assert.deepEqual([now.came, "because" in now && now.because], ["waits", "other_key"]);
    assert.deepEqual(value(await made.acts.state()).judged, [again]);
    assert.deepEqual(await made.acts.scoreAgain({ receipt: sha256("none") }), { ok: false, code: "receipt_unknown" });
    assert.deepEqual(value(await made.acts.state()).held, []);
    made.pass(191);
    await made.scorer.upkeep();
    assert.deepEqual(value(await made.acts.state()).judged, []);
  },

  "no act is done without the credential, by an unknown name, or with what it does not take": async (state) => {
    const made = await bench(state);
    const { reach } = made;
    assert.deepEqual(await scorerActs(reach, "guessed").state(), { ok: false, code: "not_authorised" });
    const none = made.open({ credential: null });
    assert.deepEqual(await none.acts.state(), { ok: false, code: "not_authorised" });
    const act = made.acts as unknown as { readonly [name: string]: (given: unknown) => Promise<unknown> };
    const malformed = (at: string) => ({ ok: false, code: "arguments_malformed", at });
    assert.deepEqual(await act.scoreAgain?.({ receipt: "x" }), malformed("receipt"));
    assert.deepEqual(await act.startRun?.({ ...runAsked(), parts: ["ask", "sing"] }), malformed("parts[1]"));
    assert.deepEqual(await act.startRun?.({ ...runAsked(), parts: [] }), malformed("parts"));
    assert.deepEqual(await act.startRun?.({ ...runAsked(), key: "sk-1" }), malformed("key"));
    assert.deepEqual(await act.readRun?.({ run: "x".repeat(70_000) }), { ok: false, code: "body_too_long" });
    const post = (path: string) =>
      reach.fetch(`https://scorer.example${path}`, {
        ...{ method: "POST", body: "null", headers: { authorization: "Bearer scorer-credential-drawn-at-random" } },
      });
    for (const path of ["/ai/scorer/toString", "/ai/scorer/other", "/"])
      assert.deepEqual(await (await post(path)).json(), { ok: false, code: "route_unknown" });
    const lost = scorerActs({ address: "https://scorer.example", fetch: async () => new Response("<p>") }, "any");
    assert.deepEqual(await lost.runs(), { ok: false, code: "scorer_unreachable" });
  },
});
