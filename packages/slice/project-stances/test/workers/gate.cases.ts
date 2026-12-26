import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type CasesEnv, casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, id, MINE, member, project, SCHEDULER, STRANGER, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { opened } from "@civicsmith/world/slice-inquiry";
import { declareBar, gate, openToAll, projectBar, registerLife, registerOpened, thingsSeen } from "../../contract.ts";
import { aboveOf, joiningOf, stancesOf, world } from "./world.ts";

const NOWHERE = id("PROJ-2026-zzzzzzzzzzzzzzzz");
/** Of `TIPS`, which anybody may find: ann owns it, bo joined, cy is invited, dee takes no part. Of `MINE`, which is
 *  hidden: ann owns it, cy is invited. */
const begun = (state: DurableObjectState, env: CasesEnv) =>
  world(state, env, {
    members: { ann: member({ administers: true }), bo: member(), cy: member(), dee: member() },
    projects: {
      [TIPS]: project(["ann"], ["bo"], { invited: new Set(["cy"]) }),
      [MINE]: project(["ann"], [], { hidden: true, ownMatter: true, invited: new Set(["cy"]) }),
    },
  });
/** What the gate answers in short: how the caller reads, and `acts`, `owns` or why they may not. */
const judge = (w: World, ctx: CallContext, project: unknown): string => {
  const got = gate(stancesOf(w), ctx, project);
  if (!got.ok) return JSON.stringify(got);
  const { reads, acts } = got.value;
  return `${reads} ${acts.may ? (acts.owns ? "owns" : "acts") : acts.why}`;
};
const refused = (code: string) => JSON.stringify({ ok: false, code });

export const Cases = casesObject({
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:f0w48t — A non-participant asking about a discoverable project is told only that
  // canon:pf47py — An invited member who tries a joined member's act is told only joined members may, and to accept the invitation to proceed
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "each caller reads and acts as the table says": async (state, env) => {
    const w = begun(state, env);
    const table: readonly (readonly [Who, unknown, string])[] = [
      ["ann", NOWHERE, refused("project_absent")],
      ["ann", 7, refused("project_absent")],
      [SCHEDULER, NOWHERE, refused("project_absent")],
      [STRANGER, TIPS, refused("project_absent")],
      [SCHEDULER, MINE, "sees not_a_session"],
      [aiIn(TIPS), TIPS, "part not_a_session"],
      [aiIn(TIPS), MINE, refused("project_absent")],
      ["ann", TIPS, "part owns"],
      ["bo", TIPS, "part acts"],
      [{ away: "bo" }, TIPS, "part not_a_session"],
      ["cy", TIPS, refused("not_joined")],
      ["cy", MINE, refused("not_joined")],
      ["dee", TIPS, refused("not_a_participant")],
      ["dee", MINE, refused("project_absent")],
      [{ away: "dee" }, MINE, refused("project_absent")],
    ];
    for (const [who, project, answer] of table)
      assert.equal(judge(w, await w.as(who), project), answer, `${JSON.stringify(who)} ${String(project)}`);
    // One who left is anybody else.
    w.here.projects.get(TIPS)?.joined.delete("bo");
    assert.equal(judge(w, await w.as("bo"), TIPS), refused("not_a_participant"));
  },
  // canon:cpep47 — Administrators and the founder see every discoverable project in full
  "whose sight holds a project they take no part in reads it in full and acts in nothing": async (state, env) => {
    const w = begun(state, env);
    const seeing = async (who: string): Promise<CallContext> => {
      const ctx = await w.as(who);
      return { ...ctx, sight: { ...ctx.sight, projects: [TIPS], skeleton: [] } } as CallContext;
    };
    assert.equal(judge(w, await seeing("dee"), TIPS), "sees not_a_participant");
    assert.equal(judge(w, await seeing("cy"), TIPS), "sees not_joined");
  },
  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  // canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
  "a published case that opened a hidden project lets every member read it, but for what tells of a source": async (
    state,
    env,
  ) => {
    const w = begun(state, env);
    const bar = { project: MINE, bar: { capture: "A", connection: null }, reason: "She said so.", was: null } as const;
    const { act } = await w.done("ann", declareBar, bar);
    const page = { project: MINE, after: null, limit: 10 };
    assert.equal(await w.refused("dee", projectBar, page), "project_absent");
    aboveOf(w).opened.set(MINE, "team");
    assert.equal(judge(w, await w.as("dee"), MINE), "opened not_a_participant");
    assert.equal(judge(w, await w.as("cy"), MINE), "opened not_joined");
    assert.equal(judge(w, await w.as({ away: "dee" }), MINE), "opened not_a_session");
    assert.equal(judge(w, await w.as(aiIn(TIPS)), MINE), refused("project_absent"));
    assert.equal((await w.done("dee", projectBar, page)).bar?.why.words, "She said so.");
    assert.equal(await w.refused("dee", declareBar, { ...bar, was: act }), "not_a_participant");
    aboveOf(w).tells.add(act);
    const withheld = { act, drafted: null, words: null, gone: "source" };
    assert.deepEqual((await w.done("dee", projectBar, page)).bar?.why, withheld);
    assert.equal((await w.done("ann", projectBar, page)).bar?.why.words, "She said so.");
  },
  "each slot is filled once": async (state, env) => {
    const w = begun(state, env);
    const again = { ok: false, code: "slot_filled" };
    assert.deepEqual(
      registerOpened(stancesOf(w), () => null),
      again,
    );
    assert.deepEqual(
      registerLife(joiningOf(w), () => null),
      again,
    );
  },
  // canon:7zybq2 — An owner of the project declares, changes or withdraws its bar, with a reason
  "nobody but an owner declares a bar": async (state, env) => {
    const w = begun(state, env);
    const bar = { bar: { capture: "A", connection: null }, reason: "So it stands.", was: null } as const;
    assert.equal(await w.refused("bo", declareBar, { ...bar, project: TIPS }), "not_an_owner");
    assert.equal(await w.refused("cy", declareBar, { ...bar, project: TIPS }), "not_joined");
    assert.equal(await w.refused("dee", declareBar, { ...bar, project: MINE }), "project_absent");
  },
  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "a thing named is seen, withheld or gone as the caller saw it, and untold once a purge cleared it": async (
    state,
    env,
  ) => {
    const w = begun(state, env);
    const open = await opened(w, "Who approved the lease?");
    const limited = await opened(w, "Who told her?", { project: MINE }, "ann");
    const { document } = await bring(w, "The Board approved the lease.\n");
    const all = [open, limited, document, id("INQ-2026-9999")];
    const stances = stancesOf(w);
    assert.deepEqual(thingsSeen(stances, await w.as("ann"), all), ["seen", "seen", "seen", "untold"]);
    assert.deepEqual(thingsSeen(stances, await w.as("dee"), all), ["seen", "withheld", "seen", "untold"]);
    assert.deepEqual(
      all.map((thing) => openToAll(stances, thing)),
      [true, false, true, false],
    );
    await limit(w, document, [MINE]);
    assert.deepEqual(thingsSeen(stances, await w.as("dee"), [document]), ["withheld"]);
    assert.equal(openToAll(stances, document), false);
    // Removed, a thing stands to each as it did when it went.
    const paper = await bring(w, "The Board heard of it later.\n");
    for (const one of [document, paper.document])
      await w.done("ann", expungeDocument, { document: one, ground: { ground: "confidential" }, reason: "Not ours." });
    await w.settle();
    const both = [document, paper.document];
    assert.deepEqual(thingsSeen(stances, await w.as("ann"), both), ["gone", "gone"]);
    assert.deepEqual(thingsSeen(stances, await w.as("dee"), both), ["withheld", "gone"]);
    assert.deepEqual(
      both.map((thing) => openToAll(stances, thing)),
      [false, true],
    );
    await w.purge(paper.document);
    assert.deepEqual(thingsSeen(stances, await w.as("ann"), both), ["gone", "untold"]);
    assert.equal(openToAll(stances, paper.document), false);
  },
});
