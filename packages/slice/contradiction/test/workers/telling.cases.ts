// What members are told and what a case must disclose; whether a document is contested; and the one connection walked.
import assert from "node:assert/strict";
import { dimensionsReader, neighbours, ownerOf, rederive } from "@civicsmith/kernel-dimension";
import { registerBindingResolver } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  actor,
  type CallerName,
  DUES,
  id,
  LISTING,
  MINE,
  START,
  TAKING,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";
import { at } from "./world.ts";

const disclosed = async (w: World, project: string, question: string, version: string, who: CallerName) => {
  const finding = { project: id(project), question: id(question), version };
  return value(await C.conflictsToDisclose(w.contradictions, await w.as(who), finding, null));
};
const KIND = "in_tension_with" as never;

export const Cases = casesObject({
  // canon:csg1xb — Noticed item, To-do and Status item
  // canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
  // canon:tkdmtt — A record candidate is a duty that cannot be muted and leaves only by resolution
  "a lead is noticed and a duty is a to-do, each with the acts that would not be refused": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const duty = await w.flag(one.side, other.side);
    const report = await w.read("It paid 90,000 dollars.\n");
    const lead = await w.flag(one.side, await w.passage(report));
    const items = await w.items("dee");
    assert.deepEqual(
      items.map((item) => [item.kind.name, item.kind.class, item.summary.code, item.subject.id, item.addressed]),
      [
        ["member_leads", "noticed", "may_conflict", lead, "all_who_see"],
        ["member_duties", "to_do", "to_resolve", duty, "nobody_yet"],
      ],
    );
    const doors = (item: (typeof items)[number] | undefined) =>
      Array.isArray(item?.door) ? item.door.map((act) => String(act.op.name)) : [];
    assert.deepEqual(doors(items[0]), ["take_up_candidate", "dismiss_lead"]);
    assert.deepEqual(doors(items[1]), ["say_how_they_differ", "say_one_is_wrong", "take_up_candidate"]);
    // A page holds what was asked for, and the next goes on from it.
    const first = await w.itemsAfter("dee", null, 1);
    assert.deepEqual([first.items.length, first.items[0]?.subject.id], [1, lead]);
    const second = await w.itemsAfter("dee", first.next, 1);
    assert.equal(second.items[0]?.subject.id, duty);

    const question = await w.takeUp(duty);
    const [, taken] = await w.items("dee");
    assert.deepEqual([doors(taken), taken?.case], [["conclude_candidate"], { kind: "question", id: question }]);
    // canon:n6qh7z — A candidate labeled precision or unrelated is never shown as a tension, and is counted
    await w.done("ann", C.dismissLead, { candidate: lead, as: "same_fact", words: null });
    assert.deepEqual(await w.told("dee"), [["member_duties", "to_resolve"]]);
    const args = await w.conclude(question, { kind: "irreconcilable" });
    await w.done("ann", C.concludeCandidate, args);
    assert.deepEqual(await w.items("dee"), []);
  },

  // canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
  // canon:sxt8qr — What a leg may rest on, and nothing else
  "a lead on an amount read from no passage offers no taking up, which would be refused": async (state, env) => {
    const [table, binding] = ["a".repeat(64), "b".repeat(64)] as const;
    const adopted = { table: table as never, binding: binding as never, adoptedBy: actor("ann"), at: at(START) };
    const w = await world(state, env, {
      first: ({ money }) => void value(registerBindingResolver(money, () => ({ ok: true, value: adopted }))),
    });
    const { one } = await w.apart();
    const [town, firm] = [await w.entity("body", "Port Ellery"), await w.entity("source", "Marsh & Sons")];
    const source = { tableRow: { table, row: "1", binding } };
    const amount = await w.paid("", "$90,000", town, firm, { source, method: "table_binding" });
    const candidate = await w.flag(one.side, { amount });
    const item = (await w.items("ann")).find((each) => each.subject.id === candidate);
    const doors = Array.isArray(item?.door) ? item.door.map((act) => String(act.op.name)) : [];
    assert.deepEqual(doors, ["dismiss_lead"]);
    assert.equal(await w.refused("ann", C.takeUpCandidate, { ...TAKING, candidate }), "side_uncitable");
  },

  // canon:m8v6tg — A refusal never names a project the caller cannot see
  // canon:1249ha — Questions and some notices name the discoverable projects that draw on them
  "a conflict is told to those taking part in a project that draws on a side, or to all where none may be learned of":
    async (state, env) => {
      const w = await world(state, env);
      const { one, other } = await w.apart();
      const candidate = await w.flag(one.side, other.side);
      const who = async () => {
        const told: string[] = [];
        for (const member of ["ann", "bo", "cy", "dee"] as const)
          if ((await w.items(member)).length > 0) told.push(member);
        return told;
      };
      assert.deepEqual(await who(), ["ann", "bo", "cy", "dee"]);
      w.here.hidden.set(DUES, "2026-12-22T00:00:00.000Z");
      await w.draw(DUES, one.question);
      // A hidden project that draws on one changes who is told in no answer of anybody else's.
      assert.deepEqual(await who(), ["ann", "bo", "cy", "dee"]);
      assert.deepEqual((await w.shown(candidate, "bo")).waitsFor, []);
      await w.draw(TIPS, other.question);
      assert.deepEqual(await who(), ["ann", "bo", "cy"]);
      assert.deepEqual((await w.shown(candidate, "dee")).waitsFor, [TIPS]);
    },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  // canon:g2hjvc — The disclosure reaches one level, and says so
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  "a case is told of each unresolved conflict on what its finding claims, concludes and rests on, one level deep":
    async (state, env) => {
      const w = await world(state, env);
      const { one, other, office } = await w.apart();
      const top = await w.open("Did the office overspend?");
      const leg = await w.cite(top, { target: { kind: "inquiry", inquiry: one.question } });
      await w.version(top, "final", "The office overspent.");
      await w.move(top, "final", "accepted");
      assert.deepEqual(await disclosed(w, TIPS, top, "final", "bo"), { items: [], next: null, whole: true });
      const kept = await w.claims("What did they tell me?", "It paid me.", { about: [office], project: MINE });
      const seen = await w.flag(one.side, other.side);
      const hidden = await w.flag({ claim: { question: top, version: "final" } }, kept.side);
      const lead = await w.flag(one.side, await w.passage(await w.read("It paid 90,000 dollars.\n")));
      // The leg's question names no claim until it stands on one of its own.
      const [first, ...none] = (await disclosed(w, TIPS, top, "final", "bo")).items;
      assert.deepEqual([first?.candidate, first?.standing, first?.held.leg, none.length], [hidden, "unseen", null, 0]);
      assert.ok(!JSON.stringify(first).includes(kept.question));
      const forAnn = (await disclosed(w, MINE, top, "final", "ann")).items[0];
      assert.equal(forAnn?.standing === "in_tension" && forAnn.otherLimited, true);

      await w.concludes(TIPS, one.question, "first", one.claim, "bo");
      const conclusion = { conclusion: { question: one.question, project: TIPS } };
      const ofProject = await w.flag(conclusion, kept.side);
      const items = async () => (await disclosed(w, TIPS, top, "final", "bo")).items;
      assert.deepEqual(
        (await items()).map((item) => [item.candidate, item.standing, item.held.leg]),
        [
          [ofProject, "unseen", leg],
          [hidden, "unseen", null],
          [seen, "in_tension", leg],
        ],
      );
      assert.ok(!(await items()).some((item) => item.candidate === lead));
      // canon:jg1cyx — An irreconcilable conclusion is disclosed, stated as held irreconcilable
      const question = await w.takeUp(seen);
      await w.done("ann", C.concludeCandidate, await w.conclude(question, { kind: "irreconcilable" }));
      const stated = (await items()).find((item) => item.candidate === seen);
      if (stated === undefined || !("question" in stated)) assert.fail("the other side is not told");
      assert.deepEqual([stated.standing, stated.question], ["held_irreconcilable", question]);
      // It goes by the version pinned, whether or not that is held still.
      await w.move(top, "final", "rejected");
      assert.equal((await items()).length, 3);
      const ctx = await w.as("bo");
      const finding = { project: TIPS, question: id(top), version: "none" };
      const refused = await C.conflictsToDisclose(w.contradictions, ctx, finding, null);
      assert.equal(!refused.ok && refused.code, "version_unknown");
      const lost = await C.conflictsToDisclose(w.contradictions, ctx, { ...finding, question: kept.question }, null);
      assert.equal(!lost.ok && lost.code, "question_unknown");
    },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  "a finding with more conflicts than one page holds is told of every one": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const first = await w.flag(one.side, other.side);
    // Two hundred more are written beside it as they stand in the tables, since only their number is in question.
    const { sql } = state.storage;
    const tables = ["candidate", "side", "stands_on"].map((name) => `meaning__slice_contradiction__${name}`);
    for (let i = 0; i < 200; i += 1) {
      const copy = `CTD-2026-${String(i).padStart(16, "0")}`;
      for (const table of tables) {
        const columns = sql
          .exec(`SELECT name FROM pragma_table_info('${table}') WHERE name <> 'n'`)
          .toArray()
          .map((row) => String(row.name));
        const read = columns.map((name) => (name === "candidate" ? `'${copy}'` : name)).join(", ");
        sql.exec(
          `INSERT INTO "${table}" (${columns.join(", ")}) SELECT ${read} FROM "${table}" WHERE candidate = ?`,
          first,
        );
      }
    }
    await state.storage.sync();
    const ctx = await w.as("ann");
    const finding = { project: TIPS, question: one.question as never, version: "first" };
    const page = value(await C.conflictsToDisclose(w.contradictions, ctx, finding, null));
    assert.deepEqual([page.items.length, page.whole, page.next === null], [200, true, false]);
    const rest = value(await C.conflictsToDisclose(w.contradictions, ctx, finding, page.next));
    assert.deepEqual([rest.items.map((item) => item.candidate), rest.next], [[first], null]);
    const marks = C.tensionsOn(w.contradictions, ctx, [one.side as never]);
    assert.deepEqual([marks[0]?.marks.length, marks[0]?.more], [20, true]);
    const sides = Array(201).fill(one.side);
    assert.equal(await w.refused("ann", C.marksOn, { sides }), "sides_over");
    assert.throws(() => C.tensionsOn(w.contradictions, ctx, sides));
  },

  // canon:g4rm4t — Crucial or contested material is never released in a batch, and is shown as not eligible with the reason
  "a document is contested while a conflict on it that a member raised or took up stands": async (state, env) => {
    const w = await world(state, env);
    C.registerMeasured(w.contradictions, () => ({
      work: "judgment",
      falseConflicts: { count: 0, of: 9 },
      found: { count: 1, of: 9 },
    }));
    const report = await w.read("It paid 90,000 dollars.\n");
    const minutes = await w.read("It paid 40,000 dollars.\n");
    const question = await w.open("What was paid?");
    await w.cite(question, { document: report, place: null });
    await w.cite(question, { document: minutes, place: null }, { role: "cuts_against" });
    await w.settle();
    const [a, b] = [await w.passage(report), await w.passage(minutes)];
    const contested = async (document: string, who: CallerName = "bo") =>
      C.contestedReader(w.contradictions)(await w.as(who), id(document));
    const proposal = {
      pair: { key: "opposite_roles", a, b },
      label: "world",
      quoted: { a: "90,000", b: "40,000" },
      reason: "Two figures.",
    } as const;
    const { candidate } = await w.done("run", C.proposeJudgment, { request: null, proposal });
    // What only a machine found makes no document contested.
    assert.equal(await contested(report), false);
    await w.done("ann", C.takeUpCandidate, { ...TAKING, candidate });
    assert.deepEqual([await contested(report), await contested(minutes)], [true, true]);
    // One the call may not see both sides of is not counted.
    const [open, kept] = [await w.read("It paid 1 dollar.\n"), await w.read("It paid 2 dollars.\n")];
    await w.flag(await w.passage(open), await w.passage(kept));
    assert.equal(await contested(open), true);
    await w.limit(kept, [DUES]);
    assert.deepEqual([await contested(open), await contested(open, "ann")], [false, true]);
  },

  // canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
  // canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
  // canon:f5jk3n — A connection the machine proposes carries only the grade the record earns from how the link is established
  "what two sides are of is walked as in tension, undetermined, while both are held and nobody dismissed it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { one } = await w.apart();
    const report = await w.read("It paid 90,000 dollars.\n");
    const candidate = await w.flag(one.side, await w.passage(report));
    const reader = dimensionsReader(w.dimensions);
    assert.equal(ownerOf(reader, KIND), C.CONTRADICTION_PACKAGE.name);
    const walk = async (node: string, who: CallerName = "bo") => {
      const ask = { node: id(node), kinds: null, at: null, after: null, limit: 10 };
      return value(neighbours(reader, await w.as(who), C.CONTRADICTION_PACKAGE.name, ask)).items;
    };
    const [met, ...more] = await walk(report);
    if (met === undefined) assert.fail("nothing met");
    assert.equal(more.length, 0);
    assert.deepEqual([met.from, met.to].map(String).sort(), [String(one.question), String(report)].sort());
    assert.deepEqual(met.grounds.grade, { scale: "connection", letter: null });
    assert.deepEqual(await walk(one.question), [met]);
    const { from, to, kind, derivation } = met;
    if (derivation === undefined) assert.fail("no derivation");
    const again = rederive(reader, await w.as("bo"), C.CONTRADICTION_PACKAGE.name, { kind, from, to, derivation });
    assert.deepEqual(value(again), met);
    await w.done("ann", C.dismissLead, { candidate, as: "same_fact", words: null });
    assert.deepEqual(await walk(report), []);
    await w.done("ann", C.reopenCandidate, { candidate, reason: "It is not." });
    await w.limit(report, [DUES]);
    assert.deepEqual(await walk(one.question), []);
    assert.equal((await walk(one.question, "cy")).length, 1);
  },

  // canon:6yqdpr — "No candidates" is never printed bare
  "a list goes on from its position, by either order, and says why it is empty": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    assert.equal((await w.listed()).none, "none_judged");
    const question = await w.open("What was paid?");
    const dated = async (figure: string, day: string | null) => {
      const document = await w.read(`It paid ${figure} dollars.\n`);
      await w.cite(question, { document, place: null });
      if (day !== null) await w.dated(document, question, day);
      return w.flag(one.side, await w.passage(document));
    };
    const [late, none, early] = [
      await dated("1", "2026-05-01"),
      await dated("2", null),
      await dated("3", "2024-05-01"),
    ];
    const duty = await w.flag(one.side, other.side);
    assert.deepEqual(await w.ids(), [duty, early, none, late]);
    assert.deepEqual(await w.ids({ order: "stated_date" }), [early, late, duty, none]);
    for (const order of ["newest", "stated_date"] as const) {
      const all = await w.ids({ order });
      const read: string[] = [];
      for (let after: string | null = null; ; ) {
        const page = await w.listed({ order, after, limit: 3 });
        read.push(...page.items.map((item) => item.candidate));
        after = page.next;
        if (after === null) break;
      }
      assert.deepEqual(read, all);
    }
    assert.deepEqual(await w.ids({ weights: ["duty"] }), [duty]);
    const empty = await w.listed({ states: ["resolved"] });
    assert.deepEqual([empty.items.length, empty.none], [0, "none_asked_for"]);
    assert.deepEqual(await w.ids({ about: { question: other.question } }), [duty]);
    assert.equal(await w.refused("ann", C.candidates, { ...LISTING, after: "0" }), "position_malformed");
    const about = { question: "INQ-2026-aaaaaaaaaaaaaaaa" };
    assert.equal(await w.refused("ann", C.candidates, { ...LISTING, about }), "about_unknown");
  },
});
