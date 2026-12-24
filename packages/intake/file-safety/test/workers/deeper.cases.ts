// Deeper checks and the tools a file is sent to: which a member is shown, whom to ask of limited material, what is
// sent and to whom, and how a check ends.
import assert from "node:assert/strict";
import { handOver, limitToProjects, openToTeam } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  askDeeperCheck,
  type DeeperCheck,
  openOriginal,
  removeSecurityTool,
  securityTools,
  type ToolsAsked,
  verdictNotes,
} from "../../contract.ts";
import { pdf, png } from "./made.ts";
import {
  actor,
  type CallerName,
  CLEAN,
  DAY,
  everyRow,
  foundAs,
  HOUR,
  MINUTE,
  refusedWith,
  TIPS,
  value,
  WEEK,
  type World,
  warnedOf,
  world,
} from "./support.ts";

const HOST = { host: "scan.city.example" };
const REGION = { region: "eu1" };
const ask = (w: World, who: CallerName, document: Id<string>, ...tools: readonly { readonly tool: string }[]) =>
  w.ask(who, askDeeperCheck, { document, file: null, tools: tools.map(({ tool }) => tool) });
const checkOf = async (w: World, document: Id<string>): Promise<DeeperCheck> => {
  const { deeperCheck } = await w.shown("ann", document);
  return deeperCheck ?? assert.fail("no check is held");
};
const named = ({ tools }: ToolsAsked): readonly string[] => (tools ?? []).map(({ offered }) => offered);
const partsOf = ({ parts }: DeeperCheck) => parts.map(({ tool, result }) => [tool, result]);

export const Cases = casesObject({
  // canon:7e07pa — A deeper check
  // canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
  "a check runs the structure check, the built-in scanner and each tool shown, and ends clean once another engine agrees":
    async (state, env) => {
      const w = await world(state, env);
      const [core, box] = [await w.tool("metadefender-core", HOST), await w.tool("joe-sandbox")];
      const document = await w.scanned("ann", "a stranger's file", { name: "secret plans.txt" });
      const { deeperTools } = await w.shown("bo", document);
      assert.deepEqual(named(deeperTools), ["metadefender-core", "joe-sandbox"]);
      assert.equal(deeperTools.askInstead, null);
      const asked = value(await ask(w, "bo", document, core, box));
      assert.deepEqual([asked.state, asked.ended, asked.passedOver], ["waiting", null, []]);
      assert.deepEqual(partsOf(asked), [
        ["structure", null],
        ["clamav", null],
        ["metadefender-core", null],
        ["joe-sandbox", null],
      ]);
      assert.equal(value(await ask(w, "ann", document, core, box)).check, asked.check, "one under way is answered");
      await w.settle();
      const running = await checkOf(w, document);
      assert.deepEqual([running.state, partsOf(running)[3]], ["running", ["joe-sandbox", null]]);
      await w.pass(2 * MINUTE);
      const ended = await checkOf(w, document);
      assert.deepEqual([ended.state, ended.ended?.result], ["ended", "clean"]);
      assert.deepEqual(partsOf(ended), [
        ["structure", "not_flagged"],
        ["clamav", "clean"],
        ["metadefender-core", "clean"],
        ["joe-sandbox", "clean"],
      ]);
      const notes = await w.done("ann", verdictNotes, { document, file: null, after: null, limit: 50 });
      assert.equal(notes.items.filter(({ deeperCheck }) => deeperCheck === ended.check).length, 4);
      // Nothing sent says whose file it is, what it is called or who asked.
      const sent = JSON.stringify(w.scanner.calls);
      for (const word of ["secret plans", document, '"bo"', '"ann"']) assert.ok(!sent.includes(word), word);
      for (const member of ["ann", "bo"]) assert.ok(!everyRow(w).includes(`"${member}"`), member);
      assert.notEqual(
        value(await ask(w, "ann", document, core, box)).check,
        asked.check,
        "one that ended is asked anew",
      );
    },

  // canon:7e07pa — A deeper check
  "a check is flagged by a finding, a warning or the structure, and incomplete where a part could not run": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const core = await w.tool("metadefender-core", HOST);
    const ends = async (body: string | Uint8Array) => {
      const document = await w.scanned("ann", body);
      value(await ask(w, "ann", document, core));
      await w.settle();
      return { document, check: await checkOf(w, document) };
    };
    w.scanner.say("metadefender-core", "bad", foundAs("Trojan"));
    const bad = await ends("bad");
    assert.equal(bad.check.ended?.result, "flagged");
    assert.equal(await w.why(bad.document), "scan_hold", "what a part finds holds the file at once");
    w.scanner.say("metadefender-core", "odd", warnedOf("Odd"));
    assert.equal((await ends("odd")).check.ended?.result, "flagged");
    const launch = pdf("/OpenAction << /S /Launch /F (calc.exe) >>");
    assert.equal((await ends(launch)).check.ended?.result, "flagged");
    const script = pdf("/OpenAction 4 0 R", { objects: ["<< /S /JavaScript /JS (x) >>"] });
    assert.equal((await ends(script)).check.ended?.result, "clean", "a script alone is not flagged");
    const locked = pdf("", { trailer: "/Encrypt << /Filter /Standard /R 4 /V 4 >>" });
    assert.equal((await ends(locked)).check.ended?.result, "flagged");
    // A picture is judged by its source, and nobody looked into it.
    for (const [kind, picture] of [
      ["png", await png(4, 3)],
      ["tiff", new Uint8Array([0x49, 0x49, 0x2a, 0, 8, 0, 0, 0, 0, 0])],
    ] as const) {
      const { document, check } = await ends(picture);
      assert.deepEqual([partsOf(check)[0], check.ended?.result], [["structure", "not_scanned"], "incomplete"], kind);
      const notes = await w.done("ann", verdictNotes, { document, file: null, after: null, limit: 50 });
      const told = notes.items.filter(({ tool }) => tool === "structure").map(({ why, limit }) => [why, limit]);
      assert.deepEqual(told[0], ["unscannable", kind]);
    }
    w.scanner.say("metadefender-core", "slow", { result: "not-scanned", reason: "time-limit" });
    assert.equal((await ends("slow")).check.ended?.result, "incomplete");
    // The same engine through another tool is one engine, and agrees with nobody.
    w.scanner.answers.scanWith = ({ target }) => ({
      ok: true,
      verdicts: [w.scanner.verdict("metadefender-core", target.digest, { result: "clean" }, "clamav")],
    });
    assert.equal((await ends("same engine")).check.ended?.result, "incomplete");
  },

  // canon:tn6g84 — Only the bytes leave the team for an outside tool, and only to a tool the team enabled
  "a check is refused with no tool, a spent budget, too large a file, or other tools than were shown": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.scanned("ann", "a".repeat(101));
    const why = async () => {
      const { deeperTools } = await w.shown("ann", document);
      return deeperTools.tools === null ? deeperTools.why : null;
    };
    refusedWith(await ask(w, "ann", document), "no_tool_on");
    assert.equal(await why(), "no_tool_on");
    const small = await w.tool("sophos-intelix", { keepingConfirmed: true });
    refusedWith(await ask(w, "ann", document, small), "over_tools_size");
    assert.equal(await why(), "over_tools_size");
    await w.done("adm", removeSecurityTool, { tool: small.tool });
    const core = await w.tool("metadefender-core", { ...HOST, monthlyBudget: 1 });
    refusedWith(await ask(w, "ann", document), "tools_changed");
    const other = await w.tool("scanii", REGION);
    refusedWith(await ask(w, "ann", document, core), "tools_changed");
    refusedWith(await ask(w, "ann", document, core, { tool: "tool-none" }), "tools_changed");
    await w.done("adm", removeSecurityTool, { tool: other.tool });
    value(await ask(w, "ann", document, core));
    await w.settle();
    refusedWith(await ask(w, "ann", document, core), "budget_spent");
    assert.equal(await why(), "budget_spent");
    const [listed] = await w.done("adm", securityTools, {});
    assert.deepEqual([listed?.budgetSpent, listed?.usedThisMonth], [true, 1]);
    // The next month has a budget of its own.
    w.clock.advance(10 * 24 * HOUR);
    value(await ask(w, "ann", document, core));
    refusedWith(await ask(w, "ann", "INFO-2026-none000000000000" as Id<string>, core), "document_unknown");
    refusedWith(await w.ask("ann", askDeeperCheck, { document, file: "x", tools: [core.tool] }), "file_unknown");
    refusedWith(await ask(w, "run", document, core), "assistant_fenced");
    const ann = await w.as("ann");
    w.here.gone.add("ann");
    refusedWith(await w.ask(ann, askDeeperCheck, { document, file: null, tools: [] }), "not_a_session");
  },

  // canon:qqk2mf — Every outside tool states its data handling before it is enabled
  "a tool turned off after the ask, or spent, is sent nothing, and the check says it was passed over": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [core, other] = [
      await w.tool("metadefender-core", HOST),
      await w.tool("scanii", { ...REGION, monthlyBudget: 1 }),
    ];
    const [one, two] = [await w.bring("ann", "one"), await w.bring("ann", "two")];
    value(await ask(w, "ann", one, core, other));
    value(await ask(w, "ann", two, core, other));
    await w.done("adm", removeSecurityTool, { tool: core.tool });
    await w.pass(2 * MINUTE);
    assert.deepEqual((await checkOf(w, one)).passedOver, [{ tool: "metadefender-core", why: "no_longer_on" }]);
    assert.deepEqual((await checkOf(w, two)).passedOver, [
      { tool: "metadefender-core", why: "no_longer_on" },
      { tool: "scanii", why: "budget_spent" },
    ]);
    assert.deepEqual([w.scanner.sentTo("one"), w.scanner.sentTo("two")], [["scanii"], []]);
    // One passed over as the ask was made is told of too.
    const again = await w.tool("metadefender-core", HOST);
    const three = value(await ask(w, "ann", await w.scanned("ann", "three"), again));
    assert.deepEqual(three.passedOver, [{ tool: "scanii", why: "budget_spent" }]);
  },

  // canon:n3yhs6 — A tool that requires a private mode is checked for it on every call, before anything is sent
  "a tool that answers in another mode is switched off and gives no verdict, and a refused test leaves it so": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const core = await w.tool("metadefender-core", HOST);
    w.scanner.answers.scanWith = { ok: false, code: "private-mode-not-honored" };
    const document = await w.scanned("ann", "a file");
    value(await ask(w, "ann", document, core));
    await w.settle();
    const check = await checkOf(w, document);
    assert.deepEqual([partsOf(check)[2], check.ended?.result], [["metadefender-core", "not_scanned"], "incomplete"]);
    const [tool] = await w.done("adm", securityTools, {});
    assert.equal(tool?.state, "switched_off");
    refusedWith(await ask(w, "ann", document, core), "no_tool_on");
    const [note] = (await w.done("ann", verdictNotes, { document, file: null, after: null, limit: 9 })).items.filter(
      (one) => one.tool === "metadefender-core",
    );
    assert.equal(note?.why, "private-mode-not-honored");
  },

  // canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
  // canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
  "limited material goes to an outside company only as the member who holds it asks, and others are told whom to ask":
    async (state, env) => {
      const w = await world(state, env);
      const [core, company] = [await w.tool("metadefender-core", HOST), await w.tool("scanii", REGION)];
      const document = await w.scanned("ann", "in confidence", { limitedTo: [TIPS] });
      const tools = async (who: CallerName) => (await w.shown(who, document)).deeperTools;
      assert.deepEqual(
        [named(await tools("ann")), (await tools("ann")).askInstead],
        [["metadefender-core", "scanii"], null],
      );
      assert.deepEqual([named(await tools("bo")), (await tools("bo")).askInstead], [["metadefender-core"], "ann"]);
      // The assistant is told what a member who may not ask is, though it works for the one who may.
      assert.deepEqual([named(await tools("run")), (await tools("run")).askInstead], [["metadefender-core"], "ann"]);
      refusedWith(await ask(w, "bo", document, core, company), "not_the_receiver");
      value(await ask(w, "bo", document, core));
      await w.settle();
      assert.deepEqual(w.scanner.sentTo("in confidence"), ["metadefender-core"]);

      // Handed on, it is the one who holds it now that may.
      const [handed] = await w.done("ann", handOver, {
        documents: [document],
        to: actor("bo"),
        reason: "I am leaving",
      });
      value(handed?.outcome as { readonly ok: true; readonly value: unknown });
      assert.equal((await tools("ann")).askInstead, "bo");
      refusedWith(await ask(w, "ann", document, core, company), "not_the_receiver");
      value(await ask(w, "bo", document, core, company));
      await w.settle();
      assert.deepEqual(w.scanner.sentTo("in confidence"), ["metadefender-core", "metadefender-core", "scanii"]);
      // Once that one has left without handing it on, nobody can, a project's owner included.
      w.here.gone.add("bo");
      assert.equal((await tools("ann")).askInstead, "nobody");
      refusedWith(await ask(w, "ann", document, core, company), "not_the_receiver");
      await w.done("adm", removeSecurityTool, { tool: core.tool });
      const none = await tools("ann");
      assert.deepEqual(none.tools === null && none.why, "not_the_receiver");
      refusedWith(await ask(w, "ann", document), "not_the_receiver");
    },

  // canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
  "a check asked for while the material was open sends an outside company nothing once it is limited": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [core, company] = [await w.tool("metadefender-core", HOST), await w.tool("scanii", REGION)];
    const document = await w.scanned("ann", "open at first");
    value(await ask(w, "cy", document, core, company));
    await w.done("ann", limitToProjects, { documents: [document], projects: [TIPS], reason: "I was asked to" });
    await w.settle();
    const check = await checkOf(w, document);
    assert.deepEqual(check.passedOver, [{ tool: "scanii", why: "limited_since" }]);
    assert.deepEqual(w.scanner.sentTo("open at first"), ["metadefender-core"]);
    value(await ask(w, "ann", document, core, company));
    await w.settle();
    assert.ok(w.scanner.sentTo("open at first").includes("scanii"));
  },

  // canon:yp7jeh — Only a tool on the organization's own servers may scan every file routinely
  // canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
  "the weekly scan gives a tool of every file each file, but no outside company's tool limited material": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const handling = {
      recipient: "our own server",
      region: "the city's machine room",
      fileRetention: "none",
      resultRetention: "a week",
      ownServers: true,
      sharing: "none",
    };
    await w.tool("metadefender-core", { ...HOST, everyFile: true });
    // A generic tool's recipient is an administrator's word, which nothing here can judge.
    const generic = await w.tool("icap", {
      host: "icap.city.example",
      everyFile: true,
      settings: { engines: ["clamav"], handling },
    });
    assert.equal(generic.state, "on");
    await w.scanned("ann", "open");
    const kept = await w.scanned("ann", "in confidence", { limitedTo: [TIPS] });
    assert.deepEqual(w.scanner.sentTo("open"), ["metadefender-core", "icap"]);
    assert.deepEqual(w.scanner.sentTo("in confidence"), ["metadefender-core"]);
    const { deeperTools } = await w.shown("bo", kept);
    assert.deepEqual([named(deeperTools), deeperTools.askInstead], [["metadefender-core"], "ann"]);
    const [opened] = await w.done("ann", openToTeam, { documents: [kept], reason: "it may be shared" });
    value(opened?.outcome as { readonly ok: true; readonly value: unknown });
    await w.pass(WEEK);
    assert.ok(w.scanner.sentTo("in confidence").includes("icap"));
  },

  "a sandbox is asked no sooner than it says, and one that answers nothing leaves the check incomplete": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const box = await w.tool("joe-sandbox");
    const document = await w.scanned("ann", "a file");
    w.scanner.answers.sandboxResult = { ok: true, state: "running", pollAfterMs: 5 * MINUTE };
    value(await ask(w, "ann", document, box));
    await w.settle();
    assert.equal(w.scanner.called("sandboxResult").length, 0);
    await w.pass(2 * MINUTE);
    assert.equal(w.scanner.called("sandboxResult").length, 1);
    await w.pass(3 * MINUTE);
    assert.equal(w.scanner.called("sandboxResult").length, 1);
    w.scanner.answers.sandboxResult = { ok: false, code: "worker-unreachable", status: null };
    await w.pass(5 * HOUR);
    const check = await checkOf(w, document);
    assert.deepEqual(
      [check.state, check.ended?.result, partsOf(check)[2]],
      ["ended", "incomplete", ["joe-sandbox", "not_scanned"]],
    );
    assert.equal(w.scanner.called("submitToSandbox").length, 1);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a check cut short goes on from the parts it has, and sends no file twice to a sandbox that holds it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [box, core] = [await w.tool("joe-sandbox"), await w.tool("metadefender-core", HOST)];
    const document = await w.scanned("ann", "a file");
    w.scanner.answers.scanWith = () => new Promise(() => undefined);
    value(await ask(w, "ann", document, core, box));
    await w.settle();
    const cut = await checkOf(w, document);
    assert.deepEqual(
      [cut.state, partsOf(cut).slice(0, 3)],
      [
        "running",
        [
          ["structure", "not_flagged"],
          ["clamav", "clean"],
          ["metadefender-core", null],
        ],
      ],
    );
    const again = await world(state, env, { startedAt: w.clock.now() });
    await again.pass(HOUR);
    const ended = await checkOf(again, document);
    assert.deepEqual([ended.check, ended.ended?.result], [cut.check, "clean"]);
    assert.equal(again.scanner.called("submitToSandbox").length, 1);
  },

  // canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
  "a file that any part of a check finds to be other bytes goes out of use, until a scan reads its own again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const core = await w.tool("metadefender-core", HOST);
    const altered = { result: "not-scanned", reason: "digest-mismatch" } as const;
    for (const tool of ["clamav", "metadefender-core"]) {
      const document = await w.scanned("ann", `checked by ${tool}`);
      w.scanner.say(tool, `checked by ${tool}`, altered);
      if (tool === "clamav") w.scanner.say("metadefender-core", `checked by ${tool}`, altered);
      value(await ask(w, "ann", document, core));
      await w.settle();
      assert.equal(await w.why(document), "file_altered", tool);
      w.scanner.say("clamav", `checked by ${tool}`, CLEAN);
      await w.pass(DAY);
      assert.equal(await w.why(document), null, tool);
    }
  },

  // canon:a7gg5j — A hold is released by two different members, each with a reason
  "a second engine asked in the check that found something releases the hold where it finds the file clean": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const core = await w.tool("metadefender-core", HOST);
    const document = await w.scanned("ann", "a file");
    w.scanner.say("clamav", "a file", foundAs("Win.Test"));
    value(await ask(w, "ann", document, core));
    await w.settle();
    const [hold] = (await w.shown("ann", document)).holds;
    assert.equal(hold?.released?.how, "second_engine");
    assert.equal(await w.why(document), null);
  },

  // canon:vnqq4n — Verdict note
  "a sandbox that could not be called is noted as a sandbox that gave no answer": async (state, env) => {
    const w = await world(state, env);
    const box = await w.tool("joe-sandbox");
    const document = await w.scanned("ann", "a file");
    value(await ask(w, "ann", document, box));
    w.scanner.answers.tools = { ok: false, code: "worker-unreachable", status: null };
    await w.settle();
    const { items } = await w.done("ann", verdictNotes, { document, file: null, after: null, limit: 9 });
    const note = items.find(({ tool }) => tool === "joe-sandbox");
    assert.deepEqual([note?.looked, note?.result, note?.why], ["sandbox", "not_scanned", "service-unreachable"]);
  },

  // canon:2g5qmf — Weekly re-scans, and a scan that cannot run said plainly
  "a tool of every file is given each file once a week, however often the built-in scan is tried or a file opened":
    async (state, env) => {
      const w = await world(state, env);
      await w.tool("metadefender-core", { ...HOST, everyFile: true, monthlyBudget: 20 });
      w.scanner.say("clamav", "a file", { result: "not-scanned", reason: "signatures-absent" });
      const document = await w.scanned("ann", "a file");
      await w.pass(DAY);
      assert.ok(w.scanner.called("scan").length > 10);
      assert.equal(w.scanner.sentTo("a file").length, 1);
      w.scanner.say("clamav", "a file", CLEAN);
      await w.pass(WEEK - DAY - HOUR);
      assert.equal(w.scanner.sentTo("a file").length, 1);
      await w.pass(2 * HOUR);
      assert.equal(w.scanner.sentTo("a file").length, 2);
      // The week is over with nothing run yet, and a member opens the file.
      w.clock.advance(WEEK + HOUR);
      const both = ["own_device", "macros_off"] as const;
      value(await openOriginal(w.safety, await w.as("ann"), { document, file: null }, both));
      assert.equal(w.scanner.sentTo("a file").length, 2);
      await w.settle();
      assert.equal(w.scanner.sentTo("a file").length, 3);
    },
});
