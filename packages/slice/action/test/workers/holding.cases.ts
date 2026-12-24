// Litigation holds and pressure: who places one and on what, what it keeps, and who is told.
import assert from "node:assert/strict";
import { fileToDocket, markPressure } from "@civicsmith/slice-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { publish } from "./editions.ts";
import { account, actor, DAY, DUES, id, MINE, PAGE, said, TIPS, UNLAWFUL, value, world } from "./support.ts";

const LEGAL = { kind: "legal", note: said("They say they will sue.") } as const;
const CASE = "CASE-2026-aaaaaaaaaaaaaaaa";

export const Cases = casesObject({
  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  // canon:rtryvj — Nothing named in a hold is purged, published on a schedule, or cleared through the doorbell while it stands
  "whoever sees a thing may hold it, and nothing it covers is purged while the hold stands": async (state, env) => {
    const w = await world(state, env);
    const check = C.holdCheck(w.actions);
    const covers = (bundle: string) => check({ form: "bundle", bundle: id(bundle) });
    const office = await w.entity("office", "Town Clerk");
    const letter = await w.read("The letter we sent");
    const paper = await w.read("A paper of nobody's");
    const tips = await w.begin(office, { project: TIPS });
    const { entry } = await w.send(tips.action, { held: { document: letter } });
    const team = await w.begin(office);
    // With none standing anywhere, nothing is covered, whatever can't be told of it.
    assert.deepEqual([await covers("NONE-2026-1"), await check({ form: "whole" })], [false, false]);

    w.here.idle.add("bo");
    const held = await w.hold({ entry }, "bo");
    assert.deepEqual(held.on, { entry, action: tips.action });
    assert.deepEqual(await Promise.all([tips.action, letter, team.action, paper, TIPS, "NONE-2026-1"].map(covers)), [
      true,
      true,
      false,
      false,
      false,
      true,
    ]);
    const purged = await w.cleared({ form: "bundle", bundle: tips.action });
    assert.equal(purged.ok ? null : purged.code, "hold_in_place");
    assert.equal((await w.shown(tips.action)).held, true);
    await w.done("bo", C.releaseLitigationHold, { hold: held.hold, why: said("They wrote that it is settled.") });
    const code = await w.refused("bo", C.releaseLitigationHold, { hold: held.hold, why: said("Again.") });
    assert.deepEqual([await covers(tips.action), code], [false, "hold_released"]);

    // On a project the member was only invited to: each of its actions whole, and its records.
    const question = await w.open("Who signed the lease?", {}, "ann");
    await w.hold({ project: TIPS }, "cy");
    assert.deepEqual(await Promise.all([tips.action, letter, team.action, TIPS, question].map(covers)), [
      true,
      true,
      false,
      true,
      false,
    ]);
    assert.equal(
      await w.refused("bo", C.placeHold, { on: { project: MINE }, why: said("I know."), from: null }),
      "project_absent",
    );
    const hidden = await w.begin(office, { project: MINE });
    const unseen = { on: { action: hidden.action }, why: said("I know."), from: null } as const;
    assert.equal(await w.refused("bo", C.placeHold, unseen), "action_unknown");
  },

  // canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "a hold on a case keeps its whole project, and stops that case alone from going out": async (state, env) => {
    const w = await world(state, env);
    w.here.cases.add(`${TIPS} ${CASE}`);
    const office = await w.entity("office", "Town Clerk");
    const { action } = await w.begin(office, { project: TIPS });
    assert.equal(
      await w.refused("dee", C.placeHold, { on: { case: CASE, project: MINE }, why: said("x"), from: null }),
      "case_unknown",
    );
    await w.hold({ case: CASE, project: TIPS }, "bo");
    const check = C.holdCheck(w.actions);
    assert.equal(await check({ form: "bundle", bundle: id(action) }), true);
    const out = (of: string | null) => C.publicationHeld(w.actions, TIPS, of as never);
    assert.deepEqual([out(CASE), out("CASE-2026-bbbbbbbbbbbbbbbb"), out(null)], [true, false, false]);
    await w.hold({ project: TIPS }, "bo");
    assert.deepEqual([out("CASE-2026-bbbbbbbbbbbbbbbb"), out(null)], [true, true]);
  },

  // canon:6v3f9w — Nothing named in a litigation hold is purged
  "a hold on an action keeps what another package made for it": async (state, env) => {
    const made = new Map<string, C.ActionId>();
    const slots = (actions: C.Actions) =>
      value(C.registerBundleAction(actions, "filings", (bundle) => made.get(bundle) ?? null));
    const w = await world(state, env, { slots });
    const office = await w.entity("office", "Town Clerk");
    const { action } = await w.begin(office);
    const other = await w.begin(office);
    made.set("FILG-1", action);
    made.set("FILG-2", other.action);
    await w.hold({ action });
    assert.equal(await C.holdCheck(w.actions)({ form: "bundle", bundle: id("FILG-1") }), true);
  },

  // canon:7vkb7r — Litigation hold
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "releasing one is told of first by the holds the member sees, and an administrator is told only whom to ask of the rest":
    async (state, env) => {
      const w = await world(state, env);
      const office = await w.entity("office", "Town Clerk");
      const { action } = await w.begin(office, { project: DUES });
      const mine = await w.hold({ action }, "cy");
      const before = (who: "ann" | "cy", hold: string) => w.done(who, C.beforeReleasing, { hold });
      assert.deepEqual(
        [(await before("cy", mine.hold)).frees, (await before("cy", mine.hold)).freesInbox],
        [["actions"], true],
      );
      await w.hold({ project: MINE }, "ann");
      // Cy learns nothing by it of a hold on what she may not see.
      assert.equal((await before("cy", mine.hold)).freesInbox, true);
      assert.equal((await before("ann", mine.hold)).freesInbox, false);
      const wide = await w.hold({ project: DUES }, "cy");
      assert.deepEqual((await before("cy", mine.hold)).frees, []);
      assert.ok((await before("cy", wide.hold)).frees.includes("determinations"));
      const listed = (who: "ann" | "bo" | "cy") =>
        w.done(who, C.litigationHolds, { on: null, released: false, ...PAGE });
      assert.deepEqual([(await listed("cy")).items.length, (await listed("cy")).unseen], [2, []]);
      assert.deepEqual((await listed("bo")).unseen, []);
      // Dues is hidden now, and its hold is out of the administrator's sight.
      w.here.parted.add(`${DUES} ann`);
      assert.deepEqual([(await listed("ann")).items.length, (await listed("ann")).unseen], [1, ["cy"]]);
    },

  // canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
  // canon:2ch1t7 — Pressure is evidence
  // canon:7vkb7r — Litigation hold
  "a legal threat asks for a hold until a member places one or says that none is needed": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "Town Clerk");
    const { action } = await w.begin(office, { project: TIPS });
    const { entry, pressure } = await w.reply(action, { pressure: LEGAL });
    assert.deepEqual([pressure?.kind, pressure?.note.words], ["legal", "They say they will sue."]);
    assert.deepEqual(
      [await w.told("ann"), await w.told("bo"), await w.told("cy")],
      [["hold_unsaid"], ["hold_unsaid"], []],
    );
    const listed = async (who: "ann" | "cy" = "ann", holdUnsaid = false) =>
      (await w.done(who, C.pressures, { project: null, action: null, holdUnsaid, ...PAGE })).items;
    assert.deepEqual(
      (await listed()).map(({ came, hold }) => [came, hold]),
      [[{ entry, action }, "nobody_said"]],
    );
    assert.deepEqual(await listed("cy"), []);
    await w.done("bo", C.sayNoHoldNeeded, { from: { entry }, why: said("It is a form letter.") });
    assert.deepEqual(
      [await w.told("ann"), (await listed())[0]?.hold, (await listed("ann", true)).length],
      [[], "not_needed", 0],
    );
    const placed = await w.hold({ action }, "ann", { entry });
    assert.deepEqual(placed.from, { entry, action });
    assert.equal((await listed())[0]?.hold, "stands");
    assert.equal(await w.refused("ann", C.sayNoHoldNeeded, { from: { entry }, why: said("x") }), "no_hold_to_decline");

    // Marked otherwise, it says what stood before, and is no legal threat any more.
    const none = await w.done("ann", C.markActionPressure, { on: { entry }, pressure: null });
    assert.deepEqual([none.marked, await listed()], [null, []]);
    const again = { kind: "other", note: said("A complaint about us.") } as const;
    await w.done("ann", C.markActionPressure, { on: { entry }, pressure: again });
    const [last] = await listed();
    assert.deepEqual(
      [last?.kind, last?.hold, last?.before.map((one) => one?.kind ?? null)],
      ["other", null, [null, "legal"]],
    );
  },

  // canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
  // canon:z6r80t — Document pressure against supporters as evidence
  "pressure from elsewhere is recorded for a project or the team, seen so, and can open a question": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const record = { on: "2026-12-20", pressure: LEGAL, held: account("A lawyer rang.") } as const;
    const { pressure } = await w.done("bo", C.recordPressure, { project: TIPS, ...record });
    await w.done("ann", C.recordPressure, { project: null, ...record });
    const read = async (who: "ann" | "dee") =>
      (await w.done(who, C.pressures, { project: null, action: null, holdUnsaid: false, ...PAGE })).items;
    assert.deepEqual([(await read("ann")).length, (await read("dee")).length], [2, 1]);
    assert.equal(
      await w.refused("dee", C.placeHold, { on: { project: TIPS }, why: said("x"), from: { pressure } }),
      "pressure_unknown",
    );
    const asks = said("Who sent the lawyer?");
    const { question } = await w.done("bo", C.askFromAction, { from: { pressure }, asks, acknowledged: [] });
    const [, first] = await read("ann");
    assert.deepEqual([first?.opened, first?.project], [[question], TIPS]);
  },

  // canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
  // canon:7vkb7r — Litigation hold
  "what the docket marked as a legal threat asks for a hold too, before and after its feed is read": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const words = "The Board approved the lease of pier one.";
    const document = await w.read(words);
    const question = await w.open("What is so of the lease?");
    const paper = await w.paper(document, `${words}\n`);
    const finding = { key: "lease", question, claim: "The lease was approved without a vote", papers: [paper] };
    const { case: of, edition } = await publish(w, { project: TIPS, findings: [finding] });
    const letter = await w.read("Withdraw this or we will sue.");
    const from = { who: "other", name: "The Gazette" } as const;
    const states = {
      kind: "reaction",
      case: of,
      edition,
      reason: "They wrote about it.",
      from,
      received: "2026-12-22",
      origin: "a letter",
      contests: false,
      namesPrivatePerson: false,
      where: { on: "record_only" },
      summary: null,
    } as const;
    const { filing } = await w.done("dee", fileToDocket, {
      states: states as never,
      rests: { document: letter } as never,
    });
    await w.done("dee", markPressure, { filing, pressure: "legal", note: "From their counsel." });
    const read = async () =>
      (await w.done("ann", C.pressures, { project: TIPS, action: null, holdUnsaid: false, ...PAGE })).items.map(
        ({ came, note, by, hold }) => [came, note.words, by, hold],
      );
    const listed = [{ filing, case: of }, "From their counsel.", "dee"];
    assert.deepEqual(await read(), [[...listed, "nobody_said"]]);
    await w.settle();
    assert.deepEqual(await read(), [[...listed, "nobody_said"]]);
    assert.deepEqual(
      [await w.told("dee"), await w.told("bo"), await w.told("cy")],
      [["hold_unsaid"], ["hold_unsaid"], []],
    );
    const held = await w.hold({ project: TIPS }, "dee", { filing });
    assert.deepEqual(held.from, { filing, case: of });
    assert.deepEqual([await read(), await w.told("bo")], [[[...listed, "stands"]], []]);
    await w.done("dee", markPressure, { filing, pressure: null, note: "It is no threat." });
    assert.deepEqual(await read(), []);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:7vkb7r — Litigation hold
  "whoever placed a hold and the administrators are told once of its release, and of what went under it as unlawful":
    async (state, env) => {
      const other = [
        {
          project: TIPS,
          ground: "unlawful_to_hold",
          by: actor("cy"),
          at: "2026-12-23T09:30:00.000Z" as never,
          hold: "in_place",
        },
      ] as const;
      const source: C.RemovedUnderHoldSource = (after) =>
        after === null ? { removed: other, next: "1" } : { removed: [], next: after };
      const slots = (actions: C.Actions) => value(C.registerRemovedUnderHold(actions, "looks", source));
      const w = await world(state, env, { slots });
      const office = await w.entity("office", "Town Clerk");
      const { action } = await w.begin(office, { project: TIPS });
      w.clock.advance(DAY);
      const held = await w.hold({ project: TIPS }, "bo");
      await w.done("ann", C.expungeFromAction, {
        what: [{ act: (await w.shown(action)).name.act }],
        ground: UNLAWFUL,
        reason: "It names a child.",
      });
      await w.settle();
      // One for what went here, and one for what the other package tells of.
      const both = ["removed_under_hold", "removed_under_hold"];
      assert.deepEqual([await w.told("bo"), await w.told("ann"), await w.told("cy")], [both, both, []]);
      await w.done("ann", C.releaseLitigationHold, { hold: held.hold, why: said("It is over.") });
      assert.deepEqual([...(await w.told("bo"))].sort(), ["hold_released", ...both]);
      // Cy finds the project and does not work in it; she is told of her own hold there.
      await w.pass(DAY);
      const hers = await w.hold({ project: TIPS }, "cy");
      await w.done("bo", C.releaseLitigationHold, { hold: hers.hold, why: said("It is over.") });
      assert.deepEqual(await w.told("cy"), ["hold_released"]);
      await w.pass(2 * DAY);
      assert.equal((await w.told("bo")).length, 3);
    },

  // canon:9sq2hv — A notice of what to keep outside Civicsmith is sent by a member's own hand, and nothing records who read it
  "that a notice was sent is recorded by who sent it and when": async (state, env) => {
    const w = await world(state, env);
    const held = await w.hold({ project: TIPS }, "bo");
    const notice = { hold: held.hold, on: "2026-12-21", held: account("I told everybody at the meeting.") } as const;
    const { hold } = await w.done("bo", C.recordHoldNotice, notice);
    assert.deepEqual(
      hold.noticesSent.map(({ by, on }) => [by, on]),
      [["bo", "2026-12-21"]],
    );
  },
});
