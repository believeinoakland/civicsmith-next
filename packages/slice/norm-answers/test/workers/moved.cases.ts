// What is read of the evidence once something beneath it moved: a scan that a member checked and that was then read anew,
// a paper that couldn't be read as it went, an office corrected, a calendar corrected, and a paper left out for what isn't
// so any more.
import assert from "node:assert/strict";
import { declareNorm, holdPortion } from "@civicsmith/substrate-norms";
import { correctOffice, recordLine } from "@civicsmith/substrate-organisations";
import { recordOverride } from "@civicsmith/substrate-policies";
import { mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { aboveOf } from "@civicsmith/world-stances";
import { lay, leaveOut, normStatement, normsHeld } from "../../contract.ts";
import { anew, checked, onPage, onScan, reader, scan } from "./scans.ts";
import {
  begun,
  COMPLAINTS,
  certified,
  contract,
  day,
  eventAlso,
  eventOn,
  expunge,
  laid,
  laying,
  leaving,
  questionOf,
  read,
  whyOf,
} from "./support.ts";
import { answersOf, correctedDays, world } from "./world.ts";

const DAY = 24 * 60 * 60 * 1000;
type W = Parameters<typeof answersOf>[0];
const price = (w: W, document: string) => laying(w, document, "signed_contract", 1, [0]);

export const Cases = casesObject({
  // canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
  "what a machine alone read counts for nothing until a member checked it, and no longer once it reads otherwise":
    async (state, env) => {
      const lines = ["Signed.", "The total price is £48,000.", "It has a seal."];
      const engine = reader(lines);
      const w = world(state, env, { ocr: engine.client });
      const { of, contract: note } = await begun(w, "The page was signed on 3 March 2026.");
      await w.done("ann", leaveOut, leaving(of, "over_limit", { document: note }, "says_nothing"));
      const { document } = await bring(w, scan());
      const lays = await onScan(w, document);
      assert.deepEqual(whyOf((await laid(w, of, "over_limit", lays)).norm, "over_limit"), ["text_unchecked"]);
      for (const page of [0, 1]) await checked(w, await onPage(w, document, page));
      assert.deepEqual(whyOf(await read(w, of), "over_limit"), ["text_unchecked"], "the rest of it was not checked");
      await checked(w, await onPage(w, document, 2));
      const read_ = await read(w, of);
      assert.deepEqual([read_.reads, whyOf(read_, "over_limit")], ["asked_nothing", []]);
      engine.say(["Signed.", "The total price is £98,000.", "It has a seal."]);
      await anew(w, document);
      const now = await read(w, of);
      assert.equal(now.reads, "undetermined");
      assert.deepEqual(questionOf(now, "over_limit")?.unread, [document]);
    },

  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "a paper left out as saying nothing, or as of another act, is unread again once that isn't so": async (
    state,
    env,
  ) => {
    const engine = reader(["The page was signed on 3 March 2026.", "It has a seal.", "It is folded."]);
    const w = world(state, env, { ocr: engine.client });
    const { of, contract: paper } = await begun(w, contract("£48,000"));
    await laid(w, of, "over_limit", await price(w, paper));
    const { document } = await bring(w, scan());
    const lays = await onScan(w, document);
    const { laid: its } = await laid(w, of, "over_limit", lays);
    const { norm } = await w.done("ann", leaveOut, leaving(of, "over_limit", { laid: its }, "says_nothing"));
    assert.equal(norm.reads, "asked_nothing");
    engine.say(["The page was signed on 3 March 2026.", "The total price is £72,000.", "It is folded."]);
    await anew(w, document);
    const now = await read(w, of);
    assert.deepEqual([now.reads, questionOf(now, "over_limit")?.unread], ["undetermined", [document]]);
    const again = leaving(of, "over_limit", { document }, "says_nothing");
    assert.equal(await w.refused("ann", leaveOut, again), "reads_there");

    // Of two events, a paper of the one left out of the other: once they are one it is of this act.
    const { document: other } = await bring(w, "Signed on 3 March 2026 again.\n\nThe total price is £72,000.");
    const twin = { ...of, event: await eventOn(w, other, "2026-03-03") };
    const apart = { ...of, event: await eventOn(w, paper, "2026-03-03") };
    await laid(w, apart, "over_limit", await price(w, paper));
    const { laid: wrong } = await laid(w, apart, "over_limit", await price(w, other));
    const without = await w.done("ann", leaveOut, leaving(apart, "over_limit", { laid: wrong }, "another_act"));
    assert.equal(without.norm.reads, "asked_nothing");
    await w.done("ann", mergeEvents, { keep: apart.event, absorb: twin.event, reason: "They are one signing." });
    const joined = await read(w, apart);
    assert.deepEqual([joined.reads, questionOf(joined, "over_limit")?.unread], ["undetermined", [other]]);
  },

  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "a paper that gave no reading holds its question once it is gone, though another gave none for the same reason":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w, contract("£48,000"));
      // A slip in each: the words that a contract must hold were not marked.
      const slip = (document: string) => laying(w, document, "signed_contract", 1);
      await laid(w, of, "over_limit", await slip(paper));
      const { document: other } = await bring(w, "Signed anew.\n\nThe total price is £72,000.");
      const { norm } = await laid(w, of, "over_limit", await slip(other));
      assert.deepEqual(whyOf(norm, "over_limit"), ["not_that_document"]);
      await expunge(w, other);
      await w.pass(1000);
      const { norm: mended } = await laid(w, of, "over_limit", await price(w, paper));
      assert.deepEqual([mended.reads, whyOf(mended, "over_limit")], ["undetermined", ["evidence_removed"]]);
    },

  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "an outcome that a paper given in confidence doesn't change is stated outside without it, and one it changes isn't":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w, contract("£48,000"));
      await laid(w, of, "over_limit", await price(w, paper));
      await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
      const ann = await w.as("ann");
      const kept = async (sum: string) => {
        const { document } = await bring(w, `Signed anew.\n\nThe total price is ${sum}.`, { limitedTo: [TIPS] });
        await laid(w, of, "over_limit", await price(w, document));
        const asked = new Set<string>();
        const out = normStatement(answersOf(w), ann, of, (one) => asked.add(one).size > 0 && one !== document);
        assert.equal(asked.has(document), true, "it is asked after");
        if (!out.ok) return out.code;
        assert.equal(JSON.stringify(out.value.states).includes(document), false);
        return out.value.states.worked.states.is;
      };
      assert.equal(await kept("£48,500"), "asked_nothing");
      assert.equal(await kept("£72,000"), "not_publishable");
      const asked = await read(w, of);
      assert.equal(asked.reads, "undetermined");
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "who may not see the paper that moved the act's day isn't told that an outcome ended by it": async (state, env) => {
    const w = world(state, env);
    const { of, contract: paper } = await begun(w, contract("£72,000"));
    aboveOf(w).opened.set(TIPS, "team");
    await laid(w, of, "over_limit", await price(w, paper));
    await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
    const { noVote, noOrder } = await certified(w);
    await laid(w, of, "approved_first", noVote);
    assert.equal((await laid(w, of, "named_in_order", noOrder)).norm.reads, "not_followed");
    const before = (await read(w, of, "dee")).had.length;
    const { document } = await bring(w, "Countersigned on 5 May 2026.", { limitedTo: [TIPS] });
    await eventAlso(w, of.event, document, "2026-05-05");
    await w.pass(DAY + 60_000);
    assert.equal((await read(w, of)).had[0]?.outcome, "not_followed");
    const dees = await read(w, of, "dee");
    assert.deepEqual([dees.had.length, dees.withheld], [before, true]);
    // Nor how a question reads that is held against that day.
    assert.deepEqual(
      dees.answers.map(({ reads }) => reads),
      dees.answers.map(() => null),
    );
    assert.equal(JSON.stringify(dees).includes("2026-05-05"), false);
  },

  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  "what was laid for an office counts for the one it really is; and a body that no line ties to the city has no list":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w, contract("£48,000"));
      const office = await entity(w, "office", "The Works Desk");
      const desk = { ...of, office };
      const lays = { ...desk, question: "over_limit", lays: await price(w, paper) };
      assert.deepEqual((await read(w, desk)).shows, { none: "other_body" });
      const line = async (from: string, to: string | null) =>
        w.done("ann", recordLine, {
          ...{ kind: "part_of", from: office, to: of.office, role: null, capacity: null, title: null },
          valid: { valid: { from, to, precision: "day", zone: "America/Halifax" } },
          basis: { testimony: { author: "ann", statement: "Ann was told so." } },
        } as never);
      await line("2015-01-01", "2020-01-01");
      assert.deepEqual((await read(w, desk)).shows, { none: "other_body" }, "it was part of it once");
      const { line: still } = await line("2021-01-01", null);
      const found = await w.done("ann", lay, { ...lays, drafted: null });
      assert.deepEqual("by" in found.norm.shows && found.norm.shows.stillPartOf, [still]);
      // The rule was adopted by the city, and nothing says that it binds the desk.
      assert.equal(found.norm.reads, "asked_nothing");
      const { document: other } = await bring(w, "Signed anew.\n\nThe total price is £72,000.");
      await laid(w, of, "over_limit", await price(w, other));
      await w.done("ann", correctOffice, { office, to: of.office });
      const [one, two] = normsHeld(answersOf(w), [desk, of], null);
      assert.deepEqual(one, two);
      const joined = await read(w, desk);
      assert.deepEqual([joined.reads, questionOf(joined, "over_limit")?.laid.length], ["undetermined", 2]);
    },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "another law that frees the act frees it no more where that was overridden on the day, by what counts in the project":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w, contract("£72,000", "The Supplier is a public body."));
      const statute = async (citation: string, words: string) => {
        const { document } = await bring(w, `${citation}.\n\n${words}`);
        const text = [0, 1].map((n) => ({ document, extent: paragraph(n) }));
        const bound = (date: string) => ({ stated: true, date: day(date), cites: text[0] });
        const { id } = await w.done("ann", declareNorm, {
          ...{ citation, kind: "statute", issuer: { name: "The Legislature" }, held: { state: "text", text } },
          copy: { declared: "official", saysOfItself: [], currentThrough: null },
          period: { start: bound("2010-01-01"), end: bound("2027-12-31") },
          ...{
            basis: null,
            supersedes: null,
            reason: "It is the law.",
            inquiry: null,
            restrictedTo: null,
            detail: null,
          },
        } as never);
        await w.done("ann", holdPortion, { norm: id, path: "1", passage: text[1], requires: [] } as never);
        return { document, at: { norm: id, path: "1" } };
      };
      const freeing = "A contract between a town and another public body needs no approval by the town's board.";
      const act = await statute("Test Stat. § 4.9", freeing);
      await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
      await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
      const { noVote, noOrder } = await certified(w);
      await laid(w, of, "approved_first", noVote);
      await laid(w, of, "named_in_order", noOrder);
      assert.equal((await read(w, of)).reads, "asked_nothing");
      const later = await statute("Test Stat. § 5.2", "Section 4.9 frees no contract signed in 2026.");
      await w.done("ann", recordOverride, {
        ...{ by: later.at, target: act.at, until: { revision: true }, reason: "It says so." },
        cites: { document: later.document, extent: paragraph(1) },
      } as never);
      assert.equal((await read(w, of)).reads, "not_followed");
      await limit(w, later.document, [DUES]);
      assert.equal((await read(w, of)).reads, "undetermined", "what told of it counts here no more, and that is held");
    },

  // canon:3j86ah — A team never changes a shipped layer: it corrects a calendar fact, reports a law or deadline, and adds its own rules beside
  "a limit counted over a day that the team corrected isn't known, and one counted over none is": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const answer = "Dated 20 March 2026, in answer to your complaint.";
    const { of, contract: paper } = await begun(
      w,
      "Received 2 March 2026.\n\nTown Clerk.",
      "2026-03-02",
      null,
      COMPLAINTS,
    );
    const { document: reply } = await bring(w, answer);
    await laid(w, of, "received", await laying(w, paper, "stamped_complaint", 0, [1]));
    const { norm } = await laid(w, of, "answered_in_time", await laying(w, reply, "answer", 0, [0]));
    assert.equal(questionOf(norm, "answered_in_time")?.reads?.reads, "no");
    const [before] = normsHeld(answersOf(w), [of], null);
    correctedDays.set(w, ["2026-05-04"]);
    assert.equal(questionOf(await read(w, of), "answered_in_time")?.reads?.reads, "no");
    correctedDays.set(w, ["2026-03-09"]);
    assert.deepEqual(whyOf(await read(w, of), "answered_in_time"), ["calendar_unsettled"]);
    const [after] = normsHeld(answersOf(w), [of], null);
    assert.notEqual(after?.mark, before?.mark);
  },
});
