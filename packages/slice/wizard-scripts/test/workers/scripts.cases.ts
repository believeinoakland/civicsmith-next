import assert from "node:assert/strict";
import { needs } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, MINE, member, TIPS } from "@civicsmith/world";
import {
  acceptScriptProposal,
  approveScript,
  askForScript,
  copyScript,
  expungeScriptWords,
  finishWizard,
  listScripts,
  openScriptProposals,
  proposeScript,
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
  scriptWordsExpungedUnderHold,
  setAsideScriptProposal,
  shareScript,
  takeInScript,
  timesFinished,
  useScript,
  WIZARD_SCRIPTS_PACKAGE,
  wizardScriptsRebuild,
} from "../../contract.ts";
import {
  bodyOf,
  DRAFTLESS,
  interfaceOf,
  REASONED,
  read,
  SHIPPED,
  scriptsOf,
  step,
  TAKEN_BACK,
  used,
  worded,
  world,
} from "./world.ts";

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
      { screen: "question", act: DRAFTLESS },
    ];
    const { script } = await w.done("ann", recordScript, { script: null, name: "Three steps", steps });
    const [home, add, question] = [step("home"), step("add", { act: TAKEN_BACK }), step("question", { act: REASONED })];
    const refusal = (at: number, code: string) => ({ ok: false, code, facts: [{ name: "step", value: at }] });
    const revise = (...body: readonly Step[]) =>
      w.ask("ann", reviseScript, { script, version: 1, body: bodyOf("Three steps", ...body), mark: null });

    assert.deepEqual(await revise(home, step("document")), refusal(2, "step_not_recorded"));
    assert.deepEqual(await revise(home, home), refusal(2, "step_not_recorded"));
    // A draft beside an act that takes none or weighs more, or beside no act, would speak for the member.
    const draft = "The Board broke its own rule.";
    assert.deepEqual(await revise(add, { ...question, draft }), refusal(2, "step_concludes"));
    assert.deepEqual(await revise(step("question", { act: DRAFTLESS, draft })), refusal(1, "step_concludes"));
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

      // Retired itself, it can be used no more as it stands, and is gone on with by a new version.
      await w.done("ann", retireScript, { script, reason: "The other is retired." });
      assert.equal(await w.refused("ann", useScript, { script, version: 2 }), "trip_unknown");
      const without = bodyOf("Check a claim", step("question"), step("home"));
      const next = await w.done("ann", reviseScript, { script, version: 2, body: without, mark: null });
      assert.equal((await read(w, script)).state, "retired");
      await w.done("ann", useScript, next);
      assert.equal((await gone())[0]?.version, 3);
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

    const taken = { wizard: "publication-ceremony", body: SHIPPED };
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
    const other = { ...taken, body: bodyOf("Publication ceremony", step("home"), step("question")) };
    assert.equal(await w.refused("bo", copyScript, { from: other, name: null }), "wizard_text_differs");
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
      [reviseScript.description.name]: [],
      [useScript.description.name]: [],
      [retireScript.description.name]: ["script_retired"],
      [approveScript.description.name]: ["script_approved"],
      [shareScript.description.name]: ["script_retired"],
    });
  },

  // canon:qb6wyp — A shared script is approved by the importing team before use
  "another team's script is read by all and worked on by none until a member approves it, and its file names nobody":
    async (state, env) => {
      const w = world(state, env);
      const { script: aside } = await used(w, bodyOf("Find a rule", step("document")));
      const body = bodyOf("Check a claim", step("question", { trip: aside }), step("home"));
      const { script: ours } = await used(w, body);
      const reason = "Riverside asked for it.";
      assert.equal(await w.refused("ann", shareScript, { script: ours, version: 1, reason }), "step_unexplained");
      const { file } = await w.done("ann", shareScript, { script: ours, version: 2, reason });
      assert.ok(!["ann", reason, ours, aside].some((told) => file.includes(told)));

      const { script } = await w.done("bo", takeInScript, { file });
      const again = await w.done("cy", takeInScript, { file });
      assert.deepEqual([again, (await shown(w, "awaiting")).length], [{ script, version: 1, already: true }, 1]);
      const held = await read(w, script);
      assert.deepEqual(held.beginning, { how: "taken_in", team: w.team() });
      assert.deepEqual([held.state, held.body?.steps], ["awaiting", [step("question"), step("home")]]);
      const one = { script, version: 1 };
      for (const refusal of [
        await w.refused("bo", useScript, one),
        await w.refused("bo", copyScript, { from: one, name: null }),
        await w.refused("bo", askForScript, { wish: "Shorter", from: one }),
      ])
        assert.equal(refusal, "script_not_approved");
      await w.done("bo", retireScript, { script, reason: "Not now." });
      await w.done("cy", approveScript, { script });
      assert.equal((await read(w, script)).state, "draft");
      await w.done("bo", useScript, one);
      for (const wrong of ["{}", file.replace("script.1", "script.2"), "Dear team"])
        assert.equal(await w.refused("bo", takeInScript, { file: wrong }), "script_file_unreadable");
      const altered = file.replace("Check a claim", "Check no claim");
      assert.equal(await w.refused("bo", takeInScript, { file: altered }), "script_file_altered");
      interfaceOf(w).screens = ["home"];
      assert.equal(await w.refused("bo", takeInScript, { file }), "screen_unknown");
    },

  // canon:p6cndm — Wherever wizards begin, a standard mark in a standard place: hover shows them and how often members finish them; a click starts or records one
  "how often a wizard was finished is counted, and nothing kept says who finished": async (state, env) => {
    const w = world(state, env);
    const { script } = await used(w, bodyOf("Check a claim", step("question")));
    const { script: draft } = await worded(w, bodyOf("Not yet", step("home")));
    w.here.members.set("eve", member({ contributes: false }));
    for (const who of ["eve", "dee"]) await w.done(who, finishWizard, { wizard: "publication-ceremony" });
    await w.done("dee", finishWizard, { wizard: script });
    assert.equal(await w.refused("dee", finishWizard, { wizard: draft }), "wizard_unknown");
    const wizards = ["publication-ceremony", script, draft, "never-shipped"];
    assert.deepEqual((await w.done("bo", timesFinished, { wizards })).finished, [2, 1, 0, null]);
    assert.deepEqual([w.keeps(WIZARD_SCRIPTS_PACKAGE, "eve"), w.keeps(WIZARD_SCRIPTS_PACKAGE, "dee")], [[], []]);
  },

  // canon:33gkza — A required wizard that fails blocks the release; a broken optional one is withdrawn until fixed
  "a broken script is told to whoever put it in use, or to nobody yet once they have left, until it is whole": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { script } = await used(w, bodyOf("Bring in a record", step("home"), step("add")));
    const told = async () =>
      (await w.items("bo", WIZARD_SCRIPTS_PACKAGE)).map(({ subject, summary, addressed }) => [
        subject.id,
        summary.values,
        addressed,
      ]);
    assert.deepEqual(await told(), []);
    interfaceOf(w).screens = ["home"];
    const values = { name: "Bring in a record", step: 2 };
    assert.deepEqual(await told(), [[script, values, [{ to: "member", member: "ann" }]]]);
    w.here.members.set("ann", member({ active: false }));
    assert.deepEqual(await told(), [[script, values, "nobody_yet"]]);
    interfaceOf(w).screens = ["home", "add"];
    assert.deepEqual(await told(), []);
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:ktrr5h — The assistant proposes; a member confirms, and no machine approves a wizard script
  "a proposed script is no script until a member takes it up, and is decided once": async (state, env) => {
    const w = world(state, env);
    const first = await used(w, bodyOf("Check a claim", step("question")));
    const { request } = await w.done("bo", askForScript, { wish: "Say it better", from: first });
    assert.deepEqual(w.requests.at(-1)?.ask, {
      wish: "Say it better",
      from: { ...first, body: bodyOf("Check a claim", step("question")) },
    });
    const ai = { ai: "bo", over: { kind: "record" } } as const;
    const better = { script: first.script, body: bodyOf("Check any claim", step("question"), step("document")) };
    const wordless = { ...better, body: bodyOf("Check any claim", step("question", { why: null })) };
    assert.equal(await w.refused(ai, proposeScript, { request, proposal: wordless }), "step_unexplained");
    // What needs no knowledge of the acts is told to whoever proposes.
    for (const [wrong, code] of [
      [{ draft: "The Board erred." }, "step_concludes"],
      [{ act: DRAFTLESS, draft: "The Board erred." }, "step_concludes"],
      [{ trip: "no-such-wizard" }, "trip_unknown"],
      [{ trip: first.script }, "trip_never_returns"],
    ] as const) {
      const sent = { ...better, body: bodyOf("Check any claim", step("question", wrong)) };
      assert.equal(await w.refused(ai, proposeScript, { request, proposal: sent }), code);
    }
    const { proposal } = await w.done(ai, proposeScript, { request, proposal: better });
    const { proposal: other } = await w.done(ai, proposeScript, {
      request: null,
      proposal: { script: null, body: bodyOf("Another", step("home")) },
    });
    const open = async (of: string | null) =>
      (await w.done("cy", openScriptProposals, { request: of, after: null, limit: 5 })).items;
    assert.deepEqual(
      (await open(request)).map(({ id, machine, proposal: said }) => [id, machine, said]),
      [[proposal, true, better]],
    );
    assert.deepEqual([(await open(null)).length, (await shown(w, null)).length], [2, 1]);

    const edited = (body: ScriptBody) =>
      ({ proposal, taken: { uptake: "edited", content: { script: first.script, body } } }) as const;
    const added = edited(bodyOf("Check any claim", step("home")));
    assert.equal(await w.refused("cy", acceptScriptProposal, added), "step_not_recorded");
    const taken = await w.done("cy", acceptScriptProposal, edited(bodyOf("Check any claim", step("document"))));
    const kept = await read(w, taken.script, taken.version);
    assert.deepEqual([kept.version, kept.used, kept.beginning, kept.by], [3, "never", { how: "proposed" }, "cy"]);
    assert.deepEqual(kept.began, { proposal, machine: true, uptake: "edited" });
    await w.done("cy", setAsideScriptProposal, { proposal: other, reason: null });
    assert.deepEqual(await open(null), []);
    assert.equal(await w.refused("ann", setAsideScriptProposal, { proposal: other, reason: null }), "proposal_unknown");
    const apart = async (who: string, about: readonly string[] | null = null) =>
      (await w.done(who, openScriptProposals, { request: null, after: null, limit: 9, aside: true, about })).items.map(
        (one) => [one.id, one.aside?.by, one.aside?.reason, one.taken?.by],
      );
    assert.deepEqual([await apart("ann"), await apart("ann", [MINE])], [[[other, "cy", null, undefined]], []]);
    await w.done("ann", acceptScriptProposal, { proposal: other, taken: { uptake: "as_proposed" } });
    assert.deepEqual([await open(null), await apart("bo")], [[], [[other, "cy", null, "ann"]]]);
    for (const id of [proposal, other])
      assert.equal(
        await w.refused("cy", acceptScriptProposal, { proposal: id, taken: { uptake: "as_proposed" } }),
        "proposal_unknown",
      );
  },

  // canon:nzhmby — Machine work is labeled as the machine's until a member takes it up
  "a version written from one that began as a proposal says so too, and as edited once it says something else": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const ai = { ai: "bo", over: { kind: "record" } } as const;
    const body = bodyOf("Find a rule", step("document"));
    const { proposal } = await w.done(ai, proposeScript, { request: null, proposal: { script: null, body } });
    const first = await w.done("ann", acceptScriptProposal, { proposal, taken: { uptake: "as_proposed" } });
    const began = async ({ script, version }: typeof first) => (await read(w, script, version)).began;
    const copy = await w.done("bo", copyScript, { from: first, name: null });
    assert.deepEqual(await began(copy), { proposal, machine: true, uptake: "as_proposed" });
    const reworded = bodyOf("Find a rule", step("document", { why: "The words decide" }));
    const next = await w.done("bo", reviseScript, { ...copy, body: reworded, mark: null });
    assert.deepEqual(await began(next), { proposal, machine: true, uptake: "edited" });
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a script proposed in a run over a project is open to those alone who see the project": async (state, env) => {
    const w = world(state, env);
    const propose = (project: typeof MINE, name: string) =>
      w.done(aiIn(project), proposeScript, {
        request: null,
        proposal: { script: null, body: bodyOf(name, step("home")) },
      });
    const { proposal } = await propose(MINE, "Hidden");
    await propose(TIPS, "Shared");
    const open = async (who: string) =>
      (await w.done(who, openScriptProposals, { request: null, after: null, limit: 1 })).items.map(
        ({ proposal: { body } }) => body.name,
      );
    assert.deepEqual([await open("ann"), await open("bo")], [["Hidden"], ["Shared"]]);
    const asked = { request: null, after: proposal, limit: 1 };
    assert.equal(await w.refused("bo", openScriptProposals, asked), "arguments_malformed");
    assert.equal(await w.refused("bo", setAsideScriptProposal, { proposal, reason: null }), "proposal_unknown");
    const ground = { ground: "confidential" } as const;
    assert.equal(await w.refused("bo", expungeScriptWords, { item: { proposal }, ground }), "proposal_unknown");
    // The hold is asked of the project alone, and the words are its rows.
    const { proposal: another } = await propose(MINE, "Concealed");
    await w.done("ann", expungeScriptWords, { item: { proposal: another }, ground });
    // canon:a19qth — Purge clears declared tables only, and names the store it clears
    await w.done("ann", setAsideScriptProposal, { proposal, reason: "Buried" });
    const aside = { request: null, after: null, limit: 9, aside: true };
    const why = async (who: string, about: readonly string[] | null) =>
      (await w.done(who, openScriptProposals, { ...aside, about })).items.map((one) => one.aside?.reason);
    assert.deepEqual([await why("ann", [MINE]), await why("bo", [MINE]), await why("bo", null)], [["Buried"], [], []]);
    await w.purge(MINE);
    assert.deepEqual(
      ["Hidden", "Concealed", "Buried", proposal].map((said) => w.keeps(WIZARD_SCRIPTS_PACKAGE, said)),
      [[], [], [], []],
    );
    assert.deepEqual(await open("bo"), ["Shared"]);
  },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  "words removed for good are gone with their digest, what was done stays, and every other text that may hold them is named":
    async (state, env) => {
      const w = world(state, env);
      const secret = "Ask the clerk's brother";
      const ai = { ai: "bo", over: { kind: "record" } } as const;
      const proposal = { script: null, body: bodyOf("Find a rule", step("document", { what: secret })) };
      const { proposal: from } = await w.done(ai, proposeScript, { request: null, proposal });
      const { script } = await w.done("ann", acceptScriptProposal, {
        proposal: from,
        taken: { uptake: "as_proposed" },
      });
      await w.done("ann", useScript, { script, version: 1 });
      const copy = await w.done("bo", copyScript, { from: { script, version: 1 }, name: null });
      const { digest } = await read(w, script);
      const ground = { ground: "confidential" } as const;
      const gone = await w.done("bo", expungeScriptWords, { item: { script, version: null }, ground });
      assert.deepEqual(gone.stillHeld, [{ script: copy.script, version: 1 }, { proposal: from }]);
      const after = await read(w, script);
      assert.deepEqual([after.state, after.body, after.digest, after.by], ["draft", null, null, "ann"]);
      for (const { item, held } of [
        { item: { script: copy.script, version: 1 }, held: [{ proposal: from }] },
        { item: { proposal: from }, held: [] },
      ])
        assert.deepEqual((await w.done("bo", expungeScriptWords, { item, ground })).stillHeld, held);
      assert.deepEqual(
        [secret, String(digest)].map((text) => w.keeps(WIZARD_SCRIPTS_PACKAGE, text)),
        [[], []],
      );
      const { items } = await w.done("bo", scriptHistory, { script, after: null, limit: 5 });
      assert.deepEqual(
        items.map(({ did }) => did),
        ["proposal_taken_up", "used", "text_expunged"],
      );
      const again = { item: { script, version: 1 }, ground };
      assert.equal(await w.refused("bo", expungeScriptWords, again), "nothing_to_expunge");
      assert.equal(await w.refused("bo", expungeScriptWords, again, { password: null }), "password_required");
      // What stands is worked out from what happened alone, as after a copy is put back.
      assert.equal(wizardScriptsRebuild(scriptsOf(w)).rebuild(null), null);
      assert.equal((await read(w, script)).state, "draft");
    },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "words that went into another script by way of a request are named, though the proposal went with its project":
    async (state, env) => {
      const w = world(state, env);
      const from = await used(w, bodyOf("Check a claim", step("question")));
      const proposal = { script: null, body: bodyOf("Check it quickly", step("question")) };
      const asked = async () => (await w.done("ann", askForScript, { wish: "Shorter", from })).request;
      const first = await w.done(aiIn(MINE), proposeScript, { request: await asked(), proposal });
      const became = await w.done("ann", acceptScriptProposal, { ...first, taken: { uptake: "as_proposed" } });
      await w.purge(MINE);
      const open = await w.done(aiIn(TIPS), proposeScript, { request: await asked(), proposal });
      const item = { script: from.script, version: null };
      const gone = await w.done("ann", expungeScriptWords, { item, ground: { ground: "confidential" } });
      assert.deepEqual(gone.stillHeld, [became, open]);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold stops the confidential ground, and a removal that goes on under one is told once, and never of what": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { script } = await used(w, bodyOf("Check a claim", step("question")));
    await w.done("ann", retireScript, { script, reason: "It names a neighbor." });
    const all = { script, version: null };
    const remove = (ground: object, item: object = all) =>
      w.refused("bo", expungeScriptWords, { item, ground } as never);
    w.here.hold = true;
    assert.equal(await remove({ ground: "confidential" }), "hold_in_place");
    assert.equal(await remove({ ground: "lawful_demand", demandKind: "no-such", demand: "1" }), "demand_kind_unlisted");
    assert.equal(await remove({ ground: "unlawful_to_hold" }), "accepted");
    w.here.hold = null;
    assert.equal(await remove({ ground: "unlawful_to_hold" }, { script, act: 4 }), "accepted");
    assert.deepEqual(w.keeps(WIZARD_SCRIPTS_PACKAGE, "neighbor"), []);
    const { expunged, next } = scriptWordsExpungedUnderHold(scriptsOf(w), null, 10);
    assert.deepEqual(
      expunged.map(({ ground, by, hold }) => [ground, by, hold]),
      [
        ["unlawful_to_hold", "bo", "in_place"],
        ["unlawful_to_hold", "bo", "unknown"],
      ],
    );
    assert.deepEqual(scriptWordsExpungedUnderHold(scriptsOf(w), next, 10), { expunged: [], next });
  },
});
