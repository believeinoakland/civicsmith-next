import assert from "node:assert/strict";
import { checkNow } from "@civicsmith/slice-operations";
import { declareBar } from "@civicsmith/slice-project-stances";
import { endStep, startStep } from "@civicsmith/slice-steps";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, MINE, MINUTE, SCHEDULER, STRANGER, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { pagesOf } from "@civicsmith/world/intake-fetch";
import { cited, opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import * as C from "../../contract.ts";
import { condition, drawn, evidence, flow, placed, planned, purchase, stated } from "./support.ts";
import { projectsOf, world } from "./world.ts";

type Name = "project_went_quiet" | "watched_source_news" | "condition_gaps";
/** The items of one kind a member is told now. */
const told = async (w: World, name: Name, who: Who = "ann") =>
  (await w.items(who, C.PROJECTS_PACKAGE)).filter(({ kind }) => kind.name === name);
const closing = { project: TIPS, as: "resolved", why: null, supersededBy: null } as const;
const STAGES = ["award", "invoice", "payment"];
const whole = (document: string) => ({ document: document as never, place: null });

export const Cases = casesObject({
  // canon:p9sry9 — When the work goes quiet, the system shows once where the evidence stands against the condition
  // canon:wqpag1 — With the condition unmet and nothing left to try, the members choose to watch, close or revise
  // canon:m3nb22 — A count is a disclosure
  "that the work went quiet is told once a spell, to those who joined and see all of it": async (state, env) => {
    const w = world(state, env);
    const quiet = async (who: Who = "ann") =>
      (await told(w, "project_went_quiet", who)).map(({ id, summary }) => [
        id.split(":").slice(2).join(":"),
        summary.code,
      ]);
    await stated(w, "Whether the tips were shared.");
    await w.settle();
    assert.deepEqual(await quiet(), []);
    const question = await drawn(w, "Who took the tips?");
    const step = await planned(w, "Ask the clerk.", { on: "questions", questions: [question] }, true);
    await w.settle();
    assert.deepEqual(await quiet(), []);
    await w.pass(MINUTE);
    const { ended } = (await w.done("ann", endStep, { step, note: null })).step;
    await w.settle();
    for (const who of ["ann", "bo"]) assert.deepEqual(await quiet(who), [[ended, "cannot_be_computed"]]);
    for (const who of ["dee", SCHEDULER, STRANGER]) assert.deepEqual(await quiet(who), []);
    const [item] = await told(w, "project_went_quiet", "bo");
    assert.deepEqual([item?.case, item?.addressed], [{ kind: "project", id: TIPS }, [{ to: "member", member: "bo" }]]);
    const doors = async (who: Who) =>
      (await told(w, "project_went_quiet", who)).flatMap(({ door }) =>
        Array.isArray(door) ? door.map(({ op }) => op.name) : [],
      );
    assert.deepEqual(await doors("bo"), ["state_objective", "set_condition"]);
    assert.deepEqual(await doors("ann"), ["close_project", "state_objective", "set_condition"]);

    // A step on what bo may not see: from then on bo can't be told whether the work is quiet.
    const hidden = await opened(w, "What do we know?", { project: MINE });
    const own = await planned(w, "Ask our own source.", { on: "questions", questions: [hidden] });
    await w.settle();
    assert.deepEqual([await quiet("ann"), await quiet("bo")], [[], []]);
    await w.pass(MINUTE);
    await w.done("ann", startStep, { step: own, takeOver: false });
    const { ended: later } = (await w.done("ann", endStep, { step: own, note: null })).step;
    await w.settle();
    assert.deepEqual([await quiet("ann"), await quiet("bo")], [[[later, "cannot_be_computed"]], []]);

    // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
    // A spell from before a copy was put back is not told again once something moves; the next one is.
    const { rebuild } = C.projectsRebuild(projectsOf(w));
    for (let from = rebuild(null); from !== null; from = rebuild(from));
    await w.pass(MINUTE);
    const bar = { capture: "B", connection: "C" } as never;
    await w.done("ann", declareBar, { project: TIPS, bar, reason: "It is enough.", was: null });
    await w.settle();
    assert.deepEqual(await quiet("ann"), []);
    const next = await planned(w, "Ask again.", { on: "questions", questions: [question] }, true);
    const { ended: last } = (await w.done("ann", endStep, { step: next, note: null })).step;
    await w.settle();
    assert.deepEqual(await quiet("ann"), [[last, "cannot_be_computed"]]);
    await w.done("ann", C.closeProject, closing);
    assert.deepEqual(await quiet("ann"), []);
  },

  // canon:yhdy2t — One check across many instances is one item with many instances
  // canon:y4pt33 — Triage proposals and gaps
  "what the condition still needs is one item a need, every gap an instance, as each reader sees it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    await purchase(w);
    const pier = await entity(w, "body", "Pier one");
    const question = await drawn(w, "Who took the tips?");
    await placed(w, pier, "award", String((await bring(w, "The award.")).document));
    const secret = String((await bring(w, "The invoice.", { limitedTo: [MINE] })).document);
    await placed(w, pier, "invoice", secret);
    await stated(w, "Whether the pier was bought lawfully.");
    await w.done("ann", C.setCondition, condition([flow(pier, { stages: STAGES }), flow(pier), evidence(question)]));
    const gaps = async (who: Who = "ann") =>
      (await told(w, "condition_gaps", who))
        .map(({ summary, instances }) => [summary.code, instances.map(({ title }) => title)])
        .sort();
    const [few, more] = [
      ["stage", ["Pier one"]],
      ["stage", ["Pier one", "Pier one"]],
    ] as const;
    const asked = ["evidence", ["Who took the tips?"]];
    assert.deepEqual(await gaps("ann"), [asked, few]);
    // The invoice, which bo can't see, is lacking to two needs, and told under each.
    assert.deepEqual(await gaps("bo"), [asked, few, more]);
    assert.deepEqual(await gaps("dee"), []);
    await w.done("ann", C.closeProject, closing);
    assert.deepEqual(await gaps("ann"), []);
  },

  // canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
  "a look that finds something new at a watched source is told once, to those who joined": async (state, env) => {
    const w = world(state, env);
    const address = "https://harbor.example.gov/roll.txt";
    const { document } = await capture(w, address, "The roll.");
    const question = await drawn(w, "Who took the tips?");
    await cited(w, question, whole(document));
    await stated(w, "Whether the tips were shared.");
    await w.done("ann", C.setCondition, condition([evidence(question)]));
    const { watched } = await w.done("ann", C.watchWork, { project: TIPS, watched: true, reason: "It isn't settled." });
    const [source] = watched?.sources ?? [];
    const act = String(source !== undefined && "watch" in source && source.watch);
    const news = async (who: Who = "bo") =>
      (await told(w, "watched_source_news", who)).map(({ summary, subject }) => [
        ...[summary.code, summary.values.address, subject.id !== document],
      ]);
    assert.deepEqual(await news(), []);
    for (const text of ["The roll, again.", "The roll, a third time."]) {
      pagesOf(w).set(address, { type: "text/plain", body: new TextEncoder().encode(text) });
      await w.pass(DAY / 4);
      await w.done("ann", checkNow, { act });
      await w.settle();
    }
    const one = ["changed", address, true];
    for (const who of ["bo", "ann"]) assert.deepEqual(await news(who), [one, one]);
    assert.deepEqual(await news("dee"), []);

    // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
    const before = await w.done("ann", C.readProject, { project: TIPS });
    const feed = () => C.workChangedAfter(projectsOf(w), TIPS, null, 100);
    const done = feed();
    assert.deepEqual(
      done.changes.map(({ did }) => did),
      ["objective_stated", "condition_set", "watched"],
    );
    const { rebuild } = C.projectsRebuild(projectsOf(w));
    for (let from = rebuild(null); from !== null; from = rebuild(from));
    await w.settle();
    // Nothing from before a copy was put back is told again, and every act is in its place.
    assert.deepEqual(await news(), []);
    assert.deepEqual(feed(), done);
    const after = await w.done("ann", C.readProject, { project: TIPS });
    assert.deepEqual({ ...after, progress: before.progress }, before);
    await w.done("ann", C.closeProject, closing);
    const { changes } = C.workChangedAfter(projectsOf(w), TIPS, done.next, 100);
    assert.deepEqual(
      changes.map(({ did, position }) => [did, Number(position)]),
      [
        ["closed", 4],
        ["watched", 5],
      ],
    );
  },
});
