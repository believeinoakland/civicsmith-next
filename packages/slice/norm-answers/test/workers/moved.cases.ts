// What is read of the evidence once something beneath it moved: a scan that a member checked and that was then read anew,
// a paper that couldn't be read as it went, an office corrected, a calendar corrected, and a paper left out for what isn't
// so any more.
import assert from "node:assert/strict";
import { holdPortion, withdrawFact } from "@civicsmith/substrate-norms";
import { correctOffice, recordLine } from "@civicsmith/substrate-organisations";
import { recordOverride } from "@civicsmith/substrate-policies";
import { holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { aboveOf } from "@civicsmith/world-stances";
import { lay, leaveOut, normStatement, normsHeld } from "../../contract.ts";
import { anew, checked, onPage, onScan, reader, scan } from "./scans.ts";
import {
  adopts,
  BYLAW,
  begun,
  COMPLAINTS,
  certified,
  contract,
  declared,
  eventAlso,
  eventOn,
  expunge,
  foundThere,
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
      const { norm: first, laid: scanned } = await laid(w, of, "over_limit", lays);
      assert.deepEqual(whyOf(first, "over_limit"), ["text_unchecked"]);
      // A refusal gives such words as a machine's.
      const [, , told] = await foundThere(w, leaving(of, "over_limit", { laid: scanned }, "says_nothing"));
      assert.deepEqual([told.words, told.read_by, told.page], ["The total price is £48,000.", "machine", 1]);
      const [, , kind] = await foundThere(w, leaving(of, "over_limit", { laid: scanned }, "other_kind"));
      assert.deepEqual([kind.reason, kind.read_by], ["holds_words_of_kind", "machine"]);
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
      // One of another project, which attests the same act, is asked after by nobody: that would tell that there is one.
      const { document: theirs } = await bring(w, "Signed on 3 March 2026, as we were told.", { limitedTo: [DUES] });
      await eventAlso(w, of.event, theirs, "2026-03-03");
      const ann = await w.as("ann");
      const kept = async (sum: string) => {
        const { document } = await bring(w, `Signed anew.\n\nThe total price is ${sum}.`, { limitedTo: [TIPS] });
        await laid(w, of, "over_limit", await price(w, document));
        const asked = new Set<string>();
        const out = normStatement(answersOf(w), ann, of, (one) => asked.add(one).size > 0 && one !== document);
        assert.deepEqual([asked.has(document), asked.has(theirs)], [true, false], "it is asked after");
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
      // The rule was adopted by the city, and nothing shows that the desk is part of it still.
      assert.equal(found.norm.reads, "asked_nothing");
      const { document: other } = await bring(w, "Signed anew.\n\nThe total price is £72,000.");
      await laid(w, of, "over_limit", await price(w, other));
      await w.done("ann", correctOffice, { office, to: of.office });
      const [one, two] = normsHeld(answersOf(w), [desk, of], null);
      assert.deepEqual(one, two);
      const joined = await read(w, desk);
      assert.deepEqual([joined.reads, questionOf(joined, "over_limit")?.laid.length], ["undetermined", 2]);
    },

  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  "what an office was found to be part of holds for the one it really is, and leads on from a body that was corrected":
    async (state, env) => {
      const w = world(state, env);
      const { of } = await begun(w, contract("£48,000"));
      const [desk, old, works, mistaken] = [
        await entity(w, "office", "The Works Desk"),
        await entity(w, "office", "The Desk of Works"),
        await entity(w, "office", "The Works Department"),
        await entity(w, "office", "The Department of Works"),
      ];
      const line = async (from: string, to: string, began: string | null = "2015-01-01") => {
        const { line: made } = await w.done("ann", recordLine, {
          ...{ kind: "part_of", from, to, role: null, capacity: null, title: null },
          valid: { valid: { from: began, to: null, precision: "day", zone: "America/Halifax" } },
          basis: { testimony: { author: "ann", statement: "Ann was told so." } },
        } as never);
        return made;
      };
      await line(old, desk);
      const lines = [await line(old, mistaken), await line(works, of.office)];
      const shows = async () => (await read(w, { ...of, office: desk })).shows;
      await w.done("ann", correctOffice, { office: old, to: desk });
      assert.deepEqual(await shows(), { none: "other_body" });
      await w.done("ann", correctOffice, { office: mistaken, to: works });
      const found = await shows();
      assert.deepEqual("by" in found && found.stillPartOf, lines);
      // Another to the same body, of which nobody knows since when, takes nothing from it.
      await line(desk, works, null);
      assert.deepEqual(await shows(), found);
    },

  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "a portion overridden by a law that the list names is read by its exception, and by another gives no outcome": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const ofPortion = { text: BYLAW, citation: "P.E.B.L. §" };
    const { of: whole, text, contract: paper } = await begun(w, undefined, undefined, null, ofPortion);
    const portion = async (norm: string, path: string, document: string, at?: object) => {
      const passage = at ?? { document, extent: paragraph(0) };
      await w.done("ann", holdPortion, { norm, path, passage, requires: [] } as never);
      return { norm, path };
    };
    const target = await portion(whole.norm, "21", text);
    const of = { ...whole, portion: "21" as never };
    await laid(w, of, "over_limit", await price(w, paper));
    await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
    const { noVote, noOrder } = await certified(w);
    await laid(w, of, "approved_first", noVote);
    const { norm } = await laid(w, of, "named_in_order", noOrder);
    assert.equal(norm.reads, "not_followed");
    const overrides = async (citation: string, words: string, until: object = { revision: true }, of?: Uint8Array) => {
      const { document } = await bring(w, words);
      const page = { kind: "pdf-page", ref: "page 1", page: 0 };
      const at = of === undefined ? undefined : { document: (await bring(w, of)).document, extent: page };
      const held = at === undefined ? {} : { text: at };
      const law = await declared(w, document, "2010-01-01", undefined, citation, undefined, held);
      const by = await portion(law, "1", document, at);
      // It displaces the section for the city, which it binds.
      await adopts(w, law, whole.office);
      const cites = at ?? { document, extent: paragraph(0) };
      return w.done("ann", recordOverride, { by, target, until, cites, reason: "It says so." } as never);
    };
    const told = async () => {
      const { reads, shows } = await read(w, of);
      return [reads, "none" in shows ? shows.none : null];
    };
    // One that was over by then overrides nothing, where a paper that counts here says so; else it isn't known.
    const until = async (words: string, limits: object) =>
      eventOn(w, (await bring(w, words, limits)).document, "2026-02-01");
    const over = await until("The quay is open from 1 February 2026.", {});
    await overrides("Test Stat. § 6.1", "Until the quay is open a town may sign any contract.", { event: over });
    assert.deepEqual(await told(), ["not_followed", null]);
    const hidden = await until("The bridge is open from 1 February 2026.", { limitedTo: [DUES] });
    const { id: fact } = await overrides("Test Stat. § 6.2", "Until the bridge is open a town may sign any contract.", {
      event: hidden,
    });
    assert.deepEqual(await told(), ["undetermined", null]);
    await w.done("ann", withdrawFact, { fact, reason: "It was read wrong." });
    assert.deepEqual(await told(), ["not_followed", null]);
    const named = "A contract between a town and another public body needs no approval by the town's board.";
    await overrides("Test Stat. § 4.9", named);
    // The list reads that law by the exception it makes, which frees no contract with a private company.
    assert.deepEqual(await told(), ["not_followed", null]);
    // Of one whose words nobody can read it isn't known whether the list names it, nor that an undated one still holds.
    const unread = await overrides("Test Stat. § 5.1", "Chapter 5.", undefined, scan());
    assert.deepEqual(await told(), ["undetermined", null]);
    await w.done("ann", withdrawFact, { fact: unread.id, reason: "It was read wrong." });
    assert.deepEqual(await told(), ["not_followed", null]);
    const undated = await w.done("ann", holdEvent, {
      ...{ kind: "award", status: "scheduled", where: null, concerns: [], within: null },
      attestation: { testimony: { basis: "The clerk told me of it.", date: null } },
    } as never);
    const words = "Until the pier is sold a town may sign any contract.";
    await overrides("Test Stat. § 6.3", words, { event: undated.id });
    assert.deepEqual(await told(), ["undetermined", null]);
    // One in force for certain that the list doesn't name overrides it all the same.
    await overrides("Test Stat. § 5.2", "Section 21 asks nothing of a contract signed in 2026.");
    assert.deepEqual(await told(), [null, "overridden"]);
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
