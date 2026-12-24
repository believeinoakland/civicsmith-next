// What a project selected and the dates it set: by reference, undone as they were done, and told to each member as far as
// they may see what is named.
import assert from "node:assert/strict";
import { markCitable, readContent } from "@civicsmith/slice-content";
import { search } from "@civicsmith/slice-find";
import { endStep, planStep, setStepAside, startStep } from "@civicsmith/slice-steps";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { DAY, id, MINE, own, PAGE, TIPS, type World, world } from "./support.ts";

const WHY = "It bears on the matter.";
const change = (w: World, given: object, who: "ann" | "bo" = "bo") =>
  w.done(who, C.changeSelection, { project: TIPS, add: [], remove: [], why: null, ...given });
const selected = async (w: World, who: "ann" | "bo" | "eve" = "bo") =>
  (await w.done(who, C.selection, { project: TIPS, ...PAGE })).items.map((one) => one.selected);
const records = (...ids: readonly string[]) => ids.map((record) => ({ record }));
const step = async (w: World, work: string, apart: readonly string[] = []) =>
  (
    await w.done("bo", planStep, {
      work,
      place: { on: "project", project: TIPS },
      project: null,
      day: null,
      apart,
      start: false,
    })
  ).step.step;
const milestone = async (
  w: World,
  waitsFor: readonly C.WaitsForAsked[],
  given: object = {},
  who: "ann" | "bo" = "bo",
) =>
  (
    await w.done(who, C.setMilestone, {
      project: TIPS,
      milestone: null,
      name: own("The council votes"),
      day: "2026-12-30",
      waitsFor,
      reason: null,
      was: null,
      ...given,
    })
  ).milestone;
const milestones = async (w: World, who: "ann" | "bo" = "bo") =>
  (await w.done(who, C.milestones, { project: TIPS, ...PAGE })).items;

export const Cases = casesObject({
  // canon:kft6m2 — A joined participant who holds contribute adds to and removes from a project's selection
  // canon:emc1p6 — A project holds its selection of what bears on its objective by reference, never by copy
  "a selection is changed by reference, and each change undone as far as nobody touched the same thing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [letter, lease] = [await w.read("A letter."), await w.read("A lease.")];
    const port = await w.entity("body", "Port of Ellery");
    const { change: first } = await change(w, { add: records(letter, lease, port), why: WHY });
    assert.deepEqual([first?.added, first?.why?.words], [records(letter, lease, port), WHY]);
    assert.deepEqual(await selected(w), records(port, lease, letter));
    assert.equal((await change(w, { add: records(letter) })).change, null);
    assert.equal(
      await w.refused("bo", C.changeSelection, {
        project: TIPS,
        add: records("INFO-2026-0000000000000000"),
        remove: [],
        why: null,
      }),
      "thing_unknown",
    );
    await change(w, { remove: records(letter) }, "ann");
    await change(w, { add: records(letter) }, "ann");
    const undo = { project: TIPS, change: first?.act as string };
    const { change: undone } = await w.done("bo", C.undoSelection, undo);
    // The letter was taken out and put back since, so it is no longer this change's to undo.
    assert.deepEqual(
      [new Set(undone.removed), undone.undid, await selected(w)],
      [new Set(records(lease, port)), first?.act, records(letter)],
    );
    assert.equal(await w.refused("bo", C.undoSelection, undo), "nothing_to_undo");
    const { address } = await w.done("ann", markCitable, { document: lease, place: null, quote: null } as never);
    await w.done("ann", readContent, { document: lease, address });
    await change(w, { add: [{ piece: { document: lease, address } }] });
    const { items } = await w.done("bo", C.selectionHistory, { project: TIPS, ...PAGE });
    assert.equal(items.length, 5);
    const focus = C.focusReader(w.projects)(await w.as("bo"), TIPS, null, 10);
    assert.deepEqual(
      [focus?.named, C.focusReader(w.projects)(await w.as("bo"), MINE, null, 10)],
      [[letter, lease], null],
    );
  },

  // canon:1eemvj — An action lands on the set the member saw; a selection is never updated automatically
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  "what was removed under a selection is said to be gone, and flagged until a member looks": async (state, env) => {
    const w = await world(state, env);
    const [letter, lease] = [await w.read("A letter."), await w.read("A lease.")];
    await change(w, { add: records(letter, lease) });
    await w.expungeDocument(letter);
    await w.settle();
    const { items } = await w.done("bo", C.selection, { project: TIPS, ...PAGE });
    assert.deepEqual(
      items.map((one) => one.gone),
      [false, true],
    );
    const flags = async () => (await w.done("bo", C.flagsOn, { project: TIPS, ...PAGE })).items;
    const [flag] = await flags();
    assert.deepEqual(
      [flag?.on, flag?.moved.map(({ source }) => source), (await w.page()).flagged],
      ["selection", [letter], true],
    );
    const look = { project: TIPS, on: "selection", note: own("It is no loss."), seen: String(flag?.last) };
    assert.equal(await w.refused("bo", C.lookedAtFlag, { ...look, seen: "2026-01-01T00:00:00Z" }), "moved");
    await w.done("bo", C.lookedAtFlag, look);
    assert.deepEqual([await flags(), await w.refused("bo", C.lookedAtFlag, look)], [[], "not_flagged_here"]);
    assert.equal(await w.refused("bo", C.lookedAtFlag, { ...look, on: "work" }), "not_flagged_here");
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:a1sssq — An invited member sees the skeleton; a joined one works
  // canon:7cvd5p — The skeleton excludes the project's own content and participants
  "what a member may not see is left out and said to be, and one only invited sees questions and documents": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [letter, secret] = [await w.read("A letter."), await w.read("A tip.")];
    await w.limit(secret, [MINE]);
    const port = await w.entity("body", "Port of Ellery");
    await change(w, { add: records(letter, secret, port) }, "ann");
    const asked = await w.question("Did the port pay?");
    await w.draw(asked);
    const read = await w.done("bo", C.selection, { project: TIPS, ...PAGE });
    assert.deepEqual([read.items.map((one) => one.selected), read.withheld], [records(port, letter), true]);
    // Taking out what one may not see changes nothing, and tells nothing.
    assert.equal((await change(w, { remove: records(secret) })).change, null);
    assert.equal((await selected(w, "ann")).length, 3);
    const skeleton = (who: "cy" | "bo") => w.done(who, C.projectSkeleton, { project: TIPS, ...PAGE });
    assert.deepEqual((await skeleton("cy")).items, [
      { question: asked, words: "Did the port pay?" },
      { document: letter },
    ]);
    assert.equal(await w.refused("dee", C.projectSkeleton, { project: MINE, ...PAGE }), "project_absent");
    assert.equal(await w.refused("run", C.projectSkeleton, { project: TIPS, ...PAGE }), "class_refused");
  },

  // canon:apz22m — A milestone is set by one project and never shared, and a question is done for it only when this project has concluded on it
  // canon:psdvea — Deferred, dismissed or set-aside work is not done, and a milestone never reads met when the work was dropped
  // canon:a796a9 — A step is done when it has ended, and a member may take a stuck item off a milestone, on the record
  "a milestone waits for this project's conclusions and steps, is stuck by what was dropped, and says what was taken off":
    async (state, env) => {
      const w = await world(state, env);
      const { asked } = await w.evidenced("Did the port pay?");
      const call = await step(w, "Call the clerk.");
      const made = await milestone(w, [{ question: asked }, { step: call }]);
      assert.deepEqual([made.stands, made.looks], ["open", "ahead"]);
      const elsewhere = await w.question("Who signed?");
      const set = { project: TIPS, name: own("A vote"), day: "2027-01-05", reason: null, milestone: null, was: null };
      assert.equal(
        await w.refused("bo", C.setMilestone, { ...set, waitsFor: [{ question: elsewhere }] }),
        "not_drawn_on",
      );
      assert.equal(await w.refused("bo", C.setMilestone, { ...set, waitsFor: [] }), "waits_for_nothing");
      await w.conclude(asked, "first");
      await w.done("bo", setStepAside, { step: call, reason: null });
      assert.equal((await milestones(w))[0]?.stands, "stuck");
      const off = { project: TIPS, milestone: made.milestone, reason: "She left.", was: made.act };
      assert.equal(await w.refused("bo", C.takeOffMilestone, { ...off, item: { step: "STEP-1" } }), "thing_unknown");
      const { milestone: left } = await w.done("bo", C.takeOffMilestone, { ...off, item: { step: call } });
      assert.deepEqual(
        [left?.stands, left?.looks, left?.takenOff.map(({ why, item }) => [why.words, item])],
        ["met", null, [["She left.", { step: call }]]],
      );
      const act = left?.act as string;
      assert.equal(
        await w.refused("bo", C.takeOffMilestone, { ...off, was: act, item: { question: asked } }),
        "waits_for_nothing",
      );
      // What a new list leaves out is taken off on the record too, with that list's reason.
      const other = await step(w, "Write to the clerk.", [call]);
      const revise = { milestone: made.milestone, was: act };
      assert.equal(
        await w.refused("bo", C.setMilestone, { ...set, ...revise, waitsFor: [{ step: other }] }),
        "reason_missing",
      );
      const next = await milestone(w, [{ step: other }], { ...revise, reason: "It changed.", day: "2027-01-05" });
      assert.deepEqual([next.stands, next.takenOff.length, next.takenOff[1]?.why.words], ["open", 2, "It changed."]);
      assert.equal((await w.done("bo", C.takeOffMilestone, { ...off, was: next.act, item: null })).milestone, null);
    },

  // canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
  // canon:fvhdxe — When a member leaves a team or a project, the owners are told once which dated items routed to-dos to them
  "a milestone past its day is told once to all who joined, and a reminder to who asked for it alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const call = await step(w, "Call the clerk.");
    const made = await milestone(w, [{ step: call }]);
    const remind = (on: string | null, who: "bo" | "dee" = "bo") =>
      w.done(who, C.remindMeOfMilestone, { project: TIPS, milestone: made.milestone, on });
    assert.equal((await remind("2026-12-28")).milestone.remindMe, "2026-12-28");
    await remind("2026-12-28", "dee");
    assert.equal((await milestones(w, "ann"))[0]?.remindMe, null);
    assert.deepEqual(await w.told(), []);
    w.clock.advance(6 * DAY);
    assert.deepEqual(
      [(await milestones(w))[0]?.looks, await w.told(), await w.told("ann")],
      ["nearing", ["milestone_reminder: reminder"], []],
    );
    w.clock.advance(3 * DAY);
    assert.deepEqual(
      [(await milestones(w))[0]?.looks, await w.told("ann"), await w.told("eve")],
      ["overdue", ["milestone_overdue: overdue"], []],
    );
    await remind(null);
    assert.deepEqual(await w.told(), ["milestone_overdue: overdue"]);
    assert.deepEqual(C.remindersLeft(w.projects, TIPS, "dee" as never), []);
    w.here.left.add("dee");
    assert.deepEqual(C.remindersLeft(w.projects, TIPS, "dee" as never), [made.milestone]);
    await w.settle();
    // A reminder ended stays ended though they come back.
    w.here.left.delete("dee");
    assert.equal((await w.done("dee", C.milestones, { project: TIPS, ...PAGE })).items[0]?.remindMe, null);
    await w.done("bo", startStep, { step: call, takeOver: false });
    await w.done("bo", endStep, { step: call, note: null });
    assert.deepEqual([(await milestones(w))[0]?.stands, await w.told("ann")], ["met", []]);
  },

  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "a milestone tells a member nothing of what is withheld from them, and keeps it when they revise it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const secret = await w.question("Who told us?", { project: MINE });
    await w.draw(secret, "ann");
    const call = await step(w, "Call the clerk.");
    const made = await milestone(w, [{ question: secret }, { step: call }], {}, "ann");
    assert.deepEqual([made.stands, made.withheld], ["open", false]);
    await w.done("bo", startStep, { step: call, takeOver: false });
    await w.done("bo", endStep, { step: call, note: null });
    const [seen] = await milestones(w);
    assert.deepEqual([seen?.stands, seen?.withheld, seen?.waitsFor.length], ["undetermined", true, 1]);
    await milestone(w, [{ step: call }], {
      milestone: made.milestone,
      reason: "Its day moved.",
      was: made.act,
      day: "2027-02-01",
    });
    assert.deepEqual(
      (await milestones(w, "ann"))[0]?.waitsFor.map((one) => "question" in one),
      [false, true],
    );
    assert.equal((await milestones(w, "ann"))[0]?.takenOff.length, 0);
  },

  // canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  // canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
  // canon:7senfn — Authority, for a look
  "the packages below are told what a project is about, and what was done in it, for a call that sees it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [port, lot] = [await w.entity("body", "Port of Ellery"), await w.entity("parcel", "Lot nine")];
    await w.objective("Whether it paid.", { scope: { about: [port, lot], from: "2026-01-01", to: null } });
    const asked = await w.question("Did the port pay?", { about: [{ entity: port }] });
    await w.draw(asked);
    await w.cite(asked, await w.read("A receipt."));
    await w.version(asked, "first");
    await w.conclude(asked, "first");
    const call = await step(w, "Call the clerk.");
    await milestone(w, [{ step: call }]);
    const vendor = await w.entity("institution", "Acme Paving");
    await change(w, { add: records(vendor) });
    const [bo, dee, cy] = [await w.as("bo"), await w.as("dee"), await w.as("cy")];
    assert.deepEqual(C.factsReader(w.projects)(bo, TIPS), {
      about: [{ entity: port }],
      days: { from: "2026-01-01", to: null },
      places: ["Lot nine"],
    });
    const { projects, concerns } = C.concernsReader(w.projects);
    assert.deepEqual(
      [new Set(concerns(bo, TIPS)?.entities), concerns(bo, TIPS)?.published],
      [new Set([port, lot, vendor]), false],
    );
    assert.deepEqual([projects(dee), concerns(dee, MINE)], [[TIPS], null]);
    const lane = (ctx: typeof bo) => {
      const read = C.projectsTimeline(w.projects)(ctx, { over: [id(port)], from: "2026-12-01", to: "2026-12-30" });
      return read.ok ? read.value.map(({ kind, lane: at, concerns: on }) => [kind, at, on]) : [];
    };
    assert.deepEqual(lane(bo), [
      ["project_milestone", "what_we_did", [port]],
      ["project_concluded", "what_we_did", [port]],
    ]);
    assert.deepEqual(lane(cy), []);
    const work = C.PROJECT_WORK_ID.prefix;
    const [item] = state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE name LIKE '%slice_projects%held'")
      .toArray();
    const [row] = state.storage.sql.exec(`SELECT bundle FROM "${item?.name}" WHERE kind = 'work'`).toArray();
    const sees = C.objectiveReader(w.projects);
    assert.ok(String(row?.bundle).startsWith(work));
    assert.deepEqual(
      [sees(bo, row?.bundle as never), sees(cy, row?.bundle as never), sees(bo, asked)],
      [true, false, false],
    );
  },

  // canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
  "a search finds what a project says of itself for who sees it, and nothing that names a question": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.objective("Whether the wharfinger was paid.");
    const call = await step(w, "Call the clerk.");
    await milestone(w, [{ step: call }], { name: own("The wharfinger answers") });
    const { asked } = await w.evidenced("Did the port pay?");
    await w.conclude(asked, "first", { comment: own("The wharfinger is mistaken.") });
    await w.settle();
    const found = async (who: "bo" | "cy") => {
      const ask = {
        query: "wharfinger",
        within: { in: "whole", from: null },
        only: null,
        lanes: null,
        on: null,
        join: null,
      };
      const answer = await w.done(who, search, { ask, after: null, limit: 20 } as never);
      return JSON.stringify(answer).match(/PWORK-[\w-]+|STANCE-[\w-]+/g) ?? [];
    };
    assert.deepEqual([new Set(await found("bo")).size, (await found("cy")).length], [1, 0]);
  },
});
