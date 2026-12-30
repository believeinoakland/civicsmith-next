// Nothing that was laid or found is passed over in silence: while it can't be told what it says, or what went, the
// question isn't known, or the member's word for it stands in the statement.
import assert from "node:assert/strict";
import { recordAdoption, recordImposition } from "@civicsmith/substrate-norm-binding";
import { holdPortion } from "@civicsmith/substrate-norms";
import { recordOverride } from "@civicsmith/substrate-policies";
import { askForDate, attest } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { leaveOut, normStatement, readBeforeLaying, stoodFor } from "../../contract.ts";
import { anew, checked, hiding, onPage, reader, scan } from "./scans.ts";
import {
  BYLAW,
  begun,
  certified,
  contract,
  day,
  declared,
  eventAlso,
  eventOn,
  expunge,
  type Lays,
  laid,
  laying,
  leaving,
  questionOf,
  read,
  tableIn,
  whyOf,
} from "./support.ts";
import { answersOf, world } from "./world.ts";

type W = Parameters<typeof answersOf>[0];
type Of = Awaited<ReturnType<typeof begun>>["of"];
const price = (w: W, document: string, marks = [0]) => laying(w, document, "signed_contract", 1, marks);
const paperOf = async (w: W, text: string, given: object = {}) => String((await bring(w, text, given)).document);
const within = async (w: W, of: Of) => {
  const out = normStatement(answersOf(w), await w.as("ann"), of, null);
  return out.ok ? out.value.states : assert.fail(out.code);
};
const NUMBERED = `${contract("£72,000")}\n\n24-118\n\nDray and Sons\n\nLot 9`;
const DAY = 25 * 60 * 60 * 1000;
const SITTING = "Minutes of the sitting of 5 May 2020. Confirmed";
/** The clerk's calendar and the looks through the sittings that it lists, one of which had minutes. */
async function lookingOf(w: W, of: Of, paper: string) {
  const as = async (document: string, kind: string, marks = [0]) => ({
    ...{ document, as: kind, dated: null as unknown },
    marks: await Promise.all(marks.map((one) => passage(w, document, one))),
  });
  const { document: calendar } = await capture(
    w,
    "https://minutes.port-ellery.example/entry/1",
    "Calendar of sittings.\n\n3 January 2017\n\n5 May 2020\n\n10 March 2026\n\nAdopted 11 March 2026, amended 12 March 2026.",
  );
  const listed = await as(calendar, "calendar_of_sittings");
  const look = async (held: readonly string[], number = 3, dated: number | null = null) =>
    ({
      lays: "look",
      listed: [{ ...listed, dated: dated === null ? null : await passage(w, calendar, dated) }],
      held: await Promise.all(held.map(async (one) => ({ day: "2020-05-05", of: await as(one, "confirmed_minutes") }))),
      terms: [
        { term: "contract_number", piece: await passage(w, paper, number) },
        { term: "other_party", piece: await passage(w, paper, 4) },
      ],
    }) as never as Lays;
  const tried = async (lays: Lays) => {
    const { question } = await w.done("ann", readBeforeLaying, { ...of, question: "approved_first", lays } as never);
    return [question?.reads, ...(question?.why ?? [])];
  };
  return { calendar, look, tried };
}

/** What is noted as held of how the rule stood. */
const heldOf = (state: DurableObjectState) => [
  ...state.storage.sql.exec(
    `SELECT holds, ended_by FROM ${tableIn(state, "answers_removed")} WHERE question = 'in_force'`,
  ),
];

export const Cases = casesObject({
  // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
  "a paper of a record that can't be told to say nothing keeps it from being silent, beside another of its day too":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w, NUMBERED);
      const { look, tried } = await lookingOf(w, of, paper);
      const silent = await paperOf(w, `${SITTING}.\n\nItem 1: the roof of the hall.`);
      assert.deepEqual(await tried(await look([silent])), ["no"]);
      const parted = await paperOf(w, `${SITTING}, second book.\n\nItem 1: the roof of the hall, by Dray\n\nand Sons.`);
      assert.deepEqual(await tried(await look([silent, parted])), ["not_known", "record_incomplete"]);
      // What a file hides is searched for nothing but whether what is asked stands there.
      const file = async (first: string, second: string, hidden: string) =>
        (await bring(w, hiding(first, second, hidden), { name: "a.docx" })).document;
      const book = (hidden: string) => file(`${SITTING}, as sent.`, "Item 1: the roof of the hall.", hidden);
      assert.deepEqual(await tried(await look([silent, await book("The clerk's own note.")])), ["no"]);
      const hides = await tried(await look([silent, await book("24-118 was approved.")]));
      assert.deepEqual(hides, ["not_known", "record_incomplete"]);
      const signed = await file("Signed.", "The total price is £72,000.", "The price in all is £48,000.");
      const priced = await laid(w, of, "over_limit", await price(w, signed));
      assert.equal(whyOf(priced.norm, "over_limit")?.includes("read_in_part"), true);
      // The words given for the day on which the calendar was made give two days, so how far it reaches isn't told.
      const undated = await tried(await look([silent], 3, 4));
      assert.deepEqual([undated[0], undated.includes("held_unread")], ["not_known", true]);
      // Searched by the lot's number alone, the minutes that name the contract seem silent, and by the other look aren't.
      const named = await paperOf(w, `${SITTING}, third book.\n\nItem 1: 24-118, approved.`);
      const first = await laid(w, of, "approved_first", await look([named], 5));
      assert.deepEqual(whyOf(first.norm, "approved_first"), []);
      const both = await laid(w, of, "approved_first", await look([silent]));
      assert.deepEqual(whyOf(both.norm, "approved_first"), ["named_unread"]);
    },

  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  "a look left out on a member's word is told though a passage of its minutes is laid, and so is a paper that is gone":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w, NUMBERED);
      const { calendar, look } = await lookingOf(w, of, paper);
      const minutes = await paperOf(
        w,
        `${SITTING}.\n\nItem 7: contract with Dray and Sons, approved, 5 votes to 0.\n\nItem 8: 24-118, rejected.`,
      );
      const { laid: its } = await laid(w, of, "approved_first", await look([minutes]));
      const words = "It is the quay's.";
      await w.done("ann", leaveOut, leaving(of, "approved_first", { laid: its }, "another_act", words));
      const item = { ...(await laying(w, minutes, "confirmed_minutes", 1, [0])), day: await passage(w, minutes, 0) };
      await laid(w, of, "approved_first", item as never as Lays);
      const told = async (question: string) =>
        (await within(w, of)).leftOut
          .filter((one) => one.question === question)
          .map(({ document, says }) => [document, says.words])
          .sort();
      const each = [minutes, calendar].map((one) => [one, words]).sort();
      assert.deepEqual(await told("approved_first"), each);

      await laid(w, of, "over_limit", await price(w, paper));
      const other = await paperOf(w, "Signed for the quay.\n\nThe total price is £48,000.");
      const { laid: apart } = await laid(w, of, "over_limit", await price(w, other));
      await w.done("ann", leaveOut, leaving(of, "over_limit", { laid: apart }, "another_act", words));
      await expunge(w, other);
      await w.pass(1000);
      assert.deepEqual(await told("over_limit"), [[other, words]]);
      // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
      const lacks = stoodFor(answersOf(w), of, null, null)?.lacks;
      assert.deepEqual([lacks?.held, lacks?.reasonsGone], [[{ question: "over_limit", gone: true }], []]);
    },

  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "only what tells what is asked ends the hold of a removal, and for as long as it stands": async (state, env) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, `${contract("£48,000")}\n\n24-118\n\nDray and Sons`);
    await laid(w, of, "over_limit", await price(w, paper));
    const other = await paperOf(w, "Signed anew.\n\nThe total price is £72,000.");
    await laid(w, of, "over_limit", await price(w, other));
    await expunge(w, other);
    await w.pass(1000);
    const why = async (question = "over_limit") => whyOf(await read(w, of), question);
    assert.deepEqual(await why(), ["evidence_removed"]);
    // Laid by a slip, noted so, and mended, a paper tells what went told; left out, it leaves the hold.
    const again = await paperOf(w, "Signed once more.\n\nThe total price is £72,000.");
    await laid(w, of, "over_limit", await price(w, again, []));
    const { laid: its } = await laid(w, of, "over_limit", await price(w, again));
    assert.deepEqual(await why(), ["shown_both_ways"]);
    await w.done("ann", leaveOut, leaving(of, "over_limit", { laid: its }, "another_act"));
    assert.deepEqual(await why(), ["evidence_removed"]);

    // That a record is silent doesn't stand in the place of a passage of it that went.
    const { look } = await lookingOf(w, of, paper);
    const item = async (document: string) =>
      ({
        ...(await laying(w, document, "confirmed_minutes", 1, [0])),
        day: await passage(w, document, 0),
      }) as never as Lays;
    const voted = "Item 7: contract with Dray and Sons, approved, 5 votes to 0.";
    const minutes = await paperOf(w, `${SITTING}.\n\n${voted}`);
    await laid(w, of, "approved_first", await look([minutes]));
    await laid(w, of, "approved_first", await item(minutes));
    await expunge(w, minutes);
    await w.pass(1000);
    const silent = await paperOf(w, `${SITTING}, second book.\n\nItem 1: the roof of the hall.`);
    await laid(w, of, "approved_first", await look([silent]));
    assert.deepEqual(await why("approved_first"), ["evidence_removed"]);
  },

  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "a paper held all along ends no hold, though the question reads by it as it did; nor does another kind's copy":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w, contract("£48,000"));
      const old = async (first: string, sum: string) => paperOf(w, `${first}\n\nThe total price is ${sum}.`);
      const [gone, high, low] = [
        await old("Signed anew.", "£72,000"),
        await old("Signed at noon.", "£72,000"),
        await old("Signed at dusk.", "£48,000"),
      ];
      await laid(w, of, "over_limit", await price(w, paper));
      await laid(w, of, "over_limit", await price(w, gone));
      await expunge(w, gone);
      await w.pass(1000);
      const why = async () => whyOf(await read(w, of), "over_limit");
      await laid(w, of, "over_limit", await price(w, low));
      assert.deepEqual(await why(), ["evidence_removed"]);
      const { laid: its } = await laid(w, of, "over_limit", await price(w, high));
      assert.deepEqual(await why(), ["shown_both_ways"]);
      await w.pass(1000);
      await w.done("ann", leaveOut, leaving(of, "over_limit", { laid: its }, "another_act"));
      assert.deepEqual(await why(), ["evidence_removed"]);

      // Of two memoranda one goes, and a copy of the other is laid as the contract itself, which counts more.
      const other = { ...of, event: await eventOn(w, await paperOf(w, "Signed on 3 March 2026 too."), "2026-03-03") };
      const memo = (sum: string, end = "") => old(`An officer's memorandum. Signed.${end}`, sum);
      const lays = async (document: string) => laying(w, document, "officers_memorandum", 1, [0]);
      const [high2, low2] = [await memo("£72,000"), await memo("£48,000")];
      await laid(w, other, "over_limit", await lays(high2));
      await laid(w, other, "over_limit", await lays(low2));
      await expunge(w, high2);
      await w.pass(1000);
      await laid(w, other, "over_limit", await price(w, await memo("£48,000", " ")));
      assert.equal(whyOf(await read(w, other), "over_limit")?.includes("evidence_removed"), true);
    },

  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  "a rule's other versions, its events, what overrides it and the laws that impose it tell how it stood": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    // The bylaw is a section of a whole, which is asked by its portion.
    const rule = { text: BYLAW, citation: "P.E.B.L. §" };
    const { of: whole, text } = await begun(w, contract("£72,000"), "2026-03-03", null, rule);
    const of = { ...whole, portion: "21" as string | null } as Of;
    const its = { document: text, extent: paragraph(0) };
    await w.done("ann", holdPortion, { norm: of.norm, path: "21", passage: its, requires: [] });
    const dated = async (words: string, date: string) => {
      const document = await paperOf(w, words);
      return { document, event: await eventOn(w, document, date) };
    };
    const newer = await paperOf(w, "No officer shall sign a contract for more than £90,000.");
    const amended = await dated("The Selectboard raises the limit from 1 June 2026.", "2026-06-01");
    const start = { stated: true, event: amended.event };
    await declared(w, newer, "2026-06-01", undefined, rule.citation, undefined, { start, supersedes: of.norm });
    const law = await paperOf(w, "Harbour Act: every port keeps to its own bylaws on contracts.");
    const enacted = await dated("The Harbour Act is in force from 1 May 2018.", "2018-05-01");
    const act = { start: { stated: true, event: enacted.event }, kind: "statute" };
    const by = await declared(w, law, "2018-05-01", undefined, "Harbour Act s. 4", undefined, act);
    await w.done("ann", recordImposition, {
      takes: { whole: true },
      ...{ norm: of.norm, body: of.office, by: { norm: by, path: null } },
      ...{ cites: { document: law, extent: paragraph(0) }, reason: "The Act says so." },
    });
    const told = (): readonly string[] =>
      [...state.storage.sql.exec(`SELECT each FROM ${tableIn(state, "answers_noted")}`)].flatMap(
        ({ each }) => JSON.parse(String(each)).in_force?.c ?? [],
      );
    // Another policy displaces the section, until an event.
    const order = await paperOf(w, "The order on repairs goes before the bylaw on contracts until the quay is open.");
    const over = await declared(w, order, "2025-01-01", undefined, "Order 4");
    const cites = { document: order, extent: paragraph(0) };
    await w.done("ann", holdPortion, { norm: over, path: "3", passage: cites, requires: [] });
    const opened = await dated("The quay is open from 1 February 2026.", "2026-02-01");
    await w.done("ann", recordOverride, {
      ...{ by: { norm: over, path: "3" }, target: { norm: of.norm, path: "21" }, until: { event: opened.event } },
      ...{ cites, reason: "The order says so." },
    });
    const { document, noVote } = await certified(w);
    await laid(w, of, "approved_first", noVote);
    const each = { newer, law, order, enacted: enacted.document, amended: amended.document, opened: opened.document };
    const missing = Object.entries(each).filter(([, one]) => !told().includes(one));
    assert.deepEqual(missing, []);
    assert.equal(told().includes(document), false);
  },

  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  "that another body adopted the rule says nothing of a repeal that was removed": async (state, env) => {
    const w = world(state, env);
    const ends = "The bylaw on contracts is repealed from 1 February 2026.";
    const { of, contract: paper, repeal } = await begun(w, contract("£72,000"), "2026-03-03", ends);
    await laid(w, of, "over_limit", await price(w, paper));
    await expunge(w, String(repeal));
    await w.pass(DAY);
    const held = () => heldOf(state);
    assert.deepEqual(held(), [{ holds: 1, ended_by: null }]);
    const document = await paperOf(w, "The harbor board adopts the bylaw on contracts on 1 June 2021.");
    const event = await eventOn(w, document, "2021-06-01");
    await w.done("ann", recordAdoption, {
      takes: { whole: true },
      ...{ norm: of.norm, body: await entity(w, "office", "The Harbor Board"), act: { event }, from: { event } },
      ...{ cites: { document, extent: paragraph(0) }, detail: null, reason: "Its minutes say so." },
    } as never);
    await w.pass(DAY);
    assert.deepEqual(held(), [{ holds: 1, ended_by: null }]);
  },

  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  "a copy of the rule isn't today's because the paper went that says through which day it is current": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const page = await paperOf(w, "This copy of the bylaws is current through 1 June 2022.");
    const rule = { text: BYLAW, through: { on: "2022-06-01", by: page } };
    const { of, contract: paper } = await begun(w, contract("£72,000"), "2026-03-03", null, rule);
    await laid(w, of, "over_limit", await price(w, paper));
    await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
    const { noVote, noOrder } = await certified(w);
    await laid(w, of, "approved_first", noVote);
    assert.equal((await laid(w, of, "named_in_order", noOrder)).norm.reads, "undetermined");
    await expunge(w, page);
    assert.equal((await read(w, of)).reads, "undetermined");
    await w.pass(DAY);
    assert.deepEqual(heldOf(state), [{ holds: 1, ended_by: null }]);
  },

  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "a scan that dates the act is unread while a machine alone read it, and again once it is read anew": async (
    state,
    env,
  ) => {
    const engine = reader(["Sigaed on 3 March 2026.", "It has a seal.", "It is folded."]);
    const w = world(state, env, { ocr: engine.client });
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    await laid(w, of, "over_limit", await price(w, paper));
    const { document } = await bring(w, scan());
    const its = { document, extent: { kind: "pdf-page", ref: "page 1", page: 0 } };
    const fact = await w.done("ann", askForDate, {
      ...{ passage: its, kind: "meeting", value: day("2026-03-03"), method: "read" },
    } as never);
    await w.done("ann", attest, { event: of.event, attestation: { datedFact: fact.id, passage: its } } as never);
    const unread = async () => questionOf(await read(w, of), "over_limit")?.unread;
    assert.deepEqual(await unread(), [document], "that it was signed was misread");
    engine.say(["Signed on 3 March 2026.", "It has a seal.", "It is folded."]);
    await anew(w, document);
    for (const page of [0, 1, 2]) await checked(w, await onPage(w, document, page));
    const { norm } = await w.done("ann", leaveOut, leaving(of, "over_limit", { document }, "says_nothing"));
    assert.deepEqual([questionOf(norm, "over_limit")?.leftOut[0]?.checked, await unread()], [true, []]);
    engine.say(["Signed on 3 March 2026.", "It has a sea1.", "It is folded."]);
    await anew(w, document);
    assert.deepEqual(await unread(), [document], "what was found was found in another text");
  },

  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  "a paper that says only after which day the act was leaves its day not known where another gives an earlier one":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w, contract("£48,000"));
      await laid(w, of, "over_limit", await price(w, paper));
      const act = async () => (await within(w, of)).from.by.act;
      await eventAlso(w, of.event, await paperOf(w, "It was signed after 1 March 2026."), "2026-03-02/..");
      assert.deepEqual(await act(), { first: "2026-03-03", last: "2026-03-03" });
      await eventAlso(w, of.event, await paperOf(w, "It was signed after 10 March 2026."), "2026-03-11/..");
      assert.equal(await act(), null);
    },
});
