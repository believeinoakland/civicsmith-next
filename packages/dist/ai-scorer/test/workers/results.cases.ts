import assert from "node:assert/strict";
import type { TestResults } from "@civicsmith/fleet-ai-tester";
import { drawSet, FULL_SET, GATE_VERSION, redrawSet } from "@civicsmith/found-ai-gate";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { scorerActs } from "../../contract.ts";
import { scored } from "../../src/score.ts";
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
    assert.deepEqual(first.source, { kind: "team", receipt, challenge: holds.challenge });
    assert.deepEqual(
      [first.name, first.provider, first.host, first.model, first.adapter, first.day, first.team, first.answeredAs],
      [MODEL, HOST, HOST, MODEL, "openai-responses", "2026-12-22", "Oak Watch", [MODEL]],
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
    const { tester, build } = value(await made.acts.state());
    assert.deepEqual([tester?.build, build], ["build-3", "build-1"]);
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
      ["results_malformed", (held) => ({ ...held, parts: null })],
      ["results_malformed", (held) => ({ ...held, spent: { ...held.spent, calls: -1 } })],
      ["results_malformed", (held) => ({ ...held, disclosure: { said: 1, replied: null } })],
      ["results_malformed", (held) => ({ ...held, leftOut: ["sing"] })],
      ["results_malformed", (held) => ({ ...held, started: "yesterday" })],
      ["results_untrue", (held) => ({ ...held, answeredAs: ["someone-else"] })],
      ["results_untrue", (held) => ({ ...held, leftOut: ["case_account"] })],
      ["results_untrue", (held) => ({ ...held, started: "2026-12-22T08:30:00.001Z" })],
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
    // The first statement may be answered under a name that none of the items was.
    await made.send({ change: (held) => ({ ...held, answeredAs: ["north-gate", ...held.answeredAs] }) });
    assert.deepEqual(await came(made), ["recorded"]);
    assert.deepEqual(made.list.recorded[0]?.answeredAs, [MODEL]);
  },

  // canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
  "results that waited are held to the day they arrived on, not to the day they are scored": async (state) => {
    const made = await bench(state);
    const later = { change: (held: TestResults) => ({ ...held, ended: "2027-03-01T00:00:00.000Z" }) };
    await made.send(later);
    const receipt = await made.send(later);
    made.pass(100);
    const again = value(await made.acts.scoreAgain({ receipt }));
    assert.equal(again.came === "discarded" && again.because, "results_untrue");
    assert.deepEqual(await came(made), ["discarded results_untrue"]);
  },

  // canon:17dm6j — The first test gate's method is published; only the current challenge items' answers stay private
  "a team's results on a set of Civicsmith's own, whose answers are given out, are discarded": async (state) => {
    const made = await bench(state);
    const own = results({ names: [MODEL, "north-large-1001"] });
    const { run } = value(await made.acts.startRun(runAsked()));
    made.test.says = foundOf(own);
    value(await made.acts.readRun({ run }));
    await made.send({ secret: own.secret ?? "" });
    assert.deepEqual(await came(made), ["discarded set_given_out"]);
    assert.equal(made.list.recorded.length, 1);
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
      // The last character of the tag has four bits to spare, which are none of its bytes'.
      ["not_opened", `${sealed.slice(0, -1)}${String.fromCharCode(sealed.charCodeAt(sealed.length - 1) + 1)}`],
      ["results_malformed", await seal("{", made.x)],
    ] as const) {
      made.list.receive(given);
      assert.deepEqual(await came(made), [`discarded ${code}`]);
    }
  },

  // canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
  "a result on a set of an older version the gate still scores is scored anew, whatever figures it states, and held to that version":
    () => {
      const older = {
        sets: [GATE_VERSION, "0"],
        // The stand-in for a version that changed the scoring alone: it draws the items of this one.
        redraw: ((version, ...drawn) =>
          version === "0" ? drawSet(...drawn) : redrawSet(version, ...drawn)) satisfies typeof redrawSet,
      };
      const now = results();
      const stated = { ...results({ answers: null }).measure, version: "0" };
      const then = { ...now, gate: "0", measure: stated };
      const read = (held: unknown, by?: typeof older) => {
        const found = scored(held, [], "2026-12-22", by);
        return found.ok ? [found.scoring.set.gate, found.scoring.measure] : found.code;
      };
      assert.notDeepEqual(stated.parts, now.measure.parts);
      assert.deepEqual(
        read(then, older),
        ["0", now.measure],
        "at this version's scoring, so that it joins its results",
      );
      assert.equal(read(then), "other_version", "the gate names no older one");
      assert.equal(read({ ...then, measure: now.measure }, older), "results_untrue", "figures of another version");
      assert.equal(read({ ...then, set: `${now.set}0` }, older), "results_untrue", "not the set of its secret");
      assert.deepEqual(read(now, older), [GATE_VERSION, now.measure]);
      const untrue = { ...now, measure: { ...stated, version: GATE_VERSION } };
      assert.equal(read(untrue, older), "results_untrue", "this version's figures are found again, and must agree");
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

  // canon:37103q — One small service on Civicsmith's own account publishes the signed list and receives sealed test results it cannot open
  "of results that can't be read as many wait as leave the service room, and those that came first stay": async (
    state,
  ) => {
    const made = await bench(state);
    const sealed = await seal("{}", (await halves()).x);
    const receipts = Array.from({ length: 502 }, (_, n) => {
      made.world.now += 1;
      return made.list.receive(`${sealed.slice(0, sealed.lastIndexOf("."))}.${n}`);
    });
    for (let go = 0; go < 21; go++) await made.acts.scoreWaiting();
    assert.deepEqual(made.list.discarded, receipts.slice(500));
    // The next release reads each again, and none is over the number.
    const later = made.open({ build: "build-2" });
    for (let go = 0; go < 21; go++) await later.acts.scoreWaiting();
    assert.deepEqual([made.list.held.size, made.list.discarded.length], [500, 2]);
    await made.send();
    assert.deepEqual(value(await later.acts.scoreWaiting()).judged[0]?.came, "recorded");
  },

  "results that the service keeps refusing hold up none that it would take, and the first held is told first": async (
    state,
  ) => {
    const made = await bench(state);
    const all: Sha256Hex[] = [];
    made.list.refuses.set("takeSealed", "files_unavailable");
    for (let n = 0; n < 27; n++) {
      made.world.now += 1;
      all.push(await made.send());
      await made.acts.scoreWaiting();
    }
    const isBad = (receipt: Sha256Hex) => all.indexOf(receipt) < 25;
    const told = value(await made.acts.state()).held.map(({ receipt }) => receipt);
    assert.deepEqual(told, all);
    made.list.refuses.clear();
    const partly = made.open({
      list: {
        ...made.listActs,
        takeSealed: async (taken) =>
          isBad(taken.receipt) ? { ok: false, code: "files_unavailable" } : made.listActs.takeSealed(taken),
      },
    });
    for (let go = 0; go < 2; go++) {
      made.world.now += 1;
      await partly.acts.scoreWaiting();
    }
    assert.deepEqual(
      all.filter((receipt) => made.list.held.get(receipt)?.state === "recorded"),
      all.slice(25),
    );
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "what the service did is told though its answer was lost, and is recorded anew once the AI is known": async (
    state,
  ) => {
    const made = await bench(state);
    const receipt = await made.send();
    made.list.loses.add("recordResult");
    assert.deepEqual(await came(made), ["waits not_taken"]);
    made.list.loses.clear();
    assert.deepEqual(await came(made), ["recorded"]);
    const { held, judged } = value(await made.acts.state());
    assert.deepEqual([held, judged.map((one) => one.receipt)], [[], [receipt]]);
    value(await made.acts.startRun(runAsked()));
    made.test.says = foundOf(results({ names: [MODEL, "north-large-1001"] }));
    await made.scorer.upkeep();
    assert.equal(made.list.recorded.at(-1)?.ai, NORTH);

    made.world.now += 1;
    const bad = await made.send({ change: () => "nothing" });
    made.list.loses.add("discardSealed");
    assert.deepEqual(await came(made), ["waits not_taken"]);
    made.list.loses.clear();
    assert.deepEqual(await came(made), []);
    const [last] = value(await made.acts.state()).judged;
    assert.deepEqual([last?.receipt, last?.came === "discarded" && last.because], [bad, "results_malformed"]);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "two goes at once lose nothing, nor does a test of Civicsmith's own recorded in the middle of one": async (state) => {
    const made = await bench(state);
    const receipt = await made.send();
    const { run } = value(await made.acts.startRun(runAsked()));
    let isFirst = true;
    const slow = made.open({
      list: {
        ...made.listActs,
        recordResult: async (given) => {
          const done = await made.listActs.recordResult(given);
          if (isFirst) {
            isFirst = false;
            await made.acts.scoreWaiting();
            made.test.says = foundOf(results({ names: [MODEL, "north-large-1001"] }));
            value(await made.acts.readRun({ run }));
          }
          return done;
        },
      },
    });
    await slow.acts.scoreWaiting();
    assert.deepEqual(
      value(await made.acts.state()).judged.map((one) => one.receipt),
      [receipt],
    );
    await made.acts.scoreWaiting();
    const last = made.list.recorded.at(-1);
    assert.deepEqual([last?.source.kind, last?.ai], ["team", NORTH]);
    assert.deepEqual(value(await made.acts.scoreWaiting()), { judged: [], left: 0 });
  },

  "a recorded result whose scoring anew brings the scorer down is tried again by the next release": async (state) => {
    const made = await bench(state);
    await made.send();
    await made.scorer.upkeep();
    value(await made.acts.startRun(runAsked()));
    made.test.says = foundOf(results({ names: [MODEL, "north-large-1001"] }));
    let falls = 0;
    const falling = made.open({
      list: {
        ...made.listActs,
        takeSealed: async () => {
          falls++;
          throw new Error("out of memory");
        },
      },
    });
    for (let go = 0; go < 5; go++) await falling.scorer.upkeep().catch(() => {});
    assert.equal(falls, 3);
    await made.open({ build: "build-2" }).scorer.upkeep();
    assert.deepEqual([made.list.recorded.at(-1)?.source.kind, made.list.recorded.at(-1)?.ai], ["team", NORTH]);
  },

  "each step of the upkeep that failed is told of": async (state) => {
    const made = await bench(state);
    value(await made.acts.startRun(runAsked()));
    made.test.beforeSaying = async () => {
      throw new Error("the first");
    };
    const failing = made.open({
      list: {
        ...made.listActs,
        statedFacts: async () => {
          throw new Error("the second");
        },
      },
    });
    await assert.rejects(failing.scorer.upkeep(), /the first.*the second/);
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
    await made.send({ change: () => "nothing" });
    made.list.refuses.set("discardSealed", "files_unavailable");
    assert.deepEqual(await came(made), ["waits not_taken"]);
    made.list.refuses.clear();
    assert.deepEqual(await came(made), ["discarded results_malformed"]);
    // One the service was made to drop since it was listed is told of no more.
    await made.send();
    made.list.refuses.set("takeSealed", "receipt_unknown");
    assert.deepEqual(await came(made), []);
    assert.deepEqual(value(await made.acts.state()).held, []);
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
    const [first, own, again] = made.list.recorded;
    assert.ok(first?.source.kind === "team" && first.source.receipt === early);
    assert.deepEqual([own?.source.kind, again?.source], ["civicsmith", first.source]);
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
    made.list.refuses.set("recordResult", "challenge_late");
    const discarded = value(await made.acts.scoreAgain({ receipt }));
    assert.equal(discarded.came === "discarded" && discarded.because, "challenge_late");
    assert.deepEqual([value(await made.acts.state()).judged, made.list.discarded], [[discarded], [receipt]]);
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
