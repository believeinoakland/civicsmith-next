import assert from "node:assert/strict";
import { deactivateProject, reactivateProject } from "@civicsmith/kernel-authority";
import { lifeOf } from "@civicsmith/slice-project-stances";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINE, MINUTE, TIPS, type Who, type World } from "@civicsmith/world";
import { stancesOf } from "@civicsmith/world-stances";
import * as C from "../../contract.ts";
import { FIRST, why } from "./support.ts";
import { cutOff, world } from "./world.ts";

const closing = (as: C.ClosedAs, given: object = {}) => ({
  project: TIPS,
  as,
  why: null,
  supersededBy: null,
  ...given,
});
const lifeIn = (w: World, who: Who = "ann") => w.done(who, C.projectLife, { project: TIPS, ...FIRST });
const wordsOf = (life: C.Life) => (life.is === "open" ? "open" : [life.as, life.by, life.why?.words ?? null]);

export const Cases = casesObject({
  // canon:tg3dnr — A project's states
  // canon:c8ww8a — Only owners deactivate and reactivate a project
  "a project closed as resolved reads so to all, is closed once, and is opened again by its owner": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { life, work } = await w.done("ann", C.closeProject, closing("resolved", { why: " We know now. " }));
    assert.deepEqual(wordsOf(life), ["resolved", "ann", "We know now."]);
    assert.deepEqual(life.is === "closed" && life.left, {
      state: "cannot_be_computed",
      gaps: [],
      more: false,
      withheld: false,
    });
    assert.deepEqual([work.open, work.awaited, work.withheld], [false, false, false]);
    assert.equal(lifeOf(stancesOf(w), TIPS), "closed");
    assert.equal(w.here.projects.get(TIPS)?.active, true);
    assert.equal(await w.refused("ann", C.closeProject, closing("abandoned")), "lifecycle_unchanged");
    assert.equal(await w.refused("ann", C.closeProject, closing("resolved")), "lifecycle_unchanged");
    await w.pass(MINUTE);
    const again = await w.done("ann", C.reopenProject, { project: TIPS, reason: "A roll came in." });
    assert.deepEqual(again.life, { is: "open" });
    assert.equal(await w.refused("ann", C.reopenProject, { project: TIPS, reason: "Again." }), "lifecycle_unchanged");
    const { history } = await lifeIn(w, "bo");
    assert.deepEqual(
      history.items.map((one) => [one.is, one.why?.words]),
      [
        ["reopened", "A roll came in."],
        ["closed", "We know now."],
      ],
    );
    const page = await w.done("bo", C.projectLife, { project: TIPS, after: null, limit: 1 });
    const rest = await w.done("bo", C.projectLife, { project: TIPS, after: page.history.next, limit: 1 });
    assert.deepEqual([...page.history.items, ...rest.history.items], history.items);
    assert.equal(rest.history.next, null);
    assert.equal(await w.refused("bo", C.projectLife, { project: TIPS, after: "x", limit: 1 }), "position_malformed");
  },

  // canon:y7gep2 — Authority over a project belongs to its owners
  // canon:8q1yq0 — A fork does not disclose the original
  "only an owner closes, and the project that took its place is told to whoever may learn of it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    assert.equal(await w.refused("bo", C.closeProject, closing("resolved")), "not_an_owner");
    assert.equal(await w.refused("dee", C.closeProject, closing("resolved")), "not_a_participant");
    assert.equal(await w.refused({ away: "ann" }, C.closeProject, closing("resolved")), "session_required");
    assert.deepEqual(await why(w.ask("ann", C.closeProject, closing("superseded", { supersededBy: "PROJ-2026-zz" }))), [
      "thing_unknown",
      ["PROJ-2026-zz"],
    ]);
    const wrong = [closing("resolved", { supersededBy: DUES }), closing("superseded", { supersededBy: TIPS })];
    for (const asked of wrong) assert.equal(await w.refused("ann", C.closeProject, asked), "arguments_malformed");
    const { life } = await w.done("ann", C.closeProject, closing("superseded", { supersededBy: MINE }));
    assert.equal(life.is === "closed" && life.supersededBy, MINE);
    const forBo = (await lifeIn(w, "bo")).life;
    assert.equal(forBo.is === "closed" && forBo.supersededBy, null);
  },

  // canon:5mwm51 — Recovery from interruption, and overlapping runs
  "abandoning a project lands as authority's act, and goes on where it was cut off": async (state, env) => {
    const w = world(state, env);
    const asked = closing("abandoned", { why: "Nobody has the time." });
    cutOff(w, "before");
    await assert.rejects(w.ask("ann", C.closeProject, asked));
    // Written here and not landed, it closes nothing.
    assert.deepEqual((await lifeIn(w)).life, { is: "open" });
    assert.deepEqual((await lifeIn(w)).history.items, []);
    assert.equal(lifeOf(stancesOf(w), TIPS), "open");
    await w.pass(MINUTE);
    cutOff(w, "after");
    await assert.rejects(w.ask("ann", C.closeProject, asked));
    assert.deepEqual(wordsOf((await lifeIn(w)).life), ["abandoned", "ann", "Nobody has the time."]);
    // Nothing of it is left to do.
    assert.equal(await w.refused("ann", C.closeProject, asked), "lifecycle_unchanged");
    assert.equal((await lifeIn(w)).history.items.length, 1);
    await w.pass(MINUTE);
    const reopening = { project: TIPS, reason: "We have it now." };
    cutOff(w, "before");
    await assert.rejects(w.ask("ann", C.reopenProject, reopening));
    assert.deepEqual(wordsOf((await lifeIn(w)).life), ["abandoned", "ann", "Nobody has the time."]);
    assert.equal((await lifeIn(w)).history.items.length, 1);
    await w.done("ann", C.reopenProject, reopening);
    assert.equal(w.here.projects.get(TIPS)?.active, true);
    const { life, history } = await lifeIn(w);
    assert.deepEqual([life.is, history.items.map(({ is }) => is)], ["open", ["reopened", "closed"]]);
  },

  // canon:tg3dnr — A project's states
  "a closing lends its words to no later deactivation, and authority's own is made good beside it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.here.projects.get(TIPS)?.owners.add("bo");
    cutOff(w, "before");
    await assert.rejects(w.ask("ann", C.closeProject, closing("abandoned", { why: "I give up." })));
    await w.pass(MINUTE);
    await w.done("bo", deactivateProject, { project: TIPS as never, reason: null });
    const own = (await lifeIn(w)).life;
    assert.deepEqual([wordsOf(own), own.is === "closed" && own.left], [["abandoned", "bo", null], null]);
    assert.equal(lifeOf(stancesOf(w), TIPS), "closed");
    assert.equal(await w.refused("ann", C.closeProject, closing("resolved")), "lifecycle_unchanged");
    const { life } = await w.done("ann", C.closeProject, closing("abandoned", { why: "So be it." }));
    assert.deepEqual(wordsOf(life), ["abandoned", "bo", "So be it."]);
    await w.pass(MINUTE);
    await w.done("bo", reactivateProject, { project: TIPS as never });
    assert.deepEqual((await lifeIn(w)).life, { is: "open" });
    await w.pass(MINUTE);
    await w.done("bo", deactivateProject, { project: TIPS as never, reason: null });
    assert.deepEqual(wordsOf((await lifeIn(w)).life), ["abandoned", "bo", null]);
  },

  // canon:tg3dnr — A project's states
  "one resolved stays closed once authority opens what it deactivated, and is opened in both at once": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    await w.done("ann", C.closeProject, closing("resolved", { why: "We know now." }));
    await w.pass(MINUTE);
    await w.done("ann", deactivateProject, { project: TIPS as never, reason: null });
    assert.deepEqual(wordsOf((await lifeIn(w)).life), ["abandoned", "ann", null]);
    await w.pass(MINUTE);
    await w.done("ann", reactivateProject, { project: TIPS as never });
    assert.deepEqual(wordsOf((await lifeIn(w)).life), ["resolved", "ann", "We know now."]);
    await w.pass(MINUTE);
    await w.done("ann", deactivateProject, { project: TIPS as never, reason: null });
    assert.deepEqual((await w.done("ann", C.reopenProject, { project: TIPS, reason: "Once more." })).life, {
      is: "open",
    });
    assert.equal(w.here.projects.get(TIPS)?.active, true);
  },
});
