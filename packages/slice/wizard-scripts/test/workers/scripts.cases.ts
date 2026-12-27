import assert from "node:assert/strict";
import { needs } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { member } from "@civicsmith/world";
import {
  copyScript,
  listScripts,
  recordScript,
  retireScript,
  reviseScript,
  SCRIPT_LIMITS,
  type ScriptBody,
  type ScriptsShown,
  type Step,
  scriptHistory,
  scriptsInUse,
  scriptVersions,
  useScript,
  WIZARD_SCRIPTS_PACKAGE,
} from "../../contract.ts";
import { bodyOf, interfaceOf, REASONED, read, step, TAKEN_BACK, used, worded, world } from "./world.ts";

type World = ReturnType<typeof world>;
const shown = async (w: World, show: ScriptsShown | null) =>
  (await w.done("bo", listScripts, { show, after: null, limit: 50 })).items;
const offeredOn = async (w: World, screen: string | null) =>
  (await w.done("bo", scriptsInUse, { screen, after: null, limit: 50 })).items.map(({ body }) => body.name);

export const Cases = casesObject({
  // canon:37g14z — A member authors a script by recording a walk-through or by asking the assistant
  "a recording holds screens and acts, and one that carries anything typed is refused by its step and leaves nothing":
    async (state, env) => {
      const w = world(state, env);
      const typed = { screen: "add", act: TAKEN_BACK, value: "a neighbor's name" };
      const steps = [{ screen: "home", act: null }, typed];
      const refusal = await w.ask("ann", recordScript, { script: null, name: "Bring in a record", steps });
      assert.deepEqual(refusal, { ok: false, code: "recording_carries_more", facts: [{ name: "step", value: 2 }] });
      assert.deepEqual([w.keeps(WIZARD_SCRIPTS_PACKAGE, "neighbor"), await shown(w, null)], [[], []]);

      const { script, version } = await w.done("ann", recordScript, {
        script: null,
        name: "Bring in a record",
        steps: [
          { screen: "home", act: null },
          { screen: "add", act: TAKEN_BACK },
        ],
      });
      const kept = await read(w, script);
      const unsaid = { what: null, why: null };
      assert.deepEqual(kept.body?.steps, [step("home", unsaid), step("add", { act: TAKEN_BACK, ...unsaid })]);
      assert.deepEqual([kept.state, kept.beginning, kept.by, version], ["draft", { how: "recorded" }, "ann", 1]);
      assert.equal(await w.refused("ann", useScript, { script, version }), "step_unexplained");
    },

  // canon:ka5293 — A team's script is versioned and retired, never deleted; no person approves or widens it, and every change is recorded
  "every version stays as it was written, and any contributing member revises, uses and retires another's script":
    async (state, env) => {
      const w = world(state, env);
      const first = bodyOf("Check a claim", step("question"), step("document"));
      const { script } = await used(w, first);
      const second = bodyOf("Check any claim", step("document", { why: "The words themselves decide" }));
      await w.done("bo", reviseScript, { script, version: 2, body: second, mark: null });
      assert.deepEqual([(await read(w, script, 2)).body, (await read(w, script, 3)).body], [first, second]);
      assert.deepEqual(await offeredOn(w, "question"), ["Check a claim"]);

      await w.done("bo", useScript, { script, version: 3 });
      await w.done("cy", retireScript, { script, reason: "The new screen says it all." });
      const { items } = await w.done("dee", scriptVersions, { script, after: null, limit: 50 });
      assert.deepEqual(
        items.map(({ version, by, used: was, beginning }) => [version, by, was, beginning]),
        [
          [3, "bo", "once", { how: "revised", version: 2 }],
          [2, "ann", "once", { how: "revised", version: 1 }],
          [1, "ann", "never", { how: "recorded" }],
        ],
      );
      const history = await w.done("dee", scriptHistory, { script, after: null, limit: 50 });
      assert.deepEqual(
        history.items.map(({ did, version, by, reason }) => [did, version, by, reason]),
        [
          ["recorded", 1, "ann", null],
          ["revised", 2, "ann", null],
          ["used", 2, "ann", null],
          ["revised", 3, "bo", null],
          ["used", 3, "bo", null],
          ["retired", null, "cy", "The new screen says it all."],
        ],
      );
      w.here.members.set("eve", member({ contributes: false }));
      assert.equal(await w.refused("eve", useScript, { script, version: 3 }), "capability_missing");
    },

  // canon:ka5293 — A team's script is versioned and retired, never deleted; no person approves or widens it, and every change is recorded
  "a script of the team's goes from draft to in use, to retired and back, and is listed where it stands": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { script } = await worded(w, bodyOf("Read a budget", step("document")));
    const stands = async () => {
      const lists = ["in_use", "drafts", "awaiting", "retired"] as const;
      const held = await Promise.all(lists.map(async (show) => ((await shown(w, show)).length > 0 ? [show] : [])));
      return [(await read(w, script)).state, ...held.flat()];
    };
    assert.deepEqual(await stands(), ["draft", "drafts"]);
    await w.done("ann", useScript, { script, version: 2 });
    assert.deepEqual(await stands(), ["in_use", "in_use"]);
    assert.equal(await w.refused("ann", useScript, { script, version: 2 }), "version_in_use");
    await w.done("ann", recordScript, { script, name: "Read a budget", steps: [{ screen: "home", act: null }] });
    assert.deepEqual(await stands(), ["in_use", "in_use", "drafts"]);
    await w.done("ann", retireScript, { script, reason: "Nobody walks it." });
    assert.deepEqual([await stands(), await offeredOn(w, null)], [["retired", "retired"], []]);
    assert.equal(await w.refused("ann", retireScript, { script, reason: "Again." }), "script_retired");
    await w.done("ann", useScript, { script, version: 2 });
    assert.deepEqual([await stands(), await offeredOn(w, null)], [["in_use", "in_use", "drafts"], ["Read a budget"]]);
    const { script: other } = await worded(w, bodyOf("Never used", step("home")));
    await w.done("ann", retireScript, { script: other, reason: "Not needed." });
    assert.equal((await read(w, other)).state, "retired");
  },

  // canon:3f44sq — A script is refused if it names a screen or act that does not exist, lacks a step's why, or tells a member what to conclude
  "a script is refused for each fault by its step, and nothing it holds is told": async (state, env) => {
    const w = world(state, env);
    const steps = [
      { screen: "home", act: null },
      { screen: "add", act: TAKEN_BACK },
      { screen: "question", act: REASONED },
    ];
    const { script } = await w.done("ann", recordScript, { script: null, name: "Three steps", steps });
    const [home, add, question] = [step("home"), step("add", { act: TAKEN_BACK }), step("question", { act: REASONED })];
    const refusal = (at: number, code: string) => ({ ok: false, code, facts: [{ name: "step", value: at }] });
    const revise = (...body: readonly Step[]) =>
      w.ask("ann", reviseScript, { script, version: 1, body: bodyOf("Three steps", ...body), mark: null });

    assert.deepEqual(await revise(home, step("document")), refusal(2, "step_not_recorded"));
    assert.deepEqual(await revise(home, home), refusal(2, "step_not_recorded"));
    // A draft beside an act that asks for a reason, or beside none, would speak for the member.
    const draft = "The Board broke its own rule.";
    assert.deepEqual(await revise(add, { ...question, draft }), refusal(2, "step_concludes"));
    assert.deepEqual(await revise({ ...home, draft }), refusal(1, "step_concludes"));
    assert.deepEqual(await revise(home, { ...add, trip: "no-such-wizard" }), refusal(2, "trip_unknown"));
    assert.deepEqual(await revise(home, { ...add, trip: script }), refusal(2, "trip_never_returns"));
    const long = "x".repeat(SCRIPT_LIMITS.why + 1);
    assert.deepEqual(await revise(home, { ...add, why: long }), refusal(2, "script_malformed"));

    const kept = await w.done("ann", reviseScript, {
      script,
      version: 1,
      body: bodyOf("Three steps", { ...question, why: " " }, { ...add, draft }),
      mark: null,
    });
    assert.deepEqual((await read(w, script, kept.version)).faults, [{ code: "step_unexplained", step: 1 }]);
    assert.deepEqual(await w.ask("ann", useScript, kept), refusal(1, "step_unexplained"));
    for (const [screen, act, code] of [
      ["nowhere", null, "screen_unknown"],
      ["home", "no_such_act", "act_unknown"],
    ] as const)
      assert.deepEqual(
        await w.ask("ann", recordScript, { script: null, name: "Lost", steps: [{ screen, act }] }),
        refusal(1, code),
      );
  },

  // canon:33gkza — A required wizard that fails blocks the release; a broken optional one is withdrawn until fixed
  "a script that names what a release took away is offered to nobody until it is there again": async (state, env) => {
    const w = world(state, env);
    const there = interfaceOf(w);
    const { script } = await used(w, bodyOf("Bring in a record", step("add", { act: TAKEN_BACK })));
    const isBroken = async () => (await shown(w, "in_use")).map(({ broken }) => broken);
    there.gone = [TAKEN_BACK];
    assert.deepEqual([await offeredOn(w, "add"), await isBroken()], [[], [true]]);
    assert.deepEqual((await read(w, script)).faults, [{ code: "act_unknown", step: 1 }]);
    there.gone = [];
    assert.deepEqual([await offeredOn(w, "add"), await isBroken()], [["Bring in a record"], [false]]);
    there.screens = ["home"];
    assert.deepEqual([await offeredOn(w, "add"), await isBroken()], [[], [true]]);
  },

  // canon:2t76ny — A wizard step may start another wizard and return to the step it left
  "a side trip leads to a wizard that is offered, never comes round to its own, and breaks nothing once it is gone":
    async (state, env) => {
      const w = world(state, env);
      const { script: aside } = await used(w, bodyOf("Find a rule", step("document")));
      const steps = [step("question", { trip: aside }), step("home", { trip: "publication-ceremony" })];
      const { script } = await used(w, bodyOf("Check a claim", ...steps));
      const back: ScriptBody = bodyOf("Find a rule", step("document", { trip: script }));
      const revision = { script: aside, version: 2, body: back, mark: null };
      assert.equal(await w.refused("ann", reviseScript, revision), "trip_never_returns");
      const gone = async () => (await w.done("bo", scriptsInUse, { screen: "question", after: null, limit: 5 })).items;
      assert.deepEqual((await gone())[0]?.tripsGone, []);
      await w.done("ann", retireScript, { script: aside, reason: "It is part of another." });
      assert.deepEqual((await gone())[0]?.tripsGone, [1]);
    },

  // canon:ka5293 — A team's script is versioned and retired, never deleted; no person approves or widens it, and every change is recorded
  "a copy is a script of its own that says what it was copied from, and shows that the original has changed": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const original = await used(w, bodyOf("Check a claim", step("question")));
    const copy = await w.done("bo", copyScript, { from: original, name: "Check a claim about money" });
    const from = { how: "copied", script: original.script, version: 2 } as const;
    assert.deepEqual((await read(w, copy.script)).beginning, { ...from, newer: null });
    const body = bodyOf("Check a claim", step("question", { why: "Said better" }));
    await w.done("ann", useScript, await w.done("ann", reviseScript, { ...original, body, mark: null }));
    const after = await read(w, copy.script);
    assert.deepEqual([after.beginning, after.body?.steps], [{ ...from, newer: 3 }, [step("question")]]);

    const shipped = bodyOf("Publication ceremony", step("home"));
    const taken = { wizard: "publication-ceremony", body: shipped };
    const ours = await read(w, (await w.done("bo", copyScript, { from: taken, name: null })).script);
    assert.deepEqual(ours.beginning, {
      how: "copied_from_civicsmith",
      wizard: "publication-ceremony",
      digest: ours.digest,
    });
    assert.equal(
      await w.refused("bo", copyScript, { from: { ...taken, wizard: "never-shipped" }, name: null }),
      "wizard_unknown",
    );
  },

  "lists go from the script begun last, page by page, and a position nobody gave is refused": async (state, env) => {
    const w = world(state, env);
    for (const name of ["One", "Two", "Three"]) await used(w, bodyOf(name, step("home")));
    const names: (string | null)[] = [];
    let after: string | null = null;
    do {
      const page: { items: readonly { name: string | null }[]; next: string | null } = await w.done("bo", listScripts, {
        show: null,
        after,
        limit: 2,
      });
      names.push(...page.items.map(({ name }) => name));
      after = page.next;
    } while (after !== null);
    assert.deepEqual(names, ["Three", "Two", "One"]);
    const first = await w.done("bo", scriptsInUse, { screen: "home", after: null, limit: 2 });
    const rest = await w.done("bo", scriptsInUse, { screen: "home", after: first.next, limit: 2 });
    assert.deepEqual([first.items.length, rest.items.map(({ body }) => body.name), rest.next], [2, ["One"], null]);
    assert.equal(await w.refused("bo", listScripts, { show: null, after: "nowhere", limit: 2 }), "position_malformed");
  },

  // canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
  "what a script lets be done is published as its acts would refuse": async (state, env) => {
    const w = world(state, env);
    const { ops } = w.holds({
      name: "@civicsmith/above" as typeof WIZARD_SCRIPTS_PACKAGE.name,
      scope: "meaning",
      tables: [],
      idKinds: [],
      dependsOn: [WIZARD_SCRIPTS_PACKAGE.name],
    });
    const { script } = await used(w, bodyOf("Check a claim", step("question")));
    await w.done("ann", retireScript, { script, reason: "Not needed." });
    const { kind, id } = { kind: useScript.description.target, id: script };
    assert.ok(kind !== null);
    const published = await needs(ops, await w.as("bo"), { kind, id });
    const refusals = Object.fromEntries(
      published.map(({ op, refusals: found }) => [op.name, found.map(({ code }) => code)]),
    );
    assert.deepEqual(refusals, {
      [reviseScript.description.name]: ["script_retired"],
      [useScript.description.name]: [],
      [retireScript.description.name]: ["script_retired"],
    });
  },
});
