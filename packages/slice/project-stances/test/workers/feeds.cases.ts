import assert from "node:assert/strict";
import { cascade, type RecordHold } from "@civicsmith/kernel-record";
import { type PackageStore, transact } from "@civicsmith/kernel-store";
import { setQuestionAside } from "@civicsmith/slice-inquiry";
import { drawingsOf, readQuestion } from "@civicsmith/slice-question-reading";
import { REEVALUATION_PACKAGE } from "@civicsmith/slice-reevaluation";
import { casesObject } from "@civicsmith/workers-test/cases";
import { HOUR, id, MINUTE, project, TIPS, value, type World } from "@civicsmith/world";
import { opened } from "@civicsmith/world/slice-inquiry";
import { conclude, drawOn, projectStancesRebuild, stanceFlags, standOn } from "../../contract.ts";
import { CLAIM, concluding, expungeVersion, on, question, reworded } from "./support.ts";
import { joiningOf, stancesOf, world } from "./world.ts";

/** What the question's own page says that a project makes of it. */
const drawing = async (w: World, its: string, of: string) => {
  const { items } = await w.done("ann", drawingsOf, { question: its, after: null, limit: 10 });
  return items.find(({ project }) => project === of)?.drawing ?? null;
};

export const Cases = casesObject({
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  "each of many projects is told of what was expunged, and in a copy put back all drawings are told in the end": async (
    state,
    env,
  ) => {
    const every = [..."abcdefghijklmnopqrstuv"].map((letter) => id(`PROJ-2026-${letter.repeat(16)}`));
    const w = world(state, env, {
      projects: Object.fromEntries(every.map((one) => [one, project(["ann"])])),
    });
    const last = every.at(-1) ?? TIPS;
    const { question: its } = await question(w);
    const other = (await opened(w, "What did the dredging cost?")) as string;
    const free = (await opened(w, "Who dredged the harbor?")) as string;
    for (const one of every) await w.done("ann", drawOn, on(one === last ? its : other, one));
    const { stance } = await w.done("ann", drawOn, on(its, last));
    await w.done("ann", conclude, { ...concluding(its, stance.act), project: last });
    await w.settle();
    assert.equal((await drawing(w, its, last))?.concluded?.claim, CLAIM);
    await expungeVersion(w, its);
    await w.settle();
    assert.equal((await drawing(w, its, last))?.concluded?.claim, null);

    const { rebuild } = projectStancesRebuild(stancesOf(w));
    for (let after = rebuild(null); after !== null; ) after = rebuild(after);
    await opened(w, "Who paid the dredger?");
    await w.settle();
    const { seen } = await w.done("ann", readQuestion, { question: free });
    await w.done("ann", setQuestionAside, { question: free, seen, reason: "Nobody knows.", to: "deferred" });
  },

  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "more was expunged at once than one batch holds, and all of it is told": async (state, env) => {
    const w = world(state, env);
    const all: string[] = [];
    for (let i = 0; i < 51; i += 1) {
      const { question: its } = await question(w, `What did dredge number ${i} cost?`);
      const { stance } = await w.done("ann", drawOn, on(its));
      await w.done("ann", standOn, { ...on(its), version: "first", reason: "It is the one.", was: stance.act });
      all.push(its);
    }
    await w.settle();
    for (const its of all) await expungeVersion(w, its);
    await w.settle();
    const told = await Promise.all(all.map((its) => drawing(w, its, TIPS)));
    assert.equal(told.filter((one) => one?.stands?.version === "first").length, 0);
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:cqpe2q — A cascade flags every direct dependent
  "a cascade set off before the clock was set back is replayed with those after it": async (state, env) => {
    const w = world(state, env);
    const its = (await opened(w, "What did the dredging cost?")) as string;
    const other = (await opened(w, "Who dredged the harbor?")) as string;
    const { stance } = await w.done("ann", drawOn, on(its));
    await w.settle();
    const { store, record } = w.holds(REEVALUATION_PACKAGE);
    const ctx = await w.as("ann");
    const producedBy = { component: REEVALUATION_PACKAGE.name, version: "0.1.0" };
    const setOff = (source: string) =>
      transact(store as unknown as PackageStore, { producedBy, actor: ctx.caller }, (tx) => {
        value(cascade(record() as RecordHold, tx, ctx, { cause: "source_status", source } as never));
        return { ok: true, value: true } as const;
      });
    w.clock.advance(HOUR);
    await reworded(w, its);
    w.clock.advance(-5 * MINUTE);
    // Three projects have more of them than one batch holds.
    for (let i = 0; i < 30; i += 1) setOff(other);
    await w.settle();
    const { flags } = stanceFlags(joiningOf(w), ctx, TIPS, null, 10);
    assert.deepEqual(
      flags.map(({ on: flagged }) => flagged),
      [stance.stance],
    );
    // Whoever may be told of each event still is, though a later one came at an earlier instant.
    for (const _ of [1, 2]) {
      w.clock.advance(-5 * MINUTE);
      await reworded(w, its);
      await w.settle();
    }
    assert.deepEqual(
      stanceFlags(joiningOf(w), ctx, TIPS, null, 10).flags.map(({ moved }) => moved.length),
      [3],
    );
  },
});
