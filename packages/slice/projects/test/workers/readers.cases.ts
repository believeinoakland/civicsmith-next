import assert from "node:assert/strict";
import { search } from "@civicsmith/slice-find";
import { changeSelection } from "@civicsmith/slice-project-journal";
import { drawOn } from "@civicsmith/slice-project-stances";
import { listCases } from "@civicsmith/slice-public-read";
import { dischargeStage } from "@civicsmith/substrate-calendar";
import { declareRelation, testify } from "@civicsmith/substrate-entities";
import { deriveThrough, editSystemRule } from "@civicsmith/substrate-ties";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DAY, DUES, MINE, MINUTE, STRANGER, TIPS, type Who, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { cited, concluded, opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { aboveOf } from "@civicsmith/world-stances";
import * as C from "../../contract.ts";
import { condition, drawn, evidence, flow, paid, placed, purchase, stated, workOf } from "./support.ts";
import { projectsOf, stakesOf, world } from "./world.ts";

const paper = async (w: World, words: string, limitedTo?: string) =>
  String((await bring(w, words, limitedTo === undefined ? {} : ({ limitedTo: [limitedTo] } as never))).document);
const closing = { project: TIPS, as: "resolved", why: null, supersededBy: null } as const;

export const Cases = casesObject({
  // canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
  // canon:ejktdf — Search, traversal and the assistant's looking start inside the project's selection, with the whole record one visible step away
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  "what a project is about is told each package beneath as far as the call sees the project and what it names": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const p = projectsOf(w);
    await purchase(w);
    const [board, pier] = [await entity(w, "body", "The harbor board"), await entity(w, "parcel", "Pier one")];
    const roll = await paper(w, "The roll of the tips.");
    const secret = await paper(w, "Told in confidence.", MINE);
    const fact = String(await paid(w, board, roll, "$120.00", "2026-03-02"));
    const question = await opened(w, "Who took the tips?", { about: [{ entity: pier }] as never });
    await w.done("ann", drawOn, { project: TIPS, question });
    const hidden = await drawn(w, "What did our source say?", MINE);
    const words = "Whether the board shared the tips.";
    await stated(w, words, { scope: { about: [board], from: "2026-01-01", to: null } });
    const amount = { min: "1", max: null, currency: "USD", kind: null, phase: null, from: null, to: null };
    await w.done("ann", C.setCondition, condition([flow(board, { amount })]));
    const add = [{ record: roll }, { record: secret }];
    await w.done("ann", changeSelection, { project: TIPS, add, remove: [], why: null });
    const [ann, bo, dee, away] = await Promise.all(["ann", "bo", "dee", { away: "bo" } as Who].map((who) => w.as(who)));
    assert.ok(ann && bo && dee && away);

    const focus = C.focusReader(p);
    const all = [board, question, roll];
    assert.deepEqual(focus(bo, TIPS, null, 10), { named: [...all].sort(), next: null });
    assert.deepEqual(focus(ann, TIPS, null, 10)?.named, [...all, hidden, secret].sort());
    const first = focus(bo, TIPS, null, 2);
    assert.deepEqual(
      [...(first?.named ?? []), ...(focus(bo, TIPS, first?.next ?? null, 2)?.named ?? [])],
      [...all].sort(),
    );
    assert.equal(focus(dee, TIPS, null, 10), null);

    const { concerns, projects } = C.concernsReader(p);
    assert.deepEqual([projects(bo), projects(dee)], [[TIPS], []]);
    const held = concerns(bo, TIPS);
    assert.deepEqual(
      [[...(held?.entities ?? [])].sort(), held?.moneyFacts, held?.published],
      [[board, pier].sort(), [fact], false],
    );
    assert.equal(concerns(dee, TIPS), null);
    const facts = C.factsReader(p);
    assert.deepEqual(facts(bo, TIPS), {
      about: [{ entity: board }, { entity: pier }],
      days: { from: "2026-01-01", to: null },
      places: ["Pier one"],
    });
    assert.equal(facts(dee, TIPS), null);
    const purpose = C.projectPurposeWords(p);
    const inTips = { question: null, project: TIPS };
    assert.deepEqual(purpose(away, inTips), [words, "The harbor board"]);
    assert.deepEqual([purpose(dee, inTips), purpose(bo, { question, project: null })], [null, null]);

    // canon:7senfn — Authority, for a look
    const work = workOf(w, TIPS);
    const mayTell = C.objectiveReader(p);
    assert.deepEqual([mayTell(bo, work), mayTell(dee, work), mayTell(bo, TIPS)], [true, false, false]);
    aboveOf(w).opened.set(TIPS, "team");
    assert.deepEqual([mayTell(dee, work), facts(dee, TIPS), projects(dee)], [false, null, []]);

    // canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
    await w.settle();
    const found = async (who: Who) => {
      const ask = {
        query: "shared",
        within: { in: "whole", from: null },
        only: null,
        lanes: null,
        on: null,
        join: null,
      };
      return JSON.stringify(await w.done(who, search, { ask, after: null, limit: 10 } as never)).includes(work);
    };
    assert.deepEqual([await found("bo"), await found("cy")], [true, false]);
  },

  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
  // canon:z0917b — Pursuit record
  // canon:m3nb22 — A count is a disclosure
  "what is kept of a project's gaps orders work, names its sources, and dates its progress to whoever sees it all":
    async (state, env) => {
      const w = world(state, env);
      const p = projectsOf(w);
      await purchase(w);
      const pier = await entity(w, "body", "Pier one");
      const [award, invoice] = [await paper(w, "The award."), await paper(w, "The invoice.", MINE)];
      await placed(w, pier, "award", award);
      const question = await opened(w, "Who took the tips?");
      await stated(w, "Whether the pier was bought lawfully.");
      const rests = () => C.restingReader(p)(null, 10);
      const open = C.openGapReader(p);
      const serves = (over: string, project: string | null) => open(over as never, project as never);
      assert.deepEqual(rests(), { sources: [], next: null });
      const set = await w.done("ann", C.setCondition, condition([flow(pier), evidence(question)]));
      assert.equal(rests(), null);
      await w.settle();
      assert.deepEqual(rests(), { sources: [{ document: award, project: TIPS }], next: null });
      assert.deepEqual(
        [serves(question, TIPS), serves(pier, null), serves(award, null), serves(pier, DUES), serves(invoice, null)],
        [true, true, true, false, false],
      );
      await w.pass(MINUTE);
      const between = at(w.clock.now());
      await placed(w, pier, "invoice", invoice);
      await w.done("ann", C.setCondition, condition([flow(pier)], { was: set.act }));
      await w.settle();
      assert.deepEqual([serves(question, TIPS), serves(pier, null)], [false, false]);
      const measured = async (who: Who, before: string | null = null) => {
        const asked = { aspiration: "ASP-x" as never, projects: [TIPS, MINE], before: before as never, limit: 10 };
        return (await C.measurements(p)(await w.as(who), asked))?.map(({ what, project }) => [what, project]);
      };
      const one = ["measured", TIPS];
      assert.deepEqual(await measured("ann"), [one, one]);
      // The second rests on what bo may not see, so nothing tells bo that it was.
      assert.deepEqual([await measured("bo"), await measured("dee")], [[one], []]);
      assert.deepEqual(await measured("ann", between), [one]);
      const standing = C.standingReader(p);
      assert.equal(standing(TIPS), "open");
      await w.done("ann", C.closeProject, closing);
      assert.deepEqual(
        [standing(TIPS), standing("PROJ-2026-zz" as never), rests()],
        ["closed", null, { sources: [], next: null }],
      );
      await w.done("ann", C.reopenProject, { project: TIPS, reason: "Once more." });
      await w.done("ann", C.closeProject, { ...closing, as: "abandoned" });
      assert.equal(standing(TIPS), "deactivated");
    },

  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:z0917b — Pursuit record
  "a stage discharged for whoever a relation leads to is in the order of work, and measured, before the day's reading":
    async (state, env) => {
      const w = world(state, env);
      const p = projectsOf(w);
      await purchase(w);
      const [board, pier] = [await entity(w, "body", "The harbor board"), await entity(w, "body", "Pier one")];
      await w.done("ann", declareRelation, {
        ...{ from: pier, to: board, kind: "member_of", justification: "The roll says so.", cites: null },
      } as never);
      await placed(w, pier, "award", await paper(w, "The award."));
      await stated(w, "Whether the piers were bought lawfully.");
      await w.done("ann", C.setCondition, condition([flow(board, { through: "member_of" })]));
      await w.settle();
      const measured = async () => {
        const asked = { aspiration: "ASP-x" as never, projects: [TIPS], before: null, limit: 10 };
        return (await C.measurements(p)(await w.as("ann"), asked))?.map((one) => one.at);
      };
      const serves = () => C.openGapReader(p)(pier as never, TIPS);
      const first = at(w.clock.now());
      assert.deepEqual([serves(), await measured()], [true, [first]]);
      await w.pass(MINUTE);
      const excuse = { document: await paper(w, "No invoice is owed."), reason: "It says so." };
      await w.done("ann", dischargeStage, {
        ...{ progression: "purchase", entity: pier, stage: "invoice", ...excuse },
      });
      await w.settle();
      assert.deepEqual([serves(), await measured()], [false, [at(w.clock.now()), first]]);
    },

  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:z0917b — Pursuit record
  "an amount recorded and a connection earned are in the order of work, and measured, before the day's reading": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const p = projectsOf(w);
    await purchase(w);
    const pier = await entity(w, "body", "Pier one");
    const roll = await paper(w, "Pier one paid 60 dollars.");
    await placed(w, pier, "award", roll);
    const question = await opened(w, "What was paid?", { about: [{ entity: pier }] as never });
    await cited(w, question, { document: roll as never, place: paragraph(0) });
    await stated(w, "Whether much was paid for the pier.");
    const amount = { min: "100", max: null, currency: "USD", kind: "payment", phase: null, from: null, to: null };
    const needs = [flow(pier, { stages: ["award"], amount }), evidence(question, { capture: null, connection: "D" })];
    await w.done("ann", C.setCondition, condition(needs));
    await w.settle();
    const measured = async () => {
      const asked = { aspiration: "ASP-x" as never, projects: [TIPS], before: null, limit: 10 };
      return (await C.measurements(p)(await w.as("ann"), asked))?.map((one) => one.at);
    };
    const serves = () => [question, pier].map((over) => C.openGapReader(p)(over as never, TIPS));
    const first = at(w.clock.now());
    assert.deepEqual([serves(), await measured()], [[true, false], [first]]);
    await w.pass(MINUTE);
    const reference = {
      passage: { document: roll, extent: paragraph(0) },
      ...{ text: "Pier one", key: null, name: "Pier one" },
    };
    await w.done("ann", testify, { document: roll, reference, entity: pier, basis: "I know the pier." });
    await w.settle();
    const second = at(w.clock.now());
    assert.deepEqual(
      [serves(), await measured()],
      [
        [false, false],
        [second, first],
      ],
    );
    await w.pass(MINUTE);
    // Known to be too little, it leaves the need with no instance.
    await paid(w, pier, roll, "$60", "2026-03-01");
    await w.settle();
    assert.deepEqual(
      [serves(), await measured()],
      [
        [false, true],
        [at(w.clock.now()), second, first],
      ],
    );
  },

  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  "a connection made after what it runs through was named is in the order of work before the day's reading": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const p = projectsOf(w);
    const pier = await entity(w, "body", "Pier one");
    const [minutes, roll] = [await paper(w, "Pier one, the minutes."), await paper(w, "Pier one paid 60 dollars.")];
    const question = await opened(w, "What was paid?", { about: [{ document: minutes }] as never });
    await cited(w, question, { document: roll as never, place: paragraph(0) });
    await stated(w, "Whether much was paid for the pier.");
    await w.done("ann", C.setCondition, condition([evidence(question, { capture: null, connection: "D" })]));
    const pairing = (enabled: boolean, revises: number) =>
      w.done("ann", editSystemRule, {
        ...{ rule: "pair", enabled, pairBound: 500, revises, reason: "The pairs wait." },
      });
    await pairing(false, 1);
    for (const document of [minutes, roll]) {
      const passage = { document, extent: paragraph(0) };
      const reference = { passage, text: "Pier one", key: null, name: "Pier one" };
      await w.done("ann", testify, { document, reference, entity: pier, basis: "I know the pier." });
    }
    await w.settle();
    const serves = () => C.openGapReader(p)(question as never, TIPS);
    assert.equal(serves(), true);
    await w.pass(MINUTE);
    await pairing(true, 2);
    await w.done("ann", deriveThrough, { entity: pier, bound: null });
    await w.settle();
    assert.equal(serves(), false);
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
  "an amount that a member can't see all of tells them of the rest by no date and by no source left out": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    await purchase(w);
    const pier = await entity(w, "body", "Pier one");
    const [award, secret] = [await paper(w, "Paid 60 dollars."), await paper(w, "Paid 50 dollars.", MINE)];
    await placed(w, pier, "award", award);
    await paid(w, pier, award, "$60", "2026-03-01");
    await stated(w, "Whether little was spent on the pier.");
    const amount = { min: null, max: "100", currency: "USD", kind: "payment", phase: null, from: null, to: null };
    const asked = (given: object) => [flow(pier, { stages: ["award"], amount: { ...amount, ...given } })];
    const set = await w.done("ann", C.setCondition, condition(asked({})));
    await w.settle();
    const measured = async (who: Who) => {
      const which = { aspiration: "ASP-x" as never, projects: [TIPS], before: null, limit: 10 };
      return (await C.measurements(projectsOf(w))(await w.as(who), which))?.length;
    };
    assert.deepEqual([await measured("ann"), await measured("bo")], [1, 1]);
    // Of two periods it can't be told now, but to one who doesn't see the second.
    await paid(w, pier, secret, "$50", "2026-04-01");
    await w.pass(DAY + MINUTE);
    assert.deepEqual([await measured("ann"), await measured("bo")], [2, 1]);
    const standsFor = async (who: Who) => (await w.done(who, C.progressOf, { project: TIPS })).state;
    assert.deepEqual([await standsFor("ann"), await standsFor("bo")], ["undetermined", "met"]);
    // Over the year it is too much, but to one who doesn't see the second.
    await w.done("ann", C.setCondition, condition(asked({ from: "2026-01-01", to: "2026-12-31" }), { was: set.act }));
    assert.deepEqual([await standsFor("ann"), await standsFor("bo")], ["not_met", "met"]);
    await w.done("bo", C.watchWork, { project: TIPS, watched: true, reason: "It isn't over." });
    const sources = async (who: Who) =>
      (await w.done(who, C.readProject, { project: TIPS })).watched?.sources.map((one) => [
        one.document,
        "why" in one ? one.why : "watched",
      ]);
    assert.deepEqual([await sources("ann"), await sources("bo")], [[], [[award, "no_public_address"]]]);
  },

  // canon:m3nb22 — A count is a disclosure
  "that a letter moved by what a member can't see is told them by no date": async (state, env) => {
    const w = world(state, env);
    await stated(w, "Whether the tips were shared.");
    const secret = await paper(w, "The office took the tips.", MINE);
    const question = await drawn(w, "Who took the tips?");
    await w.done("ann", C.setCondition, condition([evidence(question, { capture: null, connection: "D" })]));
    await w.settle();
    const measured = async (who: Who) => {
      const which = { aspiration: "ASP-x" as never, projects: [TIPS], before: null, limit: 10 };
      return (await C.measurements(projectsOf(w))(await w.as(who), which))?.length;
    };
    assert.deepEqual([await measured("ann"), await measured("bo")], [1, 1]);
    const says = { stated: { capture: null, connection: "D" }, note: "She was there.", limited: true } as const;
    await cited(w, question, { document: secret as never, place: null }, says);
    await w.pass(DAY + MINUTE);
    assert.deepEqual([await measured("ann"), await measured("bo")], [2, 1]);
  },

  // canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
  "a project concerns the payments of whoever a relation leads its condition's amount to": async (state, env) => {
    const w = world(state, env);
    await purchase(w);
    const [board, pier] = [await entity(w, "body", "The harbor board"), await entity(w, "body", "Pier one")];
    const fact = String(await paid(w, pier, await paper(w, "Paid 60 dollars."), "$60", "2026-03-01"));
    await w.done("ann", declareRelation, {
      ...{ from: pier, to: board, kind: "member_of", justification: "The roll says so.", cites: null },
    } as never);
    await stated(w, "Whether little was spent.");
    const amount = { min: "1", max: null, currency: "USD", kind: null, phase: null, from: null, to: null };
    await w.done("ann", C.setCondition, condition([flow(board, { through: "member_of", amount })]));
    const facts = async () => C.concernsReader(projectsOf(w)).concerns(await w.as("bo"), TIPS)?.moneyFacts;
    await w.settle();
    assert.deepEqual(await facts(), [fact]);
    await w.done("ann", C.closeProject, closing);
    await w.settle();
    assert.deepEqual(await facts(), [fact]);
  },

  // canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
  "the stake a project declares stands beside its published case, as it is told and where the word was lost": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const p = projectsOf(w);
    const stakes = stakesOf(w);
    const declare = (stake: string | null) => stakes.set(TIPS, { stake, since: at(w.clock.now()) });
    const shown = async () =>
      (await w.done(STRANGER, listCases, { project: TIPS, after: null, limit: 5 })).cases.map((one) =>
        JSON.stringify(one.matterStake),
      );
    declare("Two of us row there.");
    assert.deepEqual(C.showStake(p, TIPS), { ok: false, code: "nothing_published" });
    assert.deepEqual(C.showStake(p, "PROJ-2026-zz" as never), { ok: false, code: "stake_unread" });
    await C.stakeWatcher(p)(TIPS);
    const paperOf = await bring(w, "The roll of the tips.");
    const { question, claim } = await concluded(w, "Who took the tips?", "The clerk did.", paperOf.document);
    await published(w, { project: TIPS, question, papers: [paperOf], claim });
    assert.deepEqual(C.showStake(p, TIPS), { ok: true, value: true });
    assert.match(String((await shown())[0]), /Two of us row there\./);
    await w.pass(MINUTE);
    declare("One of us rows there.");
    await C.stakeWatcher(p)(TIPS);
    assert.match(String((await shown())[0]), /One of us rows there\./);
    // The word of this one was lost.
    await w.pass(MINUTE);
    declare(null);
    await w.settle();
    assert.doesNotMatch(String((await shown())[0]), /rows? there/);
  },
});
