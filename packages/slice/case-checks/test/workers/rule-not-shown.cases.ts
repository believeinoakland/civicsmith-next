// What a case says of a rule where only a paper limited to another project shows that the rule was repealed, replaced or
// overridden, or that the vote on it was reversed: that a record not shown is in conflict, and no more; at the leg that
// names it, or in what was determined of an act; and when that holds no longer.
import assert from "node:assert/strict";
import { openToTeam } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { drawCaseId } from "@civicsmith/slice-publication";
import { createEntity, type EntityId } from "@civicsmith/substrate-entities";
import { recordImposition } from "@civicsmith/substrate-norm-binding";
import { holdPortion, recordKnownThrough, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { recordOverride } from "@civicsmith/substrate-policies";
import { askForDate, holdEventFound, relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, capture, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import * as C from "../../contract.ts";
import { findingKey } from "../../src/chain.ts";
import { determinedOn, ruledBy } from "./ruled.ts";
import { CODE, choosing, composed, drafted, finding, kept, normIn, pause, standard, wants, worded } from "./support.ts";
import { checksOf, NOTHING_DETERMINED, slotsOf, world } from "./world.ts";

const reason = "It says so.";
const first = (document: string) => ({ document, extent: paragraph(0) });
const day = (on: string) => ({ value: on, precision: "day", zone: "America/Halifax" });
const bound = (on: string, document: string) => ({ stated: true, date: day(on), cites: first(document) });
const LAST = "2090-12-31";
const office = async (w: World) =>
  (await w.done("ann", createEntity, { kind: "office", label: "Port Board", aliases: [] })).entity;

/** An event that the first paragraph of a paper states, on the day it gives. */
async function eventOn(w: World, document: string, on: string): Promise<string> {
  const passage = first(document);
  const { id } = await w.done("ann", holdEventFound, {
    ...{ kind: "vote", status: "scheduled", passage, directness: "direct", where: null, concerns: [] },
    ...{ within: null, date: { passage, kind: "meeting", value: day(on), method: "read" } },
  } as never);
  return String(id);
}
/** A policy that only one project may see, the other one unless given, in force from a day on. */
async function theirs(w: World, citation: string, from: string, project: Id<string> = DUES) {
  const { document } = await bring(w, `${citation}: it goes before what was the rule.`, { limitedTo: [project] });
  const period = { start: bound(from, document), end: bound(LAST, document) };
  const norm = await normIn(w, document, { kind: "policy", citation, period, restrictedTo: [project] }, 1);
  return { document, norm };
}
type By = { readonly norm: string; readonly document: string };
/** Has one norm repeal another, or a portion of it, from a day or an event on, by its own first paragraph. */
async function repeals(w: World, by: By, norm: string, on: string, path: string | null = null) {
  const effective = on.startsWith("EVT") ? { event: on } : { date: on };
  const relation = {
    ...{ kind: roleKinds(normsOf(w)).repeals, from: { norm: by.norm, path: null }, to: { norm, path } },
    ...{ effective, cites: first(by.document), detail: null, reason, proposal: null },
  };
  value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Parameters<typeof writeRelation>[2]));
}
type Conflict = Extract<C.CaseComposed["wants"][number], { readonly want: "conflict_acknowledged" }>;
const conflicts = ({ wants: all }: C.CaseComposed): readonly Conflict[] =>
  all.flatMap((one) => (one.want === "conflict_acknowledged" ? [one] : []));
/** What a case states of a rule at one of its places, once `acknowledged` is left out. */
const stated = (question: string, at: object, says: string) => ({
  ...{ findings: [findingKey(question)], publisherSays: null, standing: "not_shown" },
  sides: [{ at, says }],
});
const disclosed = ({ evidence }: C.CaseComposed) =>
  (evidence.facts.contradictions ?? assert.fail("they can't be read")).map(({ acknowledged: _, ...one }) => one);

export const Cases = casesObject({
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "that a rule was repealed or overridden, or its vote reversed, by a paper limited to another project alone, is a conflict with a record not shown at each leg on it, and none where that paper is open":
    async (state, env) => {
      const w = world(state, env);
      const board = await office(w);
      const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
      const rule = async (citation: string, start: object = bound("2019-01-01", code)) => {
        const period = { start, end: bound(LAST, code) };
        const norm = await normIn(w, code, { kind: "policy", citation, issuer: { entity: board }, period });
        await w.done("ann", holdPortion, { norm, path: "1", passage: first(code), requires: [] } as never);
        return norm;
      };
      const repealed = await rule("Harbour rules 1");
      const repeal = await theirs(w, "Order 1", "2020-02-01");
      await repeals(w, repeal, repealed, "2020-02-01");

      const overridden = await rule("Harbour rules 2");
      const order = await theirs(w, "Order 2", "2020-02-01");
      await w.done("ann", holdPortion, { norm: order.norm, path: "1", passage: first(order.document), requires: [] });
      await w.done("ann", recordOverride, {
        ...{ by: { norm: order.norm, path: "1" }, target: { norm: overridden, path: "1" }, until: { revision: true } },
        ...{ cites: first(order.document), reason },
      });

      const vote = await eventOn(w, code, "2019-05-01");
      const reversed = await rule("Harbour rules 3", { stated: true, event: vote });
      const { document: minutes } = await bring(w, "Minutes of 1 February 2020.");
      const later = await eventOn(w, minutes, "2020-02-01");
      const { document: letter } = await bring(w, "The vote was reversed.", { limitedTo: [DUES] });
      const its = { passage: first(letter), kind: "meeting", value: day("2020-02-01"), method: "read" };
      const { id: datedFact } = await w.done("ann", askForDate, its as never);
      const attestation = { datedFact, passage: null };
      await w.done("ann", relateEvents, { from: later, to: vote, kind: "reverses", attestation });

      // The same repeal by a paper that everybody may see.
      const ended = await rule("Harbour rules 4");
      const { document: open } = await bring(w, "Order 4 ends harbour rules 4.");
      const period = { start: bound("2020-02-01", open), end: bound(LAST, open) };
      const by = await normIn(w, open, { kind: "policy", citation: "Order 4", period }, 1);
      await repeals(w, { norm: by, document: open }, ended, "2020-02-01");
      // One of which the other project's paper alone gives the day from which it held.
      const { document: opening } = await bring(w, "The hall opened on 1 May 2019.", { limitedTo: [DUES] });
      const undated = await rule("Harbour rules 5", { stated: true, event: await eventOn(w, opening, "2019-05-01") });

      const legs = [repealed, overridden, reversed, ended, undated].map(
        (norm) => ({ target: { kind: "standard", norm, portion: norm === overridden ? "1" : null } }) as never,
      );
      const question = await finding(w, legs, { about: [{ entity: board }] as never });
      const draft = await drafted(w, [question], [code]);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const compose = async (who: Who = "ann") => {
        await pause();
        await w.pass(SECOND);
        return composed(w, draft, { as }, who, worded(question));
      };

      const at = (leg: number) => ({ to: "leg", finding: findingKey(question), leg });
      const told = [
        stated(question, at(0), "Harbour rules 1"),
        stated(question, at(1), "Harbour rules 2, 1"),
        stated(question, at(2), "Harbour rules 3"),
      ];
      const shown: (readonly string[])[] = [];
      for (const [who, unseen] of [
        ["ann", false],
        ["bo", true],
      ] as const) {
        const made = await compose(who);
        assert.deepEqual(disclosed(made), told, who);
        const all = conflicts(made);
        assert.deepEqual(
          all.map((one) => [one.stated, one.unseen, one.end]),
          [repealed, overridden, reversed].map((norm, leg) => [
            "record_not_shown",
            unseen,
            { rule: norm, at: { leg } },
          ]),
        );
        shown.push(all.map((one) => String(one.shown)));
        const answers = (made.evidence.facts.chain ?? assert.fail(wants(made).join())).flatMap((one) =>
          one.legs.flatMap((leg) => ("standard" in leg ? [leg.standard.binding.answer] : [])),
        );
        assert.deepEqual(
          [answers[2], answers[4]],
          ["binds", "undetermined"],
          "nothing is firm by a hidden paper alone",
        );
        for (const hidden of [repeal.document, order.document, letter, opening, DUES])
          assert.ok(!JSON.stringify([made.evidence.facts, made.pins]).includes(hidden), `${who}: ${hidden}`);
      }
      assert.deepEqual(shown[0], shown[1], "what is acknowledged is the same whatever an owner sees");

      for (const { conflict, shown: stamp } of conflicts(await compose())) {
        const of = { conflict: String(conflict), finding: question };
        await w.done("ann", C.acknowledgeForCase, { project: TIPS, draft, shown: String(stamp), of });
        await w.settle();
      }
      const made = await compose();
      assert.deepEqual([wants(made), disclosed(made)], [[], told]);
      const prepared = kept(made);
      assert.deepEqual(C.whatMoved(checksOf(w), prepared, null).causes, []);
      await w.done("ann", openToTeam, { documents: [letter], reason: "They let me." });
      await w.settle();
      assert.ok(C.whatMoved(checksOf(w), prepared, null).causes.includes("conflict_moved"));
      assert.deepEqual(disclosed(await compose()), told.slice(0, 2));
    },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "that another version of a rule set beside an act had taken its place, by papers limited to another project alone, is such a conflict too, though a version was in force by either; and a case prepared before is judged again":
    async (state, env) => {
      const w = world(state, env);
      const board = await office(w);
      const { document: minutes } = await capture(
        w,
        "https://port.example.gov/minutes",
        "Item 7. The pier went unseen.",
      );
      const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
      const citation = "P.E.B.L. § 41";
      const period = { start: bound("2019-01-01", code), end: bound(LAST, code) };
      const norm = await normIn(w, code, { kind: "policy", citation, period });
      const question = await finding(w, [{ document: minutes, place: paragraph(0) }]);
      const determined = determinedOn(question, ruledBy(norm, citation));
      const determination = determined.determination as Id<string>;
      const slots = slotsOf(w);
      const acted = { first: "2020-06-01", last: "2020-06-30", shownBy: [minutes] };
      slots.offices = () => [{ determination, office: board as EntityId, findings: [question as QuestionId], acted }];
      slots.determined = { ...NOTHING_DETERMINED, determinations: [determined] };
      const draft = await drafted(w, [question], [minutes]);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const words = choosing([{ determination, norm, portion: null }], worded(question));
      const compose = async () => {
        await pause();
        await w.pass(SECOND);
        return composed(w, draft, { as }, "ann", words);
      };
      const before = await compose();
      assert.deepEqual([wants(before), disclosed(before)], [[], []]);
      const look = () => {
        const { causes, untold } = C.whatMoved(checksOf(w), kept(before), null);
        return [causes, untold];
      };
      assert.deepEqual(look(), [[], false]);

      await theirs(w, citation, "2020-02-01");
      await w.settle();
      assert.deepEqual(look(), [[], true], "what is told of names the other version alone");
      await repeals(w, await theirs(w, "Order 1", "2020-02-01"), norm, "2020-02-01");
      await w.settle();
      const told = [stated(question, { to: "determination", item: 0 }, citation)];
      const made = await compose();
      assert.deepEqual(disclosed(made), told);
      assert.deepEqual(
        conflicts(made).map(({ finding: on, end }) => [on, end]),
        [[question, { rule: norm, at: { determination } }]],
      );
      // One that rests on no finding of the case, as where an outcome alone names it, has its statement all the same; and
      // so has each act judged by the rule.
      const another = "DETR-2026-3k7m2p9qa3xtn6bw" as Id<string>;
      const its = { office: board as EntityId, findings: [question as QuestionId], acted };
      slots.offices = () => [determination, another].map((one) => ({ determination: one, ...its }));
      const second = { ...determined, determination: another as typeof determined.determination };
      slots.determined = { ...NOTHING_DETERMINED, determinations: [{ ...determined, rests: [] }, second] };
      const both = [0, 1].map((item) => stated(question, { to: "determination", item }, citation));
      const twice = await compose();
      assert.deepEqual([disclosed(twice), conflicts(twice).length], [both, 2]);
    },

  // canon:zpzwpr — A member may record that a held version is known to be in force through a date
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a leg says that a rule binds only where the paper by which it, or the section of a law that imposes it, was known to be in force may go too, which the words of a standard that is sold may, and so may what gives the day of its repeal":
    async (state, env) => {
      const w = world(state, env);
      const board = await office(w);
      const { document: minutes } = await capture(w, "https://port.example.gov/minutes", "The pier went unseen.");
      const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
      const { document: gazette } = await capture(w, "https://port.example.gov/gazette", "The rules are in force.");
      const { document: letter } = await bring(w, "They are in force, as I was told.");
      const { document: own } = await capture(w, "https://port.example.gov/lamps", "PC 7 is in force. Lamps are lit.");
      const issuer = { entity: board };
      const known = async (norm: string, source: string) => {
        await w.done("ann", recordKnownThrough, { norm, through: "2021-01-01", source: first(source), reason });
        return norm;
      };
      const from = (document: string) => ({ start: bound("2019-01-01", document), end: { stated: false } });
      const rule = async (citation: string, source: string) =>
        known(await normIn(w, code, { kind: "policy", citation, issuer, period: from(code) }), source);
      // One that a law's section imposes, of which a later repeal alone shows that it hadn't ended.
      const { document: open } = await capture(w, "https://port.example.gov/order", "Order 9 ends section 1.");
      const later = { start: bound("2023-01-01", open), end: bound(LAST, open) };
      const seen = {
        norm: await normIn(w, open, { kind: "policy", citation: "Order 9", period: later }, 1),
        document: open,
      };
      const imposed = async (citation: string, by: By) => {
        await pause();
        const period = { start: bound("2019-01-01", code), end: bound(LAST, code) };
        const norm = await normIn(w, code, { kind: "policy", citation, period });
        const law = await normIn(w, code, { citation: `Harbour Act, on ${citation}`, period: from(code) });
        await w.done("ann", holdPortion, { norm: law, path: "1", passage: first(code), requires: [] } as never);
        await w.done("ann", recordImposition, {
          ...{ norm, body: board, by: { norm: law, path: "1" }, takes: { whole: true }, cites: first(code), reason },
        });
        await repeals(w, by, law, "2023-01-01", "1");
        return norm;
      };
      // One with a stated end of which an open order says that it was repealed, on a day that only the other paper gives.
      const { document: vote } = await bring(w, "They voted on 1 January 2023.", { limitedTo: [TIPS] });
      const until = { start: bound("2019-01-01", code), end: bound(LAST, code) };
      const undated = await normIn(w, code, { kind: "policy", citation: "Harbour rules 10", issuer, period: until });
      await repeals(w, seen, undated, await eventOn(w, vote, "2023-01-01"));
      const legs = [
        await rule("Harbour rules 6", gazette),
        await rule("Harbour rules 7", letter),
        await known(await normIn(w, own, { ...standard(), issuer, period: from(own) }, 1), own),
        await imposed("Harbour rules 8", await theirs(w, "Order 8", "2023-01-01", TIPS)),
        await imposed("Harbour rules 9", seen),
        undated,
      ].map((norm) => ({ target: { kind: "standard", norm, portion: null } }) as never);
      // Limited after the rule rests on it: a paper that is limited already can't show how long an open rule was in force.
      await limit(w, letter, [TIPS]);
      const question = await finding(w, legs, { about: [{ entity: board }] as never });
      const acted = { first: "2020-06-01", last: "2020-06-30", shownBy: [minutes] };
      slotsOf(w).offices = () => [
        ...[
          {
            determination: "DTM-1" as Id<string>,
            office: board as EntityId,
            findings: [question as QuestionId],
            acted,
          },
        ],
      ];
      const made = await composed(w, await drafted(w, [question], [code]));
      const answers = (made.evidence.facts.chain ?? assert.fail(wants(made).join())).flatMap((one) =>
        one.legs.flatMap((leg) => ("standard" in leg ? [leg.standard.binding.answer] : [])),
      );
      const told = ["binds", "undetermined", "binds", "undetermined", "binds", "undetermined"];
      assert.deepEqual([answers, disclosed(made)], [told, []]);
    },
});
